import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';
import { query } from '../config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const catalogJsonPath = path.resolve(__dirname, '../data/productsCatalog.json');

/**
 * Maps every accepted public division URL slug or alias to its canonical division slug.
 */
export const DIVISION_CANONICAL_MAP = {
  femme: 'femme',
  'womens-health': 'femme',
  'women-health': 'femme',
  womenshealth: 'femme',
  'reproductive-health': 'femme',

  pediaplus: 'pediaplus',
  paediatrics: 'pediaplus',
  pediatrics: 'pediaplus',
  paediatric: 'pediaplus',
  pediatric: 'pediaplus',
  pedia: 'pediaplus',

  ortheon: 'ortheon',
  orthopaedics: 'ortheon',
  orthopedics: 'ortheon',
  orthopaedic: 'ortheon',
  orthopedic: 'ortheon',

  neurix: 'neurix',
  neurology: 'neurix',
  neuro: 'neurix',
  neurological: 'neurix',

  eyerix: 'eyerix',
  eyrix: 'eyerix',
  ophthalmology: 'eyerix',
  ophthalmic: 'eyerix',
  ocular: 'eyerix',
  'eye-care': 'eyerix',
  eye: 'eyerix',

  vellis: 'vellis',
  dermatology: 'vellis',
  derma: 'vellis',
  skin: 'vellis',
  'skin-care': 'vellis',

  otira: 'otira',
  ent: 'otira',
  'ear-nose-throat': 'otira',
  'ear-nose-and-throat': 'otira',

  omnara: 'omnara',
  'general-medicine': 'omnara',
  general: 'omnara',
  'internal-medicine': 'omnara',

  cytos: 'cytos',
  oncology: 'cytos',
  'cancer-care': 'cytos',
  cancer: 'cytos',
};

const CANONICAL_DIVISION_LABELS = {
  femme: "Women's Health (FEMME)",
  pediaplus: 'Paediatrics (PEDIAPLUS)',
  ortheon: 'Orthopaedics (ORTHEON)',
  neurix: 'Neurology (NEURIX)',
  eyerix: 'Ophthalmology (EYERIX)',
  vellis: 'Dermatology (VELLIS)',
  otira: 'ENT (OTIRA)',
  omnara: 'General Medicine (OMNARA)',
  cytos: 'Oncology (CYTOS)',
};

const STATIC_NEWS_ARTICLES = [
  {
    slug: 'purposeful-formulations-clinical-needs',
    category: 'RESEARCH & FORMULATION',
    title: 'Aligning formulation chemistry with real-world patient adherence',
    excerpt: 'How disciplined formulation design and dosage form engineering reduce treatment complexity across chronic care therapeutic areas.',
    seo_title: 'Aligning formulation chemistry with real-world patient adherence | Onecore Pharma',
    seo_description: 'How disciplined formulation design and dosage form engineering reduce treatment complexity across chronic care therapeutic areas.',
  },
  {
    slug: 'clinical-collaboration-practice',
    category: 'CLINICAL PRACTICE',
    title: 'Connecting medical practice insights to therapeutic portfolio depth',
    excerpt: 'Engaging directly with healthcare practitioners to address unmet clinical nuances in paediatric and geriatric patient cohorts.',
    seo_title: 'Connecting medical practice insights to therapeutic portfolio depth | Onecore Pharma',
    seo_description: 'Engaging directly with healthcare practitioners to address unmet clinical nuances in paediatric and geriatric patient cohorts.',
  },
  {
    slug: 'sustainable-materials-packaging',
    category: 'SUSTAINABILITY',
    title: 'Evaluating material efficiency in pharmaceutical cold-chain and packaging',
    excerpt: 'A structured look at reducing secondary material volume while strictly preserving formulation stability and barrier integrity.',
    seo_title: 'Evaluating material efficiency in pharmaceutical cold-chain and packaging | Onecore Pharma',
    seo_description: 'A structured look at reducing secondary material volume while strictly preserving formulation stability and barrier integrity.',
  },
];

let cachedStaticCatalog = null;

/**
 * Loads the static fallback product catalog once per process.
 */
