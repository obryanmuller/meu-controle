import { neon } from '@neondatabase/serverless';
import { createHash, createHmac, timingSafeEqual } from 'node:crypto';

// Arquivos que começam com _ não viram endereço público no Vercel.
const DIAS_SESSAO = 90;
const SENHA_MINIMA = 12;

export const responder = (corpo, status = 200, cabecalhos = {}) =>
  Response.json(corpo, { status, headers: { 'Cache-Control': 'no-store', ...cabecalhos } });

let sql;
let tabelas;

// Conecta e cria as tabelas na primeira chamada
export async function banco() {
  sql ??= neon(process.env.DATABASE_URL);
  tabelas ??= sql
    .transaction([
      sql`create table if not exists controle (id int primary key, versao int not null, dados jsonb not null, atualizado timestamptz not null default now())`,
      sql`create table if not exists controle_historico (dia date primary key, dados jsonb not null)`,
      sql`create table if not exists controle_tentativas (id bigserial primary key, ip text not null, quando timestamptz not null default now())`,
    ])
    .catch((e) => {
      tabelas = null; // tenta de novo na próxima chamada
      throw e;
    });
  await tabelas;
  return sql;
}

const configurado = () => !!process.env.DATABASE_URL && (process.env.SENHA_APP || '').length >= SENHA_MINIMA;
const resumo = (s) => createHash('sha256').update(String(s)).digest();
export const senhaCerta = (s) => timingSafeEqual(resumo(s), resumo(process.env.SENHA_APP));

// Trocar a senha muda a assinatura e derruba todas as sessões
function assinar(texto) {
  const chave = resumo(`sessao:${process.env.SENHA_APP}:${process.env.DATABASE_URL}`);
  return createHmac('sha256', chave).update(texto).digest('base64url');
}

export function cookieDeSessao(sair = false) {
  const vence = String(Date.now() + DIAS_SESSAO * 864e5);
  const valor = sair ? '' : `${vence}.${assinar(vence)}`;
  return `sessao=${valor}; Path=/api; Max-Age=${sair ? 0 : DIAS_SESSAO * 86400}; HttpOnly; Secure; SameSite=Strict`;
}

function temSessao(request) {
  const cookie = (request.headers.get('cookie') || '').match(/(?:^|;\s*)sessao=(\d+)\.([\w-]+)/);
  if (!cookie || Number(cookie[1]) < Date.now()) return false;
  const certa = Buffer.from(assinar(cookie[1]));
  const veio = Buffer.from(cookie[2]);
  return certa.length === veio.length && timingSafeEqual(certa, veio);
}

// Envolve cada rota: confere configuração, sessão e trata erros
export const rota =
  (acao, { publica = false } = {}) =>
  async (request) => {
    if (!configurado()) return responder({ erro: 'configurar' }, 503);
    if (!publica && !temSessao(request)) return responder({ erro: 'entrar' }, 401);
    try {
      return await acao(request);
    } catch (e) {
      console.error(e);
      return responder({ erro: 'interno' }, 500);
    }
  };

export async function lerJson(request, limite) {
  if (!(request.headers.get('content-type') || '').startsWith('application/json')) return null;
  const texto = await request.text();
  if (texto.length > limite) return null;
  try {
    return JSON.parse(texto);
  } catch {
    return null;
  }
}
