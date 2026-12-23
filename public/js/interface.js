const campeoes = [
  "Ahri",
  "Yasuo",
  "Jinx",
  "Zed",
  "Lux",
  "Thresh",
  "Akali",
  "LeeSin",
  "Poppy",
  "Aatrox",
];
function sortearIcone() {
  sessionStorage.CAMPEAO =
    campeoes[Math.floor(Math.random() * campeoes.length)];
}
const pagina = document.body.dataset.page;
const conectado = () => sessionStorage.NICK_USUARIO !== undefined;
function montarMenu() {
  const links = {
    quiz: [
      "Quiz",
      "M3 3l5 2 12 14-1 1L5 8zM14 19l5-5M21 3l-5 2-3 4 2 2 4-3zM10 13l-6 6 1 1 7-6M5 14l5 5",
    ],
    cadastro: [
      "Cadastro",
      "M6 3h13a2 2 0 0 1 0 4h-2M6 3a2 2 0 0 1 2 2L6 17M19 3c-4 0-1 18-5 18H4a2 2 0 0 1 0-4h8q0 4 2 4M10 9h5m-5 4h4",
    ],
    login: ["Login", "M12 10a5 5 0 1 1 2 2L5 21H2v-3zM6 15l3 3M16 7h1"],
    dashboard: [
      "Dashboard",
      "M3 20h18M4 18v-6h3v6zM11 18V8h3v10zM18 18V3h3v15z",
    ],
  };
  document.querySelector("header").innerHTML =
    `<a class="skip" href="#principal">Pular para o conteúdo</a>
 <a class="inicio" href="index.html"><img src="assets/img/inicio-lol.png" alt="Início"></a>
 <nav id="menu" aria-label="Principal">${Object.entries(links)
   .map(
     ([id, [nome, path]]) =>
       `<a href="${id}.html" ${pagina === id ? 'aria-current="page"' : ""}><svg aria-hidden="true" viewBox="0 0 24 24"><path d="${path}"/></svg>${nome}</a>`,
   )
   .join("")}</nav>
 <div class="perfil"><span><img id="icon_perfil" alt=""></span><strong id="invocador_nick"></strong></div>
 <button id="abrir" aria-label="Menu" aria-controls="menu" aria-expanded="false">☰</button>`;
  const abrir = document.querySelector("#abrir"),
    menu = document.querySelector("#menu");
  function alternar(aberto) {
    abrir.setAttribute("aria-expanded", aberto);
    menu.classList.toggle("aberto", aberto);
  }
  abrir.onclick = () => {
    const ativo = !menu.classList.contains("aberto");
    alternar(ativo);
    if (ativo) menu.firstElementChild.focus();
  };
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("aberto")) {
      alternar(false);
      abrir.focus();
    }
  });
  document.addEventListener("click", (e) => {
    if (!e.target.closest("header")) alternar(false);
  });
  document.querySelector("header").addEventListener("focusout", (e) => {
    if (e.relatedTarget && !e.relatedTarget.closest("header")) alternar(false);
  });
  function perfil() {
    if (conectado() && !campeoes.includes(sessionStorage.CAMPEAO))
      sortearIcone();
    document.querySelector("#invocador_nick").textContent =
      sessionStorage.NICK_USUARIO ?? "Invocador";
    document.querySelector("#icon_perfil").src =
      "assets/perfil/" +
      (conectado() ? sessionStorage.CAMPEAO + ".png" : "visitante.jpg");
  }
  perfil();
  window.addEventListener("pageshow", (e) => {
    if (e.persisted) {
      if (["quiz", "dashboard"].includes(pagina)) location.reload();
      else perfil();
    }
  });
}
if (pagina !== "login") montarMenu();
if (["quiz", "dashboard"].includes(pagina) && !conectado()) {
  document.querySelector("main").innerHTML =
    '<section class="bloqueio"><svg viewBox="0 0 100 130" aria-hidden="true"><path d="M50 3 90 35V95L50 127 10 95V35Z" fill="#045672" stroke="#d6b574"/><path d="M50 5 68 65 50 125 32 65Z" fill="#22d6ef"/><path d="M36 64V51a14 14 0 1 1 28 0V64" stroke="#ffd781" stroke-width="7" fill="none"/><rect x="26" y="60" width="48" height="36" rx="4" fill="#d6ac56"/><path d="M50 75v9" stroke="#07101b" stroke-width="6" stroke-linecap="round"/></svg><h1>Efetue o <a href="login.html">Login</a> para usufruir desse conteúdo</h1></section>';
}
document.querySelectorAll(".mostrar").forEach((botao) => {
  botao.onclick = () => {
    const campo = botao.previousElementSibling;
    campo.type = campo.type === "password" ? "text" : "password";
    botao.setAttribute("aria-pressed", campo.type === "text");
  };
});
async function enviar(url, dados) {
  const resposta = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(dados),
  });
  if (!resposta.ok) throw new Error("Falha na solicitação");
  return resposta;
}
