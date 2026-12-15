/* Simulador de Escala 5x2 Taco 2027 | login e salvamento no banco (Supabase)
   A chave abaixo é pública por natureza: quem protege os dados são as travas do banco (supabase/migrations). */
(function () {
  'use strict';
  var BASE = 'https://xosiooqjpbmxggrhobgq.supabase.co', CHAVE_PUB = 'sb_publishable_hCk-EZr9qUGrmMEu1gZOdA_ANjH_L62';
  var K_SES = 'taco-escala-sessao', K_PEND = 'taco-escala-pend:', K_CACHE = 'taco-escala-loja:';
  var N = { ses: ler(K_SES), perfil: null, lista: [], versoes: {}, estado: '', conflito: null, aoMudar: function () {}, aoCair: function () {} };
  N.perfil = N.ses && N.ses.perfil || null;
  /* loja em que se está mexendo: a do gerente é fixa; os demais escolhem na lista */
  function daConta(p) { return p && p.loja_id ? { id: p.loja_id, nome: p.loja } : null; }
  N.loja = daConta(N.perfil) || N.ses && N.ses.loja || null;

  function ler(k) { try { return JSON.parse(localStorage.getItem(k) || 'null'); } catch (e) { return null; } }
  function por(k, v) { try { if (v == null) localStorage.removeItem(k); else localStorage.setItem(k, JSON.stringify(v)); } catch (e) { /* sem armazenamento */ } }
  function falha(tipo, msg) { var e = new Error(msg); e.tipo = tipo; return e; }

  function http(caminho, corpo, token) {
    return fetch(BASE + caminho, {
      method: corpo ? 'POST' : 'GET', cache: 'no-store',
      headers: Object.assign({ apikey: CHAVE_PUB, 'Content-Type': 'application/json' }, token ? { Authorization: 'Bearer ' + token } : {}),
      body: corpo ? JSON.stringify(corpo) : undefined
    }).catch(function () { throw falha('rede', 'Sem conexão com a internet.'); }).then(function (r) {
      return r.text().then(function (t) { var j = null; try { j = t ? JSON.parse(t) : null; } catch (e) { j = null; } return { s: r.status, j: j }; });
    });
  }
  function guardaSes(j) {
    N.ses = { at: j.access_token, rt: j.refresh_token, ate: Date.now() + (j.expires_in || 3600) * 1000, uid: j.user ? j.user.id : N.ses.uid, perfil: N.perfil, loja: N.loja };
    por(K_SES, N.ses);
  }
  function cair(msg) { N.ses = null; N.perfil = null; N.loja = null; N.lista = []; N.lojas = []; N.versoes = {}; N.estado = ''; N.conflito = null; por(K_SES, null); N.aoCair(msg); }

  var renovando = null;
  function token(forca) {
    if (!N.ses) return Promise.reject(falha('sessao', 'Entre de novo.'));
    if (!forca && N.ses.ate - Date.now() > 60000) return Promise.resolve(N.ses.at);
    if (renovando) return renovando;
    var outra = ler(K_SES); /* outra aba pode ter renovado antes */
    if (outra && outra.uid === N.ses.uid && outra.rt !== N.ses.rt && outra.ate - Date.now() > 60000) { N.ses = outra; return Promise.resolve(outra.at); }
    renovando = http('/auth/v1/token?grant_type=refresh_token', { refresh_token: N.ses.rt }).then(function (r) {
      renovando = null;
      if (r.s === 200) { guardaSes(r.j); return N.ses.at; }
      if (r.s === 400 || r.s === 401 || r.s === 403) { cair('Sua sessão terminou. Entre de novo.'); throw falha('sessao', 'Entre de novo.'); }
      throw falha('rede', 'O servidor não respondeu. Tente de novo.');
    }, function (e) { renovando = null; throw e; });
    return renovando;
  }
  function pedir(caminho, corpo) {
    return token().then(function (t) { return http(caminho, corpo, t); }).then(function (r) {
      if (r.s !== 401) return r;
      return token(true).then(function (t) { return http(caminho, corpo, t); });
    }).then(function (r) {
      if (r.s < 300) return r.j;
      if (r.s >= 500 || r.s === 429) throw falha('rede', (r.j && r.j.erro) || 'O servidor não respondeu. Tente de novo.');
      throw falha(r.s === 401 || r.s === 403 ? 'acesso' : 'pedido', (r.j && r.j.erro) || 'Não deu certo. Tente de novo.');
    });
  }

  /* ---------- entrar, sair, perfil ---------- */
  N.entrar = function (email, senha) {
    return http('/auth/v1/token?grant_type=password', { email: String(email).trim().toLowerCase(), password: senha }).then(function (r) {
      if (r.s === 429) throw falha('pedido', 'Muitas tentativas. Espere alguns minutos e tente de novo.');
      if (r.s >= 500) throw falha('rede', 'O servidor não respondeu. Tente de novo.');
      if (r.s !== 200) throw falha('pedido', 'E-mail ou senha não conferem.');
      N.perfil = null; N.loja = null; guardaSes(r.j);
      return N.carregar();
    });
  };
  N.carregar = function () {
    return pedir('/rest/v1/acessos?select=user_id,email,papel,ativo,trocar_senha,loja_id,lojas!acessos_loja_id_fkey(nome)&user_id=eq.' + encodeURIComponent(N.ses.uid)).then(function (L) {
      var a = L && L[0];
      if (!a || !a.ativo) { cair('Este acesso está desligado. Fale com quem cadastrou você.'); throw falha('sessao', 'Este acesso está desligado. Fale com quem cadastrou você.'); }
      N.perfil = { email: a.email, papel: a.papel, trocar: a.trocar_senha, loja_id: a.loja_id, loja: a.lojas ? a.lojas.nome : '' };
      if (a.papel === 'gerente') N.loja = daConta(N.perfil);
      N.ses.perfil = N.perfil; N.ses.loja = N.loja; por(K_SES, N.ses);
      if (N.perfil.trocar) return null;
      if (!N.rede()) return N.listar();
      return N.listarLojas().then(function () {
        if (N.loja && !N.lojas.some(function (l) { return l.id === N.loja.id; })) N.loja = null;
        return N.loja ? N.listar() : null;
      });
    });
  };
  /* pode montar agora: tem acesso e uma loja escolhida */
  N.monta = function () { return !!N.perfil && !N.perfil.trocar && !!N.loja; };
  N.admin = function () { return !!N.perfil && N.perfil.papel === 'admin' && !N.perfil.trocar; };
  /* supervisor, gerente comercial e administrador: veem e montam a escala de qualquer loja */
  N.rede = function () { return !!N.perfil && N.perfil.papel !== 'gerente' && !N.perfil.trocar; };
  N.cargo = function (p) { return { admin: 'Administrador', comercial: 'Gerente comercial', supervisor: 'Supervisor' }[p] || 'Gerente'; };
  N.lojas = [];
  N.listarLojas = function () {
    return Promise.all([pedir('/rest/v1/lojas?select=id,nome&order=nome'), pedir('/rest/v1/escalas?select=loja_id,ano,mes,concluida&order=ano.desc,mes.desc')]).then(function (r) {
      N.lojas = r[0].map(function (l) { return { id: l.id, nome: l.nome, escs: r[1].filter(function (e) { return e.loja_id === l.id; }) }; });
    });
  };
  /* troca de loja só depois de salvar tudo da anterior */
  N.usarLoja = function (id) {
    return N.enviar().then(function () {
      if (N.temPendente()) throw falha('pedido', N.loja.nome + ': há alterações que ainda não foram salvas. Abra essa loja, espere aparecer “Salvo” e tente de novo.');
      var l = N.lojas.filter(function (x) { return x.id === id; })[0];
      N.loja = { id: l.id, nome: l.nome }; N.lista = []; N.versoes = {}; N.estado = ''; N.conflito = null;
      N.ses.loja = N.loja; por(K_SES, N.ses);
      return N.listar();
    });
  };
  N.trocarSenha = function (atual, nova) {
    var email = N.perfil.email;
    return pedir('/functions/v1/acessos', { acao: 'trocar_senha', atual: atual, nova: nova }).then(function () { return N.entrar(email, nova); });
  };
  /* sair apaga deste aparelho os nomes da equipe */
  N.sair = function () {
    var at = N.ses && N.ses.at;
    try { Object.keys(localStorage).forEach(function (k) { if (k.indexOf(K_PEND) === 0 || k.indexOf(K_CACHE) === 0) localStorage.removeItem(k); }); } catch (e) { /* sem armazenamento */ }
    cair('');
    if (at) http('/auth/v1/logout?scope=local', {}, at).catch(function () { /* sem internet: a sessão local já foi apagada */ });
  };

  /* ---------- escalas da loja ---------- */
  function chave(ano, mes) { return ano + '-' + mes; }
  function pend() { return ler(K_PEND + N.loja.id) || {}; }
  N.temPendente = function () { return !!N.perfil && !!N.loja && Object.keys(pend()).length > 0; };
  N.cache = function (v) { if (!N.perfil || !N.loja) return null; if (v === undefined) return ler(K_CACHE + N.loja.id); por(K_CACHE + N.loja.id, v); };
  N.listar = function () {
    return pedir('/rest/v1/escalas?select=ano,mes,concluida,versao,atualizada_em&loja_id=eq.' + N.loja.id + '&order=ano.desc,mes.desc').then(function (L) {
      N.lista = L; N.versoes = {}; L.forEach(function (x) { N.versoes[chave(x.ano, x.mes)] = x.versao; });
      return L;
    });
  };
  N.existe = function (ano, mes) { var k = chave(ano, mes); return !!N.versoes[k] || !!pend()[k]; };
  N.abrir = function (ano, mes) {
    var p = pend()[chave(ano, mes)];
    if (p) return Promise.resolve(p.dados);
    return pedir('/rest/v1/escalas?select=dados,versao&loja_id=eq.' + N.loja.id + '&ano=eq.' + (+ano) + '&mes=eq.' + (+mes)).then(function (L) {
      if (!L.length) return null;
      N.versoes[chave(ano, mes)] = L[0].versao;
      return L[0].dados;
    });
  };
  function estado(x) { if (N.estado !== x) { N.estado = x; N.aoMudar(); } }
  var relogio = null, enviando = null;
  N.guardar = function (ano, mes, dados, concluida) {
    var P = pend(), k = chave(ano, mes), antes = P[k];
    P[k] = { ano: +ano, mes: +mes, dados: dados, concluida: !!concluida, v: antes ? antes.v : (N.versoes[k] || 0), id: Date.now() + Math.random() };
    por(K_PEND + N.loja.id, P);
    if (!(N.conflito && N.conflito.k === k)) estado('salvando');
    clearTimeout(relogio); relogio = setTimeout(function () { N.enviar(); }, 1200);
  };
  N.enviar = function () {
    clearTimeout(relogio);
    if (!N.monta()) return Promise.resolve(false);
    if (enviando) return enviando;
    var P = pend(), ks = Object.keys(P).filter(function (k) { return !(N.conflito && N.conflito.k === k); });
    if (!ks.length) { if (!N.conflito && N.estado) estado('salvo'); return Promise.resolve(!N.conflito); }
    var k = ks[0], x = P[k], loja = N.loja.id;
    enviando = pedir('/rest/v1/rpc/salvar_escala', { p_ano: x.ano, p_mes: x.mes, p_dados: x.dados, p_concluida: x.concluida, p_versao: x.v, p_loja: loja }).then(function (v) {
      enviando = null;
      if (!N.perfil || !N.loja || N.loja.id !== loja) return false;
      if (v == null) { N.conflito = { k: k, ano: x.ano, mes: x.mes }; estado('conflito'); N.aoMudar(true); return false; }
      N.versoes[k] = v;
      var Q = pend(); if (Q[k]) { if (Q[k].id === x.id) delete Q[k]; else Q[k].v = v; por(K_PEND + loja, Object.keys(Q).length ? Q : null); }
      N.lista = N.lista.filter(function (l) { return !(l.ano === x.ano && l.mes === x.mes); }).concat([{ ano: x.ano, mes: x.mes, concluida: x.concluida, versao: v, atualizada_em: new Date().toISOString() }])
        .sort(function (a, b) { return b.ano - a.ano || b.mes - a.mes; });
      return N.enviar();
    }, function (e) {
      enviando = null;
      if (e.tipo === 'acesso') { cair('Seu acesso mudou. Entre de novo ou fale com quem cadastrou você.'); return false; }
      if (e.tipo === 'sessao') return false;
      estado('fora'); clearTimeout(relogio); relogio = setTimeout(function () { N.enviar(); }, 15000);
      return false;
    });
    return enviando;
  };
  /* outra pessoa ou outro aparelho salvou antes: fica a de lá ou a daqui */
  N.resolver = function (manter) {
    var c = N.conflito;
    return N.listar().then(function () {
      var P = pend();
      if (manter) { if (P[c.k]) P[c.k].v = N.versoes[c.k] || 0; } else delete P[c.k];
      por(K_PEND + N.loja.id, Object.keys(P).length ? P : null);
      N.conflito = null; N.estado = manter ? 'salvando' : 'salvo';
      if (manter) { N.enviar(); return null; }
      return N.abrir(c.ano, c.mes);
    });
  };
  window.addEventListener('online', function () { if (N.monta()) N.enviar(); });
  document.addEventListener('visibilitychange', function () { if (document.visibilityState === 'hidden' && N.monta() && N.temPendente()) N.enviar(); });

  /* ---------- administrador: uma linha por loja (ou por gerente, se a loja tiver mais de um) ---------- */
  N.acessos = function () {
    return Promise.all([pedir('/rest/v1/lojas?select=id,nome&order=nome'), pedir('/rest/v1/acessos?select=user_id,email,papel,ativo,trocar_senha,loja_id&order=email'), pedir('/rest/v1/rpc/situacao_escalas', {})]).then(function (r) {
      var L = [];
      r[0].forEach(function (l) {
        var ult = r[2].filter(function (e) { return e.loja_id === l.id; }).sort(function (x, y) { return y.ano - x.ano || y.mes - x.mes; })[0] || null;
        var as = r[1].filter(function (a) { return a.loja_id === l.id; });
        if (!as.length) L.push({ id: '', loja: l.nome, email: '', ult: ult });
        as.forEach(function (a) { L.push({ id: a.user_id, loja: l.nome, email: a.email, ativo: a.ativo, trocar: a.trocar_senha, ult: ult }); });
      });
      r[1].filter(function (a) { return !a.loja_id; }).forEach(function (a) {
        L.push({ id: a.user_id, pessoa: true, adm: a.papel === 'admin', loja: N.cargo(a.papel), email: a.email, ativo: a.ativo, trocar: a.trocar_senha, det: a.papel === 'admin' ? 'Monta em todas as lojas e cuida dos acessos' : 'Monta em todas as lojas' });
      });
      return L;
    });
  };
  N.acao = function (corpo) { return pedir('/functions/v1/acessos', corpo); };
  window.Nuvem = N;
})();
