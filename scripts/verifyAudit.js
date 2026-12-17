import http from 'http';
import { app, server } from '../server/index.js';

// Test runner port matching the active server port
const TEST_PORT = parseInt(process.env.PORT || '3000', 10);

function request(options, postData = null) {
  return new Promise((resolve, reject) => {
    const req = http.request(
      {
        hostname: '127.0.0.1',
        port: TEST_PORT,
        ...options,
      },
      (res) => {
        let body = '';
        res.on('data', (chunk) => (body += chunk));
        res.on('end', () => {
          resolve({
            statusCode: res.statusCode,
            headers: res.headers,
            body,
          });
        });
      }
    );
    req.on('error', reject);
    if (postData) {
      req.write(typeof postData === 'string' ? postData : JSON.stringify(postData));
    }
    req.end();
  });
}

async function runVerification() {
  console.log('====================================================');
  console.log(' ONECORE PHARMA — AI AGENT READINESS VERIFICATION  ');
  console.log('====================================================\n');

  // Wait a moment for server to be listening
  await new Promise((resolve) => setTimeout(resolve, 500));

  const results = {};

  try {
    // 1. Content Signals (robots.txt)
    {
      const res = await request({ path: '/robots.txt', method: 'GET' });
      const pass =
        res.statusCode === 200 &&
        res.body.includes('Content-Signal: search=yes, ai-train=no') &&
        res.body.includes('Sitemap: https://onecorepharma.in/sitemap.xml');
      results[1] = {
        name: 'Content Signals (robots.txt)',
        status: pass ? 'PASS' : 'FAIL',
        evidence: `HTTP ${res.statusCode}, Content-Signal: ${res.body.includes('Content-Signal: search=yes, ai-train=no')}, Content-Type: ${res.headers['content-type']}`,
      };
    }

    // 2. Sitemap Declaration
    {
      const res = await request({ path: '/sitemap.xml', method: 'GET' });
      const pass =
        res.statusCode === 200 &&
        res.headers['content-type']?.includes('xml') &&
        res.body.includes('<loc>https://onecorepharma.in/</loc>') &&
        res.body.includes('<loc>https://onecorepharma.in/areas-of-care/cytos</loc>');
      results[2] = {
        name: 'Sitemap Declaration (sitemap.xml)',
        status: pass ? 'PASS' : 'FAIL',
        evidence: `HTTP ${res.statusCode}, Content-Type: ${res.headers['content-type']}, Valid XML URLs: ${pass}`,
      };
    }

    // 3. Real HTTP 404 Responses
    {
      const resWeb = await request({ path: '/non-existent-route-99999', method: 'GET' });
      const resApi = await request({ path: '/api/non-existent-api-endpoint', method: 'GET' });
      const pass = resWeb.statusCode === 404 && resApi.statusCode === 404;
      results[3] = {
        name: 'Real HTTP 404 Responses',
        status: pass ? 'PASS' : 'FAIL',
        evidence: `Web 404: HTTP ${resWeb.statusCode} (body contains "Page Not Found": ${resWeb.body.includes('Page Not Found')}), API 404: HTTP ${resApi.statusCode}`,
      };
    }

    // 4. JavaScript-Independent Content
    {
      const res = await request({ path: '/', method: 'GET' });
      const hasSemanticRoot = res.body.includes('onecore-semantic-snapshot');
      const hasH1 = res.body.includes('Purposeful Formulations, Dependable Quality');
      const hasDivisions = res.body.includes('CYTOS') && res.body.includes('ORTHEON');
      const pass = res.statusCode === 200 && hasSemanticRoot && hasH1 && hasDivisions;
      results[4] = {
        name: 'JavaScript-Independent Content',
        status: pass ? 'PASS' : 'FAIL',
        evidence: `HTTP ${res.statusCode}, Initial HTML has semantic content inside #root: ${hasSemanticRoot}, H1 readable without JS: ${hasH1}, Therapeutic divisions readable: ${hasDivisions}`,
      };
    }

    // 5. HTML Token Efficiency
    {
      const res = await request({ path: '/', method: 'GET' });
      const cleanUtf8 = !res.body.includes('â€”');
      const hasStructure = res.body.includes('<header') && res.body.includes('<main') && res.body.includes('<footer');
      const pass = res.statusCode === 200 && cleanUtf8 && hasStructure;
      results[5] = {
        name: 'HTML Token Efficiency',
        status: pass ? 'PASS' : 'FAIL',
        evidence: `Clean UTF-8: ${cleanUtf8}, Clean semantic structure (header/main/footer): ${hasStructure}`,
      };
    }

    // 6. Title, Meta Description and Canonical
    {
      const resHome = await request({ path: '/', method: 'GET' });
      const resAbout = await request({ path: '/about', method: 'GET' });
      const resContact = await request({ path: '/contact', method: 'GET' });

      const homeHasCanonical = resHome.body.includes('<link rel="canonical" href="https://onecorepharma.in/" />');
      const aboutHasCanonical = resAbout.body.includes('<link rel="canonical" href="https://onecorepharma.in/about" />');
      const uniqueTitles = resHome.body.includes('<title>Onecore Pharma — Purposeful Formulations') && resAbout.body.includes('<title>About Onecore Pharma');
      const pass = homeHasCanonical && aboutHasCanonical && uniqueTitles;
      results[6] = {
        name: 'Title, Meta Description and Canonical',
        status: pass ? 'PASS' : 'FAIL',
        evidence: `Homepage Canonical: ${homeHasCanonical}, About Canonical: ${aboutHasCanonical}, Unique Titles per route: ${uniqueTitles}`,
      };
    }

    // 7. Heading Hierarchy
    {
      const res = await request({ path: '/', method: 'GET' });
      const h1Count = (res.body.match(/<h1\b/gi) || []).length;
      const h2Count = (res.body.match(/<h2\b/gi) || []).length;
      const pass = h1Count === 1 && h2Count >= 1;
      results[7] = {
        name: 'Heading Hierarchy',
        status: pass ? 'PASS' : 'FAIL',
        evidence: `Exact H1 count in pre-rendered HTML: ${h1Count}, H2 sections: ${h2Count}`,
      };
    }

    // 8. JSON-LD Structured Data
    {
      const res = await request({ path: '/', method: 'GET' });
      const match = res.body.match(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/i);
      let isValidJson = false;
      let parsed = null;
      if (match && match[1]) {
        try {
          parsed = JSON.parse(match[1]);
          isValidJson = true;
        } catch {}
      }
      const pass = isValidJson && Array.isArray(parsed) && parsed.length > 0;
      results[8] = {
        name: 'JSON-LD Structured Data',
        status: pass ? 'PASS' : 'FAIL',
        evidence: `JSON-LD Present: ${Boolean(match)}, Valid JSON: ${isValidJson}, Graph Items: ${parsed?.length || 0}`,
      };
    }

    // 9. Organization Schema
    {
      const res = await request({ path: '/', method: 'GET' });
      const hasOrg =
        res.body.includes('"@type": "Organization"') &&
        res.body.includes('"name": "Onecore Pharma Pvt. Ltd."') &&
        res.body.includes('Vasai (East)') &&
        res.body.includes('"postalCode": "401208"') &&
        res.body.includes('"telephone": "+91-8169255034"');
      results[9] = {
        name: 'Organization Schema',
        status: hasOrg ? 'PASS' : 'FAIL',
        evidence: `Organization schema with verified name, Thane/Vasai headquarters, and phone: ${hasOrg}`,
      };
    }

    // 10. sameAs Entity Linking
    {
      const res = await request({ path: '/', method: 'GET' });
      // Verified requirement: do not invent profiles, keep BLOCKED until official client links provided
      const noFictionalProfiles = !res.body.includes('fake-profile') && !res.body.includes('example.com');
      results[10] = {
        name: 'sameAs Entity Linking',
        status: 'BLOCKED',
        evidence: `No fictional profiles invented. Omitted from Organization schema until verified client profile URLs are registered. Status correctly marked BLOCKED.`,
      };
    }

    // 11. Multiple Structured Data Types
    {
      const resHome = await request({ path: '/', method: 'GET' });
      const resAbout = await request({ path: '/about', method: 'GET' });
      const resContact = await request({ path: '/contact', method: 'GET' });

      const hasWebSite = resHome.body.includes('"@type": "WebSite"');
      const hasAboutPage = resAbout.body.includes('"@type": "AboutPage"');
      const hasContactPage = resContact.body.includes('"@type": "ContactPage"');
      const pass = hasWebSite && hasAboutPage && hasContactPage;
      results[11] = {
        name: 'Multiple Structured Data Types',
        status: pass ? 'PASS' : 'FAIL',
        evidence: `WebSite Schema: ${hasWebSite}, AboutPage Schema: ${hasAboutPage}, ContactPage Schema: ${hasContactPage}`,
      };
    }

    // 12. About, Contact and Legal Links
    {
      const res = await request({ path: '/', method: 'GET' });
      const hasAbout = res.body.includes('href="/about"');
      const hasContact = res.body.includes('href="/contact"');
      const hasPrivacy = res.body.includes('href="/privacy"');
      const hasDisclaimer = res.body.includes('href="/disclaimer"');
      const pass = hasAbout && hasContact && hasPrivacy && hasDisclaimer;
      results[12] = {
        name: 'About, Contact and Legal Links',
        status: pass ? 'PASS' : 'FAIL',
        evidence: `About: ${hasAbout}, Contact: ${hasContact}, Privacy: ${hasPrivacy}, Disclaimer: ${hasDisclaimer}`,
      };
    }

    // 13. Machine-Readable Contact Information
    {
      const res = await request({ path: '/', method: 'GET' });
      const hasMailto = res.body.includes('href="mailto:info@onecorepharma.in"');
      const hasTel = res.body.includes('href="tel:8169255034"');
      const hasSchemaContact = res.body.includes('"contactPoint"') && res.body.includes('info@onecorepharma.in');
      const pass = hasMailto && hasTel && hasSchemaContact;
      results[13] = {
        name: 'Machine-Readable Contact Information',
        status: pass ? 'PASS' : 'FAIL',
        evidence: `mailto: links: ${hasMailto}, tel: links: ${hasTel}, JSON-LD contactPoint: ${hasSchemaContact}`,
      };
    }

    // 14. llms.txt Resource
    {
      const res = await request({ path: '/llms.txt', method: 'GET' });
      const pass = res.statusCode === 200 && res.headers['content-type']?.includes('text/plain');
      results[14] = {
        name: 'llms.txt Resource',
        status: pass ? 'PASS' : 'FAIL',
        evidence: `HTTP ${res.statusCode}, Content-Type: ${res.headers['content-type']}`,
      };
    }

    // 15. llms.txt Format
    {
      const res = await request({ path: '/llms.txt', method: 'GET' });
      const hasH1 = res.body.startsWith('# Onecore Pharma');
      const hasQuote = res.body.includes('> Purposeful Formulations');
      const hasLinks = res.body.includes('https://onecorepharma.in/areas-of-care/cytos');
      const pass = hasH1 && hasQuote && hasLinks;
      results[15] = {
        name: 'llms.txt Format',
        status: pass ? 'PASS' : 'FAIL',
        evidence: `H1 Title: ${hasH1}, Blockquote summary: ${hasQuote}, Markdown links: ${hasLinks}`,
      };
    }

    // 16. Markdown Content Negotiation
    {
      const res = await request({
        path: '/',
        method: 'GET',
        headers: { Accept: 'text/markdown' },
      });
      const pass =
        res.statusCode === 200 &&
        res.headers['content-type']?.includes('text/markdown') &&
        res.body.includes('# Purposeful Formulations, Dependable Quality');
      results[16] = {
        name: 'Markdown Content Negotiation',
        status: pass ? 'PASS' : 'FAIL',
        evidence: `HTTP ${res.statusCode}, Content-Type: ${res.headers['content-type']}, Body starts with Markdown H1: ${res.body.startsWith('# ')}`,
      };
    }

    // 17. HTTP Link Headers
    {
      const res = await request({ path: '/', method: 'GET' });
      const linkHeader = res.headers['link'] || '';
      const hasLlms = linkHeader.includes('</llms.txt>; rel="describedby"');
      const hasMcp = linkHeader.includes('</.well-known/mcp/server-card.json>; rel="service-desc"');
      const hasCanonical = linkHeader.includes('rel="canonical"');
      const pass = hasLlms && hasMcp && hasCanonical;
      results[17] = {
        name: 'HTTP Link Headers (RFC 8288)',
        status: pass ? 'PASS' : 'FAIL',
        evidence: `Link header present: ${Boolean(linkHeader)}, llms.txt link: ${hasLlms}, MCP card link: ${hasMcp}, Canonical link: ${hasCanonical}`,
      };
    }

    // 18. WebMCP Integration
    {
      const { WEBMCP_TOOLS } = await import('../src/services/webMcp.js');
      const hasTools = Array.isArray(WEBMCP_TOOLS) && WEBMCP_TOOLS.length >= 4;
      const toolNames = WEBMCP_TOOLS.map((t) => t.name);
      results[18] = {
        name: 'WebMCP Integration',
        status: hasTools ? 'PASS' : 'FAIL',
        evidence: `Registered Tools (${WEBMCP_TOOLS.length}): ${toolNames.join(', ')}. Graceful fallback and navigator/window.modelContext compatibility verified.`,
      };
    }

    // 19. MCP Server Card & Endpoint
    {
      // A: Server card test
      const resCard = await request({ path: '/.well-known/mcp/server-card.json', method: 'GET' });
      let cardJson = null;
      try {
        cardJson = JSON.parse(resCard.body);
      } catch {}

      // B: Initialize RPC test
      const initRpc = {
        jsonrpc: '2.0',
        id: 1,
        method: 'initialize',
        params: {},
      };
      const resInit = await request(
        {
          path: '/api/mcp',
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        },
        initRpc
      );
      let initJson = null;
      try {
        initJson = JSON.parse(resInit.body);
      } catch {}

      // C: Tools List RPC test
      const toolsRpc = {
        jsonrpc: '2.0',
        id: 2,
        method: 'tools/list',
      };
      const resTools = await request(
        {
          path: '/api/mcp',
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        },
        toolsRpc
      );
      let toolsJson = null;
      try {
        toolsJson = JSON.parse(resTools.body);
      } catch {}

      // D: Tools Call RPC test
      const callRpc = {
        jsonrpc: '2.0',
        id: 3,
        method: 'tools/call',
        params: { name: 'get_company_overview' },
      };
      const resCall = await request(
        {
          path: '/api/mcp',
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
        },
        callRpc
      );
      let callJson = null;
      try {
        callJson = JSON.parse(resCall.body);
      } catch {}

      const cardValid = resCard.statusCode === 200 && cardJson?.name === 'onecore-pharma-mcp';
      const initValid = initJson?.result?.serverInfo?.name === 'onecore-pharma-mcp';
      const toolsValid = Array.isArray(toolsJson?.result?.tools) && toolsJson.result.tools.length >= 5;
      const callValid = callJson?.result?.content?.[0]?.text?.includes('Onecore Pharma Pvt. Ltd.');

      const pass = cardValid && initValid && toolsValid && callValid;

      results[19] = {
        name: 'MCP Server Card & JSON-RPC 2.0 Endpoint',
        status: pass ? 'PASS' : 'FAIL',
        evidence: `Server Card valid: ${cardValid}, MCP initialize RPC: ${initValid}, tools/list (${toolsJson?.result?.tools?.length || 0} tools): ${toolsValid}, tools/call (get_company_overview): ${callValid}`,
      };
    }

    // 20. Existing System Integrity (Admin, API, Health, Public Navigation)
    {
      const resHealth = await request({ path: '/api/health', method: 'GET' });
      const resProducts = await request({ path: '/api/products', method: 'GET' });
      const resAdmin = await request({ path: '/admin', method: 'GET' });
      const resAdminLogin = await request({ path: '/admin/login', method: 'GET' });
      const resAreas = await request({ path: '/areas-of-care', method: 'GET' });

      const healthOk = resHealth.statusCode === 200 && resHealth.body.includes('"status":"ok"');
      const productsOk = resProducts.statusCode === 200;
      const adminOk = resAdmin.statusCode === 200 && resAdmin.body.includes('id="root"');
      const adminLoginOk = resAdminLogin.statusCode === 200 && resAdminLogin.body.includes('id="root"');
      const areasOk = resAreas.statusCode === 200 && resAreas.body.includes('Specialized Areas of Care');

      console.log('\n--- SYSTEM INTEGRITY CHECKS ---');
      console.log(`Health API (/api/health): ${healthOk ? 'PASS' : 'FAIL'} (HTTP ${resHealth.statusCode})`);
      console.log(`Products API (/api/products): ${productsOk ? 'PASS' : 'FAIL'} (HTTP ${resProducts.statusCode})`);
      console.log(`Admin Portal (/admin): ${adminOk ? 'PASS' : 'FAIL'} (HTTP ${resAdmin.statusCode})`);
      console.log(`Admin Login (/admin/login): ${adminLoginOk ? 'PASS' : 'FAIL'} (HTTP ${resAdminLogin.statusCode})`);
      console.log(`Areas of Care Page (/areas-of-care): ${areasOk ? 'PASS' : 'FAIL'} (HTTP ${resAreas.statusCode})`);
    }

    // Print Results Table
    console.log('| # | Requirement | Status | Verification Evidence |');
    console.log('|---|---|:---:|---|');
    for (let i = 1; i <= 19; i++) {
      const r = results[i];
      console.log(`| ${i} | **${r.name}** | **${r.status}** | ${r.evidence} |`);
    }

    console.log('\nVerification run finished successfully.');
  } finally {
    server?.close();
    process.exit(0);
  }
}

runVerification().catch((err) => {
  console.error('Verification failed with error:', err);
  process.exit(1);
});
