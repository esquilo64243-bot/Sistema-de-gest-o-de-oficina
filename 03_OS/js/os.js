import {
  collection,
  addDoc,
  getDocs,
  serverTimestamp,
  query,
  orderBy,
  deleteDoc,
  doc
} from "https://www.gstatic.com/firebasejs/10.7.1/firebase-firestore.js";

import { db } from "../../firebase.js";

/* ÁREAS */

const modalDetalhesOS =
  document.getElementById("modalDetalhesOS");

const detalheTitulo =
  document.getElementById("detalheTitulo");

const conteudoDetalhesOS =
  document.getElementById("conteudoDetalhesOS");

const fecharDetalhesOS =
  document.getElementById("fecharDetalhesOS");

const modalExcluir =
  document.getElementById("modalExcluir");

const confirmarExcluir =
  document.getElementById("confirmarExcluir");

const cancelarExcluir =
  document.getElementById("cancelarExcluir");

let osParaExcluir = null;

const btnCriarOS =
  document.getElementById("btnCriarOS");

const btnGerenciarOS =
  document.getElementById("btnGerenciarOS");

const areaCriarOS =
  document.getElementById("areaCriarOS");

const areaGerenciarOS =
  document.getElementById("areaGerenciarOS");

/* CAMPOS */

const campos = {
  numeroOS: document.getElementById("numeroOS"),
  dataOS: document.getElementById("dataOS"),
  maquinaOS: document.getElementById("maquinaOS"),
  tipoServico: document.getElementById("tipoServico"),
  prioridadeOS: document.getElementById("prioridadeOS"),
  statusOS: document.getElementById("statusOS"),
  horimetroOS: document.getElementById("horimetroOS"),
  solicitanteOS: document.getElementById("solicitanteOS"),
  responsavelOS: document.getElementById("responsavelOS"),
  tecnicoSegurancaOS: document.getElementById("tecnicoSegurancaOS"),
  equipeOS: document.getElementById("equipeOS"),
  descricaoOS: document.getElementById("descricaoOS"),
  servicoRealizadoOS: document.getElementById("servicoRealizadoOS"),
  pecasOS: document.getElementById("pecasOS"),
  observacoesOS: document.getElementById("observacoesOS")
};

const preview = {
  pNumeroOS: document.getElementById("pNumeroOS"),
  pDataOS: document.getElementById("pDataOS"),
  pMaquinaOS: document.getElementById("pMaquinaOS"),
  pTipoServico: document.getElementById("pTipoServico"),
  pPrioridadeOS: document.getElementById("pPrioridadeOS"),
  pStatusOS: document.getElementById("pStatusOS"),
  pHorimetroOS: document.getElementById("pHorimetroOS"),
  pSolicitanteOS: document.getElementById("pSolicitanteOS"),
  pResponsavelOS: document.getElementById("pResponsavelOS"),
  pTecnicoSegurancaOS: document.getElementById("pTecnicoSegurancaOS"),
  pEquipeOS: document.getElementById("pEquipeOS"),
  pDescricaoOS: document.getElementById("pDescricaoOS"),
  pServicoRealizadoOS: document.getElementById("pServicoRealizadoOS"),
  pPecasOS: document.getElementById("pPecasOS"),
  pObservacoesOS: document.getElementById("pObservacoesOS")
};

const salvarOS =
  document.getElementById("salvarOS");

const exportarPDF =
  document.getElementById("exportarPDF");

const limparOS =
  document.getElementById("limparOS");

const listaOS =
  document.getElementById("listaOS");

const filtroBusca =
  document.getElementById("filtroBusca");

const filtroStatus =
  document.getElementById("filtroStatus");

const filtroTipo =
  document.getElementById("filtroTipo");

const filtroData =
  document.getElementById("filtroData");

let ordensServico = [];

/* MENU */
const sidebar = document.getElementById("sidebar");
const toggleSidebar = document.getElementById("toggleSidebar");

toggleSidebar.addEventListener("click", () => {
  sidebar.classList.toggle("aberta");
});

btnCriarOS.addEventListener("click", () => {
  areaCriarOS.classList.remove("oculto");
  areaGerenciarOS.classList.add("oculto");

  btnCriarOS.classList.add("ativo");
  btnGerenciarOS.classList.remove("ativo");
});

btnGerenciarOS.addEventListener("click", () => {
  areaCriarOS.classList.add("oculto");
  areaGerenciarOS.classList.remove("oculto");

  btnCriarOS.classList.remove("ativo");
  btnGerenciarOS.classList.add("ativo");

  carregarOS();
});

/* PREVIEW AO VIVO */

Object.values(campos).forEach((campo) => {
  campo.addEventListener("input", atualizarPreview);
  campo.addEventListener("change", atualizarPreview);
});

