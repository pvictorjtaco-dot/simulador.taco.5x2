/* Simulador de Escala 5x2 Taco 2027 | jeans do login em movimento
   Ondula a própria foto (jeans.jpg) com WebGL. Se o aparelho não tiver, ou a pessoa pedir menos movimento, fica a foto parada. */
(function () {
  'use strict';
  var VS = 'attribute vec2 p;varying vec2 v;void main(){v=p*.5+.5;gl_Position=vec4(p,0.,1.);}';
  var FS = 'precision highp float;varying vec2 v;uniform sampler2D f;uniform float t;uniform vec2 tela,foto;' +
    /* altura do pano: três ondas lentas, em direções diferentes */
    'float a(vec2 q){return sin(q.x*3.1+q.y*1.7+t*.55)*.5+sin(q.x*-2.3+q.y*4.1+t*.42)*.32+sin(q.x*6.3+q.y*3.2-t*.7)*.18;}' +
    'void main(){float r=tela.x/tela.y;vec2 q=vec2(v.x*r,v.y);float e=.01;' +
    'vec2 g=vec2(a(q+vec2(e,0.))-a(q-vec2(e,0.)),a(q+vec2(0.,e))-a(q-vec2(0.,e)))/(2.*e);' +
    /* a foto cobre a tela, com 8% de folga para a borda nunca aparecer */
    'float rf=foto.x/foto.y;vec2 s=r>rf?vec2(1.,rf/r):vec2(r/rf,1.);vec2 u=(v-.5)*s*.92+.5;' +
    'u+=g*.012*s;u=clamp(u,.001,.999);' +
    'float luz=1.+dot(g,normalize(vec2(-.6,.8)))*.13;gl_FragColor=vec4(texture2D(f,u).rgb*luz,1.);}';

  window.moverPano = function (cv) {
    if (!cv || cv.dataset.on || (window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches)) return;
    cv.dataset.on = '1';
    var gl = cv.getContext('webgl', { alpha: false, antialias: false, powerPreference: 'low-power' }); if (!gl) return;
    var im = new Image();
    im.onload = function () {
      try {
        var pr = gl.createProgram();
        [[gl.VERTEX_SHADER, VS], [gl.FRAGMENT_SHADER, FS]].forEach(function (x) { var s = gl.createShader(x[0]); gl.shaderSource(s, x[1]); gl.compileShader(s); gl.attachShader(pr, s); });
        gl.linkProgram(pr); if (!gl.getProgramParameter(pr, gl.LINK_STATUS)) return;
        gl.useProgram(pr);
        gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
        var p = gl.getAttribLocation(pr, 'p'); gl.enableVertexAttribArray(p); gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
        gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture());
        gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im);
        [[gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR]].forEach(function (x) { gl.texParameteri(gl.TEXTURE_2D, x[0], x[1]); });
      } catch (e) { return; } /* sem permissão para ler a foto: segue a imagem parada */
      var U = {}; ['t', 'tela', 'foto'].forEach(function (n) { U[n] = gl.getUniformLocation(pr, n); });
      gl.uniform2f(U.foto, im.width, im.height);
      var ant = 0;
      function quadro(ms) {
        if (!cv.isConnected) { var x = gl.getExtension('WEBGL_lose_context'); if (x) x.loseContext(); return; } /* saiu do login: para de gastar bateria */
        requestAnimationFrame(quadro);
        if (ms - ant < 30) return; ant = ms; /* 30 quadros por segundo bastam */
        var k = Math.min(1, 1600 / Math.max(cv.clientWidth, cv.clientHeight, 1)), w = Math.round(cv.clientWidth * k), hh = Math.round(cv.clientHeight * k);
        if (cv.width !== w || cv.height !== hh) { cv.width = w; cv.height = hh; gl.viewport(0, 0, w, hh); }
        gl.uniform2f(U.tela, w, hh); gl.uniform1f(U.t, ms / 1000); gl.drawArrays(gl.TRIANGLES, 0, 3);
        cv.classList.add('on');
      }
      requestAnimationFrame(quadro);
    };
    im.src = 'jeans.jpg';
  };
})();
