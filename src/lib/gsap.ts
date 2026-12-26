"use client";
import { useGSAP } from "@gsap/react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { SplitText } from "gsap/SplitText";

// Solo en el navegador: al registrarse, GSAP arranca un temporizador que Workers no permite al cargar.
if (typeof window !== "undefined") {
  gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText);
  gsap.defaults({ ease: "expo.out" });
}

export const MOTION = "(prefers-reduced-motion: no-preference)";
export const STILL = "(prefers-reduced-motion: reduce)";
export { gsap, ScrollTrigger, SplitText, useGSAP };
