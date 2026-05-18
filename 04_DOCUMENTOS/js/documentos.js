document.addEventListener("DOMContentLoaded", () => {

  const tipo = document.getElementById("tipoDoc");
  const campo1 = document.getElementById("campo1");
  const campo2 = document.getElementById("campo2");
  const campo3 = document.getElementById("campo3");

  const btn = document.getElementById("gerar");
  const lista = document.getElementById("listaDocs");

  let contador = 1;

  // muda placeholders dinamicamente
  tipo.addEventListener("change", () => {

    if(tipo.value === "os"){
      campo1.placeholder = "Cliente";
      campo2.placeholder = "Máquina";
      campo3.placeholder = "Serviço";
    }

    if(tipo.value === "relatorio"){
      campo1.placeholder = "Máquina";
      campo2.placeholder = "Problema";
      campo3.placeholder = "Observações";
    }

    if(tipo.value === "compra"){
      campo1.placeholder = "Item";
      campo2.placeholder = "Quantidade";
      campo3.placeholder = "Fornecedor";
    }

  });

  btn.addEventListener("click", () => {

    const doc = document.createElement("div");
    doc.classList.add("doc");

    doc.innerHTML = `
      <h3>${tipo.value.toUpperCase()} #${contador}</h3>
      <p>${campo1.value}</p>
      <p>${campo2.value}</p>
      <p>${campo3.value}</p>

      <button class="pdf">Gerar PDF</button>
    `;

    doc.querySelector(".pdf").addEventListener("click", () => {

      const { jsPDF } = window.jspdf;
      const pdf = new jsPDF();

      pdf.text(`${tipo.value.toUpperCase()} #${contador}`, 10, 10);
      pdf.text(campo1.value, 10, 30);
      pdf.text(campo2.value, 10, 40);
      pdf.text(campo3.value, 10, 50);

      pdf.save(`${tipo.value}_${contador}.pdf`);

    });

    lista.appendChild(doc);

    campo1.value = "";
    campo2.value = "";
    campo3.value = "";

    contador++;

  });

});