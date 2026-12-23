const video = document.querySelector("video"),
  pausa = document.querySelector("#pausa");
function atualizar() {
  pausa.textContent = video.paused ? "▶" : "Ⅱ";
  pausa.setAttribute(
    "aria-label",
    video.paused ? "Reproduzir vídeo" : "Pausar vídeo",
  );
}
video.onplay = video.onpause = atualizar;
pausa.onclick = () => (video.paused ? video.play() : video.pause());
atualizar();
if (!matchMedia("(prefers-reduced-motion: reduce)").matches)
  video.play().catch(atualizar);
document.querySelector("form").onsubmit = async (e) => {
  e.preventDefault();
  const aviso = document.querySelector(".aviso"),
    botao = document.querySelector(".acao");
  const emailServer = document.querySelector("#email_input").value,
    senhaServer = document.querySelector("#senha_input").value;
  if (!emailServer || !senhaServer) {
    aviso.textContent = "Preencha o email e a senha.";
    return;
  }
  botao.disabled = true;
  try {
    const resposta = await enviar("/usuarios/autenticar", {
      emailServer,
      senhaServer,
    });
    const usuario = await resposta.json();
    sessionStorage.EMAIL_USUARIO = usuario.email;
    sessionStorage.NICK_USUARIO = usuario.nick;
    sessionStorage.ID_USUARIO = usuario.id;
    sortearIcone();
    aviso.classList.add("sucesso");
    aviso.textContent = "Login realizado com sucesso!";
    setTimeout(() => (location.href = "index.html"), 500);
  } catch (erro) {
    aviso.textContent =
      erro instanceof TypeError
        ? "Não foi possível conectar. Tente novamente."
        : "Email e/ou senha incorretos";
    botao.disabled = false;
  }
};
