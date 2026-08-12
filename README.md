# 📱 Assistente Pessoal iOS

Um assistente inteligente que te notifica no iPhone sobre suas tarefas com **15 minutos**, **5 minutos** e **AGORA** antes de começar.

Perfeito para quem está extremamente sobrecarregado e precisa de alguém incansável no seu pé! 💪

## ✨ Features

- ⏰ **Notificações Smart**: 15 min antes, 5 min antes, e AGORA
- 📲 **App iOS Nativo**: Recebe notificações push do iPhone
- ✅ **1-Tap Completion**: Marca tarefas feitas em um clique
- 🔄 **Notion Integration**: Lê sua rotina direto do Notion
- 🌍 **Always On**: Backend rodando 24/7 na nuvem
- 💯 **Gratuito**: Usa serviços gratuitos (Render.com + Firebase)

## 🏗️ Arquitetura

```
iPhone (React Native + Expo)
    ↕️
Backend (Node.js no Render.com)
    ↕️
Notion Database (Sua rotina)
```

## 🚀 Quick Start

1. **Clonar o repositório:**
   ```bash
   git clone seu-repositorio
   cd assistente-pessoal
   ```

2. **Seguir o SETUP.md:**
   ```bash
   cat SETUP.md
   ```

3. **Instalar e testar:**
   ```bash
   npm install
   npm run dev
   ```

4. **Deploy:**
   - Fazer push no GitHub
   - Deploy no Render.com (10 min)

## 📚 Estrutura

```
assistente-pessoal/
├── src/
│   ├── index.ts              # Backend principal
│   ├── services/
│   │   ├── notion.ts         # Integração Notion
│   │   ├── firebase.ts       # Notificações push
│   │   └── scheduler.ts      # Agendador de notificações
├── SETUP.md                  # Guia de configuração ⭐
├── package.json
└── tsconfig.json
```

## 🔧 Configuração

Veja **SETUP.md** para instruções passo a passo de:
- Gerar API key do Notion
- Configurar Firebase
- Fazer Deploy no Render

## 📱 App iOS (próximo)

Será criado usando:
- React Native + Expo
- Push notifications com Firebase
- Interface simples e eficiente

## 🤝 Suporte

Qualquer dúvida, me chama! Claude está aqui para ajudar. 🤖

---

**Status**: ✅ Backend pronto | ⏳ App iOS em desenvolvimento
