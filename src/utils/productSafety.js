/**
 * Builds structured safety accordion items for product detail pages.
 * Prefers `safetySections` / `safety_sections` persisted from the Admin CMS
 * (preserving exact admin-defined titles and descriptions) and falls back
 * to the legacy plain-string parser only when structured sections are absent.
 */
export function resolveProductSafetyAccordions(product, fallbackParser) {
  const sections = product?.safetySections || product?.safety_sections;
  if (Array.isArray(sections) && sections.length > 0) {
    const mapped = sections
      .map((s, idx) => ({
        title: (s.title || s.section_title || `Safety Consideration ${idx + 1}`).trim(),
        content: (s.content || s.description || '').trim(),
      }))
      .filter((s) => s.title || s.content);

    if (mapped.length > 0) {
      return mapped;
    }
  }

  return typeof fallbackParser === 'function'
    ? fallbackParser(product?.precautions)
    : [];
}
