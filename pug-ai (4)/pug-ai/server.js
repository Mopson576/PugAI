// pug AI: запуск «node server.js» (нужен Node.js 18+)
const http = require('http');
const fs = require('fs');
const path = require('path');

// читаем .env рядом с сервером
try {
  for (const line of fs.readFileSync(path.join(__dirname, '.env'), 'utf8').split(/\r?\n/)) {
    const m = line.match(/^\s*([A-Z_]+)\s*=\s*(.*?)\s*$/);
    if (m) process.env[m[1]] ||= m[2];
  }
} catch {}

const core = require('./core.js');
const { PORT = 3000 } = process.env;
http.createServer(async (req, res) => {
  const send = (code, type, body) => {
    res.writeHead(code, { 'Content-Type': type });
    res.end(body);
  };
  const json = (code, obj) => send(code, 'application/json; charset=utf-8', JSON.stringify(obj));

  // принимаем запросы только с этого компьютера
  const { CODESPACE_NAME: cs, GITHUB_CODESPACES_PORT_FORWARDING_DOMAIN: domain } = process.env;
  const hosts = [`localhost:${PORT}`, `127.0.0.1:${PORT}`];
  if (cs) hosts.push(`${cs}-${PORT}.${domain}`);
  if (!hosts.includes(req.headers.host)) return json(403, { error: 'Нет доступа' });

  if (req.method === 'GET' && req.url === '/') {
    return send(200, 'text/html; charset=utf-8', fs.readFileSync(path.join(__dirname, 'public', 'index.html')));
  }
  const handler = { '/api/chat': core.chat, '/api/image': core.image }[req.url];
  if (req.method !== 'POST' || !handler || !req.headers['content-type']?.startsWith('application/json')) {
    return json(404, { error: 'Не найдено' });
  }
  try {
    let raw = '';
    for await (const chunk of req) {
      raw += chunk;
      if (raw.length > 500000) throw new Error('Слишком длинный запрос, начните новый чат');
    }
    json(200, await handler(JSON.parse(raw)));
  } catch (e) {
    console.error(e.message);
    json(500, { error: e.message });
  }
}).listen(PORT, '127.0.0.1', () => console.log(`pug AI: http://localhost:${PORT}`));
