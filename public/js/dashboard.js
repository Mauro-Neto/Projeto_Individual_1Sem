if (conectado()) {
  document.querySelector(".dashboard").hidden = false;
  for (const id of [
    "TotalInvocador",
    "TotalTime",
    "MediaQuiz",
    "TimeFavorito",
    "ListarTimes",
    "ListarInvocadores",
    "TitulosRegiao",
    "TitulosTime",
    "TimesFavoritos",
    "Pontuacoes",
  ])
    carregar(id);
}
async function carregar(id) {
  const alvo = document.getElementById(id),
    status = alvo.querySelector("p") || alvo;
  try {
    const r = await fetch("/medidas/" + id, { cache: "no-store" });
    if (!r.ok) throw new Error();
    const dados = r.status === 204 ? [] : await r.json();
    if (alvo.tagName === "DD") {
      alvo.textContent = dados[0]?.[id === "TimeFavorito" ? "nome" : id] ?? "—";
      return;
    }
    if (!dados.length) {
      status.textContent = "Sem dados disponíveis.";
      alvo.querySelector(".grafico")?.setAttribute("hidden", "");
      return;
    }
    status.textContent = "";
    const corpo = alvo.querySelector("tbody");
    if (corpo) {
      dados.forEach((d, i) => {
        const linha = corpo.insertRow();
        const celulas =
          id === "ListarTimes"
            ? [d.nome, d.regiao, d.titulosNacionais, d.titulosInternacionais]
            : [i + 1, d.nick, d.pontuacao];
        for (const valor of celulas) linha.insertCell().textContent = valor;
      });
    } else grafico(alvo, dados);
  } catch {
    status.textContent = "Indisponível";
    alvo.querySelector(".grafico")?.setAttribute("hidden", "");
  }
}
function grafico(alvo, dados) {
  const id = alvo.id,
    pizza = id === "TimesFavoritos",
    titulos = id.startsWith("Titulos");
  const labels = dados.map((d) => d.regiao ?? d.nome ?? d.faixa);
  const cores = ["#19d8ce", "#eec161", "#417fb8", "#9065bc", "#b1a5ff"];
  const serie = (label, chave, backgroundColor) => ({
    label,
    data: dados.map((d) => Number(d[chave])),
    backgroundColor,
    borderWidth: 0,
  });
  const datasets = titulos
    ? [
        serie("Títulos Nacionais", "nacionais", cores[0]),
        serie("Títulos Internacionais", "internacionais", cores[1]),
      ]
    : [
        serie(
          pizza ? "Quantidade de Fãs" : "Quantidade de Invocadores",
          "total",
          pizza ? cores : cores[0],
        ),
      ];
  const canvas = alvo.querySelector("canvas");
  const descricao = labels
    .map(
      (l, i) =>
        l + ": " + datasets.map((s) => s.label + " " + s.data[i]).join(", "),
    )
    .join(". ");
  canvas.setAttribute(
    "aria-label",
    alvo.querySelector("h2").textContent + ". " + descricao,
  );
  if (!window.Chart) {
    canvas.parentElement.hidden = true;
    alvo.querySelector("p").textContent = descricao;
    return;
  }
  const valores = {
    id: "valores",
    afterDatasetsDraw(chart) {
      const ctx = chart.ctx;
      ctx.save();
      ctx.font = "bold 12px Segoe UI, Arial";
      ctx.textAlign = "center";
      ctx.fillStyle = "#fff8ec";
      const total = datasets[0].data.reduce((a, b) => a + b, 0);
      datasets.forEach((serie, i) => {
        if (!chart.isDatasetVisible(i)) return;
        chart.getDatasetMeta(i).data.forEach((p, j) => {
          const n = serie.data[j];
          if (pizza) {
            if (!total || n / total < 0.12 || !chart.getDataVisibility(j))
              return;
            const ang = (p.startAngle + p.endAngle) / 2;
            ctx.fillStyle = i === 0 && j < 2 ? "#03111d" : "white";
            ctx.fillText(
              Math.round((n * 100) / total) + "%",
              p.x + Math.cos(ang) * p.outerRadius * 0.65,
              p.y + Math.sin(ang) * p.outerRadius * 0.65 + 4,
            );
          } else if (p.width >= ctx.measureText(String(n)).width)
            ctx.fillText(n, p.x, p.y - 5);
        });
      });
      ctx.restore();
    },
  };
  new Chart(canvas, {
    plugins: [valores],
    type: pizza ? "pie" : "bar",
    data: { labels, datasets },
    options: {
      layout: { padding: { top: 12 } },
      responsive: true,
      maintainAspectRatio: false,
      color: "#fff8ec",
      animation: matchMedia("(prefers-reduced-motion: reduce)").matches
        ? false
        : { duration: 400 },
      plugins: {
        legend: {
          display: pizza || titulos,
          position: pizza ? "right" : "bottom",
          labels: { boxWidth: 13, color: "#fff8ec" },
        },
      },
      scales: pizza
        ? {}
        : {
            x: { ticks: { color: "#fff8ec" }, grid: { display: false } },
            y: {
              grace: "15%",
              beginAtZero: true,
              ticks: { precision: 0, color: "#fff8ec" },
              grid: { color: "#345062" },
            },
          },
    },
  });
}
