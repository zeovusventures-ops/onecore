import path from 'path';
import fs from 'fs';
import { fileURLToPath } from 'url';
import {
  PUBLIC_ROUTES_CONFIG,
  generateSemanticHtml,
  generateRouteMarkdown,
  generateRouteJsonLd,
} from '../services/publicPageData.js';
import {
  findPublicProduct,
  findPublicNewsArticle,
  getVerifiedSameAsUrls,
} from '../services/catalogLookup.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const publicDir = path.resolve(__dirname, '../../public');
const distDir = path.resolve(__dirname, '../../dist');
const notFoundHtmlPath = path.resolve(publicDir, '404.html');

// Cache the base index.html template from dist (or root if dist not yet built)
let cachedIndexHtml = null;
function getIndexHtmlTemplate() {
  if (cachedIndexHtml) return cachedIndexHtml;
  const distIndex = path.join(distDir, 'index.html');
  if (fs.existsSync(distIndex)) {
    cachedIndexHtml = fs.readFileSync(distIndex, 'utf-8');
    return cachedIndexHtml;
  }
  const rootIndex = path.resolve(__dirname, '../../index.html');
  if (fs.existsSync(rootIndex)) {
    cachedIndexHtml = fs.readFileSync(rootIndex, 'utf-8');
    return cachedIndexHtml;
  }
  return '<!doctype html><html><head><title>Onecore Pharma</title></head><body><div id="root"></div></body></html>';
}

// Map canonical alias redirects to prevent duplicate pages and match App.jsx fallback routes
const ALIAS_REDIRECTS = {
  '/terms': '/disclaimer',
  '/distribution-partnerships': '/partnerships',
  '/principles': '/quality-manufacturing#principles',
  '/partner-form': '/partnerships#partner-form',
  '/enquiry-form': '/contact#enquiry-form',
  '/contact-details': '/contact#contact-details',
  '/for-patients': '/patients-caregivers#for-patients',
  '/for-professionals': '/patients-caregivers#for-professionals',
  '/healthcare-professionals': '/patients-caregivers#for-professionals',
  '/careers': '/about',
  '/research-quality': '/quality-manufacturing',
  '/patient-safety': '/patients-caregivers#patient-safety',
  '/areas-of-care/womens-health': '/areas-of-care/femme',
  '/areas-of-care/women-health': '/areas-of-care/femme',
  '/areas-of-care/womenshealth': '/areas-of-care/femme',
  '/areas-of-care/reproductive-health': '/areas-of-care/femme',
  '/areas-of-care/paediatrics': '/areas-of-care/pediaplus',
  '/areas-of-care/pediatrics': '/areas-of-care/pediaplus',
  '/areas-of-care/paediatric': '/areas-of-care/pediaplus',
  '/areas-of-care/pediatric': '/areas-of-care/pediaplus',
  '/areas-of-care/pedia': '/areas-of-care/pediaplus',
  '/areas-of-care/orthopaedics': '/areas-of-care/ortheon',
  '/areas-of-care/orthopedic': '/areas-of-care/ortheon',
  '/areas-of-care/orthopedics': '/areas-of-care/ortheon',
  '/areas-of-care/orthopaedic': '/areas-of-care/ortheon',
  '/areas-of-care/neurology': '/areas-of-care/neurix',
  '/areas-of-care/neuro': '/areas-of-care/neurix',
  '/areas-of-care/neurological': '/areas-of-care/neurix',
  '/areas-of-care/ophthalmology': '/areas-of-care/eyerix',
  '/areas-of-care/ophthalmic': '/areas-of-care/eyerix',
  '/areas-of-care/eyrix': '/areas-of-care/eyerix',
  '/areas-of-care/ocular': '/areas-of-care/eyerix',
  '/areas-of-care/eye-care': '/areas-of-care/eyerix',
  '/areas-of-care/eye': '/areas-of-care/eyerix',
  '/areas-of-care/dermatology': '/areas-of-care/vellis',
  '/areas-of-care/derma': '/areas-of-care/vellis',
  '/areas-of-care/skin': '/areas-of-care/vellis',
  '/areas-of-care/skin-care': '/areas-of-care/vellis',
  '/areas-of-care/ent': '/areas-of-care/otira',
  '/areas-of-care/ear-nose-throat': '/areas-of-care/otira',
  '/areas-of-care/ear-nose-and-throat': '/areas-of-care/otira',
  '/areas-of-care/general-medicine': '/areas-of-care/omnara',
  '/areas-of-care/general': '/areas-of-care/omnara',
  '/areas-of-care/internal-medicine': '/areas-of-care/omnara',
  '/areas-of-care/oncology': '/areas-of-care/cytos',
  '/areas-of-care/cancer-care': '/areas-of-care/cytos',
  '/areas-of-care/cancer': '/areas-of-care/cytos',
};

