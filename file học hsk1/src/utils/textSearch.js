/**
 * Normalize Vietnamese & Pinyin strings for forgiving, accent-insensitive search.
 * e.g. "nǐ hǎo" -> "ni hao", "Xin chào" -> "xin chao", "nǚ'ér" -> "nver" / "nuer"
 */
export function normalizeSearchText(text) {
  if (!text) return '';
  return text
    .toString()
    .toLowerCase()
    .replace(/đ/g, 'd')
    .replace(/[ǖǘǚǜü]/g, 'u')
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/['’]/g, '')
    .trim();
}
