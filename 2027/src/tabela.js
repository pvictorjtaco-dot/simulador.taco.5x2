/* Simulador de Escala 5x2 Taco 2027 | leitura da tabela de lojas (Excel .xlsx, CSV ou texto colado) */
(function () {
  'use strict';
  function texto(buf) { try { return new TextDecoder('utf-8', { fatal: true }).decode(buf); } catch (e) { return new TextDecoder('windows-1252').decode(buf); } }
  function deTexto(t) {
    return String(t).replace(/^﻿/, '').split(/\r?\n/).map(function (l) {
      var sep = l.indexOf('\t') >= 0 ? '\t' : l.indexOf(';') >= 0 ? ';' : ',';
      return l.split(sep).map(function (c) { return c.trim().replace(/^"(.*)"$/, '$1').replace(/""/g, '"').trim(); });
    });
  }
  /* .xlsx é um zip: lê o índice do fim do arquivo e abre só o que precisa */
  function zip(buf) {
    var v = new DataView(buf), n = buf.byteLength, p = n - 22, M = {};
    while (p >= 0 && v.getUint32(p, true) !== 0x06054b50) p--;
    if (p < 0) throw new Error('zip');
    var q = v.getUint32(p + 16, true), tot = v.getUint16(p + 10, true), td = new TextDecoder();
    for (var i = 0; i < tot; i++) {
      var ln = v.getUint16(q + 28, true);
      M[td.decode(new Uint8Array(buf, q + 46, ln))] = { m: v.getUint16(q + 10, true), c: v.getUint32(q + 20, true), o: v.getUint32(q + 42, true) };
      q += 46 + ln + v.getUint16(q + 30, true) + v.getUint16(q + 32, true);
    }
    return function (nome) {
      var f = M[nome]; if (!f) return Promise.resolve(null);
      var ini = f.o + 30 + v.getUint16(f.o + 26, true) + v.getUint16(f.o + 28, true), dados = new Blob([new Uint8Array(buf, ini, f.c)]);
      var s = f.m === 8 ? dados.stream().pipeThrough(new DecompressionStream('deflate-raw')) : dados.stream();
      return new Response(s).text().then(function (x) { return new DOMParser().parseFromString(x, 'application/xml'); });
    };
  }
  function tags(no, nome) { return Array.prototype.slice.call(no.getElementsByTagNameNS('*', nome)); }
  function junta(no) { return tags(no, 't').filter(function (t) { return t.parentNode.localName !== 'rPh'; }).map(function (t) { return t.textContent; }).join(''); }
  function deXlsx(buf) {
    var abre = zip(buf);
    return Promise.all([abre('xl/workbook.xml'), abre('xl/_rels/workbook.xml.rels'), abre('xl/sharedStrings.xml')]).then(function (r) {
      var s = tags(r[0], 'sheet')[0], rid = s.getAttributeNS('http://schemas.openxmlformats.org/officeDocument/2006/relationships', 'id');
      var alvo = tags(r[1], 'Relationship').filter(function (x) { return x.getAttribute('Id') === rid; })[0].getAttribute('Target');
      var txt = r[2] ? tags(r[2], 'si').map(junta) : [];
      return abre(alvo.charAt(0) === '/' ? alvo.slice(1) : 'xl/' + alvo).then(function (f) {
        return tags(f, 'row').map(function (l) {
          var out = [];
          tags(l, 'c').forEach(function (c, i) {
            var ref = (c.getAttribute('r') || '').replace(/\d+/g, ''), col = ref ? ref.split('').reduce(function (a, x) { return a * 26 + x.charCodeAt(0) - 64; }, 0) - 1 : i;
            var t = c.getAttribute('t'), vv = tags(c, 'v')[0];
            out[col] = (t === 'inlineStr' ? junta(c) : !vv ? '' : t === 's' ? txt[+vv.textContent] || '' : vv.textContent).trim();
          });
          for (var k = 0; k < out.length; k++) out[k] = out[k] || '';
          return out;
        });
      });
    });
  }
  var EMAIL = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  /* "061- BUTANTÃ" e "061 - BUTANTÃ" são a mesma loja */
  function nomeLoja(t) { var x = String(t).trim().replace(/\s+/g, ' '), m = x.match(/^(\d{1,4})\s*-\s*(.+)$/); return m ? ('00' + m[1]).slice(-Math.max(3, m[1].length)) + ' - ' + m[2] : x; }
  /* acha sozinho qual coluna é o e-mail; o resto da linha é a loja (código e nome podem vir separados) */
  function paraLojas(linhas) {
    var vistos = {}, out = [];
    linhas.forEach(function (l) {
      var c = l.filter(function (x) { return x; }); if (!c.length) return;
      var em = c.filter(function (x) { return x.indexOf('@') >= 0; })[0] || '', r = c.filter(function (x) { return x.indexOf('@') < 0; });
      if (!em && /^(loja|lojas|c[oó]d|c[oó]digo|nome|filial)\b/i.test(r[0])) return; /* cabeçalho */
      var nome = /^\d{1,4}$/.test(r[0] || '') && r[1] ? r[0] + ' - ' + r[1] : r[0] || '';
      nome = nomeLoja(nome); em = em.toLowerCase();
      var erro = !nome ? 'Falta o nome da loja.' : nome.length > 80 || nome.length < 2 ? 'Confira o nome da loja.' : em && !EMAIL.test(em) ? 'Confira o e-mail.' : '';
      var k = nome.toLowerCase() + '|' + em; if (vistos[k]) return; vistos[k] = 1;
      out.push({ loja: nome, email: em, erro: erro });
    });
    return out;
  }
  window.TabelaLojas = {
    deTexto: function (t) { return paraLojas(deTexto(t)); },
    deArquivo: function (f) {
      return f.arrayBuffer().then(function (b) {
        var a = new Uint8Array(b);
        return a[0] === 0x50 && a[1] === 0x4b ? deXlsx(b) : deTexto(texto(b));
      }).then(paraLojas);
    }
  };
})();
