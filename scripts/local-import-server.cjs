const http = require('node:http');
const { handleLocalServiceRequest } = require('./local-service.cjs');

const host = '127.0.0.1';
const port = Number(process.env.FLEXICOOK_LOCAL_PORT || 8787);
const maxRequestBytes = 1024 * 1024;

const sendJson = (response, status, payload, origin) => {
  response.writeHead(status, {
    'Content-Type': 'application/json; charset=utf-8',
    'Cache-Control': 'no-store',
    ...(origin ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' } : {}),
  });
  response.end(JSON.stringify(payload));
};

const allowedOrigin = (value) =>
  typeof value === 'string' && /^https?:\/\/(?:127\.0\.0\.1|localhost)(?::\d+)?$/i.test(value)
    ? value
    : undefined;

const readJsonBody = async (request) => {
  const chunks = [];
  let total = 0;
  for await (const chunk of request) {
    total += chunk.length;
    if (total > maxRequestBytes) throw new Error('Request is too large.');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
};

const server = http.createServer(async (request, response) => {
  const origin = allowedOrigin(request.headers.origin);
  if (request.method === 'OPTIONS') {
    response.writeHead(204, {
      ...(origin ? { 'Access-Control-Allow-Origin': origin, Vary: 'Origin' } : {}),
      'Access-Control-Allow-Headers': 'Content-Type',
      'Access-Control-Allow-Methods': 'GET,POST,OPTIONS',
    });
    response.end();
    return;
  }

  try {
    const method = request.method || 'GET';
    const pathname = new URL(request.url || '/', `http://${host}:${port}`).pathname;
    const body = method === 'POST' ? await readJsonBody(request) : undefined;
    const result = await handleLocalServiceRequest({ method, pathname, body });
    sendJson(response, result.status, result.payload, origin);
  } catch (error) {
    const message = error instanceof Error ? error.message : 'The local service failed.';
    sendJson(response, 400, { error: message }, origin);
  }
});

server.listen(port, host, () => {
  console.log(`FlexiCook local services listening on http://${host}:${port}`);
});

const close = () => server.close(() => process.exit(0));
process.on('SIGINT', close);
process.on('SIGTERM', close);
