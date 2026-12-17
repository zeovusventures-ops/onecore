/**
 * Public Page Data & Semantic HTML / Markdown Generator for Onecore Pharma.
 *
 * Provides route-specific metadata, Schema.org JSON-LD, semantic pre-rendered HTML,
 * and structured Markdown representations for AI agents and search engines.
 * All information strictly uses verified corporate data.
 */

const BASE_URL = 'https://onecorepharma.in';

// Verified Corporate Entity Definition (Organization Schema)
export const ORGANIZATION_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'Organization',
  '@id': `${BASE_URL}/#organization`,
  name: 'Onecore Pharma Pvt. Ltd.',
  alternateName: 'Onecore Pharma',
  url: BASE_URL,
  logo: {
    '@type': 'ImageObject',
    url: `${BASE_URL}/assets/onecore-logo.png`,
    caption: 'Onecore Pharma Corporate Logo',
  },
  description: 'Modern pharmaceutical company developing purposeful formulations and healthcare solutions centered on patients and healthcare professionals.',
  address: {
    '@type': 'PostalAddress',
    streetAddress: '111/A, Part A, Kushal Mangal Industrial Estate, Survey No. 16, Tungareshwar Phata, Sativali, Vasai (East)',
    addressLocality: 'Thane',
    addressRegion: 'Maharashtra',
    postalCode: '401208',
    addressCountry: 'IN',
  },
  contactPoint: [
    {
      '@type': 'ContactPoint',
      telephone: '+91-8169255034',
      contactType: 'customer support',
      email: 'info@onecorepharma.in',
      availableLanguage: ['English', 'Hindi'],
    },
    {
      '@type': 'ContactPoint',
      telephone: '+91-8169255034',
      contactType: 'medical safety',
      email: 'info@onecorepharma.in',
      availableLanguage: ['English', 'Hindi'],
    },
  ],
  // Note: sameAs is intentionally omitted until verified official social/business profile links are supplied by the client
};

export const WEBSITE_SCHEMA = {
  '@context': 'https://schema.org',
  '@type': 'WebSite',
  '@id': `${BASE_URL}/#website`,
  url: BASE_URL,
  name: 'Onecore Pharma',
  publisher: { '@id': `${BASE_URL}/#organization` },
  potentialAction: {
    '@type': 'SearchAction',
    target: {
      '@type': 'EntryPoint',
      urlTemplate: `${BASE_URL}/areas-of-care?q={search_term_string}`,
    },
    'query-input': 'required name=search_term_string',
  },
};

export const THERAPEUTIC_DIVISIONS = [
  { code: 'CYTOS', specialty: 'Oncology', slug: 'cytos', desc: 'Targeted therapies, supportive care in cancer, and specialized clinical nutrition.' },
  { code: 'FEMME', specialty: 'Women’s Health', slug: 'femme', desc: 'Obstetrics, gynaecology, fertility support, PCOS management, and hormonal health.' },
  { code: 'NEURIX', specialty: 'Neurology', slug: 'neurix', desc: 'Peripheral neuropathy rejuvenation, cognitive support, and neuroprotective formulations.' },
  { code: 'ORTHEON', specialty: 'Orthopaedics', slug: 'ortheon', desc: 'Joint mobility, cartilage regeneration, bone mineral support, and pain management.' },
  { code: 'VELLIS', specialty: 'Dermatology', slug: 'vellis', desc: 'Evidence-based skincare, acne treatments, antifungal regimens, and barrier repair.' },
  { code: 'EYERIX', specialty: 'Ophthalmology', slug: 'eyerix', desc: 'Dry eye relief, ocular anti-infectives, allergy relief, and retinal care.' },
  { code: 'OTIRA', specialty: 'ENT', slug: 'otira', desc: 'Ear, nose, and throat clinical therapies, mucosal healing, and decongestants.' },
  { code: 'PEDIAPLUS', specialty: 'Paediatrics', slug: 'pediaplus', desc: 'Child-safe paediatric formulations, drops, syrups, and developmental nutrition.' },
  { code: 'OMNARA', specialty: 'General Medicine', slug: 'omnara', desc: 'Primary care, gastrointestinal health, broad-spectrum anti-infectives, and analgesics.' },
];

