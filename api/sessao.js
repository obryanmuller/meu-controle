import { banco, cookieDeSessao, lerJson, responder, rota, senhaCerta } from './_comum.js';

const POR_IP = 10; // tentativas a cada 15 minutos
const NO_TOTAL = 100; // tentativas por hora, somando todo mundo

// Entrar
export const POST = rota(
  async (request) => {
    const corpo = await lerJson(request, 2000);
    if (typeof corpo?.senha !== 'string') return responder({ erro: 'senha' }, 400);
    const sql = await banco();
    const ip =
      request.headers.get('x-real-ip') || (request.headers.get('x-forwarded-for') || '?').split(',')[0];
    // Registra antes de conferir, pra várias tentativas ao mesmo tempo também contarem
    await sql`insert into controle_tentativas (ip) values (${ip})`;
    const [n] = await sql`select
        count(*) filter (where ip = ${ip} and quando > now() - interval '15 minutes')::int as ip,
        count(*) filter (where quando > now() - interval '1 hour')::int as total
      from controle_tentativas`;
    if (n.ip > POR_IP || n.total > NO_TOTAL) return responder({ erro: 'espere' }, 429);
    if (!senhaCerta(corpo.senha)) return responder({ erro: 'senha' }, 401);
    await sql`delete from controle_tentativas where ip = ${ip} or quando < now() - interval '1 day'`;
    return responder({ ok: true }, 200, { 'Set-Cookie': cookieDeSessao() });
  },
  { publica: true },
);

// Sair
export const DELETE = rota(async () => responder({ ok: true }, 200, { 'Set-Cookie': cookieDeSessao(true) }), {
  publica: true,
});
