import { banco, cookieDeSessao, lerJson, responder, rota } from './_comum.js';

const LISTAS = ['itens', 'cartoes', 'dividas', 'metas', 'limites', 'conf'];
const ehObjeto = (x) => !!x && typeof x === 'object' && !Array.isArray(x);
const valido = (d) => ehObjeto(d) && d.versao === 4 && LISTAS.every((l) => ehObjeto(d[l]));

export const GET = rota(async () => {
  const sql = await banco();
  const [linha] = await sql`select versao, dados from controle where id = 1`;
  // Renova a sessão a cada uso
  return responder(linha || { versao: 0, dados: null }, 200, { 'Set-Cookie': cookieDeSessao() });
});

// Só grava se o aparelho partiu da versão atual; senão ele busca, junta e tenta de novo
export const PUT = rota(async (request) => {
  const corpo = await lerJson(request, 3_000_000);
  if (!Number.isInteger(corpo?.versao) || !valido(corpo.dados)) return responder({ erro: 'formato' }, 400);
  const sql = await banco();
  const dados = JSON.stringify(corpo.dados);
  const [linha] =
    corpo.versao === 0
      ? await sql`insert into controle (id, versao, dados) values (1, 1, ${dados}::jsonb)
          on conflict (id) do nothing returning versao`
      : await sql`update controle set dados = ${dados}::jsonb, versao = versao + 1, atualizado = now()
          where id = 1 and versao = ${corpo.versao} returning versao`;
  if (!linha) return responder({ erro: 'versao' }, 409);
  // Guarda a última versão de cada dia, por 90 dias
  await sql`insert into controle_historico (dia, dados)
      select (now() at time zone 'America/Sao_Paulo')::date, dados from controle where id = 1
      on conflict (dia) do update set dados = excluded.dados`.catch((e) => console.error('histórico', e));
  await sql`delete from controle_historico where dia < now() - interval '90 days'`.catch(() => {});
  return responder({ versao: linha.versao });
});
