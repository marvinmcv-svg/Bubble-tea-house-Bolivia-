"use client";
import { useRef } from "react";
import { gsap, MOTION, useGSAP } from "@/lib/gsap";

/** La sección anterior se derrama sobre la siguiente. `color` es el de la anterior. */
export default function Drip({ color, flip }: { color: string; flip?: boolean }) {
  const ref = useRef<SVGSVGElement>(null);
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add(MOTION, () => {
      gsap.fromTo(ref.current, { scaleY: 0.25 }, { scaleY: 1, ease: "none", scrollTrigger: { trigger: ref.current!.parentElement, start: "top bottom", end: "top 15%", scrub: true } });
    });
  }, { scope: ref });
  return (
    <div className={`drip${flip ? " is-flip" : ""}`} aria-hidden="true">
      <svg ref={ref} viewBox="0 0 1600 200" preserveAspectRatio="xMidYMin slice" style={{ color }}>
        <path fill="currentColor" d="M0 0H1600V34C1572 34 1566 62 1562 92C1558 122 1524 122 1520 92C1516 60 1500 44 1468 44C1424 44 1420 84 1416 128C1411 176 1362 176 1357 128C1352 82 1340 40 1290 40C1246 40 1240 58 1236 76C1231 98 1199 98 1194 76C1189 54 1160 36 1118 40C1070 44 1070 96 1066 146C1062 196 1010 196 1005 146C1000 98 996 46 946 42C902 38 898 66 893 88C888 112 854 112 849 88C843 62 816 40 770 42C722 44 722 78 718 112C713 152 668 152 663 112C658 74 640 44 596 42C556 40 552 56 547 70C541 88 512 88 506 70C500 52 476 38 436 42C392 46 392 92 387 138C382 188 330 188 325 138C320 92 316 46 270 42C230 38 226 60 221 82C216 106 182 106 177 82C172 58 152 40 116 42C78 44 78 74 73 102C68 134 28 134 23 102C18 70 16 36 0 34Z" />
      </svg>
    </div>
  );
}
