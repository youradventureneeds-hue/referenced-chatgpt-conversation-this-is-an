// Display helpers that keep job cards readable whatever the source data looks like.

const INVISIBLE = /[\u00ad\u200b-\u200f\u2028-\u202f\u2060-\u206f\ufeff]/g;
const NOT_SPECIFIED = /^(?:not specified|unspecified|n\/?a|unknown|none|-+)$/i;

/** Removes invisible characters and stray whitespace from a title or label. */
export function cleanText(value) {
  return String(value || '').normalize('NFKC').replace(INVISIBLE, '').replace(/\s+/g, ' ').trim();
}

/** True for a real value, false for placeholders such as "Not specified". */
export function isSpecified(value) {
  const text = cleanText(value);
  return Boolean(text) && !NOT_SPECIFIED.test(text);
}

/** "Region, Country" without placeholder parts, or an empty string. */
export function displayLocation(region, country) {
  return [region, country].filter(isSpecified).map(cleanText)
    .filter((part, index, all) => all.indexOf(part) === index).join(', ');
}

// The old importer wrote the same filler sentence into every imported job.
const FILLER = /(?:^|\s)(?:Location:[^.]*\.\s*)?(?:Work type:[^.]*\.\s*)?Visit the official vacancy page for the employer.s responsibilities, requirements, compensation, and application instructions\.?/i;

/** True when a description is only the importer's generated filler text. */
export function isFillerSummary(text) {
  const value = cleanText(text);
  if (!value) return true;
  if (!FILLER.test(value)) return false;
  const rest = value.replace(FILLER, '').replace(/^.{0,200}? at [^.]{1,120}\.\s*/, '').trim();
  return rest.length < 40;
}

/** Shortens text at a word boundary and adds an ellipsis when it was cut. */
export function excerpt(text, max = 220) {
  const value = cleanText(text);
  if (value.length <= max) return value;
  const cut = value.slice(0, max + 1);
  const sentence = cut.lastIndexOf('. ');
  if (sentence > max * 0.6) return cut.slice(0, sentence + 1);
  const space = cut.lastIndexOf(' ');
  return cut.slice(0, space > max * 0.5 ? space : max).replace(/[\s,;:–-]+$/, '') + '…';
}

/** Card summary: real description text, or nothing when only filler exists. */
export function cardSummary(description, max = 220) {
  const body = String(description || '').split('\n\nOriginal vacancy:')[0];
  return isFillerSummary(body) ? '' : excerpt(body, max);
}

/** Readable work type label, or an empty string when unknown. */
export function workTypeLabel(value) {
  if (!value || value === 'UNSPECIFIED') return '';
  const text = String(value).replace(/_/g, ' ').toLowerCase();
  return text.charAt(0).toUpperCase() + text.slice(1);
}
