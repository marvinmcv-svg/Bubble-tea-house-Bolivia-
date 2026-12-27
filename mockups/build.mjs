// Arma mockups/dist: las páginas, más las fotos, los videos y los datos reales del sitio.
import { cpSync, mkdirSync, readFileSync, rmSync, writeFileSync, readdirSync } from "node:fs";
import ts from "typescript";
const here = new URL(".", import.meta.url).pathname, root = here + "../", out = here + "dist/";
rmSync(out, { recursive: true, force: true });
mkdirSync(out + "lib", { recursive: true });
for (const f of readdirSync(here)) if (/\.(html|css|js)$/.test(f)) cpSync(here + f, out + f);
for (const d of ["fonts", "shots"]) try { cpSync(here + d, out + d, { recursive: true }); } catch {}
cpSync(root + "public/img", out + "img", { recursive: true });
cpSync(root + "public/video", out + "video", { recursive: true });
for (const f of ["gsap", "ScrollTrigger", "Draggable"]) cpSync(root + `node_modules/gsap/dist/${f}.min.js`, out + `lib/${f}.min.js`);
const js = ts.transpileModule(readFileSync(root + "src/lib/data.ts", "utf8"), { compilerOptions: { target: "ES2022", module: "ESNext" } }).outputText;
writeFileSync(out + "data.js", js.replace(/^export /gm, "").replaceAll('"/img/', '"img/').replaceAll("${p}", "${p}"));
