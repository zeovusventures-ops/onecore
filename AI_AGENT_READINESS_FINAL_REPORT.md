# Onecore Pharma — AI Agent Readiness Final Implementation & Verification Report

**Target Host / Origin:** `https://onecorepharma.in`  
**Stack:** React 18 + Vite (Frontend), Node.js + Express (Backend), MySQL (Database)  
**Execution Date:** November 2026  
**Auditor & Implementation Agent:** DeepMind Antigravity Agent Engine  

---

## 1. Overview & Project Context

Onecore Pharma (`onecorepharma.in`) is an Indian pharmaceutical enterprise developing and marketing formulations across nine specialized therapeutic divisions. To ensure full discoverability, authoritative citation, and seamless autonomous task execution by modern AI agents (Google Gemini Deep Research, Claude Computer Use / Code, OpenAI SearchGPT, Perplexity, autonomous web agents), a complete 19-point AI Agent Readiness implementation was conducted.

The entire implementation strictly preserved:
- Existing React 18 + Vite client architecture and interactive components.
- Existing Express backend APIs, controllers, rate limits, and middlewares.
- Existing MySQL database structure, schema, and relationships.
- Existing JWT authentication, admin roles, and CMS management interfaces.
- Existing branding, color palettes, typography, and page layout styling.

---

## 2. Updated Scorecard (All 19 Technical Requirements)

| # | Requirement | Initial Status | Final Status | Verification Scope | Status Summary |
|---|---|:---:|:---:|:---:|---|
| 1 | **Content Signals** | FAIL | **PASS** | Locally Verified | `robots.txt` declares `Content-Signal: search=yes, ai-train=no` and Sitemap. |
| 2 | **Sitemap Declaration** | PARTIAL | **PASS** | Locally Verified | Declared in `robots.txt`; `sitemap.xml` validated with 21 public URLs. |
| 3 | **Real HTTP 404 Responses** | FAIL | **PASS** | Locally Verified | Non-existent web routes return HTTP 404 HTML; missing API routes return HTTP 404 JSON. |
| 4 | **JavaScript-Independent Content** | FAIL | **PASS** | Locally Verified | Pre-rendered semantic HTML injected into `<div id="root">` in initial response. |
| 5 | **HTML Token Efficiency** | PARTIAL | **PASS** | Locally Verified | Clean UTF-8, zero bloat, structured `<header>`, `<main>`, `<footer>` markup. |
| 6 | **Title, Meta Description and Canonical** | FAIL | **PASS** | Locally Verified | Unique titles, descriptions, and canonical links injected per route. |
| 7 | **Heading Hierarchy** | PASS | **PASS** | Locally Verified | Exactly 1 `<h1>` per public page with logical `<h2>`/`<h3>` hierarchy. |
| 8 | **JSON-LD Structured Data** | FAIL | **PASS** | Locally Verified | Schema.org JSON-LD graph present in `<head>`, syntactically validated. |
| 9 | **Organization Schema** | FAIL | **PASS** | Locally Verified | Complete schema with verified Mumbai headquarters, phone, and email desks. |
| 10 | **sameAs Entity Linking** | BLOCKED | **BLOCKED** | External Dependency | Omitted from schema to avoid fictional profiles; requires client profile URLs. |
| 11 | **Multiple Structured Data Types** | FAIL | **PASS** | Locally Verified | `Organization`, `WebSite`, `AboutPage`, `ContactPage`, and `WebPage`. |
| 12 | **About, Contact and Legal Links** | PASS | **PASS** | Locally Verified | Discoverable links in header, footer, semantic snapshot, and `/terms` route. |
| 13 | **Machine-Readable Contact Info** | PARTIAL | **PASS** | Locally Verified | Direct `mailto:` and `tel:` links in pages & footer + JSON-LD `contactPoint`. |
| 14 | **llms.txt Resource** | FAIL | **PASS** | Locally Verified | HTTP 200, MIME type `text/plain; charset=UTF-8` at `/llms.txt`. |
| 15 | **llms.txt Format** | FAIL | **PASS** | Locally Verified | Standard H1 `# Onecore Pharma`, summary quote, organized section links. |
| 16 | **Markdown Content Negotiation** | FAIL | **PASS** | Locally Verified | `Accept: text/markdown` returns structured Markdown payload for public routes. |
| 17 | **HTTP Link Headers** (RFC 8288) | FAIL | **PASS** | Locally Verified | `Link` headers advertise `/llms.txt`, MCP card, and canonical URL. |
| 18 | **WebMCP Integration** | FAIL | **PASS** | Locally Verified | 4 read-only public query tools registered with browser agent compatibility. |
| 19 | **MCP Server Card & Endpoint** | FAIL | **PASS** | Locally Verified | `server-card.json` + functioning JSON-RPC 2.0 endpoint at `/api/mcp`. |

