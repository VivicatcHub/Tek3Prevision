/** Retourne "#000000" ou "#ffffff" selon le meilleur contraste sur la couleur hex donnée. */
export function contrastText(hex: string): string {
  const c = hex.replace("#", "");
  const r = parseInt(c.substring(0, 2), 16);
  const g = parseInt(c.substring(2, 4), 16);
  const b = parseInt(c.substring(4, 6), 16);
  const luminance = (0.299 * r + 0.587 * g + 0.114 * b) / 255;
  return luminance > 0.6 ? "#000000" : "#ffffff";
}

/** Mélange une couleur hex avec du blanc/noir (amount 0..1) pour des variantes plus douces. */
export function mix(
  hex: string,
  target: "white" | "black",
  amount: number,
): string {
  const c = hex.replace("#", "");
  const r = parseInt(c.substring(0, 2), 16);
  const g = parseInt(c.substring(2, 4), 16);
  const b = parseInt(c.substring(4, 6), 16);
  const t = target === "white" ? 255 : 0;
  const mixChannel = (v: number) => Math.round(v + (t - v) * amount);
  const toHex = (v: number) => v.toString(16).padStart(2, "0");
  return `#${toHex(mixChannel(r))}${toHex(mixChannel(g))}${toHex(mixChannel(b))}`;
}
