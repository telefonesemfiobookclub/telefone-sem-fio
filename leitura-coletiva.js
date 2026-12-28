(function () {
  const SENHA_CLUBE = "fio2027"; // Altere para a senha do clube
  const STORAGE_AUTH = "tsf_membro_auth_2027";
  const STORAGE_PROG = "tsf_progresso_trono_de_vidro";
  const STORAGE_POSTS = "tsf_posts_trono_de_vidro";

  const EMOJIS = ["❤️", "🔥", "😭", "😮", "👏", "🤔", "😂", "📚", "✨", "🗡️"];

  const gate = document.getElementById("gate-membros");
  const area = document.getElementById("area-coletiva");
  const formSenha = document.getElementById("form-senha");
  const inputSenha = document.getElementById("input-senha");
  const erroSenha = document.getElementById("erro-senha");
  const btnSair = document.getElementById("btn-sair");

  const inputProgresso = document.getElementById("input-progresso");
  const valorProgresso = document.getElementById("valor-progresso");
  const btnSalvarProgresso = document.getElementById("btn-salvar-progresso");

  const formPost = document.getElementById("form-post");
  const feed = document.getElementById("feed-posts");

  if (!gate || !area) return;

  function lerPosts() {
    try { return JSON.parse(localStorage.getItem(STORAGE_POSTS)) || []; }
    catch { return []; }
  }
  function salvarPosts(posts) {
    localStorage.setItem(STORAGE_POSTS, JSON.stringify(posts));
  }

  function liberarArea() {
    gate.style.display = "none";
    area.style.display = "block";
    const prog = Number(localStorage.getItem(STORAGE_PROG) || 0);
    inputProgresso.value = prog;
    valorProgresso.textContent = prog + "%";
    renderizarFeed();
  }

  if (sessionStorage.getItem(STORAGE_AUTH) === "ok") liberarArea();

  formSenha.addEventListener("submit", (e) => {
    e.preventDefault();
    if (inputSenha.value.trim() === SENHA_CLUBE) {
      sessionStorage.setItem(STORAGE_AUTH, "ok");
      erroSenha.style.display = "none";
      liberarArea();
    } else {
      erroSenha.style.display = "block";
    }
  });

  btnSair.addEventListener("click", () => {
    sessionStorage.removeItem(STORAGE_AUTH);
    area.style.display = "none";
    gate.style.display = "block";
    inputSenha.value = "";
  });

  inputProgresso.addEventListener("input", () => {
    valorProgresso.textContent = inputProgresso.value + "%";
  });

  btnSalvarProgresso.addEventListener("click", () => {
    localStorage.setItem(STORAGE_PROG, inputProgresso.value);
    alert("Progresso atualizado para " + inputProgresso.value + "%!");
  });

  formPost.addEventListener("submit", (e) => {
    e.preventDefault();
    const autor = document.getElementById("autor-post").value.trim();
    const texto = document.getElementById("texto-post").value.trim();
    if (!autor || !texto) return;

    const posts = lerPosts();
    posts.unshift({
      id: Date.now(),
      autor,
      texto,
      reacoes: {},
      comentarios: []
    });
    salvarPosts(posts);
    formPost.reset();
    renderizarFeed();
  });

  function renderizarFeed() {
    const posts = lerPosts();
    feed.innerHTML = "";

    if (!posts.length) {
      feed.innerHTML = '<div class="cartao"><p>Nenhuma publicação ainda. Seja a primeira a comentar sobre Trono de Vidro!</p></div>';
      return;
    }

    posts.forEach((post) => {
      const card = document.createElement("article");
      card.className = "cartao";

      const reacoesHtml = EMOJIS.map((emoji) => {
        const qtd = (post.reacoes && post.reacoes[emoji]) || 0;
        return `<button type="button" class="btn-emoji" data-id="${post.id}" data-emoji="${emoji}" style="padding:4px 8px; border-radius:999px; border:1px solid #ddd; background:#fff; cursor:pointer; font-size:0.9rem;">${emoji} ${qtd || ""}</button>`;
      }).join(" ");

      const comentariosHtml = (post.comentarios || [])
        .map((c) => `<div style="padding:8px 12px; border-radius:10px; background:rgba(0,0,0,0.04); margin-top:8px;"><strong>${escapar(c.autor)}:</strong> ${escapar(c.texto)}</div>`)
        .join("");

      card.innerHTML = `
        <strong>${escapar(post.autor)}</strong>
        <p style="margin:10px 0 14px;">${escapar(post.texto)}</p>
        <div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:14px;">${reacoesHtml}</div>
        <div class="lista-comentarios">${comentariosHtml}</div>
        <form class="form-comentario" data-id="${post.id}" style="display:flex; gap:8px; margin-top:12px; flex-wrap:wrap;">
          <input type="text" name="autor" placeholder="Seu nome" required style="width:140px; padding:8px; border-radius:8px; border:1px solid #ccc;">
          <input type="text" name="texto" placeholder="Comentar..." required style="flex:1; min-width:160px; padding:8px; border-radius:8px; border:1px solid #ccc;">
          <button type="submit" class="botao botao-secundario" style="min-height:38px; padding:0 14px;">Comentar</button>
        </form>
      `;
      feed.appendChild(card);
    });

    feed.querySelectorAll(".btn-emoji").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = Number(btn.dataset.id);
        const emoji = btn.dataset.emoji;
        const posts = lerPosts();
        const alvo = posts.find((p) => p.id === id);
        if (!alvo) return;
        alvo.reacoes[emoji] = (alvo.reacoes[emoji] || 0) + 1;
        salvarPosts(posts);
        renderizarFeed();
      });
    });

    feed.querySelectorAll(".form-comentario").forEach((form) => {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const id = Number(form.dataset.id);
        const autor = form.autor.value.trim();
        const texto = form.texto.value.trim();
        if (!autor || !texto) return;

        const posts = lerPosts();
        const alvo = posts.find((p) => p.id === id);
        if (!alvo) return;
        alvo.comentarios.push({ autor, texto });
        salvarPosts(posts);
        renderizarFeed();
      });
    });
  }

  function escapar(str) {
    return str.replace(/[&<>"']/g, (m) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[m]));
  }
})();