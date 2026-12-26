import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { z } from "zod";
import { boliviaNow, longDate, openStatus } from "@/lib/horario";
import { localReply, systemPrompt } from "@/lib/recepcion";

export const runtime = "nodejs";
export const maxDuration = 30;

const Body = z.object({
  messages: z
    .array(z.object({ role: z.enum(["user", "assistant"]), content: z.string().trim().min(1).max(800) }))
    .min(1)
    .max(24)
    .refine((m) => m[0]?.role === "user" && m.at(-1)?.role === "user"),
});

const Answer = z.object({
  reply: z.string().describe("Lo que Perla le dice al cliente"),
  whatsapp: z.string().nullable().describe("Mensaje listo para WhatsApp, o null"),
});

// Freno simple por instancia. Para tráfico alto, sumar un límite en el firewall del hosting.
const hits = new Map<string, number[]>();
function limited(ip: string) {
  const now = Date.now();
  const recent = (hits.get(ip) ?? []).filter((t) => now - t < 5 * 60_000);
  recent.push(now);
  if (hits.size > 5000) hits.clear();
  hits.set(ip, recent);
  return recent.length > 25;
}

export async function POST(req: Request) {
  const ip = req.headers.get("cf-connecting-ip") || req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (limited(ip)) return Response.json({ error: "limite" }, { status: 429 });

  const body = Body.safeParse(await req.json().catch(() => null));
  if (!body.success) return Response.json({ error: "mensaje" }, { status: 400 });
  const { messages } = body.data;

  if (!process.env.ANTHROPIC_API_KEY) return Response.json(localReply(messages));

  try {
    const client = new Anthropic({ timeout: 25_000, maxRetries: 0 });
    const now = boliviaNow();
    const res = await client.beta.messages.parse({
      model: process.env.RECEPTIONIST_MODEL || "claude-opus-5-6",
      max_tokens: 4000,
      betas: ["server-side-fallback-2026-07-01"],
      fallbacks: "default",
      output_config: { effort: "low", format: betaZodOutputFormat(Answer) },
      system: [
        { type: "text", text: systemPrompt, cache_control: { type: "ephemeral" } },
        { type: "text", text: `Ahora es ${longDate(now.toISOString().slice(0, 10))} de ${now.getUTCFullYear()}, ${now.toISOString().slice(11, 16)} en Santa Cruz. ${openStatus().label}.` },
      ],
      messages,
    });
    if (res.stop_reason !== "end_turn" || !res.parsed_output) return Response.json(localReply(messages));
    return Response.json(res.parsed_output);
  } catch (err) {
    if (err instanceof Anthropic.APIError) console.error("recepcion", err.status, err.message);
    else console.error("recepcion", err);
    return Response.json(localReply(messages));
  }
}
