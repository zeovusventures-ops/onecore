/**
 * WebMCP (Web Model Context Protocol) Client Integration for Onecore Pharma.
 *
 * Exposes verified, read-only public tools to browser-based AI agents adhering to
 * the emerging browser-native Model Context Protocol (e.g., window.modelContext or
 * navigator.modelContext).
 *
 * Security & Integrity:
 * - Read-only public operations only.
 * - No exposure of admin routes, authentication tokens, CMS mutations, or internal DB credentials.
 * - Graceful fallback when the client browser environment does not support WebMCP.
 */

export const WEBMCP_TOOLS = [
  {
    name: 'onecore_get_company_info',
    description: 'Returns verified corporate profile, headquarters address, legal entity details, mission, and operating hours for Onecore Pharma Pvt. Ltd.',
    inputSchema: {
      type: 'object',
      properties: {},
      additionalProperties: false,
    },
    handler: async () => {
      return {
        company_name: 'Onecore Pharma Pvt. Ltd.',
        short_name: 'Onecore Pharma',
        tagline: 'Healthcare centered on people.',
        mission: 'Developing purposeful formulations, dependable quality, and healthcare solutions centered on patients and healthcare professionals.',
        headquarters: {
          building: '111/A, Part A, Kushal Mangal Industrial Estate, Survey No. 16, Tungareshwar Phata, Sativali, Vasai (East)',
          city: 'Thane',
          state: 'Maharashtra',
          postal_code: '401208',
          country: 'India',
        },
        operating_hours: 'Monday – Saturday, 10:00 AM – 7:00 PM IST',
        website: 'https://onecorepharma.in',
        founded_country: 'India',
        quality_standards: ['cGMP (Current Good Manufacturing Practice)', 'ISO 9001', 'WHO-GMP Compliant Facilities'],
      };
    },
  },
  {
    name: 'onecore_list_therapeutic_divisions',
    description: 'Lists all 9 specialized therapeutic divisions (CYTOS, FEMME, NEURIX, ORTHEON, VELLIS, EYERIX, OTIRA, PEDIAPLUS, OMNARA) with clinical focus, slug, and website links.',
    inputSchema: {
      type: 'object',
      properties: {},
      additionalProperties: false,
    },
    handler: async () => {
      return {
        count: 9,
        divisions: [
          { code: 'CYTOS', specialty: 'Oncology', url: 'https://onecorepharma.in/areas-of-care/cytos', focus: 'Targeted therapies, supportive care in cancer, and specialized clinical nutrition.' },
          { code: 'FEMME', specialty: 'Women’s Health', url: 'https://onecorepharma.in/areas-of-care/femme', focus: 'Obstetrics, gynaecology, fertility support, PCOS management, and hormonal health.' },
          { code: 'NEURIX', specialty: 'Neurology', url: 'https://onecorepharma.in/areas-of-care/neurix', focus: 'Peripheral neuropathy rejuvenation, cognitive support, and neuroprotective formulations.' },
          { code: 'ORTHEON', specialty: 'Orthopaedics', url: 'https://onecorepharma.in/areas-of-care/ortheon', focus: 'Joint mobility, cartilage regeneration, bone mineral support, and pain management.' },
          { code: 'VELLIS', specialty: 'Dermatology', url: 'https://onecorepharma.in/areas-of-care/vellis', focus: 'Evidence-based skincare, acne treatments, antifungal regimens, and barrier repair.' },
          { code: 'EYERIX', specialty: 'Ophthalmology', url: 'https://onecorepharma.in/areas-of-care/eyerix', focus: 'Dry eye relief, ocular anti-infectives, allergy relief, and retinal care.' },
          { code: 'OTIRA', specialty: 'ENT', url: 'https://onecorepharma.in/areas-of-care/otira', focus: 'Ear, nose, and throat clinical therapies, mucosal healing, and decongestants.' },
          { code: 'PEDIAPLUS', specialty: 'Paediatrics', url: 'https://onecorepharma.in/areas-of-care/pediaplus', focus: 'Child-safe paediatric formulations, drops, syrups, and developmental nutrition.' },
          { code: 'OMNARA', specialty: 'General Medicine', url: 'https://onecorepharma.in/areas-of-care/omnara', focus: 'Primary care, gastrointestinal health, broad-spectrum anti-infectives, and analgesics.' },
        ],
      };
    },
  },
  {
    name: 'onecore_get_contact_info',
    description: 'Returns official contact coordinates for general queries, commercial distribution partnerships, and medical adverse event / pharmacovigilance reporting.',
    inputSchema: {
      type: 'object',
      properties: {},
      additionalProperties: false,
    },
    handler: async () => {
      return {
        general_email: 'info@onecorepharma.in',
        business_email: 'info@onecorepharma.in',
        adverse_events_email: 'info@onecorepharma.in',
        telephone: '+91 8169255034',
        telephone_raw: '8169255034',
        operating_hours: '10:00 AM – 7:00 PM IST (Mon – Sat)',
        headquarters_address: '111/A, Part A, Kushal Mangal Industrial Estate, Survey No. 16, Tungareshwar Phata, Sativali, Vasai (East), Thane - 401208, Maharashtra, India',
        reporting_note: 'For medical emergencies or suspected adverse drug reactions, contact licensed medical authorities immediately or submit clinical details to info@onecorepharma.in.',
      };
    },
  },
  {
    name: 'onecore_search_public_products',
    description: 'Searches the public formulation catalog by query string, active ingredient, or therapeutic area.',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description: 'Search keyword, brand name, or active composition (e.g. "Oneflexo", "Collagen", "Zinc")',
        },
      },
      required: ['query'],
      additionalProperties: false,
    },
    handler: async ({ query }) => {
      if (!query || typeof query !== 'string' || !query.trim()) {
        return { error: 'A search query string is required.' };
      }
      try {
        const response = await fetch(`/api/products?q=${encodeURIComponent(query.trim())}`, {
          headers: { 'Accept': 'application/json' },
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const data = await response.json();
        const results = Array.isArray(data) ? data : (Array.isArray(data?.data) ? data.data : []);
        return {
          query: query.trim(),
          match_count: results.length,
          results: results.slice(0, 10).map((p) => {
            const divSlug = p.divisionSlug || p.therapeutic_area_slug || p.division_slug || 'general-medicine';
            return {
              name: p.name || p.brand_name || p.product_name,
              slug: p.slug,
              therapeutic_area: p.therapeuticArea || p.therapeutic_area_name || p.category_name || p.division_name || p.therapeutic_area,
              composition: p.composition || p.composition_summary || p.key_ingredients,
              description: p.description || p.short_description,
              url: p.productUrl ? `https://onecorepharma.in${p.productUrl}` : `https://onecorepharma.in/areas-of-care/${divSlug}/${p.slug}`,
            };
          }),
        };
      } catch (err) {
        return {
          query: query.trim(),
          match_count: 0,
          error: 'Unable to reach public product API.',
          details: err.message,
        };
      }
    },
  },
];

/**
 * Initializes WebMCP tools in the client environment.
 * Detects standard browser agent interfaces or safely stores registration descriptor.
 */
export function initWebMcp() {
  if (typeof window === 'undefined') return;

  const target = window.modelContext || (typeof navigator !== 'undefined' && navigator.modelContext);
  let registeredCount = 0;

  if (target && typeof target.registerTool === 'function') {
    WEBMCP_TOOLS.forEach((tool) => {
      try {
        target.registerTool({
          name: tool.name,
          description: tool.description,
          inputSchema: tool.inputSchema,
          execute: tool.handler,
        });
        registeredCount++;
      } catch (e) {
        console.warn(`[WebMCP] Could not register ${tool.name}:`, e);
      }
    });
  }

  // Always expose the registry on window.__ONECORE_WEBMCP__ for automated inspection, verification, and tests
  window.__ONECORE_WEBMCP__ = {
    isSupported: Boolean(target && typeof target.registerTool === 'function'),
    registeredWithBrowser: registeredCount > 0,
    registeredCount,
    tools: WEBMCP_TOOLS.map((t) => ({
      name: t.name,
      description: t.description,
      inputSchema: t.inputSchema,
      execute: t.handler,
    })),
  };
}

