(function () {
  'use strict';

  // ── Constantes ──────────────────────────────────────────────
  const CHAVE = 'meu_controle_v4';
  const CHAVE_ANTES = 'meu_controle_antes_da_nuvem';
  const CHAVE_ANTIGA = 'fluxo_v3_credit_pro';
  const MESES = [
    'Janeiro',
    'Fevereiro',
    'Março',
    'Abril',
    'Maio',
    'Junho',
    'Julho',
    'Agosto',
    'Setembro',
    'Outubro',
    'Novembro',
    'Dezembro',
  ];
  const CICLOS = { adiantamento: 'Adiantamento', salario: 'Salário', va: 'Vale-alimentação' };
  const SECOES = [
    ['entrada', 'Entradas'],
    ['fixo', 'Gastos fixos'],
    ['saida', 'Saídas'],
    ['fatura', 'Faturas de cartão'],
  ];
  // [nome, desenho do ícone, palavras que ajudam a adivinhar a categoria]
  const CATEGORIAS = {
    casa: [
      'Casa',
      'M4 11l8-7 8 7v9H4zM10 20v-6h4v6',
      'aluguel condominio luz energia agua gas internet microondas airfryer geladeira movel moveis cadeira mesa sofa cama',
    ],
    mercado: [
      'Mercado',
      'M3 4h2l2 11h11l2-8H6M9 19h.01M16 19h.01',
      'mercado supermercado feira acougue hortifruti atacadao assai carrefour padaria costela carne',
    ],
    comida: [
      'Comer fora',
      'M7 3v18M4 3v5a3 3 0 006 0V3M17 21V3c-3 2-3 7 0 10',
      'ifood restaurante lanche pizza hamburguer lanches almoco janta pastel sorvete acai cafe bar cerveja',
    ],
    transporte: [
      'Carro e transporte',
      'M4 16v-4l2-6h12l2 6v4zM4 12h16M7 19v-3M17 19v-3',
      'uber 99 gasolina combustivel onibus metro estacionamento pedagio ipva oficina tag amortecedor amortecedores pneu pneus etanol alcool posto lavagem',
    ],
    saude: [
      'Saúde',
      'M12 20S4 15 4 9a4 4 0 018-2 4 4 0 018 2c0 6-8 11-8 11z',
      'farmacia remedio medico dentista consulta exame academia',
    ],
    roupas: [
      'Roupas',
      'M8 4L3 8l3 3 1-1v10h10V10l1 1 3-3-5-4a4 4 0 01-8 0z',
      'pernambucanas pernanbucanas caedu marisa blusa vestido bermuda renner cea riachuelo zara shein roupa camisa tenis sapato calca',
    ],
    lazer: [
      'Lazer e viagem',
      'M3 14l18-9-6 15-3-7zM12 13l9-8',
      'airbnb hotel viagem passagem cinema show jogo steam praia thermas parque urso brinquedo fliperama',
    ],
    assinaturas: [
      'Assinaturas',
      'M4 5h16v11H4zM9 20h6M11 8l4 2.5-4 2.5z',
      'netflix spotify chatgpt claude prime disney max youtube icloud meli celular assinatura',
    ],
    educacao: [
      'Educação',
      'M2 9l10-5 10 5-10 5zM6 11v5c3 3 9 3 12 0v-5',
      'curso faculdade livro escola mensalidade',
    ],
    presentes: [
      'Presentes e festas',
      'M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7c-5 0-5-4-2.500-4S12 7 12 7zM12 7c5 0 5-4 2.500-4S12 7 12 7z',
      'presente presentes aniversario batizado casamento secreto festa natal flores',
    ],
    compras: [
      'Compras e eletrônicos',
      'M5 8h14l1 12H4zM8.500 8a3.500 3.500 0 017 0',
      'camera fone celular notebook monitor teclado mouse olx amazon shopee aliexpress magalu',
    ],
    cartao: ['Cartão sem detalhe', 'M3 6h18v12H3zM3 10h18', ''],
    credito: [
      'Empréstimo e acordo',
      'M4 9l8-5 8 5zM6 9v8M12 9v8M18 9v8M4 20h16',
      'emprestimo renegociacao acordo financiamento',
    ],
    reserva: [
      'Reserva',
      'M12 4a8 8 0 100 16 8 8 0 000-16zM12 8v8M9 13l3 3 3-3',
      'reserva poupanca investimento cofre emergencia guardar',
    ],
    outros: ['Outros', 'M6 12h.01M12 12h.01M18 12h.01', ''],
  };
  const ICONE_ENTRADA = 'M12 4v14M6 12l6 6 6-6';

  // ── Utilidades ──────────────────────────────────────────────
  const $ = (id) => document.getElementById(id);
  const esc = (s) => String(s ?? '').replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
  const brl = (c) => (c / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
  const curto = (c) => Math.round(c / 100).toLocaleString('pt-BR');
  const paraCampo = (c) => (c / 100).toFixed(2).replace('.', ',');
  const novoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
  const soma = (lista, f) => lista.reduce((t, x) => t + f(x), 0);
  // Sem acento e minúsculo, com o mesmo número de letras do original
  const simples = (s) =>
    s
      .split('')
      .map((c) => c.normalize('NFD')[0].toLowerCase()[0])
      .join('');

  // Todo dinheiro é guardado em centavos inteiros
  function centavos(texto) {
    let s = String(texto).replace(/[R$\s]/g, '');
    if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
    else if (!/^\d+\.\d{1,2}$/.test(s)) s = s.replace(/\./g, '');
    return /^\d+(\.\d{1,2})?$/.test(s) ? Math.round(s * 100) : NaN;
  }

  // Meses são textos no formato AAAA-MM
  const indice = (m) => {
    const [a, b] = m.split('-').map(Number);
    return a * 12 + b - 1;
  };
  const deIndice = (i) => Math.floor(i / 12) + '-' + String((i % 12) + 1).padStart(2, '0');
  const somaMes = (m, n) => deIndice(indice(m) + n);
  const entreMeses = (a, b) => indice(b) - indice(a);
  const nomeMes = (m) => MESES[indice(m) % 12];
  const mesCurto = (m) => nomeMes(m).slice(0, 3).toLowerCase() + '/' + m.slice(2, 4);
  const mesAno = (m) => nomeMes(m).toLowerCase() + ' de ' + m.slice(0, 4);
  const mesDe = (d) => deIndice(d.getFullYear() * 12 + d.getMonth());
  const mesDoCalendario = () => mesDe(new Date());
  // O mês do usuário vira no dia em que ele recebe: do dia D.conf.virada em diante já é o mês seguinte.
  // Virada 1 segue o calendário.
  function mesAtual() {
    const m = mesDoCalendario(),
      v = D.conf.virada;
    return v > 1 && new Date().getDate() >= diaNoMes(v, m) ? somaMes(m, 1) : m;
  }
  const diaNoMes = (dia, m) => Math.min(dia, new Date(+m.slice(0, 4), +m.slice(5), 0).getDate());

  // ── Dados ───────────────────────────────────────────────────
  const vazio = () => ({
    versao: 4,
    itens: {},
    cartoes: {},
    dividas: {},
    metas: {},
    limites: {},
    conf: { ciclo: 'salario', tema: '', virada: 25 },
  });
  let D = vazio();
  let mes = mesAtual();
  let ultimoAtual = mes; // pra saber se a tela estava no mês atual quando ele virou
  let cicloVisto = ''; // aba aberta em Contas, no celular
  let catAberta = ''; // categoria aberta no painel
  let verTodas = false; // em Cartões: compras uma a uma, em vez de por categoria
  const gruposAbertos = new Set(); // categorias abertas em cada cartão
  let todasAbertas = false; // lista inteira de contas a pagar no painel
  let anterior = null; // cópia para o Desfazer
  let relogio;

  function gravar() {
    try {
      localStorage.setItem(CHAVE, JSON.stringify(D));
      return true;
    } catch (e) {
      return false;
    }
  }

  // Toda mudança passa por aqui: guarda o estado anterior, salva e redesenha
  function mudar(texto, acao) {
    const copia = JSON.stringify(D);
    acao();
    if (!gravar()) {
      D = JSON.parse(copia);
      desenhar();
      avisar('Não deu pra salvar neste navegador.');
      return;
    }
    anterior = copia;
    desenhar();
    avisar(texto, true);
    Nuvem.avisarMudanca();
  }

  function avisar(texto, podeDesfazer) {
    $('aviso-texto').textContent = texto;
    $('desfazer').hidden = !podeDesfazer;
    $('aviso').hidden = false;
    clearTimeout(relogio);
    relogio = setTimeout(() => {
      $('aviso').hidden = true;
    }, 7000);
  }

  // Traz os dados da versão antiga (Fluxo). A chave antiga não é apagada.
  function migrar(v) {
    const d = vazio(),
      agora = mesDoCalendario(),
      cent = (n) => Math.round((Number(n) || 0) * 100);
    const converte = (k) => {
      const [m, a] = k.split('-').map(Number);
      return deIndice(a * 12 + m);
    };
    let ord = 1;
    const nova = (dados) => {
      d.itens[novoId() + ord] = Object.assign({ ord: ord++, rep: 'unica' }, dados);
    };
    const compras = v.compras || [],
      cartoes = v.cartoes || [];
    const inicio = compras
      .map((c) => mesDe(new Date(c.data)))
      .concat(agora)
      .sort()[0];
    cartoes.forEach((c) => {
      d.cartoes[c.id] = {
        nome: c.nome,
        ciclo: 'salario',
        fecha: c.diaFechamento || 0,
        vence: c.diaVencimento || 0,
        pagas: {},
        faturas: {},
        ord: ord++,
      };
      for (let m = inicio; m < agora; m = somaMes(m, 1)) d.cartoes[c.id].pagas[m] = true;
      Object.entries(c.faturasIniciais || {}).forEach(([k, valor]) => {
        const m = converte(k);
        if (m < agora) d.cartoes[c.id].pagas[m] = true;
        nova({
          mes: m,
          tipo: 'saida',
          ciclo: 'salario',
          cartao: c.id,
          cat: 'cartao',
          nome: 'Fatura importada',
          desde: { [m]: cent(valor) },
        });
      });
    });
    if (v.salario)
      nova({
        mes: inicio,
        tipo: 'entrada',
        ciclo: 'salario',
        nome: 'Salário',
        rep: 'mensal',
        desde: { [inicio]: cent(v.salario) },
      });
    if (v.va)
      nova({
        mes: inicio,
        tipo: 'entrada',
        ciclo: 'va',
        nome: 'Vale-alimentação',
        rep: 'mensal',
        desde: { [inicio]: cent(v.va) },
      });
    const vistos = new Set();
    compras
      .slice()
      .sort((a, b) => new Date(a.data) - new Date(b.data))
      .forEach((c) => {
        if (c.compraOriginalId) {
          if (vistos.has(c.compraOriginalId)) return;
          vistos.add(c.compraOriginalId);
        }
        const m = mesDe(new Date(c.data)),
          nome = String(c.nome).replace(/ \(\d+\/\d+\)$/, '');
        const p = c.parcelamento || { total: 1, atual: 1 },
          noCartao = !!d.cartoes[c.metodo];
        const item = {
          mes: m,
          tipo: 'saida',
          ciclo: c.metodo === 'va' ? 'va' : 'salario',
          nome,
          desde: { [m]: cent(c.valor) },
        };
        item.cat = c.isGastoLivre || c.categoria === 'lazer' ? 'lazer' : adivinhar(nome, d);
        if (noCartao) item.cartao = c.metodo;
        else item.pagos = { [m]: true };
        if (p.total > 1) Object.assign(item, { rep: 'parcela', parcela: p.atual, total: p.total });
        nova(item);
      });
    const aportes = Object.entries(v.aportesReserva || {});
    if (v.reserva || aportes.length) {
      d.metas.cofre = {
        nome: 'Cofre',
        alvo: 0,
        inicial: Math.max(0, cent(v.reserva) - soma(aportes, (a) => cent(a[1]))),
        ord: 1,
      };
      aportes.forEach(([k, valor]) => {
        const m = converte(k);
        nova({
          mes: m,
          tipo: 'saida',
          ciclo: 'salario',
          cat: 'reserva',
          meta: 'cofre',
          nome: 'Guardado: Cofre',
          desde: { [m]: cent(valor) },
          pagos: { [m]: true },
        });
      });
    }
    if (v.orcamentoLazer) d.limites.lazer = cent(v.orcamentoLazer);
    return d;
  }

  function lerCopia(texto) {
    const d = JSON.parse(texto);
    if (!d || d.versao !== 4 || typeof d.itens !== 'object') throw new Error('formato');
    const base = vazio();
    return Object.assign(base, d, { conf: Object.assign(base.conf, d.conf) });
  }

  function carregar() {
    try {
      const salvo = localStorage.getItem(CHAVE);
      if (salvo) {
        D = lerCopia(salvo);
        return;
      }
      Nuvem.esquecer(); // sem dados aqui: recomeça da nuvem, em vez de parecer que tudo foi apagado
      const antigo = JSON.parse(localStorage.getItem(CHAVE_ANTIGA));
      if (
        antigo &&
        ((antigo.compras || []).length ||
          (antigo.cartoes || []).length ||
          antigo.salario ||
          antigo.va ||
          antigo.reserva)
      ) {
        D = migrar(antigo);
        gravar();
        avisar('Trouxe os dados da versão antiga.');
      }
    } catch (e) {
      Nuvem.esquecer();
      console.warn('Não consegui ler os dados salvos.', e);
    }
  }

  // ── Regras do mês ───────────────────────────────────────────
  const parcelaEm = (i, m) => i.parcela + entreMeses(i.mes, m);
  const ultimoMes = (i) => somaMes(i.mes, i.total - i.parcela);
  function categoria(i) {
    if (i.cat && i.cat !== 'outros' && CATEGORIAS[i.cat]) return i.cat;
    // "Reserva" lançada sem categoria: todo mês, ou só com esse nome
    const n = simples(i.nome).trim();
    const ehReserva = i.tipo !== 'entrada' && !i.cartao && /^(reserva|poupanca)\b/.test(n);
    return ehReserva && (i.rep !== 'unica' || !n.includes(' ')) ? 'reserva' : 'outros';
  }

  function valeEm(i, m) {
    if (m < i.mes || (i.pula && i.pula[m]) || (i.fim && m > i.fim)) return false;
    if (i.rep === 'unica') return m === i.mes;
    if (i.rep === 'parcela') {
      const k = parcelaEm(i, m);
      return k >= 1 && k <= i.total;
    }
    return true;
  }

  // `so` guarda valores de um mês só; `desde` guarda o valor a partir de cada mês
  function valorEm(i, m) {
    if (i.so && i.so[m] != null) return i.so[m];
    let v = 0;
    Object.keys(i.desde)
      .sort()
      .forEach((k, n) => {
        if (k <= m || n === 0) v = i.desde[k];
      });
    return v;
  }

  const pagoEm = (i, m) => !!(i.cartao ? D.cartoes[i.cartao]?.pagas?.[m] : i.pagos?.[m]);
  const itensDoMes = (m) =>
    Object.entries(D.itens)
      .filter(([, i]) => valeEm(i, m))
      .map(([id, i]) => ({ id, i, v: valorEm(i, m), pago: pagoEm(i, m) }))
      .sort((a, b) => a.i.ord - b.i.ord);

  // O total informado já inclui as compras lançadas: a diferença aparece como "não detalhado"
  function fatura(id, m) {
    const compras = itensDoMes(m).filter((x) => x.i.cartao === id),
      somadas = soma(compras, (x) => x.v);
    const total = Math.max(D.cartoes[id].faturas?.[m] || 0, somadas);
    return { compras, total, resto: total - somadas };
  }

  // Linhas que o usuário paga no mês: contas avulsas e uma linha por fatura
  function linhasDoMes(m) {
    const linhas = itensDoMes(m).filter((x) => !x.i.cartao);
    Object.entries(D.cartoes)
      .sort((a, b) => a[1].ord - b[1].ord)
      .forEach(([id, c]) => {
        const f = fatura(id, m);
        if (f.total)
          linhas.push({
            id,
            fatura: true,
            v: f.total,
            pago: !!c.pagas?.[m],
            i: { tipo: 'fatura', nome: 'Fatura ' + c.nome, ciclo: c.ciclo, venc: c.vence, cat: 'cartao' },
          });
      });
    return linhas;
  }

  const ehGasto = (x) => x.i.tipo !== 'entrada';
  function resumo(linhas) {
    const entrou = soma(
      linhas.filter((x) => !ehGasto(x)),
      (x) => x.v,
    );
    const pago = soma(
      linhas.filter((x) => ehGasto(x) && x.pago),
      (x) => x.v,
    );
    const falta = soma(
      linhas.filter((x) => ehGasto(x) && !x.pago),
      (x) => x.v,
    );
    return { entrou, pago, falta, sobra: entrou - pago - falta };
  }
  const semVale = (linhas) => linhas.filter((x) => x.i.ciclo !== 'va');

  // Gasto avulso: o que não se repete sozinho nos próximos meses. Reserva não entra
  function avulsos(m) {
    const itens = itensDoMes(m).filter(
      (x) => ehGasto(x) && x.i.rep === 'unica' && x.i.ciclo !== 'va' && !destino(x.i),
    );
    const restos = soma(Object.keys(D.cartoes), (id) => fatura(id, m).resto);
    return { total: soma(itens, (x) => x.v) + restos, vale: itens.length >= 5 || restos > 0 };
  }

  // Média de avulsos pra estimar o mês m: até 3 meses fechados, ou o mês em andamento se ainda não houver
  function mediaAvulsos(m) {
    const agora = mesAtual(),
      fechados = [];
    for (let n = 1; n <= 12 && fechados.length < 3; n++) {
      const a = avulsos(somaMes(agora, -n));
      if (a.vale) fechados.push(a.total);
    }
    const media = fechados.length ? Math.round(soma(fechados, (v) => v) / fechados.length) : 0;
    const andamento = m > agora ? avulsos(agora) : { vale: false };
    return andamento.vale ? Math.max(media, andamento.total) : media;
  }

  // Quanto da sobra ainda costuma ir embora em gasto avulso. Só do mês atual em diante
  const aindaVai = (m) => (m < mesAtual() ? 0 : Math.max(0, mediaAvulsos(m) - avulsos(m).total));

  function porCategoria(m) {
    const t = {};
    const por = (c, v) => {
      if (v) t[c] = (t[c] || 0) + v;
    };
    itensDoMes(m)
      .filter(ehGasto)
      .forEach((x) => por(categoria(x.i), x.v));
    Object.keys(D.cartoes).forEach((id) => por('cartao', fatura(id, m).resto));
    return t;
  }

  // Pra qual meta vai o dinheiro deste lançamento: o id dela, SOLTA (reserva sem meta) ou '' se não é reserva
  const SOLTA = 'solta';
  function destino(i) {
    if (i.tipo === 'entrada' || i.cartao || (!i.meta && categoria(i) !== 'reserva')) return '';
    return D.metas[i.meta] ? i.meta : SOLTA;
  }
  // Conta só o que foi marcado como pago, mês a mês
  const guardado = (id) =>
    (D.metas[id]?.inicial || 0) +
    soma(
      Object.values(D.itens).filter((i) => destino(i) === id),
      (i) =>
        soma(
          Object.keys(i.pagos || {}).filter((m) => i.pagos[m] && valeEm(i, m)),
          (m) => valorEm(i, m),
        ),
    );
  const guardadoTotal = () => soma(Object.keys(D.metas).concat(SOLTA), guardado);
  const faltaGuardar = (id) =>
    soma(
      itensDoMes(mes).filter((x) => destino(x.i) === id && !x.pago),
      (x) => x.v,
    );

  function parcelasAbertas() {
    return Object.entries(D.itens)
      .filter(([, i]) => i.rep === 'parcela')
      .map(([id, i]) => {
        let falta = 0,
          n = 0;
        for (let m = mes > i.mes ? mes : i.mes; m <= ultimoMes(i); m = somaMes(m, 1))
          if (valeEm(i, m) && !pagoEm(i, m)) {
            falta += valorEm(i, m);
            n++;
          }
        return { id, i, falta, n };
      })
      .filter((x) => x.n)
      .sort((a, b) => indice(ultimoMes(a.i)) - indice(ultimoMes(b.i)));
  }

  function vencimento(x) {
    if (!x.i.venc) return { texto: '', urgente: false };
    const dia = diaNoMes(x.i.venc, mes),
      h = new Date();
    const faltam = Math.round(
      (new Date(+mes.slice(0, 4), +mes.slice(5) - 1, dia) -
        new Date(h.getFullYear(), h.getMonth(), h.getDate())) /
        864e5,
    );
    if (x.pago || faltam > 1) return { texto: 'vence dia ' + dia, urgente: false };
    return {
      texto: faltam < 0 ? 'venceu dia ' + dia : faltam === 0 ? 'vence hoje' : 'vence amanhã',
      urgente: true,
      atrasada: faltam < 0,
    };
  }

  // Em qual fatura cai uma compra feita hoje
  function faturaDeHoje(c) {
    // Só escolhe a fatura quando a tela está no mês de agora; em outro mês, vale o que está na tela
    if (mes !== mesAtual() && mes !== mesDoCalendario()) return mes;
    let m = c.fecha ? mesDoCalendario() : mesAtual();
    if (c.fecha) {
      if (new Date().getDate() >= diaNoMes(c.fecha, m)) m = somaMes(m, 1);
      if (c.vence && c.vence <= c.fecha) m = somaMes(m, 1);
    }
    while (c.pagas?.[m]) m = somaMes(m, 1); // fatura já paga não recebe compra nova
    return m;
  }

  // ── Lançamento rápido ───────────────────────────────────────
  function adivinhar(nome, dados = D) {
    const n = simples(nome).trim();
    const igual = Object.values(dados.itens)
      .filter((i) => i.cat && simples(i.nome).trim() === n)
      .pop();
    if (igual) return categoria(igual);
    // "Mercado Livre" é loja, não supermercado
    const loja = /mercado (livre|pago)/.test(n);
    const palavras = n.replace(/mercado (livre|pago)/g, ' ').split(/[^a-z0-9]+/);
    return (
      Object.keys(CATEGORIAS).find((c) =>
        CATEGORIAS[c][2].split(' ').some((p) => p && palavras.includes(p)),
      ) || (loja ? 'compras' : 'outros')
    );
  }

  // "mercado 85,90", "tenis 300 3x nubank", "airfryer 40 8/11", "netflix 40 todo mes", "recebi 200 freela"
  function interpretar(texto) {
    let s = texto.replace(/,(?!\d)/g, ' ').trim(); // vírgula só vale dentro de número
    const tira = (re) => {
      const m = simples(s).match(re);
      if (m) s = s.slice(0, m.index) + ' ' + s.slice(m.index + m[0].length);
      return m;
    };
    const r = { tipo: 'saida', rep: 'unica', ciclo: $('rciclo').value };
    const seguro = (t) => t.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    tira(/^(gastei|paguei|comprei|lancar?|adicionar?|colocar?|mandar?|botar?)\b/);
    const pagamento = tira(/\b(?:no|do|pelo)\s+(adiantamento|salario|va|vale)\b/) || tira(/\b(va)\b/);
    if (pagamento) r.ciclo = pagamento[1].startsWith('va') ? 'va' : pagamento[1];
    if (tira(/^(\+|recebi\b|ganhei\b)/)) r.tipo = 'entrada';
    const ehFatura = r.tipo !== 'entrada' && /^fatura\b/.test(simples(s));
    if (r.tipo !== 'entrada') {
      const cartoes = Object.entries(D.cartoes).sort((a, b) => b[1].nome.length - a[1].nome.length);
      for (const [id, c] of cartoes)
        if (
          tira(
            new RegExp(
              '(?:\\b(?:no|do|na|pelo)\\s+)?(?:\\bcartao\\s+)?(?:\\bd[oa]\\s+)?(?<![a-z0-9])' +
                seguro(simples(c.nome)) +
                '(?![a-z0-9])',
            ),
          )
        ) {
          r.cartao = id;
          break;
        }
    }
    if (tira(/\b(todo mes|mensal|por mes)\b/)) r.rep = 'mensal';
    if (tira(/\b(a pagar|nao pago|pendente)\b/)) r.aberto = true;
    const cada = tira(/\b(\d{1,2})\s*x\s*(?:de\s+)?(?:r\$\s*)?(\d[\d.]*(?:,\d{1,2})?)/);
    const andamento = !cada && tira(/\b(\d{1,3})\s*\/\s*(\d{1,3})\b/);
    const vezes = !cada && !andamento && tira(/\b(\d{1,2})\s*x\b/);
    if (cada) {
      r.valor = centavos(cada[2]);
      r.parcela = 1;
      r.total = +cada[1];
    } else {
      const numeros = [...simples(s).matchAll(/(?:r\$\s*)?(?<![a-z0-9])\d[\d.]*(?:,\d{1,2})?(?![a-z0-9])/g)];
      // Com mais de um número, vale o que tem R$ ou "reais", depois o que tem centavos, depois o último
      const ehDinheiro = (m) =>
        m[0].startsWith('r$') || /^\s*(reais|reias|real|conto)/.test(simples(s).slice(m.index + m[0].length));
      const n = numeros.find(ehDinheiro) || numeros.filter((m) => m[0].includes(',')).pop() || numeros.pop();
      if (!n) return { erro: s ? 'Falta o valor. Exemplo: mercado 85,90' : '' };
      s = s.slice(0, n.index) + ' ' + s.slice(n.index + n[0].length);
      r.valor = centavos(n[0].replace(/^r\$/, ''));
      if (andamento) {
        r.parcela = +andamento[1];
        r.total = +andamento[2];
      }
      if (vezes) {
        Object.assign(r, dividir(r.valor, +vezes[1]));
      }
    }
    if (!(r.valor > 0)) return { erro: 'Confira o valor.' };
    if (r.total) {
      if (r.parcela < 1 || r.parcela > r.total) return { erro: 'Confira a parcela.' };
      r.rep = r.total > 1 ? 'parcela' : 'unica';
    }
    if (ehFatura && r.cartao) return { fatura: true, cartao: r.cartao, valor: r.valor };
    tira(/\b(reais|reias|real|contos?)\b/);
    tira(/\b(no|em|com)\s+(pix|dinheiro|debito|credito)\b/);
    s = s
      .replace(/\s+/g, ' ')
      .replace(/^\s*(de|da|do|com|em|no|na)\s+/i, '')
      .replace(/\s+(de|da|do|com|em|no|na|r\$)?\s*$/i, '')
      .trim();
    if (!s) return { erro: 'Falta dizer o que foi. Exemplo: mercado 85,90' };
    r.nome = s[0].toUpperCase() + s.slice(1);
    const renda = !r.cartao && simples(r.nome).match(/^(salario|adiantamento|vale)\b/);
    if (renda) {
      r.tipo = 'entrada';
      r.ciclo = renda[1] === 'vale' ? 'va' : renda[1];
    }
    if (r.tipo !== 'entrada') {
      r.cat = adivinhar(r.nome);
      if (r.rep !== 'unica') r.tipo = 'fixo';
    }
    if (r.cartao) r.ciclo = D.cartoes[r.cartao].ciclo;
    r.mes = r.cartao ? faturaDeHoje(D.cartoes[r.cartao]) : mes;
    r.pago = r.tipo === 'saida' && !r.cartao && !r.aberto;
    return r;
  }

  // O que o app entendeu da frase, já em HTML
  function previaDe(texto) {
    const r = interpretar(texto);
    if (r.erro !== undefined) return esc(r.erro);
    if (r.fatura)
      return `<b>Fatura ${esc(D.cartoes[r.cartao].nome)}</b> de ${mesAno(mes)}, total de <b>${brl(r.valor)}</b>`;
    const p = [];
    if (r.rep === 'parcela') p.push(`parcela ${r.parcela} de ${r.total}`);
    if (r.rep === 'mensal') p.push('todo mês');
    p.push(r.tipo === 'entrada' ? 'entrada' : CATEGORIAS[r.cat][0]);
    p.push(r.cartao ? `${D.cartoes[r.cartao].nome}, fatura de ${mesAno(r.mes)}` : CICLOS[r.ciclo]);
    if (r.tipo !== 'entrada' && !r.cartao) p.push(r.pago ? 'já pago' : 'a pagar');
    if (r.cartao && fatura(r.cartao, r.mes).resto >= r.valor) p.push('já dentro do total informado');
    return `<b>${esc(r.nome)}, ${brl(r.valor)}</b> ${esc(p.join(' · '))}`;
  }

  function previa() {
    const texto = $('rtexto').value.trim();
    if (texto) $('rprevia').innerHTML = previaDe(texto);
    else
      $('rprevia').textContent =
        'Também entende: tênis 300 3x nubank, airfryer 40 8/11, internet 100 todo mês, recebi 200 freela.';
  }

  // Grava um lançamento já interpretado, venha ele do texto ou da janela do celular
  function criar(r) {
    mudar(r.mes === mes ? 'Lançado.' : `Lançado em ${mesAno(r.mes)}.`, () => {
      const i = {
        mes: r.mes,
        tipo: r.tipo,
        ciclo: r.ciclo,
        nome: r.nome,
        rep: r.rep,
        desde: { [r.mes]: r.valor },
        ord: Date.now(),
      };
      if (r.cat) i.cat = r.cat;
      if (r.cartao) i.cartao = r.cartao;
      if (r.pago) i.pagos = { [r.mes]: true };
      if (r.rep === 'parcela') {
        i.parcela = r.parcela;
        i.total = r.total;
        if (r.primeira && r.primeira !== r.valor) i.so = { [r.mes]: r.primeira };
      }
      D.itens[novoId()] = i;
      if (!r.cartao && r.ciclo !== 'va') D.conf.ciclo = r.ciclo;
    });
  }

  // Divide o total da compra; os centavos que sobram vão na primeira parcela
  function dividir(total, vezes) {
    const valor = Math.floor(total / Math.max(1, vezes));
    return { valor, primeira: total - valor * (vezes - 1), parcela: 1, total: vezes };
  }

  // Lança a frase. Devolve a mensagem de erro, ou '' se deu certo
  function lancarFrase(texto) {
    const r = interpretar(texto);
    if (r.erro !== undefined) return r.erro || 'Escreva o que foi e o valor. Exemplo: mercado 85,90';
    if (r.fatura)
      mudar('Total da fatura salvo.', () => {
        const c = D.cartoes[r.cartao];
        c.faturas = Object.assign({}, c.faturas, { [mes]: r.valor });
      });
    else criar(r);
    return '';
  }

  function lancarRapido() {
    const erro = lancarFrase($('rtexto').value);
    if (erro) $('rprevia').textContent = erro;
    else {
      $('rtexto').value = '';
      previa();
    }
    $('rtexto').focus();
  }

  // ── Lançar no celular ───────────────────────────────────────
  const marcado = (nome) => document.querySelector(`input[name="${nome}"]:checked`)?.value;
  const marcar = (nome, valor) =>
    document.querySelectorAll(`input[name="${nome}"]`).forEach((e) => {
      e.checked = e.value === valor;
    });
  const fichas = (nome, pares, valor) =>
    pares
      .map(
        ([v, t]) =>
          `<label class="ficha"><input type="radio" name="${nome}" value="${esc(v)}" ${v === valor ? 'checked' : ''}><span>${esc(t)}</span></label>`,
      )
      .join('');

  // Os nomes que mais aparecem nos seus gastos avulsos, completados com exemplos comuns
  function sugestoes() {
    const vezes = {};
    Object.values(D.itens)
      .filter((i) => i.tipo === 'saida' && !i.meta && i.rep === 'unica')
      .forEach((i) => {
        const s = (vezes['_' + simples(i.nome)] = vezes['_' + simples(i.nome)] || { nome: i.nome, n: 0 });
        s.n++;
      });
    const usados = Object.values(vezes)
      .sort((a, b) => b.n - a.n)
      .map((s) => s.nome);
    const comuns = ['Mercado', 'Almoço', 'Uber', 'Gasolina', 'Farmácia', 'Padaria'].filter(
      (n) => !vezes['_' + simples(n)],
    );
    return usados.concat(comuns).slice(0, 6);
  }

  function lerLancar() {
    const tipo = marcado('q-tipo'),
      meio = marcado('q-meio') || 'pix',
      v = centavos($('q-valor').value),
      nome = $('q-nome').value.trim();
    const r = { tipo, nome, valor: v, rep: 'unica', mes, ciclo: marcado('q-ciclo') || D.conf.ciclo };
    if (tipo === 'entrada') return r;
    r.cat = adivinhar(nome);
    if (meio === 'va') r.ciclo = 'va';
    else if (meio !== 'pix') {
      const c = D.cartoes[meio],
        n = +$('q-vezes').value;
      Object.assign(r, { cartao: meio, ciclo: c.ciclo, mes: faturaDeHoje(c) });
      if (n > 1) Object.assign(r, { rep: 'parcela', tipo: 'fixo' }, dividir(v, n));
    }
    r.pago = !r.cartao && (meio === 'va' || !$('q-aberto').checked);
    return r;
  }

  function ajustarLancar() {
    // Com a frase preenchida, ela decide tudo: os campos somem e fica só a prévia
    const frase = $('q-frase').value.trim();
    $('q-campos').hidden = !!frase;
    $('q-previa').hidden = !frase;
    if (frase) $('q-previa').innerHTML = previaDe(frase);
    $('dlg-lancar').querySelector('.erro').hidden = true;
    const entrada = marcado('q-tipo') === 'entrada',
      meio = marcado('q-meio'),
      noCartao = !entrada && !!D.cartoes[meio];
    $('q-cx-meio').hidden = entrada;
    $('q-sugestoes').hidden = entrada;
    $('q-cx-ciclo').hidden = !entrada && meio !== 'pix';
    $('q-rot-ciclo').textContent = entrada ? 'Entra em' : 'Sai do';
    $('q-cx-vezes').hidden = !noCartao;
    $('q-cx-aberto').hidden = entrada || meio !== 'pix';
    const r = lerLancar(),
      p = [];
    if (r.valor > 0 && r.rep === 'parcela') p.push(`${r.total}x de ${brl(r.valor)}`);
    if (r.cartao) p.push('entra na fatura de ' + mesAno(r.mes));
    if (r.cat && r.nome) p.push('categoria ' + CATEGORIAS[r.cat][0]);
    const texto = p.join(', ');
    $('q-resumo').textContent = texto && texto[0].toUpperCase() + texto.slice(1) + '.';
  }

  function abrirLancar(nosCampos) {
    const ultimo = Object.values(D.itens)
      .filter((i) => i.tipo === 'saida' && !i.meta)
      .sort((a, b) => b.ord - a.ord)[0];
    const temVale = Object.values(D.itens).some((i) => i.ciclo === 'va');
    const meios = [['pix', 'Pix/dinheiro']].concat(
      Object.entries(D.cartoes)
        .sort((a, b) => a[1].ord - b[1].ord)
        .map(([id, c]) => [id, c.nome]),
      temVale ? [['va', 'V.A.']] : [],
    );
    const usual = ultimo?.cartao || (ultimo?.ciclo === 'va' && 'va') || 'pix';
    abrir('dlg-lancar', null, () => {
      $('rciclo').value = D.conf.ciclo; // a frase usa o último pagamento escolhido
      $('t-lancar').textContent = 'Lançar em ' + nomeMes(mes).toLowerCase();
      $('q-meios').innerHTML = fichas('q-meio', meios, meios.some((m) => m[0] === usual) ? usual : 'pix');
      $('q-ciclos').innerHTML = fichas(
        'q-ciclo',
        Object.entries(CICLOS).filter((c) => c[0] !== 'va'),
        D.conf.ciclo === 'va' ? 'salario' : D.conf.ciclo,
      );
      $('q-sugestoes').innerHTML = sugestoes()
        .map((n) => `<button type="button" class="sugestao" data-nome="${esc(n)}">${esc(n)}</button>`)
        .join('');
      ajustarLancar();
    });
    $(nosCampos ? 'q-valor' : 'q-frase').focus();
  }

  function salvarLancar(outro) {
    const frase = $('q-frase').value.trim();
    if (frase) {
      const erro = lancarFrase(frase);
      if (erro) return falha('dlg-lancar', erro);
      $('dlg-lancar').close();
      if (outro) abrirLancar();
      return;
    }
    const r = lerLancar();
    if (!(r.valor > 0)) return falha('dlg-lancar', VALOR_RUIM);
    if (!r.nome) return falha('dlg-lancar', 'Diga o que foi.');
    r.nome = r.nome[0].toUpperCase() + r.nome.slice(1);
    $('dlg-lancar').close();
    criar(r);
    if (outro) abrirLancar(true);
  }

  // ── Desenho ─────────────────────────────────────────────────
  const icone = (c) =>
    `<span class="icone"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="${CATEGORIAS[c] ? CATEGORIAS[c][1] : ICONE_ENTRADA}"/></svg></span>`;
  const barra = (v, max, passou) =>
    `<div class="barra ${passou ? 'passou' : ''}"><i style="width:${Math.min(100, (v / Math.max(max, 1)) * 100)}%"></i></div>`;

  const MAIS = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 6v12M6 12h12"/></svg>';
  // Um degrau por parcela, pra ver quantas faltam sem fazer conta
  const degraus = (pagas, total) =>
    total > 24
      ? barra(pagas, total)
      : `<span class="degraus" aria-hidden="true">${Array.from({ length: total }, (_, n) => `<i class="${n < pagas ? 'foi' : ''}"></i>`).join('')}</span>`;

  // Cor do cartão pelo nome do banco
  const BANCOS = [
    ['nubank|nu bank|^nu$', '#7a12c4'],
    ['itau', '#b34e00'],
    ['inter', '#b84a00'],
    ['santander', '#c00d0d'],
    ['bradesco', '#b80a35'],
    ['c6', '#2b2b2b'],
    ['caixa', '#00579c'],
    ['brasil|^bb$', '#1b4a9c'],
    ['mercado pago', '#00719f'],
    ['picpay', '#0c7a45'],
    ['renner|cea|riachuelo', '#a3123a'],
  ];
  const corDoBanco = (nome) =>
    (BANCOS.find((b) => new RegExp(b[0]).test(simples(nome))) || [0, '#17566e'])[1];

  // Cada tela abre com um número só, na faixa escura do topo
  function destacar(rotulo, valor, sub = '') {
    $('d-rotulo').textContent = rotulo;
    $('d-valor').textContent = brl(valor);
    $('d-sub').textContent = sub;
    $('d-sub').hidden = !sub;
  }

  function linha(x) {
    const { i } = x,
      gasto = ehGasto(x),
      venc = vencimento(x);
    const rep =
      i.rep === 'parcela' ? `${parcelaEm(i, mes)} de ${i.total}` : i.rep === 'mensal' ? 'todo mês' : '';
    const noCartao = i.cartao && location.hash !== '#cartoes' ? D.cartoes[i.cartao]?.nome : '';
    const quando =
      gasto && venc.texto
        ? `<span class="${venc.atrasada ? 'etiqueta' : venc.urgente ? 'logo' : ''}">${venc.texto}</span>`
        : '';
    const extra = [rep, noCartao && esc(noCartao)].filter(Boolean).join(', ');
    const sub = [quando, extra].filter(Boolean).join(quando && !venc.atrasada && extra ? ', ' : ' ');
    const abrir = x.fatura ? `data-ir="cartoes"` : `data-item="${esc(x.id)}"`;
    return `<div class="linha ${x.pago ? 'pago' : ''}"><button class="abrir" ${abrir} data-foco="a${esc(x.id)}">${icone(gasto ? categoria(i) : '')}<span class="desc">${esc(i.nome)}${sub ? `<small>${sub}</small>` : ''}</span><span class="num">${brl(x.v)}</span></button>${gasto && !i.cartao ? marcador(x) : ''}</div>`;
  }
  const marcador = (x) =>
    `<button class="marcar" data-pagar="${esc(x.id)}" ${x.fatura ? 'data-fat="1"' : ''} data-foco="p${esc(x.id)}" aria-pressed="${x.pago}" aria-label="${esc(x.i.nome)} pago"></button>`;

  function desenhar() {
    const foco = document.activeElement?.dataset?.foco;
    const pedida = location.hash.slice(1),
      tela = ['painel', 'contas', 'cartoes', 'dividas', 'planos'].includes(pedida) ? pedida : 'painel';
    if (D.conf.tema) document.documentElement.dataset.theme = D.conf.tema;
    else delete document.documentElement.dataset.theme;
    $('mes').textContent = nomeMes(mes) + ' ' + mes.slice(0, 4);
    $('hoje').hidden = mes === mesAtual();
    document
      .querySelectorAll('nav a')
      .forEach((a) =>
        a.hash === '#' + tela ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current'),
      );
    document.querySelectorAll('.tela').forEach((t) => {
      t.hidden = t.id !== tela;
    });
    $('d-painel').hidden = tela !== 'painel';
    document.body.dataset.tela = tela;
    $('rapido').hidden = !['painel', 'contas', 'cartoes'].includes(tela);
    ({
      painel: telaPainel,
      contas: telaContas,
      cartoes: telaCartoes,
      dividas: telaDividas,
      planos: telaPlanos,
    })[tela]();
    previa();
    if (foco)
      [...document.querySelectorAll('[data-foco]')]
        .find((e) => e.dataset.foco === foco && e.offsetParent)
        ?.focus({ preventScroll: true });
  }

  // Estimativa não tem centavos: arredonda de 10 em 10 reais
  const redondo = (c) => 'R$ ' + (Math.round(Math.abs(c) / 1000) * 10).toLocaleString('pt-BR');

  function telaPainel() {
    const todas = linhasDoMes(mes),
      linhas = semVale(todas),
      r = resumo(linhas),
      vale = resumo(todas.filter((x) => x.i.ciclo === 'va'));
    const vai = todas.length ? aindaVai(mes) : 0,
      estimada = r.sobra - vai;
    destacar(
      r.sobra < 0 ? 'Falta dinheiro no mês' : 'Sobra no mês',
      Math.abs(r.sobra),
      vai
        ? `${estimada < 0 ? 'Pode faltar' : 'Deve sobrar'} cerca de ${redondo(estimada)} com seus gastos de costume`
        : '',
    );
    $('entrou').textContent = brl(r.entrou);
    $('pago').textContent = brl(r.pago);
    $('falta').textContent = brl(r.falta);
    const fixos = soma(
      itensDoMes(mes).filter((x) => x.i.tipo === 'fixo' && x.i.ciclo !== 'va'),
      (x) => x.v,
    );
    $('fixos').textContent = r.entrou ? Math.round((fixos / r.entrou) * 100) + '% da renda' : '–';
    $('divisao').innerHTML = [
      ['pago', r.pago],
      ['falta', r.falta],
      ['sobra', Math.max(0, r.sobra)],
    ]
      .filter((p) => p[1])
      .map((p) => `<i class="cor-${p[0]}" style="flex:${p[1]} 0 0"></i>`)
      .join('');

    // Contas de meses anteriores que ficaram sem pagar
    const inicio =
      Object.values(D.itens)
        .map((i) => i.mes)
        .concat(Object.values(D.cartoes).flatMap((c) => Object.keys(c.faturas || {})))
        .sort()[0] || mes;
    const ate = mes < mesAtual() ? mes : mesAtual();
    let qtd = 0,
      valor = 0,
      primeiro = '';
    for (let m = inicio; m < ate; m = somaMes(m, 1))
      linhasDoMes(m)
        .filter((x) => ehGasto(x) && !x.pago)
        .forEach((x) => {
          qtd++;
          valor += x.v;
          primeiro = primeiro || m;
        });
    $('atras').hidden = !qtd;
    if (qtd) {
      $('atras').textContent =
        `Em aberto de meses anteriores: ${qtd} ${qtd === 1 ? 'conta' : 'contas'}, ${brl(valor)}. Ver ${nomeMes(primeiro).toLowerCase()}`;
      $('atras').dataset.mes = primeiro;
    }
    // Fora da nuvem os dados moram só neste aparelho: lembra de entrar ou copiar
    const criados = Object.values(D.itens)
      .map((i) => i.ord)
      .filter((o) => o > 1e12);
    const dias = Math.floor((Date.now() - (D.conf.copia || Math.min(Date.now(), ...criados))) / 864e5);
    const fora = Nuvem.estado === 'entrar',
      naNuvem = ['ok', 'salvando'].includes(Nuvem.estado);
    $('lembrete').hidden = !fora && (naNuvem || dias < 14);
    $('lembrete').textContent = fora
      ? 'Seus lançamentos estão só neste aparelho. Entrar pra salvar na nuvem'
      : `Faz ${dias} dias sem backup dos seus dados. Fazer backup agora`;

    const ps = parcelasAbertas(),
      metas = Object.keys(D.metas);
    const atalhos = [
      [
        'dividas',
        'Parcelas em aberto',
        soma(ps, (p) => p.falta),
        ps.length
          ? `${ps.length} ${ps.length === 1 ? 'compra' : 'compras'}, até ${mesCurto(ultimoMes(ps[ps.length - 1].i))}`
          : 'nenhuma',
      ],
      ['dividas', 'Devo aos amigos', soma(Object.values(D.dividas), (d) => d.valor), 'fora da sobra'],
      [
        'planos',
        'Guardado',
        guardadoTotal(),
        metas.length
          ? `${metas.length} ${metas.length === 1 ? 'meta' : 'metas'}`
          : guardadoTotal()
            ? 'na reserva'
            : 'criar primeira meta',
      ],
    ];
    if (vale.entrou || vale.pago || vale.falta)
      atalhos.push(['contas', 'Vale-alimentação', vale.sobra, `resta de ${brl(vale.entrou)}`]);
    $('resumos').innerHTML = atalhos
      .map(
        (c) =>
          `<a href="#${c[0]}"><span>${c[1]}<small>${c[3]}</small></span><b class="num">${brl(c[2])}</b></a>`,
      )
      .join('');

    // As que vencem antes vêm primeiro; o resto por valor
    const abertas = todas
      .filter((x) => ehGasto(x) && !x.pago)
      .sort((a, b) => (a.i.venc || 99) - (b.i.venc || 99) || b.v - a.v);
    const limite = matchMedia('(min-width: 861px)').matches ? 12 : 7;
    const cabem = todasAbertas || abertas.length <= limite ? abertas.length : limite - 1;
    $('qtd-abertas').textContent = abertas.length ? brl(soma(abertas, (x) => x.v)) : '';
    $('abertas').innerHTML =
      abertas.slice(0, cabem).map(linha).join('') ||
      `<p class="vazio">${todas.some(ehGasto) ? 'Tudo pago neste mês.' : 'Nada lançado neste mês. Comece pelo seu salário, no botão de lançar.'}</p>`;
    $('ver-abertas').hidden = abertas.length <= limite;
    $('ver-abertas').textContent = todasAbertas ? 'Mostrar menos' : `Ver as outras ${abertas.length - cabem}`;

    const cats = Object.entries(porCategoria(mes)).sort((a, b) => b[1] - a[1]),
      total = soma(cats, (c) => c[1]);
    $('categorias').innerHTML =
      cats
        .map(([c, v]) => {
          const lim = D.limites[c],
            passou = lim && v > lim;
          const sub = passou
            ? `<small class="alerta">passou ${brl(v - lim)}</small>`
            : lim
              ? `<small>${Math.round((v / lim) * 100)}% do limite</small>`
              : '';
          const aberta = c === catAberta;
          return `<button class="categoria" data-cat="${c}" aria-expanded="${aberta}" data-foco="c${c}">${icone(c)}<span class="desc">${CATEGORIAS[c][0]}${sub}</span><span class="num">${brl(v)}</span><span class="pct num">${Math.max(1, Math.round((v / total) * 100))}%</span>${barra(v, lim || cats[0][1], passou)}</button>${aberta ? detalheDaCategoria(c, v) : ''}`;
        })
        .join('') || '<p class="vazio">Nenhum gasto neste mês.</p>';

    const recuo = somaMes(mes, -2),
      de = recuo >= inicio ? recuo : inicio > mes ? mes : inicio;
    const meses = Array.from({ length: 12 }, (_, n) => {
      const m = somaMes(de, n),
        x = resumo(semVale(linhasDoMes(m)));
      const vai = x.entrou ? aindaVai(m) : 0;
      return {
        m,
        entrou: x.entrou,
        saiu: x.pago + x.falta,
        sobra: x.sobra,
        vai,
        fim: vai ? '~' + curto(Math.round((x.sobra - vai) / 1000) * 1000) : curto(x.sobra),
      };
    });
    const seis = meses.slice(0, 6),
      max = Math.max(1, ...seis.flatMap((x) => [x.entrou, x.saiu]));
    $('fluxo').innerHTML = seis
      .map(
        (x) =>
          `<button data-mes="${x.m}" data-foco="m${x.m}" ${x.m === mes ? 'aria-current="true"' : ''} data-dica="${esc(`${nomeMes(x.m)} ${x.m.slice(0, 4)}\nEntradas ${brl(x.entrou)}\nSaídas ${brl(x.saiu)}\nSobra ${brl(x.sobra)}${x.vai ? `\nCom os gastos de costume, cerca de ${x.sobra < x.vai ? '-' : ''}${redondo(x.sobra - x.vai)}` : ''}`)}" aria-label="${nomeMes(x.m)}, sobra ${brl(x.sobra)}"><div class="colunas"><i class="cor-entrada" style="height:${(x.entrou / max) * 94}%"></i><i class="cor-saida" style="height:${(x.saiu / max) * 94}%"></i></div><span>${nomeMes(x.m).slice(0, 3)}</span><small class="num">${x.fim}</small></button>`,
      )
      .join('');
    const comum = Math.max(...meses.map((x) => (x.vai ? mediaAvulsos(x.m) : 0)));
    $('nota-fluxo').textContent = comum
      ? `O valor embaixo é a sobra. Com ~, já desconta cerca de ${redondo(comum)} por mês em gastos avulsos, que é o seu costume.`
      : 'O valor embaixo de cada mês é a sobra. Os meses futuros contam só o que já está lançado.';
    $('tabela').innerHTML =
      '<tr><th>Mês</th><th>Entradas</th><th>Saídas</th><th>Sobra</th></tr>' +
      meses
        .map(
          (x) =>
            `<tr><td>${nomeMes(x.m).slice(0, 3)}/${x.m.slice(2, 4)}</td><td class="num">${curto(x.entrou)}</td><td class="num">${curto(x.saiu)}</td><td class="num">${x.fim}</td></tr>`,
        )
        .join('');
  }

  function telaContas() {
    const linhas = linhasDoMes(mes),
      busca = simples($('busca').value.trim()),
      cat = $('filtro-cat').value,
      filtrando = !!(busca || cat);
    const geral = resumo(linhas);
    destacar(
      'Falta pagar',
      geral.falta,
      geral.falta || geral.pago
        ? `${brl(geral.pago)} de ${brl(geral.pago + geral.falta)} já pagos`
        : 'Nenhuma conta neste mês',
    );
    // Filtrando, as compras de cartão também aparecem uma a uma
    const base = filtrando ? linhas.concat(itensDoMes(mes).filter((x) => x.i.cartao)) : linhas;
    const visiveis = base.filter(
      (x) => simples(x.i.nome).includes(busca) && (!cat || (ehGasto(x) && categoria(x.i) === cat)),
    );
    const ciclos = Object.keys(CICLOS).filter((c) => c !== 'va' || linhas.some((x) => x.i.ciclo === 'va'));
    if (!ciclos.includes(cicloVisto)) cicloVisto = ciclos.includes(D.conf.ciclo) ? D.conf.ciclo : ciclos[0];
    const sobraDe = (c) => resumo(linhas.filter((x) => x.i.ciclo === c)).sobra;
    // No celular aparece um pagamento por vez; na busca, todos
    $('abas').hidden = filtrando;
    $('abas').innerHTML = ciclos
      .map(
        (c) =>
          `<button role="tab" data-aba="${c}" data-foco="t${c}" aria-selected="${c === cicloVisto}">${c === 'va' ? 'V.A.' : CICLOS[c]}<small class="num">${sobraDe(c) < 0 ? 'faltam' : 'sobram'} ${brl(Math.abs(sobraDe(c)))}</small></button>`,
      )
      .join('');
    $('ciclos').innerHTML = ciclos
      .map((c) => {
        const sobra = sobraDe(c),
          aqui = visiveis.filter((x) => x.i.ciclo === c);
        const secoes = SECOES.map(([tipo, titulo]) => {
          const ls = aqui.filter((x) => x.i.tipo === tipo);
          if (!ls.length && (filtrando || tipo === 'fatura')) return '';
          const nome = { entrada: 'entrada', fixo: 'gasto fixo', saida: 'saída' }[tipo];
          const add =
            filtrando || !nome
              ? ''
              : `<button class="somar" data-novo="${tipo}" data-ciclo="${c}" aria-label="Adicionar ${nome}">${MAIS}</button>`;
          return `<div class="secao"><h3><span>${titulo}</span><span class="num">${ls.length ? brl(soma(ls, (x) => x.v)) : 'nada ainda'}</span>${add}</h3>${ls.map(linha).join('')}</div>`;
        }).join('');
        return `<div class="cartao ciclo ${filtrando || c === cicloVisto ? 'visto' : ''}"><div class="cab"><h2>${CICLOS[c]}</h2><span class="num ${sobra < 0 ? 'alerta' : 'suave'}">${sobra < 0 ? 'faltam' : 'sobram'} ${brl(Math.abs(sobra))}</span></div>${secoes || '<p class="vazio">Nada encontrado aqui.</p>'}</div>`;
      })
      .join('');
  }

  // O que entrou na categoria neste mês, com a diferença pro mês passado
  function detalheDaCategoria(c, v) {
    const antes = porCategoria(somaMes(mes, -1))[c] || 0,
      dif = v - antes,
      mesPassado = nomeMes(somaMes(mes, -1)).toLowerCase();
    const itens = itensDoMes(mes)
      .filter((x) => ehGasto(x) && categoria(x.i) === c)
      .sort((a, b) => b.v - a.v);
    const restos =
      c !== 'cartao'
        ? []
        : Object.keys(D.cartoes)
            .map((id) => [D.cartoes[id].nome, fatura(id, mes).resto])
            .filter((x) => x[1]);
    const texto = !antes
      ? ''
      : dif === 0
        ? `Igual a ${mesPassado}.`
        : `${brl(Math.abs(dif))} a ${dif > 0 ? 'mais' : 'menos'} que em ${mesPassado}.`;
    return `<div class="detalhe">${texto ? `<p class="suave">${texto}</p>` : ''}${itens.map(linha).join('')}${restos.map((x) => `<div class="linha"><span class="abrir"><span class="desc">Fatura ${esc(x[0])}<small>compras que você não detalhou</small></span><span class="num">${brl(x[1])}</span></span></div>`).join('')}<button class="link" data-limite="${c}">${D.limites[c] ? 'Mudar o limite' : 'Definir um limite por mês'}</button></div>`;
  }

  // Compras do cartão somadas por categoria, da que mais pesa pra que menos pesa
  function comprasPorCategoria(id, f) {
    const grupos = {};
    f.compras.forEach((x) => (grupos[categoria(x.i)] = grupos[categoria(x.i)] || []).push(x));
    const total = (g) => soma(g, (x) => x.v);
    const ordem = Object.entries(grupos).sort((a, b) => total(b[1]) - total(a[1])),
      maior = total(ordem[0][1]);
    return ordem
      .map(([c, g]) => {
        const chave = id + '/' + c,
          aberto = gruposAbertos.has(chave);
        return `<button class="categoria" data-grupo="${esc(chave)}" aria-expanded="${aberto}" data-foco="h${esc(chave)}">${icone(c)}<span class="desc">${CATEGORIAS[c][0]}<small>${g.length} ${g.length === 1 ? 'compra' : 'compras'}</small></span><span class="num">${brl(total(g))}</span><span class="pct num">${Math.max(1, Math.round((total(g) / f.total) * 100))}%</span>${barra(total(g), maior)}</button>${
          aberto
            ? `<div class="detalhe">${g
                .sort((a, b) => b.v - a.v)
                .map(linha)
                .join('')}</div>`
            : ''
        }`;
      })
      .join('');
  }

  function telaCartoes() {
    const ids = Object.keys(D.cartoes).sort((a, b) => D.cartoes[a].ord - D.cartoes[b].ord);
    const totais = ids.map((id) => ({ v: fatura(id, mes).total, pago: !!D.cartoes[id].pagas?.[mes] }));
    const falta = soma(
        totais.filter((t) => !t.pago),
        (t) => t.v,
      ),
      total = soma(totais, (t) => t.v);
    destacar(
      'Faturas de ' + nomeMes(mes).toLowerCase(),
      total,
      !total ? 'Nenhuma fatura neste mês' : falta ? `Falta pagar ${brl(falta)}` : 'Tudo pago',
    );
    $('lista-cartoes').innerHTML =
      ids
        .map((id) => {
          const c = D.cartoes[id],
            f = fatura(id, mes),
            e = esc(id),
            pago = !!c.pagas?.[mes];
          const venc = vencimento({ i: { venc: c.vence }, pago });
          const datas = [c.fecha && 'Fecha dia ' + c.fecha, 'sai do ' + CICLOS[c.ciclo].toLowerCase()]
            .filter(Boolean)
            .join(', ');
          const proximas = [1, 2, 3]
            .map((n) => somaMes(mes, n))
            .map((m) => [m, fatura(id, m).total])
            .filter((p) => p[1]);
          return `<div class="cartao cartao-credito">
        <button class="plastico" data-cartao="${e}" data-foco="k${e}" style="--banco:${corDoBanco(c.nome)}" aria-label="Editar cartão ${esc(c.nome)}"><span class="topo-plastico"><b>${esc(c.nome)}</b><i class="chip"></i></span><span class="numero num">${brl(f.total)}</span><span class="topo-plastico"><span>${datas[0].toUpperCase() + datas.slice(1)}</span><span>${pago && f.total ? 'Paga' : venc.texto}</span></span></button>
        <div class="acoes">${f.total ? `<button class="${pago ? 'contorno pagou' : 'principal'}" data-pagar="${e}" data-fat="1" data-foco="p${e}" aria-pressed="${pago}">${pago ? 'Paga' : 'Já paguei'}</button>` : ''}<button class="contorno" data-lista="${e}">Colar lista</button><button class="contorno" data-novo="saida" data-nocartao="${e}">+ Compra</button><button class="contorno" data-total="${e}">Informar total</button></div>
        ${f.compras.length > 3 ? `<div class="troca" role="group" aria-label="Como ver as compras"><button data-modo="categoria" aria-pressed="${!verTodas}">Por categoria</button><button data-modo="todas" aria-pressed="${verTodas}">Todas as ${f.compras.length}</button></div>` : ''}${f.compras.length > 3 && !verTodas ? comprasPorCategoria(id, f) : f.compras.map(linha).join('')}${f.resto && f.compras.length ? `<div class="linha"><span class="abrir"><span class="desc suave">Resto da fatura, sem detalhe</span><span class="num">${brl(f.resto)}</span></span></div>` : ''}
        ${proximas.length ? `<p class="suave nota">Próximas faturas: ${proximas.map((p) => `${nomeMes(p[0]).toLowerCase()} ${brl(p[1])}`).join(', ')}</p>` : ''}</div>`;
        })
        .join('') ||
      '<p class="vazio">Cadastre um cartão pra acompanhar as faturas. Dá pra detalhar as compras ou só informar o total do mês.</p>';
  }

  function telaDividas() {
    const ps = parcelasAbertas(),
      parcelado = soma(ps, (p) => p.falta),
      amigos = soma(Object.values(D.dividas), (d) => d.valor);
    destacar('Devo ao todo', parcelado + amigos, `${brl(parcelado)} em parcelas e ${brl(amigos)} aos amigos`);
    $('fim-parcelas').textContent = ps.length ? `Termina em ${mesAno(ultimoMes(ps[ps.length - 1].i))}` : '';
    $('parcelas').innerHTML =
      ps
        .map(
          ({ id, i, falta, n }) =>
            `<button class="parcela" data-item="${esc(id)}" data-foco="z${esc(id)}">${icone(categoria(i))}<span class="desc">${esc(i.nome)}<small>${brl(valorEm(i, mes))} por mês até ${mesCurto(ultimoMes(i))}${i.cartao ? ', ' + esc(D.cartoes[i.cartao].nome) : ''}</small></span><span class="num falta">${brl(falta)}<small>${n === 1 ? 'última parcela' : `faltam ${n}`}</small></span>${degraus(i.total - n, i.total)}</button>`,
        )
        .join('') || '<p class="vazio">Nenhuma compra parcelada.</p>';

    const grupos = {};
    Object.entries(D.dividas)
      .sort((a, b) => a[1].ord - b[1].ord)
      .forEach(([id, d]) => {
        (grupos['_' + d.pessoa] = grupos['_' + d.pessoa] || []).push({ id, d });
      });
    const deve = (g) => soma(g, (x) => x.d.valor);
    $('total-amigos').textContent = 'Não entra na sobra do mês';
    $('amigos').innerHTML =
      Object.values(grupos)
        .sort((a, b) => deve(b) - deve(a))
        .map((g) => {
          const p = g[0].d.pessoa;
          return `<div class="cartao amigo"><div class="cab"><span class="ident"><span class="icone redondo">${esc([...p][0].toUpperCase())}</span><b>${esc(p)}</b></span><span class="numero num">${deve(g) ? brl(deve(g)) : 'quitado'}</span></div>${g.map(({ id, d }) => `<div class="linha"><button class="abrir baixa" data-divida="${esc(id)}" data-foco="d${esc(id)}"><span class="desc">${esc(d.nome)}</span><span class="num">${brl(d.valor)}</span></button></div>`).join('')}${deve(g) > 0 ? `<button class="contorno" data-abater="${esc(p)}">Paguei uma parte</button>` : ''}</div>`;
        })
        .join('') || '<p class="vazio">Nenhuma dívida lançada.</p>';
    $('pessoas').innerHTML = Object.values(grupos)
      .map((g) => `<option value="${esc(g[0].d.pessoa)}">`)
      .join('');
  }

  function telaPlanos() {
    const metas = Object.entries(D.metas).sort((a, b) => a[1].ord - b[1].ord);
    const temSolta = Object.values(D.itens).some((i) => destino(i) === SOLTA);
    const espera = (id) =>
      faltaGuardar(id)
        ? `<p class="suave">Falta guardar ${brl(faltaGuardar(id))} em ${nomeMes(mes).toLowerCase()}. Entra quando você marcar como pago.</p>`
        : '';
    destacar(
      'Guardado',
      guardadoTotal(),
      metas.length
        ? `em ${metas.length} ${metas.length === 1 ? 'meta' : 'metas'}${temSolta ? ' e na reserva' : ''}`
        : temSolta
          ? 'na reserva'
          : 'Crie uma meta pra começar',
    );
    const reserva = !temSolta
      ? ''
      : `<div class="cartao meta"><div class="abrir">${icone('reserva')}<span class="desc">Reserva</span></div><p><span class="numero num">${brl(guardado(SOLTA))}</span></p>${espera(SOLTA)}<button class="contorno" data-guardar="${SOLTA}">Guardar dinheiro</button><button class="link" data-virar="1">Definir quanto quero juntar</button></div>`;
    $('metas').innerHTML =
      reserva +
        metas
          .map(([id, m]) => {
            const v = guardado(id),
              falta = m.alvo - v,
              n = m.ate ? Math.max(1, entreMeses(mesAtual(), m.ate) + 1) : 0;
            const texto = !m.alvo
              ? 'Sem valor alvo'
              : falta <= 0
                ? 'Meta batida'
                : !m.ate
                  ? 'Faltam ' + brl(falta)
                  : m.ate < mesAtual()
                    ? 'O prazo era ' + mesAno(m.ate)
                    : `Guarde ${brl(Math.ceil(falta / n))} por mês até ${mesAno(m.ate)}`;
            return `<div class="cartao meta"><button class="abrir" data-meta="${esc(id)}" data-foco="g${esc(id)}">${icone('reserva')}<span class="desc">${esc(m.nome)}</span>${m.alvo ? `<span class="num suave">${Math.floor((v / m.alvo) * 100)}%</span>` : ''}</button><p><span class="numero num">${brl(v)}</span>${m.alvo ? ` <span class="suave num">de ${brl(m.alvo)}</span>` : ''}</p>${m.alvo ? barra(v, m.alvo) : ''}<p class="suave">${texto}</p>${espera(id)}<button class="contorno" data-guardar="${esc(id)}">Guardar dinheiro</button></div>`;
          })
          .join('') || '<p class="vazio">Uma boa primeira meta é a reserva de emergência.</p>';
    const gasto = porCategoria(mes);
    $('limites').innerHTML =
      Object.entries(D.limites)
        .filter(([c]) => CATEGORIAS[c])
        .map(([c, lim]) => {
          const v = gasto[c] || 0,
            passou = v > lim;
          return `<button class="categoria" data-limite="${c}" data-foco="l${c}">${icone(c)}<span class="desc">${CATEGORIAS[c][0]}<small class="${passou ? 'alerta' : ''}">${passou ? `passou ${brl(v - lim)}` : `restam ${brl(lim - v)}`}</small></span><span class="num falta">${brl(v)}<small>de ${brl(lim)}</small></span>${barra(v, lim, passou)}</button>`;
        })
        .join('') || '<p class="vazio">Escolha uma categoria e quanto quer gastar nela por mês.</p>';
  }

  // ── Janelas ─────────────────────────────────────────────────
  let editando = null;
  const VALOR_RUIM = 'Confira o valor. Exemplo: 286,73';
  const opcoes = (pares) => pares.map(([v, t]) => `<option value="${esc(v)}">${esc(t)}</option>`).join('');

  function abrir(janela, id, preencher) {
    const j = $(janela);
    j.querySelector('form').reset();
    j.querySelector('.erro').hidden = true;
    editando = id || null;
    preencher();
    j.showModal();
    j.dataset.antes = preenchido(j);
  }
  const preenchido = (j) =>
    JSON.stringify(
      [...j.querySelectorAll('input, select, textarea')].map((c) =>
        /checkbox|radio/.test(c.type) ? c.checked : c.value,
      ),
    );

  // Pergunta numa janela do app. Responde 'sim', 'nao' ou '' (fechou sem escolher)
  function perguntar({ titulo, texto, sim, nao = 'Cancelar', perigo = false, obrigatoria = false }) {
    const j = $('dlg-confirmar');
    $('t-confirmar').textContent = titulo;
    $('c-texto').textContent = texto;
    $('c-sim').textContent = sim;
    $('c-sim').classList.toggle('apagar', perigo);
    $('c-nao').textContent = nao;
    j.dataset.obrigatoria = obrigatoria ? '1' : '';
    j.returnValue = '';
    return new Promise((responder) => {
      $('c-sim').onclick = () => j.close('sim');
      $('c-nao').onclick = () => j.close('nao');
      j.oncancel = (e) => {
        if (obrigatoria) e.preventDefault();
      };
      j.onclose = () => responder(j.returnValue);
      j.showModal();
      $('c-nao').focus();
    });
  }

  function falha(janela, texto) {
    const e = $(janela).querySelector('.erro');
    e.textContent = texto;
    e.hidden = false;
  }
  function aoSalvar(janela, acao) {
    $(janela).querySelector('form').onsubmit = (e) => {
      e.preventDefault();
      acao();
    };
  }
  function concluir(janela, texto, acao) {
    $(janela).close();
    mudar(texto, acao);
  }

  function ajustarItem() {
    const entrada = $('i-tipo').value === 'entrada',
      parcelado = $('i-rep').value === 'parcela',
      novo = !editando;
    const noCartao = !entrada && !!$('i-cartao').value;
    $('cx-meio').hidden = entrada;
    $('cx-ciclo').hidden = noCartao;
    $('cx-fatura').hidden = !noCartao || !novo;
    $('cx-cat').hidden = entrada;
    $('cx-venc').hidden = entrada || noCartao;
    $('cx-meta').hidden =
      entrada || noCartao || $('i-cat').value !== 'reserva' || !Object.keys(D.metas).length;
    $('cx-parcela').hidden = !parcelado;
    $('rot-valor').textContent = parcelado ? 'Valor da parcela (R$)' : 'Valor (R$)';
  }

  function abrirItem(id, padrao = {}) {
    const i = D.itens[id];
    abrir('dlg-item', id, () => {
      $('t-item').textContent = (i ? 'Editar em ' : 'Lançar em ') + nomeMes(mes).toLowerCase();
      $('i-cartao').innerHTML = opcoes(
        [['', 'Dinheiro ou Pix']].concat(Object.entries(D.cartoes).map(([c, x]) => [c, x.nome])),
      );
      $('i-tipo').value = i ? i.tipo : padrao.tipo || 'saida';
      $('i-ciclo').value = i ? i.ciclo : padrao.ciclo || D.conf.ciclo;
      $('i-cartao').value = i ? i.cartao || '' : padrao.cartao || '';
      $('i-rep').value = i ? i.rep : ['fixo', 'entrada'].includes(padrao.tipo) ? 'mensal' : 'unica';
      $('i-rep').disabled = !!i && mes !== i.mes;
      $('i-cat').value = i ? categoria(i) : 'outros';
      $('i-cat').dataset.mexeu = i ? '1' : '';
      const metas = Object.keys(D.metas);
      $('i-meta').innerHTML = opcoes(
        metas.map((m) => [m, D.metas[m].nome]).concat([[SOLTA, 'Reserva, sem meta']]),
      );
      $('i-meta').value =
        i && D.metas[i.meta] ? i.meta : metas.length === 1 && i?.meta !== SOLTA ? metas[0] : SOLTA;
      if (i) {
        $('i-valor').value = paraCampo(valorEm(i, mes));
        $('i-nome').value = i.nome;
        $('i-venc').value = i.venc || '';
        if (i.rep === 'parcela') {
          $('i-k').value = parcelaEm(i, mes);
          $('i-n').value = i.total;
        }
      } else opcoesDeFatura();
      const repete = !!i && i.rep !== 'unica';
      $('cx-escopo').hidden = !repete;
      $('cx-apagar').hidden = !i || !valeEm(i, mes);
      $('i-encerrar').hidden = !repete;
      ajustarItem();
    });
  }
  function opcoesDeFatura() {
    const c = D.cartoes[$('i-cartao').value];
    $('i-fatura').innerHTML = opcoes(
      [-1, 0, 1, 2].map((n) => somaMes(mes, n)).map((m) => [m, nomeMes(m) + ' ' + m.slice(0, 4)]),
    );
    $('i-fatura').value = c ? faturaDeHoje(c) : mes;
  }
  $('i-cartao').onchange = () => {
    opcoesDeFatura();
    ajustarItem();
  };
  $('i-rep').onchange = ajustarItem;
  $('i-tipo').onchange = () => {
    if (!editando && $('i-tipo').value === 'fixo' && $('i-rep').value === 'unica')
      $('i-rep').value = 'mensal';
    ajustarItem();
  };
  $('i-cat').onchange = () => {
    $('i-cat').dataset.mexeu = '1';
    ajustarItem();
  };
  $('i-nome').oninput = () => {
    if (!$('i-cat').dataset.mexeu) $('i-cat').value = adivinhar($('i-nome').value);
    ajustarItem();
  };

  aoSalvar('dlg-item', () => {
    const v = centavos($('i-valor').value),
      nome = $('i-nome').value.trim(),
      rep = $('i-rep').value,
      tipo = $('i-tipo').value;
    const k = +$('i-k').value,
      n = +$('i-n').value,
      venc = +$('i-venc').value,
      id = editando;
    const cartao = tipo === 'entrada' ? '' : $('i-cartao').value;
    if (!(v > 0)) return falha('dlg-item', VALOR_RUIM);
    if (!nome) return falha('dlg-item', 'Escreva uma descrição.');
    if (rep === 'parcela' && !(Number.isInteger(k) && Number.isInteger(n) && k >= 1 && n >= k))
      return falha('dlg-item', 'A parcela deste mês precisa estar entre 1 e o total.');
    // Na criação, a compra no cartão pode começar em outra fatura
    const m = !id && cartao ? $('i-fatura').value : mes;
    concluir('dlg-item', id ? 'Alterado.' : m === mes ? 'Lançado.' : `Lançado em ${mesAno(m)}.`, () => {
      const i = (id && D.itens[id]) || { mes: m, desde: {}, ord: Date.now() };
      const antes = (o) => Object.fromEntries(Object.entries(o || {}).filter(([x]) => x < m));
      if (id && i.rep !== 'unica' && $('i-so').checked) i.so = Object.assign({}, i.so, { [m]: v });
      else if (!id || valorEm(i, m) !== v) {
        i.desde = Object.assign(antes(i.desde), { [m]: v });
        i.so = antes(i.so);
      }
      Object.assign(i, { nome, tipo, rep, ciclo: cartao ? D.cartoes[cartao].ciclo : $('i-ciclo').value });
      ['cat', 'venc', 'cartao', 'parcela', 'total', 'meta'].forEach((c) => delete i[c]);
      if (tipo !== 'entrada') i.cat = $('i-cat').value;
      if (i.cat === 'reserva' && !cartao) i.meta = $('i-meta').value;
      if (cartao) i.cartao = cartao;
      else if (venc && tipo !== 'entrada') i.venc = venc;
      if (rep === 'parcela') {
        i.total = n;
        i.parcela = k - entreMeses(i.mes, m);
      }
      D.itens[id || novoId()] = i;
    });
  });
  $('i-tirar').onclick = () => {
    const id = editando;
    concluir('dlg-item', `Tirado de ${nomeMes(mes).toLowerCase()}.`, () => {
      const i = D.itens[id];
      if (i.rep === 'unica') delete D.itens[id];
      else i.pula = Object.assign({}, i.pula, { [mes]: true });
    });
  };
  $('i-encerrar').onclick = () => {
    const id = editando;
    concluir('dlg-item', 'Encerrado.', () => {
      if (mes <= D.itens[id].mes) delete D.itens[id];
      else D.itens[id].fim = somaMes(mes, -1);
    });
  };

  function abrirCartao(id) {
    const c = D.cartoes[id],
      n = Object.values(D.itens).filter((i) => i.cartao === id).length;
    abrir('dlg-cartao', id, () => {
      $('t-cartao').textContent = c ? 'Editar cartão' : 'Novo cartão';
      $('c-ciclo').value = c ? c.ciclo : 'salario';
      if (c) {
        $('c-nome').value = c.nome;
        $('c-fecha').value = c.fecha || '';
        $('c-vence').value = c.vence || '';
      }
      $('c-apagar').hidden = !c;
      $('c-apagar').textContent = n
        ? `Apagar cartão e ${n} ${n === 1 ? 'compra' : 'compras'}`
        : 'Apagar cartão';
    });
  }
  aoSalvar('dlg-cartao', () => {
    const id = editando || novoId(),
      nome = $('c-nome').value.trim();
    if (!nome) return falha('dlg-cartao', 'Dê um nome pro cartão.');
    concluir('dlg-cartao', 'Cartão salvo.', () => {
      D.cartoes[id] = Object.assign({ pagas: {}, faturas: {}, ord: Date.now() }, D.cartoes[id], {
        nome,
        ciclo: $('c-ciclo').value,
        fecha: +$('c-fecha').value,
        vence: +$('c-vence').value,
      });
      Object.values(D.itens).forEach((i) => {
        if (i.cartao === id) i.ciclo = D.cartoes[id].ciclo;
      });
    });
  });
  $('c-apagar').onclick = () => {
    const id = editando;
    concluir('dlg-cartao', 'Cartão apagado.', () => {
      delete D.cartoes[id];
      Object.keys(D.itens).forEach((k) => {
        if (D.itens[k].cartao === id) delete D.itens[k];
      });
    });
  };

  function abrirFatura(id) {
    abrir('dlg-fatura', id, () => {
      $('t-fatura').textContent = `Fatura ${D.cartoes[id].nome} de ${nomeMes(mes).toLowerCase()}`;
      const t = D.cartoes[id].faturas?.[mes];
      if (t) $('f-total').value = paraCampo(t);
    });
  }
  aoSalvar('dlg-fatura', () => {
    const id = editando,
      texto = $('f-total').value.trim(),
      v = centavos(texto),
      compras = soma(fatura(id, mes).compras, (x) => x.v);
    if (texto && !(v > 0)) return falha('dlg-fatura', VALOR_RUIM);
    if (texto && v < compras)
      return falha('dlg-fatura', `As compras lançadas já somam ${brl(compras)}. O total não pode ser menor.`);
    concluir('dlg-fatura', 'Fatura salva.', () => {
      const f = Object.assign({}, D.cartoes[id].faturas);
      if (texto) f[mes] = v;
      else delete f[mes];
      D.cartoes[id].faturas = f;
    });
  });

  function abrirDivida(id, pessoa) {
    const d = D.dividas[id];
    abrir('dlg-divida', id, () => {
      $('t-divida').textContent = d ? 'Editar dívida' : 'Lançar dívida';
      $('d-apagar').hidden = !d;
      if (d) {
        $('d-pessoa').value = d.pessoa;
        $('d-valor').value = paraCampo(Math.abs(d.valor));
        $('d-sinal').value = d.valor < 0 ? '-1' : '1';
        $('d-nome').value = d.nome;
      } else if (pessoa) {
        $('d-pessoa').value = pessoa;
        $('d-sinal').value = '-1';
        $('d-nome').value = 'Pagamento';
      }
    });
    if (pessoa) $('d-valor').focus();
  }
  aoSalvar('dlg-divida', () => {
    const id = editando || novoId(),
      v = centavos($('d-valor').value),
      pessoa = $('d-pessoa').value.trim(),
      nome = $('d-nome').value.trim();
    if (!(v > 0)) return falha('dlg-divida', VALOR_RUIM);
    if (!pessoa || !nome) return falha('dlg-divida', 'Preencha o amigo e a descrição.');
    concluir('dlg-divida', 'Salvo.', () => {
      D.dividas[id] = Object.assign({ ord: Date.now() }, D.dividas[id], {
        pessoa,
        nome,
        valor: v * +$('d-sinal').value,
      });
    });
  });
  $('d-apagar').onclick = () => {
    const id = editando;
    concluir('dlg-divida', 'Apagado.', () => {
      delete D.dividas[id];
    });
  };

  let virarMeta = false; // a meta nova recebe o que está na reserva sem meta
  function abrirMeta(id, virar = false) {
    virarMeta = virar;
    const m = D.metas[id];
    abrir('dlg-meta', id, () => {
      $('t-meta').textContent = m ? 'Editar meta' : 'Nova meta';
      $('m-apagar').hidden = !m;
      if (virar) $('m-nome').value = 'Reserva';
      $('m-mes').value = m && m.ate ? m.ate.slice(5) : '12';
      if (m) {
        $('m-nome').value = m.nome;
        $('m-alvo').value = m.alvo ? paraCampo(m.alvo) : '';
        $('m-inicial').value = m.inicial ? paraCampo(m.inicial) : '';
        $('m-ano').value = m.ate ? m.ate.slice(0, 4) : '';
      }
    });
  }
  aoSalvar('dlg-meta', () => {
    const id = editando || novoId(),
      nome = $('m-nome').value.trim(),
      ler = (c) => ($(c).value.trim() ? centavos($(c).value) : 0);
    const alvo = ler('m-alvo'),
      inicial = ler('m-inicial'),
      ano = $('m-ano').value;
    if (!nome) return falha('dlg-meta', 'Dê um nome pra meta.');
    if (!(alvo >= 0 && inicial >= 0)) return falha('dlg-meta', VALOR_RUIM);
    concluir('dlg-meta', 'Meta salva.', () => {
      const soltos = virarMeta ? Object.values(D.itens).filter((i) => destino(i) === SOLTA) : [];
      D.metas[id] = Object.assign({ ord: Date.now() }, D.metas[id], {
        nome,
        alvo,
        inicial,
        ate: ano ? ano + '-' + $('m-mes').value : '',
      });
      soltos.forEach((i) => (i.meta = id));
    });
  });
  $('m-apagar').onclick = () => {
    const id = editando;
    concluir('dlg-meta', 'Meta apagada. O que foi guardado continua na reserva.', () => {
      delete D.metas[id];
    });
  };

  aoSalvar('dlg-guardar', () => {
    const id = editando,
      v = centavos($('g-valor').value);
    if (!(v > 0)) return falha('dlg-guardar', VALOR_RUIM);
    concluir('dlg-guardar', `Guardado em ${nomeMes(mes).toLowerCase()}.`, () => {
      D.itens[novoId()] = {
        mes,
        tipo: 'saida',
        ciclo: $('g-ciclo').value,
        nome: id === SOLTA ? 'Reserva' : 'Guardado: ' + D.metas[id].nome,
        rep: 'unica',
        cat: 'reserva',
        meta: id,
        desde: { [mes]: v },
        pagos: { [mes]: true },
        ord: Date.now(),
      };
    });
  });

  function abrirLimite(c) {
    const tem = D.limites[c];
    abrir('dlg-limite', c, () => {
      $('l-apagar').hidden = !tem;
      if (c) $('l-cat').value = c;
      if (tem) $('l-valor').value = paraCampo(tem);
    });
  }
  aoSalvar('dlg-limite', () => {
    const v = centavos($('l-valor').value);
    if (!(v > 0)) return falha('dlg-limite', VALOR_RUIM);
    concluir('dlg-limite', 'Limite salvo.', () => {
      D.limites[$('l-cat').value] = v;
    });
  });
  $('l-apagar').onclick = () => {
    const c = editando;
    concluir('dlg-limite', 'Limite apagado.', () => {
      delete D.limites[c];
    });
  };

  // ── Colar lista da fatura ───────────────────────────────────
  let listaLida = [];
  const mexidas = {}; // categoria e marcação que o usuário mudou, por linha

  // "Mercado Livre Cadeira 3/3 162,63", "Claude 114,40 mensal", "gasolina 50"
  function lerLinha(texto) {
    let s = texto.replace(/^\s*\d{1,2}\/\d{1,2}(\/\d{2,4})?\s+(?=\D)/, '').trim(); // data no começo
    const mensal = /\b(mensal|todo mes|por mes)\b/.test(simples(s));
    if (/(^|\s)-\s?(r\$\s*)?\d/i.test(s)) return { texto, erro: 'valor negativo, lance à mão' };
    const parc = s.match(/\b(\d{1,3})\s*\/\s*(\d{1,3})\b/),
      vezes = !parc && s.match(/\b(\d{1,2})\s*x\b/i);
    const corte = parc || vezes;
    const apaga = (m) => (s = s.slice(0, m.index) + ' '.repeat(m[0].length) + s.slice(m.index + m[0].length));
    if (corte) apaga(corte);
    const numeros = [...s.matchAll(/(?:r\$\s*)?(?<![\wÀ-ú])\d[\d.]*(?:,\d{1,2})?(?![\wÀ-ú])/gi)];
    const n = numeros.filter((m) => m[0].includes(',')).pop() || numeros.pop();
    if (!n) return { texto, erro: 'sem valor' };
    const valor = centavos(n[0].replace(/^r\$/i, '')),
      k = parc ? +parc[1] : 1,
      total = corte ? +(parc ? parc[2] : vezes[1]) : 0;
    if (!(valor > 0)) return { texto, erro: 'valor estranho' };
    if (total && (k < 1 || k > total)) return { texto, erro: 'parcela estranha' };
    const inicio = Math.min(n.index, corte ? corte.index : Infinity);
    const limpa = (t) =>
      t
        .replace(/\b(mensal|todo m[eê]s|por m[eê]s|reais)\b/gi, ' ')
        .replace(/\s+/g, ' ')
        .replace(/^[\s:;,-]+|(\s(de|r\$)|[\s:;,-])+$/gi, '')
        .trim();
    const nome = limpa(s.slice(0, inicio)) || limpa(s.slice(n.index + n[0].length));
    if (!nome) return { texto, erro: 'sem nome' };
    return {
      texto,
      nome: nome[0].toUpperCase() + nome.slice(1),
      valor,
      k,
      total: total > 1 ? total : 0,
      mensal: mensal && !(total > 1),
    };
  }

  function lerLista() {
    const cartao = $('p-cartao').value,
      m = $('p-fatura').value,
      vistos = {};
    const existentes = itensDoMes(m).filter((x) => x.i.cartao === cartao);
    const primeira = (t) => simples(t).split(/[^a-z0-9]+/)[0];
    return $('p-texto')
      .value.split('\n')
      .filter((t) => t.trim())
      .map((t) => {
        const l = lerLinha(t);
        // Linha repetida ("tag 50" duas vezes) são duas compras
        vistos[t] = (vistos[t] || 0) + 1;
        l.chave = t.trim() + '#' + vistos[t];
        if (l.erro) return l;
        // Parcela e mensal de meses anteriores já aparecem sozinhas na fatura
        const j = existentes.findIndex((x) => x.v === l.valor && primeira(x.i.nome) === primeira(l.nome));
        l.jaTem = j >= 0;
        if (l.jaTem) existentes.splice(j, 1);
        const mexeu = mexidas[l.chave] || {};
        l.cat = mexeu.cat || adivinhar(l.nome);
        l.vai = mexeu.vai ?? !l.jaTem;
        return l;
      });
  }

  function mostrarLista() {
    listaLida = lerLista();
    const vao = listaLida.filter((l) => l.vai);
    $('p-previa').innerHTML = listaLida
      .map((l, n) => {
        if (l.erro)
          return `<div class="lida ignorada"><span></span><span class="desc">${esc(l.texto)}<small>${l.erro}, fica de fora</small></span></div>`;
        const sub = [
          l.total && `${l.k} de ${l.total}`,
          l.mensal && 'todo mês',
          l.jaTem && 'já está na fatura',
        ]
          .filter(Boolean)
          .join(', ');
        return `<div class="lida ${l.vai ? '' : 'ignorada'}"><input type="checkbox" id="p-vai${n}" data-n="${n}" ${l.vai ? 'checked' : ''} aria-label="Lançar ${esc(l.nome)}"><label for="p-vai${n}" class="desc">${esc(l.nome)}${sub ? `<small>${sub}</small>` : ''}</label><span class="num">${brl(l.valor)}</span><select id="p-cat${n}" data-n="${n}" aria-label="Categoria de ${esc(l.nome)}">${listaCategorias
          .filter((c) => c[0] !== 'cartao')
          .map((c) => `<option value="${c[0]}" ${c[0] === l.cat ? 'selected' : ''}>${c[1]}</option>`)
          .join('')}</select></div>`;
      })
      .join('');
    $('p-salvar').disabled = !vao.length;
    $('p-salvar').textContent = vao.length
      ? `Lançar ${vao.length}, ${brl(soma(vao, (l) => l.valor))}`
      : 'Lançar';
  }

  function abrirLista(id) {
    const ids = Object.keys(D.cartoes);
    if (!ids.length) {
      abrirCartao();
      return falha('dlg-cartao', 'Cadastre o cartão primeiro, depois cole a lista.');
    }
    abrir('dlg-lista', null, () => {
      Object.keys(mexidas).forEach((k) => delete mexidas[k]);
      $('p-cartao').innerHTML = opcoes(ids.map((c) => [c, D.cartoes[c].nome]));
      $('p-cartao').value = ids.includes(id) ? id : ids[0];
      $('p-fatura').innerHTML = opcoes([-1, 0, 1, 2].map((n) => somaMes(mes, n)).map((m) => [m, nomeMes(m)]));
      $('p-fatura').value = mes;
      mostrarLista();
    });
    $('p-texto').focus();
  }
  $('p-texto').oninput = $('p-cartao').onchange = $('p-fatura').onchange = mostrarLista;
  $('p-previa').onchange = (e) => {
    const l = listaLida[e.target.dataset.n],
      foco = e.target.id;
    mexidas[l.chave] = Object.assign(
      {},
      mexidas[l.chave],
      e.target.type === 'checkbox' ? { vai: e.target.checked } : { cat: e.target.value },
    );
    mostrarLista();
    $(foco).focus({ preventScroll: true });
  };
  aoSalvar('dlg-lista', () => {
    const vao = listaLida.filter((l) => l.vai),
      cartao = $('p-cartao').value,
      m = $('p-fatura').value;
    if (!vao.length) return falha('dlg-lista', 'Cole a lista, uma compra por linha.');
    concluir(
      'dlg-lista',
      `${vao.length} ${vao.length === 1 ? 'compra lançada' : 'compras lançadas'}.`,
      () => {
        vao.forEach((l, n) => {
          const i = {
            mes: m,
            tipo: l.total || l.mensal ? 'fixo' : 'saida',
            ciclo: D.cartoes[cartao].ciclo,
            cartao,
            nome: l.nome,
            cat: l.cat,
            rep: l.total ? 'parcela' : l.mensal ? 'mensal' : 'unica',
            desde: { [m]: l.valor },
            ord: Date.now() + n,
          };
          if (l.total) Object.assign(i, { parcela: l.k, total: l.total });
          D.itens[novoId() + n] = i;
        });
      },
    );
  });

  // Ajustes
  function abrirAjustes() {
    abrir('dlg-ajustes', null, () => {
      $('a-tema').value = D.conf.tema;
      $('a-virada').value = D.conf.virada;
      $('a-dias').innerHTML = '';
      $('a-cx-dias').hidden = true;
    });
    if (['ok', 'salvando'].includes(Nuvem.estado)) listarVersoes();
  }
  $('ajustes').onclick = abrirAjustes;
  aoSalvar('dlg-ajustes', () => $('dlg-ajustes').close());
  $('a-virada').onchange = () => {
    D.conf.virada = +$('a-virada').value;
    gravar();
    acompanharMes();
    desenhar();
    Nuvem.avisarMudanca();
  };
  $('a-tema').onchange = () => {
    D.conf.tema = $('a-tema').value;
    gravar();
    desenhar();
    Nuvem.avisarMudanca();
  };
  // No celular abre o menu de compartilhar; no PC baixa o arquivo
  async function fazerCopia() {
    const nome = `meu-controle-${mesDoCalendario()}-${String(new Date().getDate()).padStart(2, '0')}.json`;
    const arquivo = new File([JSON.stringify(D, null, 1)], nome, { type: 'application/json' });
    if (matchMedia('(pointer: coarse)').matches && navigator.canShare?.({ files: [arquivo] })) {
      try {
        await navigator.share({ files: [arquivo] });
      } catch (e) {
        if (e.name === 'AbortError') return; // desistiu de compartilhar
        baixar(arquivo);
      }
    } else baixar(arquivo);
    D.conf.copia = Date.now();
    gravar();
    desenhar();
    Nuvem.avisarMudanca();
  }
  function baixar(arquivo) {
    const a = document.createElement('a');
    a.href = URL.createObjectURL(arquivo);
    a.download = arquivo.name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 5000);
  }
  $('a-baixar').onclick = fazerCopia;
  $('lembrete').onclick = () => (Nuvem.estado === 'entrar' ? abrirEntrar() : fazerCopia());
  function trocarTudo(d) {
    mudar('Backup inserido.', () => {
      D = d;
      delete D.novos;
    });
  }

  // Só acrescenta: o que já existe aqui não muda. Se o arquivo disser quais são
  // os lançamentos novos, os outros ficam de fora (podem ter sido apagados aqui).
  function juntarCopia(d) {
    const novos = d.novos || Object.keys(d.itens),
      cartoes = {};
    let entrou = 0;
    mudar('', () => {
      Object.entries(d.cartoes).forEach(([id, c]) => {
        const igual = D.cartoes[id]
          ? id
          : Object.keys(D.cartoes).find((k) => simples(D.cartoes[k].nome) === simples(c.nome));
        cartoes[id] = igual || id;
        if (!igual) D.cartoes[id] = c;
      });
      novos.forEach((id) => {
        const i = d.itens[id],
          aqui = D.itens[id];
        // Conta que passou a ser paga no cartão troca a antiga, pra não contar duas vezes
        if (!i || (aqui && (aqui.cartao || !i.cartao))) return;
        if (i.cartao) {
          i.cartao = cartoes[i.cartao];
          i.ciclo = D.cartoes[i.cartao].ciclo;
        }
        D.itens[id] = i;
        entrou++;
      });
      if (!d.novos) ['dividas', 'metas', 'limites'].forEach((l) => (D[l] = Object.assign({}, d[l], D[l])));
    });
    avisar(entrou ? `Entraram ${entrou} lançamentos.` : 'Tudo do arquivo já estava aqui.', !!entrou);
  }

  $('a-restaurar').onclick = () => $('a-arquivo').click();
  $('a-arquivo').onchange = async (e) => {
    const arquivo = e.target.files[0];
    if (!arquivo) return;
    try {
      const d = lerCopia(await arquivo.text());
      const conta = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
      const resumoArquivo = [
        conta(Object.keys(d.itens).length, 'lançamento', 'lançamentos'),
        conta(Object.keys(d.cartoes).length, 'cartão', 'cartões'),
        conta(Object.keys(d.dividas).length, 'dívida', 'dívidas'),
      ].join(', ');
      if (!Object.keys(D.itens).length) {
        const resposta = await perguntar({
          titulo: 'Inserir este backup?',
          texto: `O arquivo tem ${resumoArquivo}.`,
          sim: 'Inserir',
        });
        if (resposta !== 'sim') return;
        $('dlg-ajustes').close();
        trocarTudo(d);
      } else {
        $('dlg-ajustes').close();
        abrir('dlg-juntar', null, () => {
          $('j-resumo').textContent =
            `O arquivo tem ${resumoArquivo}. O app tem ${conta(Object.keys(D.itens).length, 'lançamento', 'lançamentos')}.`;
        });
        aoSalvar('dlg-juntar', () => {
          $('dlg-juntar').close();
          juntarCopia(d);
        });
        $('j-trocar').onclick = () => {
          $('dlg-juntar').close();
          trocarTudo(d);
        };
      }
    } catch (erro) {
      falha('dlg-ajustes', 'Esse arquivo não é um backup do Meu controle.');
    } finally {
      e.target.value = '';
    }
  };
  $('a-zerar').onclick = async () => {
    const n = Object.keys(D.itens).length,
      naNuvem = !['local', 'configurar', 'entrar'].includes(Nuvem.estado);
    const resposta = await perguntar({
      titulo: 'Apagar tudo?',
      texto: `Vai apagar ${n === 1 ? '1 lançamento' : n + ' lançamentos'}, os cartões, as dívidas e as metas${naNuvem ? ', também na nuvem e nos outros aparelhos' : ''}.`,
      sim: 'Apagar tudo',
      perigo: true,
    });
    if (resposta !== 'sim') return;
    concluir('dlg-ajustes', 'Tudo apagado.', () => {
      const tema = D.conf.tema;
      D = vazio();
      D.conf.tema = tema;
    });
  };

  // ── Nuvem ───────────────────────────────────────────────────
  const NUVEM = {
    local: ['Só neste aparelho', 'Os dados estão só neste aparelho. Baixe uma cópia de vez em quando.'],
    configurar: ['Só neste aparelho', 'Falta conectar o banco Neon e criar a SENHA_APP no Vercel.'],
    entrar: ['Entrar', 'Entre com sua senha pra salvar na nuvem e ver os dados em outros aparelhos.'],
    salvando: ['Salvando', 'Enviando as últimas mudanças.'],
    ok: ['Salvo na nuvem', 'Tudo salvo na nuvem e neste aparelho.'],
    offline: ['Sem conexão', 'Está salvo neste aparelho e sobe quando a internet voltar.'],
    erro: ['Não subiu', 'Está salvo neste aparelho, mas a nuvem deu erro. Tento de novo em 1 minuto.'],
  };

  function mostrarNuvem() {
    const e = Nuvem.estado,
      dentro = !['local', 'configurar', 'entrar'].includes(e);
    $('nuvem').dataset.estado = e;
    $('nuvem-texto').textContent = NUVEM[e][0];
    $('nuvem').setAttribute('aria-label', 'Nuvem: ' + NUVEM[e][0]);
    $('a-nuvem').textContent = NUVEM[e][1];
    $('a-entrar').hidden = e !== 'entrar';
    $('a-sair').hidden = !dentro;
  }

  function abrirEntrar() {
    if ($('dlg-ajustes').open) $('dlg-ajustes').close();
    abrir('dlg-entrar', null, () => {});
  }

  aoSalvar('dlg-entrar', async () => {
    const botao = $('e-entrar');
    botao.disabled = true;
    try {
      const status = await Nuvem.entrar($('e-senha').value);
      if (status === 200) {
        $('dlg-entrar').close();
        if (Nuvem.estado === 'ok') avisar('Pronto. Seus dados estão na nuvem.');
      } else if (status === 429) falha('dlg-entrar', 'Muitas tentativas. Espere 15 minutos.');
      else if (status === 401) falha('dlg-entrar', 'Senha errada.');
      else falha('dlg-entrar', 'A nuvem deu erro. Tente de novo.');
    } catch (e) {
      falha('dlg-entrar', 'Não consegui conectar. Confira a internet.');
    } finally {
      botao.disabled = false;
    }
  });

  $('nuvem').onclick = () => {
    if (Nuvem.estado === 'entrar') return abrirEntrar();
    abrirAjustes();
    Nuvem.sincronizar();
  };
  $('a-entrar').onclick = abrirEntrar;
  $('a-sair').onclick = async () => {
    await Nuvem.sincronizar();
    const pendente = Nuvem.pendente();
    const resposta = await perguntar({
      titulo: 'Sair deste aparelho?',
      texto: pendente
        ? 'Há lançamentos que ainda não subiram pra nuvem. Se sair agora, eles se perdem.'
        : 'Os dados saem deste aparelho e continuam na nuvem.',
      sim: pendente ? 'Sair e perder' : 'Sair',
      perigo: pendente,
    });
    if (resposta !== 'sim') return;
    try {
      await Nuvem.sair();
    } catch (e) {
      falha('dlg-ajustes', 'Não consegui sair. Confira a internet.');
      return;
    }
    D = vazio();
    anterior = null;
    localStorage.removeItem(CHAVE);
    localStorage.removeItem(CHAVE_ANTIGA);
    localStorage.removeItem(CHAVE_ANTES);
    $('dlg-ajustes').close();
    desenhar();
    avisar('Você saiu.');
  };

  async function listarVersoes() {
    try {
      const r = await Nuvem.historico();
      if (r.status !== 200 || !r.dados.dias.length) return;
      $('a-dias').innerHTML = opcoes(r.dados.dias.map((d) => [d, d.split('-').reverse().join('/')]));
      $('a-cx-dias').hidden = false;
    } catch (e) {
      // sem internet: a lista só não aparece
    }
  }
  $('a-voltar').onclick = async () => {
    const dia = $('a-dias').value;
    try {
      const r = await Nuvem.historico(dia);
      if (r.status !== 200) throw new Error('historico');
      const d = lerCopia(JSON.stringify(r.dados.dados));
      const texto = dia.split('-').reverse().join('/');
      const resposta = await perguntar({
        titulo: `Voltar pra ${texto}?`,
        texto: 'Tudo fica como estava no fim desse dia, em todos os aparelhos. O que você lançou depois sai.',
        sim: 'Voltar',
        perigo: true,
      });
      if (resposta !== 'sim') return;
      concluir('dlg-ajustes', `Voltou pra ${texto}.`, () => {
        D = d;
      });
    } catch (e) {
      falha('dlg-ajustes', 'Não consegui buscar essa versão.');
    }
  };

  function iniciarNuvem() {
    return Nuvem.iniciar({
      ler: () => D,
      vazio,
      mudouEstado() {
        mostrarNuvem();
        if (!$('painel').hidden) telaPainel();
      },
      // Recebe o que veio de outro aparelho
      aplicar(novo) {
        D = lerCopia(JSON.stringify(novo));
        // Cartão apagado num aparelho enquanto o outro lançava nele
        Object.values(D.itens).forEach((i) => {
          if (i.cartao && !D.cartoes[i.cartao]) delete i.cartao;
        });
        anterior = null; // desfazer agora apagaria o que veio de fora
        $('desfazer').hidden = true;
        gravar();
        desenhar();
        acompanharMes();
      },
      async primeiraVez(la) {
        const conta = (d) =>
          Object.keys(d.itens).length === 1 ? '1 lançamento' : Object.keys(d.itens).length + ' lançamentos';
        const resposta = await perguntar({
          titulo: 'Juntar com a nuvem?',
          texto: `Este aparelho tem ${conta(D)} e a nuvem tem ${conta(la)}.`,
          sim: 'Juntar os dois',
          nao: 'Usar só a nuvem',
          obrigatoria: true,
        });
        if (resposta !== 'nao') return;
        localStorage.setItem(CHAVE_ANTES, JSON.stringify(D)); // guarda, por segurança
        D = vazio();
        gravar();
      },
    });
  }

  // Se a tela estava no mês atual e ele virou, vai junto. Com janela aberta, espera
  function acompanharMes() {
    if (document.querySelector('dialog[open]:not(#dlg-ajustes)')) return;
    const agora = mesAtual();
    if (agora === ultimoAtual) return;
    if (mes === ultimoAtual) mes = agora;
    ultimoAtual = agora;
    desenhar();
  }
  document.addEventListener('visibilitychange', () => {
    if (document.visibilityState === 'visible') acompanharMes();
  });

  // ── Eventos ─────────────────────────────────────────────────
  document.querySelectorAll('[data-fechar]').forEach((b) => {
    b.onclick = () => b.closest('dialog').close();
  });
  // Tocar fora fecha a janela, menos se já tiver algo digitado que se perderia
  document.querySelectorAll('dialog').forEach((j) => {
    const fora = (e) => {
      const r = j.getBoundingClientRect();
      return (
        e.target === j &&
        (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom)
      );
    };
    let comecouFora = false;
    j.addEventListener('pointerdown', (e) => (comecouFora = fora(e)));
    j.addEventListener('click', (e) => {
      if (!comecouFora || !fora(e) || j.dataset.obrigatoria) return;
      const livre = ['dlg-ajustes', 'dlg-confirmar', 'dlg-juntar'].includes(j.id);
      if (livre || preenchido(j) === j.dataset.antes) j.close();
    });
  });
  const irPara = (m) => {
    mes = m;
    desenhar();
  };
  $('ver-abertas').onclick = () => {
    todasAbertas = !todasAbertas;
    telaPainel();
  };
  $('ant').onclick = () => irPara(somaMes(mes, -1));
  $('prox').onclick = () => irPara(somaMes(mes, 1));
  $('hoje').onclick = () => irPara(mesAtual());
  $('atras').onclick = () => irPara($('atras').dataset.mes);
  $('rapido').onsubmit = (e) => {
    e.preventDefault();
    lancarRapido();
  };
  $('rtexto').oninput = previa;
  $('rciclo').onchange = previa;
  $('mais').onclick = () => abrirLancar();
  aoSalvar('dlg-lancar', () => salvarLancar(false));
  $('q-outro').onclick = () => salvarLancar(true);
  $('dlg-lancar').addEventListener('input', ajustarLancar);
  $('q-lista').onclick = () => {
    const meio = marcado('q-meio');
    $('dlg-lancar').close();
    abrirLista(meio);
  };
  $('q-detalhes').onclick = () => {
    const frase = $('q-frase').value.trim(),
      lida = frase ? interpretar(frase) : null;
    const r = lida && lida.erro === undefined && !lida.fatura ? lida : lerLancar();
    const valor = r === lida ? paraCampo(r.valor) : $('q-valor').value;
    $('dlg-lancar').close();
    abrirItem(null, { tipo: r === lida ? r.tipo : marcado('q-tipo'), ciclo: r.ciclo, cartao: r.cartao });
    $('i-valor').value = valor;
    $('i-nome').value = r.nome;
    if (r.nome && r.cat) $('i-cat').value = r.cat;
    if (r === lida) {
      $('i-rep').value = r.rep;
      if (r.total) {
        $('i-k').value = r.parcela;
        $('i-n').value = r.total;
      }
      ajustarItem();
    }
  };
  $('q-sugestoes').onclick = (e) => {
    const nome = e.target.closest('button')?.dataset.nome;
    if (!nome) return;
    $('q-nome').value = nome;
    // Repete a forma de pagamento da última vez
    const ultimo = Object.values(D.itens)
      .filter((i) => i.nome === nome && i.tipo === 'saida')
      .sort((a, b) => b.ord - a.ord)[0];
    if (ultimo) marcar('q-meio', ultimo.cartao || (ultimo.ciclo === 'va' ? 'va' : 'pix'));
    ajustarLancar();
  };
  $('completo').onclick = () => abrirItem(null, { ciclo: $('rciclo').value });
  $('novo-cartao').onclick = () => abrirCartao();
  $('nova-divida').onclick = () => abrirDivida();
  $('nova-meta').onclick = () => abrirMeta();
  $('novo-limite').onclick = () => abrirLimite();
  $('busca').oninput = telaContas;
  $('filtro-cat').onchange = telaContas;
  $('desfazer').onclick = () => {
    $('aviso').hidden = true;
    if (anterior) {
      D = JSON.parse(anterior);
      anterior = null;
      gravar();
      desenhar();
      Nuvem.avisarMudanca();
    }
  };

  $('app').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    const d = b.dataset;
    if (d.aba) {
      cicloVisto = d.aba;
      telaContas();
      document.querySelector(`[data-aba="${d.aba}"]`).focus({ preventScroll: true });
    } else if (d.pagar) {
      const alvo = () => (d.fat ? D.cartoes[d.pagar] : D.itens[d.pagar]),
        campo = d.fat ? 'pagas' : 'pagos',
        era = alvo()[campo]?.[mes];
      const guarda = !d.fat && !!destino(alvo()),
        valor = guarda ? brl(valorEm(alvo(), mes)) : '';
      const aviso = guarda
        ? era
          ? `${valor} saiu da reserva.`
          : `${valor} foi pra reserva.`
        : era
          ? 'Voltou pra não pago.'
          : 'Marcado como pago.';
      mudar(aviso, () => {
        // Só existe uma meta e ninguém escolheu outra coisa: o dinheiro vai pra ela
        const metas = Object.keys(D.metas);
        if (guarda && !era && !alvo().meta && metas.length === 1) alvo().meta = metas[0];
        const p = Object.assign({}, alvo()[campo]);
        if (era) delete p[mes];
        else p[mes] = true;
        alvo()[campo] = p;
      });
      if (!era) {
        navigator.vibrate?.(12);
        [...document.querySelectorAll('[data-pagar]')]
          .filter((e) => e.dataset.pagar === d.pagar)
          .forEach((e) => e.classList.add('bateu'));
      }
    } else if (d.item) abrirItem(d.item);
    else if (d.novo) abrirItem(null, { tipo: d.novo, ciclo: d.ciclo, cartao: d.nocartao });
    else if (d.ir) location.hash = d.ir;
    else if (d.cartao) abrirCartao(d.cartao);
    else if (d.total) abrirFatura(d.total);
    else if (d.divida) abrirDivida(d.divida);
    else if (d.abater) abrirDivida(null, d.abater);
    else if (d.virar) abrirMeta(null, true);
    else if (d.meta) abrirMeta(d.meta);
    else if (d.guardar)
      abrir('dlg-guardar', d.guardar, () => {
        $('t-guardar').textContent =
          d.guardar === SOLTA ? 'Guardar na reserva' : 'Guardar para ' + D.metas[d.guardar].nome;
        $('g-ciclo').value = D.conf.ciclo === 'va' ? 'salario' : D.conf.ciclo;
      });
    else if (d.limite) abrirLimite(d.limite);
    else if (d.grupo) {
      if (!gruposAbertos.delete(d.grupo)) gruposAbertos.add(d.grupo);
      desenhar();
    } else if (d.modo) {
      verTodas = d.modo === 'todas';
      desenhar();
    } else if (d.lista) abrirLista(d.lista);
    else if (d.cat) {
      catAberta = catAberta === d.cat ? '' : d.cat;
      telaPainel();
      document.querySelector(`[data-cat="${d.cat}"]`)?.focus({ preventScroll: true });
    } else if (d.dica) {
      $('dica').hidden = true;
      irPara(d.mes);
    }
  });

  function dica(e) {
    const a = e.target.closest?.('[data-dica]'),
      t = $('dica');
    t.hidden = !a;
    if (!a) return;
    t.textContent = a.dataset.dica;
    const r = a.getBoundingClientRect();
    t.style.left =
      Math.max(8, Math.min(innerWidth - t.offsetWidth - 8, r.left + r.width / 2 - t.offsetWidth / 2)) + 'px';
    t.style.top = Math.max(8, r.top - t.offsetHeight - 6) + 'px';
  }
  document.addEventListener('pointerover', (e) => {
    if (e.pointerType === 'mouse') dica(e);
  });
  document.addEventListener('focusin', dica);
  addEventListener(
    'scroll',
    () => {
      $('dica').hidden = true;
    },
    { passive: true },
  );
  addEventListener('hashchange', () => {
    desenhar();
    scrollTo(0, 0);
  });
  // Outra aba aberta mudou os dados
  addEventListener('storage', (e) => {
    if (e.key === CHAVE && e.newValue) {
      D = lerCopia(e.newValue);
      anterior = null;
      desenhar();
    }
  });

  // ── Início ──────────────────────────────────────────────────
  const listaCategorias = Object.entries(CATEGORIAS).map(([k, c]) => [k, c[0]]);
  const semValeCiclos = Object.entries(CICLOS).filter((c) => c[0] !== 'va');
  $('i-cat').innerHTML = $('l-cat').innerHTML = opcoes(listaCategorias);
  $('filtro-cat').innerHTML = opcoes([['', 'Todas as categorias']].concat(listaCategorias));
  $('i-ciclo').innerHTML = $('rciclo').innerHTML = opcoes(Object.entries(CICLOS));
  $('c-ciclo').innerHTML = $('g-ciclo').innerHTML = opcoes(semValeCiclos);
  $('m-mes').innerHTML = opcoes(MESES.map((n, i) => [String(i + 1).padStart(2, '0'), n]));
  $('a-virada').innerHTML = opcoes(
    [[1, 'Dia 1º, como no calendário']].concat(
      Array.from({ length: 16 }, (_, i) => [16 + i, 'Dia ' + (16 + i)]),
    ),
  );
  $('q-vezes').innerHTML = opcoes(Array.from({ length: 24 }, (_, i) => [i + 1, i ? i + 1 + 'x' : 'À vista']));
  carregar();
  mes = ultimoAtual = mesAtual();
  $('rciclo').value = D.conf.ciclo;
  desenhar();

  // Atalho do ícone: segurar o app e tocar em Lançar
  if (location.hash === '#lancar') {
    history.replaceState(null, '', '#painel');
    abrirLancar();
  }
  mostrarNuvem();
  iniciarNuvem();
  // Pede ao navegador pra não apagar os dados sozinho
  navigator.storage?.persist?.().catch(() => {});
  // Uso sem internet (exige HTTPS ou localhost)
  if ('serviceWorker' in navigator && location.protocol !== 'file:') {
    navigator.serviceWorker.register('sw.js').catch((e) => console.warn('Modo offline indisponível.', e));
  }
})();