export const PUBLIC_ROUTES_CONFIG = {
  '/': {
    title: 'Onecore Pharma — Purposeful Formulations, Dependable Quality',
    description: 'Onecore Pharma is a modern pharmaceutical company developing purposeful formulations and healthcare solutions centered on patients and healthcare professionals.',
    canonical: `${BASE_URL}/`,
    schemaType: 'WebPage',
    h1: 'Purposeful Formulations, Dependable Quality',
    lead: 'Onecore Pharma is an Indian pharmaceutical company formulating, manufacturing, and distributing focused therapies across nine specialized clinical divisions.',
    sections: [
      {
        heading: 'Areas of Care',
        body: 'Specialized pharmaceutical disciplines spanning Oncology (CYTOS), Women’s Health (FEMME), Neurology (NEURIX), Orthopaedics (ORTHEON), Dermatology (VELLIS), Ophthalmology (EYERIX), ENT (OTIRA), Paediatrics (PEDIAPLUS), and General Medicine (OMNARA).',
      },
      {
        heading: 'Quality & Manufacturing Excellence',
        body: 'All formulations are produced in certified cGMP compliant facilities adhering to rigorous laboratory release protocols, validated cleanroom environments, and international pharmacopeia standards.',
      },
      {
        heading: 'Medical Safety & Pharmacovigilance',
        body: 'Dedicated clinical safety desk monitoring patient outcomes. Suspected adverse events can be reported directly to info@onecorepharma.in or +91 8169255034.',
      },
    ],
  },
  '/about': {
    title: 'About Onecore Pharma — Purpose, Leadership & Mission',
    description: 'Learn about Onecore Pharma, our research philosophy, leadership standards, and commitment to delivering dependable quality pharmaceuticals.',
    canonical: `${BASE_URL}/about`,
    schemaType: 'AboutPage',
    h1: 'About Onecore Pharma',
    lead: 'Bridging pharmaceutical precision and clinical accessibility through patient-centered formulations.',
    sections: [
      {
        heading: 'Our Purpose & Vision',
        body: 'Onecore Pharma was founded with a singular conviction: that modern healthcare requires purposeful formulations that healthcare providers trust and patients can depend upon every day.',
      },
      {
        heading: 'Nine Focused Clinical Disciplines',
        body: 'We organize our research and commercial operations into specialized divisions, ensuring dedicated therapeutic focus from oncology supportive care to paediatric oral doses.',
      },
      {
        heading: 'Corporate Headquarters',
        body: 'Located at 111/A, Part A, Kushal Mangal Industrial Estate, Survey No. 16, Tungareshwar Phata, Sativali, Vasai (East), Thane - 401208, Maharashtra, India. General inquiries: info@onecorepharma.in.',
      },
    ],
  },
  '/areas-of-care': {
    title: 'Areas of Care — Therapeutic Divisions | Onecore Pharma',
    description: 'Explore Onecore Pharma’s nine specialized therapeutic divisions spanning Oncology, Women’s Health, Neurology, Orthopaedics, Dermatology, and more.',
    canonical: `${BASE_URL}/areas-of-care`,
    schemaType: 'CollectionPage',
    h1: 'Specialized Areas of Care',
    lead: 'Nine focused divisions delivering targeted therapeutic solutions for specific patient populations.',
    sections: [
      {
        heading: 'Therapeutic Divisions Overview',
        body: 'CYTOS (Oncology), FEMME (Women’s Health), NEURIX (Neurology), ORTHEON (Orthopaedics), VELLIS (Dermatology), EYERIX (Ophthalmology), OTIRA (ENT), PEDIAPLUS (Paediatrics), and OMNARA (General Medicine).',
      },
    ],
  },
  '/quality-manufacturing': {
    title: 'Quality & Manufacturing Standards — cGMP Compliance | Onecore Pharma',
    description: 'Learn about Onecore Pharma’s rigorous quality control, cGMP certified manufacturing environments, and analytical testing protocols.',
    canonical: `${BASE_URL}/quality-manufacturing`,
    schemaType: 'WebPage',
    h1: 'Quality & Manufacturing Excellence',
    lead: 'Engineered for absolute clinical consistency, purity, and safety across every manufactured batch.',
    sections: [
      {
        heading: 'Current Good Manufacturing Practice (cGMP)',
        body: 'Stringent manufacturing protocols conforming to national and international regulatory standards, ensuring batch-to-batch uniformity and chemical stability.',
      },
      {
        heading: 'Analytical Testing & Quality Control',
        body: 'Comprehensive multi-stage testing including high-performance liquid chromatography (HPLC), dissolution profiling, microbiological assays, and accelerated stability studies.',
      },
    ],
  },
  '/patients-caregivers': {
    title: 'Patients & Caregivers — Condition & Medication Guides | Onecore Pharma',
    description: 'Helpful resources, condition awareness, safe medication practices, and caregiver support from Onecore Pharma.',
    canonical: `${BASE_URL}/patients-caregivers`,
    schemaType: 'WebPage',
    h1: 'Patient & Caregiver Support',
    lead: 'Clear information, adherence guides, and clinical support designed to empower patients and families throughout their treatment journeys.',
    sections: [
      {
        heading: 'Medication Adherence & Safety',
        body: 'Follow dosage instructions precisely as prescribed by your treating physician. Store medications in cool, dry conditions away from direct sunlight.',
      },
      {
        heading: 'Adverse Event Reporting',
        body: 'If you experience unexpected symptoms or suspected adverse reactions, consult your physician and notify our safety team at info@onecorepharma.in.',
      },
    ],
  },
  '/partnerships': {
    title: 'Distribution & Franchise Partnerships | Onecore Pharma',
    description: 'Collaborate with Onecore Pharma. Institutional distribution, PCD pharmaceutical franchise opportunities, and commercial procurement partnerships.',
    canonical: `${BASE_URL}/partnerships`,
    schemaType: 'WebPage',
    h1: 'Distribution & Commercial Partnerships',
    lead: 'Expanding clinical access through reliable supply chain networks and regional distribution partners.',
    sections: [
      {
        heading: 'Commercial Collaboration Opportunities',
        body: 'Onecore Pharma collaborates with certified pharmaceutical distributors, hospitals, government institutions, and PCD franchise partners across India.',
      },
      {
        heading: 'Partner Enquiry Desk',
        body: 'Reach our commercial desk at info@onecorepharma.in or call +91 8169255034.',
      },
    ],
  },
  '/news': {
    title: 'News & Perspectives — Corporate & Clinical Updates | Onecore Pharma',
    description: 'Read the latest company announcements, formulation launches, therapeutic insights, and healthcare perspectives from Onecore Pharma.',
    canonical: `${BASE_URL}/news`,
    schemaType: 'CollectionPage',
    h1: 'News & Clinical Perspectives',
    lead: 'Insights on therapeutic innovation, corporate milestones, and healthcare developments.',
    sections: [
      {
        heading: 'Latest Updates',
        body: 'Official press releases, portfolio expansions, regulatory filings, and therapeutic awareness articles.',
      },
    ],
  },
  '/contact': {
    title: 'Contact Onecore Pharma — Corporate Office & Medical Enquiries',
    description: 'Get in touch with Onecore Pharma. Reach our corporate office in Vasai (East), Thane, submit partner inquiries, or report adverse medical events.',
    canonical: `${BASE_URL}/contact`,
    schemaType: 'ContactPage',
    h1: 'Contact Onecore Pharma',
    lead: 'Direct communication channels for healthcare professionals, distribution partners, patients, and caregivers.',
    sections: [
      {
        heading: 'Registered Office',
        body: '111/A, Part A, Kushal Mangal Industrial Estate, Survey No. 16, Tungareshwar Phata, Sativali, Vasai (East), Thane - 401208, Maharashtra, India.',
      },
      {
        heading: 'Contact Coordinates',
        body: 'General Desk: info@onecorepharma.in | Business Desk: info@onecorepharma.in | Primary Telephone: +91 8169255034 | Business Hours: Mon – Sat, 10:00 AM – 7:00 PM IST.',
      },
      {
        heading: 'Adverse Event & Pharmacovigilance Desk',
        body: 'For medical product inquiries or adverse event reporting, email info@onecorepharma.in.',
      },
    ],
  },
  '/privacy': {
    title: 'Privacy Statement — Data Protection & Privacy Policy | Onecore Pharma',
    description: 'Official privacy statement of Onecore Pharma Pvt. Ltd. detailing data collection, processing standards, cookie policies, and user privacy rights.',
    canonical: `${BASE_URL}/privacy`,
    schemaType: 'WebPage',
    h1: 'Privacy Statement',
    lead: 'Commitment to protecting your personal data, privacy rights, and digital communications.',
    sections: [
      {
        heading: 'Data Collection & Purpose',
        body: 'Onecore Pharma collects and processes personal information strictly to fulfill inquiries, commercial requests, and comply with pharmacovigilance safety regulations.',
      },
      {
        heading: 'Cookies & User Rights',
        body: 'We utilize essential and analytics cookies to enhance website navigation. You may adjust cookie preferences anytime via our Cookie Preferences controller.',
      },
    ],
  },
  '/disclaimer': {
    title: 'Terms of Use & Legal Disclaimer | Onecore Pharma',
    description: 'Official conditions of website use, regulatory disclaimers, and medical information notices for Onecore Pharma.',
    canonical: `${BASE_URL}/disclaimer`,
    schemaType: 'WebPage',
    h1: 'Terms of Use & Disclaimer',
    lead: 'Regulatory notices, medical boundaries, and terms governing digital portal access.',
    sections: [
      {
        heading: 'Medical Information Notice',
        body: 'The content provided on this website is for informational and educational awareness only and is not a substitute for professional medical advice, clinical diagnosis, or prescription treatment.',
      },
      {
        heading: 'Product Availability',
        body: 'Formulation specifications, indications, and packaging are subject to regulatory approvals in applicable healthcare jurisdictions.',
      },
    ],
  },
  '/sitemap': {
    title: 'Site Map — Complete Directory of Onecore Pharma',
    description: 'HTML site map and structured index of all corporate pages, therapeutic divisions, and patient resources.',
    canonical: `${BASE_URL}/sitemap`,
    schemaType: 'WebPage',
    h1: 'Site Map Directory',
    lead: 'Comprehensive visual index of Onecore Pharma web resources and clinical divisions.',
    sections: [
      {
        heading: 'Main Pages',
        body: 'Home, About, Quality & Manufacturing, Patients & Caregivers, Areas of Care, Partnerships, News, Contact, Privacy, Disclaimer, and Sitemap.',
      },
    ],
  },
};

