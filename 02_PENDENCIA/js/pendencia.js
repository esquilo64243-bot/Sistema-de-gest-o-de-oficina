import {
  collection,
  addDoc,
  getDocs,
  serverTimestamp,
  query,
  orderBy,
  deleteDoc,
  doc,
  updateDoc
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

import { db } from "../../firebase.js";

const sidebar =
  document.getElementById("sidebar");

const toggleSidebar =
  document.getElementById("toggleSidebar");

toggleSidebar.addEventListener("click", () => {
  sidebar.classList.toggle("aberta");
});

const abrirModalPendencia =
  document.getElementById("abrirModalPendencia");

const modalPendencia =
  document.getElementById("modalPendencia");

const fecharModalPendencia =
  document.getElementById("fecharModalPendencia");

const salvarPendencia =
  document.getElementById("salvarPendencia");

const modalDetalhes =
  document.getElementById("modalDetalhesPendencia");

const detalheTitulo =
  document.getElementById("detalheTituloPendencia");

const conteudoDetalhes =
  document.getElementById("conteudoDetalhesPendencia");

const fecharDetalhes =
  document.getElementById("fecharDetalhesPendencia");

const marcarConcluida =
  document.getElementById("marcarConcluida");

const modalExcluir =
  document.getElementById("modalExcluirPendencia");

const confirmarExcluir =
  document.getElementById("confirmarExcluirPendencia");

const cancelarExcluir =
  document.getElementById("cancelarExcluirPendencia");

const listas = {
  Urgente: document.getElementById("listaUrgente"),
  Alta: document.getElementById("listaAlta"),
  Média: document.getElementById("listaMedia"),
  Baixa: document.getElementById("listaBaixa")
};

const listaConcluidas =
  document.getElementById("listaConcluidas");

const filtroBusca =
  document.getElementById("filtroBuscaPendencia");

const filtroStatus =
  document.getElementById("filtroStatusPendencia");

const filtroHistoricoBusca =
  document.getElementById("filtroHistoricoBusca");

const filtroHistoricoData =
  document.getElementById("filtroHistoricoData");

const campos = {
  titulo: document.getElementById("tituloPendencia"),
  maquina: document.getElementById("maquinaPendencia"),
  responsavel: document.getElementById("responsavelPendencia"),
  prioridade: document.getElementById("prioridadePendencia"),
  status: document.getElementById("statusPendencia"),
  prazo: document.getElementById("prazoPendencia"),
  descricao: document.getElementById("descricaoPendencia"),
  observacoes: document.getElementById("observacoesPendencia")
};

let pendencias = [];
let pendenciaSelecionada = null;
let pendenciaParaExcluir = null;

abrirModalPendencia.addEventListener("click", () => {
  limparFormulario();
  modalPendencia.classList.remove("oculto");
});

fecharModalPendencia.addEventListener("click", () => {
  modalPendencia.classList.add("oculto");
});

salvarPendencia.addEventListener("click", async () => {

  if(!campos.titulo.value || !campos.maquina.value){
    alert("Preencha pelo menos título e máquina/setor.");
    return;
  }

  const novaPendencia = {
    titulo: campos.titulo.value,
    maquina: campos.maquina.value,
    responsavel: campos.responsavel.value,
    prioridade: campos.prioridade.value,
    status: campos.status.value,
    prazo: campos.prazo.value,
    descricao: campos.descricao.value,
    observacoes: campos.observacoes.value,
    criadoEm: serverTimestamp(),
    concluidoEm: null
  };

  try{

    await addDoc(
      collection(db, "pendencias"),
      novaPendencia
    );

    modalPendencia.classList.add("oculto");
    carregarPendencias();

  }catch(error){

    console.error(error);
    alert("Erro ao salvar pendência.");

  }

});

async function carregarPendencias(){

  Object.values(listas).forEach((lista) => {
    lista.innerHTML = "<p class='vazio'>Carregando...</p>";
  });

  listaConcluidas.innerHTML =
    "<p class='vazio'>Carregando...</p>";

  try{

    const q = query(
      collection(db, "pendencias"),
      orderBy("criadoEm", "desc")
    );

    const snapshot = await getDocs(q);

    pendencias = [];

    snapshot.forEach((doc) => {
      pendencias.push({
        id: doc.id,
        ...doc.data()
      });
    });

    renderizarPendencias();

  }catch(error){

    console.error(error);

  }

}

function renderizarPendencias(){

  Object.values(listas).forEach((lista) => {
    lista.innerHTML = "";
  });

  listaConcluidas.innerHTML = "";

  const busca =
    filtroBusca.value.toLowerCase();

  const status =
    filtroStatus.value;

  const abertas = pendencias.filter((pendencia) => {

    const texto =
      `${pendencia.titulo} ${pendencia.maquina} ${pendencia.responsavel}`
      .toLowerCase();

    return (
      pendencia.status !== "Concluída" &&
      texto.includes(busca) &&
      (!status || pendencia.status === status)
    );
  });

  abertas.forEach((pendencia) => {
    criarCardPendencia(pendencia);
  });

  Object.entries(listas).forEach(([prioridade, lista]) => {
    if(lista.innerHTML.trim() === ""){
      lista.innerHTML =
        `<p class="vazio">Nenhuma pendência ${prioridade.toLowerCase()}.</p>`;
    }
  });

  renderizarHistorico();
}

function criarCardPendencia(pendencia){

  const lista =
    listas[pendencia.prioridade] || listas.Baixa;

  const card =
    document.createElement("div");

  card.classList.add("card-pendencia");
  card.setAttribute("draggable", "true");
    card.dataset.id = pendencia.id;

  card.innerHTML = `
    <h3>${pendencia.titulo || "Pendência"}</h3>
    <p><strong>Máquina:</strong> ${pendencia.maquina || "---"}</p>
    <p><strong>Responsável:</strong> ${pendencia.responsavel || "---"}</p>
    <p><strong>Prazo:</strong> ${formatarData(pendencia.prazo) || "---"}</p>

    <span class="tag-status">
      ${pendencia.status || "---"}
    </span>

    <button class="btn-excluir-card">
      Excluir
    </button>
  `;

  card.addEventListener("click", (e) => {

    if(e.target.classList.contains("btn-excluir-card")){
      pendenciaParaExcluir = pendencia.id;
      modalExcluir.classList.remove("oculto");
      return;
    }

    abrirDetalhes(pendencia);

  });

  lista.appendChild(card);
  card.addEventListener("dragstart", () => {
  card.classList.add("arrastando");
  pendenciaSelecionada = pendencia;
});

card.addEventListener("dragend", () => {
  card.classList.remove("arrastando");
});
}

function renderizarHistorico(){

  const busca =
    filtroHistoricoBusca.value.toLowerCase();

  const data =
    filtroHistoricoData.value;

  const concluidas = pendencias.filter((pendencia) => {

    const texto =
      `${pendencia.titulo} ${pendencia.maquina} ${pendencia.responsavel}`
      .toLowerCase();

    return (
      pendencia.status === "Concluída" &&
      texto.includes(busca) &&
      (!data || pendencia.prazo === data)
    );
  });

  if(concluidas.length === 0){
    listaConcluidas.innerHTML =
      `<p class="vazio">Nenhuma atividade concluída.</p>`;
    return;
  }

  concluidas.forEach((pendencia) => {

    const card =
      document.createElement("div");

    card.classList.add("card-concluida");

    card.setAttribute("draggable", "true");

card.addEventListener("dragstart", () => {
  card.classList.add("arrastando");
  pendenciaSelecionada = pendencia;
});

card.addEventListener("dragend", () => {
  card.classList.remove("arrastando");
});

    card.innerHTML = `
      <h3>${pendencia.titulo || "Pendência"}</h3>
      <p><strong>Máquina:</strong> ${pendencia.maquina || "---"}</p>
      <p><strong>Responsável:</strong> ${pendencia.responsavel || "---"}</p>
      <p><strong>Prazo:</strong> ${formatarData(pendencia.prazo) || "---"}</p>
    `;

    card.addEventListener("click", () => {
      abrirDetalhes(pendencia);
    });

    listaConcluidas.appendChild(card);

  });

}

function abrirDetalhes(pendencia){

  pendenciaSelecionada = pendencia;

  detalheTitulo.textContent =
    pendencia.titulo || "Detalhes da Pendência";

  conteudoDetalhes.innerHTML = `
    <p><strong>Máquina/Setor:</strong> ${pendencia.maquina || "---"}</p>
    <p><strong>Responsável:</strong> ${pendencia.responsavel || "---"}</p>
    <p><strong>Prioridade:</strong> ${pendencia.prioridade || "---"}</p>
    <p><strong>Status:</strong> ${pendencia.status || "---"}</p>
    <p><strong>Prazo:</strong> ${formatarData(pendencia.prazo) || "---"}</p>

    <div class="detalhes-bloco">
      <h3>Descrição</h3>
      <div>${pendencia.descricao || "---"}</div>
    </div>

    <div class="detalhes-bloco">
      <h3>Observações</h3>
      <div>${pendencia.observacoes || "---"}</div>
    </div>
  `;

  marcarConcluida.style.display =
    pendencia.status === "Concluída" ? "none" : "block";

  modalDetalhes.classList.remove("oculto");
}

marcarConcluida.addEventListener("click", async () => {

  if(!pendenciaSelecionada){
    return;
  }

  try{

    await updateDoc(
      doc(db, "pendencias", pendenciaSelecionada.id),
      {
        status: "Concluída",
        concluidoEm: serverTimestamp()
      }
    );

    modalDetalhes.classList.add("oculto");
    carregarPendencias();

  }catch(error){

    console.error(error);
    alert("Erro ao concluir pendência.");

  }

});

fecharDetalhes.addEventListener("click", () => {
  modalDetalhes.classList.add("oculto");
});

confirmarExcluir.addEventListener("click", async () => {

  if(!pendenciaParaExcluir){
    return;
  }

  try{

    await deleteDoc(
      doc(db, "pendencias", pendenciaParaExcluir)
    );

    modalExcluir.classList.add("oculto");
    pendenciaParaExcluir = null;

    carregarPendencias();

  }catch(error){

    console.error(error);
    alert("Erro ao excluir pendência.");

  }

});

cancelarExcluir.addEventListener("click", () => {
  pendenciaParaExcluir = null;
  modalExcluir.classList.add("oculto");
});

[filtroBusca, filtroStatus].forEach((filtro) => {
  filtro.addEventListener("input", renderizarPendencias);
  filtro.addEventListener("change", renderizarPendencias);
});

[filtroHistoricoBusca, filtroHistoricoData].forEach((filtro) => {
  filtro.addEventListener("input", renderizarHistorico);
  filtro.addEventListener("change", renderizarHistorico);
});

function limparFormulario(){

  Object.values(campos).forEach((campo) => {
    campo.value = "";
  });

  campos.prioridade.value = "Urgente";
  campos.status.value = "Aberta";
}

function formatarData(data){

  if(!data){
    return "";
  }

  const partes = data.split("-");

  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

carregarPendencias();

document.querySelectorAll(".coluna").forEach((coluna) => {

  coluna.addEventListener("dragover", (e) => {
    e.preventDefault();
    coluna.classList.add("sobre");
  });

  coluna.addEventListener("dragleave", () => {
    coluna.classList.remove("sobre");
  });

  coluna.addEventListener("drop", async () => {

    coluna.classList.remove("sobre");

    if(!pendenciaSelecionada){
      return;
    }

    const novaPrioridade =
      coluna.dataset.prioridade;

    try{

      await updateDoc(
        doc(db, "pendencias", pendenciaSelecionada.id),
        {
          prioridade: novaPrioridade,
          status: "Aberta"
        }
      );

      carregarPendencias();

    }catch(error){

      console.error(error);
      alert("Erro ao mover pendência.");

    }

  });

});

const areaConcluido =
  document.getElementById("areaConcluido");

areaConcluido.addEventListener("dragover", (e) => {
  e.preventDefault();
  areaConcluido.classList.add("sobre");
});

areaConcluido.addEventListener("dragleave", () => {
  areaConcluido.classList.remove("sobre");
});

areaConcluido.addEventListener("drop", async () => {

  areaConcluido.classList.remove("sobre");

  if(!pendenciaSelecionada){
    return;
  }

  try{

    await updateDoc(
      doc(db, "pendencias", pendenciaSelecionada.id),
      {
        status: "Concluída",
        concluidoEm: serverTimestamp()
      }
    );

    carregarPendencias();

  }catch(error){

    console.error(error);
    alert("Erro ao concluir pendência.");

  }

});