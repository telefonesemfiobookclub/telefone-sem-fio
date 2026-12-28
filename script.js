// MODO CLARO / ESCURO
const botaoTema = document.getElementById("botao-tema");
const iconeTema = document.getElementById("icone-tema");
const textoTema = document.getElementById("texto-tema");

function aplicarTema(tema) {
  const escuro = tema === "escuro";
  document.body.classList.toggle("modo-escuro", escuro);
  if (iconeTema) iconeTema.textContent = escuro ? "☀️" : "🌙";
  if (textoTema) textoTema.textContent = escuro ? "Modo claro" : "Modo escuro";
  localStorage.setItem("tema", escuro ? "escuro" : "claro");
}

aplicarTema(localStorage.getItem("tema") || "claro");

if (botaoTema) {
  botaoTema.addEventListener("click", () => {
    const proximo = document.body.classList.contains("modo-escuro") ? "claro" : "escuro";
    aplicarTema(proximo);
  });
}

// MENU MOBILE
const botaoMenu = document.getElementById("botao-menu");
const menu = document.getElementById("menu");

if (botaoMenu && menu) {
  botaoMenu.addEventListener("click", () => {
    const aberto = menu.classList.toggle("menu-aberto");
    botaoMenu.setAttribute("aria-expanded", String(aberto));
    botaoMenu.textContent = aberto ? "✕" : "☰";
  });

  menu.querySelectorAll("a").forEach((link) => {
    link.addEventListener("click", () => {
      menu.classList.remove("menu-aberto");
      botaoMenu.setAttribute("aria-expanded", "false");
      botaoMenu.textContent = "☰";
    });
  });
}

// CARROSSEL DINÂMICO
const carrossel = document.getElementById("carrossel-encontros");
if (carrossel) {
  const slides = Array.from(carrossel.querySelectorAll(".slide"));
  const indicadoresContainer = document.getElementById("carrossel-indicadores");
  const botaoAnterior = document.getElementById("carrossel-anterior");
  const botaoProximo = document.getElementById("carrossel-proximo");

  let slideAtual = 0;
  let intervalo;

  if (indicadoresContainer && slides.length) {
    indicadoresContainer.innerHTML = "";
    slides.forEach((_, idx) => {
      const dot = document.createElement("button");
      dot.type = "button";
      dot.className = "indicador" + (idx === 0 ? " ativo" : "");
      dot.setAttribute("aria-label", `Ir para foto ${idx + 1}`);
      dot.addEventListener("click", () => {
        mostrarSlide(idx);
        reiniciarIntervalo();
      });
      indicadoresContainer.appendChild(dot);
    });
  }

  const indicadores = indicadoresContainer
    ? Array.from(indicadoresContainer.querySelectorAll(".indicador"))
    : [];

  function mostrarSlide(numero) {
    if (!slides.length) return;
    slideAtual = (numero + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle("ativo", i === slideAtual));
    indicadores.forEach((d, i) => d.classList.toggle("ativo", i === slideAtual));
  }

  function iniciarIntervalo() {
    clearInterval(intervalo);
    intervalo = setInterval(() => mostrarSlide(slideAtual + 1), 5000);
  }
  function reiniciarIntervalo() {
    iniciarIntervalo();
  }

  if (botaoProximo) botaoProximo.addEventListener("click", () => { mostrarSlide(slideAtual + 1); reiniciarIntervalo(); });
  if (botaoAnterior) botaoAnterior.addEventListener("click", () => { mostrarSlide(slideAtual - 1); reiniciarIntervalo(); });

  carrossel.addEventListener("mouseenter", () => clearInterval(intervalo));
  carrossel.addEventListener("mouseleave", iniciarIntervalo);
  mostrarSlide(0);
  iniciarIntervalo();

  // TELA CHEIA
  const visualizadorFoto = document.getElementById("visualizador-foto");
  const fotoAmpliada = document.getElementById("foto-ampliada");
  const fecharVisualizador = document.getElementById("fechar-visualizador");

  carrossel.querySelectorAll(".slide img").forEach((foto) => {
    foto.addEventListener("click", () => {
      if (!visualizadorFoto || !fotoAmpliada) return;
      fotoAmpliada.src = foto.currentSrc || foto.src;
      fotoAmpliada.alt = foto.alt;
      visualizadorFoto.classList.add("aberto");
      document.body.style.overflow = "hidden";
    });
  });

  function fecharFoto() {
    if (!visualizadorFoto) return;
    visualizadorFoto.classList.remove("aberto");
    document.body.style.overflow = "";
  }

  if (fecharVisualizador) fecharVisualizador.addEventListener("click", fecharFoto);
  if (visualizadorFoto) {
    visualizadorFoto.addEventListener("click", (e) => {
      if (e.target === visualizadorFoto) fecharFoto();
    });
  }
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape") fecharFoto();
  });
}