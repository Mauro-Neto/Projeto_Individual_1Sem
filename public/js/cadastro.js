const campo = (id) => document.getElementById(id);
const opcoes = document.querySelectorAll(".opcoes button");
const retorno = campo("retorno");
opcoes.forEach(
  (btn) =>
    (btn.onclick = () => {
      for (const item of opcoes) {
        item.setAttribute("aria-pressed", item === btn);
        campo(item.getAttribute("aria-controls")).hidden = item !== btn;
      }
      retorno.textContent = "";
    }),
);
async function listar() {
  try {
    const resposta = await fetch("/time/listar");
    if (!resposta.ok) throw new Error();
    const times = resposta.status === 204 ? [] : await resposta.json();
    for (const time of times)
      campo("time_input").add(new Option(time.nome, time.idTime));
    if (!times.length)
      campo("lista").textContent = "Cadastre um time primeiro.";
  } catch {
    campo("lista").textContent =
      "Não foi possível carregar os times. Recarregue a página.";
  }
}
listar();

function validar(id, saida, mensagens) {
  campo(saida).textContent = mensagens.join("\n");
  campo(id).setAttribute("aria-invalid", mensagens.length > 0);
  return !mensagens.length;
}
function validarEmail() {
  const email = campo("email_input").value;
  return validar(
    "email_input",
    "txt_email",
    ["@", "."].filter((s) => !email.includes(s)).map((s) => "Deve conter " + s),
  );
}
function validarSenha() {
  const senha = campo("senha_input").value;
  const erros = [];
  if (senha.length < 8) erros.push("Use pelo menos 8 caracteres.");
  if (![..."!@#$%&*()_-+={}[]/|.,;:<>?"].some((s) => senha.includes(s)))
    erros.push("Inclua um caractere especial.");
  if (senha.toLowerCase() === senha) erros.push("Inclua uma letra maiúscula.");
  if (senha.toUpperCase() === senha) erros.push("Inclua uma letra minúscula.");
  return validar("senha_input", "txt_senha", erros);
}
campo("email_input").oninput = validarEmail;
campo("senha_input").oninput = validarSenha;
for (const form of document.forms)
  form.onsubmit = async (e) => {
    e.preventDefault();
    const jogador = form.id === "invocador";
    const verifemail = !jogador || validarEmail(),
      verifsenha = !jogador || validarSenha();
    const invalido = [...form.querySelectorAll("[required]")].find(
      (el) => !el.value,
    );
    if (invalido || (jogador && (!verifemail || !verifsenha))) {
      retorno.textContent = "Preencha todos os campos corretamente.";
      (invalido || campo(!verifemail ? "email_input" : "senha_input")).focus();
      return;
    }
    const dados = jogador
      ? {
          nickServer: campo("nick_input").value,
          emailServer: campo("email_input").value,
          senhaServer: campo("senha_input").value,
          idTimeVincularServer: Number(campo("time_input").value),
        }
      : {
          nomeServer: campo("nome_input").value,
          regiaoServer: campo("regiao_input").value,
          titulosNacionaisServer: campo("titulosNacionais_input").value,
          titulosInternacionaisServer: campo("titulosInternacionais_input")
            .value,
        };
    const botao = form.querySelector(".acao");
    botao.disabled = true;
    try {
      await enviar(jogador ? "/usuarios/cadastrar" : "/time/cadastrar", dados);
      retorno.classList.add("sucesso");
      retorno.textContent = "Cadastro realizado com sucesso!";
      setTimeout(
        () => (location.href = jogador ? "login.html" : "cadastro.html"),
        500,
      );
    } catch {
      botao.disabled = false;
      retorno.textContent =
        "Não foi possível concluir o cadastro. Tente novamente.";
    }
  };
