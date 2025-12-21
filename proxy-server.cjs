const express = require('express');
const cors = require('cors');
const { createProxyMiddleware } = require('http-proxy-middleware');
const path = require('path');

const app = express();
const PORT = 3001;

// Enable CORS
app.use(cors());

// Serve static files
app.use(express.static(path.join(__dirname)));

// Proxy para o Qlik Cloud
app.use('/qlik-proxy', createProxyMiddleware({
    target: 'https://cloud4techin.us.qlikcloud.com',
    changeOrigin: true,
    followRedirects: false, // NÃO seguir redirecionamentos
    pathRewrite: {
        '^/qlik-proxy': ''
    },
    onProxyRes: function (proxyRes, req, res) {
        // Remove TODOS os headers CSP e de segurança que bloqueiam iframe
        delete proxyRes.headers['content-security-policy'];
        delete proxyRes.headers['content-security-policy-report-only'];
        delete proxyRes.headers['x-frame-options'];
        delete proxyRes.headers['x-content-type-options'];

        // Remove headers de redirecionamento
        delete proxyRes.headers['location'];

        // Adiciona headers CORS permissivos
        proxyRes.headers['access-control-allow-origin'] = '*';
        proxyRes.headers['access-control-allow-methods'] = 'GET, POST, PUT, DELETE, OPTIONS, PATCH';
        proxyRes.headers['access-control-allow-headers'] = '*';
        proxyRes.headers['access-control-allow-credentials'] = 'true';

        // Força o status para 200 se for redirecionamento
        if (proxyRes.statusCode >= 300 && proxyRes.statusCode < 400) {
            proxyRes.statusCode = 200;
        }

        // Log para debug
        if (req.url.includes('single')) {
            console.log(`📡 Proxying: ${req.url}`);
            console.log(`✅ CSP headers removed, Status: ${proxyRes.statusCode}`);
        }
    },
    onProxyReq: function (proxyReq, req, res) {
        // Adiciona headers para fazer o Qlik Cloud aceitar a requisição
        proxyReq.setHeader('Origin', 'https://cloud4techin.us.qlikcloud.com');
        proxyReq.setHeader('Referer', 'https://cloud4techin.us.qlikcloud.com/');
        proxyReq.setHeader('Accept', 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8');
    },
    onError: function (err, req, res) {
        console.error('❌ Proxy Error:', err.message);
        res.status(500).json({
            error: 'Proxy Error',
            message: err.message,
            url: req.url
        });
    }
}));

app.listen(PORT, () => {
    console.log(`\n🚀 Proxy Server rodando em http://localhost:${PORT}`);
    console.log(`📊 Dashboard disponível em: http://localhost:${PORT}/dashboard-proxy.html\n`);
});
