  /* =========================== login, minhas escalas e acessos ===========================
     Este arquivo entra dentro de app.js (marcador CONTAS), para usar as mesmas funções de tela. */
  var N = window.Nuvem;
  /* ninguém entra no simulador sem login */
  var LOGIN_OBRIGATORIO = true;
  var F = { email: '', cola: '', erro: '', ok: '', ocupado: false, passo: '', lista: null, previa: null, novos: [], confirma: null, aberta: null, base: '', ano: null, mes: null, busca: '' };
  var CONTAS = ['senha', 'escalas', 'acessos'];
  var FORA = ['tela', 'msg', 'msgOk', 'aba', 'volta', 'simT', 'abaT', 'fimDe'], FORA_ESC = ['view', 'sem', 'pop', 'sheet', 'aviso', 'confirma', 'xmsg', 'hist', 'ok'];

  function conteudo() {
    var c = {}; Object.keys(S).sort().forEach(function (k) { if (FORA.indexOf(k) < 0) c[k] = S[k]; });
    if (S.esc) { c.esc = {}; Object.keys(S.esc).sort().forEach(function (k) { if (FORA_ESC.indexOf(k) < 0) c.esc[k] = S.esc[k]; }); }
    return JSON.stringify(c);
  }
  function trocarS(novo) {
    var tela = S.tela, volta = S.volta;
    Object.keys(S).forEach(function (k) { delete S[k]; });
    Object.assign(S, padrao(), { dom2: true, hpad: true, hrua: true }, JSON.parse(JSON.stringify(novo || {})), { tela: tela, volta: volta, jornada: LIMITE, msg: '' });
    if (S.esc) Object.assign(S.esc, { hist: [], view: 'mes', sem: 0, pop: null, sheet: null, aviso: null, confirma: false, xmsg: '', ok: S.esc.ok || {} });
    if (N.gerente()) S.loja = N.perfil.loja;
  }
  /* chamado a cada desenho da tela: manda para o banco só quando algo mudou */
  function salvarNuvem() {
    var a = F.aberta; if (!a || !N.gerente() || +S.ano !== a.ano || +S.mes !== a.mes) return;
    var c = conteudo(); if (S.tela === 'fim') S.fimDe = c;
    var marca = c + '|' + (S.fimDe === c);
    if (marca === F.base) return;
    F.base = marca;
    N.guardar(a.ano, a.mes, JSON.parse(c), S.fimDe === c);
  }
  function fixaBase() { var c = conteudo(); F.base = c + '|' + (S.fimDe === c); }
  function itemLista(ano, mes) { return N.lista.filter(function (x) { return x.ano === +ano && x.mes === +mes; })[0]; }
  /* abre um mês salvo, ou começa um novo com a equipe e os horários que já estão na tela ou na última escala */
  function abrirMes(ano, mes) {
    ano = +ano; mes = +mes; F.ocupado = true; F.erro = '';
    var atual = F.aberta ? JSON.parse(conteudo()) : null;
    return N.enviar().then(function () { return N.abrir(ano, mes); }).then(function (d) {
      if (d) return d;
      var u = N.lista[0];
      return (atual ? Promise.resolve(atual) : u ? N.abrir(u.ano, u.mes) : Promise.resolve(null)).then(function (m) { return Object.assign({}, m || {}, { reg: null, regs: [], esc: null }); });
    }).then(function (d) {
      trocarS(Object.assign({}, d, { ano: ano, mes: mes }));
      var it = itemLista(ano, mes); if (it && it.concluida) S.fimDe = conteudo();
      F.aberta = { ano: ano, mes: mes }; F.ocupado = false; fixaBase();
    }, function (e) { F.ocupado = false; F.erro = e.message; throw e; });
  }
  /* depois de entrar: a loja e quem só consulta veem a explicação; o administrador vai direto aos acessos */
  function aposEntrar() { return N.gerente() || (N.consulta() && !N.admin()) ? 'capa' : destino(); }
  function destino() { return N.perfil.trocar ? 'senha' : N.admin() ? 'acessos' : 'escalas'; }
  /* nenhuma etapa abre sem mês escolhido (gerente) ou sem login, quando ele for obrigatório */
  function desvio(t) {
    if (t === 'ajuda') return t;
    if (!N.perfil) return t === 'entrar' || CONTAS.indexOf(t) >= 0 || LOGIN_OBRIGATORIO ? 'capa' : t;
    if (N.perfil.trocar) return 'senha';
    if (t === 'entrar') return aposEntrar();
    if (t === 'capa') return t;
    if (t === 'acessos') return N.admin() ? t : destino();
    if (t === 'escalas') return N.gerente() || N.consulta() ? t : destino();
    if (t === 'senha') return t;
    if (N.consulta()) return t === 'escala' && F.aberta ? t : 'escalas';
    return N.gerente() && !F.aberta ? 'escalas' : t;
  }
  function estadoTxt() { return { salvando: 'Salvando…', salvo: 'Salvo', fora: 'Sem internet: guardado neste aparelho', conflito: 'Não salvo' }[N.estado] || ''; }
  function topoConta() {
    if (!N.perfil) return '<button type="button" class="btn-ajuda" data-ir="capa">Entrar</button>';
    if (S.tela === 'capa') return '<button type="button" class="btn-ajuda" data-sair>Sair</button>';
    return '<span class="st-nuvem" id="st-nuvem" role="status" data-e="' + N.estado + '">' + estadoTxt() + '</span>' +
      (N.perfil.trocar ? '' : (N.admin() ? '<button type="button" class="btn-ajuda" data-ir="escalas">Lojas</button>' : '') + '<button type="button" class="btn-ajuda" data-ir="' + destino() + '">' + (N.admin() ? 'Acessos' : N.consulta() ? 'Lojas' : 'Minhas escalas') + '</button>');
  }
  function barraNuvem() {
    if (N.conflito) return '<div class="barra-nuvem" role="alertdialog" aria-label="Escala alterada em outro aparelho"><p><b>A escala de ' + MESES[N.conflito.mes - 1].toLowerCase() + ' foi alterada em outro aparelho.</b> Qual versão vale?</p><button type="button" class="btn peq" data-conflito="la">Usar a do outro aparelho</button><button type="button" class="btn peq" data-conflito="aqui">Manter a desta tela</button></div>';
    return '';
  }

  function moldConta(titulo, olho, corpo, estreita) {
    return topo('') + '<main class="conta' + (estreita ? ' estreita' : '') + '"><section class="palco rise"><div style="display:flex;flex-direction:column;gap:8px"><span class="olho">' + olho + '</span><h1>' + titulo + '</h1></div>' + corpo + '</section></main>';
  }
  function recado() { return '<div role="status">' + (F.erro ? '<p class="msg ruim">' + h(F.erro) + '</p>' : F.ok ? '<p class="msg ok">' + h(F.ok) + '</p>' : '') + '</div>'; }
  function enviarBt(txt, andando) { return '<button type="submit" class="btn cta"' + (F.ocupado ? ' disabled' : '') + '>' + (F.ocupado ? andando : txt) + '</button>'; }
  function telaEntrar() {
    return '<main class="capa-login"><canvas class="pano" aria-hidden="true"></canvas><div class="meio"><img src="logo-taco-branco.png" alt="TACO"><h1>Escala 5x2 da sua loja</h1><div class="cx rise">' +
      '<form class="fconta" data-form="entrar"><label class="campo">E-mail da loja ou do supervisor<input id="c-email" type="email" autocomplete="username" autocapitalize="none" required value="' + h(F.email) + '" data-c="email"></label>' +
      '<label class="campo">Senha<input id="c-senha" type="password" autocomplete="current-password" required></label>' + recado() + enviarBt('Entrar', 'Entrando…') + '</form>' +
      '<p class="obs">Esqueceu a senha? Peça uma nova ao administrador.</p><div class="pe-login">' + (LOGIN_OBRIGATORIO ? '' : '<button type="button" class="mini" data-ir="loja">Usar sem entrar</button>') + '<button type="button" class="mini" data-ajuda>Ajuda</button></div></div></div>' +
      '<div class="faixa" aria-hidden="true"><div style="background:#324673"></div><div style="background:#6EAAC0"></div><div style="background:#D20A64"></div><div style="background:#F57D32"></div><div style="background:#FFCD28"></div></div></main>';
  }
  function telaSenha() {
    var pri = N.perfil.trocar;
    return moldConta(pri ? (N.perfil.loja_id ? 'Crie a senha da loja' : 'Crie a sua senha') : 'Trocar a senha', pri ? 'Primeiro acesso' : 'Sua conta', '<form class="fconta" data-form="senha"><input type="email" autocomplete="username" value="' + h(N.perfil.email) + '" readonly hidden>' +
      '<label class="campo">' + (pri ? 'Senha provisória que você recebeu' : 'Senha atual') + '<input id="c-atual" type="password" autocomplete="current-password" required></label>' +
      '<label class="campo">Nova senha (8 caracteres ou mais)<input id="c-nova" type="password" autocomplete="new-password" minlength="8" maxlength="72" required></label>' +
      '<label class="campo">Repita a nova senha<input id="c-rep" type="password" autocomplete="new-password" required></label>' + recado() + enviarBt('Salvar a senha', 'Salvando…') + '</form><button type="button" class="mini" data-sair>Sair</button>', true);
  }
  function quando(iso) { var d = new Date(iso); return C.pad(d.getDate()) + '/' + C.pad(d.getMonth() + 1) + ' às ' + C.pad(d.getHours()) + ':' + C.pad(d.getMinutes()); }
  /* ---------- supervisor, gerente comercial e administrador: só consulta ---------- */
  function cargoConsulta() { return N.cargo(N.perfil.papel); }
  function telaLojas() {
    var b = F.busca.trim().toLowerCase(), V = N.lojas.filter(function (l) { return !b || l.nome.toLowerCase().indexOf(b) >= 0; });
    return moldConta('Escalas das lojas', cargoConsulta(), recado() + (N.lojas.length > 6 ? '<label class="campo">Procurar<input id="c-busca" type="search" value="' + h(F.busca) + '" data-c="busca" placeholder="Nome ou código da loja"></label>' : '') +
      '<ul class="escs ver">' + V.map(function (l) {
        return '<li><span><b>' + h(l.nome) + '</b></span>' + (l.escs.length ? '<span class="g">' + l.escs.slice(0, 6).map(function (x) {
          return '<button type="button" class="btn peq" data-ver="' + l.id + '|' + x.ano + '|' + x.mes + '"' + (F.ocupado ? ' disabled' : '') + '>' + MESES[x.mes - 1] + ' ' + x.ano + '<small>' + (x.concluida ? 'Concluída' : 'Em montagem') + '</small></button>';
        }).join('') + '</span>' : '<span class="obs">Nenhuma escala salva</span>') + '</li>';
      }).join('') + (V.length ? '' : '<li><span>Nenhuma loja encontrada.</span></li>') + '</ul><p class="obs">Você consulta, imprime e baixa as escalas. Só a loja pode alterar.</p><div class="g conta-pe"><button type="button" class="mini" data-ir="senha">Trocar a senha</button><button type="button" class="mini" data-sair>Sair</button></div>');
  }
  function verEscala(id, ano, mes) {
    var l = N.lojas.filter(function (x) { return x.id === id; })[0];
    ocupa(function () { return N.abrirDe(id, ano, mes); }, function (d) {
      trocarS(Object.assign({}, d || {}, { ano: +ano, mes: +mes, loja: l.nome }));
      if (!d || !S.esc || !liberada('escala')) { F.aberta = null; F.erro = l.nome + ': a loja ainda está preenchendo os dados deste mês.'; render(); return; }
      F.aberta = { ano: +ano, mes: +mes }; ir('escala');
    });
  }
  /* tira da tela da escala tudo o que altera */
  function soVer(html) {
    var t = document.createElement('div'); t.innerHTML = html.split('Etapa 5 de 5 · Escala').join('Consulta').split('Etapa 5 · Escala').join('Consulta');
    var cada = function (q, fn) { Array.prototype.forEach.call(t.querySelectorAll(q), fn); };
    cada('[data-desfazer],[data-refazer],[data-restaurar],[data-editar],[data-confere],[data-ir="fim"],.acoes .off,.rodape .off,.bloq,.ajuda-esc,.obs,.lado', function (x) { x.remove(); });
    cada('[data-ir="folgas"]', function (x) { x.setAttribute('data-ir', 'escalas'); x.setAttribute('aria-label', 'Voltar para as lojas'); x.removeAttribute('title'); });
    cada('select[data-fixa],select[data-turno]', function (x) { x.disabled = true; });
    cada('[data-cel],[data-dia],[data-fd],[data-fp]', function (x) { ['data-cel', 'data-dia', 'data-fd', 'data-fp', 'tabindex'].forEach(function (a) { x.removeAttribute(a); }); if (x.title) x.title = x.title.replace(' · clique para mudar', ''); if (x.nodeName === 'BUTTON') x.setAttribute('tabindex', '-1'); x.classList.add('fixo'); });
    return t.innerHTML;
  }
  function telaEscalas() {
    if (N.consulta()) return telaLojas();
    var u = N.lista[0], hoje = new Date();
    if (F.ano == null) { var pr = u ? new Date(u.ano, u.mes, 1) : new Date(hoje.getFullYear(), hoje.getMonth() + 1, 1); F.ano = Math.max(ANOS[0], Math.min(ANOS[ANOS.length - 1], pr.getFullYear())); F.mes = pr.getMonth() + 1; }
    var ja = N.existe(F.ano, F.mes);
    var nova = '<form class="card nova" data-form="nova"><h3>' + (u ? 'Montar outro mês' : 'Montar a primeira escala') + '</h3><div class="linha-nova"><label class="campo">Mês<select data-nova="mes">' + MESES.map(function (m, i) { return '<option value="' + (i + 1) + '"' + (+F.mes === i + 1 ? ' selected' : '') + '>' + m + '</option>'; }).join('') + '</select></label>' +
      '<label class="campo">Ano<select data-nova="ano">' + ANOS.map(function (a) { return '<option' + (+F.ano === a ? ' selected' : '') + '>' + a + '</option>'; }).join('') + '</select></label>' + enviarBt(ja ? 'Abrir' : 'Montar', 'Abrindo…') + '</div>' + (u && !ja ? '<p>A equipe e os horários vêm da última escala.</p>' : '') + '</form>';
    var lista = N.lista.length ? '<ul class="escs">' + N.lista.map(function (x) {
      return '<li><span><b>' + MESES[x.mes - 1] + ' de ' + x.ano + '</b><small>Salva em ' + quando(x.atualizada_em) + '</small></span><span class="tag ' + (x.concluida ? 'ok' : '') + '">' + (x.concluida ? 'Concluída' : 'Em montagem') + '</span><button type="button" class="btn peq" data-abrir="' + x.ano + '|' + x.mes + '"' + (F.ocupado ? ' disabled' : '') + '>Abrir</button></li>';
    }).join('') + '</ul>' : '';
    return moldConta(h(N.perfil.loja), 'Minhas escalas', recado() + lista + nova + '<p class="obs">Tudo o que você monta fica salvo e abre em qualquer computador ou celular. Só quem tem a senha desta loja vê os nomes.</p><div class="g conta-pe"><button type="button" class="mini" data-ir="senha">Trocar a senha</button><button type="button" class="mini" data-sair>Sair</button></div>');
  }

  /* ---------- administrador ---------- */
  function mensagem(x) {
    if (x.pessoa) return 'Olá! O seu acesso ao Simulador de Escala 5x2 da Taco está pronto. Com ele você vê as escalas de todas as lojas.\n\nEndereço: ' + location.href.split(/[?#]/)[0] + '#entrar\nE-mail: ' + x.email + '\nSenha provisória: ' + x.senha + '\n\nNo primeiro acesso o sistema pede para criar a sua senha.';
    return 'Olá! O acesso da loja ao Simulador de Escala 5x2 da Taco está pronto.\n\nLoja: ' + x.loja + '\nEndereço: ' + location.href.split(/[?#]/)[0] + '#entrar\nE-mail: ' + x.email + '\nSenha provisória: ' + x.senha + '\n\nNo primeiro acesso o sistema pede para criar a senha da loja. Passe essa senha só para quem monta a escala.';
  }
  function plural(n, um, muitos) { return n + ' ' + (n === 1 ? um : muitos); }
  function cartaoImportar() {
    var p = F.previa;
    if (p) {
      var bons = p.filter(function (x) { return !x.erro; }), ruins = p.length - bons.length, com = bons.filter(function (x) { return x.email; }).length;
      return '<div class="card"><h3>Conferir a tabela</h3><p><b>' + plural(bons.length, 'loja lida', 'lojas lidas') + '</b>, ' + (com ? com + ' com e-mail' : 'nenhuma com e-mail') + (ruins ? '. <b class="msg ruim">' + plural(ruins, 'linha com erro fica', 'linhas com erro ficam') + ' de fora</b>' : '') + '.</p>' +
        '<ul class="previa">' + p.map(function (x) { return '<li' + (x.erro ? ' class="ruim"' : '') + '><b>' + h(x.loja || '(sem nome)') + '</b><span>' + h(x.erro || x.email || 'sem e-mail: só cadastra a loja') + '</span></li>'; }).join('') + '</ul>' + recado() +
        '<div class="g"><button type="button" class="btn cta" data-importa="sim"' + (F.ocupado || !bons.length ? ' disabled' : '') + '>' + (F.ocupado ? h(F.passo || 'Importando…') : 'Importar') + '</button><button type="button" class="btn" data-importa="nao"' + (F.ocupado ? ' disabled' : '') + '>Cancelar</button></div></div>';
    }
    return '<div class="card"><h3>Importar a tabela de lojas</h3><p>Uma linha por loja, com o nome e o e-mail da loja. Aceita Excel (.xlsx) e CSV. Quem já tem acesso não muda.</p>' + recado() +
      '<div class="g"><label class="btn cta arq">' + ICO_UP + 'Escolher a tabela<input type="file" accept=".xlsx,.csv,.txt" data-tabela class="sr"></label>' +
      '<button type="button" class="btn" data-planilha>' + ICO_DL + 'Baixar a lista para preencher</button></div>' +
      '<details class="mais"><summary>Ou colar do Excel</summary><label class="campo"><span class="sr">Tabela colada</span><textarea id="c-cola" rows="5" data-c="cola" placeholder="002 - NITEROI; loja002@exemplo.com.br">' + h(F.cola) + '</textarea></label><button type="button" class="btn peq" data-colar>Ler a tabela</button></details></div>';
  }
  /* senhas do primeiro acesso, de uma vez, para quem ainda não entrou */
  function faltam() { return (F.lista || []).filter(function (a) { return a.id && a.ativo && a.trocar; }); }
  function cartaoPrimeiro() {
    var n = faltam().length; if (!n) return '';
    var c = F.confirma && F.confirma.id === 'todos';
    return '<div class="card"><h3>Senhas do primeiro acesso</h3><p>' + plural(n, 'acesso ainda não entrou', 'acessos ainda não entraram') + '. Gere para todos aqui, ou um por um na lista abaixo.</p>' +
      (c || F.passo ? '<p><b>Senhas provisórias já enviadas a quem ainda não entrou deixam de valer.</b></p><div class="g"><button type="button" class="btn cta" data-todos="sim"' + (F.ocupado ? ' disabled' : '') + '>' + (F.ocupado ? h(F.passo || 'Gerando…') : 'Gerar ' + plural(n, 'senha', 'senhas')) + '</button><button type="button" class="btn" data-todos="nao"' + (F.ocupado ? ' disabled' : '') + '>Cancelar</button></div>'
        : '<div class="g"><button type="button" class="btn" data-todos="pede"' + (F.ocupado ? ' disabled' : '') + '>Gerar para todos</button></div>') + '</div>';
  }
  function gerarTodas() {
    var L = faltam(), i = 0; F.novos = [];
    ocupa(function () {
      return (function prox() {
        if (i >= L.length) return Promise.resolve();
        var a = L[i++]; F.passo = 'Gerando ' + i + ' de ' + L.length + '…'; render();
        return N.acao({ acao: 'nova_senha', user_id: a.id, so_primeiro: true }).then(function (r) { F.novos.push({ loja: a.loja, email: a.email, pessoa: a.pessoa, senha: r.senha }); }, function (e) { if (e.tipo === 'sessao') throw e; F.novos.push({ loja: a.loja, email: a.email, erro: e.message }); }).then(prox);
      })();
    }, function () { F.passo = ''; F.confirma = null; render(); window.scrollTo(0, 0); return carregaAcessos(); });
  }
  function telaAcessos() {
    var temSenha = F.novos.some(function (x) { return x.senha; });
    var novos = F.novos.length ? '<div class="card novos"><h3>' + (temSenha ? 'Senhas provisórias' : 'O que não entrou') + '</h3>' + (temSenha ? '<p>Aparecem só agora. Copie e envie, ou baixe a lista, antes de sair desta tela.</p><div><button type="button" class="btn peq" data-senhas>' + ICO_DL + 'Baixar a lista com as senhas</button></div>' : '') + '<ul>' + F.novos.map(function (x, i) {
      return '<li class="' + (x.erro ? 'ruim' : '') + '"><span><b>' + h(x.loja) + '</b><small>' + h(x.email) + '</small></span>' + (x.erro ? '<span class="msg ruim">' + h(x.erro) + '</span>' : '<code>' + h(x.senha) + '</code><button type="button" class="btn peq" data-copia="' + i + '">' + (x.copiada ? 'Copiada' : 'Copiar mensagem') + '</button>') + '</li>';
    }).join('') + '</ul></div>' : '';
    var L = F.lista, b = F.busca.trim().toLowerCase(), V = (L || []).filter(function (a) { return !b || (a.loja + ' ' + a.email).toLowerCase().indexOf(b) >= 0; });
    var loj = (L || []).filter(function (a) { return !a.pessoa; }), com = loj.filter(function (a) { return a.id; }).length;
    var VP = V.filter(function (a) { return a.pessoa; }); V = V.filter(function (a) { return !a.pessoa; });
    function linhas(Q) { return '<ul class="escs acs">' + Q.map(linhaAcesso).join('') + (Q.length ? '' : '<li><span>Nenhuma loja com esse nome.</span></li>') + '</ul>'; }
    var tab = !L ? '<p class="obs">Carregando as lojas…</p>' : !loj.length ? '<p class="obs">Nenhuma loja cadastrada ainda. Importe a tabela acima.</p>' : linhas(V);
    function linhaAcesso(a) {
      var tag = !a.id ? ['', 'Sem acesso'] : !a.ativo ? ['ruim', 'Desligado'] : a.trocar ? ['', 'Falta o 1º acesso'] : ['ok', 'Ativo'], cf = F.confirma && F.confirma.id === a.id ? F.confirma.acao : '';
      var bt = !a.id || (a.adm && !a.trocar) ? '' : cf ? '<span class="obs">' + (cf === 'nova_senha' ? (a.trocar ? 'A senha provisória anterior deixa de valer.' : 'A senha atual deixa de valer.') : 'Perde o acesso na hora.') + '</span><button type="button" class="btn peq cta" data-acesso="' + cf + '|' + a.id + '|sim">' + (cf === 'nova_senha' ? 'Gerar senha' : 'Desligar') + '</button><button type="button" class="btn peq" data-acesso="cancela|' + a.id + '">Cancelar</button>'
        : a.ativo ? '<button type="button" class="btn peq" data-acesso="nova_senha|' + a.id + '">' + (a.trocar ? 'Gerar senha' : 'Nova senha') + '</button>' + (a.adm ? '' : '<button type="button" class="btn peq" data-acesso="desligar|' + a.id + '">Desligar</button>') : '<button type="button" class="btn peq" data-acesso="ligar|' + a.id + '|sim">Ligar de novo</button>';
      return '<li><span><b>' + h(a.loja) + '</b>' + (a.email ? '<small>' + h(a.email) + '</small>' : '') + '<small>' + (a.pessoa ? a.det : a.ult ? 'Última escala: ' + MESES[a.ult.mes - 1].toLowerCase() + ' de ' + a.ult.ano + (a.ult.concluida ? ', concluída' : ', em montagem') : 'Nenhuma escala salva') + '</small></span><span class="tag ' + tag[0] + '">' + tag[1] + '</span><span class="g">' + bt + '</span></li>';
    }
    return moldConta('Acessos das lojas', 'Administrador', novos + cartaoPrimeiro() + cartaoImportar() +
      (L && L.length ? '<div class="cabe-acs"><div><h2 style="font-size:28px">Lojas</h2><p class="obs">' + plural(loj.length, 'linha', 'linhas') + ', ' + com + ' com acesso criado</p></div><label class="campo">Procurar<input id="c-busca" type="search" value="' + h(F.busca) + '" data-c="busca" placeholder="Loja ou e-mail"></label></div>' : '') + tab + (VP.length ? '<h2 style="font-size:28px">Quem vê todas as lojas</h2>' + linhas(VP) : '') +
      '<div class="g conta-pe"><button type="button" class="mini" data-ir="escalas">Ver as escalas das lojas</button><button type="button" class="mini" data-ir="senha">Trocar a senha</button><button type="button" class="mini" data-sair>Sair</button></div>');
  }
  function carregaAcessos() { return N.acessos().then(function (L) { F.lista = L; if (S.tela === 'acessos') render(); }, function (e) { F.lista = F.lista || []; F.erro = e.message; if (S.tela === 'acessos') render(); }); }
  function ocupa(p, depois) {
    F.ocupado = true; F.erro = ''; F.ok = ''; render();
    return p().then(function (r) { F.ocupado = false; return depois(r); }).catch(function (e) { F.ocupado = false; F.passo = ''; F.erro = e.tipo ? e.message : 'Não deu certo. Tente de novo.'; render(); });
  }
  function mostraPrevia(L) { F.ok = ''; if (L.length) { F.previa = L; F.erro = ''; } else F.erro = 'Não achei lojas nesta tabela. Use uma linha por loja, com o nome e o e-mail.'; render(); }
  function importarTabela() {
    var L = F.previa.filter(function (x) { return !x.erro; }), com = L.filter(function (x) { return x.email; }), i = 0, bons = 0, novas = 0;
    ocupa(function () {
      F.novos = []; F.passo = 'Cadastrando as lojas…';
      return N.acao({ acao: 'importar_lojas', nomes: L.map(function (x) { return x.loja; }) }).then(function (r) {
        novas = r.novas; return N.acessos();
      }).then(function (T) {
        var tem = {}; T.forEach(function (a) { if (a.email) tem[a.email] = 1; });
        com = com.filter(function (x) { return !tem[x.email]; });
        return (function prox() {
          if (i >= com.length) return Promise.resolve();
          var x = com[i++]; F.passo = 'Criando acesso ' + i + ' de ' + com.length + '…'; render();
          return N.acao({ acao: 'criar', loja: x.loja, email: x.email }).then(function (r) { bons++; F.novos.push({ loja: r.loja, email: r.email, senha: r.senha }); }, function (e) {
            if (e.tipo === 'sessao') throw e;
            F.novos.push({ loja: x.loja, email: x.email, erro: e.message });
          }).then(prox);
        })();
      });
    }, function () {
      F.previa = null; F.passo = ''; F.cola = '';
      F.ok = plural(novas, 'loja nova', 'lojas novas') + ' e ' + plural(bons, 'acesso criado', 'acessos criados') + '.';
      render(); return carregaAcessos();
    });
  }
  function baixarLista() {
    var q = function (t) { t = String(t); if (/^[=+@-]/.test(t)) t = "'" + t; return /[;"\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t; };
    baixar(new Blob(['﻿Loja;E-mail da loja\r\n' + (F.lista || []).filter(function (a) { return !a.pessoa; }).map(function (a) { return q(a.loja) + ';' + q(a.email); }).join('\r\n') + '\r\n'], { type: 'text/csv;charset=utf-8' }), 'Lojas e e-mails.csv');
  }
  function baixarSenhas() {
    var q = function (t) { t = String(t); return /[;"\n]/.test(t) ? '"' + t.replace(/"/g, '""') + '"' : t; };
    baixar(new Blob(['\uFEFFAcesso;E-mail;Senha provisória\r\n' + F.novos.filter(function (x) { return x.senha; }).map(function (x) { return [x.loja, x.email, x.senha].map(q).join(';'); }).join('\r\n') + '\r\n'], { type: 'text/csv;charset=utf-8' }), 'Senhas do primeiro acesso.csv');
  }
  function copiar(x) {
    var t = mensagem(x), feito = function () { x.copiada = true; render(); };
    if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(t).then(feito, function () { window.prompt('Copie a mensagem:', t); });
    else window.prompt('Copie a mensagem:', t);
  }
  function limpaConta() { Object.assign(F, { aberta: null, base: '', lista: null, previa: null, novos: [], ano: null, confirma: null, ok: '', cola: '', busca: '', ocupado: false }); trocarS(lerLocal()); }

  document.addEventListener('submit', function (ev) {
    var f = ev.target.dataset.form; if (!f) return; ev.preventDefault(); if (F.ocupado) return;
    var v = function (id) { return document.getElementById(id).value; };
    if (f === 'entrar') { var em = v('c-email'), se = v('c-senha'); F.email = em; ocupa(function () { return N.entrar(em, se); }, function () { ir(aposEntrar()); }); }
    if (f === 'senha') {
      var at = v('c-atual'), nv = v('c-nova');
      if (nv !== v('c-rep')) { F.erro = 'As duas senhas novas não são iguais.'; F.ok = ''; render(); return; }
      ocupa(function () { return N.trocarSenha(at, nv); }, function () { ir(aposEntrar()); F.ok = 'Senha salva.'; render(); });
    }
    if (f === 'nova') abrirEIr(F.ano, F.mes);
  });
  function abrirEIr(ano, mes) {
    F.ocupado = true; render();
    abrirMes(ano, mes).then(function () { ir(S.esc && liberada('escala') ? 'escala' : 'loja'); }, function () { render(); });
  }
  /* devolve true quando o clique era destas telas */
  function cliqueConta(ds) {
    if (ds.abrir) { var q = ds.abrir.split('|'); abrirEIr(q[0], q[1]); return true; }
    if (ds.copia != null) { copiar(F.novos[+ds.copia]); return true; }
    if (ds.ver) { var vr = ds.ver.split('|'); verEscala(vr[0], vr[1], vr[2]); return true; }
    if ('senhas' in ds) { baixarSenhas(); return true; }
    if (ds.todos) { if (ds.todos === 'sim') gerarTodas(); else { F.confirma = ds.todos === 'pede' ? { id: 'todos' } : null; render(); } return true; }
    if ('planilha' in ds) { baixarLista(); return true; }
    if ('colar' in ds) { mostraPrevia(window.TabelaLojas.deTexto(F.cola)); return true; }
    if (ds.importa) { if (ds.importa === 'sim') importarTabela(); else { F.previa = null; F.erro = ''; render(); } return true; }
    if ('sair' in ds) {
      F.ok = ''; F.erro = '';
      N.enviar().then(function () {
        if (!N.perfil) return;
        if (N.temPendente() && !window.confirm('Há alterações que ainda não foram salvas no sistema. Se sair agora, elas se perdem. Sair mesmo assim?')) return;
        N.sair();
      });
      return true;
    }
    if (ds.conflito) {
      var c = N.conflito; if (!c) return true;
      N.resolver(ds.conflito === 'aqui').then(function (d) {
        if (d && F.aberta && F.aberta.ano === c.ano && F.aberta.mes === c.mes) { trocarS(Object.assign({}, d, { ano: c.ano, mes: c.mes })); fixaBase(); if (['escala', 'fim'].indexOf(S.tela) >= 0) S.tela = liberada('escala') && S.esc ? 'escala' : 'loja'; }
        render();
      }, function () { render(); });
      return true;
    }
    if (ds.acesso) {
      var a = ds.acesso.split('|');
      if (a[0] === 'cancela') { F.confirma = null; render(); return true; }
      if (a[2] !== 'sim') { F.confirma = { id: a[1], acao: a[0] }; render(); return true; }
      F.confirma = null;
      var alvo = F.lista.filter(function (x) { return x.id === a[1]; })[0];
      ocupa(function () { return N.acao({ acao: a[0], user_id: a[1] }); }, function (r) { if (r.senha) { F.novos = [{ loja: alvo.loja, email: alvo.email, pessoa: alvo.pessoa, senha: r.senha }]; window.scrollTo(0, 0); } else F.ok = (alvo.pessoa ? alvo.email : alvo.loja) + (a[0] === 'ligar' ? ': acesso ligado.' : ': acesso desligado.'); return carregaAcessos(); });
      return true;
    }
    return false;
  }
  function trocaMesNuvem(ano, mes) { abrirMes(ano, mes).then(function () { render(); }, function () { render(); window.alert('Não deu para abrir este mês: ' + F.erro); }); }

  N.aoMudar = function (tudo) { if (tudo) { render(); return; } var el = document.getElementById('st-nuvem'); if (el) { el.textContent = estadoTxt(); el.setAttribute('data-e', N.estado); } };
  N.aoCair = function (msg) { limpaConta(); F.erro = msg || ''; S.tela = 'capa'; history.replaceState(null, '', '#' + S.tela); render(); window.scrollTo(0, 0); };
