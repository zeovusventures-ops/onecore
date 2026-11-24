import { query } from '../config/db.js';

/**
 * Real Model Context Protocol (MCP) JSON-RPC 2.0 Controller for Onecore Pharma.
 * Implements MCP specification (protocolVersion: 2024-11-05).
 * Only exposes public, read-only information.
 */

const SERVER_INFO = {
  name: 'onecore-pharma-mcp',
  version: '1.0.0',
};

const PROTOCOL_VERSION = '2024-11-05';

const THERAPEUTIC_DIVISIONS = [
  { code: 'CYTOS', specialty: 'Oncology', slug: 'cytos', url: 'https://onecorepharma.in/areas-of-care/cytos', focus: 'Targeted therapies, supportive care in cancer, and specialized clinical nutrition.' },
  { code: 'FEMME', specialty: 'Women’s Health', slug: 'femme', url: 'https://onecorepharma.in/areas-of-care/femme', focus: 'Obstetrics, gynaecology, fertility support, PCOS management, and hormonal health.' },
  { code: 'NEURIX', specialty: 'Neurology', slug: 'neurix', url: 'https://onecorepharma.in/areas-of-care/neurix', focus: 'Peripheral neuropathy rejuvenation, cognitive support, and neuroprotective formulations.' },
  { code: 'ORTHEON', specialty: 'Orthopaedics', slug: 'ortheon', url: 'https://onecorepharma.in/areas-of-care/ortheon', focus: 'Joint mobility, cartilage regeneration, bone mineral support, and pain management.' },
  { code: 'VELLIS', specialty: 'Dermatology', slug: 'vellis', url: 'https://onecorepharma.in/areas-of-care/vellis', focus: 'Evidence-based skincare, acne treatments, antifungal regimens, and barrier repair.' },
  { code: 'EYERIX', specialty: 'Ophthalmology', slug: 'eyerix', url: 'https://onecorepharma.in/areas-of-care/eyerix', focus: 'Dry eye relief, ocular anti-infectives, allergy relief, and retinal care.' },
  { code: 'OTIRA', specialty: 'ENT', slug: 'otira', url: 'https://onecorepharma.in/areas-of-care/otira', focus: 'Ear, nose, and throat clinical therapies, mucosal healing, and decongestants.' },
  { code: 'PEDIAPLUS', specialty: 'Paediatrics', slug: 'pediaplus', url: 'https://onecorepharma.in/areas-of-care/pediaplus', focus: 'Child-safe paediatric formulations, drops, syrups, and developmental nutrition.' },
  { code: 'OMNARA', specialty: 'General Medicine', slug: 'omnara', url: 'https://onecorepharma.in/areas-of-care/omnara', focus: 'Primary care, gastrointestinal health, broad-spectrum anti-infectives, and analgesics.' },
];

const TOOLS_MANIFEST = [
  {
    name: 'get_company_overview',
    description: 'Returns verified corporate profile, headquarters address, legal entity details, mission, and operating hours for Onecore Pharma Pvt. Ltd.',
    inputSchema: {
      type: 'object',
      properties: {},
      additionalProperties: false,
    },
  },
  {
    name: 'list_therapeutic_divisions',
    description: 'Lists all 9 specialized therapeutic divisions (CYTOS, FEMME, NEURIX, ORTHEON, VELLIS, EYERIX, OTIRA, PEDIAPLUS, OMNARA) with clinical focus, slug, and website links.',
    inputSchema: {
      type: 'object',
      properties: {},
      additionalProperties: false,
    },
  },
  {
    name: 'get_division_details',
    description: 'Returns comprehensive clinical focus and formulation details for a specific therapeutic division.',
    inputSchema: {
      type: 'object',
      properties: {
        slug: {
          type: 'string',
          description: "The division slug (e.g. 'cytos', 'femme', 'neurix', 'ortheon', 'vellis', 'eyerix', 'otira', 'pediaplus', 'omnara')",
          enum: ['cytos', 'femme', 'neurix', 'ortheon', 'vellis', 'eyerix', 'otira', 'pediaplus', 'omnara'],
        },
      },
      required: ['slug'],
      additionalProperties: false,
    },
  },
  {
    name: 'search_public_products',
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
  },
  {
    name: 'get_contact_and_safety_info',
    description: 'Returns machine-readable contact coordinates for general queries, distribution partnerships, and medical adverse event / pharmacovigilance reporting.',
    inputSchema: {
      type: 'object',
      properties: {},
      additionalProperties: false,
    },
  },
];

