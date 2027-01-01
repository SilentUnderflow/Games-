// Desenha na tela o que o Rust monta: malhas, peças e câmera chegam prontas da memória do WebAssembly.
window.Desenho = (() => {
  let gl, W, prog = {}, lib, niv, faixas, vazio, sombra, tam = [0, 0], escala = 1;
  const lin = h => [16, 8, 0].map(s => ((parseInt(h.slice(1), 16) >> s & 255) / 255) ** 2.2);
  const CEUS = [
    { topo:'#3fa4e6', hor:'#e4f5f3', fundo:'#067f93', claro:'#4cc9c0', azu:'#1543c4', sol:'#fff1d6', amb:'#a9c8de', forca:1.25 },
    { topo:'#f0714f', hor:'#ffdf9e', fundo:'#b8473f', claro:'#ff9d68', azu:'#0a7a5c', sol:'#ffc98a', amb:'#d3a7a2', forca:2.1 },
    { topo:'#0c1645', hor:'#4a6cc0', fundo:'#0a1b48', claro:'#23539a', azu:'#e2402f', sol:'#a9c0ff', amb:'#56689f', forca:1.25 }
  ].map(c => Object.fromEntries(Object.entries(c).map(([k, v]) => [k, typeof v === 'string' ? lin(v) : v])));
  const CAB = `#version 300 es
precision highp float;`;
  const VERT = CAB + `
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec4 c; layout(location=3) in vec2 e;
layout(location=4) in vec4 m0; layout(location=5) in vec4 m1; layout(location=6) in vec4 m2; layout(location=7) in vec4 ic; layout(location=8) in vec4 ip;
uniform mat4 vp; uniform float espelho, agua;
out vec3 P, N, L; out vec4 C; flat out vec4 I; flat out vec4 IC; out vec2 EX;
void main(){
  vec4 q=vec4(p,1.); P=vec3(dot(m0,q),dot(m1,q),dot(m2,q));
  N=vec3(dot(m0.xyz,n),dot(m1.xyz,n),dot(m2.xyz,n)); L=p;
  C=vec4(mix(c.rgb,c.rgb*ic.rgb,c.a),ic.a); I=ip; IC=ic; EX=e;
  vec3 w=P; if(espelho>.5) w.y=2.*agua-w.y;
  gl_Position=vp*vec4(w,1.);
}`;
  const LUZ = `
uniform mat4 lvp; uniform vec3 olho, sol, cSol, cAmb, cHor, cAzu; uniform float tempo, forca, agua, espelho; uniform highp sampler2DShadow som;
vec3 li(vec3 c){return pow(c,vec3(2.2));}
float sombra(vec3 p,vec3 n){
  vec4 q=lvp*vec4(p+n*.045,1.); vec3 s=q.xyz*.5+.5; if(any(lessThan(s,vec3(0)))||any(greaterThan(s,vec3(1))))return 1.;
  float r=0.; for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++) r+=texture(som,vec3(s.xy+vec2(x,y)*.9/2048.,s.z-.0012)); return r/9.;
}
float ac(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}`;
  const SOLIDO = CAB + LUZ + `
in vec3 P,N,L; in vec4 C; flat in vec4 I; flat in vec4 IC; in vec2 EX; out vec4 o;
// azulejo: quartos de círculo virados ao acaso
float azulejo(vec2 u){
  vec2 c=floor(u*2.), f=fract(u*2.); float r=ac(c+7.); if(r<.25) f=vec2(1.-f.x,f.y); else if(r<.5) f=vec2(f.x,1.-f.y); else if(r<.75) f=1.-f;
  float d=length(f), w=fwidth(u.x*2.)+fwidth(u.y*2.); w=clamp(w,.01,.5);
  float a=smoothstep(.8+w,.8-w,d)-smoothstep(.44+w,.44-w,d)*step(.3,ac(c+3.)); return clamp(a,0.,1.);
}
void main(){
  if(espelho>.5&&P.y<agua) discard;
  vec3 n=normalize(N), v=normalize(olho-P); vec3 c=li(C.rgb); float mat=EX.y, ao=EX.x, br=I.y;
  if(mat>.5&&mat<1.5){ vec2 u=vec2(abs(n.x)>.5?P.z:P.x,P.y)+.5; float a=azulejo(u); c=mix(c,cAzu,a);
    vec2 g=abs(fract(u*2.)-.5); float w=fwidth(u.x+u.y)*2.; c*=1.-.16*smoothstep(.49-w,.49,max(g.x,g.y)); }
  if(mat>1.5&&mat<2.5){ vec2 g=abs(fract(P.xz)-.5); float w=fwidth(P.x)+fwidth(P.z); float j=smoothstep(.485-w,.485+w*.5,max(.5-g.x,.5-g.y));
    c*=1.-.13*j; c*=.965+.035*ac(floor(P.xz+.5)); }
  float d=max(dot(n,sol),0.)*sombra(P,n);
  float ceu=.5+.5*n.y;
  vec3 r=c*(cAmb*mix(.55,1.05,ceu)*ao+cSol*d*forca*.5*mix(.8,1.,ao));
  r+=c*cHor*.12*max(-n.y,0.);
  float bor=pow(1.-max(dot(n,v),0.),3.); r+=bor*cHor*.12*ceu;
  if(mat>3.5){ vec3 h=normalize(sol+v); r+=cSol*pow(max(dot(n,h),0.),90.)*1.6; vec3 rf=reflect(-v,n); r+=mix(cHor*.2,cHor,smoothstep(-.1,.5,rf.y))*(.12+.7*bor); }
  if(mat>2.5&&mat<3.5) r=c*1.25;
  r=mix(r,c*1.15,clamp(br,0.,1.)*step(.01,C.a)*(mat<.5?1.:0.));
  float nev=smoothstep(26.,95.,length(P-olho)-length(olho-vec3(0.))*.35); r=mix(r,cHor,nev*.82);
  if(espelho>.5) r*=.8;
  o=vec4(pow(r,vec3(1./2.2)),1.);
}`;
  const HOLO = CAB + LUZ + `
in vec3 P,N,L; in vec4 C; flat in vec4 I; flat in vec4 IC; in vec2 EX; out vec4 o;
void main(){
  if(espelho>.5&&P.y<agua) discard;
  vec3 n=normalize(N), v=normalize(olho-P); float f=abs(dot(n,v)); vec3 c=li(IC.rgb);
  float clara=dot(C.rgb,vec3(.333)); float cinza=mix(.35,1.,clara);
  float ln=.5+.5*sin(P.y*95.-tempo*5.); float falha=step(.985,ac(vec2(floor(P.y*22.),floor(tempo*9.))));
  float b=pow(1.-f,1.6);
  vec3 r=mix(c*.75*cinza,mix(c,vec3(1.),.72),b*.85)+c*.5*max(n.y,0.)+falha*.5;
  r*=.84+.26*ln;
  float a=mix(.62,.97,max(b,1.-clara))*(.86+.14*ln);
  o=vec4(pow(r,vec3(1./2.2)),a);
}`;
  const BRILHO = CAB + LUZ + `
in vec3 P,N,L; in vec4 C; flat in vec4 I; flat in vec4 IC; in vec2 EX; out vec4 o;
void main(){
  if(espelho>.5&&P.y<agua) discard;
  vec3 c=IC.rgb; float a=IC.a, t=tempo;
  if(I.x<2.5){ // campo do portão: faixas que sobem, mais fortes na borda
    float l=I.y, x=L.x*l, y=L.y; vec2 k=abs(fract(vec2(x+.5*floor(P.y*2.2),P.y*2.2))-.5);
    float h=smoothstep(.34,.46,max(k.x,k.y)); float on=.5+.5*sin(P.y*5.-t*2.6);
    a*=.45+.4*h+.3*on*(1.-h); a+=.3*smoothstep(.12,0.,min(y,1.-y)); c=mix(c,vec3(1.),.25*h);
  } else if(I.x<3.5){ float d=length(L.xz); a*=I.y>.5?1.:pow(max(1.-d,0.),1.5); c=mix(c,vec3(1.),.2); }
  else if(I.x<4.5){ a*=.75+.25*sin(t*31.); a*=.7+.3*sin(P.y*40.+t*9.); }
  else { vec2 u=vec2(L.x,L.y-.5)*2.; float d=length(u), an=atan(u.y,u.x); float e=.5+.5*sin(an*3.-d*9.+t*4.);
    c=mix(c,vec3(1.,.93,.75),e*.75+.25*(1.-d)); a*=smoothstep(1.,.94,d)*(.62+.38*e); }
  o=vec4(c,clamp(a,0.,1.));
}`;
  const FV = CAB + `out vec2 u; void main(){u=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(u,.99999,1.);}`;
  const CEU = CAB + `in vec2 u; out vec4 o; uniform mat4 inv; uniform vec3 olho,sol,cSol,cHor,cTopo; uniform float noite,tempo;
float ac(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
void main(){ vec4 q=inv*vec4(u,1.,1.); vec3 d=normalize(q.xyz/q.w-olho); float h=max(d.y,0.);
  vec3 c=mix(cHor,cTopo,pow(smoothstep(0.,.5,h),.75));
  vec3 s=normalize(vec3(.3,.16,-.9)); float a=dot(d,s); // disco do sol ou da lua, sempre no horizonte
  float an=noite>.5?.99865:.9972; c=mix(c,mix(cSol,vec3(1.),.45),smoothstep(an-.0003,an+.0002,a)); c+=cSol*pow(max(a,0.),noite>.5?60.:14.)*.28;
  // nuvens em faixas largas
  vec2 k=d.xz/(h+.12); float n=sin(k.x*.9+sin(k.y*1.3)*1.2+tempo*.01)*sin(k.y*2.1+k.x*.4); c=mix(c,mix(cHor,vec3(1.),.4),smoothstep(.45,.5,n)*smoothstep(.02,.12,h)*(noite>.5?.07:.4));
  if(noite>.5){ vec2 g=d.xz/(h+.3)*26.; vec2 i=floor(g); float r=ac(i); vec2 f=fract(g)-.5; c+=step(.9,r)*smoothstep(.13,.02,length(f))*smoothstep(.03,.2,h)*(.6+.4*sin(tempo*2.+r*90.)); }
  o=vec4(pow(c,vec3(1./2.2)),1.);}`;
  const AV = CAB + `uniform mat4 vp; uniform float agua; uniform vec3 meio; out vec3 P; void main(){ vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; P=vec3(meio.x+q.x*170.,agua,meio.z+q.y*170.); gl_Position=vp*vec4(P,1.);}`;
  const AGUA = CAB + LUZ + `in vec3 P; out vec4 o; uniform vec3 cFundo,cClaro,cTopo;
float onda(vec2 p){ float a=sin(p.x*1.1+tempo*.5+sin(p.y*.8+tempo*.3)*1.5), b=sin(p.y*1.5-tempo*.4+sin(p.x*.9)*1.4); return a*b; }
void main(){ vec3 v=normalize(olho-P); vec2 p=P.xz; float e=.06; float h=onda(p); vec3 n=normalize(vec3(onda(p+vec2(e,0))-h,1.6,onda(p+vec2(0,e))-h));
  float dist=length(P-olho); float fr=pow(1.-max(v.y,0.),2.6);
  float s=sombra(P,vec3(0,1,0)); vec3 c=mix(cFundo,cClaro,.3+.14*h); c*=mix(.72,1.,s);
  // fios de luz na superfície
  float w=fwidth(h)*1.2; c=mix(c,mix(cClaro,vec3(1.),.35),smoothstep(.05+w,.0,abs(h-.55))*.2*smoothstep(60.,12.,dist));
  c=mix(c,mix(cHor,cTopo,.25),fr*.8); vec3 hv=normalize(normalize(vec3(.3,.2,-.9))+v); c+=cSol*pow(max(dot(n,hv),0.),120.)*.9;
  float nev=smoothstep(40.,150.,dist); c=mix(c,cHor,nev);
  o=vec4(pow(c,vec3(1./2.2)),mix(.74,1.,max(nev,.35*(1.-fr))));}`;
  const SV = CAB + `layout(location=0) in vec3 p; layout(location=4) in vec4 m0; layout(location=5) in vec4 m1; layout(location=6) in vec4 m2; uniform mat4 vp; void main(){vec4 q=vec4(p,1.); gl_Position=vp*vec4(dot(m0,q),dot(m1,q),dot(m2,q),1.);}`;
  const SF = CAB + `void main(){}`;

  function programa(v, f) {
    const p = gl.createProgram();
    for (const [t, s] of [[gl.VERTEX_SHADER, v], [gl.FRAGMENT_SHADER, f]]) {
      const h = gl.createShader(t); gl.shaderSource(h, s); gl.compileShader(h);
      if (!gl.getShaderParameter(h, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(h));
      gl.attachShader(p, h);
    }
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p));
    const u = {}; const n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u[a.name] = [gl.getUniformLocation(p, a.name), a.type]; }
    return { p, u };
  }
  function usa(g, vals) {
    gl.useProgram(g.p);
    for (const k in vals) { const u = g.u[k]; if (!u) continue; const v = vals[k];
      if (u[1] === gl.FLOAT_MAT4) gl.uniformMatrix4fv(u[0], false, v); else if (u[1] === gl.FLOAT_VEC3) gl.uniform3fv(u[0], v);
      else if (u[1] === gl.SAMPLER_2D_SHADOW) gl.uniform1i(u[0], v); else gl.uniform1f(u[0], v); }
  }
  const mem = (T, q, n) => new T(W.memory.buffer, W.onde(q), n ?? W.quanto(q));
  let bInst;
  function malha(qv, qi) {
    const vao = gl.createVertexArray(), vb = gl.createBuffer(), ib = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vb);
    [[0, 3, gl.FLOAT, 0], [1, 3, gl.FLOAT, 12], [2, 4, gl.UNSIGNED_BYTE, 24], [3, 2, gl.FLOAT, 28]].forEach(([l, n, t, o]) => { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, n, t, t !== gl.FLOAT, 36, o); });
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib);
    const m = { vao, vb, ib, n: 0 };
    sobe(m, qv, qi); return m;
  }
  function sobe(m, qv, qi) {
    gl.bindVertexArray(m.vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, m.vb); gl.bufferData(gl.ARRAY_BUFFER, mem(Uint8Array, qv, W.quanto(qv) * 36), gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, m.ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, mem(Uint32Array, qi), gl.STATIC_DRAW);
    m.n = W.quanto(qi); gl.bindVertexArray(null);
  }
  function inv(m) {
    const r = [...Array(4)].map((_, i) => [...Array(8)].map((_, j) => j < 4 ? m[j * 4 + i] : +(j - 4 === i)));
    for (let c = 0; c < 4; c++) { let p = c; for (let i = c; i < 4; i++) if (Math.abs(r[i][c]) > Math.abs(r[p][c])) p = i; [r[c], r[p]] = [r[p], r[c]]; const k = r[c][c]; r[c] = r[c].map(x => x / k); for (let i = 0; i < 4; i++) if (i !== c) { const q = r[i][c]; r[i] = r[i].map((x, j) => x - q * r[c][j]); } }
    const o = new Float32Array(16); for (let i = 0; i < 4; i++) for (let j = 0; j < 4; j++) o[j * 4 + i] = r[i][j + 4]; return o;
  }
  function nivel() { // a malha da fase não usa peças: matriz neutra fixa
    gl.bindVertexArray(niv.vao);
    for (let l = 4; l < 9; l++) gl.disableVertexAttribArray(l);
    gl.vertexAttrib4f(4, 1, 0, 0, 0); gl.vertexAttrib4f(5, 0, 1, 0, 0); gl.vertexAttrib4f(6, 0, 0, 1, 0); gl.vertexAttrib4f(7, 1, 1, 1, 1); gl.vertexAttrib4f(8, 0, 0, 0, 0);
    gl.drawElements(gl.TRIANGLES, niv.n, gl.UNSIGNED_INT, 0);
  }
  function pecas(lotes, passadas) {
    gl.bindVertexArray(lib.vao); gl.bindBuffer(gl.ARRAY_BUFFER, bInst);
    for (let i = 0; i < lotes.length; i += 4) {
      const [pas, pc, ini, n] = lotes.subarray(i, i + 4); if (!passadas.includes(pas)) continue;
      for (let l = 0; l < 5; l++) { gl.enableVertexAttribArray(4 + l); gl.vertexAttribPointer(4 + l, 4, gl.FLOAT, false, 80, ini * 80 + l * 16); gl.vertexAttribDivisor(4 + l, 1); }
      gl.drawElementsInstanced(gl.TRIANGLES, faixas[pc * 2 + 1], gl.UNSIGNED_INT, faixas[pc * 2] * 4, n);
    }
  }
  function prepara() {
    prog = { solido: programa(VERT, SOLIDO), holo: programa(VERT, HOLO), brilho: programa(VERT, BRILHO), ceu: programa(FV, CEU), agua: programa(AV, AGUA), sombra: programa(SV, SF) };
    lib = malha(0, 1); niv = malha(3, 4); faixas = mem(Uint32Array, 2, W.quanto(2) * 2).slice();
    bInst = gl.createBuffer(); vazio = gl.createVertexArray();
    const t = gl.createTexture(), f = gl.createFramebuffer(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texStorage2D(gl.TEXTURE_2D, 1, gl.DEPTH_COMPONENT24, 2048, 2048);
    for (const [k, v] of [[gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE], [gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL], [gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]);
    sombra = { t, f }; gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  }
  return {
    inicia(tela, w) {
      W = w; gl = tela.getContext('webgl2', { antialias: true, alpha: false, powerPreference: 'high-performance' });
      if (!gl) return false;
      prepara();
      tela.addEventListener('webglcontextlost', e => e.preventDefault());
      tela.addEventListener('webglcontextrestored', prepara);
      return true;
    },
    trocaNivel() { sobe(niv, 3, 4); },
    mede(tela) {
      const r = Math.min(devicePixelRatio || 1, 2) * escala, a = Math.max(1, Math.round(tela.clientWidth * r)), b = Math.max(1, Math.round(tela.clientHeight * r));
      if (tela.width !== a || tela.height !== b) { tela.width = a; tela.height = b; } tam = [a, b]; return a / b;
    },
    alivia() { escala = Math.max(.5, escala * .8); return escala; },
    desenha() {
      if (gl.isContextLost()) return;
      const c = mem(Float32Array, 7).slice(), lotes = mem(Uint32Array, 6).slice(), k = CEUS[c[40]];
      gl.bindBuffer(gl.ARRAY_BUFFER, bInst); gl.bufferData(gl.ARRAY_BUFFER, mem(Float32Array, 5), gl.DYNAMIC_DRAW);
      const vp = c.subarray(0, 16), v = { vp, lvp: c.subarray(16, 32), olho: c.subarray(32, 35), tempo: c[35], sol: c.subarray(36, 39), agua: c[39], noite: c[40] === 2 ? 1 : 0, meio: c.subarray(42, 45),
        cSol: k.sol, cAmb: k.amb, cHor: k.hor, cTopo: k.topo, cAzu: k.azu, cFundo: k.fundo, cClaro: k.claro, forca: k.forca, som: 0, espelho: 0 };
      gl.enable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.depthMask(true);
      // 1. sombras
      gl.bindFramebuffer(gl.FRAMEBUFFER, sombra.f); gl.viewport(0, 0, 2048, 2048); gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2);
      usa(prog.sombra, { vp: v.lvp }); nivel(); pecas(lotes, [0, 1]);
      gl.disable(gl.POLYGON_OFFSET_FILL); gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.viewport(0, 0, tam[0], tam[1]); gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, sombra.t);
      // 2. céu
      gl.disable(gl.DEPTH_TEST); gl.bindVertexArray(vazio); usa(prog.ceu, { ...v, inv: inv(vp) }); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.enable(gl.DEPTH_TEST);
      // 3. reflexo e espelho d'água
      const e = { ...v, espelho: 1 };
      usa(prog.solido, e); nivel(); pecas(lotes, [0]);
      gl.enable(gl.BLEND); gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
      usa(prog.holo, e); pecas(lotes, [1]);
      gl.bindVertexArray(vazio); usa(prog.agua, v); gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
      // 4. cena
      gl.disable(gl.BLEND); usa(prog.solido, v); nivel(); pecas(lotes, [0]);
      gl.enable(gl.BLEND); usa(prog.holo, v); pecas(lotes, [1]);
      gl.depthMask(false); usa(prog.brilho, v); pecas(lotes, [2]); gl.depthMask(true);
      gl.bindVertexArray(null);
      return c[41];
    }
  };
})();
