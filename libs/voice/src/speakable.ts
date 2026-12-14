/**
 * An answer's sentence made ready for a speech voice: markdown marks and web addresses dropped, "₱1,234.50" said as
 * pesos and centavos, "12%" as "12 percent" and the privacy mask "<5" as "fewer than 5". Everything else is left alone,
 * so what is read is what is shown.
 */
export function toSpeakable(text: string): string {
  return text
    .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
    .replace(/https?:\/\/\S+/g, "")
    .replace(/[*_`#>]+/g, "")
    .replace(/^\s*[-•]\s+/gm, "")
    .replace(/(?:₱|\bPHP\s?)\s?(\d[\d,]*)(?:\.(\d{2}))?/g, (_match, whole: string, cents?: string) => {
      const pesos = whole.replace(/,/g, "");
      const unit = `${pesos} ${pesos === "1" ? "peso" : "pesos"}`;
      const centavos = cents ? Number(cents) : 0;
      return centavos > 0 ? `${unit} and ${centavos} ${centavos === 1 ? "centavo" : "centavos"}` : unit;
    })
    .replace(/(\d+(?:\.\d+)?)\s?%/g, "$1 percent")
    .replace(/<\s?(\d+)/g, "fewer than $1")
    .replace(/\s*\n+\s*/g, ". ")
    .replace(/\s{2,}/g, " ")
    .trim();
}
