const perguntas = [
  {
    pergunta:
      "Qual destas equipes pertence ao cenário brasileiro de League of Legends?",
    opcoes: ["Gen.G", "JD Gaming", "LOUD", "T1"],
    correta: 2,
    valor: 5,
  },
  {
    pergunta: "Qual destes jogadores é brasileiro?",
    opcoes: ["Faker", "Caps", "brTT", "Chovy"],
    correta: 2,
    valor: 5,
  },
  {
    pergunta:
      "Qual jogador é conhecido mundialmente como o maior nome da história competitiva de LoL?",
    opcoes: ["Doublelift", "Faker", "brTT", "Caps"],
    correta: 1,
    valor: 5,
  },
  {
    pergunta:
      "Qual campeonato internacional acontece no meio da temporada competitiva de LoL?",
    opcoes: ["Worlds", "MSI", "Rift Challenge", "Rogue Tournment"],
    correta: 1,
    valor: 5,
  },
  {
    pergunta: "Qual foi a equipe que conquistou 4 títulos seguidos de CBLOL?",
    opcoes: ["paiN Gaming", "KaBuM! Esports", "INTZ", "LOUD"],
    correta: 3,
    valor: 15,
  },
  {
    pergunta: "Qual equipe venceu o Worlds de 2022",
    opcoes: ["DRX", "T1", "EDward Gaming", "Gen.G"],
    correta: 0,
    valor: 15,
  },
  {
    pergunta:
      "Qual equipe venceu o primeiro Worlds da história do LoL em 2011?",
    opcoes: ["Fnatic", "SK Telecom T1", "Taipei Assassins", "Samsung White"],
    correta: 0,
    valor: 15,
  },
  {
    pergunta:
      "Em qual ano a Invictus Gaming conquistou o primeiro título mundial da China?",
    opcoes: ["2016", "2017", "2018", "2019"],
    correta: 2,
    valor: 15,
  },
  {
    pergunta:
      "Qual jogador da Samsung White ficou conhecido por revolucionar a visão de jogo e o controle de mapa como suporte no Worlds 2014?",
    opcoes: ["Dandy", "Mata", "Pawn", "Imp"],
    correta: 1,
    valor: 20,
  },
];
if (conectado()) iniciar();
function iniciar() {
  let indice = 0,
    pontuacao = 0,
    escolha = null;
  const botoes = [...document.querySelectorAll(".respostas button")];
  const confirmar = document.querySelector(".acao"),
    feedback = document.querySelector("#feedback"),
    titulo = document.querySelector("#pergunta");
  document.querySelector("#jogo").hidden = false;
  function mostrar() {
    const atual = perguntas[indice];
    escolha = null;
    confirmar.disabled = false;
    feedback.textContent = "";
    document.querySelector("#etapa").textContent =
      "Pergunta " + (indice + 1) + " de " + perguntas.length;
    titulo.textContent = atual.pergunta;
    botoes.forEach((btn, i) => {
      btn.textContent = atual.opcoes[i];
      btn.className = "";
      btn.disabled = false;
      btn.setAttribute("aria-pressed", "false");
      btn.onclick = () => {
        escolha = escolha === i ? null : i;
        feedback.textContent = "";
        botoes.forEach((op, j) => {
          op.setAttribute("aria-pressed", j === escolha);
          op.disabled = escolha !== null && j !== escolha;
        });
      };
    });
    if (indice) titulo.focus();
  }
  confirmar.onclick = () => {
    if (escolha === null) {
      feedback.textContent = "Selecione uma resposta.";
      return;
    }
    const { correta, valor, opcoes } = perguntas[indice];
    confirmar.disabled = true;
    botoes.forEach((btn) => (btn.disabled = true));
    botoes[correta].className = "certa";
    if (escolha === correta) {
      pontuacao += valor;
      feedback.textContent = "Correto! +" + valor + " pontos";
    } else {
      botoes[escolha].className = "errada";
      feedback.textContent = "Resposta correta: " + opcoes[correta];
    }
    indice++;
    setTimeout(
      () => (indice < perguntas.length ? mostrar() : concluir()),
      2000,
    );
  };
  async function concluir() {
    document.querySelector("#jogo").hidden = true;
    document.querySelector("#resultado").hidden = false;
    document.querySelector("#pontos").textContent = pontuacao + " pontos";
    document.querySelector("#resultado h1").focus();
    try {
      await enviar("/usuarios/cadastrarPonto", {
        idServer: sessionStorage.ID_USUARIO,
        pontuacaoServer: pontuacao,
      });
    } catch {
      document.querySelector(".aviso").textContent =
        "Não foi possível salvar a pontuação.";
    }
  }
  mostrar();
}
