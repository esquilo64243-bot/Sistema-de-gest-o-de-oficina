const STORAGE_KEY = "oficina_maquinas";

let maquinas = JSON.parse(localStorage.getItem(STORAGE_KEY)) || [];
let maquinaSelecionadaId = null;

const $ = (id) => document.getElementById(id);

const modalMaquina = $("modalMaquina");
const modalDetalhes = $("modalDetalhes");

function salvarLocal() {
  localStorage.setItem(STORAGE_KEY, JSON.stringify(maquinas));
}

function gerarId() {
  return Date.now().toString();
}

function formatarData(data) {
  if (!data) return "Sem data";
  const [ano, mes, dia] = data.split("-");
  return `${dia}/${mes}/${ano}`;
}

function formatarDinheiro(valor) {
  if (!valor) return "R$ 0,00";

  return Number(valor).toLocaleString("pt-BR", {
    style: "currency",
    currency: "BRL",
  });
}

function classeStatus(status) {
  if (status === "Operando") return "operando";
  if (status === "Em manutenção") return "manutencao";
  return "parada";
}

function abrirModal(id) {
  $(id).classList.remove("oculto");
}

function fecharModal(id) {
  $(id).classList.add("oculto");
}

function limparFormularioMaquina() {
  $("maquinaId").value = "";
  $("formMaquina").reset();
  $("tituloModalMaquina").textContent = "Cadastrar Máquina";
}

function renderCards() {
  $("totalMaquinas").textContent = maquinas.length;
  $("totalOperando").textContent = maquinas.filter(m => m.status === "Operando").length;
  $("totalManutencao").textContent = maquinas.filter(m => m.status === "Em manutenção").length;
  $("totalParadas").textContent = maquinas.filter(m => m.status === "Parada").length;
}

function renderMaquinas() {
  const lista = $("listaMaquinas");
  const busca = $("buscaMaquina").value.toLowerCase().trim();

  const maquinasFiltradas = maquinas.filter((m) => {
    const texto = `${m.nome} ${m.numeroInterno} ${m.marca} ${m.modelo} ${m.status}`.toLowerCase();
    return texto.includes(busca);
  });

  lista.innerHTML = "";

  if (maquinasFiltradas.length === 0) {
    lista.innerHTML = `<div class="vazio">Nenhuma máquina cadastrada.</div>`;
    renderCards();
    return;
  }

  maquinasFiltradas.forEach((m) => {
    const item = document.createElement("div");
    item.className = "item-maquina";

    item.innerHTML = `
      <div>
        <h3>${m.nome}</h3>
        <p>
          Nº interno: ${m.numeroInterno || "Não informado"} |
          ${m.marca || "Sem marca"} ${m.modelo || ""}
        </p>
        <p>Horímetro: ${m.horimetro || "0"}h</p>
        <span class="status ${classeStatus(m.status)}">${m.status}</span>
      </div>

      <div class="item-acoes">
        <button class="btn-secundario" onclick="abrirDetalhes('${m.id}')">Ver ficha</button>
        <button class="btn-secundario" onclick="editarMaquina('${m.id}')">Editar</button>
        <button class="btn-perigo" onclick="excluirMaquina('${m.id}')">Excluir</button>
      </div>
    `;

    lista.appendChild(item);
  });

  renderCards();
}

function salvarMaquina(event) {
  event.preventDefault();

  const id = $("maquinaId").value;

  const dados = {
    id: id || gerarId(),
    nome: $("nome").value.trim(),
    numeroInterno: $("numeroInterno").value.trim(),
    marca: $("marca").value.trim(),
    modelo: $("modelo").value.trim(),
    ano: $("ano").value,
    horimetro: $("horimetro").value,
    status: $("status").value,
    responsavel: $("responsavel").value.trim(),
    observacoes: $("observacoes").value.trim(),
    manutencoes: [],
    documentos: [],
  };

  if (id) {
    maquinas = maquinas.map((m) => {
      if (m.id === id) {
        return {
          ...m,
          ...dados,
          manutencoes: m.manutencoes || [],
          documentos: m.documentos || [],
        };
      }

      return m;
    });
  } else {
    maquinas.push(dados);
  }

  salvarLocal();
  fecharModal("modalMaquina");
  limparFormularioMaquina();
  renderMaquinas();
}

