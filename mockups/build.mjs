// Arma mockups/dist: las páginas, más las fotos, los videos y los datos reales del sitio.
import { cpSync, mkdirSync, readFileSync, writeFileSync, readdirSync } from "node:fs";
import ts from "typescript";
// Quita comentarios y espacios con el propio TypeScript: alcanza para una maqueta.
const compactar = (f) => ts.transpileModule(readFileSync(f, "utf8"), { compilerOptions: { target: "ES2022", module: "ESNext", removeComments: true } }).outputText.replace(/^\s+/gm, "");
const here = new URL(".", import.meta.url).pathname, root = here + "../", out = here + "dist/";
mkdirSync(out + "lib", { recursive: true });
for (const f of readdirSync(here)) if (/\.(html|css|js)$/.test(f)) cpSync(here + f, out + f);
for (const d of ["fonts", "clips"]) try { cpSync(here + d, out + d, { recursive: true }); } catch {}
cpSync(root + "public/img", out + "img", { recursive: true });
cpSync(root + "public/video", out + "video", { recursive: true });
cpSync(here + "vendor/matter.min.js", out + "lib/matter.min.js");
for (const f of ["three.module.js", "three.core.js"]) writeFileSync(out + "lib/" + f, compactar(root + "node_modules/three/build/" + f));
for (const f of ["gsap", "ScrollTrigger", "Draggable"]) cpSync(root + `node_modules/gsap/dist/${f}.min.js`, out + `lib/${f}.min.js`);
const js = ts.transpileModule(readFileSync(root + "src/lib/data.ts", "utf8"), { compilerOptions: { target: "ES2022", module: "ESNext" } }).outputText;
writeFileSync(out + "data.js", js.replace(/^export /gm, "").replaceAll('"/img/', '"img/').replaceAll("${p}", "${p}"));