function getStaticCatalog() {
  if (cachedStaticCatalog) return cachedStaticCatalog;
  try {
    if (fs.existsSync(catalogJsonPath)) {
      const raw = fs.readFileSync(catalogJsonPath, 'utf-8');
      const parsed = JSON.parse(raw);
      cachedStaticCatalog = Array.isArray(parsed) ? parsed : [];
      return cachedStaticCatalog;
    }
  } catch (err) {
    console.warn('[catalogLookup] Failed to load productsCatalog.json:', err.message);
  }
  cachedStaticCatalog = [];
  return cachedStaticCatalog;
}

export function normalizeDivisionSlug(slug) {
  if (!slug || typeof slug !== 'string') return '';
  return DIVISION_CANONICAL_MAP[slug.trim().toLowerCase()] || '';
}

export function isValidDivisionSlug(slug) {
  return Boolean(normalizeDivisionSlug(slug));
}

function getCanonicalDivisionsForStaticProduct(prod) {
  const divs = new Set();
  if (prod.therapeutic_area_slug) {
    const c = normalizeDivisionSlug(prod.therapeutic_area_slug);
    if (c) divs.add(c);
  }
  if (Array.isArray(prod.therapeutic_areas)) {
    for (const ta of prod.therapeutic_areas) {
      for (const candidate of [ta?.slug, ta?.division]) {
        const c = normalizeDivisionSlug(candidate);
        if (c) divs.add(c);
      }
    }
  }
  return Array.from(divs);
}

/**
 * Resolves a single published product by division slug and product slug.
 * Queries MySQL using the actual products/therapeutic_areas/product_compositions schema,
 * falling back to server/data/productsCatalog.json if unavailable or unseeded.
 */
export async function findPublicProduct(divisionSlug, productSlug) {
  const canonicalRequestedDiv = normalizeDivisionSlug(divisionSlug);
  const cleanProductSlug = (productSlug || '').trim().toLowerCase();

  if (!canonicalRequestedDiv || !cleanProductSlug) {
    return null;
  }

  // 1. Primary lookup: live MySQL database
  try {
    const rows = await query(
      `SELECT p.id, p.brand_name, p.slug, p.short_description, p.full_description,
              p.seo_title, p.seo_description, p.therapeutic_area_id,
              ta.name AS therapeutic_area_name, ta.slug AS therapeutic_area_slug
       FROM products p
       LEFT JOIN therapeutic_areas ta ON p.therapeutic_area_id = ta.id
       WHERE p.slug = ? AND p.status = 'published'
       LIMIT 1`,
      [cleanProductSlug]
    );

    if (rows && rows.length > 0) {
      const prod = rows[0];

      // Gather primary + multi-specialty therapeutic area slugs for this product
      const productDivisions = new Set();
      const primaryCanonical = normalizeDivisionSlug(prod.therapeutic_area_slug);
      if (primaryCanonical) productDivisions.add(primaryCanonical);

      try {
        const extraAreas = await query(
          `SELECT ta.slug
           FROM product_therapeutic_areas pta
           JOIN therapeutic_areas ta ON pta.therapeutic_area_id = ta.id
           WHERE pta.product_id = ?`,
          [prod.id]
        );
        for (const area of extraAreas || []) {
          const c = normalizeDivisionSlug(area.slug);
          if (c) productDivisions.add(c);
        }
      } catch (areaErr) {
        console.warn('[catalogLookup] Could not read product_therapeutic_areas:', areaErr.message);
      }

      // Allow if division matches (or if product had no mapped division yet)
      if (productDivisions.size === 0 || productDivisions.has(canonicalRequestedDiv)) {
        let compositionText = '';
        try {
          const compRows = await query(
            'SELECT ingredient_name, strength FROM product_compositions WHERE product_id = ? ORDER BY display_order ASC, id ASC',
            [prod.id]
          );
          if (compRows && compRows.length > 0) {
            compositionText = compRows
              .map((c) => [c.ingredient_name, c.strength].filter(Boolean).join(' '))
              .join(' + ');
          }
        } catch (compErr) {
          console.warn('[catalogLookup] Could not read product_compositions:', compErr.message);
        }

        // Fallback to static catalog entry's composition_summary if DB composition rows are empty
        if (!compositionText) {
          const staticMatch = getStaticCatalog().find(
            (s) => (s.slug || '').toLowerCase() === cleanProductSlug
          );
          if (staticMatch?.composition_summary) {
            compositionText = staticMatch.composition_summary;
          }
        }

        return {
          name: prod.brand_name,
          slug: prod.slug,
          divisionSlug: prod.therapeutic_area_slug || canonicalRequestedDiv,
          canonicalDivisionSlug: canonicalRequestedDiv,
          categoryName: prod.therapeutic_area_name || CANONICAL_DIVISION_LABELS[canonicalRequestedDiv] || 'Formulation',
          shortDescription: prod.short_description || prod.full_description || '',
          fullDescription: prod.full_description || prod.short_description || '',
          composition: compositionText,
          seoTitle: prod.seo_title || '',
          seoDescription: prod.seo_description || '',
        };
      }
    }
  } catch (dbErr) {
    console.warn('[catalogLookup] MySQL product lookup failed, trying static catalog:', dbErr.message);
  }

  // 2. Fallback lookup: static catalog JSON
  const staticCatalog = getStaticCatalog();
  const staticProd = staticCatalog.find((item) => {
    if ((item.slug || '').trim().toLowerCase() !== cleanProductSlug) return false;
    const divs = getCanonicalDivisionsForStaticProduct(item);
    return divs.length === 0 || divs.includes(canonicalRequestedDiv);
  });

  if (!staticProd) return null;

  return {
    name: staticProd.brand_name || staticProd.display_brand || staticProd.slug,
    slug: staticProd.slug,
    divisionSlug: staticProd.therapeutic_area_slug || canonicalRequestedDiv,
    canonicalDivisionSlug: canonicalRequestedDiv,
    categoryName: staticProd.therapeutic_area_name || CANONICAL_DIVISION_LABELS[canonicalRequestedDiv] || 'Formulation',
    shortDescription: staticProd.short_description || staticProd.full_description || '',
    fullDescription: staticProd.full_description || staticProd.short_description || '',
    composition: staticProd.composition_summary || '',
    seoTitle: '',
    seoDescription: '',
  };
}

