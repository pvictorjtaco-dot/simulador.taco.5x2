/* Simulador de Escala 5x2 Taco 2027 | telas */
(function () {
  'use strict';
  var C = window.EscCore;
  var CHAVE = 'taco-escala-2027';
  var CARGOS = [
    { k: 'ger', nome: 'Gerente', plural: 'Gerente', cor: '#0C1524' },
    { k: 'sub', nome: 'Subgerente', plural: 'Subgerente', cor: '#324673' },
    { k: 'ven', nome: 'Vendedor', plural: 'Vendedores', cor: '#D20A64' },
    { k: 'cx', nome: 'Operador de caixa', plural: 'Caixa', cor: '#F57D32' },
    { k: 'aux', nome: 'Auxiliar de loja', plural: 'Auxiliares', cor: '#FFCD28' }
  ];
  var GRUPOS = [['lid', 'Liderança', '#0C1524'], ['ven', 'Vendedores', '#D20A64'], ['cx', 'Operadores de caixa', '#F57D32'], ['aux', 'Auxiliares de loja', '#FFCD28']];
  var TURNO_UI = { A: 'M', I: 'I', F: 'N' }, TURNO_MOTOR = { M: 'A', I: 'I', N: 'F' };
  var TURNO_NOME = { M: 'manhã', I: 'intermediário', N: 'noite' };
  var ETAPAS = [['loja', 'Loja', 'Loja, mês e tipo'], ['equipe', 'Equipe', 'Pessoas por cargo'], ['turnos', 'Turnos', 'Horários da loja e turnos'], ['folgas', 'Folgas', 'Peso de folga de cada dia'], ['escala', 'Escala', 'Conferir e ajustar']];
  var MESES = C.MESES, DOWS = C.DOWS;
  var DOW_LONGO = ['Domingo', 'Segunda', 'Terça', 'Quarta', 'Quinta', 'Sexta', 'Sábado'];
  var ANOS = [2026, 2027, 2028, 2029, 2030];

  function vazioH() { return { abre: ['', ''], M: ['', ''], I: ['', ''], N: ['', ''] }; }
  /* horário padrão da rede: 8h trabalhadas + 1h de almoço = 9h na loja; limite de 42h por semana.
     Shopping: seg a sáb 10h às 22h, domingo e feriado 13h às 21h. Rua: seg a sáb 9h às 18h.
     A manhã entra 30 min antes de a loja abrir e a noite sai 30 min depois de ela fechar.
     O intermediário é sugestão do simulador. */
  var LIMITE = 42;
  function horarioPadrao(tipo) {
    var semana = tipo === 'rua'
      ? { abre: ['09:00', '18:00'], M: ['08:30', '17:30'], I: ['09:00', '18:00'], N: ['09:30', '18:30'] }
      : { abre: ['10:00', '22:00'], M: ['09:30', '18:30'], I: ['11:30', '20:30'], N: ['13:30', '22:30'] };
    return { sem: JSON.parse(JSON.stringify(semana)), sab: JSON.parse(JSON.stringify(semana)), dom: { abre: ['13:00', '21:00'], M: ['12:30', '21:30'], I: ['12:30', '21:30'], N: ['12:30', '21:30'] } };
  }
  function padrao() {
    return {
      tela: 'capa', loja: '', ano: 2027, mes: 1, tipo: 'shop', reg: null, regs: [],
      equipe: [], usaI: true, intervalo: 60, jornada: LIMITE,
      h: horarioPadrao('shop'), domFechado: false,
      pct: { 1: 20, 2: 20, 3: 20, 4: 20, 5: 20, 6: 0, 0: 33 },
      esc: null, msg: '', msgOk: true, aba: 'regras', volta: 'capa'
    };
  }
  var S = lerLocal();
  function lerLocal() {
  var S;
  try { S = Object.assign(padrao(), JSON.parse(localStorage.getItem(CHAVE) || '{}')); } catch (e) { S = padrao(); }
  /* a caixa "Loja fechada aos domingos" passou a vir desmarcada: zera a marcação antiga, que vinha do padrão */
  if (!S.dom2) { S.domFechado = false; S.dom2 = true; }
  /* quem abriu antes do horário padrão: o tipo de dia que estava todo em branco recebe o horário da rede */
  if (!S.hpad) { var hp = horarioPadrao(S.tipo); ['sem', 'sab', 'dom'].forEach(function (k) { var x = S.h[k]; if (!x || ['abre', 'M', 'I', 'N'].every(function (t) { return !x[t] || (!x[t][0] && !x[t][1]); })) S.h[k] = hp[k]; }); if (+S.jornada === 40) S.jornada = 42; S.hpad = true; }
  /* loja de rua que ficou com o horário do shopping: passa para o horário padrão da rua */
  if (!S.hrua) { if (S.tipo === 'rua' && JSON.stringify(S.h) === JSON.stringify(horarioPadrao('shop'))) S.h = horarioPadrao('rua'); S.hrua = true; }
  S.jornada = LIMITE; /* limite semanal fixo de 42h */
  S.msg = '';
  return S;
  }
  function salvar() { if (N.gerente()) { salvarNuvem(); if (!F.aberta) return; } try { var c = Object.assign({}, S); if (c.esc) { c.esc = Object.assign({}, c.esc, { pop: null, sheet: null, confirma: false, hist: [] }); } if (N.gerente()) N.cache({ s: c, v: N.versoes[S.ano + '-' + S.mes] || 0 }); else localStorage.setItem(CHAVE, JSON.stringify(c)); } catch (e) { /* sem armazenamento: segue sem guardar */ } }

  /* ---------- utilidades ---------- */
  function h(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  /* celular: telas próprias (escala por semana, um tipo de dia por vez nos turnos) */
  var MQ = window.matchMedia('screen and (max-width:640px)');
  function noCel() { return MQ.matches; }
  function nDias() { return new Date(Date.UTC(S.ano, S.mes, 0)).getUTCDate(); }
  function primeiro() { return C.dn(S.ano, S.mes, 1); }
  function min(t) { if (!t) return null; var p = String(t).split(':'); return (+p[0] || 0) * 60 + (+p[1] || 0); }
  function horasTrab(par) {
    var a = min(par[0]), b = min(par[1]); if (a == null || b == null) return 0;
    var span = b - a; if (span <= 0) span += 1440;
    var desc = span > 360 ? (+S.intervalo || 0) : span > 240 ? 15 : 0;
    return Math.max(0, span - desc) / 60;
  }
  /* ---------- simulação da semana de um vendedor, a partir dos horários preenchidos ---------- */
  function hTxt(t) { if (!t) return '—'; var p = t.split(':'); return (+p[0]) + 'h' + (p[1] !== '00' ? p[1] : ''); }
  function hDur(x) { var m = Math.round(x * 60), hh = Math.floor(m / 60), mm = m % 60; return hh + 'h' + (mm ? String(mm).padStart(2, '0') : ''); }
  function intervaloTxt(par) { var a = min(par[0]), b = min(par[1]); if (a == null || b == null) return ''; var s = b - a; if (s <= 0) s += 1440; return s > 360 ? (+S.intervalo === 60 ? '1h' : +S.intervalo === 90 ? '1h30' : '2h') : s > 240 ? '15 min' : '—'; }
  function simulacao(tipo, hh, domFechado, titulo) {
    var T = S.simT === 'I' || S.simT === 'N' ? S.simT : 'M', NOMET = { M: 'da manhã', I: 'do intermediário', N: 'da noite' };
    var ehRua = tipo === 'rua', domAb = !ehRua || !domFechado;
    var CURTO = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
    var fixa = ehRua ? 3 : 2, varia = ehRua ? 5 : 4;
    function semana(rot, folgaDom) {
      var tot = 0, dias = [];
      var cels = CURTO.map(function (nm, i) {
        var k = i === 0 ? 'dom' : i === 6 ? 'sab' : 'sem', cod = null;
        if (i === 0 && !domAb) cod = 'X';
        else if (i === fixa) cod = 'FF';
        else if (i === 0 && folgaDom) cod = 'FG';
        else if (i === varia && !folgaDom && domAb) cod = 'FG';
        if (cod) { dias.push(0); return '<td class="' + cod + '">' + (cod === 'X' ? 'fechada' : cod) + '</td>'; }
        var v = hh[k][T] || hh[k].M, x = horasTrab(v); tot += x; dias.push(1);
        return '<td>' + hTxt(v[0]) + '<small>' + hTxt(v[1]) + '</small></td>';
      }).join('');
      return { tot: tot, dias: dias, html: '<tr><th>' + rot + '</th>' + cels + '<td class="tot">' + hDur(tot) + '</td></tr>' };
    }
    var sems = domAb ? [semana('Semana A', false), semana('Semana B', true)] : [semana('Semana', false)];
    var seq = [], run = 0, maior = 0; sems.concat(sems).forEach(function (w) { seq = seq.concat(w.dias); });
    seq.forEach(function (d) { run = d ? run + 1 : 0; if (run > maior) maior = run; });
    var pior = Math.max.apply(null, sems.map(function (w) { return w.tot; })), folga = LIMITE - pior, ok = folga >= -0.001 && maior <= 6;
    var res = ok ? hDur(pior) + ' por semana · ' + (folga < 0.01 ? 'no limite de ' + LIMITE + 'h' : hDur(folga) + ' abaixo do limite') + ' · até ' + maior + ' dias seguidos'
      : (folga < -0.001 ? hDur(-folga) + ' acima do limite de ' + LIMITE + 'h' : 'Mais de 6 dias seguidos') + ' · revise os horários';
    return '<div class="sim"><div class="cab"><b>' + (titulo || 'Exemplo') + '</b><span class="simt"><span class="seg" role="group" aria-label="Turno simulado">' + ['M', 'I', 'N'].map(function (t) { return '<button type="button" data-simt="' + t + '" aria-pressed="' + (t === T) + '">' + { M: 'Manhã', I: 'Intermediário', N: 'Noite' }[t] + '</button>'; }).join('') + '</span><span class="simd">vendedor ' + NOMET[T] + ' · folga fixa ' + (ehRua ? 'quarta' : 'terça') + '</span></span></div>' +
      '<div class="rola"><table><tr><th></th>' + CURTO.map(function (d) { return '<th>' + d + '</th>'; }).join('') + '<th>Total</th></tr>' + sems.map(function (w) { return w.html; }).join('') + '</table></div>' +
      '<p class="res ' + (ok ? 'bom' : 'ruim') + '">' + res + '</p></div>';
  }
  function quadroHorario(ajuda) {
    var topo = '<div class="horpad"><div class="cab"><b class="t">Horário padrão da rede</b><span>8h trabalhadas + 1h de almoço · até ' + LIMITE + 'h por semana</span></div>';
    if (ajuda) return topo + '<p class="obs">Shopping: seg a sáb 10h às 22h, domingo 13h às 21h. Rua: seg a sáb 9h às 18h. A manhã entra 30 min antes de abrir; a noite sai 30 min depois de fechar.</p>' +
      simulacao('shop', horarioPadrao('shop'), false, 'Shopping') + simulacao('rua', horarioPadrao('rua'), true, 'Rua') + '</div>';
    return topo + simulacao(S.tipo, S.h, S.domFechado, 'Simulação com os horários acima') + '</div>';
  }
  function fmtH(x) { return String(Math.round(x * 10) / 10).replace('.', ','); }
  function uid() { return 'p' + Math.random().toString(36).slice(2, 9); }
  var ARROW_R = '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M3 9h11M10 4.5L14.5 9 10 13.5" stroke="currentColor" stroke-width="2"/></svg>';
  var ARROW_L = '<svg width="18" height="18" viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M15 9H4M8 4.5L3.5 9 8 13.5" stroke="currentColor" stroke-width="2"/></svg>';
  var CHECK = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M3 8.5l3.2 3L13 4.5" stroke="#fff" stroke-width="2"/></svg>';
  var ICO_DL = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 2v8M4.5 6.5L8 10l3.5-3.5M3 13h10" stroke="currentColor" stroke-width="2"/></svg>';
  var ICO_UP = '<svg width="16" height="16" viewBox="0 0 16 16" fill="none" aria-hidden="true"><path d="M8 11V3M4.5 6.5L8 3l3.5 3.5M3 13h10" stroke="currentColor" stroke-width="2"/></svg>';
  var PLUS = '<svg width="14" height="14" viewBox="0 0 14 14" fill="none" aria-hidden="true"><path d="M7 1v12M1 7h12" stroke="currentColor" stroke-width="2"/></svg>';

  /* ---------- calendário: feriados nacionais e datas do varejo ---------- */
  function pascoa(y) {
    var a = y % 19, b = Math.floor(y / 100), c = y % 100, d = Math.floor(b / 4), e = b % 4, f = Math.floor((b + 8) / 25), g = Math.floor((b - f + 1) / 3);
    var hh = (19 * a + b - d - g + 15) % 30, i = Math.floor(c / 4), k = c % 4, l = (32 + 2 * e + 2 * i - hh - k) % 7, m = Math.floor((a + 11 * hh + 22 * l) / 451);
    var mes = Math.floor((hh + l - 7 * m + 114) / 31), dia = ((hh + l - 7 * m + 114) % 31) + 1;
    return C.dn(y, mes, dia);
  }
  function nDomingo(y, m, n) { var d = C.dn(y, m, 1); while (C.dowOf(d) !== 0) d++; return d + 7 * (n - 1); }
  function datasDoAno(y) {
    var p = pascoa(y), L = [];
    function add(d, nome, tipo, fechado) { L.push({ d: d, nome: nome, tipo: tipo, fechado: !!fechado }); }
    add(C.dn(y, 1, 1), 'Confraternização Universal', 'nacional', true);
    add(p - 48, 'Carnaval', 'data'); add(p - 47, 'Carnaval', 'data');
    add(p - 2, 'Paixão de Cristo', 'nacional');
    add(C.dn(y, 4, 21), 'Tiradentes', 'nacional');
    add(C.dn(y, 5, 1), 'Dia do Trabalho', 'nacional');
    add(nDomingo(y, 5, 2), 'Dia das Mães', 'data');
    add(C.dn(y, 6, 12), 'Dia dos Namorados', 'data');
    add(nDomingo(y, 8, 2), 'Dia dos Pais', 'data');
    add(C.dn(y, 9, 7), 'Independência do Brasil', 'nacional');
    add(C.dn(y, 10, 12), 'Nossa Senhora Aparecida', 'nacional');
    add(C.dn(y, 11, 2), 'Finados', 'nacional');
    add(C.dn(y, 11, 15), 'Proclamação da República', 'nacional');
    add(C.dn(y, 11, 20), 'Dia da Consciência Negra', 'nacional');
    var q = C.dn(y, 11, 1); while (C.dowOf(q) !== 4) q++; add(q + 22, 'Black Friday', 'data');
    add(C.dn(y, 12, 24), 'Véspera de Natal · horário reduzido', 'reduzido');
    add(C.dn(y, 12, 25), 'Natal', 'nacional', true);
    add(C.dn(y, 12, 31), 'Véspera de Ano Novo · horário reduzido', 'reduzido');
    return L;
  }
  function regsValidos() { return S.reg === 'sim' ? S.regs.filter(function (r) { return r.dia >= 1 && r.dia <= nDias() && String(r.nome || '').trim(); }) : []; }
  /* datas marcadas do mês: [{dia, nome, tipo, padrao}] */
  function datasDoMes() {
    var f = primeiro(), n = nDias(), out = {};
    datasDoAno(S.ano).forEach(function (x) {
      if (x.d < f || x.d >= f + n) return;
      var dia = x.d - f + 1;
      if (out[dia] && out[dia].tipo === 'nacional') return;
      out[dia] = { dia: dia, nome: x.nome, tipo: x.tipo, fechado: x.fechado };
    });
    regsValidos().forEach(function (r) { out[+r.dia] = { dia: +r.dia, nome: String(r.nome).trim(), tipo: 'regional', loja: r.loja || 'dom' }; });
    return out;
  }
  var ROT_TIPO = { nacional: 'Feriado nacional', regional: 'Feriado regional · informado por você', data: 'Data comemorativa · só destacada', reduzido: 'Horário reduzido · só destacado' };
  function rua() { return S.tipo === 'rua'; }
  function domAberto() { return !rua() || !S.domFechado; }
  /* estado de cada dia do mês: normal, dom (horário de domingo e feriado) ou fechado */
  function estadoPadrao(dia, dt) {
    var dw = C.dowOf(primeiro() + dia - 1);
    if (dt && dt.tipo === 'nacional') return dt.fechado || !domAberto() ? 'fechado' : 'dom';
    if (dt && dt.tipo === 'regional') { if (dt.loja === 'fechada') return 'fechado'; if (dt.loja === 'normal') return dw === 0 ? (domAberto() ? 'dom' : 'fechado') : 'normal'; return domAberto() ? 'dom' : 'fechado'; }
    if (dw === 0) return domAberto() ? 'dom' : 'fechado';
    return 'normal';
  }
  function infoDia(dia) {
    var dt = datasDoMes()[dia] || null, pad = estadoPadrao(dia, dt);
    var mod = S.esc && S.esc.dmod && S.esc.dmod[dia];
    var est = mod || pad;
    if (rua() && C.dowOf(primeiro() + dia - 1) === 0) est = 'fechado';
    return { dia: dia, dt: dt, estado: est, mudou: !!mod && mod !== pad, feriado: !!dt && (dt.tipo === 'nacional' || dt.tipo === 'regional') };
  }
  function tipoDia(dia) {
    var i = infoDia(dia), dw = C.dowOf(primeiro() + dia - 1);
    if (i.estado === 'dom' && domAberto()) return 'dom';
    if (dw === 0) return domAberto() ? 'dom' : 'sem';
    return dw === 6 ? 'sab' : 'sem';
  }

  /* ---------- etapa 2: equipe ---------- */
  function ordenar() { S.equipe.sort(function (a, b) { return a.cargo - b.cargo; }); }
  function contar(c) { return S.equipe.filter(function (p) { return p.cargo === c; }).length; }
  function importarTexto(txt) {
    var ch = String.fromCharCode;
    var linhas = String(txt).split(ch(65279)).join('').split(ch(10)).map(function (l) { return l.split(ch(13)).join('').split(ch(9)).join(';').split(',').join(';').split(';'); })
      .filter(function (x) { return x[0] && x[0].trim() && x[0].trim().toLowerCase() !== 'nome'; });
    function mapa(c) { c = String(c || '').toLowerCase(); return c.indexOf('subger') >= 0 ? 1 : c.indexOf('gerent') >= 0 ? 0 : c.indexOf('vend') >= 0 ? 2 : c.indexOf('caix') >= 0 ? 3 : c.indexOf('aux') >= 0 ? 4 : -1; }
    var ok = 0, ruins = [];
    linhas.forEach(function (x) { var c = mapa(x[1]); if (c < 0) ruins.push(x[0].trim()); else { S.equipe.push({ id: uid(), nome: x[0].trim(), cargo: c }); ok++; } });
    ordenar();
    if (!ok) { S.msg = 'Não achei ninguém no arquivo. Use o modelo: uma pessoa por linha, com nome e cargo.'; S.msgOk = false; return; }
    S.msg = ok + (ok === 1 ? ' pessoa importada.' : ' pessoas importadas.') + (ruins.length ? ' Sem cargo reconhecido: ' + ruins.join(', ') + '.' : ' Confira a lista abaixo.');
    S.msgOk = !ruins.length;
  }
  function modeloCSV() {
    var t = 'Nome;Cargo\r\nMaria Souza;Gerente\r\nJoão Lima;Subgerente\r\nAna Costa;Vendedor\r\nCarlos Dias;Operador de caixa\r\nPaula Reis;Auxiliar de loja\r\n';
    baixar(new Blob(['﻿' + t], { type: 'text/csv;charset=utf-8' }), 'modelo-quadro-taco.csv');
  }
  function baixar(blob, nome) {
    var a = document.createElement('a'); a.href = URL.createObjectURL(blob); a.download = nome;
    document.body.appendChild(a); a.click(); setTimeout(function () { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
  }

  /* ---------- travas de cada etapa ---------- */
  function trava(etapa) {
    if (etapa === 'loja') {
      if (!String(S.loja).trim()) return 'Falta o nome da loja.';
      if (!S.reg) return 'Responda se há feriado da cidade ou do estado.';
      if (S.reg === 'sim' && (!S.regs.length || S.regs.some(function (r) { return !(r.dia >= 1 && r.dia <= nDias()) || !String(r.nome || '').trim(); }))) return 'Complete o dia e o nome do feriado regional.';
      return '';
    }
    if (etapa === 'equipe') {
      if (!S.equipe.length) return 'Adicione as pessoas da loja.';
      var g = contar(0);
      if (!g) return 'Falta adicionar o gerente.';
      if (g > 1) return 'A loja só pode ter 1 gerente.';
      if (S.equipe.length < 3) return 'Adicione pelo menos 3 pessoas.';
      var sem = S.equipe.filter(function (p) { return !String(p.nome).trim(); }).length;
      if (sem) return 'Falta o nome de ' + sem + (sem === 1 ? ' pessoa.' : ' pessoas.');
      return '';
    }
    if (etapa === 'turnos') {
      var faltam = [], longos = [];
      colunas().forEach(function (c) {
        if (c.off) return;
        if (linhasT().some(function (r) { return !S.h[c.k][r[0]][0] || !S.h[c.k][r[0]][1]; })) faltam.push(c.nome);
        else if (longo(c.k)) longos.push(c.nome);
      });
      if (faltam.length) return 'Falta preencher: ' + faltam.join(', ') + '.';
      if (longos.length) return 'Turno com mais de 8 horas trabalhadas em: ' + longos.join(', ') + '.';
      return '';
    }
    if (etapa === 'folgas') {
      var t = somaSemana();
      if (t !== 100) return t < 100 ? 'Faltam ' + (100 - t) + '% para fechar 100%.' : 'Passou ' + (t - 100) + '% de 100%.';
      return '';
    }
    return '';
  }
  function liberada(etapa) { var i = ETAPAS.map(function (e) { return e[0]; }).indexOf(etapa); for (var j = 0; j < i; j++) if (trava(ETAPAS[j][0])) return false; return true; }

  /* ---------- etapa 3: turnos ---------- */
  function colunas() { return [{ k: 'sem', nome: 'Segunda a sexta' }, { k: 'sab', nome: 'Sábado' }, { k: 'dom', nome: 'Domingo e feriado', off: !domAberto() }]; }
  function linhasT() { return [['abre', 'Loja aberta', 'abre e fecha', '#AEB6C2'], ['M', 'Manhã', 'turno M', '#324673'], ['I', 'Intermediário', 'turno I', '#6EAAC0'], ['N', 'Noite', 'turno N', '#D20A64']].filter(function (r) { return r[0] !== 'I' || S.usaI; }); }
  function longo(c) { return ['M', 'I', 'N'].some(function (k) { return (k !== 'I' || S.usaI) && horasTrab(S.h[c][k]) > 8; }); }

  /* ---------- etapa 4: folgas ---------- */
  function diasSemana() { return [1, 2, 3, 4, 5].concat(rua() ? [6] : []); }
  function somaSemana() { return diasSemana().reduce(function (a, i) { return a + (+S.pct[i] || 0); }, 0); }

  /* ---------- escala ---------- */
  /* dados que montam a escala: se nada mudou desde a última, voltar e avançar mantém os ajustes feitos à mão */
  function emOrdem(x) { if (Array.isArray(x)) return x.map(emOrdem); if (x && typeof x === 'object') { var o = {}; Object.keys(x).sort().forEach(function (k) { o[k] = emOrdem(x[k]); }); return o; } return x; }
  function assinatura() { return JSON.stringify(emOrdem(dadosBase())); }
  function dadosBase() { return [S.ano, S.mes, S.tipo, S.reg, S.regs, S.equipe.map(function (p) { return [p.id, p.cargo]; }), S.usaI, S.intervalo, S.h, S.domFechado, S.pct]; }
  function novaEscala() { S.esc = { base: assinatura(), fixos: {}, tfix: {}, ov: {}, dmod: {}, hist: [], view: 'mes', sem: 0, pop: null, confirma: false, xmsg: '' }; }
  function nomes() {
    var out = {}, cnt = {};
    S.equipe.forEach(function (p) { var k = CARGOS[p.cargo].k; cnt[k] = (cnt[k] || 0) + 1; out[k + cnt[k]] = String(p.nome).trim() || CARGOS[p.cargo].nome; });
    return out;
  }
  function gerar() {
    var counts = {}; CARGOS.forEach(function (c, i) { counts[c.k] = contar(i); });
    var status = {}, fer = {}, n = nDias();
    for (var dia = 1; dia <= n; dia++) { var i = infoDia(dia); if (i.estado === 'fechado') status[dia] = 'X'; else if (i.feriado) fer[dia] = 1; }
    var f = primeiro();
    var E = {
      y: S.ano, m: S.mes, vig: C.dn(S.ano, 1, 1), tipo: S.tipo, counts: counts, nomes: nomes(), pct: S.pct, status: status, feriados: fer,
      fixos: S.esc.fixos, tfix: S.esc.tfix, overrides: S.esc.ov, semI: !S.usaI, jornada: +S.jornada,
      janela: function (code, d) { var v = S.h[tipoDia(d - f + 1)][TURNO_UI[code]], a = min(v[0]), b = min(v[1]); return a == null || b == null ? null : [a, b <= a ? b + 1440 : b]; },
      horasDe: function (code, d) { var t = tipoDia(d - f + 1); return horasTrab(S.h[t][TURNO_UI[code]]); }
    };
    return C.gerar(E);
  }
  function guardar() { var e = S.esc; e.hist.push(JSON.stringify({ fixos: e.fixos, tfix: e.tfix, ov: e.ov, dmod: e.dmod })); if (e.hist.length > 40) e.hist.shift(); }
  function desfazer() { var e = S.esc, x = e.hist.pop(); if (!x) return; Object.assign(e, JSON.parse(x)); e.pop = null; }
  function horasPessoa(R, p, dias) {
    var f = R.first, t = 0;
    dias.forEach(function (d) { if (!R.inM(d)) return; var c = R.grid[p.id][d]; if (c === 'A' || c === 'I' || c === 'F') t += horasTrab(S.h[tipoDia(d - f + 1)][TURNO_UI[c]]); });
    return t;
  }
  function codUI(c) { return TURNO_UI[c] || (c === 'X' ? '–' : c); }

  /* =========================== telas =========================== */
  function topo(sub) {
    return '<header class="top"><a class="marca" href="#capa" data-ir="capa" aria-label="Início"><img src="logo-taco-branco.png" alt="TACO"><span class="sep"></span><span>Simulador de Escala 5x2</span></a>' +
      '<div class="dir"><span class="sub">' + h(sub) + '</span>' + topoConta() + '<button type="button" class="btn-ajuda" data-ajuda><i>?</i>Ajuda</button></div></header>' +
      '<div class="faixa" aria-hidden="true"><div style="background:#324673"></div><div style="background:#6EAAC0"></div><div style="background:#D20A64"></div><div style="background:#F57D32"></div><div style="background:#FFCD28"></div></div>';
  }
  function lado(cur, dica) {
    var it = ETAPAS.map(function (e, i) {
      var cls = i < cur ? 'feito' : i === cur ? 'agora' : '';
      var box = i < cur ? CHECK : String(i + 1);
      var pode = i <= cur || liberada(e[0]);
      var inner = '<span class="box">' + box + '</span><span><b>' + e[1] + '</b><small>' + e[2] + '</small></span>';
      return '<li class="' + cls + '">' + (pode && i !== cur && e[0] !== 'escala' ? '<button type="button" data-ir="' + e[0] + '">' + inner + '</button>' : inner) + '</li>';
    }).join('');
    return '<aside class="lado rise"><nav aria-label="Etapas"><ol class="etapas">' + it + '</ol></nav>' +
      '<div class="dica"><b>Dica</b><div>' + dica + '</div><button type="button" class="link" data-ajuda>Regras e dúvidas frequentes</button></div></aside>';
  }
  function rodape(cur) {
    var t = trava(ETAPAS[cur][0]);
    var back = cur > 0 ? '<button type="button" class="btn press" data-ir="' + ETAPAS[cur - 1][0] + '">' + ARROW_L + 'Voltar</button>' : '<button type="button" class="btn press" data-ir="capa">' + ARROW_L + 'Capa</button>';
    var label = cur === 3 ? 'Gerar a escala' : 'Avançar';
    return '<div class="rodape">' + back + '<span class="meio">Etapa ' + (cur + 1) + ' de 5</span><span class="dir">' +
      (t ? '<span class="bloq" role="status">' + h(t) + '</span><button type="button" class="btn off" aria-disabled="true" disabled>' + label + ARROW_R + '</button>'
        : '<button type="button" class="btn cta press" data-avancar="' + cur + '">' + label + ARROW_R + '</button>') + '</span></div>';
  }
  function moldura(cur, dica, corpo, larga) {
    return topo('Etapa ' + (cur + 1) + ' de 5 · ' + ETAPAS[cur][1]) + '<main class="moldura' + (larga ? ' larga' : '') + '">' + (larga ? '' : lado(cur, dica)) + '<section class="palco rise">' + corpo + '</section></main>';
  }

  /* ---------- capa ---------- */
  function telaCapa() {
    var passos = [['Loja', 'Nome, mês e tipo da loja.', '#324673'], ['Equipe', 'Nome e cargo de cada pessoa.', '#6EAAC0'], ['Turnos', 'Horário da loja e dos turnos.', '#D20A64'], ['Folgas', 'Dias com mais e menos folga.', '#F57D32'], ['Escala', 'Ajuste e baixe para o mural.', '#FFCD28']];
    var ex = [['Ana P.', 'M M FF M FG M M'], ['Bruno C.', 'N FG N FF N N N'], ['Camila F.', 'I I I FF I FC FG'], ['Diego M.', 'M FF M M M FG M'], ['Elaine T.', 'N N FG N FF N N']];
    var cls = { FF: 'background:#DCE3F0;color:#324673', FG: 'background:#DDEEF4;color:#2C6A80', FC: 'background:#FDE6D6;color:#A9500F' };
    var folha = '<div class="folha" aria-label="Exemplo da folha do mural"><b style="font-size:13px">Escala · Semana 2 · maio de 2027</b><table><tr><td></td>' + ['S', 'T', 'Q', 'Q', 'S', 'S', 'D'].map(function (x) { return '<td>' + x + '</td>'; }).join('') + '</tr>' +
      ex.map(function (r) { return '<tr><td class="n">' + r[0] + '</td>' + r[1].split(' ').map(function (c) { return '<td style="' + (cls[c] || 'background:#F4F5F7') + '">' + c + '</td>'; }).join('') + '</tr>'; }).join('') + '</table>' +
      '<p style="margin:8px 0 0;color:#5B6472">M manhã · I intermediário · N noite · FF folga fixa · FG folga variável · FC compensatória</p></div>';
    return '<header class="capa-hero"><div class="in rise"><img src="logo-taco-branco.png" alt="TACO"><span class="olho">Simulador de escala · versão 2027</span><span class="olho" style="letter-spacing:3px">Bem-vindo ao simulador</span>' +
      '<h1>Escala 5x2 da sua loja</h1><p>Monte, ajuste e baixe a escala do mês pronta para o mural.</p>' +
      '<button type="button" class="btn cta press" data-ir="' + entrada() + '" style="margin-top:10px;height:56px;padding:0 32px;font-size:17px">Acessar o simulador' + ARROW_R + '</button>' + (N.perfil ? '<button type="button" class="mini" data-ir="' + destino() + '">' + (N.perfil.trocar ? 'Criar a minha senha' : N.admin() ? 'Acessos das lojas' : h(N.perfil.loja)) + '</button>' : '<button type="button" class="mini" data-ir="entrar">Entrar com o acesso da loja</button>') + '</div></header>' +
      '<div class="faixa" aria-hidden="true"><div style="background:#324673"></div><div style="background:#6EAAC0"></div><div style="background:#D20A64"></div><div style="background:#F57D32"></div><div style="background:#FFCD28"></div></div>' +
      '<section class="capa-sec"><span class="olho">Como funciona</span><h2>Preencha, avance, ajuste. Pronto.</h2><ol class="passos">' +
      passos.map(function (p, i) { return '<li style="--c:' + p[2] + '"><big>' + (i + 1) + '</big><b>' + p[0] + '</b><span>' + p[1] + '</span></li>'; }).join('') + '</ol></section>' +
      '<section class="capa-sec mural" style="padding-top:0"><div style="display:flex;flex-direction:column;gap:14px;align-items:flex-start"><h2>Uma escala pronta para o mural da loja</h2><p class="lead">Um Excel com o mês e cada semana, com legenda. É imprimir e colar.</p>' +
      '<button type="button" class="btn cta press" data-ir="' + entrada() + '">Montar a escala' + ARROW_R + '</button></div>' + folha + '</section>' +
      '<footer class="pe"><span>Simulador de Escala 5x2 · versão 2027</span><span>Dúvidas sobre as regras? Fale com o seu supervisor.</span></footer>';
  }

  /* ---------- etapa 1 ---------- */
  function telaLoja() {
    var dts = datasDoMes(), lista = Object.keys(dts).map(Number).sort(function (a, b) { return a - b; });
    var anos = ANOS.indexOf(+S.ano) < 0 ? ANOS.concat([+S.ano]) : ANOS;
    var datas = lista.length ? '<div class="lista">' + lista.map(function (d) {
      var x = dts[d], est = estadoPadrao(d, x), dw = DOW_LONGO[C.dowOf(primeiro() + d - 1)].toLowerCase();
      var sub = dw + ' · ' + (x.tipo === 'nacional' || x.tipo === 'regional' ? (est === 'fechado' ? 'loja fechada' : est === 'dom' ? 'horário de domingos e feriados' : 'horário normal') : x.tipo === 'reduzido' ? 'horário reduzido' : 'só destaque');
      return '<div class="dt ' + (x.tipo === 'data' ? 'data' : x.tipo === 'reduzido' ? 'reduz' : x.tipo === 'regional' ? 'regional' : est === 'fechado' ? 'fechada' : '') + '"><big>' + C.pad(d) + '</big><span><b>' + h(x.nome) + '</b><small>' + h(sub) + '</small></span></div>';
    }).join('') + '</div>' : '<p style="margin:0;color:#AEB6C2;font-size:14px">Nenhuma data marcada neste mês.</p>';
    var regs = S.reg === 'sim' ? '<div style="display:flex;flex-direction:column;gap:10px">' + S.regs.map(function (r, i) {
      var okDia = r.dia >= 1 && r.dia <= nDias();
      return '<div class="linhareg"><label class="campo">Dia<input id="rg-d-' + i + '" type="number" min="1" max="' + nDias() + '" value="' + h(r.dia || '') + '" data-reg="' + i + '" data-campo="dia" class="' + (okDia ? '' : 'erro') + '"></label>' +
        '<label class="campo">Nome do feriado<input id="rg-n-' + i + '" type="text" value="' + h(r.nome || '') + '" placeholder="Ex.: Aniversário da cidade" data-reg="' + i + '" data-campo="nome" class="' + (String(r.nome || '').trim() ? '' : 'erro') + '"></label>' +
        '<label class="campo">A loja<select data-reg="' + i + '" data-campo="loja"><option value="dom"' + (r.loja === 'dom' ? ' selected' : '') + '>' + (window.innerWidth < 600 ? 'Horário dom. e feriados' : 'Horário de domingos e feriados') + '</option><option value="normal"' + (r.loja === 'normal' ? ' selected' : '') + '>Horário normal</option><option value="fechada"' + (r.loja === 'fechada' ? ' selected' : '') + '>Loja fechada</option></select></label>' +
        '<button type="button" class="x" data-rmreg="' + i + '" aria-label="Remover feriado">×</button></div>';
    }).join('') + '<div><button type="button" class="addc" data-addreg>' + PLUS + 'Adicionar outro feriado</button></div><p class="obs">Quem trabalhar no feriado ganha folga compensatória (FC).</p></div>' : '';
    var corpo = '<div style="display:flex;flex-direction:column;gap:12px"><span class="olho">Etapa 1 · Loja</span><h1>A loja e o mês da escala</h1><p class="lead">Os feriados nacionais já vêm marcados.</p></div>' +
      '<div class="grade3"><label class="campo">Nome da loja<input id="f-loja" type="text" value="' + h(S.loja) + '" placeholder="Ex.: Taco Shopping Centro" data-f="loja"' + (N.gerente() ? ' readonly' : '') + ' class="' + (String(S.loja).trim() ? '' : 'erro') + '"></label>' +
      '<label class="campo">Mês<select data-f="mes">' + MESES.map(function (m, i) { return '<option value="' + (i + 1) + '"' + (+S.mes === i + 1 ? ' selected' : '') + '>' + m + '</option>'; }).join('') + '</select></label>' +
      '<label class="campo">Ano<select data-f="ano">' + anos.map(function (a) { return '<option' + (+S.ano === a ? ' selected' : '') + '>' + a + '</option>'; }).join('') + '</select></label></div>' +
      '<div style="display:flex;flex-direction:column;gap:10px"><b style="font-size:14px">Tipo de loja</b><div class="tiles">' +
      '<button type="button" class="tile' + (rua() ? '' : ' sel') + '" data-tipo="shop" aria-pressed="' + !rua() + '"><b>Shopping</b><span>Abre todo dia. Domingo em revezamento.</span></button>' +
      '<button type="button" class="tile' + (rua() ? ' sel' : '') + '" data-tipo="rua" aria-pressed="' + rua() + '"><b>Loja de rua</b><span>Domingo aberto ou fechado, você escolhe.</span></button></div></div>' +
      '<div class="escuro"><div style="display:flex;justify-content:space-between;flex-wrap:wrap;gap:8px"><b>Datas já marcadas em ' + MESES[S.mes - 1].toLowerCase() + '</b></div>' + datas + '</div>' +
      '<div class="card' + (S.reg ? '' : ' alerta') + '"><h3>Tem feriado da cidade ou do estado em ' + MESES[S.mes - 1].toLowerCase() + '?</h3>' +
      '<div class="tiles" style="max-width:420px" role="radiogroup"><button type="button" role="radio" aria-checked="' + (S.reg === 'nao') + '" class="tile' + (S.reg === 'nao' ? ' sel' : '') + '" data-reg-r="nao" style="padding:12px 16px"><b style="font-size:15px">Não tem</b></button>' +
      '<button type="button" role="radio" aria-checked="' + (S.reg === 'sim') + '" class="tile' + (S.reg === 'sim' ? ' sel' : '') + '" data-reg-r="sim" style="padding:12px 16px"><b style="font-size:15px">Sim, tem feriado</b></button></div>' + regs + '</div>' + rodape(0);
    return moldura(0, 'Os feriados nacionais já vêm marcados. Informe só o <b>feriado da cidade ou do estado</b>.', corpo);
  }

  /* ---------- etapa 2 ---------- */
  function telaEquipe() {
    var res = [['Pessoas', S.equipe.length, '#AEB6C2']].concat(CARGOS.map(function (c, i) { return [c.plural, contar(i), c.cor]; }));
    var corpo = '<div style="display:flex;flex-direction:column;gap:12px"><span class="olho">Etapa 2 · Equipe</span><h1>Quem trabalha na loja</h1><p class="lead">Nome e cargo de cada pessoa.</p></div>' +
      '<div class="resumo">' + res.map(function (r) { return '<div class="' + (r[1] ? '' : 'zero') + '" style="border-color:' + r[2] + '"><b>' + r[1] + '</b><span>' + r[0] + '</span></div>'; }).join('') + '</div>' +
      '<div class="adds"><b>Adicionar</b>' +
      CARGOS.map(function (c, i) { return '<button type="button" class="addc" data-add="' + i + '" style="border-left:4px solid ' + c.cor + '">' + PLUS + ['Gerente', 'Subgerente', 'Vendedor', 'Caixa', 'Auxiliar'][i] + '</button>'; }).join('') + '</div>' +
      (S.msg ? '<span class="msg ' + (S.msgOk ? 'ok' : 'ruim') + '" role="status">' + h(S.msg) + '</span>' : '') +
      (S.equipe.length ? '<div>' + S.equipe.map(function (p) {
        return '<div class="pessoa"><span class="cg" style="--c:' + CARGOS[p.cargo].cor + '"><input id="nm-' + p.id + '" class="inp' + (String(p.nome).trim() ? '' : ' erro') + '" style="flex:1" type="text" value="' + h(p.nome) + '" placeholder="Digite o nome" aria-label="Nome" data-nome="' + p.id + '"></span>' +
          '<select class="inp" aria-label="Cargo" data-cargo="' + p.id + '">' + CARGOS.map(function (c, i) { return '<option value="' + i + '"' + (p.cargo === i ? ' selected' : '') + '>' + (noCel() ? ['Gerente', 'Subgerente', 'Vendedor', 'Caixa', 'Auxiliar'][i] : c.nome) + '</option>'; }).join('') + '</select>' +
          '<button type="button" class="x" data-rm="' + p.id + '" aria-label="Remover ' + h(p.nome || 'pessoa') + '">×</button></div>';
      }).join('') + '</div>' + (noCel() ? '' : '<div style="display:flex;gap:10px;flex-wrap:wrap"><label class="btn peq" style="cursor:pointer">' + ICO_UP + 'Importar mais pessoas<input type="file" accept=".csv,.txt" data-importar class="sr"></label><button type="button" class="btn peq" data-modelo>' + ICO_DL + 'Baixar modelo</button></div>')
        : '<div class="vazio"><h2>O quadro da loja está vazio</h2><span style="color:#3A4458">' + (noCel() ? 'Toque num cargo acima para adicionar cada pessoa.' : 'Importe a planilha ou adicione uma pessoa por vez.') + '</span>' +
        (noCel() ? '' : '<span style="display:flex;flex-wrap:wrap;gap:12px;justify-content:center;margin-top:8px"><label class="btn cta press" style="cursor:pointer">' + ICO_UP + 'Importar quadro<input type="file" accept=".csv,.txt" data-importar class="sr"></label><button type="button" class="btn press" data-modelo>' + ICO_DL + 'Baixar modelo</button></span>') + '</div>') +
      '<p class="nota"><span aria-hidden="true">🔒</span><span>Os nomes ficam só neste aparelho.</span></p>' + rodape(1);
    return moldura(1, 'Comece pelo <b>gerente</b>. Sem subgerente, o 1º vendedor da lista faz esse papel.', corpo);
  }

  /* ---------- etapa 3 ---------- */
  function telaTurnos() {
    var todas = colunas(), rows = linhasT(), cols = todas, abasT = '';
    if (noCel()) {
      var at = todas.some(function (c) { return c.k === S.abaT; }) ? S.abaT : 'sem';
      cols = todas.filter(function (c) { return c.k === at; });
      abasT = '<div class="seg cheio" role="group" aria-label="Tipo de dia">' + todas.map(function (c) {
        var pend = !c.off && (longo(c.k) || rows.some(function (r) { return !S.h[c.k][r[0]][0] || !S.h[c.k][r[0]][1]; }));
        return '<button type="button" data-abat="' + c.k + '" aria-pressed="' + (c.k === at) + '">' + { sem: 'Seg a sex', sab: 'Sábado', dom: 'Dom e feriado' }[c.k] + (pend ? ' <i class="pend" aria-label="falta acertar"></i>' : '') + '</button>';
      }).join('') + '</div>';
    }
    var head = '<tr><th></th>' + cols.map(function (c) {
      var done = c.off || rows.every(function (r) { return S.h[c.k][r[0]][0] && S.h[c.k][r[0]][1]; }), lg = !c.off && done && longo(c.k);
      var chip = c.off ? '<span class="chip neutro">Loja fechada</span>' : lg ? '<span class="chip ruim">Turno passa de 8h</span>' : done ? '<span class="chip ok">Completo</span>' : '<span class="chip ruim">Falta preencher</span>';
      return '<th class="col"><b>' + c.nome + '</b>' + chip + '</th>';
    }).join('') + '</tr>' +
      '<tr class="acoes-col"><th></th>' + cols.map(function (c) { return '<th>' + (c.k === 'sab' ? '<button type="button" class="mini" data-copiar>Copiar de seg–sex</button>' : '') + '</th>'; }).join('') + '</tr>';
    var body = rows.map(function (r) {
      return '<tr><td class="rot" style="--c:' + r[3] + '"><b>' + r[1] + '</b><small>' + r[2] + '</small></td>' + cols.map(function (c) {
        if (c.off) return '<td class="off"><span style="font-size:13px;color:#8A93A0">fechada</span></td>';
        var v = S.h[c.k][r[0]], lg = r[0] !== 'abre' && horasTrab(v) > 8;
        var hrs = r[0] !== 'abre' && v[0] && v[1] ? '<small class="hrs' + (lg ? ' ruim' : '') + '">' + hDur(horasTrab(v)) + ' trabalhadas</small>' : '';
        return '<td><div class="par"><input id="t-' + c.k + '-' + r[0] + '-0" type="time" aria-label="' + r[1] + ' ' + c.nome + ' entrada" value="' + v[0] + '" data-h="' + c.k + '|' + r[0] + '|0" class="' + (!v[0] || lg ? 'erro' : '') + '"><span>às</span><input id="t-' + c.k + '-' + r[0] + '-1" type="time" aria-label="' + r[1] + ' ' + c.nome + ' saída" value="' + v[1] + '" data-h="' + c.k + '|' + r[0] + '|1" class="' + (!v[1] || lg ? 'erro' : '') + '"></div>' + hrs + '</td>';
      }).join('') + '</tr>';
    }).join('');
    var corpo = '<div style="display:flex;flex-direction:column;gap:12px"><span class="olho">Etapa 3 · Turnos</span><h1>Horários da loja e dos turnos</h1><p class="lead">O horário da rede já vem preenchido. Mude só se a sua loja for diferente.</p></div>' +
      '<div class="barra">' +
      '<label class="chk' + (S.usaI ? ' on' : '') + '"><input type="checkbox" data-usai' + (S.usaI ? ' checked' : '') + '>Turno intermediário</label>' +
      '<label class="campo linha">Almoço<select data-f="intervalo">' + [60, 90, 120].map(function (m) { return '<option value="' + m + '"' + (+S.intervalo === m ? ' selected' : '') + '>' + (m === 60 ? '1 hora' : m === 90 ? '1h30' : '2 horas') + '</option>'; }).join('') + '</select></label>' +
      
      (rua() ? '<label class="chk' + (S.domFechado ? ' on' : '') + '"><input type="checkbox" data-domf' + (S.domFechado ? ' checked' : '') + '>Fecha domingo e feriado</label>' : '') + '</div>' +
      abasT + '<div style="overflow-x:auto"><table class="tturnos"><thead>' + head + '</thead><tbody>' + body + '</tbody></table></div>' + quadroHorario(false) + rodape(2);
    return moldura(2, '• <b>8h trabalhadas</b> + 1h de almoço<br>• Até <b>42h</b> por semana<br>• <b>11h</b> de descanso entre um dia e outro', corpo);
  }

  /* ---------- etapa 4 ---------- */
  function telaFolgas() {
    var t = somaSemana(), ds = diasSemana();
    var cel = function (i, nome) { var v = +S.pct[i] || 0; return '<div class="d' + (v ? '' : ' zero') + '">' + (nome ? '<b>' + nome + '</b>' : '') + '<label class="n"><input id="pc-' + i + '" type="number" min="0" max="100" step="5" value="' + v + '" data-pctv="' + i + '" aria-label="Percentual de ' + DOW_LONGO[i] + '"><small>%</small></label><span class="bt"><button type="button" data-pct="' + i + '|-5" aria-label="Menos 5% em ' + DOW_LONGO[i] + '">−</button><button type="button" data-pct="' + i + '|5" aria-label="Mais 5% em ' + DOW_LONGO[i] + '">+</button></span></div>'; };
    var stp = function (i) { return '<div class="stp"><button type="button" data-pct="' + i + '|-5" aria-label="Menos 5%">−</button><span class="v"><input id="pc-' + i + '" type="number" min="0" max="100" step="5" value="' + (+S.pct[i] || 0) + '" data-pctv="' + i + '" aria-label="Percentual de ' + DOW_LONGO[i] + '">%</span><button type="button" data-pct="' + i + '|5" aria-label="Mais 5%">+</button></div>'; };
    var temDom = !rua(), d0 = +S.pct[0];
    var colDom = temDom ? cel(0, 'Domingo').replace('<div class="d', '<div class="d dom').replace(/<\/div>$/, '<small class="k">1 domingo de folga a cada ' + (d0 > 0 ? Math.round(100 / d0) : '–') + ' semanas</small></div>') : '';
    var avisoDom = temDom && d0 !== 33 ? '<span class="msg ruim">' + (d0 < 33 ? 'Domingo abaixo de 33%: alguém pode passar 3 domingos seguidos sem folga.' : 'Domingo acima de 33%: a loja fica com menos gente no domingo.') + '</span>' : '';
    var corpo = '<div style="display:flex;flex-direction:column;gap:12px"><span class="olho">Etapa 4 · Folgas</span><h1>Em que dias a equipe pode folgar</h1><p class="lead">Dia fraco recebe mais folga; dia forte, menos.</p></div>' +
      '<div class="card"><h3>Peso de folga por dia</h3>' +
      '<div class="leg">' + (temDom ? '<span>Domingo: % da equipe de folga em cada domingo.</span>' : '') + '<span>' + (rua() ? 'Segunda a sábado somam 100%.' : 'Segunda a sexta somam 100%. No shopping, ninguém folga no sábado.') + '</span></div>' +
      '<div class="reg" style="--n:' + (ds.length + (temDom ? 1 : 0)) + '">' + colDom + ds.map(function (i) { return cel(i, DOW_LONGO[i]); }).join('') + '</div>' +
      '<div class="medidor ' + (t === 100 ? 'ok' : t > 100 ? 'passou' : '') + '"><div style="width:' + Math.min(100, t) + '%"></div></div>' +
      '<b class="msg ' + (t === 100 ? 'ok' : 'ruim') + '">' + (t === 100 ? 'Fechou 100%.' : t < 100 ? 'Soma ' + t + '% · faltam ' + (100 - t) + '%' : 'Soma ' + t + '% · passou ' + (t - 100) + '%') + '</b>' + avisoDom + '</div>' + rodape(3);
    return moldura(3, 'A <b>folga fixa</b> cai sempre no mesmo dia. A <b>2ª folga</b> segue estes pesos.', corpo);
  }

  /* ---------- etapa 5: escala ---------- */
  function telaEscala() {
    if (!S.esc) novaEscala();
    var e = S.esc, R = gerar(), f = R.first;
    var semanas = R.weeks;
    if (e.sem >= semanas.length) e.sem = 0;
    var dias = e.view === 'semana' ? [0, 1, 2, 3, 4, 5, 6].map(function (i) { return semanas[e.sem] + i; }) : R.days;
    var abertos = R.days.filter(function (d) { return R.cover[d]; });
    var menor = null; abertos.forEach(function (d) { if (!menor || R.cover[d].tot < R.cover[menor].tot) menor = d; });
    var nAl = R.alerts.length;
    var kpis = '<div class="kpis"><div><b>' + R.people.length + '</b><span>pessoas na equipe</span></div><div><b>' + (menor ? R.cover[menor].tot : '–') + '</b><span>menor equipe no dia' + (menor ? ' (' + DOWS[C.dowOf(menor)].toLowerCase() + ' ' + C.fmt(menor) + ')' : '') + '</span></div>' +
      '<div class="' + (nAl ? 'ruim' : 'bom') + '"><b>' + nAl + '</b><span>' + (nAl ? 'pontos de atenção · veja abaixo da escala' : 'escala dentro das regras') + '</span></div><div><b>' + S.jornada + 'h</b><span>limite de horas por semana</span></div></div>';
    var ferr = '<div class="ferr"><div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap"><div class="seg" role="group" aria-label="Visualização"><button type="button" data-view="mes" aria-pressed="' + (e.view === 'mes') + '">Mês</button><button type="button" data-view="semana" aria-pressed="' + (e.view === 'semana') + '">Semana</button></div>' +
      (e.view === 'semana' ? '<select class="inp" style="height:38px" data-semana aria-label="Semana">' + semanas.map(function (w, i) { return '<option value="' + i + '"' + (i === e.sem ? ' selected' : '') + '>Semana ' + (i + 1) + ' · ' + C.fmt(w) + ' a ' + C.fmt(w + 6) + '</option>'; }).join('') + '</select>' : '') + '</div>' +
      '<button type="button" class="btn peq" data-desfazer' + (e.hist.length ? '' : ' disabled') + '>↶ Desfazer</button></div>';
    var AV = mapaAvisos(R);
    if (noCel()) return escalaCel(R, AV);
    var ajuda = '<p class="ajuste ajuda-esc">Clique num dia para trocar a folga. Clique na data do topo para mudar o horário do dia.</p>';
    /* cabeçalho */
    var th = dias.map(function (d) {
      if (!R.inM(d)) return '<th class="d" aria-hidden="true"></th>';
      var dia = d - f + 1, i = infoDia(dia), dw = C.dowOf(d);
      var cls = i.estado === 'fechado' ? 'fech' : i.dt ? (i.dt.tipo === 'nacional' ? 'fer' : i.dt.tipo === 'regional' ? 'reg' : i.dt.tipo === 'reduzido' ? 'reduz' : 'data') : (dw === 0 || i.estado === 'dom') ? 'dom' : '';
      var tip = (i.dt ? i.dt.nome + ' · ' + (i.dt.tipo === 'nacional' ? 'Feriado nacional' : i.dt.tipo === 'regional' ? 'Feriado regional' : i.dt.tipo === 'reduzido' ? 'Horário reduzido' : 'Data comemorativa') + ' · ' : '') +
        (i.estado === 'fechado' ? 'loja fechada' : i.estado === 'dom' ? 'horário de domingos e feriados' : 'horário normal') + (rua() && dw === 0 ? '' : ' · clique para mudar');
      return '<th class="d ' + cls + '" title="' + h(tip) + '" tabindex="0" data-dia="' + dia + '" aria-label="' + h(DOW_LONGO[dw] + ' ' + dia + ': ' + tip) + '">' + DOWS[dw].charAt(0) + '<big>' + dia + '</big>' + (AV.dia[d] ? '<button type="button" class="avd" data-avd="' + d + '" aria-label="Ponto de atenção no dia ' + dia + '"></button>' + (e.aviso === 'd:' + d ? balao('Ponto de atenção · ' + DOWS[dw].toLowerCase() + ' ' + C.fmt(d), AV.dia[d], R.days.indexOf(d) > R.days.length / 2) : '') : '') + '</th>';
    }).join('');
    var colsHoras = e.view === 'semana' ? 1 : semanas.length;
    var head = '<thead><tr><th class="nome">Colaborador</th>' + (rua() ? '' : '<th>Fixa</th>') + '<th>Turno</th>' + th + '<th style="text-align:left;padding-left:8px">Horas na semana<br><small style="font-weight:400">' + (e.view === 'semana' ? 'semana ' + (e.sem + 1) : semanas.map(function (w, i) { return 'S' + (i + 1); }).join(' · ')) + ' (máx. ' + S.jornada + 'h)</small></th></tr></thead>';
    var ncol = dias.length + (rua() ? 3 : 4);
    var linhas = GRUPOS.map(function (g) {
      var L = R.grupos[g[0]]; if (!L.length) return '';
      return '<tr class="grupo"><td colspan="' + ncol + '" style="--c:' + g[2] + '">' + g[1] + '</td></tr>' + L.map(function (p) {
                var tds = dias.map(function (d) {
          if (!R.inM(d)) return '<td class="c vaz"></td>';
          var c = R.grid[p.id][d], dia = d - f + 1, man = !!e.ov[p.id + '|' + d];
          var info = infoDia(dia), ruim = !!(AV.cel[p.id] && AV.cel[p.id][d]);
          var cl = 'c ' + (TURNO_UI[c] ? '' : c) + (man ? ' manual' : '') + (info.feriado && TURNO_UI[c] ? ' fdia' : '') + (ruim ? ' mk' : '');
          var aberto = e.pop && e.pop.pid === p.id && e.pop.d === d;
          var pop = aberto ? popover(R, p, d, c) : '';
          return '<td class="' + cl + '"' + (c === 'X' ? '' : ' tabindex="0" data-cel="' + p.id + '|' + d + '"') + ' aria-label="' + h(p.label + ', ' + DOW_LONGO[C.dowOf(d)] + ' ' + dia + ': ' + nomeCod(c)) + '">' + codUI(c) + pop + '</td>';
        }).join('');
        var hw = e.view === 'semana' ? [semanas[e.sem]] : semanas;
        var chips = hw.map(function (w) { var x = horasPessoa(R, p, [0, 1, 2, 3, 4, 5, 6].map(function (i) { return w + i; })); return '<span class="' + (x > S.jornada + 0.01 ? 'alto' : '') + '" title="Semana de ' + C.fmt(w) + ' a ' + C.fmt(w + 6) + '">' + fmtH(x) + '</span>'; }).join('');
        var fixa = rua() ? '' : '<td><select aria-label="Folga fixa de ' + h(p.label) + '" data-fixa="' + p.id + '">' + ['', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex'].map(function (x, i) { return i ? '<option value="' + i + '"' + (R.fixo[p.id] === i ? ' selected' : '') + '>' + x + '</option>' : ''; }).join('') + '</select></td>';
        var turno = '<td><select aria-label="Turno de ' + h(p.label) + '" data-turno="' + p.id + '">' + ['M', 'I', 'N'].filter(function (t) { return t !== 'I' || S.usaI; }).map(function (t) { return '<option value="' + t + '"' + (TURNO_UI[R.turnoFixo[p.id]] === t ? ' selected' : '') + '>' + t + '</option>'; }).join('') + '</select></td>';
        var av = AV.pes[p.id] || [], idxP = R.people.indexOf(p);
        return '<tr id="lin-' + p.id + '"><td class="nome"><b>' + h(p.label) + (av.length ? '<button type="button" class="avp" data-avp="' + p.id + '" aria-label="' + av.length + (av.length === 1 ? ' ponto de atenção' : ' pontos de atenção') + ' de ' + h(p.label) + '">!</button>' : '') + '</b><small>' + p.cargoNome + '</small>' + (av.length && e.aviso === 'p:' + p.id ? balao('Ponto de atenção · ' + p.label, av, false, idxP > R.people.length / 2) : '') + '</td>' + fixa + turno + tds + '<td><div class="hw">' + chips + '</div></td></tr>';
      }).join('');
    }).join('');
    var pre = rua() ? 1 : 2;
    function linhaTot(rot, fn) { return '<tr><td class="rt">' + rot + '</td><td colspan="' + pre + '"></td>' + dias.map(function (d) { if (!R.inM(d)) return '<td></td>'; var cv = R.cover[d]; return '<td>' + (cv ? fn(cv) : '–') + '</td>'; }).join('') + '<td></td></tr>'; }
    var foot = '<tfoot>' + linhaTot('Na loja no dia', function (cv) { return cv.tot; }) + linhaTot('De folga', function (cv) { return cv.off; }) + linhaTot('Total da loja', function () { return R.people.length; }) + '</tfoot>';
    var tabela = '<div class="tbwrap"><table class="esc">' + head + '<tbody>' + linhas + '</tbody>' + foot + '</table></div>';
    var leg = '<div class="legenda"><span><i style="background:#F4F5F7">M</i>manhã</span>' + (S.usaI ? '<span><i style="background:#F4F5F7">I</i>intermediário</span>' : '') + '<span><i style="background:#F4F5F7">N</i>noite</span><span><i style="background:#DCE3F0;color:#324673">FF</i>folga fixa</span><span><i style="background:#DDEEF4;color:#2C6A80">FG</i>folga variável</span><span><i style="background:#FDE6D6;color:#A9500F">FC</i>compensatória (feriado)</span><span><i style="background:#E7F2D2;color:#4D6B12">' + (rua() ? 'FD' : 'FE') + '</i>' + (rua() ? 'domingo fechado' : 'feriado na folga fixa') + '</span><span><i style="background:#EEF0F3;color:#AEB6C2">–</i>loja fechada</span><span><i style="background:#FBD9E7"></i>feriado</span><span><i style="background:#FFF0B8"></i>data comemorativa</span><span><i style="position:relative;background:#fff;border:1px solid #E3E5E9"><b style="position:absolute;top:2px;right:2px;width:5px;height:5px;background:#D20A64;border-radius:50%"></b></i>ajuste feito à mão</span></div>';
    var alertas = nAl ? '<section aria-label="Pontos de atenção" style="display:flex;flex-direction:column;gap:10px"><h2 style="font-size:28px">Pontos de atenção</h2><ul class="alertas">' + R.alerts.map(function (a) { return '<li><b>' + h(a.tipo) + '</b><span>' + h(a.txt) + '</span></li>'; }).join('') + '</ul></section>' : '<div class="ok-geral">Escala dentro das regras: nenhum ponto de atenção.</div>';
    alertas = avisoCaixa(R.avisos) + alertas;
    var conf = e.confirma ? '<div class="confirma" role="alertdialog" aria-label="Voltar para o início"><div><b style="font-size:16px">Voltar para o início do simulador?</b><p>Você volta para a etapa 1 com os dados que já preencheu. Ao gerar de novo, a escala é refeita e os ajustes feitos à mão nesta tela se perdem. Se quiser guardar a versão atual, baixe o Excel antes.</p></div>' +
      '<div style="display:flex;gap:10px;flex-wrap:wrap"><button type="button" class="btn peq" style="background:transparent;color:#fff" data-confirma="nao">Continuar na escala</button><button type="button" class="btn cta peq" data-confirma="sim">Sim, voltar ao início</button></div></div>' : '';
    var volta = '<button type="button" class="btn peq volta" data-ir="folgas" title="Volta para a etapa 4. Se você não mudar nada, a escala continua como está.">' + ARROW_L + 'Voltar</button>';
    var acoes = '<div class="acoes"><div class="g">' + volta + '<button type="button" class="btn peq" data-editar title="Volta para a etapa 1 para mudar loja, equipe, horários ou folgas. Pede confirmação.">Editar dados</button>' +
      '<button type="button" class="btn peq" data-refazer title="Apaga os ajustes feitos à mão e monta a escala de novo com os mesmos dados.">Refazer escala</button>' +
      '<button type="button" class="btn peq" data-restaurar title="Desfaz as mudanças feitas nos dias do cabeçalho (feriado, horário de domingos e feriados, loja fechada).">Restaurar datas do mês</button>' +
      '<button type="button" class="btn peq" data-imprimir>Imprimir</button><button type="button" class="btn peq" data-excel>' + ICO_DL + 'Baixar Excel</button></div>' +
      '<div class="g" style="align-items:center">' + (e.xmsg ? '<span class="msg ok" role="status">' + h(e.xmsg) + '</span>' : '') + (nAl ? '<span class="bloq" role="status">Para concluir, resolva ' + (nAl === 1 ? 'o ponto' : 'os ' + nAl + ' pontos') + ' de atenção.</span><button type="button" class="btn off" disabled>Concluir escala' + ARROW_R + '</button>' : '<button type="button" class="btn cta" data-ir="fim">Concluir escala' + ARROW_R + '</button>') + '</div></div>';
    var corpo = '<div style="display:flex;flex-wrap:wrap;justify-content:space-between;gap:12px;align-items:flex-end"><div style="display:flex;flex-direction:column;gap:8px"><span class="olho">Etapa 5 · Escala</span><h1>Escala de ' + MESES[S.mes - 1].toLowerCase() + ' de ' + S.ano + '</h1><p class="lead" style="margin:0">' + h(S.loja) + ' · ' + (rua() ? 'loja de rua' : 'shopping') + ' · semana de segunda a domingo</p></div>' + volta + '</div>' +
      kpis + ferr + ajuda + tabela + leg + acoes + conf + alertas;
    return topo('Etapa 5 de 5 · Escala') + '<main class="moldura larga escala"><section class="palco rise" style="width:100%">' + corpo + '</section></main>';
  }
  /* ---------- etapa 5 no celular: uma semana por vez ---------- */
  function clsDia(i, dw) { return i.estado === 'fechado' ? 'fech' : i.dt ? { nacional: 'fer', regional: 'reg', reduzido: 'reduz', data: 'data' }[i.dt.tipo] : (dw === 0 || i.estado === 'dom') ? 'dom' : ''; }
  function diasDe(w) { return [0, 1, 2, 3, 4, 5, 6].map(function (i) { return w + i; }); }
  /* a conferência guarda o retrato da semana: se a semana mudar depois, ela volta a pedir conferência */
  function retrato(R, w) { return diasDe(w).map(function (d) { return R.inM(d) ? R.people.map(function (p) { return R.grid[p.id][d]; }).join('.') : ''; }).join('|'); }
  function conferida(R, w) { return !!(S.esc.ok && S.esc.ok[w] === retrato(R, w)); }
  function folhaBaixo(tit, sub, corpo) {
    return '<div class="veu"></div><div class="pop sheet" role="dialog" aria-label="' + h(tit) + '"><div class="t"><span>' + h(tit) + '</span><button type="button" class="x" data-fechapop aria-label="Fechar">×</button></div>' + (sub ? '<div class="s">' + h(sub) + '</div>' : '') + corpo + '</div>';
  }
  /* loja com 1 operador de caixa: lembra de combinar quem cobre, sem impedir de concluir */
  function avisoCaixa(L) {
    if (!L.length) return '';
    return '<p class="avcx"><b>Aviso:</b> sem operador de caixa em ' + L.map(function (a) { return C.fmt(a.d); }).join(', ').replace(/, ([^,]*)$/, ' e $1') + '. Combine quem cobre o caixa. Não impede de concluir.</p>';
  }
  function listaAvisos(L) { return L && L.length ? '<div class="av"><b>Ponto de atenção</b>' + L.map(function (t) { return '<p>' + h(t) + '</p>'; }).join('') + '</div>' : ''; }
  function escalaCel(R, AV) {
    var e = S.esc, sems = R.weeks, w = sems[e.sem], dias = diasDe(w), f = R.first;
    var noMes = dias.filter(R.inM), feitas = sems.filter(function (x) { return conferida(R, x); }).length;
    var faltam = sems.filter(function (x) { return x !== w && !conferida(R, x); });
    var abas = '<div class="semanas" role="group" aria-label="Semana">' + sems.map(function (x, i) {
      var ok = conferida(R, x), m = diasDe(x).filter(R.inM), a = m[0] - f + 1, b = m[m.length - 1] - f + 1;
      var pt = R.alerts.some(function (al) { return al.d >= x && al.d < x + 7; });
      return '<button type="button" data-sem="' + i + '" aria-pressed="' + (i === e.sem) + '" class="' + (pt ? 'pt' : ok ? 'ok' : '') + '" aria-label="Semana ' + (i + 1) + ', dias ' + a + ' a ' + b + (pt ? ', com ponto de atenção' : '') + (ok ? ', conferida' : '') + '"><b>' + (ok && !pt ? '✓' : 'S' + (i + 1) + (pt ? ' <i class="pend"></i>' : '')) + '</b><small>' + (a === b ? a : a + '–' + b) + '</small></button>';
    }).join('') + '</div>';
    var th = dias.map(function (d) {
      if (!R.inM(d)) return '<th class="d"></th>';
      var dia = d - f + 1, i = infoDia(dia), dw = C.dowOf(d);
      return '<th class="d ' + clsDia(i, dw) + '"><button type="button" data-fd="' + dia + '" aria-label="' + DOW_LONGO[dw] + ' ' + dia + (AV.dia[d] ? ', ponto de atenção' : '') + '">' + DOWS[dw] + '<big>' + dia + '</big>' + (AV.dia[d] ? '<i class="pend"></i>' : '') + '</button></th>';
    }).join('');
    var corpo = GRUPOS.map(function (g) {
      return R.grupos[g[0]].map(function (p) {
        var x = horasPessoa(R, p, dias), av = AV.pes[p.id];
        var cargo = p.vr ? 'Vend. resp.' : { cx: 'Caixa', aux: 'Auxiliar' }[p.grupo] || p.cargoNome;
        return '<tr id="cl-' + p.id + '"><td class="nome" style="--c:' + g[2] + '"><button type="button" data-fp="' + p.id + '"><b>' + h(p.label) + '</b><small>' + cargo + (av ? ' <i class="pend"></i>' : '') + '</small></button></td>' +
          dias.map(function (d) {
            if (!R.inM(d)) return '<td class="c vaz"></td>';
            var c = R.grid[p.id][d], dia = d - f + 1;
            return '<td class="c ' + (TURNO_UI[c] ? 'tr' : c) + (e.ov[p.id + '|' + d] ? ' manual' : '') + (AV.cel[p.id] && AV.cel[p.id][d] ? ' mk' : '') + '"' + (c === 'X' ? '' : ' tabindex="0" data-cel="' + p.id + '|' + d + '"') + ' aria-label="' + h(p.label + ', ' + DOW_LONGO[C.dowOf(d)] + ' ' + dia + ': ' + nomeCod(c)) + '">' + codUI(c) + '</td>';
          }).join('') + '<td class="hs' + (x > S.jornada + 0.01 ? ' alto' : '') + '">' + fmtH(x) + '</td></tr>';
      }).join('');
    }).join('');
    var pe = '<tfoot><tr><td class="rt">Na loja</td>' + dias.map(function (d) { var cv = R.inM(d) && R.cover[d]; return '<td>' + (cv ? cv.tot : R.inM(d) ? '–' : '') + '</td>'; }).join('') + '<td></td></tr></tfoot>';
    var als = R.alerts.filter(function (a) { return a.d >= w && a.d < w + 7; });
    var alertas = als.length ? '<details class="avs"' + (!faltam.length && conferida(R, w) ? ' open' : '') + '><summary>' + als.length + (als.length === 1 ? ' ponto de atenção' : ' pontos de atenção') + ' nesta semana</summary><ul>' + als.map(function (a) { return '<li>' + h(a.txt) + '</li>'; }).join('') + '</ul></details>' : '<p class="limpa">Nenhum ponto de atenção nesta semana.</p>';
    alertas += avisoCaixa(R.avisos.filter(function (a) { return a.d >= w && a.d < w + 7; }));
    function sig(L) { return '<ul>' + L.map(function (x) { return '<li><i class="' + x[0] + '">' + x[1] + '</i>' + x[2] + '</li>'; }).join('') + '</ul>'; }
    var leg = '<section class="legc" aria-label="Legenda"><h3>Trabalha</h3>' + sig([['tr', 'M', 'Manhã']].concat(S.usaI ? [['tr', 'I', 'Intermediário']] : [], [['tr', 'N', 'Noite']])) +
      '<h3>Não trabalha</h3>' + sig([['FG', 'FG', 'Folga variável'], ['FC', 'FC', 'Compensatória']].concat(rua() ? [['FD', 'FD', 'Domingo fechado']] : [['FF', 'FF', 'Folga fixa'], ['FE', 'FE', 'Feriado na folga']], [['X', '–', 'Loja fechada']])) +
      '<h3>Marcas</h3>' + sig([['pt av', '', 'Ponto de atenção'], ['pt mao', '', 'Ajuste à mão']]) + '</section>';
    var conf = e.confirma ? '<div class="confirma" role="alertdialog" aria-label="Voltar para o início"><div><b>Voltar para a etapa 1?</b><p>Seus dados continuam preenchidos. Se mudar algum, a escala é refeita e os ajustes à mão se perdem.</p></div><div class="g"><button type="button" class="btn peq" style="background:transparent;color:#fff" data-confirma="nao">Cancelar</button><button type="button" class="btn cta peq" data-confirma="sim">Sim, voltar</button></div></div>' : '';
    var mais = '<details class="mais"><summary>Mais opções</summary><div class="g"><button type="button" class="btn peq" data-excel>Baixar Excel</button><button type="button" class="btn peq" data-editar>Editar dados</button><button type="button" class="btn peq" data-refazer>Refazer escala</button><button type="button" class="btn peq" data-restaurar>Restaurar datas</button></div>' + (e.xmsg ? '<span class="msg ok" role="status">' + h(e.xmsg) + '</span>' : '') + '</details>';
    var nAl = R.alerts.length, revisar = !faltam.length && conferida(R, w) && nAl > 0, outra = revisar && semanaComPonto(R) >= 0;
    var rod = '<div class="rodape">' + (revisar ? '<span class="bloq" role="status">Para concluir, resolva ' + (nAl === 1 ? 'o ponto' : 'os ' + nAl + ' pontos') + ' de atenção.</span>' : '') + '<button type="button" class="btn" data-ir="folgas" aria-label="Voltar para Folgas">' + ARROW_L + 'Voltar</button>' + (revisar && !outra ? '<button type="button" class="btn off" disabled>Concluir escala' + ARROW_R + '</button>' : '<button type="button" class="btn cta" data-confere>' + (outra ? 'Próxima com ponto' : faltam.length || nAl ? 'Semana conferida' : 'Concluir escala') + ARROW_R + '</button>') + '</div>';
    return topo('Etapa 5 de 5 · Escala') + '<main class="moldura escala">' + lado(4, '') + '<section class="palco"><div class="cabe"><div><h1>' + MESES[S.mes - 1] + ' de ' + S.ano + '</h1><p class="lead">' + h(S.loja) + ' · ' + feitas + ' de ' + sems.length + ' semanas conferidas</p></div><button type="button" class="btn peq" data-desfazer' + (e.hist.length ? '' : ' disabled') + '>Desfazer</button></div>' +
      abas + '<h2 class="subt">Semana ' + (e.sem + 1) + ' · ' + C.fmt(noMes[0]) + (noMes.length > 1 ? ' a ' + C.fmt(noMes[noMes.length - 1]) : '') + '</h2>' +
      '<table class="esc sem"><thead><tr><th class="nome"></th>' + th + '<th class="hs">Horas</th></tr></thead><tbody>' + corpo + '</tbody>' + pe + '</table><p class="obs">Toque no dia para trocar a folga, no nome para mudar turno e folga fixa, e na data para mudar o horário.</p>' +
      alertas + leg + mais + conf + rod + folhaCel(R, AV) + '</section></main>';
  }
  /* próxima semana, depois da atual, que ainda tem ponto de atenção (-1 = nenhuma outra) */
  function semanaComPonto(R) {
    var n = R.weeks.length;
    for (var k = 1; k < n; k++) { var j = (S.esc.sem + k) % n, w = R.weeks[j]; if (R.alerts.some(function (a) { return a.d >= w && a.d < w + 7; })) return j; }
    return -1;
  }
  function folhaCel(R, AV) {
    var e = S.esc, f = R.first, p;
    if (e.pop) {
      p = R.people.filter(function (x) { return x.id === e.pop.pid; })[0]; if (!p || !R.inM(e.pop.d)) return '';
      return '<div class="veu"></div>' + popover(R, p, e.pop.d, R.grid[p.id][e.pop.d]).replace('class="pop ', 'class="pop sheet ').replace('use a coluna Fixa', 'toque no nome da pessoa');
    }
    if (!e.sheet) return '';
    var k = e.sheet.slice(2);
    if (e.sheet.charAt(0) === 'p') {
      p = R.people.filter(function (x) { return x.id === k; })[0]; if (!p) return '';
      var op = function (v, atual, rot) { return '<option value="' + v + '"' + (atual ? ' selected' : '') + '>' + rot + '</option>'; };
      return folhaBaixo(p.label, p.cargoNome, '<div class="grade2">' + (rua() ? '' : '<label class="campo">Folga fixa<select data-fixa="' + p.id + '">' + [1, 2, 3, 4, 5].map(function (i) { return op(i, R.fixo[p.id] === i, DOW_LONGO[i]); }).join('') + '</select></label>') +
        '<label class="campo">Turno<select data-turno="' + p.id + '">' + ['M', 'I', 'N'].filter(function (t) { return t !== 'I' || S.usaI; }).map(function (t) { return op(t, TURNO_UI[R.turnoFixo[p.id]] === t, { M: 'Manhã', I: 'Intermediário', N: 'Noite' }[t]); }).join('') + '</select></label></div><p class="obs">A mudança vale para o mês todo.</p>' + listaAvisos(AV.pes[p.id]));
    }
    var dia = +k, d = f + dia - 1; if (!R.inM(d)) return '';
    var i = infoDia(dia), dw = C.dowOf(d);
    return folhaBaixo(DOW_LONGO[dw] + ', ' + C.fmt(d), i.dt ? i.dt.nome : '', (rua() && dw === 0 ? '<p class="obs">Domingo com a loja fechada.</p>' : cicloDia(dia).map(function (x) { return '<button type="button" class="op' + (x === i.estado ? ' at' : '') + '" data-est="' + dia + '|' + x + '">' + { normal: 'Horário normal', dom: 'Horário de domingos e feriados', fechado: 'Loja fechada' }[x] + '</button>'; }).join('')) + listaAvisos(AV.dia[d]));
  }

  /* ---------- escala concluída ---------- */
  function telaFim() {
    var R = gerar(), prox = +S.mes < 12 ? MESES[+S.mes] : +S.ano < ANOS[ANOS.length - 1] ? MESES[0] : '';
    return '<main class="capa-hero fim"><div class="in"><img src="logo-taco-branco.png" alt="TACO"><span class="selo" aria-hidden="true"><svg width="30" height="30" viewBox="0 0 30 30" fill="none"><path d="M6 16l6 6L24 8" stroke="currentColor" stroke-width="3"/></svg></span>' +
      '<h1>Escala concluída</h1><p class="qual">' + MESES[S.mes - 1] + ' de ' + S.ano + ' · ' + h(S.loja) + ' · ' + R.people.length + ' pessoas</p>' +
      '<p>Obrigado por cuidar da escala da sua equipe.<br>Agora é baixar, imprimir e colar no mural.</p><p class="boas">Boas vendas!</p>' +
      '<button type="button" class="btn cta" data-excel>' + ICO_DL + 'Baixar Excel para o mural</button>' + (S.esc.xmsg ? '<span class="msg" role="status">' + h(S.esc.xmsg) + '</span>' : '') +
      '<div class="g"><button type="button" class="btn peq vz" data-ir="escala">' + ARROW_L + 'Voltar à escala</button>' + (prox ? '<button type="button" class="btn peq vz" data-prox>Montar ' + prox.toLowerCase() + '</button>' : '') + (N.gerente() ? '<button type="button" class="btn peq vz" data-ir="escalas">Minhas escalas</button>' : '') + '</div></div></main>';
  }
  /* pontos de atenção na própria tabela: avisos por pessoa, marcas por célula e avisos por dia */
  function mapaAvisos(R) {
    var pes = {}, cel = {}, dia = {}, grupoDias = { cx: [], lid: [] };
    function marca(pid, d) { (cel[pid] = cel[pid] || {})[d] = 1; }
    function tira(p, t) { return t.indexOf(p.label + ': ') === 0 ? t.slice(p.label.length + 2) : t; }
    R.alerts.forEach(function (a) {
      if (a.pid) {
        var p = R.people.filter(function (x) { return x.id === a.pid; })[0]; if (!p) return;
        var t = tira(p, a.txt); (pes[a.pid] = pes[a.pid] || []).push(t.charAt(0).toUpperCase() + t.slice(1));
        if (['Jornada', 'Domingo', 'Feriado', 'Pico', 'Sábado', 'Descanso'].indexOf(a.tipo) >= 0) marca(a.pid, a.d);
        return;
      }
      (dia[a.d] = dia[a.d] || []).push(a.txt.replace(/^[^:]+: /, '').replace(/^./, function (x) { return x.toUpperCase(); }));
      if (a.tipo === 'Caixa') grupoDias.cx.push(a.d);
      if (a.tipo === 'Liderança') grupoDias.lid.push(a.d);
    });
    function lista(ds) { var t = ds.slice(0, 5).map(C.fmt).join(', '); return ds.length > 5 ? t + ' e mais ' + (ds.length - 5) + ' dias' : t; }
    ['cx', 'lid'].forEach(function (g) {
      var ds = grupoDias[g]; if (!ds.length) return;
      R.grupos[g].forEach(function (p) {
        ds.forEach(function (d) { if (TURNO_UI[R.grid[p.id][d]] == null) marca(p.id, d); });
        var so = R.grupos[g].length === 1;
        (pes[p.id] = pes[p.id] || []).push(g === 'cx'
          ? (so ? 'Única pessoa no caixa. Nas folgas dela, a loja fica sem caixa: ' : 'Folga junto com o outro caixa; a loja fica sem caixa: ') + lista(ds) + '.'
          : 'Folga junto com a outra liderança; a loja fica sem liderança: ' + lista(ds) + '.');
      });
    });
    return { pes: pes, cel: cel, dia: dia };
  }
  function balao(tit, itens, dir, cima) {
    return '<div class="bal' + (dir ? ' dir' : '') + (cima ? ' cima' : '') + '" role="dialog" aria-label="' + h(tit) + '"><button type="button" class="x" data-fechaaviso aria-label="Fechar">×</button><b>' + h(tit) + '</b>' +
      (itens.length === 1 ? '<p>' + h(itens[0]) + '</p>' : '<ul>' + itens.map(function (t) { return '<li>' + h(t) + '</li>'; }).join('') + '</ul>') + '</div>';
  }
  function nomeCod(c) { return { A: 'trabalha, turno da manhã', I: 'trabalha, turno intermediário', F: 'trabalha, turno da noite', FF: 'folga fixa', FG: 'folga variável', FC: 'folga compensatória', FE: 'feriado na folga fixa', FD: 'domingo fechado', X: 'loja fechada' }[c] || c; }
  function popover(R, p, d, c) {
    var dia = d - R.first + 1, idx = R.days.indexOf(d), lado = idx > R.days.length / 2 ? 'dir' : 'esq';
    var t = R.turnoFixo[p.id];
    var ops = ['A', 'I', 'F'].filter(function (x) { return x !== 'I' || S.usaI || t === 'I'; }).map(function (x) { return [x, TURNO_UI[x], 'Trabalha ' + (x === 'A' ? 'de manhã' : x === 'I' ? 'no intermediário' : 'à noite') + (x === t ? ' · turno fixo' : ' só neste dia')]; }).concat([['FG', 'FG', 'Folga variável'], ['FC', 'FC', 'Folga compensatória'], ['FE', 'FE', 'Feriado na folga fixa']]);
    if (!rua()) ops.splice(ops.length - 3, 0, ['FF', 'FF', 'Folga fixa']);
    var sub = c === 'FF' ? 'Hoje: folga fixa. Para mudar o dia fixo de toda semana, use a coluna Fixa.' : 'Hoje: ' + nomeCod(c) + '.';
    return '<div class="pop ' + lado + '" role="dialog" aria-label="Trocar o dia"><div class="t"><span>' + h(p.label) + ' · ' + DOWS[C.dowOf(d)].toLowerCase() + ' ' + dia + '/' + S.mes + '</span><button type="button" class="x" style="width:28px;height:28px" data-fechapop aria-label="Fechar">×</button></div><div class="s">' + h(sub) + '</div>' +
      ops.map(function (o) { return '<button type="button" class="op' + (o[0] === c ? ' at' : '') + '" data-op="' + p.id + '|' + d + '|' + o[0] + '"><span class="cd">' + o[1] + '</span>' + o[2] + '</button>'; }).join('') + '</div>';
  }

  /* ---------- ajuda ---------- */
  function telaAjuda() {
    var A = window.AJUDA, aba = S.aba || 'regras';
    var abas = [['regras', 'Regras da Portaria'], ['empresa', 'Direcionamentos da empresa'], ['faq', 'Dúvidas frequentes'], ['legenda', 'Legenda detalhada']];
    var cont = '';
    if (aba === 'regras') cont = '<p class="lead">O simulador segue a <b>Portaria MTE nº 2.041/2026</b> e a CLT. Quando uma regra não é cumprida, a escala avisa em Pontos de atenção.</p><ul class="cards">' + A.regras.map(function (r) { return '<li><b>' + h(r[0]) + '</b><span>' + h(r[1]) + '</span><small>' + h(r[2]) + '</small></li>'; }).join('') + '</ul>';
    if (aba === 'empresa') cont = '<p class="lead">Regras da rede Taco que o simulador já aplica sozinho.</p>' + quadroHorario(true) + '<ul class="cards">' + A.empresa.map(function (r) { return '<li style="border-color:#D20A64"><b>' + h(r[0]) + '</b><span>' + h(r[1]) + '</span></li>'; }).join('') + '</ul>';
    if (aba === 'faq') cont = A.faq.map(function (r) { return '<details><summary>' + h(r[0]) + '</summary><p>' + h(r[1]) + '</p></details>'; }).join('');
    if (aba === 'legenda') cont = '<p class="lead">O que cada sigla e cada cor quer dizer na escala e no Excel do mural.</p><ul class="cards">' + A.leg.map(function (r) { return '<li style="border-color:' + r[4] + '"><b><span class="chip" style="background:' + r[3] + ';color:' + r[4] + ';border:1px solid ' + r[5] + ';margin-right:8px">' + h(r[0]) + '</span>' + h(r[1]) + '</b><span>' + h(r[2]) + '</span></li>'; }).join('') +
      A.dias.map(function (r) { return '<li style="border-color:' + r[0] + '"><b><span class="chip" style="background:' + r[0] + ';margin-right:8px">&nbsp;</span>' + h(r[1]) + '</b><span>' + h(r[2]) + '</span></li>'; }).join('') + '</ul>';
    return topo('Ajuda') + '<main class="moldura" style="max-width:1040px"><section class="palco rise"><button type="button" class="mini" data-voltar style="font-size:14px">← Voltar ao simulador</button>' +
      '<div style="display:flex;flex-direction:column;gap:10px"><span class="olho">Ajuda</span><h1>Regras, dúvidas e legenda</h1></div>' +
      '<div class="abas" role="tablist">' + abas.map(function (a) { return '<button type="button" role="tab" aria-selected="' + (a[0] === aba) + '" data-aba="' + a[0] + '">' + a[1] + '</button>'; }).join('') + '</div><div role="tabpanel" style="display:flex;flex-direction:column;gap:14px">' + cont + '</div></section></main>';
  }

/*CONTAS*/
  /* =========================== desenho e eventos =========================== */
  var raiz = document.getElementById('app'), ultimaTela = null;
  /* atualiza só o que mudou na tela, sem redesenhar tudo: digitar não pisca nem perde o cursor */
  function ajustar(atual, novo) {
    var a = atual.childNodes, b = novo.childNodes, i;
    for (i = 0; i < b.length; i++) {
      var x = a[i], y = b[i];
      if (!x) { atual.appendChild(y.cloneNode(true)); continue; }
      if (x.nodeType !== y.nodeType || x.nodeName !== y.nodeName || (x.nodeType === 1 && x.id !== y.id)) { atual.replaceChild(y.cloneNode(true), x); continue; }
      if (x.nodeType === 3 || x.nodeType === 8) { if (x.nodeValue !== y.nodeValue) x.nodeValue = y.nodeValue; continue; }
      if (x.nodeType !== 1) continue;
      var at = y.attributes, j;
      for (j = 0; j < at.length; j++) if (x.getAttribute(at[j].name) !== at[j].value) x.setAttribute(at[j].name, at[j].value);
      for (j = x.attributes.length - 1; j >= 0; j--) if (!y.hasAttribute(x.attributes[j].name) && !(x.nodeName === 'DETAILS' && x.attributes[j].name === 'open')) x.removeAttribute(x.attributes[j].name);
      var tag = x.nodeName;
      if (tag === 'INPUT' && x.type === 'password') continue;
      if (tag === 'INPUT' || tag === 'TEXTAREA') {
        if (x.type === 'checkbox' || x.type === 'radio') x.checked = y.hasAttribute('checked');
        else if (x !== document.activeElement && x.type !== 'file') { var v = tag === 'TEXTAREA' ? y.textContent : (y.getAttribute('value') || ''); if (x.value !== v) x.value = v; }
        if (tag === 'INPUT') continue;
      }
      ajustar(x, y);
      if (tag === 'SELECT') { var s = y.querySelector('option[selected]'); var sv = s ? s.value : (x.options[0] ? x.options[0].value : ''); if (x.value !== sv) x.value = sv; }
    }
    while (a.length > b.length) atual.removeChild(atual.lastChild);
  }
  function render() {
    var a = document.activeElement, fid = a && a.id, sel = null;
    try { sel = a && a.selectionStart; } catch (er) { sel = null; }
    var t = S.tela;
    var T = { capa: telaCapa, loja: telaLoja, equipe: telaEquipe, turnos: telaTurnos, folgas: telaFolgas, escala: telaEscala, fim: telaFim, ajuda: telaAjuda, entrar: telaEntrar, senha: telaSenha, escalas: telaEscalas, acessos: telaAcessos }[t] || telaCapa;
    /* tela nova: desenha inteira; mesma tela: atualiza só o que mudou (não pisca) */
    var nova = t !== ultimaTela;
    ultimaTela = t;
    if (nova) raiz.innerHTML = T() + barraNuvem();
    else { var tpl = document.createElement('div'); tpl.innerHTML = T() + barraNuvem(); ajustar(raiz, tpl); }
    document.title = (t === 'capa' ? '' : (t === 'ajuda' ? 'Ajuda' : t === 'fim' ? 'Escala concluída' : CONTAS.indexOf(t) >= 0 ? { entrar: 'Entrar', senha: 'Senha', escalas: 'Minhas escalas', acessos: 'Acessos' }[t] : ETAPAS.filter(function (e) { return e[0] === t; })[0][1]) + ' · ') + 'Simulador de Escala 5x2 · Taco 2027';
    if (fid) { var n = document.getElementById(fid); if (n) { if (document.activeElement !== n) n.focus({ preventScroll: true }); try { if (sel != null && n.setSelectionRange) n.setSelectionRange(sel, sel); } catch (er) { /* campo sem seleção */ } } }
    salvar();
  }
  /* só conclui sem nenhum ponto de atenção */
  function pronta() { return !!S.esc && liberada('escala') && !gerar().alerts.length; }
  function ir(t, rolar) {
    t = desvio(t);
    if (t === 'escala' && !S.esc) return;
    if (t === 'fim' && !pronta()) return;
    var ix = ETAPAS.map(function (e) { return e[0]; }).indexOf(t);
    if (ix > 0 && !liberada(t)) return;
    if (t === 'ajuda') S.volta = S.tela === 'ajuda' ? S.volta : S.tela;
    S.tela = t; S.msg = ''; F.erro = ''; F.ok = '';
    if (S.esc) { S.esc.pop = null; S.esc.sheet = null; S.esc.aviso = null; S.esc.confirma = false; S.esc.xmsg = ''; }
    if (location.hash !== '#' + t) history.pushState(null, '', '#' + t);
    render(); if (rolar !== false) window.scrollTo(0, 0);
    aoChegar(t);
  }
  function aoChegar(t) {
    if (t === 'acessos') carregaAcessos();
    if (t === 'escalas') N.enviar().then(function () { return N.gerente() ? N.listar() : null; }).then(function () { if (S.tela === 'escalas') render(); }, function () { /* sem internet: mostra a última lista */ });
  }
  function podeAbrir(t) { var ix = ETAPAS.map(function (e) { return e[0]; }).indexOf(t); return t === 'capa' || t === 'ajuda' || CONTAS.indexOf(t) >= 0 || (t === 'fim' && pronta()) || (ix >= 0 && liberada(t) && (t !== 'escala' || !!S.esc)); }
  window.addEventListener('popstate', function () { var t = desvio((location.hash || '#capa').slice(1)); if (t !== S.tela && podeAbrir(t)) { S.tela = t; F.erro = ''; F.ok = ''; render(); aoChegar(t); } });

  document.addEventListener('click', function (ev) {
    var b = ev.target.closest('button, [data-ir], th[data-dia], td[data-cel]');
    if (!b) { if (S.esc && (((S.esc.pop || S.esc.sheet) && !ev.target.closest('.pop')) || (S.esc.aviso && !ev.target.closest('.bal')))) { S.esc.pop = null; S.esc.sheet = null; S.esc.aviso = null; render(); } return; }
    var ds = b.dataset;
    if (ds.ir) { ev.preventDefault(); ir(ds.ir); return; }
    if ('ajuda' in ds) { ir('ajuda'); return; }
    if ('voltar' in ds) { ir(S.volta || 'capa'); return; }
    if (ds.aba) { S.aba = ds.aba; render(); return; }
    if (cliqueConta(ds)) return;
    if (ds.avancar != null) {
      var cur = +ds.avancar; if (trava(ETAPAS[cur][0])) return;
      if (cur === 3 && !(S.esc && S.esc.base === assinatura())) novaEscala();
      ir(ETAPAS[cur + 1][0]); return;
    }
    if (ds.tipo) { if (JSON.stringify(S.h) === JSON.stringify(horarioPadrao(S.tipo))) S.h = horarioPadrao(ds.tipo); S.tipo = ds.tipo; render(); return; }
    if (ds.regR) { S.reg = ds.regR; if (S.reg === 'sim' && !S.regs.length) S.regs.push({ dia: '', nome: '', loja: 'dom' }); render(); return; }
    if ('addreg' in ds) { S.regs.push({ dia: '', nome: '', loja: 'dom' }); render(); return; }
    if (ds.rmreg != null) { S.regs.splice(+ds.rmreg, 1); if (!S.regs.length) S.reg = null; render(); return; }
    if (ds.add != null) { var p = { id: uid(), nome: '', cargo: +ds.add }; S.equipe.push(p); ordenar(); S.msg = ''; render(); var el = document.getElementById('nm-' + p.id); if (el) el.focus({ preventScroll: true }); return; }
    if (ds.rm) { S.equipe = S.equipe.filter(function (x) { return x.id !== ds.rm; }); render(); return; }
    if ('modelo' in ds) { modeloCSV(); return; }
    if ('copiar' in ds) { S.h.sab = JSON.parse(JSON.stringify(S.h.sem)); render(); return; }
    if (ds.abat) { S.abaT = ds.abat; render(); return; }
    if (ds.simt) { S.simT = ds.simt; render(); return; }
    if (ds.pct) { var q = ds.pct.split('|'); S.pct[q[0]] = Math.max(0, Math.min(100, (+S.pct[q[0]] || 0) + (+q[1]))); render(); return; }
    /* escala */
    var e = S.esc; if (!e) return;
    if (ds.sem != null) { e.sem = +ds.sem; e.pop = null; e.sheet = null; render(); return; }
    if (ds.fp) { e.pop = null; e.sheet = 'p:' + ds.fp; render(); return; }
    if (ds.fd) { e.pop = null; e.sheet = 'd:' + ds.fd; render(); return; }
    if (ds.est) { var q2 = ds.est.split('|'); definirDia(+q2[0], q2[1]); e.sheet = null; render(); return; }
    if ('confere' in ds) { confereSemana(); return; }
    if ('prox' in ds) { if (N.gerente()) { var pm = +S.mes < 12 ? +S.mes + 1 : 1, pa = +S.mes < 12 ? +S.ano : +S.ano + 1; abrirMes(pa, pm).then(function () { ir('loja'); }, function () { window.alert('Não deu para abrir o mês: ' + F.erro); }); return; } if (+S.mes < 12) S.mes = +S.mes + 1; else { S.mes = 1; S.ano = +S.ano + 1; } S.reg = null; S.regs = []; ir('loja'); return; }
    if (ds.view) { e.view = ds.view; e.pop = null; render(); return; }
    if ('desfazer' in ds) { desfazer(); render(); return; }
    if (ds.avp) { e.aviso = e.aviso === 'p:' + ds.avp ? null : 'p:' + ds.avp; e.pop = null; render(); return; }
    if (ds.avd) { e.aviso = e.aviso === 'd:' + ds.avd ? null : 'd:' + ds.avd; e.pop = null; render(); return; }
    if ('fechaaviso' in ds) { e.aviso = null; render(); return; }
    if (ds.cel) { e.aviso = null; var c = ds.cel.split('|'); e.pop = e.pop && e.pop.pid === c[0] && e.pop.d === +c[1] ? null : { pid: c[0], d: +c[1] }; render(); return; }
    if ('fechapop' in ds) { e.pop = null; e.sheet = null; render(); return; }
    if (ds.op) { var o = ds.op.split('|'); guardar(); e.ov[o[0] + '|' + o[1]] = o[2]; e.pop = null; render(); return; }
    if (ds.dia) { mudarDia(+ds.dia); return; }
    if ('editar' in ds) { e.confirma = true; render(); return; }
    if (ds.confirma) { if (ds.confirma === 'sim') { e.confirma = false; ir('loja'); } else { e.confirma = false; render(); } return; }
    if ('refazer' in ds) { guardar(); e.ov = {}; e.fixos = {}; e.tfix = {}; e.pop = null; render(); return; }
    if ('restaurar' in ds) { guardar(); e.dmod = {}; render(); return; }
    if ('imprimir' in ds) { window.print(); return; }
    if ('excel' in ds) { baixarExcel(); return; }
  });
  function cicloDia(dia) { return C.dowOf(primeiro() + dia - 1) === 0 ? ['dom', 'fechado'] : domAberto() ? ['normal', 'dom', 'fechado'] : ['normal', 'fechado']; }
  function definirDia(dia, nx) {
    var e = S.esc, i = infoDia(dia); if (nx === i.estado) return;
    guardar();
    if (nx === estadoPadrao(dia, i.dt)) delete e.dmod[dia]; else e.dmod[dia] = nx;
  }
  function mudarDia(dia) {
    if (rua() && C.dowOf(primeiro() + dia - 1) === 0) return;
    var ciclo = cicloDia(dia);
    definirDia(dia, ciclo[(ciclo.indexOf(infoDia(dia).estado) + 1) % ciclo.length]);
    render();
  }
  function confereSemana() {
    var e = S.esc, R = gerar(), n = R.weeks.length;
    e.ok = e.ok || {}; e.ok[R.weeks[e.sem]] = retrato(R, R.weeks[e.sem]);
    for (var k = 1; k < n; k++) { var j = (e.sem + k) % n; if (!conferida(R, R.weeks[j])) { e.sem = j; render(); window.scrollTo(0, 0); return; } }
    if (R.alerts.length) { var sp = semanaComPonto(R); if (sp >= 0) { e.sem = sp; window.scrollTo(0, 0); } render(); return; }
    ir('fim');
  }
  document.addEventListener('keydown', function (ev) {
    if (ev.key === 'Escape' && S.esc && (S.esc.pop || S.esc.sheet || S.esc.aviso)) { S.esc.pop = null; S.esc.sheet = null; S.esc.aviso = null; render(); return; }
    if ((ev.key === 'Enter' || ev.key === ' ') && ev.target.matches('th[data-dia], td[data-cel]')) { ev.preventDefault(); ev.target.click(); }
  });
  document.addEventListener('input', function (ev) {
    var t = ev.target, ds = t.dataset;
    if (ds.c) { F[ds.c] = t.value; if (ds.c === 'busca') render(); return; }
    if (ds.f === 'loja') { S.loja = t.value; render(); return; }
    if (ds.reg != null && ds.campo !== 'loja') { var r = S.regs[+ds.reg]; r[ds.campo] = ds.campo === 'dia' ? (t.value === '' ? '' : +t.value) : t.value; render(); return; }
    if (ds.nome) { var p = S.equipe.filter(function (x) { return x.id === ds.nome; })[0]; if (p) { p.nome = t.value; render(); } return; }
    if (ds.h) { var k = ds.h.split('|'); S.h[k[0]][k[1]][+k[2]] = t.value; render(); return; }
    if (ds.pctv != null) { var v = parseInt(t.value, 10); S.pct[ds.pctv] = isFinite(v) ? Math.max(0, Math.min(100, v)) : 0; render(); return; }
  });
  document.addEventListener('change', function (ev) {
    var t = ev.target, ds = t.dataset;
    if (ds.nova) { F[ds.nova] = +t.value; render(); return; }
    if ('tabela' in ds) { var ft = t.files && t.files[0]; if (!ft) return; window.TabelaLojas.deArquivo(ft).then(mostraPrevia, function () { F.erro = 'Não consegui ler este arquivo. Salve como .xlsx ou .csv e tente de novo.'; render(); }); t.value = ''; return; }
    if ((ds.f === 'mes' || ds.f === 'ano') && N.gerente()) { trocaMesNuvem(ds.f === 'ano' ? +t.value : S.ano, ds.f === 'mes' ? +t.value : S.mes); return; }
    if (ds.f === 'mes' || ds.f === 'ano') { S[ds.f] = +t.value; S.regs.forEach(function (r) { if (r.dia > nDias()) r.dia = ''; }); render(); return; }
    if (ds.f === 'intervalo' || ds.f === 'jornada') { S[ds.f] = +t.value; render(); return; }
    if (ds.reg != null && ds.campo === 'loja') { S.regs[+ds.reg].loja = t.value; render(); return; }
    if (ds.cargo) { var p = S.equipe.filter(function (x) { return x.id === ds.cargo; })[0]; if (p) { p.cargo = +t.value; ordenar(); render(); } return; }
    if ('importar' in ds) { var f = t.files && t.files[0]; if (!f) return; var rd = new FileReader(); rd.onload = function () { importarTexto(rd.result); render(); }; rd.readAsText(f, 'utf-8'); t.value = ''; return; }
    if ('usai' in ds) { S.usaI = t.checked; render(); return; }
    if ('domf' in ds) { S.domFechado = t.checked; render(); return; }
    var e = S.esc; if (!e) return;
    if (ds.semana != null) { e.sem = +t.value; render(); return; }
    if (ds.fixa) { guardar(); e.fixos[ds.fixa] = +t.value; render(); return; }
    if (ds.turno) { guardar(); e.tfix[ds.turno] = TURNO_MOTOR[t.value]; Object.keys(e.ov).forEach(function (k) { if (k.indexOf(ds.turno + '|') === 0 && TURNO_UI[e.ov[k]]) delete e.ov[k]; }); render(); return; }
  });

  /* ---------- Excel ---------- */
  function baixarExcel() {
    var R = gerar();
    try {
      var dados = window.EscXlsx.montar({ R: R, S: S, C: C, horas: function (p, dias) { return horasPessoa(R, p, dias); }, infoDia: infoDia, horasTrab: horasTrab, TURNO_UI: TURNO_UI });
      var nome = 'Escala ' + MESES[S.mes - 1] + ' ' + S.ano + ' - ' + String(S.loja).replace(/[\\/:*?"<>|]/g, '').trim() + '.xlsx';
      baixar(new Blob([dados], { type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }), nome);
      S.esc.xmsg = 'Planilha baixada: veja a pasta Downloads.';
    } catch (err) { S.esc.xmsg = 'Não foi possível montar a planilha.'; }
    render();
  }

  window.Taco2027 = { S: S, gerar: function () { return gerar(); }, render: render, ir: ir, importarTexto: importarTexto, datasDoAno: datasDoAno };
  var ini = (location.hash || '').slice(1);
  /* escala guardada antes da assinatura nova: continua valendo, com os ajustes feitos à mão */
  if (S.esc && S.esc.base === JSON.stringify(dadosBase())) S.esc.base = assinatura();
  function partida() {
    var t = desvio(ini || S.tela); if (!podeAbrir(t)) t = desvio(S.tela); if (!podeAbrir(t)) t = 'capa';
    S.tela = t; history.replaceState(null, '', '#' + t); render(); aoChegar(t);
  }
  if (!N.ses) partida();
  else {
    /* já entrou antes: confere o acesso e reabre o mês em que parou */
    var guardada = N.cache();
    N.carregar().then(function () {
      if (N.gerente() && guardada && guardada.s && (ETAPAS.some(function (e) { return e[0] === ini; }) || ini === 'fim')) return abrirMes(guardada.s.ano, guardada.s.mes);
    }).then(partida, function (e) {
      if (!N.ses) return; /* acesso desligado ou sessão vencida: a tela de entrar já abriu */
      if (N.gerente() && guardada && guardada.s) { trocarS(guardada.s); F.aberta = { ano: +S.ano, mes: +S.mes }; N.versoes[S.ano + '-' + S.mes] = guardada.v; N.estado = 'fora'; fixaBase(); }
      partida(); F.erro = e.message; render();
    });
  }
  /* girou o aparelho ou mudou a janela: troca entre a versão de celular e a de computador */
  if (MQ.addEventListener) MQ.addEventListener('change', function () { render(); });
})();
