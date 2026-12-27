/** Estimate reading time for visible Japanese/English news, not markup or link destinations. */
export function newsReadingDelay(content) {
  const text = content.replace(/<[^>]*>/g, ' ').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1');
  const japanese = (text.match(/[\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}]/gu) || []).length;
  const words = (text.match(/[A-Za-z0-9]+(?:[-’'][A-Za-z0-9]+)*/g) || []).length;
  return Math.min(60000, Math.max(12000, Math.ceil((6 + japanese / 5 + words / 3) * 1000)));
}
