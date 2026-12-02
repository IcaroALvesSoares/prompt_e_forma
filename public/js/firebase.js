// Conexão do FRONT-END com o Firebase (usada só para o login).
// O banco de dados não é acessado daqui: quem fala com o Firestore é a API.
// No navegador, sem empacotador (bundler), o Firebase é importado por um
// endereço completo. O import &quot;firebase/app&quot; que o console do Firebase mostra
// só funciona em projetos com empacotador (Vite, Webpack...).

import { initializeApp } from "https://www.gstatic.com/firebasejs/13.0.0/firebase-app.js";
import { getAuth } from "https://www.gstatic.com/firebasejs/13.0.0/firebase-auth.js";

// Configuração do projeto no Firebase.
// Estes dados não são secretos: eles só identificam o projeto.
const firebaseConfig = {
    apiKey: "AIzaSyBqhMqjZZfVvXYegGGjBYXbH_CJjc7xq00",
    authDomain: "prompt-e-forma.firebaseapp.com",
    projectId: "prompt-e-forma",
    storageBucket: "prompt-e-forma.firebasestorage.app",
    messagingSenderId: "780556246670",
    appId: "1:780556246670:web:6f802588c8bce0891a33df"
};

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);

// Repassamos as funções de autenticação para os outros arquivos
// importarem daqui, sem precisar repetir o endereço do Firebase.
export {
    createUserWithEmailAndPassword,
    onAuthStateChanged,
    signInWithEmailAndPassword,
    signOut,
} from "https://www.gstatic.com/firebasejs/13.0.0/firebase-auth.js";