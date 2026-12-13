/* Admin da agenda: login de Kau e edição dos dias/horários disponíveis */
import {
  modo, aoMudarLogin, entrar, sair, redefinirSenha, mensagemErro,
  ouvirDias, salvarDia, hoje, somarDias, deTexto, ordenarHorarios, horaValida, ehEmail,
} from "./dados.js";
import { criarCalendario, dataPorExtenso, dataCurta } from "./calendario.js";

const $ = (sel, el = document) => el.querySelector(sel);

const telaLogin = $("#tela-login");
const telaPainel = $("#tela-painel");
const telaDesligada = $("#tela-desligada");
const statusSalvar = $("#status-salvar");

if (modo === "demo") {
  const aviso = document.createElement("p");
  aviso.className = "faixa-demo";
  aviso.textContent = "Modo demonstração: login admin@demo.com / demo123. Os dados ficam só neste navegador.";
  document.body.prepend(aviso);
}

if (modo === "desligado") {
  telaDesligada.hidden = false;
} else {
  aoMudarLogin((usuario) => {
    telaLogin.hidden = !!usuario;
    telaPainel.hidden = !usuario;
    $("#sair").hidden = !usuario;
    $("#admin-email").hidden = !usuario;
    // Login por usuário: não mostra o e-mail interno na tela
    $("#admin-email").textContent = usuario ? (usuario.email && !usuario.email.endsWith("@bg0010.github.io") ? usuario.email : "Kau") : "";
    if (usuario) iniciarPainel();
    else $("#login-email").focus();
  });
}

/* ---------- Login ---------- */
$("#form-login").addEventListener("submit", async (ev) => {
  ev.preventDefault();
  const email = $("#login-email").value;
  const senha = $("#login-senha").value;
  const erro = $("#login-erro");
  const botao = $("#login-botao");
  if (!email.trim() || !senha) {
    erro.textContent = "✕ Preencha o usuário e a senha.";
    erro.hidden = false;
    return;
  }
  erro.hidden = true;
  botao.disabled = true;
  botao.textContent = "Entrando…";
  try {
    await entrar(email, senha, $("#login-manter").checked);
    $("#login-senha").value = "";
  } catch (e) {
    erro.textContent = "✕ " + mensagemErro(e);
    erro.hidden = false;
    $("#login-senha").focus();
  } finally {
    botao.disabled = false;
    botao.textContent = "Entrar";
  }
});

$("#esqueci").addEventListener("click", async () => {
  const email = $("#login-email").value.trim();
  const info = $("#login-info");
  if (!ehEmail(email)) {
    // Login por usuário não tem e-mail para receber o link
    info.textContent = "Para trocar a senha, entre no painel do Firebase › Authentication › Usuários › ⋮ › Redefinir senha.";
    return;
  }
  try {
    await redefinirSenha(email);
    info.textContent = "Se este e-mail estiver cadastrado, você vai receber um link para criar uma nova senha.";
  } catch (e) {
    info.textContent = mensagemErro(e);
  }
});

$("#sair").addEventListener("click", () => sair());

/* ---------- Painel ---------- */
const INICIO = hoje();
const FIM = somarDias(INICIO, 365);
let dias = {};
let diaSel = null;
let calendario = null;
let painelIniciado = false;

const horariosDe = (s) => ordenarHorarios((dias[s] && dias[s].horarios) || []);

function infoDia(s) {
  const hs = horariosDe(s);
  if (!hs.length) return { estado: "vazio", rotulo: "sem atendimento" };
  const livres = hs.filter((h) => !h.reservado).length;
  const res = hs.length - livres;
  if (!livres) return { estado: "lotado", rotulo: `${res} reservado${res > 1 ? "s" : ""}`, detalhe: "lotado" };
  return {
    estado: "livre",
    rotulo: `${livres} livre${livres > 1 ? "s" : ""}${res ? `, ${res} reservado${res > 1 ? "s" : ""}` : ""}`,
    detalhe: `${hs.length} hor.`,
  };
}

async function iniciarPainel() {
  if (painelIniciado) return;
  painelIniciado = true;
  calendario = criarCalendario($("#admin-calendario"), {
    min: INICIO,
    max: FIM,
    info: infoDia,
    aoEscolher: (s) => { diaSel = s; desenharDia(); },
  });
  try {
    await ouvirDias(INICIO, FIM, (mapa) => {
      dias = mapa;
      calendario.desenhar();
      if (diaSel) desenharDia();
    }, (e) => mostrarStatus("erro", mensagemErro(e)));
  } catch (e) {
    mostrarStatus("erro", mensagemErro(e));
  }
}

