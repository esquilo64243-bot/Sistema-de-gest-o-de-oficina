document.addEventListener("DOMContentLoaded", () => {

  const input = document.getElementById("pendenciaInput");
  const btn = document.getElementById("addBtn");
  const lista = document.getElementById("listaPendencias");

  console.log("JS conectado com sucesso");

  btn.addEventListener("click", () => {

    const valor = input.value.trim();

    console.log("Clique detectado:", valor);

    if(valor === ""){
      alert("Digite uma pendência antes!");
      return;
    }

    const item = document.createElement("div");
    item.classList.add("item");

    const texto = document.createElement("span");
    texto.textContent = valor;

    const botao = document.createElement("button");
    botao.textContent = "Remover";

    botao.addEventListener("click", () => {
      item.remove();
    });

    item.appendChild(texto);
    item.appendChild(botao);

    lista.appendChild(item);

    input.value = "";

  });

});