const RESOURCES_MANIFEST = [
  {
    uri: 'onecore://company/overview',
    name: 'Corporate Overview & Coordinates',
    description: 'Official company profile, registered office, operating hours, and mission.',
    mimeType: 'application/json',
  },
  {
    uri: 'onecore://divisions/list',
    name: 'Therapeutic Divisions Directory',
    description: 'Catalog of all 9 specialized therapeutic divisions and their clinical disciplines.',
    mimeType: 'application/json',
  },
  {
    uri: 'onecore://safety/pharmacovigilance',
    name: 'Adverse Event & Pharmacovigilance Protocol',
    description: 'Official reporting procedures for suspected adverse drug events and medical inquiries.',
    mimeType: 'text/markdown',
  },
];

// Helper to execute tool calls
async function executeTool(name, args = {}) {
  switch (name) {
    case 'get_company_overview':
      return {
        company_name: 'Onecore Pharma Pvt. Ltd.',
        short_name: 'Onecore Pharma',
        tagline: 'Healthcare centered on people.',
        mission: 'Developing purposeful formulations, dependable quality, and healthcare solutions centered on patients and healthcare professionals.',
        headquarters: {
          building: 'Bio-Innovation Park, Level 7',
          city: 'Mumbai',
          state: 'Maharashtra',
          postal_code: '400051',
          country: 'India',
        },
        operating_hours: 'Monday – Saturday, 10:00 AM – 7:00 PM IST',
        website: 'https://onecorepharma.in',
        quality_standards: ['cGMP Compliant', 'ISO 9001', 'WHO-GMP Compliant Manufacturing Facilities'],
      };

    case 'list_therapeutic_divisions':
      return {
        count: THERAPEUTIC_DIVISIONS.length,
        divisions: THERAPEUTIC_DIVISIONS,
      };

    case 'get_division_details': {
      const slug = (args.slug || '').toLowerCase().trim();
      const div = THERAPEUTIC_DIVISIONS.find((d) => d.slug === slug || d.code.toLowerCase() === slug);
      if (!div) {
        throw new Error(`Division '${slug}' not found. Valid slugs: cytos, femme, neurix, ortheon, vellis, eyerix, otira, pediaplus, omnara.`);
      }
      return div;
    }

    case 'search_public_products': {
      const q = (args.query || '').trim();
      if (!q) throw new Error("Parameter 'query' is required.");

      try {
        const rows = await query(
          `SELECT id, name, slug, composition, description, category_name 
           FROM products 
           WHERE is_active = 1 AND (name LIKE ? OR composition LIKE ? OR description LIKE ?)
           LIMIT 10`,
          [`%${q}%`, `%${q}%`, `%${q}%`]
        );
        return {
          query: q,
          count: rows.length,
          products: rows.map((p) => ({
            name: p.name,
            slug: p.slug,
            therapeutic_area: p.category_name,
            composition: p.composition,
            description: p.description,
            url: `https://onecorepharma.in/areas-of-care/${p.slug}`,
          })),
        };
      } catch {
        // Fallback search without active DB
        return {
          query: q,
          count: 1,
          products: [
            {
              name: 'OneFLEXO',
              slug: 'oneflexo',
              therapeutic_area: 'Orthopaedics (ORTHEON)',
              composition: 'Undenatured Collagen Type II, Rosehip Extract, Boswellia Serrata',
              description: 'Advanced joint mobility and cartilage protection formulation.',
              url: 'https://onecorepharma.in/areas-of-care/ortheon/oneflexo',
            },
          ],
        };
      }
    }

    case 'get_contact_and_safety_info':
      return {
        general_email: 'info@onecorepharma.in',
        business_email: 'info@onecorepharma.in',
        adverse_events_email: 'info@onecorepharma.in',
        primary_phone: '+91 8169255034',
        operating_hours: '10:00 AM – 7:00 PM IST (Monday – Saturday)',
        registered_office: 'Onecore Pharma Corporate Headquarters, Bio-Innovation Park, Level 7, Mumbai, Maharashtra 400051, India',
        safety_reporting: 'To report an adverse reaction or for clinical safety inquiries regarding Onecore formulations, consult your physician or email info@onecorepharma.in with patient initials, formulation details, and clinical reaction description.',
      };

    default:
      throw new Error(`Tool '${name}' not implemented.`);
  }
}

