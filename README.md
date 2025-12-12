# 🎁 Amigo Oculto - Sistema de Salas

Aplicativo web para jogar Amigo Oculto com sistema de salas! Crie uma sala, adicione participantes, configure o gabarito e compartilhe links para seus amigos responderem.

## ✨ Funcionalidades

- ✅ **Sistema de Salas**: Crie salas com nomes pré-fixos
- ✅ **Compartilhamento via URL**: Envie links para seus amigos
- ✅ **Página de Participante**: Link específico para amigos responderem
- ✅ **Página de Admin**: Veja todas as respostas em tempo real
- ✅ **Gabarito protegido**: Não pode ser alterado após salvar
- ✅ **Múltiplas tentativas**: Cada pessoa pode tentar quantas vezes quiser
- ✅ **Tempo real**: Respostas aparecem instantaneamente na página de admin
- ✅ **Interface moderna e responsiva**

## 🚀 Como Usar

### Para o Administrador (Criar Sala):

1. Abra `index.html` no navegador
2. Digite um nome para a sala (ex: "Amigo Oculto 2024")
3. Clique em "Criar Sala"
4. Adicione os nomes dos participantes
5. Clique em "Finalizar Participantes"
6. Configure o gabarito (quem tirou quem)
7. Clique em "Salvar Gabarito"
8. Copie e compartilhe os links:
   - **Link para participantes**: Envie para seus amigos
   - **Link para admin**: Use para ver as respostas

### Para os Participantes:

1. Acesse o link que você recebeu
2. Tente adivinhar quem tirou quem
3. Clique em "Enviar Tentativa"
4. Você pode enviar quantas tentativas quiser!

### Para Ver as Respostas (Admin):

1. Acesse o link de admin ou clique em "Ver Página de Admin"
2. Veja todas as tentativas em tempo real
3. Veja o gabarito e compare com as respostas

## 🔥 Configuração do Firebase

Este aplicativo usa **Firebase Realtime Database** (gratuito) para compartilhar dados entre usuários.

**⚠️ IMPORTANTE**: Antes de usar, você precisa configurar o Firebase:

1. Leia o arquivo `FIREBASE_SETUP.md` para instruções detalhadas
2. Crie um projeto no [Firebase Console](https://console.firebase.google.com/)
3. Configure o Realtime Database
4. Copie as configurações para o arquivo `firebase-config.js`

**Tempo estimado**: 5-10 minutos

## 📦 Hospedagem Gratuita

Após configurar o Firebase, você pode hospedar gratuitamente:

### Opção 1: Firebase Hosting (Recomendado)

1. Instale o Firebase CLI: `npm install -g firebase-tools`
2. Faça login: `firebase login`
3. Inicialize: `firebase init hosting`
4. Deploy: `firebase deploy`
5. Seu site estará em: `https://seu-projeto.web.app`

### Opção 2: GitHub Pages

1. Crie um repositório no GitHub
2. Faça upload dos arquivos
3. Vá em Settings → Pages
4. Selecione a branch `main`
5. Seu site estará em: `https://seu-usuario.github.io/amigo-oculto/`

### Opção 3: Netlify

1. Acesse [Netlify](https://www.netlify.com)
2. Arraste e solte a pasta do projeto
3. Deploy automático!

### Opção 4: Vercel

1. Acesse [Vercel](https://vercel.com)
2. Conecte seu repositório GitHub
3. Deploy automático!

## 📁 Estrutura de Arquivos

```
amigoOculto/
├── index.html          # Página para criar sala (admin)
├── participant.html    # Página para participantes responderem
├── admin.html          # Página para admin ver respostas
├── styles.css          # Estilos
├── firebase-config.js  # Configuração do Firebase (você precisa configurar)
├── create-room.js      # Lógica da página de criação
├── participant.js      # Lógica da página de participante
├── admin.js            # Lógica da página de admin
├── README.md           # Este arquivo
└── FIREBASE_SETUP.md   # Instruções de configuração do Firebase
```

## 🎯 Fluxo de Uso

1. **Admin cria sala** → `index.html`
2. **Admin adiciona participantes** → Nomes pré-fixos
3. **Admin configura gabarito** → Quem tirou quem
4. **Admin compartilha link** → Link para participantes
5. **Amigos acessam link** → `participant.html?room=ID_DA_SALA`
6. **Amigos fazem tentativas** → Múltiplas tentativas permitidas
7. **Admin vê respostas** → `admin.html?room=ID_DA_SALA` (tempo real)

## 💡 Recursos

- **IDs únicos**: Cada sala tem um ID único gerado automaticamente
- **Tempo real**: Respostas aparecem instantaneamente
- **Múltiplas tentativas**: Cada pessoa pode tentar quantas vezes quiser
- **Proteção de gabarito**: Não pode ser alterado após salvar
- **Interface intuitiva**: Fácil de usar para qualquer pessoa

## 🔒 Segurança

- Cada sala tem um ID único e aleatório
- O gabarito não pode ser alterado após salvar
- As regras do Firebase podem ser configuradas para maior segurança (veja `FIREBASE_SETUP.md`)

## 🆘 Problemas Comuns

**"Firebase not initialized"**
- Configure o Firebase seguindo `FIREBASE_SETUP.md`

**"Sala não encontrada"**
- Verifique se o link está correto
- Verifique se a sala ainda existe no Firebase

**Dados não aparecem em tempo real**
- Verifique as regras do Realtime Database
- Verifique o console do navegador (F12) para erros

## 📝 Notas

- O Firebase tem um plano gratuito generoso
- Os dados são armazenados em tempo real
- Funciona em qualquer dispositivo (desktop, tablet, celular)
- Não requer login ou cadastro

---

Desenvolvido com ❤️ para tornar o Amigo Oculto mais divertido e interativo!