/**
 * Searches published products by brand name, composition, or description.
 * Queries MySQL first and merges/falls back to static catalog if MySQL fails or returns zero rows.
 */
export async function searchPublicProducts(searchTerm, limit = 10) {
  const q = (searchTerm || '').trim();
  if (!q) return [];
  const safeLimit = Math.min(Math.max(parseInt(limit, 10) || 10, 1), 25);
  const likeTerm = `%${q}%`;

  try {
    const rows = await query(
      `SELECT DISTINCT p.id, p.brand_name, p.slug, p.short_description, p.full_description,
              ta.name AS therapeutic_area_name, ta.slug AS therapeutic_area_slug,
              GROUP_CONCAT(DISTINCT CONCAT_WS(' ', pc.ingredient_name, pc.strength) SEPARATOR ' + ') AS composition_text
       FROM products p
       LEFT JOIN therapeutic_areas ta ON p.therapeutic_area_id = ta.id
       LEFT JOIN product_compositions pc ON p.id = pc.product_id
       WHERE p.status = 'published'
         AND (
           p.brand_name LIKE ?
           OR p.short_description LIKE ?
           OR p.full_description LIKE ?
           OR pc.ingredient_name LIKE ?
           OR ta.name LIKE ?
         )
       GROUP BY p.id, p.brand_name, p.slug, p.short_description, p.full_description, ta.name, ta.slug
       ORDER BY p.display_order ASC, p.id ASC
       LIMIT ${safeLimit}`,
      [likeTerm, likeTerm, likeTerm, likeTerm, likeTerm]
    );

    if (rows && rows.length > 0) {
      return rows.map((r) => {
        const canonicalDiv = normalizeDivisionSlug(r.therapeutic_area_slug) || 'general-medicine';
        return {
          name: r.brand_name,
          slug: r.slug,
          therapeutic_area: r.therapeutic_area_name || 'Onecore Portfolio',
          composition: r.composition_text || r.short_description || '',
          description: r.short_description || r.full_description || '',
          url: `https://onecorepharma.in/areas-of-care/${canonicalDiv}/${r.slug}`,
        };
      });
    }
  } catch (dbErr) {
    console.warn('[catalogLookup] MySQL product search failed, falling back to static catalog:', dbErr.message);
  }

  const lowerQ = q.toLowerCase();
  const staticMatches = getStaticCatalog()
    .filter((p) => {
      return (
        (p.brand_name || '').toLowerCase().includes(lowerQ) ||
        (p.composition_summary || '').toLowerCase().includes(lowerQ) ||
        (p.short_description || '').toLowerCase().includes(lowerQ) ||
        (p.full_description || '').toLowerCase().includes(lowerQ) ||
        (p.therapeutic_area_name || '').toLowerCase().includes(lowerQ)
      );
    })
    .slice(0, safeLimit);

  return staticMatches.map((p) => {
    const canonicalDiv = normalizeDivisionSlug(p.therapeutic_area_slug) || 'omnara';
    return {
      name: p.brand_name || p.display_brand || p.slug,
      slug: p.slug,
      therapeutic_area: p.therapeutic_area_name || 'Onecore Portfolio',
      composition: p.composition_summary || p.short_description || '',
      description: p.short_description || p.full_description || '',
      url: `https://onecorepharma.in/areas-of-care/${canonicalDiv}/${p.slug}`,
    };
  });
}

