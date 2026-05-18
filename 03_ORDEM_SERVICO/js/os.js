document.addEventListener("DOMContentLoaded", () => {

  const cliente = document.getElementById("cliente");
  const veiculo = document.getElementById("veiculo");
  const servico = document.getElementById("servico");
  const status = document.getElementById("status");
  const btn = document.getElementById("addOS");
  const lista = document.getElementById("listaOS");

  const modal = document.getElementById("modal");
  const mTitulo = document.getElementById("mTitulo");
  const mCliente = document.getElementById("mCliente");
  const mVeiculo = document.getElementById("mVeiculo");
  const mServico = document.getElementById("mServico");
  const mStatus = document.getElementById("mStatus");
  const fechar = document.getElementById("fecharModal");

  let contador = 1;

  // FECHAR MODAL (fora do loop)
  fechar.addEventListener("click", () => {
    modal.style.display = "none";
  });

  btn.addEventListener("click", () => {

    if(
      cliente.value.trim() === "" ||
      veiculo.value.trim() === "" ||
      servico.value.trim() === ""
    ){
      alert("Preencha todos os campos!");
      return;
    }

    const osNumero = contador++;

    const os = document.createElement("div");
    os.classList.add("os");

    os.innerHTML = `
      <h3>OS #${osNumero}</h3>
      <p><strong>Cliente:</strong> ${cliente.value}</p>
      <p><strong>Veículo:</strong> ${veiculo.value}</p>
      <p><strong>Status:</strong> ${status.value}</p>

      <button class="ver">Visualizar</button>
      <button class="pdf">Gerar PDF</button>
    `;

    // 👁 VISUALIZAR
    os.querySelector(".ver").addEventListener("click", () => {

      mTitulo.textContent = `OS #${osNumero}`;
      mCliente.textContent = `Cliente: ${cliente.value}`;
      mVeiculo.textContent = `Veículo: ${veiculo.value}`;
      mServico.textContent = `Serviço: ${servico.value}`;
      mStatus.textContent = `Status: ${status.value}`;

      modal.style.display = "flex";

    });

    // 📄 PDF
    os.querySelector(".pdf").addEventListener("click", () => {

      const { jsPDF } = window.jspdf;
      const doc = new jsPDF();

      doc.setFontSize(16);
      doc.text(`Ordem de Serviço #${osNumero}`, 10, 10);

      doc.setFontSize(12);
      doc.text(`Cliente: ${cliente.value}`, 10, 30);
      doc.text(`Veículo: ${veiculo.value}`, 10, 40);
      doc.text(`Serviço: ${servico.value}`, 10, 50);
      doc.text(`Status: ${status.value}`, 10, 60);

      doc.save(`OS_${osNumero}.pdf`);

    });

    lista.appendChild(os);

    cliente.value = "";
    veiculo.value = "";
    servico.value = "";

  });

});