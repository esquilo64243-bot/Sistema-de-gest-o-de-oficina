import {
  collection,
  addDoc,
  getDocs,
  query,
  orderBy
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

import { db } from "../../firebase.js";

/* ELEMENTOS */

const btnAbrirModal = document.getElementById("btnAbrirModal");
const btnFecharModal = document.getElementById("btnFecharModal");
const modalTroca = document.getElementById("modalTroca");

const btnSalvarTroca = document.getElementById("btnSalvarTroca");

const selectMaquina = document.getElementById("selectMaquina");
const nomePeca = document.getElementById("nomePeca");
const dataTroca = document.getElementById("dataTroca");
const responsavelTroca = document.getElementById("responsavelTroca");
const obsTroca = document.getElementById("obsTroca");

const listaMaquinas = document.getElementById("listaMaquinas");

const totalMaquinas = document.getElementById("totalMaquinas");
const totalTrocas = document.getElementById("totalTrocas");
const totalPecas = document.getElementById("totalPecas");

let maquinas = [];
let trocas = [];

/* MODAL */

function abrirModal() {
  modalTroca.classList.add("ativo");
}

function fecharModal() {
  modalTroca.classList.remove("ativo");
  limparCampos();
}

function limparCampos() {
  selectMaquina.value = "";
  nomePeca.value = "";
  dataTroca.value = "";
  responsavelTroca.value = "";
  obsTroca.value = "";
}

/* FIREBASE */

async function carregarDados() {
  listaMaquinas.innerHTML = `
    <div class="vazio">Carregando dados...</div>
  `;

  try {
    await carregarMaquinas();
    await carregarTrocas();

    preencherSelectMaquinas();
    renderizarMaquinas();
    atualizarResumo();
  } catch (erro) {
    console.error("Erro ao carregar dados:", erro);

    listaMaquinas.innerHTML = `
      <div class="vazio">Erro ao carregar dados.</div>
    `;
  }
}

async function carregarMaquinas() {
  const maquinasRef = collection(db, "maquinas");
  const snapshot = await getDocs(maquinasRef);

  maquinas = [];

  snapshot.forEach((documento) => {
    maquinas.push({
      id: documento.id,
      ...documento.data()
    });
  });
}

async function carregarTrocas() {
  const trocasRef = collection(db, "trocasPecas");
  const consulta = query(trocasRef, orderBy("criadoEm", "desc"));
  const snapshot = await getDocs(consulta);

  trocas = [];

  snapshot.forEach((documento) => {
    trocas.push({
      id: documento.id,
      ...documento.data()
    });
  });
}

async function salvarTroca() {
  const maquinaId = selectMaquina.value;
  const maquinaSelecionada = maquinas.find((maquina) => maquina.id === maquinaId);

  const peca = nomePeca.value.trim();
  const data = dataTroca.value;
  const responsavel = responsavelTroca.value.trim();
  const observacao = obsTroca.value.trim();

  if (!maquinaId) {
    alert("Selecione uma máquina.");
    return;
  }

  if (!peca) {
    alert("Digite o nome da peça.");
    return;
  }

  const novaTroca = {
    maquinaId,
    maquinaNome: maquinaSelecionada.nome,
    maquinaCodigo: maquinaSelecionada.codigo || "",
    maquinaTipo: maquinaSelecionada.tipo || "",
    peca,
    dataTroca: data || new Date().toLocaleDateString("pt-BR"),
    responsavel,
    observacao,
    criadoEm: new Date()
  };

  try {
    await addDoc(collection(db, "trocasPecas"), novaTroca);

    fecharModal();
    await carregarDados();
  } catch (erro) {
    console.error("Erro ao salvar troca:", erro);
    alert("Erro ao salvar troca de peça.");
  }
}

/* SELECT */

function preencherSelectMaquinas() {
  selectMaquina.innerHTML = `
    <option value="">Selecione a máquina</option>
  `;

  maquinas.forEach((maquina) => {
    const option = document.createElement("option");
    option.value = maquina.id;
    option.textContent = `${maquina.nome} ${maquina.codigo ? "- " + maquina.codigo : ""}`;
    selectMaquina.appendChild(option);
  });
}

/* RENDER */

function renderizarMaquinas() {
  listaMaquinas.innerHTML = "";

  if (maquinas.length === 0) {
    listaMaquinas.innerHTML = `
      <div class="vazio">
        Nenhuma máquina cadastrada. Cadastre primeiro na aba Máquinas.
      </div>
    `;
    return;
  }

  maquinas.forEach((maquina) => {
    const trocasDaMaquina = trocas.filter(
      (troca) => troca.maquinaId === maquina.id
    );

    const ultimaTroca = trocasDaMaquina[0];

    const recorrencia = calcularRecorrencia(trocasDaMaquina);
    const maiorValor = Math.max(...Object.values(recorrencia), 1);

    let htmlRecorrencia = "";

    if (Object.keys(recorrencia).length === 0) {
      htmlRecorrencia = `<p>Nenhuma peça trocada nesta máquina.</p>`;
    } else {
      Object.entries(recorrencia).forEach(([peca, quantidade]) => {
        const largura = (quantidade / maiorValor) * 100;

        htmlRecorrencia += `
          <div class="item-recorrencia">
            <div class="linha-info">
              <span>${peca}</span>
              <strong>${quantidade}</strong>
            </div>

            <div class="barra">
              <div class="barra-preenchida" style="width:${largura}%"></div>
            </div>
          </div>
        `;
      });
    }

    const card = document.createElement("div");
    card.className = "card-maquina";

    card.innerHTML = `
      <h3>${maquina.nome}</h3>

      <p><strong>Código:</strong> ${maquina.codigo || "Não informado"}</p>
      <p><strong>Tipo:</strong> ${maquina.tipo || "Não informado"}</p>

      <p>
        <strong>Última peça trocada:</strong>
        ${ultimaTroca ? ultimaTroca.peca : "Nenhuma"}
      </p>

      ${
        ultimaTroca
          ? `<p><strong>Data:</strong> ${formatarData(ultimaTroca.dataTroca)}</p>`
          : ""
      }

      <div class="recorrencia">
        <h4>Recorrência:</h4>
        ${htmlRecorrencia}
      </div>
    `;

    card.addEventListener("click", () => {
      card.classList.toggle("ativo");
    });

    listaMaquinas.appendChild(card);
  });
}

function calcularRecorrencia(trocasDaMaquina) {
  const resultado = {};

  trocasDaMaquina.forEach((troca) => {
    const nome = troca.peca;

    resultado[nome] = (resultado[nome] || 0) + 1;
  });

  return resultado;
}

function atualizarResumo() {
  totalMaquinas.textContent = maquinas.length;
  totalTrocas.textContent = trocas.length;

  const pecasDiferentes = new Set(
    trocas.map((troca) => troca.peca.toLowerCase())
  );

  totalPecas.textContent = pecasDiferentes.size;
}

function formatarData(data) {
  if (!data) return "Não informado";

  if (data.includes("-")) {
    const [ano, mes, dia] = data.split("-");
    return `${dia}/${mes}/${ano}`;
  }

  return data;
}

/* EVENTOS */

btnAbrirModal.addEventListener("click", abrirModal);
btnFecharModal.addEventListener("click", fecharModal);
btnSalvarTroca.addEventListener("click", salvarTroca);

modalTroca.addEventListener("click", (event) => {
  if (event.target === modalTroca) {
    fecharModal();
  }
});

carregarDados();