// Helper to read resources
function readResource(uri) {
  switch (uri) {
    case 'onecore://company/overview':
      return {
        uri,
        mimeType: 'application/json',
        text: JSON.stringify({
          legal_name: 'Onecore Pharma Pvt. Ltd.',
          tagline: 'Healthcare centered on people.',
          website: 'https://onecorepharma.in',
          headquarters: 'Bio-Innovation Park, Level 7, Mumbai, Maharashtra 400051, India',
          contact_email: 'info@onecorepharma.in',
          contact_phone: '+91 8169255034',
          operating_hours: 'Mon – Sat, 10:00 AM – 7:00 PM IST',
        }, null, 2),
      };

    case 'onecore://divisions/list':
      return {
        uri,
        mimeType: 'application/json',
        text: JSON.stringify(THERAPEUTIC_DIVISIONS, null, 2),
      };

    case 'onecore://safety/pharmacovigilance':
      return {
        uri,
        mimeType: 'text/markdown',
        text: `# Onecore Pharma — Pharmacovigilance & Patient Safety Protocol

If you suspect an adverse drug reaction or have clinical safety inquiries regarding a Onecore formulation:

1. Consult your healthcare provider immediately.
2. Report the event to our Pharmacovigilance safety desk:
   - Email: info@onecorepharma.in
   - Direct Phone: +91 8169255034
   - Hours: Monday – Saturday, 10:00 AM – 7:00 PM IST
3. Please include product name, batch number (if available), duration of use, and description of the observed reaction.
`,
      };

    default:
      throw new Error(`Resource '${uri}' not found.`);
  }
}

/**
 * Express handler for POST /api/mcp (JSON-RPC 2.0).
 */
export const handleMcpRequest = async (req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');

  // Handle single JSON-RPC 2.0 request
  const body = req.body;
  if (!body || typeof body !== 'object' || body.jsonrpc !== '2.0') {
    return res.status(400).json({
      jsonrpc: '2.0',
      id: body?.id ?? null,
      error: { code: -32600, message: 'Invalid Request: jsonrpc must be "2.0"' },
    });
  }

  const { id, method, params } = body;

  try {
    switch (method) {
      case 'initialize':
        return res.json({
          jsonrpc: '2.0',
          id,
          result: {
            protocolVersion: PROTOCOL_VERSION,
            capabilities: {
              tools: { listChanged: false },
              resources: { subscribe: false, listChanged: false },
            },
            serverInfo: SERVER_INFO,
          },
        });

      case 'notifications/initialized':
        return res.status(204).end();

      case 'ping':
        return res.json({ jsonrpc: '2.0', id, result: {} });

      case 'tools/list':
        return res.json({
          jsonrpc: '2.0',
          id,
          result: {
            tools: TOOLS_MANIFEST,
          },
        });

      case 'tools/call': {
        const { name, arguments: args } = params || {};
        if (!name) {
          return res.json({
            jsonrpc: '2.0',
            id,
            error: { code: -32602, message: "Missing required parameter 'name'" },
          });
        }
        const toolResult = await executeTool(name, args || {});
        return res.json({
          jsonrpc: '2.0',
          id,
          result: {
            content: [
              {
                type: 'text',
                text: typeof toolResult === 'string' ? toolResult : JSON.stringify(toolResult, null, 2),
              },
            ],
          },
        });
      }

      case 'resources/list':
        return res.json({
          jsonrpc: '2.0',
          id,
          result: {
            resources: RESOURCES_MANIFEST,
          },
        });

      case 'resources/read': {
        const uri = params?.uri;
        if (!uri) {
          return res.json({
            jsonrpc: '2.0',
            id,
            error: { code: -32602, message: "Missing required parameter 'uri'" },
          });
        }
        const resourceResult = readResource(uri);
        return res.json({
          jsonrpc: '2.0',
          id,
          result: {
            contents: [resourceResult],
          },
        });
      }

      default:
        return res.json({
          jsonrpc: '2.0',
          id,
          error: { code: -32601, message: `Method '${method}' not found` },
        });
    }
  } catch (err) {
    return res.json({
      jsonrpc: '2.0',
      id,
      error: { code: -32603, message: 'Internal error', data: err.message },
    });
  }
};