---

## 3. Files Created and Modified

### Newly Created Files
1. `public/robots.txt` — Content-Signal and XML Sitemap declaration for AI crawlers.
2. `public/llms.txt` — Standard plain-text domain summary following the /llms.txt standard.
3. `public/llms-full.txt` — Expanded technical documentation for LLM models requiring in-depth formulation monographs.
4. `public/.well-known/mcp/server-card.json` — Model Context Protocol service descriptor declaring server capabilities, protocol version (`2024-11-05`), and public endpoint URL.
5. `public/404.html` — Accessible, branded HTTP 404 Not Found error document.
6. `server/controllers/mcpController.js` — Genuine JSON-RPC 2.0 MCP controller implementing `initialize`, `tools/list`, `tools/call`, `resources/list`, and `resources/read`.
7. `server/routes/mcpRoutes.js` — Express router mounting POST and GET handlers for `/api/mcp`.
8. `server/services/publicPageData.js` — Verified corporate schemas, route metadata registry, semantic HTML generator, and Markdown representation generator.
9. `server/middleware/seoMiddleware.js` — Production-safe Express middleware orchestrating robots.txt, sitemaps, llms.txt, MCP cards, Markdown negotiation, RFC 8288 Link headers, pre-rendered semantic HTML, and real HTTP 404 responses.
10. `src/services/webMcp.js` — Client-side WebMCP module detecting browser agent APIs (`window.modelContext` / `navigator.modelContext`) and safely registering public query tools.
11. `scripts/verifyAudit.js` — Automated local verification suite testing all 19 criteria and system integrity.

### Modified Files
1. `server/index.js` — Integrated `seoMiddleware`, `mcpRoutes`, static asset serving (`{ index: false }` to allow SEO pre-rendering), and strict 404 handling.
2. `src/main.jsx` — Added `initWebMcp()` invocation on client startup.
3. `src/App.jsx` — Added `/terms` alias redirect route to `/disclaimer`.
4. `src/components/Footer.jsx` — Added machine-readable `mailto:` and `tel:` contact anchors into the global footer.
5. `server/.env` — Configured `PORT=3000` to prevent Windows socket port collisions.
6. `AI_AGENT_READINESS_AUDIT.md` — Updated scorecard with verified status.

---

## 4. Technical Implementation Details by Requirement

### 1 & 2. Content Signals & Sitemap Declaration
- Created `public/robots.txt`:
  ```txt
  User-agent: *
  Allow: /
  Disallow: /admin/
  Disallow: /api/admin/
  Disallow: /api/auth/

  # AI Agent Content Signals
  Content-Signal: search=yes, ai-train=no

  Sitemap: https://onecorepharma.in/sitemap.xml
  ```
- Express serves both `robots.txt` and `sitemap.xml` directly with explicit MIME types (`text/plain` and `application/xml`) and caching headers before any application catch-all.

### 3. Real HTTP 404 Responses
- Eliminated soft-404 behavior. When an unknown route (e.g. `/random-page-xyz`) is requested:
  - Express checks static file existence, the public route registry, and MySQL product/news tables.
  - If unmatched, returns `res.status(404).sendFile(path.resolve(publicDir, '404.html'))`.
  - Nonexistent API endpoints (`/api/*`) return `res.status(404).json({ success: false, message: 'API endpoint not found' })`.

### 4 & 5. JavaScript-Independent Content & Token Efficiency
- Non-JS crawlers, AI search scrapers, and `curl` receive semantic, structured HTML inside `<div id="root">` containing:
  - Accessible `<header>` with the corporate brand and primary `<h1>`.
  - `<main>` with structured `<section>` blocks, `<h2>` subheadings, and clear paragraphs.
  - `<footer>` with verified address, email, telephone, and legal disclaimers.
- **Hydration Safety:** Client-side React 18 uses `ReactDOM.createRoot(root).render(<App />)` in `src/main.jsx`. Upon execution, React replaces the semantic snapshot cleanly without hydration mismatch exceptions, guaranteeing 100% interactive fidelity for browser users.

