const http = require('http');
const fs = require('fs');
const path = require('path');
const url = require('url');
const { execFileSync } = require('child_process');

const PORT = 8080;
const WORKSPACE = __dirname;
const SEARCH_SCRIPT = path.join(WORKSPACE, 'search_dbf.py');

const MIME_TYPES = {
    '.html': 'text/html; charset=utf-8',
    '.css': 'text/css; charset=utf-8',
    '.js': 'application/javascript; charset=utf-8',
    '.json': 'application/json; charset=utf-8',
    '.jpg': 'image/jpeg',
    '.jpeg': 'image/jpeg',
    '.png': 'image/png',
    '.svg': 'image/svg+xml',
    '.ico': 'image/x-icon',
    '.webp': 'image/webp'
};

function searchPadron(query, limit = 24, page = 1) {
    try {
        const out = execFileSync('python', [SEARCH_SCRIPT, query, String(limit), String(page)], {
            encoding: 'utf-8',
            timeout: 8000,
            maxBuffer: 15 * 1024 * 1024
        });
        return JSON.parse(out);
    } catch (e) {
        console.error('Search error:', e.message);
        return { total: 0, results: [], error: e.message, page, limit, elapsed_ms: 0 };
    }
}

const server = http.createServer((req, res) => {
    const parsedUrl = url.parse(req.url, true);
    const pathname = parsedUrl.pathname;

    // API: /api/padron/search
    if (pathname === '/api/padron/search') {
        const q = parsedUrl.query.q || '';
        const limit = parseInt(parsedUrl.query.limit) || 24;
        const page = parseInt(parsedUrl.query.page) || 1;

        const data = searchPadron(q, limit, page);
        res.writeHead(200, {
            'Content-Type': 'application/json; charset=utf-8',
            'Access-Control-Allow-Origin': '*'
        });
        res.end(JSON.stringify(data));
        return;
    }

    // Static Files
    let filePath = path.join(WORKSPACE, pathname === '/' ? 'index.html' : decodeURIComponent(pathname));
    
    fs.stat(filePath, (err, stats) => {
        if (err || !stats.isFile()) {
            res.writeHead(404, { 'Content-Type': 'text/plain' });
            res.end('404 Not Found');
            return;
        }

        const ext = path.extname(filePath).toLowerCase();
        const contentType = MIME_TYPES[ext] || 'application/octet-stream';

        res.writeHead(200, {
            'Content-Type': contentType,
            'Cache-Control': 'no-cache'
        });

        fs.createReadStream(filePath).pipe(res);
    });
});

server.listen(PORT, () => {
    console.log(`Control Territorial Server listening on port ${PORT}`);
});
