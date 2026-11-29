import { isRTL } from "./direction";

export function localizedField(
  french: string | null | undefined,
  arabic: string | null | undefined,
  language: string,
): string {
  const fr = french?.trim();
  const ar = arabic?.trim();
  return (isRTL(language) ? ar || fr : fr) || "";
}