function atualizarPreview() {
  preview.pNumeroOS.textContent =
    campos.numeroOS.value || "---";

  preview.pDataOS.textContent =
    formatarData(campos.dataOS.value) || "---";

  preview.pMaquinaOS.textContent =
    campos.maquinaOS.value || "---";

  preview.pTipoServico.textContent =
    campos.tipoServico.value || "---";

  preview.pPrioridadeOS.textContent =
    campos.prioridadeOS.value || "---";

  preview.pStatusOS.textContent =
    campos.statusOS.value || "---";

  preview.pHorimetroOS.textContent =
    campos.horimetroOS.value || "---";

  preview.pSolicitanteOS.textContent =
    campos.solicitanteOS.value || "---";

  preview.pResponsavelOS.textContent =
    campos.responsavelOS.value || "---";

  preview.pTecnicoSegurancaOS.textContent =
    campos.tecnicoSegurancaOS.value || "---";

  preview.pEquipeOS.textContent =
    campos.equipeOS.value || "---";

  preview.pDescricaoOS.textContent =
    campos.descricaoOS.value || "---";

  preview.pServicoRealizadoOS.textContent =
    campos.servicoRealizadoOS.value || "---";

  preview.pPecasOS.textContent =
    campos.pecasOS.value || "---";

  preview.pObservacoesOS.textContent =
    campos.observacoesOS.value || "---";
}

/* SALVAR FIREBASE */

salvarOS.addEventListener("click", async () => {

  if (!campos.numeroOS.value || !campos.dataOS.value || !campos.maquinaOS.value) {
    alert("Preencha pelo menos número da OS, data e máquina.");
    return;
  }

  // VERIFICA SE JÁ EXISTE UMA OS COM O MESMO NÚMERO

  const numeroDigitado =
    campos.numeroOS.value.trim();

  const verificarQuery = query(
    collection(db, "ordensServico")
  );

  const verificarSnapshot =
    await getDocs(verificarQuery);

  const osExistente =
    verificarSnapshot.docs.find((doc) => {

      return (
        doc.data().numero?.trim().toLowerCase()
        === numeroDigitado.toLowerCase()
      );

    });

  if (osExistente) {

    alert("Já existe uma Ordem de Serviço com esse número.");

    campos.numeroOS.focus();

    return;
  }

  const novaOS = {
    numero: campos.numeroOS.value,
    data: campos.dataOS.value,
    maquina: campos.maquinaOS.value,
    tipoServico: campos.tipoServico.value,
    prioridade: campos.prioridadeOS.value,
    status: campos.statusOS.value,
    horimetro: campos.horimetroOS.value,
    solicitante: campos.solicitanteOS.value,
    responsavel: campos.responsavelOS.value,
    tecnicoSeguranca: campos.tecnicoSegurancaOS.value,
    equipe: campos.equipeOS.value,
    descricao: campos.descricaoOS.value,
    servicoRealizado: campos.servicoRealizadoOS.value,
    pecas: campos.pecasOS.value,
    observacoes: campos.observacoesOS.value,
    criadoEm: serverTimestamp()
  };

  try {
    await addDoc(collection(db, "ordensServico"), novaOS);

    alert("Ordem de Serviço salva com sucesso!");

    limparFormulario();

  } catch (error) {
    console.error(error);
    alert("Erro ao salvar OS.");
  }

});

/* CARREGAR OS */

async function carregarOS() {

  listaOS.innerHTML = "<p>Carregando ordens de serviço...</p>";

  try {
    const q = query(
      collection(db, "ordensServico"),
      orderBy("criadoEm", "desc")
    );

    const snapshot = await getDocs(q);

    ordensServico = [];

    snapshot.forEach((doc) => {
      ordensServico.push({
        id: doc.id,
        ...doc.data()
      });
    });

    renderizarOS();

  } catch (error) {
    console.error(error);
    listaOS.innerHTML = "<p>Erro ao carregar ordens de serviço.</p>";
  }

}

/* FILTROS */

[filtroBusca, filtroStatus, filtroTipo, filtroData].forEach((filtro) => {
  filtro.addEventListener("input", renderizarOS);
  filtro.addEventListener("change", renderizarOS);
});

