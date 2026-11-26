export type WritingDirection = "ltr" | "rtl";
export type TextAlignment = "left" | "right";
export type FlexDirection = "row" | "row-reverse";

/**
 * Détermine si la langue utilise une écriture RTL.
 */
export function isRTL(language: string): boolean {
  return language.toLowerCase().startsWith("ar");
}

/**
 * Direction générale de lecture.
 */
export function getWritingDirection(language: string): WritingDirection {
  return isRTL(language) ? "rtl" : "ltr";
}

/**
 * Alignement automatique des textes.
 */
export function getTextDirection(language: string): TextAlignment {
  return isRTL(language) ? "right" : "left";
}

/**
 * Ordre automatique des éléments horizontaux.
 */
export function getFlexDirection(language: string): FlexDirection {
  return isRTL(language) ? "row-reverse" : "row";
}
