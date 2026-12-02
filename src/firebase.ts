// Conexão do servidor com o Firebase

import { readFileSync } from "node:fs";
import { cert, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

// Na Vercel, a chave fica em uma variável de ambiente.
// Localmente, continua sendo lida do serviceAccountKey.json.
const chave = process.env.FIREBASE_SERVICE_ACCOUNT
    ? JSON.parse(process.env.FIREBASE_SERVICE_ACCOUNT)
    : JSON.parse(readFileSync("./serviceAccountKey.json", "utf-8"));

initializeApp({credential: cert(chave)});

export const db = getFirestore();
export const auth = getAuth();