// Add division pages dynamically
THERAPEUTIC_DIVISIONS.forEach((div) => {
  const path = `/areas-of-care/${div.slug}`;
  PUBLIC_ROUTES_CONFIG[path] = {
    title: `${div.code} — ${div.specialty} Division | Onecore Pharma`,
    description: `${div.desc} Learn about Onecore Pharma's specialized ${div.specialty} formulations and clinical care solutions.`,
    canonical: `${BASE_URL}${path}`,
    schemaType: 'WebPage',
    h1: `${div.code} — ${div.specialty}`,
    lead: div.desc,
    sections: [
      {
        heading: 'Clinical Discipline & Focus',
        body: `The ${div.code} division is dedicated to advancing ${div.specialty.toLowerCase()} care through targeted pharmaceutical formulations and clinical quality standards.`,
      },
      {
        heading: 'Division Formulations',
        body: `For clinical monographs, active ingredients, and administration details, consult your healthcare specialist or contact info@onecorepharma.in.`,
      },
    ],
  };
});

// Key formulation monograph
PUBLIC_ROUTES_CONFIG['/areas-of-care/ortheon/oneflexo'] = {
  title: 'OneFLEXO Monograph — Advanced Joint Mobility Formulation | Onecore Pharma',
  description: 'Clinical monograph for OneFLEXO: Undenatured Collagen Type II, Rosehip Extract, and Boswellia Serrata for joint flexibility and cartilage health.',
  canonical: `${BASE_URL}/areas-of-care/ortheon/oneflexo`,
  schemaType: 'WebPage',
  h1: 'OneFLEXO Joint Mobility Monograph',
  lead: 'Multimodal joint protection formula combining Undenatured Collagen Type II, Rosehip extract, and Boswellia serrata.',
  sections: [
    {
      heading: 'Active Formulation Composition',
      body: 'Contains Undenatured Collagen Type II (UC-II), Rosehip Extract, and standardized Boswellia Serrata extract to support cartilage integrity and ease joint discomfort.',
    },
    {
      heading: 'Mechanism of Action',
      body: 'Undenatured Collagen Type II modulates immune response through oral tolerization, mitigating cartilage breakdown, while Boswellia and Rosehip inhibit 5-LOX inflammatory pathways.',
    },
  ],
};

