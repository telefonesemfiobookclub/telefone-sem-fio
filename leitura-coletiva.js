(function () {
  const SENHA_CLUBE = "fio2027";
  const LIVRO_ATUAL = "trono-de-vidro";
  const TOTAL_PADRAO = 432;
  const EMOJIS = ["❤️", "🔥", "😭", "😮", "👏", "🤔", "😂", "📚", "✨", "🗡️"];

  const SUPABASE_URL = "https://xvmrixjykubephyyjeco.supabase.co";
  const SUPABASE_ANON_KEY = "sb_publishable_USzimKD0i6zLWA8a8xb3lA_D7hwJ1Iy";

  const STORAGE_AUTH = "tsf_membro_auth_2027";
  const STORAGE_USER = "tsf_usuario_id_2027";
  const STORAGE_PROG_LOCAL = "tsf_progresso_trono_de_vidro";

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

  if (!gate || !area || !window.supabase) return;

  const db = window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY);

  function obterUsuarioId() {
    let id = localStorage.getItem(STORAGE_USER);
    if (!id) {
      id = "membro_" + Date.now() + "_" + Math.random().toString(36).slice(2, 8);
      localStorage.setItem(STORAGE_USER, id);
    }
    return id;
  }
  const usuarioId = obterUsuarioId();

  function escapar(s) {
    return String(s).replace(/[&<>"']/g, (m) => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
    }[m]));
  }

  function lerProgressoLocal() {
    try {
      const salvo = JSON.parse(localStorage.getItem(STORAGE_PROG_LOCAL));
      if (salvo) return {
        pct: Math.min(100, Math.max(0, Number(salvo.pct) || 0)),
        pagina: Math.max(0, Number(salvo.pagina) || 0),
        total: Math.max(1, Number(salvo.total) || TOTAL_PADRAO)
      };
    } catch {}
    return { pct: 0, pagina: 0, total: TOTAL_PADRAO };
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
    const pct = Number(prog?.pct) || 0;
    const pagina = Number(prog?.pagina) || 0;
    const total = Number(prog?.total) || TOTAL_PADRAO;
    return `${pct}% · pág. ${pagina}/${total}${pct >= 100 ? " · Concluído 🎉" : ""}`;
  }

  function dispararFogos() {
    const canvas = document.createElement("canvas");
    canvas.style.cssText = "position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none;z-index:10000;";
    document.body.appendChild(canvas);
    const ctx = canvas.getContext("2d");
    const resize = () => { canvas.width = window.innerWidth; canvas.height = window.innerHeight; };
    resize();
    window.addEventListener("resize", resize);

    const cores = ["#d97a96", "#7fd1b4", "#a792e8", "#ffd166", "#ffffff"];
    const particulas = [];
    const explodir = (x, y) => {
      for (let i = 0; i < 42; i++) {
        const ang = (Math.PI * 2 * i) / 42 + Math.random() * 0.2;
        const vel = 2 + Math.random() * 5.5;
        particulas.push({
          x, y, vx: Math.cos(ang) * vel, vy: Math.sin(ang) * vel,
          alpha: 1, decay: 0.014 + Math.random() * 0.012,
          cor: cores[Math.floor(Math.random() * cores.length)], raio: 2.2 + Math.random() * 2.5
        });
      }
    };
    explodir(canvas.width * 0.25, canvas.height * 0.35);
    explodir(canvas.width * 0.75, canvas.height * 0.32);
    const t1 = setTimeout(() => explodir(canvas.width * 0.5, canvas.height * 0.26), 380);
    const t2 = setTimeout(() => explodir(canvas.width * 0.35, canvas.height * 0.45), 760);

    const inicio = performance.now();
    function animar(agora) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      for (let i = particulas.length - 1; i >= 0; i--) {
        const p = particulas[i];
        p.x += p.vx; p.y += p.vy; p.vy += 0.08; p.alpha -= p.decay;
        if (p.alpha <= 0) { particulas.splice(i, 1); continue; }
        ctx.globalAlpha = Math.max(0, p.alpha);
        ctx.fillStyle = p.cor;
        ctx.beginPath(); ctx.arc(p.x, p.y, p.raio, 0, Math.PI * 2); ctx.fill();
      }
      ctx.globalAlpha = 1;
      if (agora - inicio < 2800 || particulas.length > 0) requestAnimationFrame(animar);
      else { clearTimeout(t1); clearTimeout(t2); window.removeEventListener("resize", resize); canvas.remove(); }
    }
    requestAnimationFrame(animar);
  }

  async function carregarProgressoServidor() {
    const local = lerProgressoLocal();
    const { data } = await db
      .from("progressos_membros")
      .select("pct, pagina, total")
      .eq("usuario_id", usuarioId)
      .eq("livro", LIVRO_ATUAL)
      .maybeSingle();
    const prog = data ? { pct: data.pct, pagina: data.pagina, total: data.total } : local;
    localStorage.setItem(STORAGE_PROG_LOCAL, JSON.stringify(prog));
    atualizarUIProgresso(prog);
    return prog;
  }

  async function carregarFeed() {
    const [{ data: posts, error: errPosts }, { data: comentarios }] = await Promise.all([
      db.from("posts").select("*").eq("livro", LIVRO_ATUAL).order("created_at", { ascending: false }),
      db.from("comentarios").select("*").order("created_at", { ascending: true })
    ]);

    if (errPosts) {
      feed.innerHTML = `<div class="cartao"><p>Erro ao carregar o mural: ${escapar(errPosts.message)}</p></div>`;
      return;
    }

    const porPost = {};
    (comentarios || []).forEach((c) => {
      porPost[c.post_id] = porPost[c.post_id] || [];
      porPost[c.post_id].push(c);
    });

    feed.innerHTML = "";
    if (!posts || !posts.length) {
      feed.innerHTML = '<div class="cartao"><p>Nenhuma publicação ainda. Seja a primeira a surtar!</p></div>';
      return;
    }

    posts.forEach((post) => {
      const reacoes = post.reacoes && typeof post.reacoes === "object" ? post.reacoes : {};
      const card = document.createElement("article");
      card.className = "cartao";

      const reacoesHtml = EMOJIS.map((emoji) => {
        const users = Array.isArray(reacoes[emoji]) ? reacoes[emoji] : [];
        const ativo = users.includes(usuarioId);
        return `<button type="button" class="btn-emoji" data-id="${post.id}" data-emoji="${emoji}" style="padding:4px 9px;border-radius:999px;border:1px solid ${ativo ? "var(--rosa)" : "var(--borda)"};background:${ativo ? "var(--rosa-claro)" : "var(--creme)"};color:var(--texto);cursor:pointer;font-weight:${ativo ? "700" : "400"};">${emoji} ${users.length || ""}</button>`;
      }).join(" ");

      const coms = porPost[post.id] || [];
      const comentariosHtml = coms.map((c) => `
        <div style="padding:10px 12px;border-radius:12px;background:var(--lilas);margin-top:8px;">
          <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
            <div>
              <strong>${escapar(c.autor)}</strong>
              <small style="display:block;color:var(--roxo-claro);font-weight:600;">${escapar(formatarBadgeProgresso(c.progresso))}</small>
            </div>
            <button type="button" class="btn-editar-com" data-id="${c.id}" data-texto="${escapar(c.texto)}" style="background:none;border:1px solid var(--borda);border-radius:8px;padding:2px 8px;font-size:0.78rem;color:var(--roxo);cursor:pointer;">Editar</button>
          </div>
          <p style="margin-top:6px;">${escapar(c.texto)} ${c.editado ? '<small style="color:var(--texto-claro);">(editado)</small>' : ""}</p>
        </div>
      `).join("");

      card.innerHTML = `
        <div style="display:flex;justify-content:space-between;align-items:flex-start;gap:8px;">
          <div>
            <strong>${escapar(post.autor)}</strong>
            <small style="display:block;color:var(--roxo-claro);font-weight:600;">${escapar(formatarBadgeProgresso(post.progresso))}</small>
          </div>
          <button type="button" class="btn-editar-post" data-id="${post.id}" data-texto="${escapar(post.texto)}" style="background:none;border:1px solid var(--borda);border-radius:8px;padding:3px 9px;font-size:0.8rem;color:var(--roxo);cursor:pointer;">Editar</button>
        </div>
        <p style="margin:10px 0 14px;">${escapar(post.texto)} ${post.editado ? '<small style="color:var(--texto-claro);">(editado)</small>' : ""}</p>
        <div style="display:flex;flex-wrap:wrap;gap:6px;margin-bottom:12px;">${reacoesHtml}</div>
        <div>${comentariosHtml}</div>
        <form class="form-comentario" data-id="${post.id}" style="display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;">
          <input type="text" name="autor" placeholder="Seu nome" required style="width:140px;padding:8px;border-radius:8px;border:1px solid var(--borda);background:var(--creme);color:var(--texto);">
          <input type="text" name="texto" placeholder="Comentar..." required style="flex:1;min-width:160px;padding:8px;border-radius:8px;border:1px solid var(--borda);background:var(--creme);color:var(--texto);">
          <button type="submit" class="botao botao-secundario" style="min-height:38px;padding:0 14px;">Comentar</button>
        </form>
      `;
      feed.appendChild(card);
    });

    feed.querySelectorAll(".btn-emoji").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const postId = btn.dataset.id;
        const emoji = btn.dataset.emoji;
        const { data: atual } = await db.from("posts").select("reacoes").eq("id", postId).single();
        const reacoes = atual?.reacoes && typeof atual.reacoes === "object" ? { ...atual.reacoes } : {};
        const lista = Array.isArray(reacoes[emoji]) ? [...reacoes[emoji]] : [];
        const idx = lista.indexOf(usuarioId);
        if (idx >= 0) lista.splice(idx, 1);
        else lista.push(usuarioId);
        reacoes[emoji] = lista;
        await db.from("posts").update({ reacoes }).eq("id", postId);
        carregarFeed();
      });
    });

    feed.querySelectorAll(".btn-editar-post").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const novo = prompt("Editar publicação:", btn.dataset.texto);
        if (!novo || !novo.trim()) return;
        await db.from("posts").update({ texto: novo.trim(), editado: true }).eq("id", btn.dataset.id);
        carregarFeed();
      });
    });

    feed.querySelectorAll(".btn-editar-com").forEach((btn) => {
      btn.addEventListener("click", async () => {
        const novo = prompt("Editar comentário:", btn.dataset.texto);
        if (!novo || !novo.trim()) return;
        await db.from("comentarios").update({ texto: novo.trim(), editado: true }).eq("id", btn.dataset.id);
        carregarFeed();
      });
    });

    feed.querySelectorAll(".form-comentario").forEach((form) => {
      form.addEventListener("submit", async (e) => {
        e.preventDefault();
        const autor = form.autor.value.trim();
        const texto = form.texto.value.trim();
        if (!autor || !texto) return;
        await db.from("comentarios").insert({
          post_id: form.dataset.id,
          autor,
          texto,
          progresso: lerProgressoLocal()
        });
        form.reset();
        carregarFeed();
      });
    });
  }

  async function liberarArea() {
    gate.style.display = "none";
    area.style.display = "block";
    await carregarProgressoServidor();
    await carregarFeed();

    db.channel("tsf-realtime")
      .on("postgres_changes", { event: "*", schema: "public", table: "posts" }, carregarFeed)
      .on("postgres_changes", { event: "*", schema: "public", table: "comentarios" }, carregarFeed)
      .subscribe();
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

  btnSalvarProgresso.addEventListener("click", async () => {
    const anterior = lerProgressoLocal();
    const total = Math.max(1, Number(inputTotalPaginas.value) || TOTAL_PADRAO);
    const pct = Math.min(100, Math.max(0, Number(inputProgresso.value) || 0));
    const pagina = Math.min(total, Math.max(0, Number(inputPagina.value) || Math.round((pct / 100) * total)));
    const prog = { pct, pagina, total };

    localStorage.setItem(STORAGE_PROG_LOCAL, JSON.stringify(prog));
    atualizarUIProgresso(prog);

    await db.from("progressos_membros").upsert({
      usuario_id: usuarioId,
      livro: LIVRO_ATUAL,
      pct,
      pagina,
      total,
      updated_at: new Date().toISOString()
    });

    if (pct >= 100 && anterior.pct < 100) {
      dispararFogos();
      alert("Parabéns! Você concluiu 100% de Trono de Vidro!");
    } else {
      alert(`Progresso atualizado para ${pct}% (pág. ${pagina}/${total})!`);
    }
  });

  btnFogosNovamente.addEventListener("click", dispararFogos);

  formPost.addEventListener("submit", async (e) => {
    e.preventDefault();
    const autor = document.getElementById("autor-post").value.trim();
    const texto = document.getElementById("texto-post").value.trim();
    if (!autor || !texto) return;

    await db.from("posts").insert({
      livro: LIVRO_ATUAL,
      autor,
      texto,
      progresso: lerProgressoLocal(),
      reacoes: {}
    });
    formPost.reset();
    carregarFeed();
  });
})();