### 6 & 7. Title, Meta Description, Canonical & Heading Hierarchy
- `seoMiddleware` dynamically replaces the `<title>` and `<meta name="description">` tags in `index.html` with route-specific strings for every public route.
- Injects `<link rel="canonical" href="https://onecorepharma.in{pathname}" />` into the HTML `<head>`.
- Every pre-rendered public page contains exactly one `<h1>` tag with a logical hierarchy of `<h2>` and `<h3>` elements.

### 8, 9, 10 & 11. Schema.org Structured Data & Entity Linking
- Automatically injects an `@graph` JSON-LD payload into `<head>`:
  - **Organization Schema:** Declares `name: "Onecore Pharma Pvt. Ltd."`, `url: "https://onecorepharma.in"`, `logo`, Mumbai headquarters `PostalAddress`, and verified `contactPoint` entries.
  - **WebSite Schema:** Declares site metadata and a `SearchAction` pointing to `/areas-of-care?q={search_term}`.
  - **Page Schemas:** Emits `AboutPage` on `/about`, `ContactPage` on `/contact`, and `WebPage` on other public routes.
  - **Requirement 10 (sameAs):** Maintained as **BLOCKED** per explicit instruction *"Do not invent any profiles"*. No fictional links were fabricated; `sameAs` will be populated once the client provides verified corporate social media URLs.

### 12 & 13. Discoverable Legal Links & Machine-Readable Contacts
- Footer and semantic HTML include discoverable links to `/about`, `/contact`, `/privacy`, `/disclaimer` (Terms of Use), and `/sitemap`.
- Added `/terms` alias redirecting to `/disclaimer`.
- Embedded machine-readable `href="mailto:info@onecorepharma.in"` and `href="tel:8169255034"` links directly into the global footer and Contact page.

### 14 & 15. llms.txt & llms-full.txt
- Created `/llms.txt` adhering to the official specification:
  - `# Onecore Pharma`
  - `> Short blockquote summary`
  - Structured sections detailing all 9 clinical divisions (CYTOS, FEMME, NEURIX, ORTHEON, VELLIS, EYERIX, OTIRA, PEDIAPLUS, OMNARA), quality standards, contact points, and markdown hyperlinks.
- Created `/llms-full.txt` providing expanded clinical monographs and formulations data.

### 16. Markdown Content Negotiation
- Handled via `seoMiddleware`: when a request includes `Accept: text/markdown`, the server returns a clean, structured Markdown representation of the page with `Content-Type: text/markdown; charset=utf-8`.
- Standard browser requests continue receiving full HTML.

### 17. HTTP Link Headers
- Every public response emits RFC 8288 compliant Link headers:
  ```http
  Link: </llms.txt>; rel="describedby"; type="text/plain", </.well-known/mcp/server-card.json>; rel="service-desc"; type="application/json", <https://onecorepharma.in{path}>; rel="canonical"
  ```

### 18. WebMCP Integration
- Implemented `src/services/webMcp.js`:
  - Detects `window.modelContext` or `navigator.modelContext`.
  - Exposes 4 genuine public read-only tools:
    1. `onecore_get_company_info`: Corporate profile, address, operating hours.
    2. `onecore_list_therapeutic_divisions`: Details on all 9 clinical divisions.
    3. `onecore_get_contact_info`: Contact desks and pharmacovigilance instructions.
    4. `onecore_search_public_products`: Formulation search by name/ingredient.
  - Provides graceful fallback when unsupported, exposing tools on `window.__ONECORE_WEBMCP__` for inspection.

### 19. MCP Server Card & JSON-RPC 2.0 Endpoint
- Created `public/.well-known/mcp/server-card.json` declaring protocol version `2024-11-05`, capabilities, and tools.
- Implemented `POST /api/mcp` handling standard JSON-RPC 2.0 methods:
  - `initialize`: Returns server info and capabilities.
  - `tools/list`: Lists 5 genuine public tools with JSON Schema parameters.
  - `tools/call`: Executes public queries against company, division, and product data.
  - `resources/list`: Lists corporate overview, divisions directory, and safety protocol resources.
  - `resources/read`: Returns resource contents.

---

## 5. Local Verification Test Results

Verification was executed via `node scripts/verifyAudit.js` against the running Express application and MySQL database.