/**
 * Express middleware for AI Agent Readiness:
 * - Content Signals & Sitemaps
 * - /llms.txt plain text
 * - MCP Server Card
 * - Markdown Content Negotiation
 * - RFC 8288 Link response headers
 * - JS-independent semantic HTML & JSON-LD injection
 * - Real HTTP 404 responses for nonexistent routes
 */
export async function seoMiddleware(req, res, next) {
  // Only process GET and HEAD requests
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    return next();
  }

  // 1. Direct Static Protocol Endpoints
  if (req.path === '/robots.txt') {
    const robotsPath = path.join(publicDir, 'robots.txt');
    if (fs.existsSync(robotsPath)) {
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      return res.status(200).sendFile(robotsPath);
    }
  }

  if (req.path === '/sitemap.xml') {
    const sitemapPath = path.join(publicDir, 'sitemap.xml');
    if (fs.existsSync(sitemapPath)) {
      res.setHeader('Content-Type', 'application/xml; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      return res.status(200).sendFile(sitemapPath);
    }
  }

  if (req.path === '/llms.txt') {
    const llmsPath = path.join(publicDir, 'llms.txt');
    if (fs.existsSync(llmsPath)) {
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      return res.status(200).sendFile(llmsPath);
    }
  }

  if (req.path === '/llms-full.txt') {
    const llmsFullPath = path.join(publicDir, 'llms-full.txt');
    if (fs.existsSync(llmsFullPath)) {
      res.setHeader('Content-Type', 'text/plain; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      return res.status(200).sendFile(llmsFullPath);
    }
  }

  if (req.path === '/.well-known/mcp/server-card.json') {
    const serverCardPath = path.join(publicDir, '.well-known/mcp/server-card.json');
    if (fs.existsSync(serverCardPath)) {
      res.setHeader('Content-Type', 'application/json; charset=utf-8');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      return res.status(200).sendFile(serverCardPath);
    }
  }

  // Normalize path (strip trailing slash if not root)
  const pathname = req.path.length > 1 && req.path.endsWith('/') ? req.path.slice(0, -1) : req.path;

  // 2. Canonical Alias Redirects
  if (ALIAS_REDIRECTS[pathname]) {
    return res.redirect(301, ALIAS_REDIRECTS[pathname]);
  }

  // 3. Known Public Routes
  let routeConfig = PUBLIC_ROUTES_CONFIG[pathname];

  // If not in static config, check dynamic product routes (/areas-of-care/:division/:productSlug)
  if (!routeConfig && pathname.startsWith('/areas-of-care/')) {
    const parts = pathname.split('/').filter(Boolean);
    if (parts.length === 3) {
      const [, divisionSlug, productSlug] = parts;
      const prod = await findPublicProduct(divisionSlug, productSlug);
      if (prod) {
        const canonicalPath = `/areas-of-care/${prod.canonicalDivisionSlug}/${prod.slug}`;
        const leadText = prod.shortDescription || `Specialized formulation in ${prod.categoryName}.`;
        const descText = prod.seoDescription || leadText || `${prod.name} formulation by Onecore Pharma.`;
        routeConfig = {
          title: prod.seoTitle || `${prod.name} — ${prod.categoryName} | Onecore Pharma`,
          description: descText,
          canonical: `https://onecorepharma.in${canonicalPath}`,
          schemaType: 'WebPage',
          h1: prod.name,
          lead: leadText,
          sections: [
            {
              heading: 'Composition & Active Ingredients',
              body: prod.composition || 'Clinical formulation details available via healthcare provider inquiry.',
            },
            {
              heading: 'Clinical Overview',
              body: prod.fullDescription || leadText,
            },
            {
              heading: 'Therapeutic Area',
              body: `Belongs to ${prod.categoryName}.`,
            },
          ],
        };
      }
    }
  }

  // Dynamic News article routes (/news/:slug)
  if (!routeConfig && pathname.startsWith('/news/')) {
    const parts = pathname.split('/').filter(Boolean);
    if (parts.length === 2) {
      const article = await findPublicNewsArticle(parts[1]);
      if (article) {
        routeConfig = {
          title: article.seo_title || `${article.title} | Onecore Pharma`,
          description: article.seo_description || article.excerpt || `${article.title} — Onecore Pharma News & Perspectives.`,
          canonical: `https://onecorepharma.in/news/${article.slug}`,
          schemaType: 'WebPage',
          h1: article.title,
          lead: article.excerpt || `Published under ${article.category || 'News & Perspectives'}.`,
          sections: [
            {
              heading: article.category || 'Perspective Overview',
              body: article.excerpt || 'Corporate and clinical updates from Onecore Pharma.',
            },
          ],
        };
      }
    }
  }

  // If matched public route
  if (routeConfig) {
    // 4. Markdown Content Negotiation
    const acceptHeader = req.headers['accept'] || '';
    if (acceptHeader.includes('text/markdown')) {
      const mdContent = generateRouteMarkdown(routeConfig);
      res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
      res.setHeader(
        'Link',
        `</llms.txt>; rel="describedby"; type="text/plain", </.well-known/mcp/server-card.json>; rel="service-desc"; type="application/json", <${routeConfig.canonical}>; rel="canonical"`
      );
      return res.status(200).send(mdContent);
    }

    // 5. HTML Delivery with Pre-rendered Content, SEO Metadata & JSON-LD
    const template = getIndexHtmlTemplate();
    const sameAsUrls = await getVerifiedSameAsUrls();
    const jsonLdData = generateRouteJsonLd(routeConfig, pathname, sameAsUrls);
    const semanticContent = generateSemanticHtml(routeConfig);

    let html = template;

    // Replace Title
    html = html.replace(/<title>.*?<\/title>/i, `<title>${escapeHtml(routeConfig.title)}</title>`);

    // Replace or Inject Meta Description
    if (html.includes('<meta name="description"')) {
      html = html.replace(
        /<meta name="description" content=".*?"\s*\/?>/i,
        `<meta name="description" content="${escapeHtml(routeConfig.description)}" />`
      );
    } else {
      html = html.replace(
        '</head>',
        `  <meta name="description" content="${escapeHtml(routeConfig.description)}" />\n  </head>`
      );
    }

    // Inject Canonical Link & JSON-LD into Head
    const headInjection = `
    <link rel="canonical" href="${routeConfig.canonical}" />
    <script type="application/ld+json">
${JSON.stringify(jsonLdData, null, 2)}
    </script>
  </head>`;
    html = html.replace('</head>', headInjection);

    // Inject Semantic Content into <div id="root"></div>
    // React's ReactDOM.createRoot on client will cleanly mount over this without hydration mismatch!
    html = html.replace('<div id="root"></div>', `<div id="root">${semanticContent}</div>`);

    // Emit RFC 8288 Link Headers
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    res.setHeader(
      'Link',
      `</llms.txt>; rel="describedby"; type="text/plain", </.well-known/mcp/server-card.json>; rel="service-desc"; type="application/json", <${routeConfig.canonical}>; rel="canonical"`
    );

    return res.status(200).send(html);
  }

  // 6. Admin Routes & Client-Side Protected SPA Pages
  if (pathname === '/admin' || pathname.startsWith('/admin/')) {
    const template = getIndexHtmlTemplate();
    res.setHeader('Content-Type', 'text/html; charset=utf-8');
    return res.status(200).send(template);
  }

  // 7. Unknown Nonexistent Routes -> Real HTTP 404
  res.setHeader('Content-Type', 'text/html; charset=utf-8');
  if (fs.existsSync(notFoundHtmlPath)) {
    return res.status(404).sendFile(notFoundHtmlPath);
  }
  return res.status(404).send('<!doctype html><html><body><h1>404 Not Found</h1></body></html>');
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

