import { createServer } from 'node:http';
import { createReadStream, existsSync, statSync } from 'node:fs';

const types = {html:'text/html; charset=utf-8', css:'text/css', js:'text/javascript',
  jpg:'image/jpeg', png:'image/png', webp:'image/webp', mp4:'video/mp4',
  pdf:'application/pdf', llsp3:'application/octet-stream'};

createServer((request, response) => {
  const pathname = request.url.split('?')[0];
  const route = pathname === '/' ? '/index.html' : pathname;
  if (!/^\/(index\.html|style\.css|lesson\.js|assets\/[\w-]+\.(jpg|JPG|png|webp|pdf|mp4|llsp3))$/.test(route)) {
    response.writeHead(404).end();
    return;
  }
  const path = new URL('.' + route, import.meta.url);
  if (!existsSync(path)) {
    response.writeHead(404).end();
    return;
  }
  if (!['GET', 'HEAD'].includes(request.method)) {
    response.writeHead(405, {Allow:'GET, HEAD'}).end();
    return;
  }
  const {size} = statSync(path);
  const headers = {
    'Content-Type': types[route.split('.').at(-1).toLowerCase()],
    'Accept-Ranges': 'bytes',
    'X-Content-Type-Options': 'nosniff'
  };
  let start = 0;
  let end = size - 1;
  if (request.headers.range && request.method === 'GET') {
    const range = /^bytes=(\d*)-(\d*)$/.exec(request.headers.range);
    if (range?.[1]) {
      start = Number(range[1]);
      if (range[2]) end = Math.min(end, Number(range[2]));
    } else if (range?.[2]) {
      start = Math.max(0, size - Number(range[2]));
    }
    if (!range || (!range[1] && !range[2]) || start > end) {
      response.writeHead(416, {'Content-Range': `bytes */${size}`}).end();
      return;
    }
    headers['Content-Range'] = `bytes ${start}-${end}/${size}`;
  }
  headers['Content-Length'] = end - start + 1;
  response.writeHead(headers['Content-Range'] ? 206 : 200, headers);
  if (request.method === 'HEAD') return response.end();
  const file = createReadStream(path, {start, end});
  file.on('error', () => response.destroy());
  response.on('close', () => file.destroy());
  file.pipe(response);
}).listen(8765, '0.0.0.0', () => console.log('Website SPIKE: http://localhost:8765/'));
