import { initializeTestEnvironment, assertSucceeds, assertFails } from "@firebase/rules-unit-testing";
import { doc, setDoc, getDoc, deleteDoc, getDocs, collection, query, where } from "firebase/firestore";
import { readFileSync } from "node:fs";

const ADMIN = "uid-da-kau";
const regras = readFileSync(process.argv[2], "utf8").replaceAll("COLE_AQUI_O_UID_DO_ADMIN", ADMIN);
const env = await initializeTestEnvironment({ projectId: "kau-teste", firestore: { rules: regras, host: "127.0.0.1", port: 8085 } });

const anon = env.unauthenticatedContext().firestore();
const intruso = env.authenticatedContext("uid-de-outra-pessoa", { email: "kau@exemplo.com" }).firestore();
const admin = env.authenticatedContext(ADMIN).firestore();
const ok = { data: "2027-01-10", horarios: [{ hora: "08:00", reservado: false }, { hora: "13:00", reservado: true }] };

const casos = [
  ["Visitante lê um dia",                         "permitir", () => getDoc(doc(anon, "disponibilidade/2027-01-10"))],
  ["Visitante lista a agenda (consulta do site)", "permitir", () => getDocs(query(collection(anon, "disponibilidade"), where("data", ">=", "2027-01-01"), where("data", "<=", "2027-03-01")))],
  ["Admin cria dia válido",                       "permitir", () => setDoc(doc(admin, "disponibilidade/2027-01-10"), ok)],
  ["Admin apaga dia",                             "permitir", () => deleteDoc(doc(admin, "disponibilidade/2027-01-11"))],
  ["Visitante grava horário",                     "bloquear", () => setDoc(doc(anon, "disponibilidade/2027-01-10"), ok)],
  ["Visitante apaga dia",                         "bloquear", () => deleteDoc(doc(anon, "disponibilidade/2027-01-10"))],
  ["Outra conta logada grava (mesmo e-mail)",     "bloquear", () => setDoc(doc(intruso, "disponibilidade/2027-01-10"), ok)],
  ["Outra conta logada apaga",                    "bloquear", () => deleteDoc(doc(intruso, "disponibilidade/2027-01-10"))],
  ["Visitante lê outra coleção",                  "bloquear", () => getDoc(doc(anon, "usuarios/x"))],
  ["Visitante cria outra coleção",                "bloquear", () => setDoc(doc(anon, "spam/x"), { a: 1 })],
  ["Admin: campo extra no dia",                   "bloquear", () => setDoc(doc(admin, "disponibilidade/2027-01-12"), { ...ok, data: "2027-01-12", extra: "x" })],
  ["Admin: 'data' diferente do id",               "bloquear", () => setDoc(doc(admin, "disponibilidade/2027-01-13"), ok)],
  ["Admin: id que não é data",                    "bloquear", () => setDoc(doc(admin, "disponibilidade/qualquer"), { ...ok, data: "qualquer" })],
  ["Admin: horário com HTML (XSS)",               "bloquear", () => setDoc(doc(admin, "disponibilidade/2027-01-14"), { data: "2027-01-14", horarios: [{ hora: "<img src=x onerror=alert(1)>", reservado: false }] })],
  ["Admin: horário fora do formato",              "bloquear", () => setDoc(doc(admin, "disponibilidade/2027-01-15"), { data: "2027-01-15", horarios: [{ hora: "25:99", reservado: false }] })],
  ["Admin: 'reservado' não booleano",             "bloquear", () => setDoc(doc(admin, "disponibilidade/2027-01-16"), { data: "2027-01-16", horarios: [{ hora: "08:00", reservado: "sim" }] })],
  ["Admin: campo extra no horário",               "bloquear", () => setDoc(doc(admin, "disponibilidade/2027-01-17"), { data: "2027-01-17", horarios: [{ hora: "08:00", reservado: false, nome: "Ana", tel: "11999" }] })],
  ["Admin: item inválido no fim da lista",        "bloquear", () => setDoc(doc(admin, "disponibilidade/2027-01-18"), { data: "2027-01-18", horarios: [...Array(11)].map((_, i) => ({ hora: `${String(8 + i).padStart(2, "0")}:00`, reservado: false })).concat([{ hora: "x", reservado: false }]) })],
  ["Admin: mais de 12 horários",                  "bloquear", () => setDoc(doc(admin, "disponibilidade/2027-01-19"), { data: "2027-01-19", horarios: [...Array(13)].map((_, i) => ({ hora: `${String(6 + i).padStart(2, "0")}:00`, reservado: false })) })],
];

await env.withSecurityRulesDisabled(async (c) => { await setDoc(doc(c.firestore(), "disponibilidade/2027-01-11"), { ...ok, data: "2027-01-11" }); });
let falhas = 0;
for (const [nome, esperado, fn] of casos) {
  let passou;
  try { await (esperado === "permitir" ? assertSucceeds(fn()) : assertFails(fn())); passou = true; } catch { passou = false; }
  if (!passou) falhas++;
  console.log(`${passou ? "OK   " : "FALHA"} ${esperado === "permitir" ? "deve permitir" : "deve bloquear"} · ${nome}`);
}
console.log(`\n${casos.length - falhas}/${casos.length} corretos`);
await env.cleanup();
process.exit(falhas ? 1 : 0);