/**
 * Generates semantic HTML for non-JS clients.
 */
export function generateSemanticHtml(routeConfig) {
  const sectionsHtml = (routeConfig.sections || [])
    .map(
      (sec) => `
    <section class="py-6 border-b border-gray-200">
      <h2 class="text-2xl font-bold text-gray-900 mb-3">${escapeHtml(sec.heading)}</h2>
      <p class="text-gray-700 leading-relaxed">${escapeHtml(sec.body)}</p>
    </section>`
    )
    .join('\n');

  return `
  <div class="onecore-semantic-snapshot max-w-4xl mx-auto px-6 py-12 text-[#121212] font-sans">
    <header class="mb-8 pb-6 border-b border-gray-200">
      <a href="/" class="text-sm font-bold uppercase tracking-wider text-[#D52B1E] block mb-3">Onecore Pharma</a>
      <h1 class="text-4xl sm:text-5xl font-serif font-light text-[#121212] mb-4">${escapeHtml(routeConfig.h1)}</h1>
      <p class="text-lg text-gray-700 leading-relaxed">${escapeHtml(routeConfig.lead)}</p>
    </header>

    <main class="space-y-6">
      ${sectionsHtml}
    </main>

    <footer class="mt-12 pt-8 border-t border-gray-200 text-sm text-gray-600 space-y-4">
      <div class="flex flex-wrap gap-4 font-medium text-[#121212]">
        <a href="/" class="hover:underline">Home</a>
        <a href="/about" class="hover:underline">About</a>
        <a href="/areas-of-care" class="hover:underline">Areas of Care</a>
        <a href="/quality-manufacturing" class="hover:underline">Quality & Manufacturing</a>
        <a href="/contact" class="hover:underline">Contact</a>
        <a href="/privacy" class="hover:underline">Privacy Statement</a>
        <a href="/disclaimer" class="hover:underline">Terms of Use</a>
        <a href="/sitemap" class="hover:underline">Sitemap</a>
      </div>
      <p>Onecore Pharma Pvt. Ltd. | 111/A, Part A, Kushal Mangal Industrial Estate, Survey No. 16, Tungareshwar Phata, Sativali, Vasai (East), Thane - 401208, Maharashtra, India | Email: <a href="mailto:info@onecorepharma.in" class="text-[#D52B1E] underline">info@onecorepharma.in</a> | Phone: <a href="tel:8169255034" class="text-[#D52B1E] underline">+91 8169255034</a></p>
      <p class="text-xs text-gray-500">© 2026 Onecore Pharma Pvt. Ltd. The medical information on this website is provided for educational and clinical awareness only.</p>
    </footer>
  </div>`;
}

