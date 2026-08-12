# 🚀 SETUP - Assistente Pessoal iOS

## FASE 1: Configurar Notion API (5 min)

### Passo 1.1: Criar Integração no Notion
1. Acesse: https://www.notion.com/my-integrations
2. Clique em "New integration"
3. Nome: "Assistente Pessoal"
4. Selecione seu workspace
5. Clique em "Submit"

### Passo 1.2: Copiar a API Key
1. Na página da integração, copie o **Internal Integration Token**
2. Guarde em um lugar seguro

### Passo 1.3: Obter o Database ID da sua rotina
1. Abra o Notion com a rotina que você criou
2. Na URL, procure por um ID assim: `https://notion.so/seu-workspace/abc123def456...`
3. O ID é a parte depois de `/` antes de `?`

**Exemplo:**
```
URL: https://notion.so/Rotina-da-Semana-abc123?v=xyz
Database ID: abc123
```

4. Guarde também este ID

---

## FASE 2: Configurar Firebase (5 min)

### Passo 2.1: Criar Projeto Firebase
1. Acesse: https://console.firebase.google.com/
2. Clique em "Create a project"
3. Nome: "Assistente Pessoal"
4. Desabilite Analytics (opcional)
5. Clique em "Create project"

### Passo 2.2: Gerar Chave Privada
1. Vá em **Configurações do Projeto** (ícone de engrenagem)
2. Clique em **Contas de Serviço**
3. Clique em **Gerar Nova Chave Privada**
4. Um JSON será baixado

### Passo 2.3: Adicionar Informações no `.env`
Abra o arquivo `.env` (copie de `.env.example`) e preencha:

```bash
# NOTION (do Passo 1.2 e 1.3)
NOTION_API_KEY=seu_token_aqui
NOTION_DATABASE_ID=seu_database_id_aqui

# FIREBASE (do JSON que você baixou)
FIREBASE_PROJECT_ID=seu_project_id
FIREBASE_PRIVATE_KEY=seu_private_key_aqui
FIREBASE_CLIENT_EMAIL=seu_client_email_aqui

PORT=3000
NODE_ENV=development
```

⚠️ **IMPORTANTE:** Nunca compartilhe este arquivo `.env`!

---

## FASE 3: Instalar Dependências (2 min)

```bash
cd C:\Users\Stefany\Documents\assistente-pessoal
npm install
```

---

## FASE 4: Testar Localmente (2 min)

```bash
npm run dev
```

Você deve ver:
```
🚀 Servidor rodando na porta 3000
⏰ Agendador de notificações iniciado!
```

---

## FASE 5: Fazer Deploy no Render.com (10 min)

### Passo 5.1: Conectar Git ao GitHub
```bash
git add .
git commit -m "Init: Assistente pessoal"
git branch -M main
```

### Passo 5.2: Criar repositório no GitHub
1. Acesse: https://github.com/new
2. Nome: `assistente-pessoal`
3. Descrição: "Assistente pessoal com notificações iOS"
4. Clique em "Create repository"

### Passo 5.3: Fazer Push
```bash
git remote add origin https://github.com/SEU_USERNAME/assistente-pessoal.git
git push -u origin main
```

### Passo 5.4: Deploy no Render
1. Acesse: https://render.com
2. Clique em "New" → "Web Service"
3. Conecte sua conta GitHub
4. Selecione o repositório `assistente-pessoal`
5. Configure:
   - **Name**: assistente-pessoal
   - **Runtime**: Node
   - **Build command**: `npm install`
   - **Start command**: `npm run build && npm start`
   - **Plan**: Free (gratuito!)

6. Em **Environment Variables**, adicione:
```
NOTION_API_KEY=seu_token
NOTION_DATABASE_ID=seu_id
FIREBASE_PROJECT_ID=seu_project_id
FIREBASE_PRIVATE_KEY=sua_chave_privada
FIREBASE_CLIENT_EMAIL=seu_email
NODE_ENV=production
```

7. Clique em "Create Web Service"

✅ Seu backend estará rodando 24/7 no Render!

---

## FASE 6: Criar App iOS (próximo passo)

Após confirmar que tudo funciona, vamos criar o app React Native que:
- Recebe notificações push
- Marca tarefas como feitas com 1 tap
- Mostra sua rotina do dia

---

## 🆘 Troubleshooting

**Erro: "NOTION_DATABASE_ID não configurado"**
- Verifique se copiou correto o ID do database

**Erro: "Firebase não inicializado"**
- Verifique se copiou exatamente a chave privada do JSON

**Servidor não inicia?**
- Rode: `npm install` novamente
- Verifique se a porta 3000 está disponível

---

**Próximo:** Depois que tudo estiver funcionando, me avise! 🎉