/**
 * Resolves a single published news article by slug from MySQL or static fallback.
 */
export async function findPublicNewsArticle(slug) {
  const cleanSlug = (slug || '').trim().toLowerCase();
  if (!cleanSlug) return null;

  try {
    const rows = await query(
      `SELECT title, slug, category, excerpt, content, seo_title, seo_description
       FROM news_articles
       WHERE slug = ? AND status = 'published'
       LIMIT 1`,
      [cleanSlug]
    );
    if (rows && rows.length > 0) {
      return rows[0];
    }
  } catch (dbErr) {
    console.warn('[catalogLookup] MySQL news lookup failed, trying static articles:', dbErr.message);
  }

  return STATIC_NEWS_ARTICLES.find((a) => a.slug === cleanSlug) || null;
}

const SOCIAL_SETTING_KEYS = [
  'social_linkedin',
  'social_instagram',
  'social_facebook',
  'social_twitter',
  'social_youtube',
  'social_other_urls',
];

/**
 * Reads verified external profile URLs saved via Admin Panel -> Site Settings
 * for Schema.org Organization `sameAs`. Returns [] when none are configured.
 */
export async function getVerifiedSameAsUrls() {
  try {
    const placeholders = SOCIAL_SETTING_KEYS.map(() => '?').join(', ');
    const rows = await query(
      `SELECT setting_key, setting_value FROM site_settings WHERE setting_key IN (${placeholders})`,
      SOCIAL_SETTING_KEYS
    );

    const candidateUrls = [];
    for (const row of rows || []) {
      const val = (row.setting_value || '').trim();
      if (!val) continue;
      if (row.setting_key === 'social_other_urls') {
        const parts = val.split(/[\n,]+/).map((s) => s.trim()).filter(Boolean);
        candidateUrls.push(...parts);
      } else {
        candidateUrls.push(val);
      }
    }

    const validUrls = [];
    const seen = new Set();
    for (const rawUrl of candidateUrls) {
      try {
        const parsed = new URL(rawUrl);
        if ((parsed.protocol === 'https:' || parsed.protocol === 'http:') && !seen.has(parsed.href)) {
          seen.add(parsed.href);
          validUrls.push(parsed.href);
        }
      } catch {
        // Skip invalid non-URL values without breaking JSON-LD
      }
    }

    return validUrls;
  } catch (err) {
    console.warn('[catalogLookup] Could not read social sameAs URLs from site_settings:', err.message);
    return [];
  }
}
