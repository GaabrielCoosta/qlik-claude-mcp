/* 
   Script de Consulta CFC (Conselho Federal de Contabilidade) - InfoSimples
   Baseado na documentação (imagens fornecidas):
   - Endpoint: https://api.infosimples.com/api/v2/consultas/cfc/cadastro
   - Método: POST
   - Parâmetros no corpo (Body)
*/

const API_TOKEN = 'lwzIQLf9g5jFTAFxuGh8WqkuaqSKsePufvYI4AMQ';
const API_URL = 'https://api.infosimples.com/api/v2/consultas/cfc/cadastro';

// Parâmetros da consulta
const ARGS = {
    token: API_TOKEN,
    timeout: 300,
    tipo_registro: "pf",        // Solicitado pelo usuario
    pagina: 1                   // Solicitado pelo usuario
};

async function consultarCFC() {
    console.log('--- Iniciando Consulta CFC (POST) ---');
    console.log(`Endpoint: ${API_URL}`);
    console.log(`Payload: ${JSON.stringify(ARGS, null, 2)}`);

    try {
        const response = await fetch(API_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Accept': 'application/json'
            },
            body: JSON.stringify(ARGS)
        });

        const data = await response.json();

        console.log(`\nStatus HTTP: ${response.status}`);

        // Tratamento do retorno conforme exemplo da documentação
        if (data.code >= 200 && data.code < 300) {
            console.log('✅ Sucesso!');
            console.log(`Mensagem: ${data.code_message}`);

            console.log('\n--- Dados Retornados ---');
            if (data.data && Array.isArray(data.data)) {
                console.log(`Total encontrado: ${data.data.length}`);
                data.data.forEach((item, idx) => {
                    console.log(`\n[${idx + 1}]`);
                    console.log(`   Nome: ${item.nome}`);
                    console.log(`   Categoria: ${item.categoria}`);
                    console.log(`   Registro: ${item.registro} (${item.crc})`);
                    console.log(`   Situação: ${item.situacao}`);
                });
            } else {
                console.log('Nenhum dado encontrado na lista de retorno.');
            }
        } else {
            console.log('❌ Falha na consulta');
            console.log(`Código API: ${data.code}`);
            console.log(`Mensagem: ${data.code_message}`);
            if (data.errors) console.log('Erros:', data.errors);
        }

    } catch (error) {
        console.error('Erro na execução:', error.message);
    }
}

consultarCFC();
