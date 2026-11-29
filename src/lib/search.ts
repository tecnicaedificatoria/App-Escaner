/** Normaliza un texto para buscar sin distinguir mayúsculas ni acentos («Factura» = «factúra»). */
export function normalize(text: string): string {
  return text
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()
    .trim();
}
