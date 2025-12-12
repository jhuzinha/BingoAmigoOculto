# 🔥 Configuração do Firebase

Este aplicativo usa Firebase Realtime Database para compartilhar dados entre usuários. Siga estes passos para configurar:

## Passo 1: Criar Projeto no Firebase

1. Acesse [Firebase Console](https://console.firebase.google.com/)
2. Clique em "Adicionar projeto" ou "Create a project"
3. Digite um nome para o projeto (ex: "amigo-oculto")
4. Aceite os termos e clique em "Continuar"
5. Desative o Google Analytics (ou mantenha ativado, como preferir)
6. Clique em "Criar projeto"

## Passo 2: Criar Realtime Database

1. No menu lateral, clique em "Realtime Database"
2. Clique em "Criar banco de dados"
3. Escolha a localização (ex: "us-central1" ou mais próxima de você)
4. Escolha o modo: **"Modo de teste"** (para começar)
5. Clique em "Ativar"

## Passo 3: Configurar Regras de Segurança

1. Na aba "Regras" do Realtime Database
2. Substitua as regras por estas (permitem leitura/escrita para todos - adequado para teste):

```json
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```

⚠️ **Importante**: Estas regras permitem acesso total. Para produção, você deve restringir o acesso.

## Passo 4: Obter Configuração do Firebase

1. No menu lateral, clique no ícone de engrenagem ⚙️ ao lado de "Visão geral do projeto"
2. Clique em "Configurações do projeto"
3. Role até "Seus aplicativos" e clique no ícone `</>` (Web)
4. Registre um app com um nome (ex: "Amigo Oculto Web")
5. **Copie as configurações** que aparecem

## Passo 5: Configurar o Aplicativo

1. Abra o arquivo `firebase-config.js`
2. Substitua os valores com as configurações que você copiou:

```javascript
const firebaseConfig = {
    apiKey: "AIzaSy...", // Cole sua API Key aqui
    authDomain: "seu-projeto.firebaseapp.com",
    databaseURL: "https://seu-projeto-default-rtdb.firebaseio.com/",
    projectId: "seu-projeto-id",
    storageBucket: "seu-projeto.appspot.com",
    messagingSenderId: "123456789",
    appId: "1:123456789:web:abc123"
};
```

## Passo 6: Testar

1. Abra `index.html` no navegador
2. Crie uma sala
3. Adicione participantes
4. Configure o gabarito
5. Copie os links e teste em abas diferentes do navegador

## 🔒 Regras de Segurança Avançadas (Opcional)

Para produção, você pode usar regras mais seguras:

```json
{
  "rules": {
    "rooms": {
      "$roomId": {
        ".read": true,
        ".write": true,
        "gabarito": {
          ".write": "!data.exists() || !data.parent().child('gabaritoLocked').val()"
        },
        "gabaritoLocked": {
          ".write": "!data.exists() || data.val() === false"
        }
      }
    }
  }
}
```

## 📝 Notas

- O Firebase tem um plano gratuito generoso (Spark Plan)
- Você pode hospedar o site no Firebase Hosting também (gratuito)
- Os dados são armazenados em tempo real
- Cada sala tem um ID único gerado aleatoriamente

## 🆘 Problemas Comuns

**Erro: "Permission denied"**
- Verifique se as regras do Realtime Database estão configuradas corretamente

**Erro: "Firebase not initialized"**
- Verifique se você substituiu todas as configurações no `firebase-config.js`

**Dados não aparecem**
- Verifique o console do navegador (F12) para ver erros
- Verifique se o Realtime Database está ativado no Firebase Console

---

Pronto! Agora seu aplicativo está configurado e funcionando! 🎉

