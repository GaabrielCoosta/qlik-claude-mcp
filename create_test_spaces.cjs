const fs = require('fs');
const path = require('path');

async function run() {
    // Load env
    const envPath = path.join(__dirname, '.env');
    if (fs.existsSync(envPath)) {
        const envContent = fs.readFileSync(envPath, 'utf-8');
        envContent.split('\n').forEach(line => {
            const [key, val] = line.split('=');
            if (key && val) process.env[key.trim()] = val.trim();
        });
    }

    const { ApiClient } = await import('./dist/utils/api-client.js');

    const tenantUrl = process.env.QLIK_TENANT_URL;
    const token = process.env.QLIK_OAUTH_TOKEN || process.env.QLIK_API_KEY;

    if (!tenantUrl || !token) {
        console.error('Missing QLIK_TENANT_URL or QLIK_OAUTH_TOKEN');
        process.exit(1);
    }

    const client = new ApiClient({
        tenantUrl,
        apiKey: token
    });

    const spacesToCreate = ['teste1', 'teste2', 'teste3'];

    console.log('Starting creation of spaces...');

    for (const spaceName of spacesToCreate) {
        try {
            console.log(`Creating space: ${spaceName}...`);
            // type: 'shared' is the most common for non-personal spaces
            const result = await client.makeRequest('/api/v1/spaces', 'POST', {
                name: spaceName,
                type: 'shared'
            });

            if (result && result.id) {
                console.log(`✅ Space '${spaceName}' created successfully. ID: ${result.id}`);
            } else {
                console.log(`⚠️  Response for '${spaceName}':`, result);
            }
        } catch (error) {
            console.error(`❌ Failed to create space '${spaceName}':`, error.message);
            if (error.message.includes('409') || error.message.includes('already exists')) {
                console.log(`   (Space '${spaceName}' likely already exists)`);
            }
        }
    }
}

run();
