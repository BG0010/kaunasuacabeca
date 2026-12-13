/*
 * Dados da agenda: disponibilidade de dias e horários + login do admin.
 *
 * Modos:
 *  - "firebase": usa o Firebase (Auth + Firestore) configurado em js/config.js
 *  - "demo":     só para testar; os dados ficam no navegador. Ative com ?demo na URL
 *                (login do demo: admin@demo.com / demo123)
 *  - "desligado": sem Firebase configurado e sem ?demo → o site mostra o WhatsApp
 *
 * Formato de cada dia (coleção "disponibilidade", id = "AAAA-MM-DD"):
 *   { data: "2026-12-20", horarios: [ { hora: "08:00", reservado: false }, ... ] }
 * Só horários: nenhum dado de cliente é guardado.
 */

const FB = "https://www.gstatic.com/firebasejs/13.5.0";
const COLECAO = "disponibilidade";
const CHAVE_DEMO = "kau-agenda-demo";
const LOGIN_DEMO = { email: "admin@demo.com", senha: "demo123" };

const cfg = (window.KAU && window.KAU.firebase) || {};
// O modo demonstração só existe no computador de desenvolvimento, nunca no site publicado
const ambienteLocal = ["localhost", "127.0.0.1"].includes(location.hostname) || location.protocol === "file:";
const pedeDemo = ambienteLocal && new URLSearchParams(location.search).has("demo");
export const modo = pedeDemo ? "demo" : cfg.apiKey && cfg.projectId ? "firebase" : "desligado";

/* ---------- Datas (sempre no fuso local) ---------- */
export const paraTexto = (d) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const deTexto = (s) => {
  const [a, m, d] = s.split("-").map(Number);
  return new Date(a, m - 1, d);
};
export const hoje = () => paraTexto(new Date());
export const somarDias = (s, n) => {
  const d = deTexto(s);
  d.setDate(d.getDate() + n);
  return paraTexto(d);
};
export const ordenarHorarios = (hs) => [...hs].sort((a, b) => a.hora.localeCompare(b.hora));

/* ---------- Validação (2ª camada além das regras do Firestore) ---------- */
const RE_DIA = /^20\d{2}-(0[1-9]|1[0-2])-(0[1-9]|[12]\d|3[01])$/;
const RE_HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
export const horaValida = (h) => typeof h === "string" && RE_HORA.test(h);

/** Só deixa passar dias e horários no formato esperado: nada vindo do banco vira HTML sem checagem. */
function limparDia(id, d) {
  if (!RE_DIA.test(id) || !d || !Array.isArray(d.horarios)) return null;
  const horarios = d.horarios
    .filter((h) => h && horaValida(h.hora) && typeof h.reservado === "boolean")
    .slice(0, 12)
    .map((h) => ({ hora: h.hora, reservado: h.reservado }));
  return { data: id, horarios };
}

/* ---------- Firebase (carregado só se configurado) ---------- */
let fb = null;
async function carregarFirebase() {
  if (fb) return fb;
  const [{ initializeApp }, auth, fs] = await Promise.all([
    import(`${FB}/firebase-app.js`),
    import(`${FB}/firebase-auth.js`),
    import(`${FB}/firebase-firestore.js`),
  ]);
  const app = initializeApp(cfg);
  fb = { auth, fs, a: auth.getAuth(app), db: fs.getFirestore(app) };
  return fb;
}

/* ---------- Demo (localStorage) ---------- */
function lerDemo() {
  let dados = null;
  try { dados = JSON.parse(localStorage.getItem(CHAVE_DEMO)); } catch (e) { /* ignora */ }
  if (!dados) {
    // alguns dias de exemplo nas próximas 3 semanas
    dados = {};
    const base = hoje();
    [1, 2, 4, 6, 8, 9, 12, 15, 16, 19].forEach((n, i) => {
      const dia = somarDias(base, n);
      dados[dia] = {
        data: dia,
        horarios: i % 3 === 0
          ? [{ hora: "08:00", reservado: true }, { hora: "13:00", reservado: false }]
          : i % 4 === 1
            ? [{ hora: "09:00", reservado: true }]
            : [{ hora: "08:00", reservado: false }, { hora: "14:00", reservado: false }],
      };
    });
    localStorage.setItem(CHAVE_DEMO, JSON.stringify(dados));
  }
  return dados;
}
const ouvintesDemo = new Set();
function avisarDemo() { ouvintesDemo.forEach((f) => f()); }
window.addEventListener("storage", (e) => { if (e.key === CHAVE_DEMO) avisarDemo(); });

/* ---------- API pública ---------- */

/** Ouve os dias entre `de` e `ate` (inclusive). callback(mapa { "AAAA-MM-DD": dia }). Retorna função para parar. */
export async function ouvirDias(de, ate, callback, aoErro) {
  if (modo === "demo") {
    const enviar = () => {
      const todos = lerDemo();
      const mapa = {};
      Object.keys(todos).filter((k) => k >= de && k <= ate).forEach((k) => {
        const dia = limparDia(k, todos[k]);
        if (dia) mapa[k] = dia;
      });
      callback(mapa);
    };
    ouvintesDemo.add(enviar);
    enviar();
    return () => ouvintesDemo.delete(enviar);
  }
  if (modo !== "firebase") throw new Error("agenda-desligada");
  const { fs, db } = await carregarFirebase();
  const q = fs.query(fs.collection(db, COLECAO), fs.where("data", ">=", de), fs.where("data", "<=", ate));
  return fs.onSnapshot(
    q,
    (snap) => {
      const mapa = {};
      snap.forEach((d) => {
        const dia = limparDia(d.id, d.data());
        if (dia) mapa[d.id] = dia;
      });
      callback(mapa);
    },
    (err) => aoErro && aoErro(err)
  );
}

