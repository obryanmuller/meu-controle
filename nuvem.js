// Sincroniza os dados do aparelho com a API. O aparelho sempre funciona sozinho:
// a nuvem recebe as mudanças quando dá, e o que mudou nos dois lados é juntado.
window.Nuvem = (function () {
  'use strict';

  const CHAVE = 'meu_controle_nuvem'; // { versao, base }: última cópia igual à da nuvem
  const ehObjeto = (x) => !!x && typeof x === 'object' && !Array.isArray(x);

  // Compara sem depender da ordem das chaves
  function igual(a, b) {
    if (a === b) return true;
    if (!ehObjeto(a) || !ehObjeto(b)) return false;
    const ka = Object.keys(a);
    return ka.length === Object.keys(b).length && ka.every((k) => k in b && igual(a[k], b[k]));
  }

  // Junta três versões: a base comum, a do aparelho e a da nuvem
  function juntar(base, aqui, la) {
    if (igual(aqui, la) || igual(base, la)) return aqui;
    if (igual(base, aqui)) return la;
    if (aqui === undefined) return la; // apagado num lado e mudado no outro: fica o mudado
    if (la === undefined || !ehObjeto(aqui) || !ehObjeto(la)) return aqui;
    const b = ehObjeto(base) ? base : {},
      r = {};
    new Set([...Object.keys(la), ...Object.keys(aqui)]).forEach((k) => {
      const v = juntar(b[k], aqui[k], la[k]);
      if (v !== undefined) r[k] = v;
    });
    return r;
  }

  const lerBase = () => {
    try {
      return JSON.parse(localStorage.getItem(CHAVE));
    } catch (e) {
      return null;
    }
  };
  const guardarBase = (versao, base) => localStorage.setItem(CHAVE, JSON.stringify({ versao, base }));
  const esquecer = () => localStorage.removeItem(CHAVE);

  let app; // { ler, aplicar, vazio, mudouEstado, primeiraVez }
  let estado = 'local';
  let rodando = null;
  let denovo = false;
  let espera;

  function mudarEstado(novo) {
    if (estado === novo) return;
    estado = novo;
    app.mudouEstado(novo);
  }

  async function chamar(caminho, metodo = 'GET', corpo) {
    const r = await fetch('/api/' + caminho, {
      method: metodo,
      headers: corpo ? { 'Content-Type': 'application/json' } : {},
      body: corpo && JSON.stringify(corpo),
      cache: 'no-store',
      signal: AbortSignal.timeout(20000),
    });
    let dados = null;
    try {
      dados = await r.json();
    } catch (e) {
      // resposta que não veio da API
    }
    return { status: r.status, dados };
  }

  function estadoDaFalha(r) {
    if (r.status === 401) return 'entrar';
    if (r.status === 503 && r.dados?.erro === 'configurar') return 'configurar';
    if (r.status === 404 || !r.dados) return 'local';
    return 'erro';
  }

  async function rodada() {
    let escolheu = false; // pergunta uma vez só, mesmo se precisar tentar de novo
    for (let i = 0; i < 4; i++) {
      const r = await chamar('dados');
      if (r.status !== 200 || !r.dados) return estadoDaFalha(r);
      const { versao, dados: la } = r.dados;
      let guardado = lerBase();
      if (la) {
        // Primeira vez neste aparelho, com lançamentos dos dois lados
        if (!guardado && Object.keys(app.ler().itens).length && !igual(app.ler(), la) && !escolheu) {
          await app.primeiraVez(la);
          escolheu = true;
        }
        guardado = lerBase();
        const junto = juntar(guardado ? guardado.base : app.vazio(), app.ler(), la);
        if (!igual(junto, app.ler())) app.aplicar(junto);
      }
      const enviado = JSON.parse(JSON.stringify(app.ler()));
      if (la && igual(enviado, la)) {
        guardarBase(versao, la);
        return 'ok';
      }
      const p = await chamar('dados', 'PUT', { versao, dados: enviado });
      if (p.status === 200) {
        guardarBase(p.dados.versao, enviado);
        return 'ok';
      }
      if (p.status !== 409) return estadoDaFalha(p);
    }
    return 'erro';
  }

  function sincronizar() {
    clearTimeout(espera);
    if (location.protocol === 'file:') return Promise.resolve();
    if (rodando) {
      denovo = true;
      return rodando;
    }
    if (estado === 'ok') mudarEstado('salvando');
    rodando = rodada()
      .catch((e) => {
        if (e.name !== 'TypeError' && e.name !== 'TimeoutError') console.error(e);
        return e.name === 'TypeError' || e.name === 'TimeoutError' ? 'offline' : 'erro';
      })
      .then((novo) => {
        rodando = null;
        mudarEstado(novo);
        if (denovo && novo === 'ok') {
          denovo = false;
          return sincronizar();
        }
        denovo = false;
        if (novo === 'offline' || novo === 'erro') espera = setTimeout(sincronizar, 60000);
      });
    return rodando;
  }

  // Chamado a cada mudança: espera um instante pra juntar toques seguidos
  function avisarMudanca() {
    if (['local', 'configurar', 'entrar'].includes(estado)) return;
    mudarEstado('salvando');
    clearTimeout(espera);
    espera = setTimeout(sincronizar, 700);
  }

  async function entrar(senha) {
    const r = await chamar('sessao', 'POST', { senha });
    if (r.status === 200) await sincronizar();
    return r.status;
  }

  async function sair() {
    const r = await chamar('sessao', 'DELETE');
    if (r.status !== 200) throw new Error('sair');
    esquecer();
    mudarEstado('entrar');
  }

  const pendente = () => {
    const g = lerBase();
    return !g || !igual(g.base, app.ler());
  };

  function iniciar(opcoes) {
    app = opcoes;
    addEventListener('online', sincronizar);
    document.addEventListener('visibilitychange', () => {
      if (document.visibilityState === 'visible' || (estado === 'salvando' && !rodando)) sincronizar();
    });
    return sincronizar();
  }

  return {
    iniciar,
    sincronizar,
    avisarMudanca,
    entrar,
    sair,
    esquecer,
    pendente,
    juntar,
    igual,
    historico: (dia) => chamar('historico' + (dia ? '?dia=' + dia : '')),
    get estado() {
      return estado;
    },
  };
})();
