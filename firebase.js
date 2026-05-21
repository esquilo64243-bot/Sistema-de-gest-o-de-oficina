import { initializeApp } from "https://www.gstatic.com/firebasejs/10.7.1/firebase-app.js";

import {
  getFirestore
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

const firebaseConfig = {
  apiKey: "AIzaSyAepZamr5LsYIjpnEfQrifsKJOnrEuizaQ",
  authDomain: "oficina-sm.firebaseapp.com",
  projectId: "oficina-sm",
  storageBucket: "oficina-sm.firebasestorage.app",
  messagingSenderId: "20232653590",
  appId: "1:20232653590:web:0c23d40bd8e3516a731e37",
  measurementId: "G-11633B54TG"
};

export const app = initializeApp(firebaseConfig);
export const db = getFirestore(app);