function desenharDia() {
  const hs = horariosDe(diaSel);
  const semana = deTexto(diaSel).toLocaleDateString("pt-BR", { weekday: "long" });
  $("#painel-dia").innerHTML = `
    <h2 class="painel__titulo">${dataPorExtenso(diaSel)}</h2>

    ${hs.length ? `<ul class="lista-horarios">
      ${hs.map((h) => `
        <li class="lista-horarios__item${h.reservado ? " lista-horarios__item--res" : ""}">
          <span class="lista-horarios__hora">${h.hora}</span>
          <button type="button" class="estado-toggle" data-acao="alternar" data-hora="${h.hora}" aria-pressed="${h.reservado}"
            aria-label="${h.hora}: ${h.reservado ? "reservado. Tocar para marcar como livre" : "livre. Tocar para marcar como reservado"}">
            ${h.reservado ? "✓ Reservado" : "Livre"}</button>
          <button type="button" class="remover" data-acao="remover" data-hora="${h.hora}" aria-label="Remover horário ${h.hora}">✕ Remover</button>
        </li>`).join("")}
    </ul>
    <p class="legenda dica">Toque em <strong>Livre</strong> ou <strong>Reservado</strong> para trocar. Marque como reservado quando confirmar uma cliente.</p>` : `<p class="agenda-horarios__vazio">Sem atendimento neste dia. Adicione um horário abaixo.</p>`}

    <div class="adicionar">
      <p class="adicionar__titulo">Adicionar horário</p>
      <div class="adicionar__rapidos">
        <button type="button" class="botao botao--contorno botao--pequeno" data-acao="rapido" data-hora="08:00">+ 08:00</button>
        <button type="button" class="botao botao--contorno botao--pequeno" data-acao="rapido" data-hora="13:00">+ 13:00</button>
        <button type="button" class="botao botao--contorno botao--pequeno" data-acao="rapido" data-hora="18:00">+ 18:00</button>
      </div>
      <form class="adicionar__form" id="form-hora" novalidate>
        <label for="nova-hora">Outro horário</label>
        <input type="time" id="nova-hora" step="900" required>
        <button type="submit" class="botao botao--laranja botao--pequeno">Adicionar</button>
      </form>
      <p class="campo__erro" id="erro-hora" role="alert" hidden></p>
    </div>

    ${hs.length ? `<div class="painel__mais">
      <button type="button" class="botao botao--contorno botao--pequeno" data-acao="repetir">
        Repetir estes horários nas próximas 4 semanas (${semana})</button>
      <button type="button" class="link botao-link botao-link--erro" data-acao="limpar">Tirar todos os horários deste dia</button>
    </div>` : ""}`;
}

async function gravar(s, horarios, mensagem) {
  const anterior = dias[s];
  dias[s] = { data: s, horarios }; // mostra na hora; o Firebase confirma em seguida
  if (!horarios.length) delete dias[s];
  calendario.desenhar();
  if (s === diaSel) desenharDia();
  mostrarStatus("salvando", "Salvando…");
  try {
    await salvarDia(s, horarios);
    const hora = new Date().toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" });
    mostrarStatus("ok", `✓ ${mensagem || "Salvo"} · ${hora}`);
  } catch (e) {
    if (anterior) dias[s] = anterior; else delete dias[s];
    calendario.desenhar();
    if (s === diaSel) desenharDia();
    mostrarStatus("erro", "✕ " + mensagemErro(e));
  }
}

function adicionarHora(hora) {
  const erro = $("#erro-hora");
  const hs = horariosDe(diaSel);
  if (!horaValida(hora)) {
    erro.textContent = "✕ Escolha um horário válido, ex.: 09:30.";
    erro.hidden = false;
    return;
  }
  if (hs.length >= 12) {
    erro.textContent = "✕ Máximo de 12 horários por dia.";
    erro.hidden = false;
    return;
  }
  if (hs.some((h) => h.hora === hora)) {
    erro.textContent = `✕ O horário ${hora} já está neste dia.`;
    erro.hidden = false;
    return;
  }
  gravar(diaSel, [...hs, { hora, reservado: false }], `${hora} adicionado`);
}

$("#painel-dia").addEventListener("click", (ev) => {
  const b = ev.target.closest("[data-acao]");
  if (!b) return;
  const hs = horariosDe(diaSel);
  const hora = b.dataset.hora;
  switch (b.dataset.acao) {
    case "alternar": {
      const novo = hs.map((h) => (h.hora === hora ? { ...h, reservado: !h.reservado } : h));
      const res = novo.find((h) => h.hora === hora).reservado;
      gravar(diaSel, novo, `${hora} marcado como ${res ? "reservado" : "livre"}`);
      break;
    }
    case "remover":
      gravar(diaSel, hs.filter((h) => h.hora !== hora), `${hora} removido`);
      break;
    case "rapido":
      adicionarHora(hora);
      break;
    case "limpar":
      if (confirm(`Tirar todos os horários de ${dataPorExtenso(diaSel)}? As clientes não vão mais ver este dia.`)) {
        gravar(diaSel, [], "Dia sem atendimento");
      }
      break;
    case "repetir":
      repetirSemanas(hs);
      break;
  }
});

$("#painel-dia").addEventListener("submit", (ev) => {
  if (ev.target.id !== "form-hora") return;
  ev.preventDefault();
  adicionarHora($("#nova-hora").value);
});

async function repetirSemanas(hs) {
  const alvos = [1, 2, 3, 4].map((n) => somarDias(diaSel, 7 * n)).filter((s) => s <= FIM);
  for (const s of alvos) {
    const atuais = horariosDe(s);
    const novos = hs.filter((h) => !atuais.some((a) => a.hora === h.hora)).map((h) => ({ hora: h.hora, reservado: false }));
    if (novos.length) await gravar(s, [...atuais, ...novos]);
  }
  mostrarStatus("ok", `✓ Horários copiados para ${alvos.map(dataCurta).join(", ")}`);
}

function mostrarStatus(tipo, texto) {
  statusSalvar.className = `salvo salvo--${tipo}`;
  statusSalvar.textContent = texto;
}