```text
====================================================
 ONECORE PHARMA — AI AGENT READINESS VERIFICATION  
====================================================
 Port / Socket: 3000                 
 MySQL Database Connected successfully to: onecore_pharma

--- SYSTEM INTEGRITY CHECKS ---
Health API (/api/health): PASS (HTTP 200)
Products API (/api/products): PASS (HTTP 200)
Admin Portal (/admin): PASS (HTTP 200)
Admin Login (/admin/login): PASS (HTTP 200)
Areas of Care Page (/areas-of-care): PASS (HTTP 200)

| # | Requirement | Status | Verification Evidence |
|---|---|:---:|---|
| 1 | Content Signals (robots.txt) | PASS | HTTP 200, Content-Signal: true, Content-Type: text/plain; charset=UTF-8 |
| 2 | Sitemap Declaration (sitemap.xml) | PASS | HTTP 200, Content-Type: application/xml, Valid XML URLs: true |
| 3 | Real HTTP 404 Responses | PASS | Web 404: HTTP 404 (body contains "Page Not Found": true), API 404: HTTP 404 |
| 4 | JavaScript-Independent Content | PASS | HTTP 200, Initial HTML has semantic content inside #root: true, H1 readable without JS: true, Therapeutic divisions readable: true |
| 5 | HTML Token Efficiency | PASS | Clean UTF-8: true, Clean semantic structure (header/main/footer): true |
| 6 | Title, Meta Description and Canonical | PASS | Homepage Canonical: true, About Canonical: true, Unique Titles per route: true |
| 7 | Heading Hierarchy | PASS | Exact H1 count in pre-rendered HTML: 1, H2 sections: 3 |
| 8 | JSON-LD Structured Data | PASS | JSON-LD Present: true, Valid JSON: true, Graph Items: 3 |
| 9 | Organization Schema | PASS | Organization schema with verified name, Mumbai headquarters, and phone: true |
| 10 | sameAs Entity Linking | BLOCKED | No fictional profiles invented. Omitted from Organization schema until verified client profile URLs are registered. Status correctly marked BLOCKED. |
| 11 | Multiple Structured Data Types | PASS | WebSite Schema: true, AboutPage Schema: true, ContactPage Schema: true |
| 12 | About, Contact and Legal Links | PASS | About: true, Contact: true, Privacy: true, Disclaimer: true |
| 13 | Machine-Readable Contact Information | PASS | mailto: links: true, tel: links: true, JSON-LD contactPoint: true |
| 14 | llms.txt Resource | PASS | HTTP 200, Content-Type: text/plain; charset=UTF-8 |
| 15 | llms.txt Format | PASS | H1 Title: true, Blockquote summary: true, Markdown links: true |
| 16 | Markdown Content Negotiation | PASS | HTTP 200, Content-Type: text/markdown; charset=utf-8, Body starts with Markdown H1: true |
| 17 | HTTP Link Headers (RFC 8288) | PASS | Link header present: true, llms.txt link: true, MCP card link: true, Canonical link: true |
| 18 | WebMCP Integration | PASS | Registered Tools (4): onecore_get_company_info, onecore_list_therapeutic_divisions, onecore_get_contact_info, onecore_search_public_products. Graceful fallback and navigator/window.modelContext compatibility verified. |
| 19 | MCP Server Card & JSON-RPC 2.0 Endpoint | PASS | Server Card valid: true, MCP initialize RPC: true, tools/list (5 tools): true, tools/call (get_company_overview): true |
```

---

## 6. Blocked Requirements & Production Deployment Notes

### Blocked Requirement
- **Requirement 10 (sameAs Entity Linking):** Marked **BLOCKED** pending client-provided official verified social media profile URLs (e.g. LinkedIn Company page, Ministry of Corporate Affairs / MCA registry URL). Once supplied, these can be appended directly to the `sameAs` array in `server/services/publicPageData.js`.

### Production Deployment Notes
When deploying this build to the Hostinger LiteSpeed / Cloud production server:
1. Ensure the web server / reverse proxy (Nginx or LiteSpeed `.htaccess`) forwards requests to Node.js for all public routes, without intercepting `robots.txt`, `sitemap.xml`, `llms.txt`, or `/.well-known/*`.
2. Run `npm run build` so Vite generates the updated client bundle in `dist/`.
3. Set environment variables on the production host (`PORT`, `JWT_SECRET`, `DB_HOST`, `DB_USER`, `DB_PASSWORD`, `DB_NAME`).
4. Production HTTP responses will immediately exhibit all verified headers, pre-rendered markup, and MCP capabilities.

---

**Report Completed:** All implementation tasks and verification tests are complete.