/**
 * Generates clean Markdown for text/markdown content negotiation.
 */
export function generateRouteMarkdown(routeConfig) {
  const sectionsMd = (routeConfig.sections || [])
    .map((sec) => `## ${sec.heading}\n\n${sec.body}`)
    .join('\n\n');

  return `# ${routeConfig.h1}

> ${routeConfig.lead}

**Canonical URL:** ${routeConfig.canonical}  
**Publisher:** Onecore Pharma Pvt. Ltd. (https://onecorepharma.in)

${sectionsMd}

---

## Direct Coordinates & Inquiries
- **Registered Office:** 111/A, Part A, Kushal Mangal Industrial Estate, Survey No. 16, Tungareshwar Phata, Sativali, Vasai (East), Thane - 401208, Maharashtra, India
- **General & Product Desk:** [info@onecorepharma.in](mailto:info@onecorepharma.in)
- **Primary Telephone:** [+91 8169255034](tel:8169255034)
- **Operating Hours:** Monday – Saturday, 10:00 AM – 7:00 PM IST
- **Adverse Event Reporting:** [info@onecorepharma.in](mailto:info@onecorepharma.in)

## Useful Links
- [All Areas of Care](https://onecorepharma.in/areas-of-care)
- [Quality & Manufacturing](https://onecorepharma.in/quality-manufacturing)
- [Distribution Partnerships](https://onecorepharma.in/partnerships)
- [llms.txt Summary](https://onecorepharma.in/llms.txt)
- [XML Sitemap](https://onecorepharma.in/sitemap.xml)
- [MCP Service Descriptor](https://onecorepharma.in/.well-known/mcp/server-card.json)
`;
}

/**
 * Builds Schema.org JSON-LD structure for a specific route.
 */
export function generateRouteJsonLd(routeConfig, pathname, sameAsUrls = []) {
  const orgSchema = Array.isArray(sameAsUrls) && sameAsUrls.length > 0
    ? { ...ORGANIZATION_SCHEMA, sameAs: sameAsUrls }
    : ORGANIZATION_SCHEMA;

  const pageSchema = {
    '@context': 'https://schema.org',
    '@type': routeConfig.schemaType || 'WebPage',
    '@id': `${routeConfig.canonical}#webpage`,
    url: routeConfig.canonical,
    name: routeConfig.title,
    description: routeConfig.description,
    isPartOf: { '@id': `${BASE_URL}/#website` },
    publisher: { '@id': `${BASE_URL}/#organization` },
    inLanguage: 'en-US',
  };

  if (pathname === '/' || pathname === '') {
    return [orgSchema, WEBSITE_SCHEMA, pageSchema];
  }

  if (pathname === '/about') {
    return [
      orgSchema,
      {
        ...pageSchema,
        '@type': 'AboutPage',
        mainEntity: { '@id': `${BASE_URL}/#organization` },
      },
    ];
  }

  if (pathname === '/contact') {
    return [
      orgSchema,
      {
        ...pageSchema,
        '@type': 'ContactPage',
        mainEntity: { '@id': `${BASE_URL}/#organization` },
      },
    ];
  }

  return [orgSchema, pageSchema];
}

function escapeHtml(str) {
  if (!str) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