function editarMaquina(id) {
  const m = maquinas.find((item) => item.id === id);
  if (!m) return;

  $("tituloModalMaquina").textContent = "Editar Máquina";

  $("maquinaId").value = m.id;
  $("nome").value = m.nome || "";
  $("numeroInterno").value = m.numeroInterno || "";
  $("marca").value = m.marca || "";
  $("modelo").value = m.modelo || "";
  $("ano").value = m.ano || "";
  $("horimetro").value = m.horimetro || "";
  $("status").value = m.status || "Operando";
  $("responsavel").value = m.responsavel || "";
  $("observacoes").value = m.observacoes || "";

  abrirModal("modalMaquina");
}

function excluirMaquina(id) {
  const m = maquinas.find((item) => item.id === id);
  if (!m) return;

  const confirmar = confirm(`Excluir a máquina "${m.nome}"?`);
  if (!confirmar) return;

  maquinas = maquinas.filter((item) => item.id !== id);
  salvarLocal();
  renderMaquinas();
}

function abrirDetalhes(id) {
  maquinaSelecionadaId = id;

  const m = maquinas.find((item) => item.id === id);
  if (!m) return;

  $("detalheNome").textContent = m.nome;
  $("detalheSubtitulo").textContent = `${m.marca || "Sem marca"} ${m.modelo || ""} | ${m.status}`;

  $("manutencaoMaquinaId").value = id;
  $("documentoMaquinaId").value = id;

  trocarAba("dados");
  renderDados(m);
  renderManutencoes(m);
  renderDocumentos(m);

  abrirModal("modalDetalhes");
}

function renderDados(m) {
  $("abaDados").innerHTML = `
    <div class="info-grid">
      <div class="info">
        <span>Nome</span>
        <strong>${m.nome || "Não informado"}</strong>
      </div>

      <div class="info">
        <span>Nº interno</span>
        <strong>${m.numeroInterno || "Não informado"}</strong>
      </div>

      <div class="info">
        <span>Marca</span>
        <strong>${m.marca || "Não informado"}</strong>
      </div>

      <div class="info">
        <span>Modelo</span>
        <strong>${m.modelo || "Não informado"}</strong>
      </div>

      <div class="info">
        <span>Ano</span>
        <strong>${m.ano || "Não informado"}</strong>
      </div>

      <div class="info">
        <span>Horímetro</span>
        <strong>${m.horimetro || "0"}h</strong>
      </div>

      <div class="info">
        <span>Status</span>
        <strong>${m.status}</strong>
      </div>

      <div class="info">
        <span>Responsável</span>
        <strong>${m.responsavel || "Não informado"}</strong>
      </div>

      <div class="info campo-maior">
        <span>Observações</span>
        <strong>${m.observacoes || "Sem observações"}</strong>
      </div>
    </div>
  `;
}

function trocarAba(aba) {
  document.querySelectorAll(".aba").forEach((btn) => {
    btn.classList.toggle("ativa", btn.dataset.aba === aba);
  });

  $("abaDados").classList.toggle("oculto", aba !== "dados");
  $("abaManutencoes").classList.toggle("oculto", aba !== "manutencoes");
  $("abaDocumentos").classList.toggle("oculto", aba !== "documentos");
}

function salvarManutencao(event) {
  event.preventDefault();

  const maquinaId = $("manutencaoMaquinaId").value;
  const maquina = maquinas.find((m) => m.id === maquinaId);
  if (!maquina) return;

  const manutencao = {
    id: gerarId(),
    data: $("manutencaoData").value,
    tipo: $("manutencaoTipo").value,
    responsavel: $("manutencaoResponsavel").value.trim(),
    custo: $("manutencaoCusto").value,
    servico: $("manutencaoServico").value.trim(),
  };

  maquina.manutencoes = maquina.manutencoes || [];
  maquina.manutencoes.unshift(manutencao);

  salvarLocal();
  $("formManutencao").reset();
  renderManutencoes(maquina);
}

