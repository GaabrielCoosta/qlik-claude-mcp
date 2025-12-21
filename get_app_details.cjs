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

const appId = 'aa71fa70-237e-48b2-95eb-4073b25e9835';

async function main() {
    // Importação dinâmica do cliente
    const { ApiClient } = await import('./dist/utils/api-client.js');

    const tenantUrl = process.env.QLIK_TENANT_URL;
    const token = process.env.QLIK_OAUTH_TOKEN || process.env.QLIK_API_KEY;

    if (!tenantUrl || !token) {
        console.error('Erro: Credenciais QLIK_TENANT_URL ou Token não encontradas no .env');
        process.exit(1);
    }

    const client = new ApiClient({
        tenantUrl,
        apiKey: token
    });

    console.log(`\n--- Buscando dados do App: ${appId} ---`);

    try {
        // 1. Obter informações básicas do App
        console.log('1. Obtendo metadados do App...');
        const appInfo = await client.getApp(appId);

        if (!appInfo || !appInfo.id) {
            throw new Error('App não encontrado ou sem acesso.');
        }

        console.log(`   Nome: ${appInfo.name}`);
        console.log(`   Dono: ${appInfo.owner}`);
        console.log(`   Publicado: ${appInfo.published ? 'Sim' : 'Não'}`);
        console.log(`   Criado em: ${appInfo.createdDate}`);
        console.log(`   Modificado em: ${appInfo.modifiedDate}`);

        // 2. Obter análise do Modelo de Dados (Tabelas/Campos)
        // O MCP usa o método getAppMetadata que chama /api/v1/apps/{id}/data/metadata
        console.log('\n2. Analisando Modelo de Dados...');
        try {
            const metadata = await client.getAppMetadata(appId);

            // Salvando o resultado em um arquivo JSON para análise na IDE
            const outputFile = path.join(__dirname, `app_${appId}_metadata.json`);
            fs.writeFileSync(outputFile, JSON.stringify(metadata, null, 2));

            console.log(`✅ Metadados salvos em: ${outputFile}`);

            // Exibindo resumo se disponível
            if (metadata && metadata.tables) {
                console.log(`   Total de Tabelas: ${metadata.tables.length}`);
                console.log(`   Total de Campos: ${metadata.fields ? metadata.fields.length : 'N/A'}`);
            } else {
                // Caso a API de metadados não retorne a estrutura esperada (pode variar se o app não tiver dados carregados)
                console.log('   (Metadados detalhados não disponíveis ou vazios)');
            }

        } catch (metaError) {
            console.error('   Erro ao buscar metadados:', metaError.message);
        }

        // 3. Obter Script de Carga (Load Script)
        // Nota: O acesso ao script pode exigir permissões específicas dependendo do tipo de espaço.
        // O método exato para pegar o script completo via REST não é sempre direto via /items, 
        // mas o ApiClient pode ter métodos auxiliares ou usamos a engine se necessário.
        // Vamos tentar listar as conexões de dados como proxy de "conteúdo técnico".

        console.log('\n3. Listando Histórico de Recargas (Últimas 5)...');
        const reloads = await client.getAppReloads(appId, 5);
        if (reloads && Array.isArray(reloads)) {
            reloads.forEach(r => {
                console.log(`   [${r.status}] ${r.startTime} - Duração: ${r.duration}ms`);
            });
        } else if (reloads && reloads.data) {
            // Estrutura paginada
            reloads.data.forEach(r => {
                console.log(`   [${r.status}] ${r.startTime} - Duração: ${r.duration ? r.duration + 'ms' : 'N/A'}`);
            });
        } else {
            console.log('   Nenhum histórico de recarga recente.');
        }

    } catch (error) {
        console.error('❌ Falha ao obter dados do App:', error.message);
        if (error.response) console.error('Detalhes:', error.response);
    }
}

main();
