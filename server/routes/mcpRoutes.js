import { Router } from 'express';
import { handleMcpRequest } from '../controllers/mcpController.js';

const router = Router();

// Standard JSON-RPC 2.0 MCP POST handler
router.post('/', handleMcpRequest);

// Informative GET handler describing protocol usage
router.get('/', (req, res) => {
  res.setHeader('Content-Type', 'application/json; charset=utf-8');
  res.status(200).json({
    status: 'ok',
    service: 'Onecore Pharma Model Context Protocol (MCP) Server',
    protocolVersion: '2024-11-05',
    transport: 'JSON-RPC 2.0 via HTTP POST',
    serverCard: 'https://onecorepharma.in/.well-known/mcp/server-card.json',
    usage: 'Send JSON-RPC 2.0 requests via POST to /api/mcp with methods like "initialize", "tools/list", "tools/call", "resources/list", and "resources/read".',
  });
});

export default router;

