const fs = require('fs');
const path = require('path');

// Load env specific to this test
const envPath = path.join(__dirname, '.env');
if (fs.existsSync(envPath)) {
    const envContent = fs.readFileSync(envPath, 'utf-8');
    envContent.split('\n').forEach(line => {
        const [key, val] = line.split('=');
        if (key && val) {
            process.env[key.trim()] = val.trim();
        }
    });
}

// Import ApiClient (assuming cjs or dynamic import)
// Since the project is module, we use dynamic import
async function run() {
    const { ApiClient } = await import('./dist/utils/api-client.js');

    const tenantUrl = process.env.QLIK_TENANT_URL;
    const token = process.env.QLIK_OAUTH_TOKEN || process.env.QLIK_API_KEY;

    if (!tenantUrl || !token) {
        console.error('Missing QLIK_TENANT_URL or (QLIK_OAUTH_TOKEN/QLIK_API_KEY)');
        process.exit(1);
    }

    console.log(`Connecting to ${tenantUrl}...`);

    // The ApiClient expects config.apiKey to be the bearer token
    const client = new ApiClient({
        tenantUrl,
        apiKey: token // Pass OAuth token as apiKey, it will be used in Bearer header
    });

    try {
        console.log('Testing connection (getTenantInfo)...');
        const tenantInfo = await client.getTenantInfo();
        console.log('Tenant Info:', JSON.stringify(tenantInfo, null, 2));

        console.log('\nTesting User Info (getUsers - limit 1)...');
        const users = await client.getUsers({ limit: 1 });
        console.log('Users:', JSON.stringify(users, null, 2));

    } catch (error) {
        console.error('Connection failed:', error.message);
        if (error.response) {
            console.error('Response:', error.response);
        }
    }
}

run();
