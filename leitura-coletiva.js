(function () {
  const SENHA_CLUBE = "fio2027";
  const STORAGE_AUTH = "tsf_membro_auth_2027";
  const STORAGE_USER = "tsf_usuario_id_2027";
  const STORAGE_PROG = "tsf_progresso_trono_de_vidro";
  const STORAGE_POSTS = "tsf_posts_trono_de_vidro";
  const EMOJIS = ["❤️", "🔥", "😭", "😮", "👏", "🤔", "😂", "📚", "✨", "🗡️"];
  const TOTAL_PADRAO = 432;

  const gate = document.getElementById("gate-membros");
  const area = document.getElementById("area-coletiva");
  const formSenha = document.getElementById("form-senha");
  const inputSenha = document.getElementById("input-senha");
  const erroSenha = document.getElementById("erro-senha");
  const btnSair = document.getElementById("btn-sair");

  const bannerConclusao = document.getElementById("banner-conclusao");
  const btnFogosNovamente = document.getElementById("btn-fogos-novamente");

  const inputProgresso = document.getElementById("input-progresso");
  const inputPagina = document.getElementById("input-pagina");
  const inputTotalPaginas = document.getElementById("input-total-paginas");
  const valorProgresso = document.getElementById("valor-progresso");
  const resumoPagina = document.getElementById("resumo-pagina");
  const btnSalvarProgresso = document.getElementById("btn-salvar-progresso");

  const formPost = document.getElementById("form-post");
  const feed = document.getElementById("feed-posts");

  if (!gate || !area) return;

  function obterUsuarioId() {
    let id = localStorage.getItem(STORAGE_USER);
    if (!id) {
      id = "membro_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8);
      localStorage.setItem(STORAGE_USER, id);
    }
    return id;
  }

  const usuarioId = obterUsuarioId();

  function lerProgresso() {
    try {
      const salvo = JSON.parse(localStorage.getItem(STORAGE_PROG));
      if (salvo && typeof salvo === "object") {
        const total = Math.max(1, Number(salvo.total) || TOTAL_PADRAO);
        const pct = Math.min(100, Math.max(0, Number(salvo.pct) || 0));
        const pagina = Math.min(total, Math.max(0, Number(salvo.pagina) || Math.round((pct / 100) * total)));
        return { pct, pagina, total };
      }
    } catch {}
    const legado = Math.min(100, Math.max(0, Number(localStorage.getItem(STORAGE_PROG) || 0)));
    return { pct: legado, pagina: Math.round((legado / 100) * TOTAL_PADRAO), total: TOTAL_PADRAO };
  }

  function salvarProgresso(prog) {
    localStorage.setItem(STORAGE_PROG, JSON.stringify(prog));
  }

  function atualizarUIProgresso(prog) {
    inputProgresso.value = prog.pct;
    inputTotalPaginas.value = prog.total;
    inputPagina.max = prog.total;
    inputPagina.value = prog.pagina;
    valorProgresso.textContent = prog.pct + "%";
    resumoPagina.textContent = `Página ${prog.pagina} de ${prog.total}`;
    bannerConclusao.style.display = prog.pct >= 100 ? "block" : "none";
  }

  function formatarBadgeProgresso(prog) {
    if (!prog) return "0% · pág. 0";
    const pct = Number(prog.pct) || 0;
    const pagina = Number(prog.pagina) || 0;
    const total = Number(prog.total) || TOTAL_PADRAO;
    const sufixo = pct >= 100 ? " · Concluído 🎉" : "";
    return `${pct}% · pág. ${pagina}/${total}${sufixo}`;
  }

  function lerPosts() {
    try {
      const lista = JSON.parse(localStorage.getItem(STORAGE_POSTS)) || [];
      return lista.map((p) => ({
        ...p,
        reacoesUsuarios: p.reacoesUsuarios && typeof p.reacoesUsuarios === "object" ? p.reacoesUsuarios : {},
        comentarios: (p.comentarios || []).map((c, idx) => ({
          id: c.id || `${p.id}_c_${idx}`,
          autor: c.autor,
          texto: c.texto,
          editado: Boolean(c.editado),
          progresso: c.progresso || { pct: 0, pagina: 0, total: TOTAL_PADRAO }
        }))
      }));
    } catch {
      return [];
    }
  }

  function salvarPosts(posts) {
    localStorage.setItem(STORAGE_POSTS, JSON.stringify(posts));
  }

  function escapar(s) {
    return String(s).replace(/[&<>"']/g, (m) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[m]));
  }

  function dispararFogos() {
    const canvas = document.createElement("canvas");
    canvas.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:10000;";
    document.body.appendChild(canvas);
    const ctx = canvas.getContext("2d");

    function redimensionar() {
      canvas.width = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    redimensionar();
    window.addEventListener("resize", redimensionar);

    const cores = ["#d97a96", "#7fd1b4", "#a792e8", "#ffd166", "#ffffff"];
    const particulas = [];

    function criarExplosao(x, y) {
      for (let i = 0; i < 42; i++) {
        const ang = (Math.PI * 2 * i) / 42 + Math.random() * 0.2;
        const vel = 2 + Math.random() * 5.5;
        particulas.push({
          x, y,
          vx: Math.cos(ang) * vel,
          vy: Math.sin(ang) * vel,
          alpha: 1,
          decay: 0.014 + Math.random() * 0.012,
          cor: cores[Math.floor(Math.random() * cores.length)],
          raio: 2.2 + Math.random() * 2.5
        });
      }
    }

    criarExplosao(canvas.width * 0.25, canvas.height * 0.35);
    criarExplosao(canvas.width * 0.75, canvas.height * 0.32);
    const t2 = setTimeout(() => criarExplosao(canvas.width * 0.5, canvas.height * 0.26), 380);
    const t3 = setTimeout(() => criarExplosao(canvas.width * 0.35, canvas.height * 0.45), 760);
    const t4 = setTimeout(() => criarExplosao(canvas.width * 0.68, canvas.height * 0.42), 1050);

    let frameId;
    const inicio = performance.now();

    function animar(agora) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = particulas.length - 1; i >= 0; i--) {
        const p = particulas[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vy += 0.08;
        p.alpha -= p.decay;
        if (p.alpha <= 0) {
          particulas.splice(i, 1);
          continue;
        }
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.cor;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.raio, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;

      if (agora - inicio < 2800 || particulas.length > 0) {
        frameId = requestAnimationFrame(animar);
      } else {
        clearTimeout(t2); clearTimeout(t3); clearTimeout(t4);
        window.removeEventListener("resize", redimensionar);
        canvas.remove();
      }
    }
    frameId = requestAnimationFrame(animar);
  }

  function liberarArea() {
    gate.style.display = "none";
    area.style.display = "block";
    atualizarUIProgresso(lerProgresso());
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
    const total = Math.max(1, Number(inputTotalPaginas.value) || TOTAL_PADRAO);
    const pct = Number(inputProgresso.value);
    const pagina = Math.round((pct / 100) * total);
    valorProgresso.textContent = pct + "%";
    inputPagina.value = pagina;
    resumoPagina.textContent = `Página ${pagina} de ${total}`;
  });

  inputPagina.addEventListener("input", () => {
    const total = Math.max(1, Number(inputTotalPaginas.value) || TOTAL_PADRAO);
    const pagina = Math.min(total, Math.max(0, Number(inputPagina.value) || 0));
    const pct = Math.round((pagina / total) * 100);
    inputProgresso.value = pct;
    valorProgresso.textContent = pct + "%";
    resumoPagina.textContent = `Página ${pagina} de ${total}`;
  });

  btnSalvarProgresso.addEventListener("click", () => {
    const anterior = lerProgresso();
    const total = Math.max(1, Number(inputTotalPaginas.value) || TOTAL_PADRAO);
    const pct = Math.min(100, Math.max(0, Number(inputProgresso.value) || 0));
    const pagina = Math.min(total, Math.max(0, Number(inputPagina.value) || Math.round((pct / 100) * total)));
    const novo = { pct, pagina, total };
    salvarProgresso(novo);
    atualizarUIProgresso(novo);

    if (pct >= 100 && anterior.pct < 100) {
      dispararFogos();
      alert("Parabéns! Você concluiu 100% de Trono de Vidro!");
    } else {
      alert(`Progresso atualizado para ${pct}% (pág. ${pagina}/${total})!`);
    }
  });

  btnFogosNovamente.addEventListener("click", dispararFogos);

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
      editado: false,
      progresso: lerProgresso(),
      reacoesUsuarios: {},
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
      feed.innerHTML = '<div class="cartao"><p>Nenhuma publicação ainda.</p></div>';
      return;
    }

    posts.forEach((post) => {
      const card = document.createElement("article");
      card.className = "cartao";

      const reacoesHtml = EMOJIS.map((emoji) => {
        const usuarios = Array.isArray(post.reacoesUsuarios[emoji]) ? post.reacoesUsuarios[emoji] : [];
        const qtd = usuarios.length;
        const ativo = usuarios.includes(usuarioId);
        return `<button type="button" class="btn-emoji" data-id="${post.id}" data-emoji="${emoji}" aria-pressed="${ativo}" title="${ativo ? "Desfazer reação" : "Reagir"}" style="padding:4px 9px; border-radius:999px; border:1px solid ${ativo ? "var(--rosa)" : "var(--borda)"}; background:${ativo ? "var(--rosa-claro)" : "var(--creme)"}; color:var(--texto); cursor:pointer; font-weight:${ativo ? "700" : "400"};">${emoji} ${qtd || ""}</button>`;
      }).join(" ");

      const comentariosHtml = (post.comentarios || []).map((c) => `
        <div style="padding:10px 12px; border-radius:12px; background:var(--lilas); margin-top:8px;">
          <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
            <div>
              <strong>${escapar(c.autor)}</strong>
              <small style="display:block; color:var(--roxo-claro); font-weight:600;">${escapar(formatarBadgeProgresso(c.progresso))}</small>
            </div>
            <button type="button" class="btn-editar-comentario" data-post-id="${post.id}" data-comentario-id="${c.id}" style="background:none; border:1px solid var(--borda); border-radius:8px; padding:2px 8px; font-size:0.78rem; color:var(--roxo); cursor:pointer;">Editar</button>
          </div>
          <p style="margin-top:6px;">${escapar(c.texto)} ${c.editado ? '<small style="color:var(--texto-claro);">(editado)</small>' : ""}</p>
        </div>
      `).join("");

      card.innerHTML = `
        <div style="display:flex; justify-content:space-between; align-items:flex-start; gap:8px;">
          <div>
            <strong>${escapar(post.autor)}</strong>
            <small style="display:block; color:var(--roxo-claro); font-weight:600;">${escapar(formatarBadgeProgresso(post.progresso))}</small>
          </div>
          <button type="button" class="btn-editar-post" data-id="${post.id}" style="background:none; border:1px solid var(--borda); border-radius:8px; padding:3px 9px; font-size:0.8rem; color:var(--roxo); cursor:pointer;">Editar</button>
        </div>
        <p style="margin:10px 0 14px;">${escapar(post.texto)} ${post.editado ? '<small style="color:var(--texto-claro);">(editado)</small>' : ""}</p>
        <div style="display:flex; flex-wrap:wrap; gap:6px; margin-bottom:12px;">${reacoesHtml}</div>
        <div>${comentariosHtml}</div>
        <form class="form-comentario" data-id="${post.id}" style="display:flex; gap:8px; margin-top:12px; flex-wrap:wrap;">
          <input type="text" name="autor" placeholder="Seu nome" required style="width:140px; padding:8px; border-radius:8px; border:1px solid var(--borda); background:var(--creme); color:var(--texto);">
          <input type="text" name="texto" placeholder="Comentar..." required style="flex:1; min-width:160px; padding:8px; border-radius:8px; border:1px solid var(--borda); background:var(--creme); color:var(--texto);">
          <button type="submit" class="botao botao-secundario" style="min-height:38px; padding:0 14px;">Comentar</button>
        </form>
      `;
      feed.appendChild(card);
    });

    // Desfazer / alternar reação
    feed.querySelectorAll(".btn-emoji").forEach((btn) => {
      btn.addEventListener("click", () => {
        const posts = lerPosts();
        const alvo = posts.find((p) => p.id === Number(btn.dataset.id));
        if (!alvo) return;
        const emoji = btn.dataset.emoji;
        const lista = Array.isArray(alvo.reacoesUsuarios[emoji]) ? alvo.reacoesUsuarios[emoji] : [];
        const idx = lista.indexOf(usuarioId);
        if (idx >= 0) {
          lista.splice(idx, 1);
        } else {
          lista.push(usuarioId);
        }
        alvo.reacoesUsuarios[emoji] = lista;
        salvarPosts(posts);
        renderizarFeed();
      });
    });

    // Editar publicação
    feed.querySelectorAll(".btn-editar-post").forEach((btn) => {
      btn.addEventListener("click", () => {
        const posts = lerPosts();
        const alvo = posts.find((p) => p.id === Number(btn.dataset.id));
        if (!alvo) return;
        const novoTexto = prompt("Editar publicação:", alvo.texto);
        if (novoTexto === null) return;
        const limpo = novoTexto.trim();
        if (!limpo) return;
        alvo.texto = limpo;
        alvo.editado = true;
        salvarPosts(posts);
        renderizarFeed();
      });
    });

    // Editar comentário
    feed.querySelectorAll(".btn-editar-comentario").forEach((btn) => {
      btn.addEventListener("click", () => {
        const posts = lerPosts();
        const alvoPost = posts.find((p) => p.id === Number(btn.dataset.postId));
        if (!alvoPost) return;
        const alvoCom = (alvoPost.comentarios || []).find((c) => String(c.id) === String(btn.dataset.comentarioId));
        if (!alvoCom) return;
        const novoTexto = prompt("Editar comentário:", alvoCom.texto);
        if (novoTexto === null) return;
        const limpo = novoTexto.trim();
        if (!limpo) return;
        alvoCom.texto = limpo;
        alvoCom.editado = true;
        salvarPosts(posts);
        renderizarFeed();
      });
    });

    // Novo comentário com progresso estilo Skoob
    feed.querySelectorAll(".form-comentario").forEach((form) => {
      form.addEventListener("submit", (e) => {
        e.preventDefault();
        const posts = lerPosts();
        const alvo = posts.find((p) => p.id === Number(form.dataset.id));
        if (!alvo) return;
        alvo.comentarios.push({
          id: Date.now() + "_" + Math.random().toString(36).slice(2, 6),
          autor: form.autor.value.trim(),
          texto: form.texto.value.trim(),
          editado: false,
          progresso: lerProgresso()
        });
        salvarPosts(posts);
        renderizarFeed();
      });
    });
  }
})();