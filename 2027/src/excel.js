/* Simulador de Escala 5x2 Taco 2027 | Excel (.xlsx gerado no navegador). Zip e estilos vêm da v1.1. */
(function () {
  /* ---------- zip simples (sem compressão) ---------- */
  var CRC = (function () {
    var t = new Uint32Array(256);
    for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xEDB88320 ^ (c >>> 1) : c >>> 1; t[n] = c >>> 0; }
    return t;
  })();
  function crc32(b) { var c = 0xFFFFFFFF; for (var i = 0; i < b.length; i++) c = CRC[(c ^ b[i]) & 0xFF] ^ (c >>> 8); return (c ^ 0xFFFFFFFF) >>> 0; }
  function zip(files) {
    var enc = new TextEncoder(), parts = [], central = [], off = 0;
    function u16(v) { return [v & 255, (v >>> 8) & 255]; }
    function u32(v) { return [v & 255, (v >>> 8) & 255, (v >>> 16) & 255, (v >>> 24) & 255]; }
    files.forEach(function (f) {
      var name = enc.encode(f.name), data = enc.encode(f.text), crc = crc32(data);
      var head = [].concat(u32(0x04034b50), u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(crc), u32(data.length), u32(data.length), u16(name.length), u16(0));
      parts.push(new Uint8Array(head), name, data);
      central.push({ name: name, crc: crc, size: data.length, off: off });
      off += head.length + name.length + data.length;
    });
    var cdStart = off, cdSize = 0;
    central.forEach(function (c) {
      var h = [].concat(u32(0x02014b50), u16(20), u16(20), u16(0x0800), u16(0), u16(0), u16(0x21), u32(c.crc), u32(c.size), u32(c.size), u16(c.name.length), u16(0), u16(0), u16(0), u16(0), u32(0), u32(c.off));
      parts.push(new Uint8Array(h), c.name); cdSize += h.length + c.name.length;
    });
    parts.push(new Uint8Array([].concat(u32(0x06054b50), u16(0), u16(0), u16(central.length), u16(central.length), u32(cdSize), u32(cdStart), u16(0))));
    var total = parts.reduce(function (a, p) { return a + p.length; }, 0), out = new Uint8Array(total), pos = 0;
    parts.forEach(function (p) { out.set(p, pos); pos += p.length; });
    return out;
  }

  /* ---------- planilha ---------- */
  function esc(s) { return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;'); }
  function col(i) { var s = ''; i++; while (i > 0) { var m = (i - 1) % 26; s = String.fromCharCode(65 + m) + s; i = Math.floor((i - 1) / 26); } return s; }
  /* estilos: 0 normal, 1 cabeçalho, 2 FF, 3 FG, 4 FC, 5 fechado/FE, 6 grupo, 7 título, 8 rótulo negrito, 9 centro, 10 semana */
  var ESTILO = { FF: 2, FG: 3, FC: 4, FE: 5, FD: 5, X: 5 };
  var STYLES = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>' +
    '<styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">' +
    '<fonts count="4"><font><sz val="10"/><name val="Calibri"/></font><font><b/><sz val="10"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font><font><b/><sz val="14"/><name val="Calibri"/></font><font><b/><sz val="10"/><name val="Calibri"/></font></fonts>' +
    '<fills count="9"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill>' +
    '<fill><patternFill patternType="solid"><fgColor rgb="FF0C1524"/></patternFill></fill>' +
    '<fill><patternFill patternType="solid"><fgColor rgb="FFF9B98F"/></patternFill></fill>' +
    '<fill><patternFill patternType="solid"><fgColor rgb="FFFDE1CF"/></patternFill></fill>' +
    '<fill><patternFill patternType="solid"><fgColor rgb="FFF6C4DA"/></patternFill></fill>' +
    '<fill><patternFill patternType="solid"><fgColor rgb="FFE3E5E8"/></patternFill></fill>' +
    '<fill><patternFill patternType="solid"><fgColor rgb="FFDCEBF1"/></patternFill></fill>' +
    '<fill><patternFill patternType="solid"><fgColor rgb="FFF2F2F2"/></patternFill></fill></fills>' +
    '<borders count="2"><border/><border><left style="thin"><color rgb="FFD8D8D8"/></left><right style="thin"><color rgb="FFD8D8D8"/></right><top style="thin"><color rgb="FFD8D8D8"/></top><bottom style="thin"><color rgb="FFD8D8D8"/></bottom></border></borders>' +
    '<cellStyleXfs count="1"><xf/></cellStyleXfs><cellXfs count="11">' +
    '<xf fontId="0" fillId="0" borderId="1" applyBorder="1"/>' +
    '<xf fontId="1" fillId="2" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center" vertical="center" wrapText="1"/></xf>' +
    '<xf fontId="3" fillId="3" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf>' +
    '<xf fontId="3" fillId="4" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf>' +
    '<xf fontId="3" fillId="5" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf>' +
    '<xf fontId="0" fillId="6" borderId="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf>' +
    '<xf fontId="3" fillId="7" borderId="1" applyFont="1" applyFill="1" applyBorder="1"/>' +
    '<xf fontId="2" fillId="0" borderId="0" applyFont="1"/>' +
    '<xf fontId="3" fillId="8" borderId="1" applyFont="1" applyFill="1" applyBorder="1"/>' +
    '<xf fontId="0" fillId="0" borderId="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf>' +
    '<xf fontId="3" fillId="7" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment horizontal="center"/></xf>' +
    '</cellXfs></styleSheet>';

  function planilha() {
    var rows = [], r = 0;
    return {
      linha: function (cells) { r++; var xml = '<row r="' + r + '">'; cells.forEach(function (c, i) { if (c == null) return; var ref = col(i) + r; var s = c.s || 0; if (typeof c.v === 'number') xml += '<c r="' + ref + '" s="' + s + '"><v>' + c.v + '</v></c>'; else xml += '<c r="' + ref + '" s="' + s + '" t="inlineStr"><is><t>' + esc(c.v == null ? '' : c.v) + '</t></is></c>'; }); rows.push(xml + '</row>'); },
      xml: function (cols, pane) {
        return '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships">' +
          '<sheetViews><sheetView workbookViewId="0">' + (pane || '') + '</sheetView></sheetViews>' +
          cols + '<sheetData>' + rows.join('') + '</sheetData><pageSetup orientation="landscape" fitToWidth="1" fitToHeight="0"/></worksheet>';
      }
    };
  }

  function montar(X) {
    var R = X.R, S = X.S, C = X.C, U = X.TURNO_UI;
    var DF = ['', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex'];
    var rua = S.tipo === 'rua';
    var mes = C.MESES[R.m - 1] + '/' + R.y;
    var titulo = 'Escala de trabalho · ' + mes + ' · ' + (S.loja || 'Loja');
    function par(t) { return t[0] && t[1] ? t[0] + ' às ' + t[1] : '—'; }
    function hor(k, nome) {
      var x = S.h[k];
      return nome + ': loja ' + par(x.abre) + ' · M ' + par(x.M) + (S.usaI ? ' · I ' + par(x.I) : '') + ' · N ' + par(x.N);
    }
    var horarios = [hor('sem', 'Segunda a sexta'), hor('sab', 'Sábado')];
    if (!rua || !S.domFechado) horarios.push(hor('dom', 'Domingo e feriado'));
    var legenda = 'Legenda: M = manhã' + (S.usaI ? ' · I = intermediário' : '') + ' · N = noite · FF = folga fixa · FG = folga variável · FC = folga compensatória (feriado) · ' + (rua ? 'FD = domingo fechado' : 'FE = feriado na folga fixa') + ' · - = loja fechada';
    var assinatura = 'Gerente da loja: ______________________     Data: ____/____/______';
    var GR = [['lid', 'Liderança'], ['ven', 'Vendedores'], ['cx', 'Operadores de caixa'], ['aux', 'Auxiliares de loja']];
    function cel(c) { if (U[c]) return { v: U[c], s: 9 }; return { v: c === 'X' ? '-' : c, s: ESTILO[c] || 9 }; }
    function marca(d) { var i = X.infoDia(d - R.first + 1); return i.dt ? i.dt.nome : ''; }
    function totais(sh, dias, pre) {
      [['Na loja no dia', function (cv) { return cv.tot; }], ['De folga', function (cv) { return cv.off; }], ['Total da loja', function () { return R.people.length; }]].forEach(function (t) {
        var cells = [{ v: t[0], s: 8 }]; for (var i = 1; i < pre; i++) cells.push({ v: '', s: 8 });
        dias.forEach(function (d) { if (!R.inM(d)) { cells.push({ v: '', s: 9 }); return; } var cv = R.cover[d]; cells.push(cv ? { v: t[1](cv), s: 9 } : { v: '-', s: 5 }); });
        sh.linha(cells);
      });
    }
    function bloco(sh, dias, rotDia, horasCol) {
      var pre = rua ? 2 : 3;
      var head = [{ v: 'Colaborador', s: 1 }]; if (!rua) head.push({ v: 'Folga fixa', s: 1 }); head.push({ v: 'Turno', s: 1 });
      dias.forEach(function (d) { head.push({ v: R.inM(d) ? rotDia(d) : '', s: 1 }); });
      horasCol.forEach(function (x) { head.push({ v: x[0], s: 1 }); });
      sh.linha(head);
      var fer = [{ v: 'Feriados e datas', s: 8 }]; for (var i = 1; i < pre; i++) fer.push({ v: '', s: 8 });
      var tem = false; dias.forEach(function (d) { var m = R.inM(d) ? marca(d) : ''; if (m) tem = true; fer.push({ v: m, s: 9 }); });
      if (tem) sh.linha(fer);
      GR.forEach(function (g) {
        var L = R.grupos[g[0]]; if (!L.length) return;
        sh.linha([{ v: g[1], s: 6 }]);
        L.forEach(function (p) {
          var cells = [{ v: p.label }]; if (!rua) cells.push({ v: DF[R.fixo[p.id]], s: 9 }); cells.push({ v: U[R.turnoFixo[p.id]], s: 9 });
          dias.forEach(function (d) { cells.push(R.inM(d) ? cel(R.grid[p.id][d]) : { v: '', s: 9 }); });
          horasCol.forEach(function (x) { cells.push({ v: Math.round(X.horas(p, x[1]) * 10) / 10, s: 9 }); });
          sh.linha(cells);
        });
      });
      totais(sh, dias, pre);
    }
    var sheets = [];
    /* aba do mês */
    var m = planilha();
    m.linha([{ v: titulo, s: 7 }]);
    horarios.forEach(function (t) { m.linha([{ v: t }]); });
    m.linha([{ v: 'Jornada semanal: ' + S.jornada + ' horas · semana de segunda a domingo' }]);
    m.linha([]);
    var semCols = R.weeks.map(function (w, i) { return ['S' + (i + 1) + ' (h)', [0, 1, 2, 3, 4, 5, 6].map(function (k) { return w + k; })]; });
    bloco(m, R.days, function (d) { return C.DOWS[C.dowOf(d)] + ' ' + C.diaMes(d); }, semCols);
    m.linha([]); m.linha([{ v: legenda }]); m.linha([]); m.linha([{ v: assinatura }]);
    var pre = rua ? 2 : 3, topo = 5 + horarios.length;
    sheets.push({ nome: 'Mês', xml: m.xml('<cols><col min="1" max="1" width="24" customWidth="1"/><col min="2" max="' + pre + '" width="9" customWidth="1"/><col min="' + (pre + 1) + '" max="' + (pre + R.days.length) + '" width="6.5" customWidth="1"/><col min="' + (pre + R.days.length + 1) + '" max="' + (pre + R.days.length + semCols.length) + '" width="8" customWidth="1"/></cols>', '<pane xSplit="' + pre + '" ySplit="' + topo + '" topLeftCell="' + col(pre) + (topo + 1) + '" activePane="bottomRight" state="frozen"/>') });
    /* uma aba por semana */
    R.weeks.forEach(function (ws, wi) {
      var dias = [0, 1, 2, 3, 4, 5, 6].map(function (i) { return ws + i; });
      var w = planilha();
      w.linha([{ v: titulo + ' · Semana ' + (wi + 1), s: 7 }]);
      w.linha([{ v: 'De ' + C.fmt(ws) + ' a ' + C.fmtAno(ws + 6) + ' · jornada semanal ' + S.jornada + ' horas', s: 8 }]);
      horarios.forEach(function (t) { w.linha([{ v: t }]); });
      w.linha([]);
      bloco(w, dias, function (d) { return C.DOWS[C.dowOf(d)].toUpperCase() + ' ' + C.fmt(d); }, [['Horas', dias]]);
      w.linha([]); w.linha([{ v: legenda }]); w.linha([]); w.linha([{ v: assinatura }]);
      sheets.push({ nome: 'Semana ' + (wi + 1), xml: w.xml('<cols><col min="1" max="1" width="26" customWidth="1"/><col min="2" max="' + pre + '" width="10" customWidth="1"/><col min="' + (pre + 1) + '" max="' + (pre + 7) + '" width="12" customWidth="1"/><col min="' + (pre + 8) + '" max="' + (pre + 8) + '" width="8" customWidth="1"/></cols>', '') });
    });
    var ct = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>' +
      sheets.map(function (s, i) { return '<Override PartName="/xl/worksheets/sheet' + (i + 1) + '.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>'; }).join('') + '</Types>';
    var wb = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>' +
      sheets.map(function (s, i) { return '<sheet name="' + esc(s.nome) + '" sheetId="' + (i + 1) + '" r:id="rId' + (i + 10) + '"/>'; }).join('') + '</sheets></workbook>';
    var rels = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/>' +
      sheets.map(function (s, i) { return '<Relationship Id="rId' + (i + 10) + '" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet' + (i + 1) + '.xml"/>'; }).join('') + '</Relationships>';
    var files = [
      { name: '[Content_Types].xml', text: ct },
      { name: '_rels/.rels', text: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>' },
      { name: 'xl/workbook.xml', text: wb },
      { name: 'xl/_rels/workbook.xml.rels', text: rels },
      { name: 'xl/styles.xml', text: STYLES }
    ].concat(sheets.map(function (s, i) { return { name: 'xl/worksheets/sheet' + (i + 1) + '.xml', text: s.xml }; }));
    return zip(files);
  }
  window.EscXlsx = { montar: montar };
})();
