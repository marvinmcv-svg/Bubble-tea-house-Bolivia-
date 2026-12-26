# Bubble Tea House

Sitio web de Bubble Tea House, Santa Cruz de la Sierra: portada 3D con los sabores de temporada, carta, armador de bebidas, pedidos y reservas por WhatsApp, y Perla, la recepcionista virtual.

Next.js, Three.js, GSAP (ScrollTrigger, SplitText) y Lenis.

## Correr en local

```bash
npm install
cp .env.example .env.local
npm run dev
```

`npm test` prueba horarios, turnos, mensajes de WhatsApp y el motor local de Perla. `npm run typecheck` y `npm run build` revisan el resto.

## Dónde se edita cada cosa

| Qué | Dónde |
| --- | --- |
| Precios, carta, sabores de la portada, extras, dirección, teléfono, horario | `src/lib/data.ts` |
| Personalidad y reglas de Perla | `src/lib/recepcion.ts` |
| Texto del mensaje de WhatsApp | `src/lib/whatsapp.ts` |
| Colores y tipografía | `src/app/globals.css` |

Perla lee la carta de `data.ts`: al cambiar un precio ahí, cambia en todo el sitio. El horario que se lee en la sección Visita y el de los datos para Google (`src/app/layout.tsx`) se editan aparte.

## Perla

Sin clave responde con un motor local de reglas. Con `ANTHROPIC_API_KEY` definida en el servidor (`.env.local` en tu máquina, variables de entorno en el hosting) usa Claude. `RECEPTIONIST_MODEL` cambia el modelo. Si la API falla, vuelve sola al motor local. Hay un límite de 25 mensajes cada 5 minutos por IP y por instancia.

## Pedidos y reservas

No hay base de datos. El sitio arma el mensaje y abre WhatsApp; el equipo confirma desde ahí.

## Publicar

Funciona en Vercel sin configuración. Variables: `NEXT_PUBLIC_SITE_URL` (dominio final) y `ANTHROPIC_API_KEY`.