/** Salva os horários de um dia (lista vazia apaga o dia). Só funciona logado como admin. */
export async function salvarDia(data, horarios) {
  if (!RE_DIA.test(data)) throw Object.assign(new Error("data"), { code: "invalid-argument" });
  if (horarios.length > 12 || !horarios.every((h) => horaValida(h.hora)))
    throw Object.assign(new Error("horario"), { code: "invalid-argument" });
  const lista = ordenarHorarios(horarios).map((h) => ({ hora: h.hora, reservado: !!h.reservado }));
  if (modo === "demo") {
    const todos = lerDemo();
    if (lista.length) todos[data] = { data, horarios: lista };
    else delete todos[data];
    localStorage.setItem(CHAVE_DEMO, JSON.stringify(todos));
    avisarDemo();
    return;
  }
  const { fs, db } = await carregarFirebase();
  const ref = fs.doc(db, COLECAO, data);
  if (lista.length) await fs.setDoc(ref, { data, horarios: lista });
  else await fs.deleteDoc(ref);
}

/* ---------- Login do admin ---------- */
const ouvintesLogin = new Set();
let usuarioDemo = sessionStorage.getItem("kau-demo-logado") ? { email: LOGIN_DEMO.email } : null;

export async function aoMudarLogin(callback) {
  if (modo === "demo") {
    ouvintesLogin.add(callback);
    callback(usuarioDemo);
    return;
  }
  if (modo !== "firebase") { callback(null); return; }
  const { auth, a } = await carregarFirebase();
  auth.onAuthStateChanged(a, callback);
}

/*
 * O Firebase só aceita e-mail como login. Para permitir um USUÁRIO (ex.: com símbolos),
 * ele vira um e-mail interno: bytes do usuário em hexadecimal + "@bg0010.github.io"
 * (domínio do próprio site, que não recebe e-mails). Esse é o e-mail a cadastrar no Firebase.
 * Se a pessoa digitar um e-mail de verdade, ele é usado como está.
 */
const DOMINIO_USUARIO = "bg0010.github.io";
export const ehEmail = (t) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(t.trim());
export function loginParaEmail(entrada) {
  const t = entrada.trim();
  if (ehEmail(t)) return t.toLowerCase();
  const hex = [...new TextEncoder().encode(t)].map((b) => b.toString(16).padStart(2, "0")).join("");
  return `${hex}@${DOMINIO_USUARIO}`;
}

export async function entrar(usuario, senha, manterConectado = false) {
  const email = loginParaEmail(usuario);
  if (modo === "demo") {
    if (email !== LOGIN_DEMO.email || senha !== LOGIN_DEMO.senha) {
      const e = new Error("login"); e.code = "auth/invalid-credential"; throw e;
    }
    usuarioDemo = { email: LOGIN_DEMO.email };
    sessionStorage.setItem("kau-demo-logado", "1");
    ouvintesLogin.forEach((f) => f(usuarioDemo));
    return;
  }
  if (modo !== "firebase") throw new Error("agenda-desligada");
  const { auth, a } = await carregarFirebase();
  // Por padrão a sessão acaba ao fechar o navegador; "manter conectado" só no aparelho de Kau
  await auth.setPersistence(a, manterConectado ? auth.browserLocalPersistence : auth.browserSessionPersistence);
  await auth.signInWithEmailAndPassword(a, email, senha);
}

export async function sair() {
  if (modo === "demo") {
    usuarioDemo = null;
    sessionStorage.removeItem("kau-demo-logado");
    ouvintesLogin.forEach((f) => f(null));
    return;
  }
  const { auth, a } = await carregarFirebase();
  await auth.signOut(a);
}

export async function redefinirSenha(email) {
  if (modo !== "firebase") return;
  const { auth, a } = await carregarFirebase();
  await auth.sendPasswordResetEmail(a, email.trim());
}

/** Mensagem amigável para erros do Firebase (heurística 9: dizer como corrigir). */
export function mensagemErro(err) {
  const c = (err && err.code) || "";
  if (c.includes("invalid-credential") || c.includes("wrong-password") || c.includes("user-not-found") || c.includes("invalid-email"))
    return "Usuário ou senha incorretos. Confira e tente de novo.";
  if (c.includes("too-many-requests")) return "Muitas tentativas. Espere alguns minutos e tente de novo.";
  if (c.includes("network")) return "Sem conexão. Verifique sua internet e tente de novo.";
  if (c.includes("permission-denied")) return "Esta conta não tem permissão para editar a agenda.";
  if (c.includes("invalid-argument")) return "Horário inválido: use o formato 09:30 e no máximo 12 horários por dia.";
  return "Não foi possível concluir. Verifique sua conexão e tente de novo.";
}
