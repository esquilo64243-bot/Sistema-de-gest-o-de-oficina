import {
  collection,
  addDoc,
  getDocs,
  deleteDoc,
  doc
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

import { db } from "../../firebase.js";

/* ELEMENTOS */

const btnAbrirModal = document.getElementById("btnAbrirModal");
const btnFecharModal = document.getElementById("btnFecharModal");
const modalMaquina = document.getElementById("modalMaquina");

const btnSalvarMaquina = document.getElementById("btnSalvarMaquina");

const nomeMaquina = document.getElementById("nomeMaquina");
const codigoMaquina = document.getElementById("codigoMaquina");
const tipoMaquina = document.getElementById("tipoMaquina");
const setorMaquina = document.getElementById("setorMaquina");
const statusMaquina = document.getElementById("statusMaquina");
const obsMaquina = document.getElementById("obsMaquina");

const listaMaquinas = document.getElementById("listaMaquinas");

const totalMaquinas = document.getElementById("totalMaquinas");
const maquinasAtivas = document.getElementById("maquinasAtivas");
const maquinasManutencao = document.getElementById("maquinasManutencao");

let maquinas = [];

/* MODAL */

function abrirModal() {
  modalMaquina.classList.add("ativo");
}

function fecharModal() {
  modalMaquina.classList.remove("ativo");
  limparCampos();
}

function limparCampos() {
  nomeMaquina.value = "";
  codigoMaquina.value = "";
  tipoMaquina.value = "";
  setorMaquina.value = "";
  statusMaquina.value = "Ativa";
  obsMaquina.value = "";
}

/* FIREBASE */

async function carregarMaquinas() {
  listaMaquinas.innerHTML = `
    <div class="vazio">Carregando máquinas...</div>
  `;

  try {
    const maquinasRef = collection(db, "maquinas");
    const snapshot = await getDocs(maquinasRef);

    maquinas = [];

    snapshot.forEach((documento) => {
      maquinas.push({
        id: documento.id,
        ...documento.data()
      });
    });

    renderizarMaquinas();
  } catch (erro) {
    console.error("Erro ao carregar máquinas:", erro);

    listaMaquinas.innerHTML = `
      <div class="vazio">Erro ao carregar máquinas.</div>
    `;
  }
}

async function cadastrarMaquina() {
  const nome = nomeMaquina.value.trim();
  const codigo = codigoMaquina.value.trim();
  const tipo = tipoMaquina.value.trim();
  const setor = setorMaquina.value.trim();
  const status = statusMaquina.value;
  const observacao = obsMaquina.value.trim();

  if (!nome) {
    alert("Digite o nome da máquina.");
    return;
  }

  const novaMaquina = {
    nome,
    codigo,
    tipo,
    setor,
    status,
    observacao,
    dataCadastro: new Date().toLocaleDateString("pt-BR"),
    criadoEm: new Date()
  };

  try {
    await addDoc(collection(db, "maquinas"), novaMaquina);

    fecharModal();
    await carregarMaquinas();
  } catch (erro) {
    console.error("Erro ao cadastrar máquina:", erro);
    alert("Erro ao cadastrar máquina.");
  }
}

async function excluirMaquina(id) {
  const confirmar = confirm("Tem certeza que deseja excluir esta máquina?");

  if (!confirmar) return;

  try {
    await deleteDoc(doc(db, "maquinas", id));
    await carregarMaquinas();
  } catch (erro) {
    console.error("Erro ao excluir máquina:", erro);
    alert("Erro ao excluir máquina.");
  }
}

/* TELA */

function renderizarMaquinas() {
  listaMaquinas.innerHTML = "";

  if (maquinas.length === 0) {
    listaMaquinas.innerHTML = `
      <div class="vazio">Nenhuma máquina cadastrada ainda.</div>
    `;

    atualizarResumo();
    return;
  }

  maquinas.forEach((maquina) => {
    const card = document.createElement("div");
    card.className = "card-maquina";

    const classeStatus = definirClasseStatus(maquina.status);

    card.innerHTML = `
      <h3>${maquina.nome}</h3>

      <p><strong>Código:</strong> ${maquina.codigo || "Não informado"}</p>
      <p><strong>Tipo:</strong> ${maquina.tipo || "Não informado"}</p>
      <p><strong>Setor:</strong> ${maquina.setor || "Não informado"}</p>
      <p><strong>Cadastro:</strong> ${maquina.dataCadastro || "Não informado"}</p>

      ${
        maquina.observacao
          ? `<p><strong>Obs:</strong> ${maquina.observacao}</p>`
          : ""
      }

      <span class="status ${classeStatus}">
        ${maquina.status}
      </span>

      <div class="acoes-card">
        <button class="btn-excluir" data-id="${maquina.id}">
          Excluir
        </button>
      </div>
    `;

    listaMaquinas.appendChild(card);
  });

  document.querySelectorAll(".btn-excluir").forEach((botao) => {
    botao.addEventListener("click", (event) => {
      const id = event.target.dataset.id;
      excluirMaquina(id);
    });
  });

  atualizarResumo();
}

function definirClasseStatus(status) {
  if (status === "Ativa") return "ativa";
  if (status === "Em manutenção") return "manutencao";
  if (status === "Parada") return "parada";

  return "";
}

function atualizarResumo() {
  totalMaquinas.textContent = maquinas.length;

  maquinasAtivas.textContent = maquinas.filter(
    (maquina) => maquina.status === "Ativa"
  ).length;

  maquinasManutencao.textContent = maquinas.filter(
    (maquina) => maquina.status === "Em manutenção"
  ).length;
}

/* EVENTOS */

btnAbrirModal.addEventListener("click", abrirModal);
btnFecharModal.addEventListener("click", fecharModal);
btnSalvarMaquina.addEventListener("click", cadastrarMaquina);

modalMaquina.addEventListener("click", (event) => {
  if (event.target === modalMaquina) {
    fecharModal();
  }
});

carregarMaquinas();