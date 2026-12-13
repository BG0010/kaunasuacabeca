/*
 * Calendário mensal acessível (usado no site e no admin).
 *
 * criarCalendario(container, {
 *   info(dataTexto) → { estado: "livre"|"lotado"|"vazio"|"passado", rotulo, detalhe },
 *   habilitado(dataTexto, info) → boolean,
 *   aoEscolher(dataTexto),
 *   min, max   // "AAAA-MM-DD": limites de navegação
 * })
 * Retorna { desenhar(), selecionar(dataTexto), mesAtual() }
 */
import { paraTexto, deTexto, hoje } from "./dados.js";

const SEMANA = ["dom", "seg", "ter", "qua", "qui", "sex", "sáb"];
const SEMANA_LONGA = ["domingo", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira", "sábado"];

const maiuscula = (t) => t.charAt(0).toUpperCase() + t.slice(1);
export const dataPorExtenso = (s) =>
  maiuscula(deTexto(s).toLocaleDateString("pt-BR", { weekday: "long", day: "numeric", month: "long" }));
export const dataCurta = (s) =>
  deTexto(s).toLocaleDateString("pt-BR", { weekday: "short", day: "2-digit", month: "2-digit" }).replace(".", "");

export function criarCalendario(el, opcoes) {
  const o = Object.assign({ min: hoje(), max: null, habilitado: () => true }, opcoes);
  let ref = deTexto(o.min); ref.setDate(1);
  let selecionado = null;

  el.classList.add("cal");
  el.innerHTML = `
    <div class="cal__topo">
      <button type="button" class="cal__nav" data-nav="-1" aria-label="Mês anterior">‹</button>
      <h3 class="cal__mes" aria-live="polite"></h3>
      <button type="button" class="cal__nav" data-nav="1" aria-label="Próximo mês">›</button>
    </div>
    <div class="cal__semana" aria-hidden="true">${SEMANA.map((d) => `<span>${d}</span>`).join("")}</div>
    <div class="cal__grade" role="grid"></div>`;
  const grade = el.querySelector(".cal__grade");
  const titulo = el.querySelector(".cal__mes");
  const [navAnt, navProx] = el.querySelectorAll(".cal__nav");

  function desenhar() {
    const ano = ref.getFullYear(), mes = ref.getMonth();
    const nomeMes = ref.toLocaleDateString("pt-BR", { month: "long" });
    titulo.textContent = maiuscula(ref.toLocaleDateString("pt-BR", { month: "long", year: "numeric" }));
    const primeiro = new Date(ano, mes, 1).getDay();
    const diasNoMes = new Date(ano, mes + 1, 0).getDate();
    let html = "";
    for (let i = 0; i < primeiro; i++) html += `<span class="cal__vazio" aria-hidden="true"></span>`;
    for (let d = 1; d <= diasNoMes; d++) {
      const s = paraTexto(new Date(ano, mes, d));
      const inf = o.info(s) || { estado: "vazio" };
      const fora = s < o.min || (o.max && s > o.max);
      const estado = fora ? "passado" : inf.estado;
      const pode = !fora && o.habilitado(s, inf);
      const sel = s === selecionado;
      const semana = SEMANA_LONGA[new Date(ano, mes, d).getDay()];
      const desc = `${d} de ${nomeMes}, ${semana}${inf.rotulo ? ", " + inf.rotulo : ""}`;
      html += `<button type="button" class="cal__dia cal__dia--${estado}${sel ? " cal__dia--sel" : ""}${s === hoje() ? " cal__dia--hoje" : ""}"
        data-dia="${s}" ${pode ? "" : "disabled"} aria-pressed="${sel}" aria-label="${desc}">
        <span class="cal__num">${d}</span>${inf.detalhe ? `<span class="cal__det">${inf.detalhe}</span>` : ""}</button>`;
    }
    grade.innerHTML = html;
    const inicioMin = deTexto(o.min); inicioMin.setDate(1);
    navAnt.disabled = ref <= inicioMin;
    if (o.max) { const fim = deTexto(o.max); fim.setDate(1); navProx.disabled = ref >= fim; }
  }

  el.addEventListener("click", (ev) => {
    const nav = ev.target.closest("[data-nav]");
    if (nav) { ref.setMonth(ref.getMonth() + Number(nav.dataset.nav)); desenhar(); return; }
    const b = ev.target.closest("[data-dia]");
    if (b && !b.disabled) { selecionado = b.dataset.dia; desenhar(); o.aoEscolher(selecionado);
      const novo = grade.querySelector(`[data-dia="${selecionado}"]`); if (novo) novo.focus(); }
  });

  // Setas do teclado movem entre os dias
  grade.addEventListener("keydown", (ev) => {
    const passos = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 };
    if (!(ev.key in passos)) return;
    const atual = ev.target.closest("[data-dia]");
    if (!atual) return;
    ev.preventDefault();
    // procura o próximo dia habilitado na direção da seta (dias desativados não recebem foco)
    const dias = [...grade.querySelectorAll("[data-dia]")];
    let i = dias.indexOf(atual) + passos[ev.key];
    while (dias[i] && dias[i].disabled) i += passos[ev.key];
    if (dias[i]) dias[i].focus();
  });

  desenhar();
  return {
    desenhar,
    selecionar(s) { selecionado = s; if (s) { ref = deTexto(s); ref.setDate(1); } desenhar(); },
    irPara(s) { ref = deTexto(s); ref.setDate(1); desenhar(); },
  };
}