function renderManutencoes(maquina) {
  const lista = $("listaManutencoes");
  const manutencoes = maquina.manutencoes || [];

  if (manutencoes.length === 0) {
    lista.innerHTML = `<div class="vazio">Nenhuma manutenção registrada.</div>`;
    return;
  }

  lista.innerHTML = manutencoes.map((m) => `
    <div class="item-interno">
      <div class="item-interno-topo">
        <div>
          <strong>${m.tipo} - ${formatarData(m.data)}</strong>
          <p>${m.servico}</p>
          <small>Responsável: ${m.responsavel || "Não informado"} | Custo: ${formatarDinheiro(m.custo)}</small>
        </div>

        <button class="btn-perigo" onclick="excluirManutencao('${maquina.id}', '${m.id}')">Excluir</button>
      </div>
    </div>
  `).join("");
}

function excluirManutencao(maquinaId, manutencaoId) {
  const maquina = maquinas.find((m) => m.id === maquinaId);
  if (!maquina) return;

  maquina.manutencoes = maquina.manutencoes.filter((m) => m.id !== manutencaoId);

  salvarLocal();
  renderManutencoes(maquina);
}

function salvarDocumento(event) {
  event.preventDefault();

  const maquinaId = $("documentoMaquinaId").value;
  const maquina = maquinas.find((m) => m.id === maquinaId);
  if (!maquina) return;

  const arquivo = $("documentoArquivo").files[0];

  const documento = {
    id: gerarId(),
    nome: $("documentoNome").value.trim(),
    tipo: $("documentoTipo").value,
    validade: $("documentoValidade").value,
    arquivoNome: arquivo ? arquivo.name : "",
    observacoes: $("documentoObs").value.trim(),
  };

  maquina.documentos = maquina.documentos || [];
  maquina.documentos.unshift(documento);

  salvarLocal();
  $("formDocumento").reset();
  renderDocumentos(maquina);
}

function renderDocumentos(maquina) {
  const lista = $("listaDocumentos");
  const documentos = maquina.documentos || [];

  if (documentos.length === 0) {
    lista.innerHTML = `<div class="vazio">Nenhum documento anexado.</div>`;
    return;
  }

  lista.innerHTML = documentos.map((d) => `
    <div class="item-interno">
      <div class="item-interno-topo">
        <div>
          <strong>${d.nome}</strong>
          <p>${d.tipo} ${d.validade ? `| Validade: ${formatarData(d.validade)}` : ""}</p>
          <small>
            Arquivo: ${d.arquivoNome || "Nenhum arquivo selecionado"}
            ${d.observacoes ? ` | Obs: ${d.observacoes}` : ""}
          </small>
        </div>

        <button class="btn-perigo" onclick="excluirDocumento('${maquina.id}', '${d.id}')">Excluir</button>
      </div>
    </div>
  `).join("");
}

function excluirDocumento(maquinaId, documentoId) {
  const maquina = maquinas.find((m) => m.id === maquinaId);
  if (!maquina) return;

  maquina.documentos = maquina.documentos.filter((d) => d.id !== documentoId);

  salvarLocal();
  renderDocumentos(maquina);
}

document.addEventListener("DOMContentLoaded", () => {
  $("btnNovaMaquina").addEventListener("click", () => {
    limparFormularioMaquina();
    abrirModal("modalMaquina");
  });

  $("formMaquina").addEventListener("submit", salvarMaquina);
  $("formManutencao").addEventListener("submit", salvarManutencao);
  $("formDocumento").addEventListener("submit", salvarDocumento);

  $("buscaMaquina").addEventListener("input", renderMaquinas);

  document.querySelectorAll("[data-fechar]").forEach((btn) => {
    btn.addEventListener("click", () => fecharModal(btn.dataset.fechar));
  });

  document.querySelectorAll(".aba").forEach((btn) => {
    btn.addEventListener("click", () => trocarAba(btn.dataset.aba));
  });

  renderMaquinas();
});

document.querySelectorAll("[data-fechar]").forEach((btn) => {
  btn.addEventListener("click", () => fecharModal(btn.dataset.fechar));
});

document.querySelectorAll(".aba").forEach((btn) => {
  btn.addEventListener("click", () => trocarAba(btn.dataset.aba));
});

renderMaquinas();