/* Kau na sua cabeça: comportamento do site */
(function () {
  "use strict";

  const C = window.KAU;
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
  const porId = (id) => C.estilos.find((e) => e.id === id);

  const reais = (v) => v.toLocaleString("pt-BR", { style: "currency", currency: "BRL", maximumFractionDigits: 0 });
  const precoTexto = (e) => {
    const p = e.preco;
    if (!p || p.min == null) return "Valor sob consulta";
    if (p.max) return `De ${reais(p.min)} a ${reais(p.max)}`;
    return p.aPartir ? `A partir de ${reais(p.min)}` : reais(p.min);
  };

  /* ---------- Aviso de orçamento ---------- */
  $$(".js-aviso-orcamento").forEach((el) => {
    if (C.avisoOrcamento) el.textContent = C.avisoOrcamento;
    else el.hidden = true;
  });

  /* ---------- Ano no rodapé ---------- */
  $("#ano").textContent = new Date().getFullYear();

  /* ---------- Menu do celular ---------- */
  const menuBotao = $(".menu-botao");
  const menu = $("#menu");
  const fecharMenu = () => {
    menu.classList.remove("aberto");
    menuBotao.setAttribute("aria-expanded", "false");
    $(".menu-botao__texto").textContent = "Menu";
  };
  menuBotao.addEventListener("click", () => {
    const abrir = !menu.classList.contains("aberto");
    menu.classList.toggle("aberto", abrir);
    menuBotao.setAttribute("aria-expanded", String(abrir));
    $(".menu-botao__texto").textContent = abrir ? "Fechar" : "Menu";
  });
  $$("a", menu).forEach((a) => a.addEventListener("click", fecharMenu));
  document.addEventListener("keydown", (e) => {
    if (e.key === "Escape" && menu.classList.contains("aberto")) { fecharMenu(); menuBotao.focus(); }
  });

  /* ---------- WhatsApp (só aparece se tiver número) ---------- */
  function linkWhatsApp(estilo) {
    const msg = estilo
      ? `Oi, Kau! Vim pelo site e quero agendar ${estilo.nome}.`
      : "Oi, Kau! Vim pelo site e quero agendar uma trança.";
    return `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(msg)}`;
  }
  function atualizarWhatsApp(estilo) {
    if (!C.whatsapp) return;
    $$(".js-whatsapp").forEach((a) => {
      a.href = linkWhatsApp(estilo);
      a.target = "_blank";
      a.rel = "noopener";
      a.hidden = false;
    });
    $$(".js-whatsapp-bloco").forEach((el) => (el.hidden = false));
  }
  atualizarWhatsApp(null);

  /* ---------- Instagram / endereço ---------- */
  if (C.instagram) {
    const url = `https://www.instagram.com/${C.instagram}/`;
    $$('a[href*="instagram.com"]').forEach((a) => (a.href = url));
  }
  if (C.endereco) {
    const el = $("#rodape-endereco");
    el.textContent = C.endereco;
    el.hidden = false;
  }

  /* ---------- Estilos e preços ---------- */
  $("#lista-estilos").innerHTML = C.estilos
    .map(
      (e) => `
      <li class="estilo">
        <img src="${e.icone}" alt="" width="96" height="96">
        <h3>${e.nome}</h3>
        <p>${e.descricao}</p>
        <p class="legenda">Duração aproximada: ${e.duracao}</p>
        <p class="preco">${precoTexto(e)}</p>
        <a class="botao botao--laranja" href="#agendamento" data-agendar="${e.id}" aria-label="Agendar ${e.nome}">Agendar este estilo</a>
      </li>`
    )
    .join("");

  /* ---------- Resultados dos clientes: carrossel ---------- */
  if (C.galeria.length) {
    const total = C.galeria.length;
    const trilho = $("#galeria-grade");
    const ant = $("#carrossel-ant");
    const prox = $("#carrossel-prox");
    const status = $("#carrossel-status");

    trilho.innerHTML = C.galeria
      .map(
        (f, i) => `<figure class="resultado" aria-roledescription="slide" aria-label="${i + 1} de ${total}">
          <button type="button" data-foto="${i}" aria-label="Ampliar foto: ${f.alt}">
            <img src="${f.src}" alt="${f.alt}" loading="${i < 4 ? "eager" : "lazy"}" width="600" height="800"></button>
          ${f.estilo ? `<figcaption>${f.estilo}</figcaption>` : ""}
        </figure>`
      )
      .join("");
    $("#carrossel").hidden = false;
    $("#galeria-vazia").querySelector("p").textContent = "Tem muito mais no Instagram.";

    const slides = $$(".resultado", trilho);
    const passo = () => (slides[1] ? slides[1].offsetLeft - slides[0].offsetLeft : trilho.clientWidth);

    function atualizar() {
      const p = passo();
      const primeiro = Math.round(trilho.scrollLeft / p);
      const visiveis = Math.max(1, Math.round(trilho.clientWidth / p));
      const ultimo = Math.min(total, primeiro + visiveis);
      status.textContent = visiveis > 1 ? `${primeiro + 1}–${ultimo} de ${total}` : `${primeiro + 1} de ${total}`;
      ant.disabled = trilho.scrollLeft <= 2;
      prox.disabled = trilho.scrollLeft + trilho.clientWidth >= trilho.scrollWidth - 2;
    }
    const rolar = (dir) => {
      const visiveis = Math.max(1, Math.floor(trilho.clientWidth / passo()));
      trilho.scrollBy({ left: dir * visiveis * passo(), behavior: "smooth" });
    };
    ant.addEventListener("click", () => rolar(-1));
    prox.addEventListener("click", () => rolar(1));
    trilho.addEventListener("keydown", (ev) => {
      if (ev.key === "ArrowRight") { ev.preventDefault(); rolar(1); }
      if (ev.key === "ArrowLeft") { ev.preventDefault(); rolar(-1); }
    });
    let t;
    trilho.addEventListener("scroll", () => { clearTimeout(t); t = setTimeout(atualizar, 60); }, { passive: true });
    window.addEventListener("resize", atualizar);
    atualizar();

    /* Passa sozinho: pausa no mouse, no foco, no toque, fora da tela e com "reduzir movimento" */
    const INTERVALO = 4500;
    const botaoPausa = $("#carrossel-pausa");
    const reduzir = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let pausadoPeloUsuario = reduzir;
    let emUso = false;
    let visivel = false;
    let timer = null;

    function avancar() {
      if (trilho.scrollLeft + trilho.clientWidth >= trilho.scrollWidth - 2) {
        trilho.scrollTo({ left: 0, behavior: "smooth" });
      } else {
        trilho.scrollBy({ left: passo(), behavior: "smooth" });
      }
    }
    function sincronizar() {
      const rodar = !pausadoPeloUsuario && !emUso && visivel && !document.hidden;
      if (rodar && !timer) timer = setInterval(avancar, INTERVALO);
      if (!rodar && timer) { clearInterval(timer); timer = null; }
      botaoPausa.setAttribute("aria-pressed", String(pausadoPeloUsuario));
      $(".carrossel__pausa-texto", botaoPausa).textContent = pausadoPeloUsuario ? "Reproduzir" : "Pausar";
      botaoPausa.classList.toggle("pausado", pausadoPeloUsuario);
    }
    botaoPausa.addEventListener("click", () => { pausadoPeloUsuario = !pausadoPeloUsuario; sincronizar(); });
    const carrossel = $("#carrossel");
    carrossel.addEventListener("mouseenter", () => { emUso = true; sincronizar(); });
    carrossel.addEventListener("mouseleave", () => { emUso = false; sincronizar(); });
    carrossel.addEventListener("focusin", (ev) => { if (ev.target !== botaoPausa) { emUso = true; sincronizar(); } });
    carrossel.addEventListener("focusout", () => { emUso = false; sincronizar(); });
    let toque;
    trilho.addEventListener("touchstart", () => {
      emUso = true; sincronizar(); clearTimeout(toque);
      toque = setTimeout(() => { emUso = false; sincronizar(); }, 8000); // volta a passar 8s depois do toque
    }, { passive: true });
    [ant, prox].forEach((b) => b.addEventListener("click", () => { pausadoPeloUsuario = true; sincronizar(); }));
    document.addEventListener("visibilitychange", sincronizar);
    if ("IntersectionObserver" in window) {
      new IntersectionObserver(([e]) => { visivel = e.isIntersecting; sincronizar(); }, { threshold: 0.4 }).observe(carrossel);
    } else {
      visivel = true;
    }
    sincronizar();

    // Foto ampliada, com anterior/próxima
    const dlg = $("#lightbox");
    let atual = 0;
    function mostrar(i) {
      atual = (i + total) % total;
      const f = C.galeria[atual];
      $("#lightbox-img").src = f.src;
      $("#lightbox-img").alt = f.alt;
      $("#lightbox-legenda").textContent = `${f.estilo ? f.estilo + " · " : ""}${atual + 1} de ${total}`;
    }
    trilho.addEventListener("click", (ev) => {
      const b = ev.target.closest("[data-foto]");
      if (!b) return;
      mostrar(Number(b.dataset.foto));
      dlg.showModal();
      $("#lightbox-fechar").focus();
      emUso = true; sincronizar(); // não passa enquanto a foto ampliada está aberta
    });
    dlg.addEventListener("close", () => { emUso = false; sincronizar(); });
    $("#lightbox-ant").addEventListener("click", () => mostrar(atual - 1));
    $("#lightbox-prox").addEventListener("click", () => mostrar(atual + 1));
    $("#lightbox-fechar").addEventListener("click", () => dlg.close());
    dlg.addEventListener("keydown", (ev) => {
      if (ev.key === "ArrowRight") mostrar(atual + 1);
      if (ev.key === "ArrowLeft") mostrar(atual - 1);
    });
    dlg.addEventListener("click", (ev) => { if (ev.target === dlg) dlg.close(); });
    dlg.addEventListener("close", () => {
      const b = $(`[data-foto="${atual}"]`, trilho);
      if (b) { b.scrollIntoView({ block: "nearest", inline: "nearest" }); b.focus({ preventScroll: true }); }
    });
  }

  /* ---------- Agendamento: etapa 1 (serviço) ---------- */
  $("#opcoes-servico").innerHTML = C.estilos
    .map(
      (e) => `
      <div class="opcao">
        <input type="radio" name="servico" id="s-${e.id}" value="${e.id}">
        <label for="s-${e.id}">
          <img src="${e.icone}" alt="" width="104" height="104">
          <span class="nome">${e.nome}</span>
          <span class="legenda">${e.duracao}</span>
        </label>
      </div>`
    )
    .join("");

  const form = $("#form-servico");
  const erro = $("#erro-servico");
  const etapaAgenda = $("#etapa-agenda");

  function marcarEtapa(n) {
    $$(".etapas li").forEach((li) => {
      const k = Number(li.dataset.etapa);
      li.classList.toggle("feita", k < n);
      if (k === n) li.setAttribute("aria-current", "step");
      else li.removeAttribute("aria-current");
    });
  }

  form.addEventListener("change", (ev) => {
    erro.hidden = true;
    atualizarWhatsApp(porId(ev.target.value));
  });

  form.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const id = new FormData(form).get("servico");
    if (!id) {
      erro.hidden = false;
      $('input[name="servico"]', form).focus();
      return;
    }
    abrirAgenda(porId(id));
  });

  $("#voltar-servico").addEventListener("click", () => {
    etapaAgenda.hidden = true;
    form.hidden = false;
    $("#cal-agenda").innerHTML = "";
    clearTimeout(esperaAgenda);
    marcarEtapa(1);
    const marcado = $('input[name="servico"]:checked', form);
    (marcado || $('input[name="servico"]', form)).focus();
  });

  // "Agendar Box Braids" nos cards de estilo já pula para a agenda
  document.addEventListener("click", (ev) => {
    const a = ev.target.closest("[data-agendar]");
    if (!a) return;
    const input = $(`#s-${a.dataset.agendar}`);
    if (input) input.checked = true;
    abrirAgenda(porId(a.dataset.agendar));
  });

  /* ---------- Etapas 2 e 3: agenda do Cal.com ---------- */
  function abrirAgenda(estilo) {
    form.hidden = true;
    etapaAgenda.hidden = false;
    $("#agendado").hidden = true;
    $("#resumo-icone").src = estilo.icone;
    $("#resumo-nome").textContent = estilo.nome;
    $("#resumo-detalhe").textContent = `Duração aproximada: ${estilo.duracao} · ${precoTexto(estilo)}`;
    atualizarWhatsApp(estilo);
    marcarEtapa(2);

    const alvo = $("#cal-agenda");
    alvo.innerHTML = "";
    if (!C.calUsuario || !estilo.calEvento) {
      $("#cal-indisponivel").hidden = false;
      return;
    }
    $("#cal-indisponivel").hidden = true;
    montarCal(alvo, estilo);
    // Se a agenda não carregar em 15s (sem internet, link errado), mostra o WhatsApp
    clearTimeout(esperaAgenda);
    esperaAgenda = setTimeout(() => falhaAgenda(alvo), 15000);
  }

  // Loader oficial do embed do Cal.com
  function carregarCal() {
    if (window.Cal) return;
    (function (C, A, L) {
      const p = function (a, ar) { a.q.push(ar); };
      const d = C.document;
      C.Cal = C.Cal || function () {
        const cal = C.Cal; const ar = arguments;
        if (!cal.loaded) {
          cal.ns = {}; cal.q = cal.q || [];
          d.head.appendChild(d.createElement("script")).src = A;
          cal.loaded = true;
        }
        if (ar[0] === L) {
          const api = function () { p(api, arguments); };
          const namespace = ar[1];
          api.q = api.q || [];
          if (typeof namespace === "string") {
            cal.ns[namespace] = cal.ns[namespace] || api;
            p(cal.ns[namespace], ar);
            p(cal, ["initNamespace", namespace]);
          } else p(cal, ar);
          return;
        }
        p(cal, ar);
      };
    })(window, "https://app.cal.com/embed/embed.js", "init");
  }

  let esperaAgenda;
  function falhaAgenda(alvo) {
    clearTimeout(esperaAgenda);
    alvo.innerHTML = "";
    $("#cal-indisponivel").hidden = false;
  }

  const iniciados = new Set();
  let contador = 0;

  function montarCal(alvo, estilo) {
    carregarCal();
    const ns = estilo.id.replace(/[^a-z0-9]/gi, "");
    const div = document.createElement("div");
    div.id = `cal-${ns}-${++contador}`;
    div.style.width = "100%";
    div.style.height = "100%";
    alvo.appendChild(div);

    if (!iniciados.has(ns)) {
      window.Cal("init", ns, { origin: "https://app.cal.com" });
      const api = window.Cal.ns[ns];
      api("ui", {
        theme: "light",
        layout: "month_view",
        hideEventTypeDetails: false,
        styles: { branding: { brandColor: "#FF7C00" } },
        cssVarsPerTheme: { light: { "cal-brand": "#FF7C00", "cal-brand-text": "#441400" } },
      });
      const sucesso = (e) => agendado(estilo, e && e.detail && e.detail.data);
      api("on", { action: "bookingSuccessfulV2", callback: sucesso });
      api("on", { action: "bookingSuccessful", callback: sucesso });
      api("on", { action: "linkFailed", callback: () => falhaAgenda(alvo) });
      api("on", { action: "linkReady", callback: () => clearTimeout(esperaAgenda) });
      iniciados.add(ns);
    }
    window.Cal.ns[ns]("inline", {
      elementOrSelector: `#${div.id}`,
      calLink: `${C.calUsuario}/${estilo.calEvento}`,
      config: { layout: "month_view" },
    });
  }

  let jaAvisado = false;
  function agendado(estilo, dados) {
    if (jaAvisado) return; // os eventos V1 e V2 podem chegar juntos
    jaAvisado = true;
    setTimeout(() => (jaAvisado = false), 2000);
    marcarEtapa(4);
    let quando = "";
    const inicio = dados && (dados.startTime || dados.date);
    if (inicio) {
      const d = new Date(inicio);
      if (!isNaN(d)) {
        quando = d.toLocaleString("pt-BR", { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" });
      }
    }
    $("#agendado-detalhe").textContent = `${estilo.nome}${quando ? ", " + quando : ""}.`;
    $("#agendado").hidden = false;
    $("#agendado").scrollIntoView({ block: "nearest" });
  }
})();
