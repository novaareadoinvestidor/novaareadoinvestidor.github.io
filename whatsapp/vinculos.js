// Vínculo número de WhatsApp → investidor, com PIN.
// O número nunca é guardado em texto: vira um HMAC-SHA256 com o segredo WA_HASH_SECRET.
// O PIN é guardado com scrypt (sal próprio), e a conferência é em tempo constante.
// Protótipo: arquivo JSON em whatsapp/dados/ (fora do Git). Na B3: tabela no banco, criptografada, ligada ao CPF da conta.
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath } from "node:url";

const PASTA = process.env.WA_DADOS || path.join(path.dirname(fileURLToPath(import.meta.url)), "dados");
const ARQ = path.join(PASTA, "vinculos.json");

function segredo() {
  const s = process.env.WA_HASH_SECRET;
  if (!s || s.length < 16) throw new Error("Defina WA_HASH_SECRET com pelo menos 16 caracteres");
  return s;
}
export const soDigitos = (n) => String(n || "").replace(/\D/g, "");
export const chaveDo = (numero) => crypto.createHmac("sha256", segredo()).update(soDigitos(numero)).digest("hex");
export const mascarar = (numero) => "•••" + soDigitos(numero).slice(-4);

function ler() { try { return JSON.parse(fs.readFileSync(ARQ, "utf8")); } catch { return {}; } }
function gravar(db) {
  fs.mkdirSync(PASTA, { recursive: true, mode: 0o700 });
  const tmp = ARQ + ".tmp";
  fs.writeFileSync(tmp, JSON.stringify(db, null, 2), { mode: 0o600 });
  fs.renameSync(tmp, ARQ);
}

export function pinValido(pin) {
  if (!/^\d{4}$/.test(pin)) return "O PIN tem 4 números";
  if (/^(\d)\1{3}$/.test(pin) || "0123456789".includes(pin) || "9876543210".includes(pin)) return "Escolha um PIN menos óbvio";
  return null;
}
function hashPin(pin, sal = crypto.randomBytes(16).toString("hex")) {
  return { sal, hash: crypto.scryptSync(pin, sal, 32).toString("hex") };
}

export const ALERTAS_PADRAO = { prov: true, datacom: true, venc: true, semana: true, var: false, ir: true };

export function vincular(numero, inv, pin, alertas = ALERTAS_PADRAO) {
  const erro = pinValido(pin); if (erro) throw new Error(erro);
  const db = ler();
  db[chaveDo(numero)] = { inv, pin: hashPin(pin), alertas, criado: new Date().toISOString(), final: soDigitos(numero).slice(-4) };
  gravar(db);
}
export function obter(numero) { return ler()[chaveDo(numero)] || null; }
export function remover(numero) { const db = ler(), k = chaveDo(numero), tinha = !!db[k]; delete db[k]; gravar(db); return tinha; }
export function conferirPin(numero, pin) {
  const v = obter(numero); if (!v || !/^\d{4}$/.test(String(pin))) return false;
  const a = Buffer.from(hashPin(String(pin), v.pin.sal).hash, "hex"), b = Buffer.from(v.pin.hash, "hex");
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}
