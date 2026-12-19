// Servidor local que aplica os mesmos headers do vercel.json (inclusive a CSP).
// Uso: node scripts/servidor.js   ->  http://localhost:5520
const http = require('http');
const fs = require('fs');
const path = require('path');

const raiz = path.join(__dirname, '..');
const porta = Number(process.env.PORT) || 5520;
const vercel = JSON.parse(fs.readFileSync(path.join(raiz, 'vercel.json'), 'utf8'));
const tipos = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8', '.js': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.svg': 'image/svg+xml', '.png': 'image/png', '.jpg': 'image/jpeg',
  '.webp': 'image/webp', '.woff2': 'font/woff2', '.mp4': 'video/mp4', '.ico': 'image/x-icon', '.txt': 'text/plain; charset=utf-8',
};

function headersPara(url) {
  const h = {};
  for (const regra of vercel.headers) {
    const re = new RegExp('^' + regra.source.replace(/\(\.\*\)/g, '(.*)') + '$');
    if (re.test(url)) regra.headers.forEach((x) => (h[x.key] = x.value));
  }
  delete h['Strict-Transport-Security']; // só faz sentido em HTTPS
  h['Content-Security-Policy'] = (h['Content-Security-Policy'] || '').replace('; upgrade-insecure-requests', '');
  return h;
}

http.createServer((req, res) => {
  let url = decodeURIComponent(req.url.split('?')[0]);
  if (url.endsWith('/')) url += 'index.html';
  const arquivo = path.normalize(path.join(raiz, url));
  if (!arquivo.startsWith(raiz)) { res.writeHead(403); return res.end(); }
  fs.stat(arquivo, (err, st) => {
    const extra = headersPara(url);
    if (err || !st.isFile()) {
      res.writeHead(404, { 'Content-Type': 'text/plain; charset=utf-8', ...extra });
      return res.end('Não encontrado');
    }
    const tipo = tipos[path.extname(arquivo).toLowerCase()] || 'application/octet-stream';
    const range = req.headers.range;
    if (range && tipo === 'video/mp4') {
      const [ini, fim] = range.replace('bytes=', '').split('-').map(Number);
      const end = fim || st.size - 1;
      res.writeHead(206, { 'Content-Type': tipo, 'Content-Range': `bytes ${ini}-${end}/${st.size}`, 'Accept-Ranges': 'bytes', 'Content-Length': end - ini + 1, ...extra });
      return fs.createReadStream(arquivo, { start: ini, end }).pipe(res);
    }
    res.writeHead(200, { 'Content-Type': tipo, 'Content-Length': st.size, ...extra, 'Cache-Control': 'no-cache' });
    fs.createReadStream(arquivo).pipe(res);
  });
}).listen(porta, () => console.log(`Boss rodando em http://localhost:${porta}`));