function renderizarOS() {

  const busca =
    filtroBusca.value.toLowerCase();

  const status =
    filtroStatus.value;

  const tipo =
    filtroTipo.value;

  const data =
    filtroData.value;

  const filtradas = ordensServico.filter((os) => {

    const texto =
      `${os.numero} ${os.maquina} ${os.tipoServico} ${os.descricao}`
        .toLowerCase();

    const passaBusca =
      texto.includes(busca);

    const passaStatus =
      !status || os.status === status;

    const passaTipo =
      !tipo || os.tipoServico === tipo;

    const passaData =
      !data || os.data === data;

    return passaBusca && passaStatus && passaTipo && passaData;
  });

  if (filtradas.length === 0) {
    listaOS.innerHTML = "<p>Nenhuma OS encontrada.</p>";
    return;
  }

  listaOS.innerHTML = "";

  filtradas.forEach((os) => {

    const card = document.createElement("div");
    card.classList.add("card-os");

    const classeStatus =
      os.status
        .toLowerCase()
        .replaceAll(" ", "-");

    card.innerHTML = `
  <h3>${os.tipoServico || "Serviço"} - ${os.maquina || "Máquina"}</h3>
  <p><strong>Nº:</strong> ${os.numero || "---"}</p>
  <p><strong>Data:</strong> ${formatarData(os.data) || "---"}</p>
  <p><strong>Responsável:</strong> ${os.responsavel || "---"}</p>

  <span class="status ${classeStatus}">
    ${os.status || "---"}
  </span>

  <button class="btn-excluir-card">
    Excluir OS
  </button>
`;

    card.addEventListener("click", (e) => {

      if (e.target.classList.contains("btn-excluir-card")) {
        osParaExcluir = os.id;
        modalExcluir.classList.remove("oculto");
        return;
      }

      abrirModalDetalhes(os);

    });

    listaOS.appendChild(card);

  });

}

/* PDF */

exportarPDF.addEventListener("click", () => {
  window.print();
})

/* LIMPAR */

limparOS.addEventListener("click", limparFormulario);

function limparFormulario() {

  Object.values(campos).forEach((campo) => {
    campo.value = "";
  });

  campos.prioridadeOS.value = "Baixa";
  campos.statusOS.value = "Aberta";

  atualizarPreview();
}

/* DATA */

function formatarData(data) {

  if (!data) {
    return "";
  }

  const partes = data.split("-");

  return `${partes[2]}/${partes[1]}/${partes[0]}`;
}

atualizarPreview();

/* DEPOIS DE SALVAR VAI PRA PRÓXIMA */

salvarOS.addEventListener(
  "click",
  () => {

    setTimeout(() => {

      indiceOS++;

      if (indiceOS < osTeste.length) {

        carregarOSTeste();

      }

    }, 500);

  }
);

cancelarExcluir.addEventListener("click", () => {
  osParaExcluir = null;
  modalExcluir.classList.add("oculto");
});

confirmarExcluir.addEventListener("click", async () => {

  if (!osParaExcluir) {
    return;
  }

  try {

    await deleteDoc(
      doc(db, "ordensServico", osParaExcluir)
    );

    modalExcluir.classList.add("oculto");
    osParaExcluir = null;

    carregarOS();

  } catch (error) {

    console.error(error);
    alert("Erro ao excluir OS.");

  }

});

function abrirModalDetalhes(os) {

  detalheTitulo.textContent =
    `${os.numero || "OS"} - ${os.maquina || "Máquina"}`;

  conteudoDetalhesOS.innerHTML = `
    <p><strong>Data:</strong> ${formatarData(os.data) || "---"}</p>
    <p><strong>Tipo de Serviço:</strong> ${os.tipoServico || "---"}</p>
    <p><strong>Status:</strong> ${os.status || "---"}</p>
    <p><strong>Prioridade:</strong> ${os.prioridade || "---"}</p>
    <p><strong>Horímetro:</strong> ${os.horimetro || "---"}</p>
    <p><strong>Solicitante:</strong> ${os.solicitante || "---"}</p>
    <p><strong>Responsável Técnico:</strong> ${os.responsavel || "---"}</p>
    <p><strong>Técnico de Segurança:</strong> ${os.tecnicoSeguranca || "---"}</p>

    <div class="detalhes-bloco">
      <h3>Equipe Executora</h3>
      <div>${os.equipe || "---"}</div>
    </div>

    <div class="detalhes-bloco">
      <h3>Descrição do Serviço</h3>
      <div>${os.descricao || "---"}</div>
    </div>

    <div class="detalhes-bloco">
      <h3>Serviço Realizado</h3>
      <div>${os.servicoRealizado || "---"}</div>
    </div>

    <div class="detalhes-bloco">
      <h3>Peças Utilizadas</h3>
      <div>${os.pecas || "---"}</div>
    </div>

    <div class="detalhes-bloco">
      <h3>Observações</h3>
      <div>${os.observacoes || "---"}</div>
    </div>
  `;

  modalDetalhesOS.classList.remove("oculto");
}

fecharDetalhesOS.addEventListener("click", () => {
  modalDetalhesOS.classList.add("oculto");
});