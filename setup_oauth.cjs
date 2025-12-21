const https = require('https');
const fs = require('fs');
const path = require('path');

const CLIENT_ID = '019b41f3cf86207e538a05b64e6c3ee5';
const CLIENT_SECRET = 'ffabc0210543f8a05e9bd28e9f7831e2118fd8678127510a027085b0ac73dce1';
const TENANT_URL = 'https://cloud4techin.us.qlikcloud.com';

const TOKEN_URL = `${TENANT_URL}/oauth/token`;

const data = JSON.stringify({
    client_id: CLIENT_ID,
    client_secret: CLIENT_SECRET,
    grant_type: 'client_credentials'
});

const options = {
    method: 'POST',
    headers: {
        'Content-Type': 'application/json',
        'Accept': 'application/json'
    }
};

console.log(`Requesting token from ${TOKEN_URL}...`);

const req = https.request(TOKEN_URL, options, (res) => {
    let body = '';

    res.on('data', (chunk) => {
        body += chunk;
    });

    res.on('end', () => {
        if (res.statusCode >= 200 && res.statusCode < 300) {
            try {
                const response = JSON.parse(body);
                const accessToken = response.access_token;

                if (accessToken) {
                    console.log('Successfully retrieved access token.');

                    const envContent = `QLIK_TENANT_URL=${TENANT_URL}
QLIK_AUTH_METHOD=oauth
QLIK_OAUTH_TOKEN=${accessToken}
QLIK_OAUTH_REFRESH_TOKEN=
`;

                    fs.writeFileSync(path.join(__dirname, '.env'), envContent);
                    console.log('Successfully created .env file with configuration.');

                    // Also create a test script to verify
                    const verifyScript = `
import { QlikClient } from './dist/services/qlik-client.js';
import dotenv from 'dotenv';
dotenv.config();

async function testConnection() {
  console.log('Testing connection to Qlik Cloud...');
  const client = new QlikClient();
  try {
    const health = await client.getHealth();
    console.log('Health Check:', health);
  } catch (err) {
    console.error('Error connecting:', err);
  }
}
// Note: This assumes QlikClient can be instantiated directly or via some factory.
// We will rely on existing test scripts if possible.
`;
                    console.log('Configuration complete. You can now run the MCP server or tests.');
                } else {
                    console.error('No access token in response:', response);
                }
            } catch (e) {
                console.error('Error parsing JSON response:', e);
                console.error('Raw body:', body);
            }
        } else {
            console.error(`Request failed with status code ${res.statusCode}`);
            console.error('Body:', body);
        }
    });
});

req.on('error', (e) => {
    console.error('Request error:', e);
});

req.write(data);
req.end();
