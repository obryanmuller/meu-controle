import { banco, responder, rota } from './_comum.js';

// Sem ?dia lista os dias guardados; com ?dia=AAAA-MM-DD devolve aquela versão
export const GET = rota(async (request) => {
  const sql = await banco();
  const dia = new URL(request.url).searchParams.get('dia');
  if (!dia) {
    const linhas = await sql`select dia::text as dia from controle_historico order by dia desc`;
    return responder({ dias: linhas.map((l) => l.dia) });
  }
  if (!/^\d{4}-\d{2}-\d{2}$/.test(dia)) return responder({ erro: 'formato' }, 400);
  const [linha] = await sql`select dados from controle_historico where dia::text = ${dia}`;
  return linha ? responder(linha) : responder({ erro: 'vazio' }, 404);
});
