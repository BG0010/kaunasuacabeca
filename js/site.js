/* Kau na sua cabeça: comportamento do site (módulo) */
import { modo, ouvirDias, hoje, somarDias, ordenarHorarios } from "./dados.js";
import { criarCalendario, dataPorExtenso } from "./calendario.js";

(function () {

  const C = window.KAU;
  const $ = (sel, el = document) => el.querySelector(sel);
  const $$ = (sel, el = document) => [...el.querySelectorAll(sel)];
  const porId = (id) => C.estilos.find((e) => e.id === id);
  // Escapa texto antes de ir para HTML (config ou qualquer dado externo)
  const esc = (v) => String(v == null ? "" : v)
    .replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;").replace(/'/g, "&#39;");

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
        <img src="${esc(e.icone)}" alt="" width="96" height="96">
        <h3>${esc(e.nome)}</h3>
        <p>${esc(e.descricao)}</p>
        <p class="legenda">Duração aproximada: ${esc(e.duracao)}</p>
        <p class="preco">${esc(precoTexto(e))}</p>
        <a class="botao botao--laranja" href="#agendamento" data-agendar="${esc(e.id)}" aria-label="Agendar ${esc(e.nome)}">Agendar este estilo</a>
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
          <button type="button" data-foto="${i}" aria-label="Ampliar foto: ${esc(f.alt)}">
            <img src="${esc(f.src)}" alt="${esc(f.alt)}" loading="${i < 4 ? "eager" : "lazy"}" width="600" height="800"></button>
          ${f.estilo ? `<figcaption>${esc(f.estilo)}</figcaption>` : ""}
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
        <input type="radio" name="servico" id="s-${esc(e.id)}" value="${esc(e.id)}">
        <label for="s-${esc(e.id)}">
          <img src="${esc(e.icone)}" alt="" width="104" height="104">
          <span class="nome">${esc(e.nome)}</span>
          <span class="legenda">${esc(e.duracao)}</span>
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

  /* ---------- Etapas 2 e 3: agenda de Kau ---------- */
  const DIAS_A_FRENTE = (C.agenda && C.agenda.diasAFrente) || 90;
  const inicio = hoje();
  const fim = somarDias(inicio, DIAS_A_FRENTE);
  let dias = {};              // { "AAAA-MM-DD": { horarios: [...] } }
  let estiloAtual = null;
  let diaEscolhido = null;
  let horaEscolhida = null;
  let calendario = null;
  let agendaIniciada = false;

  const etapaData = $("#etapa-data");
  const formDados = $("#form-dados");
  const boxHorarios = $("#agenda-horarios");

  const livres = (s) => ((dias[s] && dias[s].horarios) || []).filter((h) => !h.reservado);

  function infoDia(s) {
    const hs = (dias[s] && dias[s].horarios) || [];
    if (!hs.length) return { estado: "vazio", rotulo: "sem atendimento" };
    const n = hs.filter((h) => !h.reservado).length;
    if (!n) return { estado: "lotado", rotulo: "lotado", detalhe: "lotado" };
    return { estado: "livre", rotulo: `${n} ${n > 1 ? "horários livres" : "horário livre"}`, detalhe: `${n} livre${n > 1 ? "s" : ""}` };
  }

  function indisponivel(html) {
    etapaData.hidden = true;
    formDados.hidden = true;
    $("#agenda-indisponivel-texto").innerHTML = html;
    $("#agenda-indisponivel").hidden = false;
  }

  async function iniciarAgenda() {
    if (agendaIniciada) return;
    agendaIniciada = true;
    calendario = criarCalendario($("#agenda-calendario"), {
      min: inicio,
      max: fim,
      info: infoDia,
      habilitado: (s, inf) => inf.estado === "livre",
      aoEscolher: escolherDia,
    });
    const espera = setTimeout(() => {
      indisponivel("<strong>A agenda está demorando para carregar.</strong> Verifique sua conexão ou chame Kau no WhatsApp.");
    }, 15000);
    try {
      await ouvirDias(inicio, fim, (mapa) => {
        clearTimeout(espera);
        dias = mapa;
        $("#agenda-carregando").hidden = true;
        calendario.desenhar();
        // se o dia/horário escolhido acabou de ser ocupado, avisa
        if (diaEscolhido) mostrarHorarios(diaEscolhido);
        const algumLivre = Object.keys(dias).some((s) => s >= inicio && livres(s).length);
        $("#agenda-carregando").hidden = algumLivre;
        if (!algumLivre) {
          $("#agenda-carregando").textContent = "Não há horários livres nos próximos dias. Chame Kau no WhatsApp para ver outras datas.";
          $("#agenda-carregando").hidden = false;
        } else {
          const primeiro = Object.keys(dias).filter((s) => s >= inicio && livres(s).length).sort()[0];
          if (!diaEscolhido) calendario.irPara(primeiro);
        }
      }, () => {
        clearTimeout(espera);
        indisponivel("<strong>Não foi possível carregar a agenda.</strong> Tente de novo em instantes ou chame Kau no WhatsApp.");
      });
    } catch (e) {
      clearTimeout(espera);
      indisponivel("<strong>A agenda online está sendo configurada.</strong> Enquanto isso, chame Kau no WhatsApp para marcar.");
    }
  }

  function escolherDia(s) {
    diaEscolhido = s;
    horaEscolhida = null;
    mostrarHorarios(s);
  }

  function mostrarHorarios(s) {
    const hs = ordenarHorarios((dias[s] && dias[s].horarios) || []);
    const aindaLivre = hs.some((h) => h.hora === horaEscolhida && !h.reservado);
    if (horaEscolhida && !aindaLivre) horaEscolhida = null;
    if (!hs.length) {
      boxHorarios.innerHTML = `<p class="agenda-horarios__vazio">Este dia não tem mais horários. Escolha outro dia.</p>`;
      return;
    }
    boxHorarios.innerHTML = `
      <h3 class="agenda-horarios__titulo">${dataPorExtenso(s)}</h3>
      <div class="horarios" role="radiogroup" aria-label="Horários de ${dataPorExtenso(s)}">
        ${hs.map((h) => `
          <button type="button" class="horario${h.hora === horaEscolhida ? " horario--sel" : ""}" role="radio"
            aria-checked="${h.hora === horaEscolhida}" data-hora="${h.hora}" ${h.reservado ? "disabled" : ""}>
            <span class="horario__hora">${h.hora}</span>
            <span class="horario__estado">${h.reservado ? "Ocupado" : "Livre"}</span>
          </button>`).join("")}
      </div>
      <p class="erro" id="erro-horario" role="alert" hidden>✕ Escolha um horário livre para continuar.</p>
      <button type="button" class="botao botao--laranja" id="continuar-dados">Continuar</button>`;
  }

  boxHorarios.addEventListener("click", (ev) => {
    const h = ev.target.closest("[data-hora]");
    if (h && !h.disabled) {
      horaEscolhida = h.dataset.hora;
      mostrarHorarios(diaEscolhido);
      const novo = $(`[data-hora="${horaEscolhida}"]`, boxHorarios);
      if (novo) novo.focus();
      return;
    }
    if (ev.target.closest("#continuar-dados")) {
      if (!horaEscolhida) { $("#erro-horario").hidden = false; return; }
      abrirDados();
    }
  });

  function abrirDados() {
    etapaData.hidden = true;
    formDados.hidden = false;
    marcarEtapa(3);
    $("#pedido-quando").textContent = `${dataPorExtenso(diaEscolhido)}, às ${horaEscolhida}`;
    $("#pedido-estilo").textContent = `${estiloAtual.nome} · duração aproximada ${estiloAtual.duracao} · ${precoTexto(estiloAtual)}`;
    $("#cliente-nome").focus();
  }

  $("#voltar-data").addEventListener("click", () => {
    formDados.hidden = true;
    etapaData.hidden = false;
    marcarEtapa(2);
    mostrarHorarios(diaEscolhido);
  });

  function mensagemPedido(dados) {
    const linhas = [
      `Oi, Kau! Sou ${dados.nome} e vim pelo site.`,
      `Quero agendar: ${estiloAtual.nome}`,
      `Dia: ${dataPorExtenso(diaEscolhido)}, às ${horaEscolhida}`,
      dados.material === "sim"
        ? "Já tenho o material (jumbo/cabelo). Quero o valor só da mão de obra."
        : "Ainda não tenho o material. Quero o orçamento completo.",
    ];
    if (dados.obs) linhas.push(`Obs.: ${dados.obs}`);
    return linhas.join("\n");
  }

  formDados.addEventListener("submit", (ev) => {
    ev.preventDefault();
    const nome = $("#cliente-nome").value.trim();
    const erroNome = $("#erro-nome");
    erroNome.hidden = !!nome;
    $("#cliente-nome").setAttribute("aria-invalid", String(!nome));
    if (!nome) { $("#cliente-nome").focus(); return; }
    const fd = new FormData(formDados);
    const texto = mensagemPedido({ nome, material: fd.get("material"), obs: String(fd.get("obs") || "").trim() });
    const url = C.whatsapp ? `https://wa.me/${C.whatsapp}?text=${encodeURIComponent(texto)}` : null;
    if (url) window.open(url, "_blank", "noopener");
    $("#reabrir-whatsapp").href = url || "#";
    $("#reabrir-whatsapp").parentElement.hidden = !url;
    $("#agendado-detalhe").textContent = `${estiloAtual.nome}, ${dataPorExtenso(diaEscolhido)}, às ${horaEscolhida}.`;
    marcarEtapa(4);
    etapaAgenda.hidden = true;
    $("#agendado").hidden = false;
    $("#agendado").focus();
  });

  function abrirAgenda(estilo) {
    estiloAtual = estilo;
    form.hidden = true;
    etapaAgenda.hidden = false;
    $("#agendado").hidden = true;
    $("#resumo-icone").src = estilo.icone;
    $("#resumo-nome").textContent = estilo.nome;
    $("#resumo-detalhe").textContent = `Duração aproximada: ${estilo.duracao} · ${precoTexto(estilo)}`;
    atualizarWhatsApp(estilo);
    formDados.hidden = true;
    if ($("#agenda-indisponivel").hidden) etapaData.hidden = false;
    marcarEtapa(2);
    if (diaEscolhido) mostrarHorarios(diaEscolhido);
    iniciarAgenda();
  }

  // Aviso no modo demonstração
  if (modo === "demo") {
    const aviso = document.createElement("p");
    aviso.className = "faixa-demo";
    aviso.textContent = "Modo demonstração: a agenda usa dados de exemplo salvos só neste navegador.";
    document.body.prepend(aviso);
  }
})();
