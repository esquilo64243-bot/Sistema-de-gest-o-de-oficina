import {
  getAuth,
  signInWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-auth.js";

import { app } from "./firebase.js";

const auth = getAuth(app);

const formLogin =
  document.getElementById("formLogin");

const email =
  document.getElementById("email");

const senha =
  document.getElementById("senha");

const mensagemErro =
  document.getElementById("mensagemErro");

formLogin.addEventListener(
  "submit",
  async (e) => {

    e.preventDefault();

    mensagemErro.textContent = "";

    try {

      await signInWithEmailAndPassword(
        auth,
        email.value,
        senha.value
      );

      window.location.href =
        "./01_HOME/home.html";

    } catch (error) {

      mensagemErro.textContent =
        "E-mail ou senha inválidos.";

      console.error(error);

    }

  }
);