/* Simulador de Escala 5x2 Taco 2027 | motor da escala (sem tela). Base: motor da v1.1, testado. */
(function (root) {
  var DAY = 864e5;
  var CARGOS = [
    { k: 'ger', nome: 'Gerente', grupo: 'lid' },
    { k: 'sub', nome: 'Subgerente', grupo: 'lid' },
    { k: 'ven', nome: 'Vendedor', grupo: 'ven' },
    { k: 'cx', nome: 'Operador de caixa', grupo: 'cx' },
    { k: 'aux', nome: 'Auxiliar de loja', grupo: 'aux' }
  ];
  var GRUPOS = { lid: 'Liderança', ven: 'Vendas', cx: 'Caixa', aux: 'Apoio' };
  var DOWS = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];
  var MESES = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho', 'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];

  function dn(y, m, d) { return Date.UTC(y, m - 1, d) / DAY; }
  function dowOf(d) { return new Date(d * DAY).getUTCDay(); }
  function pad(n) { return String(n).padStart(2, '0'); }
  function fmt(d) { var t = new Date(d * DAY); return pad(t.getUTCDate()) + '/' + pad(t.getUTCMonth() + 1); }
  function fmtAno(d) { var t = new Date(d * DAY); return fmt(d) + '/' + t.getUTCFullYear(); }
  function diaMes(d) { return new Date(d * DAY).getUTCDate(); }

  function statusDefault(y, m) {
    var s = {};
    if (m === 12) { [18, 19, 20, 21, 22, 23].forEach(function (d) { s[d] = 'L'; }); s[25] = 'X'; s[26] = 'S'; }
    if (m === 1) { s[1] = 'X'; }
    return s;
  }

  function combos(arr, k) {
    var out = [];
    (function rec(s, acc) {
      if (acc.length === k) { out.push(acc.slice()); return; }
      for (var i = s; i < arr.length; i++) { acc.push(arr[i]); rec(i + 1, acc); acc.pop(); }
    })(0, []);
    return out;
  }

  /* E = {y, m, vig, counts, pesos, status, overrides} */
  function gerar(E) {
    var y = E.y, m = E.m, vig = E.vig, pct = E.pct || { 1: 20, 2: 20, 3: 20, 4: 20, 5: 20 }, stMap = E.status || {}, ov = E.overrides || {};
    var first = dn(y, m, 1);
    var nDays = new Date(Date.UTC(y, m, 0)).getUTCDate();
    var last = first + nDays - 1;
    function inM(d) { return d >= first && d <= last; }
    var rua = E.tipo === 'rua';
    /* limite de 6 dias seguidos de trabalho; a regra de 2027 vale para qualquer ano escolhido (2026 a 2030) */
    var horas = E.horas || {}, jornada = E.jornada === 42 ? 42 : 40;
    function limiteSeguidos(d) { return 6; }
    function st(d) { if (!inM(d)) return 'N'; if (rua && dowOf(d) === 0) return 'X'; return stMap[d - first + 1] || 'N'; }

    var people = [], grupos = { lid: [], ven: [], cx: [], aux: [] };
    CARGOS.forEach(function (c) {
      var n = E.counts[c.k] || 0;
      for (var i = 0; i < n; i++) {
        var pid = c.k + (i + 1);
        var p = { id: pid, cargo: c.k, cargoNome: c.nome, grupo: c.grupo, label: (E.nomes && E.nomes[pid]) || (n > 1 ? c.nome + ' ' + pad(i + 1) : c.nome) };
        p.gi = grupos[c.grupo].length;
        grupos[c.grupo].push(p); people.push(p);
      }
    });
    /* loja sem subgerente: o 1º vendedor da lista é o vendedor responsável (VR) e entra na liderança,
       com as mesmas regras (nunca folga junto com o gerente) */
    var vr = null;
    if (!(E.counts.sub > 0) && grupos.lid.length && grupos.ven.length) {
      vr = grupos.ven.shift(); vr.grupo = 'lid'; vr.vr = true; vr.cargoNome = 'Vendedor responsável (VR)';
      grupos.lid.push(vr);
      ['lid', 'ven'].forEach(function (g) { grupos[g].forEach(function (p, i) { p.gi = i; }); });
    }

    var startMon = first - ((dowOf(first) + 6) % 7);
    var rest = {}, kind = {}, carry = {}, sunW = {}, lastRest = {}, load = {}, pend = {};
    people.forEach(function (p) { rest[p.id] = {}; kind[p.id] = {}; carry[p.id] = 0; sunW[p.id] = p.gi % 3; lastRest[p.id] = startMon - 1; });
    function L(g, d) { return load[g + '|' + d] || 0; }
    function livre(d) { var w = dowOf(d), s = st(d); return inM(d) && ((w >= 1 && w <= 5) || (w === 6 && (s === 'S' || (rua && (pct[6] || 0) > 0)))) && (s === 'N' || s === 'L' || s === 'S'); }

    /* folga fixa: um dia de segunda a sexta, o mesmo em todas as semanas, seguindo o % de cada dia */
    var fixo = {}, fixoManual = {};
    var cntAll = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 }, nAll = Math.max(1, people.length), gIdx = 0;
    var porGrupo = {};
    Object.keys(grupos).forEach(function (g) {
      porGrupo[g] = { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 };
      grupos[g].forEach(function (p) {
        var f = E.fixos ? +E.fixos[p.id] : 0;
        if (f >= 1 && f <= 5) { fixo[p.id] = f; fixoManual[p.id] = 1; porGrupo[g][f]++; cntAll[f]++; }
      });
    });
    ['lid', 'cx', 'aux', 'ven'].forEach(function (g) {
      var Lg = grupos[g], n = Math.max(1, Lg.length), cnt = porGrupo[g];
      gIdx++;
      Lg.forEach(function (p) {
        if (fixo[p.id]) return;
        var best = 1, bc = Infinity;
        [1, 2, 3, 4, 5].forEach(function (dw) {
          var pc = (pct[dw] || 0) / 100;
          var c = pc > 0 ? (cnt[dw] + 1) / (pc * n) * 10 + (cntAll[dw] + 1) / (pc * nAll) * 10 : 1e6;
          c += ((p.gi + gIdx * 2 + dw) % 5) * 0.01;
          if (g === 'lid' && cnt[dw] > 0) c += 1000;
          if (c < bc) { bc = c; best = dw; }
        });
        fixo[p.id] = best; cnt[best]++; cntAll[best]++;
      });
    });

    /* janela de pico (dias "L" seguidos): cada pessoa folga exatamente 1 dia nela, distribuído entre os dias */
    var janDia = {}, janDias = {};
    (function () {
      var d = first, runs = [], r = null;
      for (; d <= last; d++) {
        var s0 = st(d);
        if (s0 === 'L') { if (!r) { r = []; runs.push(r); } r.push(d); }
        else if (s0 === 'X' && r && d + 1 <= last && st(d + 1) === 'L') { continue; }
        else r = null;
      }
      runs.forEach(function (J) {
        J.forEach(function (x) { janDias[x] = 1; });
        var cnt = {}, cntG = {}, sem = [];
        J.forEach(function (x) { cnt[x] = 0; });
        function cg(g, x) { return cntG[g + '|' + x] || 0; }
        people.forEach(function (p) {
          var fx = null;
          if (!rua) J.forEach(function (x) { var w0 = x - ((dowOf(x) + 6) % 7); if (x === w0 + fixo[p.id] - 1 && !(E.semFixa && E.semFixa[p.id + '|' + w0])) fx = x; });
          if (fx != null) { janDia[p.id] = fx; cnt[fx]++; cntG[p.grupo + '|' + fx] = cg(p.grupo, fx) + 1; } else sem.push(p);
        });
        ['lid', 'cx', 'aux', 'ven'].forEach(function (g) {
          sem.filter(function (p) { return p.grupo === g; }).forEach(function (p) {
            var best = null, bc = Infinity;
            J.forEach(function (x) {
              var c = cnt[x] * 10 + cg(g, x) * 25 / Math.max(1, grupos[g].length) + ((p.gi + x) % 7) * 0.01;
              if (g === 'lid' && cg('lid', x) > 0) c += 1000;
              if (c < bc) { bc = c; best = x; }
            });
            janDia[p.id] = best; cnt[best]++; cntG[g + '|' + best] = cg(g, best) + 1;
          });
        });
      });
    })();

    var wi = 0;
    for (var ws = startMon; ws <= last; ws += 7, wi++) {
      var days = [0, 1, 2, 3, 4, 5, 6].map(function (i) { return ws + i; });
      var reg5 = (ws + 6) >= vig;
      var shown = days.filter(inM).length;
      var need = reg5 ? 2 : 1;
      if (shown < 7) need = Math.round(need * shown / 7);
      var sun = ws + 6;
      var sunOff = {};
      if (inM(sun)) {
        var s = st(sun);
        Object.keys(grupos).forEach(function (g) {
          var Lg = grupos[g]; var n = Lg.length; if (!n) return;
          if (s === 'X') { Lg.forEach(function (p) { sunW[p.id] = 0; if (rua) sunOff[p.id] = 1; }); return; }
          if (s === 'P') { Lg.forEach(function (p) { sunW[p.id]++; }); return; }
          if (janDias[sun]) { Lg.forEach(function (p) { if (janDia[p.id] === sun) { sunW[p.id] = 0; sunOff[p.id] = 1; load[g + '|' + sun] = (load[g + '|' + sun] || 0) + 1; } else sunW[p.id]++; }); return; }
          var pico1 = st(sun + 7) === 'P', pico2 = st(sun + 14) === 'P' || !!janDias[sun + 14];
          var base = Math.round(n * (pct[0] != null ? pct[0] : 33) / 100);
          var target = pico2 ? Math.max(base, Math.ceil(n / 2)) : base;
          var sorted = Lg.slice().sort(function (a, b) { return (sunW[b.id] - sunW[a.id]) || (((a.gi + wi) % n) - ((b.gi + wi) % n)); });
          var off = sorted.filter(function (p) { return sunW[p.id] >= 2 || ((pico1 || (janDias[sun + 7] && janDia[p.id] !== sun + 7)) && sunW[p.id] >= 1); });
          sorted.forEach(function (p) {
            if (off.length >= target || off.indexOf(p) >= 0) return;
            var fx = (E.semFixa && E.semFixa[p.id + '|' + ws]) ? -1 : ws + fixo[p.id] - 1;
            if (reg5 && fx > 0 && inM(fx) && fx >= vig && fx - lastRest[p.id] > limiteSeguidos(fx) + 1) return;
            off.push(p);
          });
          if (g === 'lid' && n >= 2) off = off.filter(function (p, i) { return i < Math.max(1, Math.floor(n / 2)) || sunW[p.id] >= 2 || (janDias[sun + 7] && janDia[p.id] !== sun + 7 && sunW[p.id] >= 1); });
          Lg.forEach(function (p) { if (off.indexOf(p) >= 0) { sunW[p.id] = 0; sunOff[p.id] = 1; load[g + '|' + sun] = (load[g + '|' + sun] || 0) + 1; } else sunW[p.id]++; });
        });
      }
      /* 1º as folgas fixas da semana (feriado com loja fechada no dia fixo conta como a folga) */
      var fixoDia = {};
      people.forEach(function (p) {
        if (rua) return;
        var f = ws + fixo[p.id] - 1;
        if (!inM(f)) return;
        if (E.semFixa && E.semFixa[p.id + '|' + ws]) return;
        fixoDia[p.id] = f;
        rest[p.id][f] = 1;
        if (st(f) === 'X') kind[p.id][f] = 'FE';
        else { kind[p.id][f] = 'FF'; load[p.grupo + '|' + f] = L(p.grupo, f) + 1; }
      });
      var order = [];
      ['lid', 'cx', 'aux', 'ven'].forEach(function (g) { var Lg = grupos[g], n = Lg.length; for (var i = 0; i < n; i++) order.push(Lg[(i + wi) % n]); });
      order = order.map(function (p, i) { return { p: p, i: i }; }).sort(function (a, b) { return (lastRest[a.p.id] - lastRest[b.p.id]) || (a.i - b.i); }).map(function (o) { return o.p; });
      var closed = days.filter(function (d) { return inM(d) && st(d) === 'X'; });
      var nextEarliest = null;
      for (var d2 = ws + 7; d2 <= ws + 13; d2++) { if (livre(d2) || (inM(d2) && st(d2) === 'X')) { nextEarliest = d2; break; } }

      /* 2º a folga variável */
      order.forEach(function (p) {
        var fixed = closed.slice();
        var k = need + carry[p.id];
        var f = fixoDia[p.id];
        var temFixo = f != null;
        if (temFixo) { if (fixed.indexOf(f) < 0) fixed.push(f); k--; }
        var sunConta = 0;
        if (sunOff[p.id]) {
          fixed.push(sun); rest[p.id][sun] = 1; kind[p.id][sun] = rua ? 'FD' : 'FG';
          var precisaAntes = reg5 && temFixo && f >= vig && f - lastRest[p.id] > limiteSeguidos(f) + 1;
          if ((reg5 && !precisaAntes) || (!reg5 && !temFixo && sun - lastRest[p.id] <= 7)) { k--; sunConta = 1; }
        }
        var jd = janDia[p.id];
        if (jd != null && jd >= ws && jd <= ws + 6 && jd !== f && jd !== sun) {
          fixed.push(jd); rest[p.id][jd] = 1; kind[p.id][jd] = 'FG'; load[p.grupo + '|' + jd] = L(p.grupo, jd) + 1; k--; sunConta++;
        }
        if (k < 0) k = 0;
        var cands = days.filter(function (d) { return livre(d) && d !== f && !janDias[d]; });
        var neP = null;
        for (var d6 = ws + 7; d6 <= ws + 13; d6++) {
          if ((livre(d6) && !janDias[d6]) || (inM(d6) && st(d6) === 'X') || d6 === janDia[p.id] || (!rua && dowOf(d6) === fixo[p.id] && !(E.semFixa && E.semFixa[p.id + '|' + (ws + 7)]))) { neP = d6; break; }
        }
        var nG = Math.max(1, grupos[p.grupo].length);
        var baseL = ((sunOff[p.id] && st(sun) === 'L') ? 1 : 0) + ((temFixo && st(f) === 'L') ? 1 : 0);
        var extraDom = inM(sun) && !sunOff[p.id] && !janDias[sun] && (st(sun) === 'N' || st(sun) === 'S') && L(p.grupo, sun) < Math.ceil(nG / 2);
        function buscar(lista, relax) {
          var achou = null, custo = Infinity;
          for (var sz = Math.min(k, lista.length); sz >= 0 && !achou; sz--) {
            combos(lista, sz).forEach(function (C) {
              var nL = baseL;
              C.forEach(function (d) { if (st(d) === 'L') nL++; });
              if (!relax && nL > 1 && !Object.keys(janDias).length) return;
              var c = 0;
              C.forEach(function (d) {
                var dw = dowOf(d), c1;
                if (dw === 0) c1 = L(p.grupo, d) / nG * 25 + 7.5;
                else { var pc = pct[dw] || (st(d) === 'S' ? (((pct[1] || 0) + (pct[2] || 0) + (pct[3] || 0) + (pct[4] || 0) + (pct[5] || 0)) / 5 || 20) : 0); c1 = pc > 0 ? (L(p.grupo, d) + 1) / (nG * pc / 100) * 10 : 1e5; }
                c += c1 + ((p.gi * 3 + d) % 7) * 0.01;
                if (p.grupo === 'lid' && L('lid', d) > 0) c += 1000;
                if (nG > 1 && L(p.grupo, d) + 1 >= nG) c += 400;
              });
              var rs = fixed.concat(C).sort(function (a, b) { return a - b; });
              var prev = lastRest[p.id];
              rs.forEach(function (r) { if (r - prev > limiteSeguidos(r) + 1) c += 2000; prev = r; });
              if (neP !== null && neP - prev > limiteSeguidos(neP) + 1) c += 2000;
              var nf = ws + 7 + fixo[p.id] - 1;
              if (reg5 && !rua && inM(nf) && !(E.semFixa && E.semFixa[p.id + '|' + (ws + 7)]) && nf - prev > limiteSeguidos(nf) + 1) c += 60;
              var todos = {};
              Object.keys(rest[p.id]).forEach(function (r) { todos[+r] = 1; });
              rs.forEach(function (r) { todos[r] = 1; });
              rs.forEach(function (r) { var a = r; while (todos[a - 1]) a--; var b = r; while (todos[b + 1]) b++; if (b - a + 1 >= 3) c += (p.grupo === 'lid' ? 800 : 300); });
              if (c < custo) { custo = c; achou = C; }
            });
          }
          return achou || [];
        }
        var best = buscar(cands, false);
        if (best.length < k) {
          var amplo = extraDom ? cands.concat([sun]) : cands;
          var alt = buscar(amplo, true);
          if (alt.length > best.length) best = alt;
        }
        /* se nenhuma combinação respeita o limite de dias seguidos, acrescenta 1 folga na semana */
        function violaJornada(C) {
          var rs = fixed.concat(C).sort(function (a, b) { return a - b; }), prev = lastRest[p.id], v = false;
          rs.forEach(function (r) { if (r - prev > limiteSeguidos(r) + 1) v = true; prev = r; });
          return v;
        }
        if (violaJornada(best) && cands.length > best.length) {
          k++;
          var extra = buscar(cands, true);
          if (!violaJornada(extra)) best = extra; else k--;
        }
        var placed = best.slice().sort(function (a, b) { return a - b; });
        var base = Math.max(0, need - sunConta - (temFixo ? 1 : 0));
        placed.forEach(function (d, i) {
          rest[p.id][d] = 1; kind[p.id][d] = 'FG'; /* 2027: FC fica só para a compensação de feriado */
          load[p.grupo + '|' + d] = L(p.grupo, d) + 1;
        });
        carry[p.id] = Math.max(0, k - placed.length);
        fixed.concat(placed).forEach(function (r) { if (r > lastRest[p.id]) lastRest[p.id] = r; });
      });
    }
    people.forEach(function (p) { if (carry[p.id] > 0) pend[p.id] = carry[p.id]; });

    /* turnos fixos no mês */
    var CYC = E.semI ? ['A', 'F'] : ['A', 'F', 'I'];
    var turnoFixo = {}, turnoManual = {};
    Object.keys(grupos).forEach(function (g) {
      var cntT = { A: 0, F: 0, I: 0 };
      grupos[g].forEach(function (p) {
        var t = E.tfix && E.tfix[p.id];
        if (t === 'I' && E.semI) t = null;
        if (t === 'A' || t === 'F' || t === 'I') { turnoFixo[p.id] = t; turnoManual[p.id] = 1; cntT[t]++; }
      });
      grupos[g].forEach(function (p) {
        if (turnoFixo[p.id]) return;
        var t = CYC.slice().sort(function (a, b) { return (cntT[a] - cntT[b]) || (CYC.indexOf(a) - CYC.indexOf(b)); })[0];
        turnoFixo[p.id] = t; cntT[t]++;
      });
    });
    var grid = {};
    people.forEach(function (p) { grid[p.id] = {}; });
    for (var d = first; d <= last; d++) {
      var sd = st(d);
      people.forEach(function (p) {
        if (sd === 'X') grid[p.id][d] = (kind[p.id][d] === 'FE' || kind[p.id][d] === 'FD') ? kind[p.id][d] : 'X';
        else if (rest[p.id][d]) grid[p.id][d] = kind[p.id][d];
        else grid[p.id][d] = turnoFixo[p.id];
      });
    }
    /* feriado com a loja aberta: quem trabalha ganha 1 folga compensatória (FC) na mesma semana (Portaria, art. 5º, § 6º) */
    var fer = E.feriados || {}, semFC = [];
    function trab(c) { return c === 'A' || c === 'I' || c === 'F'; }
    function ehFolga(c) { return c === 'FF' || c === 'FG' || c === 'FC' || c === 'FE' || c === 'FD' || c === 'X'; }
    Object.keys(fer).map(Number).sort(function (a, b) { return a - b; }).forEach(function (k) {
      var h = first + k - 1;
      if (!inM(h) || st(h) === 'X') return;
      var ws0 = h - ((dowOf(h) + 6) % 7);
      people.forEach(function (p) {
        if (!trab(grid[p.id][h])) return;
        var best = null, bc = Infinity;
        var lista = []; for (var d0 = ws0; d0 <= ws0 + 6; d0++) lista.push(d0);
        for (var pass = 0; pass < 2 && best == null; pass++) {
        if (pass === 1) { lista = []; for (var d1 = h + 1; d1 <= h + 6; d1++) lista.push(d1); }
        for (var li = 0; li < lista.length; li++) { var d = lista[li];
          if (!inM(d) || d === h || fer[d - first + 1] || st(d) === 'X' || !trab(grid[p.id][d])) continue;
          var w = dowOf(d);
          if (w === 0 || (w === 6 && !rua)) continue;
          var off = 0, lidOff = 0;
          grupos[p.grupo].forEach(function (q) { if (ehFolga(grid[q.id][d])) off++; });
          grupos.lid.forEach(function (q) { if (q.id !== p.id && ehFolga(grid[q.id][d])) lidOff++; });
          var c = off * 10 + (d < h ? 30 : 0) + Math.abs(d - h) * 0.5;
          if (p.grupo === 'lid' && lidOff) c += 1000;
          if (grupos[p.grupo].length > 1 && off + 1 >= grupos[p.grupo].length) c += 400;
          var a = d, b = d; while (a - 1 >= first && ehFolga(grid[p.id][a - 1])) a--; while (b + 1 <= last && ehFolga(grid[p.id][b + 1])) b++;
          if (b - a + 1 >= 3) c += 300;
          if (c < bc) { bc = c; best = d; }
        }
        }
        /* se a semana da FC já tem 3 folgas ou mais (sobra de semana quebrada), a folga extra que já existe vira a FC */
        var alvo = best != null ? best : h + 1, w0 = alvo - ((dowOf(alvo) + 6) % 7), nF = 0, extra = null;
        for (var dz = w0; dz <= w0 + 6; dz++) { if (!inM(dz)) continue; var cz = grid[p.id][dz]; if (cz === 'FF' || cz === 'FG' || cz === 'FC') nF++; if (cz === 'FG' && dowOf(dz) !== 0 && dz !== h) extra = dz; }
        if (nF >= 3 && extra != null) grid[p.id][extra] = 'FC';
        else if (best != null) grid[p.id][best] = 'FC'; else semFC.push({ p: p, h: h });
      });
    });

    /* ajustes manuais */
    people.forEach(function (p) {
      for (var d = first; d <= last; d++) {
        var o = ov[p.id + '|' + d];
        if (o && grid[p.id][d] !== 'X' && grid[p.id][d] !== 'FE' && grid[p.id][d] !== 'FD') grid[p.id][d] = o;
      }
    });

    /* cobertura */
    var cover = {};
    for (var d3 = first; d3 <= last; d3++) {
      if (st(d3) === 'X') { cover[d3] = null; continue; }
      var cv = { tot: 0, A: 0, I: 0, F: 0, off: 0, lid: 0, ven: 0, cx: 0, aux: 0 };
      people.forEach(function (p) {
        var c = grid[p.id][d3];
        if (c === 'A' || c === 'I' || c === 'F') { cv.tot++; cv[c]++; cv[p.grupo]++; }
        else if (c === 'FG' || c === 'FC' || c === 'FF' || c === 'FE') cv.off++;
      });
      cover[d3] = cv;
    }

    /* alertas */
    /* avisos = só informam, não impedem de concluir (loja com 1 operador de caixa sempre fica sem caixa nas folgas dele) */
    var alerts = [], avisos = [], stat = {};
    people.forEach(function (p) {
      var run = 0, folgas = 0, dom = 0, sunRun = 0;
      for (var d = first; d <= last; d++) {
        var c = grid[p.id][d];
        var folga = c === 'FG' || c === 'FC' || c === 'FF' || c === 'FE' || c === 'FD';
        var isRest = folga || c === 'X';
        var variavel = c === 'FG' || c === 'FC';
        if (folga) folgas++;
        if (isRest) run = 0;
        else { run++; var lim = limiteSeguidos(d); if (run === lim + 1) alerts.push({ tipo: 'Jornada', pid: p.id, d: d, txt: p.label + ': ' + (lim + 1) + 'º dia seguido de trabalho em ' + fmt(d) + ' (máximo é ' + lim + ').' }); }
        if (dowOf(d) === 0) {
          if (c === 'X' || c === 'FE' || c === 'FD') sunRun = 0;
          else if (folga) { dom++; sunRun = 0; }
          else { sunRun++; if (sunRun === 3) alerts.push({ tipo: 'Domingo', pid: p.id, d: d, txt: p.label + ': 3º domingo seguido trabalhando (' + fmt(d) + '). A folga de domingo deve vir ao menos 1 vez a cada 3 semanas.' }); }
        }
        if (variavel && st(d) === 'P') alerts.push({ tipo: 'Pico', pid: p.id, d: d, txt: p.label + ': folga em ' + fmt(d) + ', dia de pico sem folga liberada.' });
        if (variavel && !rua && dowOf(d) === 6 && st(d) !== 'S' && st(d) !== 'L') alerts.push({ tipo: 'Sábado', pid: p.id, d: d, txt: p.label + ': folga no sábado ' + fmt(d) + '.' });
      }
      stat[p.id] = { folgas: folgas, dom: dom };
      /* semana completa no mês: 2 folgas no 5x2, 1 no 6x1 */
      for (var wsx = startMon; wsx <= last; wsx += 7) {
        if (!inM(wsx) || !inM(wsx + 6)) continue;
        var precisa = (wsx + 6) >= vig ? 2 : 1, tem = 0;
        for (var dx = wsx; dx <= wsx + 6; dx++) { var cx = grid[p.id][dx]; if (cx === 'FG' || cx === 'FC' || cx === 'FF' || cx === 'FE' || cx === 'FD') tem++; }
        if (tem < precisa) alerts.push({ tipo: 'Folgas', pid: p.id, d: wsx, txt: p.label + ': semana de ' + fmt(wsx) + ' a ' + fmt(wsx + 6) + ' com ' + tem + ' folga(s); o ' + (precisa === 2 ? '5x2' : '6x1') + ' exige ' + precisa + '.' });
      }
      /* 11h entre a saída de um dia e a entrada do dia seguinte (CLT, art. 66) */
      if (E.janela) for (var dj = first; dj < last; dj++) {
        if (!trab(grid[p.id][dj]) || !trab(grid[p.id][dj + 1])) continue;
        var ja = E.janela(grid[p.id][dj], dj), jb = E.janela(grid[p.id][dj + 1], dj + 1);
        if (ja && jb && 1440 - ja[1] + jb[0] < 660) alerts.push({ tipo: 'Descanso', pid: p.id, d: dj + 1, txt: p.label + ': menos de 11h de descanso entre ' + fmt(dj) + ' e ' + fmt(dj + 1) + '.' });
      }
      /* a FC dada à mão na semana do feriado ou nos 6 dias seguintes resolve o aviso */
      function fcResolvida(h) {
        if (!trab(grid[p.id][h])) return true;
        for (var q = h - ((dowOf(h) + 6) % 7); q <= h + 6; q++) if (inM(q) && grid[p.id][q] === 'FC' && ov[p.id + '|' + q] === 'FC') return true;
        return false;
      }
      semFC.forEach(function (x) { if (x.p === p && !fcResolvida(x.h)) alerts.push({ tipo: 'Feriado', pid: p.id, d: x.h, txt: p.label + ': trabalha no feriado ' + fmt(x.h) + ' sem folga compensatória na semana. Dê a FC em outro dia ou o dia é pago em dobro.' }); });
      if (pend[p.id]) alerts.push({ tipo: 'Compensação', pid: p.id, d: last, txt: p.label + ': ' + pend[p.id] + ' folga(s) a compensar no início do mês seguinte.' });
      /* jornada semanal (5x2): horas dos dias trabalhados no mês, de segunda a domingo; só alerta, nunca muda a escala */
      for (var wsh = startMon; wsh <= last; wsh += 7) {
        var hs = 0;
        for (var dh = wsh; dh <= wsh + 6; dh++) { var ch = inM(dh) && dh >= vig ? grid[p.id][dh] : null; if (ch === 'A' || ch === 'I' || ch === 'F') hs += E.horasDe ? E.horasDe(ch, dh) : (horas[ch] || 0); }
        hs = Math.round(hs * 10) / 10;
        if (hs > jornada) alerts.push({ tipo: 'Horas', pid: p.id, d: wsh, txt: p.label + ': ' + String(hs).replace('.', ',') + 'h na semana de ' + fmt(wsh) + ' a ' + fmt(wsh + 6) + ' (limite ' + jornada + 'h).' });
      }
    });
    for (var d4 = first; d4 <= last; d4++) {
      var cv4 = cover[d4]; if (!cv4) continue;
      if (grupos.lid.length && cv4.lid === 0) alerts.push({ tipo: 'Liderança', d: d4, txt: DOWS[dowOf(d4)] + ' ' + fmt(d4) + ': ' + (vr ? 'nem o gerente nem o vendedor responsável na loja.' : 'nenhum gerente ou subgerente na loja.') });
      if (cv4.tot > 0 && cv4.A === 0) alerts.push({ tipo: 'Turno', d: d4, txt: DOWS[dowOf(d4)] + ' ' + fmt(d4) + ': ninguém escalado no turno da manhã.' });
      if (cv4.tot > 0 && cv4.F === 0) alerts.push({ tipo: 'Turno', d: d4, txt: DOWS[dowOf(d4)] + ' ' + fmt(d4) + ': ninguém escalado no turno da noite.' });
      if (grupos.cx.length && cv4.cx === 0) (grupos.cx.length === 1 ? avisos : alerts).push({ tipo: 'Caixa', d: d4, txt: DOWS[dowOf(d4)] + ' ' + fmt(d4) + ': nenhum operador de caixa na loja.' });
    }
    alerts.sort(function (a, b) { return a.d - b.d; });
    var erros = {};
    alerts.forEach(function (a) { if (a.pid) (erros[a.pid] = erros[a.pid] || []).push(a.txt); });

    var days = []; for (var d5 = first; d5 <= last; d5++) days.push(d5);
    var weeks = []; for (var w2 = startMon; w2 <= last; w2 += 7) weeks.push(w2);
    return { y: y, m: m, first: first, last: last, vig: vig, days: days, weeks: weeks, people: people, grupos: grupos, grid: grid, rua: rua, fixo: fixo, fixoManual: fixoManual, turnoFixo: turnoFixo, turnoManual: turnoManual, cover: cover, alerts: alerts, avisos: avisos, erros: erros, stat: stat, st: st, inM: inM };
  }

  root.EscCore = { gerar: gerar, statusDefault: statusDefault, dn: dn, dowOf: dowOf, fmt: fmt, fmtAno: fmtAno, pad: pad, diaMes: diaMes, CARGOS: CARGOS, GRUPOS: GRUPOS, DOWS: DOWS, MESES: MESES, DAY: DAY };
})(typeof window !== 'undefined' ? window : globalThis);
