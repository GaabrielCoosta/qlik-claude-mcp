const fs = require('fs');
const path = require('path');

// Carregando variaveis de ambiente
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf-8');
    envContent.split('\n').forEach(line => {
        const [key, val] = line.split('=');
        if (key && val) process.env[key.trim()] = val.trim();
    });
}

async function listApps() {
    const { ApiClient } = await import('./dist/utils/api-client.js');

    const tenantUrl = process.env.QLIK_TENANT_URL;
    const token = process.env.QLIK_OAUTH_TOKEN || process.env.QLIK_API_KEY;

    if (!tenantUrl || !token) {
        console.error('Erro de configuração: Token ausente.');
        process.exit(1);
    }

    const client = new ApiClient({
        tenantUrl,
        apiKey: token
    });

    console.log('--- Listando Apps Disponíveis ---');

    try {
        // Usando /items?resourceType=app para listar todos os apps visíveis
        // As vezes a API getApps usa /items internamente
        const apps = await client.getApps({
            limit: '20',
            resourceType: 'app',
            sort: '-updatedAt' // Ordenar pelos mais recentes
        });

        if (apps && apps.length > 0) {
            console.log(`Encontrados ${apps.length} apps (limite 20 exibidos):\n`);
            apps.forEach(app => {
                console.log(`ID: ${app.resourceId || app.id}`);
                console.log(`Nome: ${app.name}`);
                console.log(`Espaço: ${app.spaceid ? app.spaceid : 'Pessoal'}`); // Ajuste conforme propriedade real
                console.log(`Criado em: ${app.createdAt}`);
                console.log('---');
            });
        } else {
            console.log('Nenhum app encontrado com este token.');
        }

    } catch (error) {
        console.error('Erro ao listar apps:', error.message);
    }
}

listApps();
