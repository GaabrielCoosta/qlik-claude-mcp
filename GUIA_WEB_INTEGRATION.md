# 🔧 Guia: Configurar Web Integration no Qlik Cloud

Este guia ensina como configurar uma **Web Integration** no Qlik Cloud para permitir que dashboards sejam exibidos em iframes de domínios específicos (como `localhost`).

## 📋 Pré-requisitos

- ✅ Acesso ao **Qlik Cloud Management Console**
- ✅ Permissões de **Administrador** ou **TenantAdmin**
- ✅ Tenant: `cloud4techin.us.qlikcloud.com`

---

## 🚀 Passo a Passo

### **1. Acessar o Management Console**

1. Abra seu navegador e acesse:

   ```
   https://cloud4techin.us.qlikcloud.com/console
   ```

2. Faça login com suas credenciais de administrador

3. Você será direcionado para o **Management Console** (Console de Gerenciamento)

---

### **2. Navegar até Web Integrations**

1. No menu lateral esquerdo, clique em **"Integrations"** (Integrações)

2. Selecione **"Web"** ou **"Web integrations"**

   ![Menu Integrations](https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Resources/Images/web-integrations-menu.png)

3. Você verá uma lista de Web Integrations existentes (se houver)

---

### **3. Criar Nova Web Integration**

1. Clique no botão **"Create new"** ou **"New integration"** (geralmente no canto superior direito)

2. Preencha o formulário com as seguintes informações:

   **Nome da Integration:**

   ```
   Localhost Development
   ```

   **Descrição (opcional):**

   ```
   Web integration para desenvolvimento local no Antigravity IDE
   ```

   **Whitelist origins (Origens permitidas):**

   ```
   http://localhost:3000
   http://localhost:3001
   http://127.0.0.1:3000
   http://127.0.0.1:3001
   ```

   > 💡 **Dica**: Adicione cada origem em uma linha separada. Isso permite que iframes desses domínios carreguem o dashboard.

3. **Configurações adicionais:**
   - ✅ Marque **"Allow embedding"** (Permitir incorporação)
   - ✅ Marque **"CORS enabled"** (se disponível)

4. Clique em **"Create"** ou **"Add"** para salvar

---

### **4. Copiar o Web Integration ID**

Após criar a Web Integration, você receberá um **Web Integration ID**. Exemplo:

```
abc123def456ghi789jkl012mno345pq
```

**⚠️ IMPORTANTE**: Copie e salve este ID! Você precisará dele para configurar suas aplicações.

---

### **5. Atualizar o Código HTML**

Agora você precisa usar o **Web Integration ID** no seu código. Existem duas formas:

#### **Opção A: Usar o parâmetro `webIntegrationId` na URL**

Atualize a URL do iframe em `qlik-dashboard.html`:

```html
<iframe 
    src="http://localhost:3001/qlik-proxy/single/?appid=aa71fa70-237e-48b2-95eb-4073b25e9835&sheet=087f3b20-f4b2-4082-96be-dfee5da95f59&theme=sense&opt=ctxmenu,currsel&select=clearall&webIntegrationId=SEU_WEB_INTEGRATION_ID_AQUI"
    title="Qlik Dashboard - Regional Sales" 
    allowfullscreen>
</iframe>
```

#### **Opção B: Usar Qlik Capability APIs (Recomendado)**

Se estiver usando as APIs do Qlik, configure assim:

```javascript
require.config({
    baseUrl: 'https://cloud4techin.us.qlikcloud.com/resources',
    webIntegrationId: 'SEU_WEB_INTEGRATION_ID_AQUI'
});
```

---

### **6. Testar a Configuração**

1. Salve as alterações no código

2. Recarregue a página `http://localhost:3000/qlik-dashboard.html`

3. O dashboard deve agora carregar **sem erros de CSP**!

4. Verifique o console do navegador:
   - ✅ **Sucesso**: Nenhum erro de `frame-ancestors` ou CSP
   - ❌ **Erro**: Verifique se o Web Integration ID está correto

---

## 🔍 Troubleshooting (Resolução de Problemas)

### **Erro: "frame-ancestors 'self'" ainda aparece**

**Causa**: O Web Integration ID não foi configurado corretamente ou não está sendo enviado na requisição.

**Solução**:

1. Verifique se o ID está correto
2. Certifique-se de que está usando o parâmetro `webIntegrationId` na URL
3. Limpe o cache do navegador (Ctrl+Shift+Delete)

---

### **Erro: "Invalid web integration ID"**

**Causa**: O ID está incorreto ou a Web Integration foi deletada.

**Solução**:

1. Volte ao Management Console
2. Verifique se a Web Integration ainda existe
3. Copie o ID novamente

---

### **Dashboard não carrega mesmo sem erros de CSP**

**Causa**: Pode ser um problema de autenticação ou permissões.

**Solução**:

1. Certifique-se de que está autenticado no Qlik Cloud
2. Verifique se tem permissão para acessar o app
3. Tente acessar o dashboard diretamente no Qlik Cloud primeiro

---

## 📚 Recursos Adicionais

- [Documentação Oficial - Web Integrations](https://help.qlik.com/en-US/cloud-services/Subsystems/Hub/Content/Sense_Hub/Admin/mc-create-web-integration.htm)
- [Qlik Capability APIs](https://help.qlik.com/en-US/sense-developer/May2023/Subsystems/APIs/Content/Sense_ClientAPIs/CapabilityAPIs/qlik-interface-interface.htm)
- [CSP e Frame Ancestors](https://developer.mozilla.org/en-US/docs/Web/HTTP/Headers/Content-Security-Policy/frame-ancestors)

---

## ✅ Checklist Final

Antes de finalizar, confirme:

- [ ] Web Integration criada no Management Console
- [ ] Origens `localhost:3000` e `localhost:3001` adicionadas
- [ ] Web Integration ID copiado e salvo
- [ ] Código HTML atualizado com o `webIntegrationId`
- [ ] Página recarregada e testada
- [ ] Nenhum erro de CSP no console

---

## 🎯 Resultado Esperado

Após seguir todos os passos, você poderá:

✅ Visualizar o dashboard do Qlik Cloud em um iframe no `localhost`  
✅ Sem erros de CSP `frame-ancestors`  
✅ Totalmente funcional e interativo  
✅ Pronto para desenvolvimento local  

---

**Criado em**: 21/12/2024  
**Tenant**: cloud4techin.us.qlikcloud.com  
**Projeto**: qlik-claude-mcp
