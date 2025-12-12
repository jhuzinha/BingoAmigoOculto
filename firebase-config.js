// Configuração do Firebase
// IMPORTANTE: Substitua estas configurações pelas suas próprias do Firebase Console

const firebaseConfig = {
    apiKey: "AIzaSyDUZA3lX34YuwxraNRVjoamm196Bz81Xag",
    authDomain: "amiel-teste.firebaseapp.com",
    databaseURL: "https://amiel-teste-default-rtdb.firebaseio.com",
    projectId: "amiel-teste",
    storageBucket: "amiel-teste.firebasestorage.app",
    messagingSenderId: "20538742282",
    appId: "1:20538742282:web:dc1795ee16ac3826e0f1f3"
};
  

// Inicializar Firebase (com tratamento de erro)
let database = null;
try {
    if (typeof firebase !== 'undefined') {
        firebase.initializeApp(firebaseConfig);
        database = firebase.database();
    }
} catch (error) {
    console.warn('Firebase não inicializado:', error);
    // Firebase não está configurado ou há erro na configuração
}

