/** 根拠の地名を自動で書き換えず、明らかな異体字・破損文字を含む判定を保留する。 */
export function hasInvalidEvidence(text: string | null | undefined): boolean {
  return !text?.trim() ||
    /[\uFFFD\uFFFC\uD800-\uDFFF岘县产岛冈营东丰质认这该]/u.test(text) ||
    /(?:縺[ぁ-んァ-ヶ]|繧[ぁ-んァ-ヶ]|譁�|Ã.|â€|ï¿½|锟斤拷|[?？]{3,})/.test(text);
}
