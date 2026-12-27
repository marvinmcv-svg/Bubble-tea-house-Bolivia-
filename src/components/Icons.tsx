import type { SVGProps } from "react";

const S = ({ children, ...p }: SVGProps<SVGSVGElement>) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" {...p}>{children}</svg>
);
type P = SVGProps<SVGSVGElement>;
export const Prev = (p: P) => <S {...p}><path d="M15 5l-7 7 7 7" /></S>;
export const Next = (p: P) => <S {...p}><path d="M9 5l7 7-7 7" /></S>;
export const Plus = (p: P) => <S {...p}><path d="M12 5v14M5 12h14" /></S>;
export const Minus = (p: P) => <S {...p}><path d="M5 12h14" /></S>;
export const Close = (p: P) => <S {...p}><path d="M6 6l12 12M18 6L6 18" /></S>;
export const Check = (p: P) => <S {...p}><path d="M5 12.5l4.5 4.5L19 7.5" /></S>;
export const Send = (p: P) => <S {...p}><path d="M12 19V5M6 11l6-6 6 6" /></S>;
export const Pin = (p: P) => <S {...p}><path d="M12 21s7-6.2 7-11.5A7 7 0 005 9.500C5 14.800 12 21 12 21z" /><circle cx="12" cy="9.500" r="2.500" /></S>;
export const Cup = (p: P) => <S {...p}><path d="M5 8h14M6.500 8l1.300 11.200a2 2 0 002 1.800h4.400a2 2 0 002-1.800L17.500 8M12.500 8L14 3h2.500" /><circle cx="10.200" cy="17.200" r=".6" /><circle cx="13.600" cy="17.400" r=".6" /><circle cx="12" cy="14.700" r=".6" /></S>;
export const Table = (p: P) => <S {...p}><path d="M3 9h18M5 9l2 11M19 9l-2 11M8 9V6a4 4 0 018 0v3" /></S>;
export const Party = (p: P) => <S {...p}><path d="M4 20l4.500-12 7.500 7.500L4 20zM14 4c0 2-1 3-2 4M20 10c-2 0-3 1-4 2M18 3l.5 2.500L21 6M11 3v.01M21 14v.01" /></S>;
export const Whatsapp = (p: P) => (
  <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor" aria-hidden="true" {...p}><path d="M12 2a10 10 0 00-8.600 15.100L2 22l5-1.300A10 10 0 1012 2zm0 18.200a8.200 8.200 0 01-4.200-1.200l-.3-.2-3 .8.8-2.900-.2-.3A8.200 8.200 0 1112 20.200zm4.500-6.100c-.2-.1-1.500-.7-1.700-.8-.2-.1-.4-.1-.6.100l-.8 1c-.1.200-.3.200-.5.100a6.700 6.700 0 01-3.300-2.900c-.3-.4.2-.4.700-1.300.1-.2 0-.3 0-.4l-.8-1.800c-.2-.5-.4-.4-.6-.4h-.5c-.2 0-.4.100-.7.300-.2.300-.9.900-.9 2.100 0 1.300.9 2.500 1 2.600.1.200 1.800 2.800 4.400 3.900 1.600.7 2.300.7 3.100.6.500-.1 1.500-.6 1.700-1.200.2-.6.2-1.100.2-1.200-.1-.100-.3-.200-.500-.300z" /></svg>
);
export const Instagram = (p: P) => <S {...p}><rect x="3.500" y="3.500" width="17" height="17" rx="5" /><circle cx="12" cy="12" r="4" /><path d="M17 7v.01" /></S>;
export const Tiktok = (p: P) => <S {...p}><path d="M14 4v10.500a4 4 0 11-4-4M14 4c.3 2.800 2.200 4.700 5 5" /></S>;
export const Facebook = (p: P) => <S {...p}><path d="M14 21v-8h3l.5-3.500H14V7.500C14 6.400 14.600 6 15.700 6H17.500V3H15c-2.800 0-4.500 1.600-4.500 4.300v2.200H7.500V13h3v8" /></S>;
export const Swipe = (p: P) => <S {...p}><path d="M7 8l-4 4 4 4M17 8l4 4-4 4M3 12h18" /></S>;
export const Arrow = (p: P) => <S {...p}><path d="M4 12h16M14 6l6 6-6 6" /></S>;
