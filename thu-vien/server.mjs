import {createServer} from 'node:http';
import {createReadStream} from 'node:fs';
import {stat} from 'node:fs/promises';
import {networkInterfaces} from 'node:os';
import {extname, join} from 'node:path';
import {fileURLToPath} from 'node:url';

const root = fileURLToPath(new URL('.', import.meta.url));
const mime = {
  '.html': 'text/html; charset=utf-8', '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8', '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8', '.pdf': 'application/pdf', '.jpg': 'image/jpeg',
  '.png': 'image/png', '.webp': 'image/webp', '.mp4': 'video/mp4', '.mov': 'video/quicktime',
  '.wasm': 'application/wasm',
};
const routes = [
  /^(?:index\.html|app\.js|guided-lessons\.js|(?:pptx|word)-player\.mjs|style\.css|catalog\.json|products\.json|slide-counts\.json)$/,
  /^products\/(?:spike|scratch)-\d+-bai-\d+\.(?:jpg|png|webp)$/,
  /^media\/[a-f0-9]{24}(?:-preview)?\.[a-z0-9]{1,12}$/,
  /^automate-it\/(?:index\.html|lesson(?:-data)?\.js|style\.css|assets\/[\w-]+\.[a-zA-Z0-9]+)$/,
  /^node_modules\/pdfjs-dist\/(?:legacy\/build\/pdf(?:\.worker)?\.mjs|(?:cmaps|standard_fonts|wasm)\/[\w.-]+)$/,
  /^node_modules\/pptx-preview\/dist\/pptx-preview\.es\.js$/,
];
const port = Number(process.env.STEM_LIBRARY_PORT || process.env.PORT || 8766);

function getLanUrls(activePort) {
  const urls = [];
  const nets = networkInterfaces();
  for (const entries of Object.values(nets)) {
    for (const net of entries || []) {
      if (net.family === 'IPv4' && !net.internal) {
        urls.push('http://' + net.address + ':' + activePort + '/');
      }
    }
  }
  return urls;
}

const server = createServer(async (request, response) => {
  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, {Allow: 'GET, HEAD'}).end();
    return;
  }
  let pathname;
  try {
    pathname = new URL(request.url, 'http://localhost').pathname.slice(1);
  } catch {
    response.writeHead(400).end();
    return;
  }
  if (pathname === 'healthz') {
    const payload = JSON.stringify({status: 'ok'});
    response.writeHead(200, {
      'Content-Type': 'application/json; charset=utf-8',
      'Content-Length': Buffer.byteLength(payload),
      'Cache-Control': 'no-store',
    });
    response.end(request.method === 'HEAD' ? undefined : payload);
    return;
  }
  if (!pathname || pathname === 'automate-it/') pathname += 'index.html';
  if (!routes.some(route => route.test(pathname))) {
    response.writeHead(404).end();
    return;
  }
  const file = join(root, pathname);
  let info;
  try {
    info = await stat(file);
  } catch {
    response.writeHead(404).end();
    return;
  }
  if (!info.isFile()) {
    response.writeHead(404).end();
    return;
  }

  const headers = {
    'Content-Type': mime[extname(file).toLowerCase()] || 'application/octet-stream',
    'X-Content-Type-Options': 'nosniff',
    'Accept-Ranges': 'bytes',
  };
  let start = 0;
  let end = info.size - 1;
  let status = 200;
  if (request.headers.range && request.method === 'GET') {
    const parts = /^bytes=(\d*)-(\d*)$/.exec(request.headers.range);
    if (parts?.[1]) {
      start = Number(parts[1]);
      if (parts[2]) end = Math.min(end, Number(parts[2]));
    } else if (parts?.[2]) {
      start = Math.max(0, info.size - Number(parts[2]));
    }
    if (!parts || !(parts[1] || parts[2]) || start > end) {
      response.writeHead(416, {'Content-Range': 'bytes */' + info.size}).end();
      return;
    }
    headers['Content-Range'] = 'bytes ' + start + '-' + end + '/' + info.size;
    status = 206;
  }
  headers['Content-Length'] = end - start + 1;
  response.writeHead(status, headers);
  if (request.method === 'HEAD' || !info.size) {
    response.end();
    return;
  }
  const stream = createReadStream(file, {start, end});
  stream.once('error', () => response.destroy());
  response.once('close', () => stream.destroy());
  stream.pipe(response);
});

server.on('error', error => {
  if (error.code === 'EADDRINUSE') {
    console.log('Thu vien STEM Square da dang chay tai http://localhost:' + port + '/');
    process.exit(0);
  }
  throw error;
});

server.listen(port, '0.0.0.0', () => {
  console.log('Thu vien STEM Square: http://localhost:' + port + '/');
  for (const lanUrl of getLanUrls(port)) {
    console.log('Dia chi mang LAN:     ' + lanUrl);
  }
});
