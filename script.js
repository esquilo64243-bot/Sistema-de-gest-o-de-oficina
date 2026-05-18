const sidebar = document.querySelector(".sidebar");
const toggleBtn = document.getElementById("toggleBtn");

toggleBtn.addEventListener("click", () => {

  sidebar.classList.toggle("collapsed");

  // muda o ícone
  if(sidebar.classList.contains("collapsed")){
    toggleBtn.innerHTML = "›";
  } else {
    toggleBtn.innerHTML = "‹";
  }

});