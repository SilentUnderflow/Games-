// Desenha na tela o que o Rust monta: malhas, peças e câmera chegam prontas da memória do WebAssembly.
// Três qualidades. Alta e média pintam em telas internas e somam o brilho das luzes; a leve pinta direto na tela.
window.Desenho = (() => {
  const NIVEIS = {
    alta:  { dpr: 2,   sombra: 2048, macia: 1, amostras: 4, espelho: .5,  brilho: 2, passos: 5 },
    media: { dpr: 1.5, sombra: 1024, macia: 0, amostras: 0, espelho: .35, brilho: 4, passos: 4 },
    leve:  { dpr: 1,   sombra: 1024, macia: 0, leve: true }
  };
  const ORDEM = ['alta', 'media', 'leve'];
  const FUNDO_SO = [0x8D00], COR_E_FUNDO = [0x8CE0, 0x8D00]; // DEPTH_ATTACHMENT e COLOR_ATTACHMENT0
  let gl, W, paralelo, progs = {}, lib, niv, faixas, vazio, bInst, tamInst = 0, sombra, alvos;
  let pedida = 'auto', ativa = 'alta', proxima = 'alta', travada = false, tam = [1, 1], escala = 1, quadros = 0;
  let chamadas = 0, triangulos = 0, conta = { chamadas: 0, triangulos: 0 };
  const lin = h => [16, 8, 0].map(s => ((parseInt(h.slice(1), 16) >> s & 255) / 255) ** 2.2);
  const CEUS = [
    { topo:'#2f97e0', hor:'#e0f4f2', fundo:'#067a90', claro:'#3fc2bb', azu:'#1543c4', sol:'#fff1d6', amb:'#a3c4de', friso:'#dcfff4', forca:1.45, luz:2.3 },
    { topo:'#e85f4c', hor:'#ffd893', fundo:'#8c3a5a', claro:'#ff9a78', azu:'#0a7a5c', sol:'#ffe0b0', amb:'#c9a6a4', friso:'#fff0e2', forca:2.5, luz:2.4 },
    { topo:'#0a1240', hor:'#4a6cc8', fundo:'#08153f', claro:'#1f4b94', azu:'#e2402f', sol:'#a9c0ff', amb:'#5263a0', friso:'#bcd2ff', forca:1.3, luz:3.0 }
  ].map(c => Object.fromEntries(Object.entries(c).map(([k, v]) => [k, typeof v === 'string' ? new Float32Array(lin(v)) : v])));

  // --- shaders ---
  const CAB = `#version 300 es
precision highp float;
`;
  // Cor de luz que sai de cada desenho. Com tela interna, guarda de 0 a 6 em raiz quadrada: 10 bits por cor bastam
  // e não é preciso nenhuma extensão. Direto na tela, já sai com o tom corrigido.
  const TOM = `
vec3 curva(vec3 c){ // comprime pelo canal mais forte: luz intensa não muda de cor e o branco não estoura
  float m=max(max(c.r,c.g),c.b), k=m<.7?m:.7+.3*(1.-exp((.7-m)/.3));
  return mix(c*(k/max(m,1e-4)),vec3(k),smoothstep(3.6,9.,m)*.5);
}`;
  const SAI = TOM + `
#ifdef LEVE
vec3 sai(vec3 c){return pow(curva(c),vec3(1./2.2));}
#else
vec3 sai(vec3 c){return sqrt(c*(1./6.));}
#endif
`;
  const VERT = `
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec4 c; layout(location=3) in vec2 e;
layout(location=4) in vec4 m0; layout(location=5) in vec4 m1; layout(location=6) in vec4 m2; layout(location=7) in vec4 ic; layout(location=8) in vec4 ip;
uniform mat4 vp; uniform float espelho, agua;
invariant gl_Position;
out vec3 P, N, L; out vec4 C; flat out vec4 I; flat out vec4 IC; out vec2 EX;
void main(){
  vec4 q=vec4(p,1.); P=vec3(dot(m0,q),dot(m1,q),dot(m2,q));
  N=vec3(dot(m0.xyz,n),dot(m1.xyz,n),dot(m2.xyz,n)); L=p;
  IC=vec4(pow(ic.rgb,vec3(2.2)),ic.a); vec3 k=pow(c.rgb,vec3(2.2)); C=vec4(mix(k,k*IC.rgb,c.a),c.a); I=ip; EX=e;
  vec3 w=P; if(espelho>.5) w.y=2.*agua-w.y;
  gl_Position=vp*vec4(w,1.);
}`;
  const LUZ = SAI + `
uniform mat4 lvp; uniform vec3 olho, sol, cSol, cAmb, cHor, cTopo, cAzu, cFriso; uniform float tempo, forca, agua, espelho, noite, luz, macia; uniform highp sampler2DShadow som;
float sombra(vec3 p,vec3 n){
  vec4 q=lvp*vec4(p+n*.045,1.); vec3 s=q.xyz*.5+.5; if(any(lessThan(s,vec3(0)))||any(greaterThan(s,vec3(1))))return 1.;
  s.z-=.0014;
#ifdef LEVE
  return texture(som,s);
#else
  float t=1./float(textureSize(som,0).x), r=0.;
  if(macia>.5){ for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++) r+=texture(som,vec3(s.xy+vec2(x,y)*t,s.z)); return r/9.; }
  for(int k=0;k<4;k++) r+=texture(som,vec3(s.xy+(vec2(k&1,k>>1)-.5)*t*1.2,s.z)); return r*.25;
#endif
}
float ac(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}`;
  const ENTRA = `
in vec3 P,N,L; in vec4 C; flat in vec4 I; flat in vec4 IC; in vec2 EX; out vec4 o;`;
  const SOLIDO = LUZ + ENTRA + `
// azulejo: quartos de círculo virados ao acaso
float azulejo(vec2 u){
  vec2 c=floor(u*2.), f=fract(u*2.); float r=ac(c+7.); if(r<.25) f=vec2(1.-f.x,f.y); else if(r<.5) f=vec2(f.x,1.-f.y); else if(r<.75) f=1.-f;
  float d=length(f), w=fwidth(u.x*2.)+fwidth(u.y*2.); w=clamp(w,.01,.5);
  float a=smoothstep(.8+w,.8-w,d)-smoothstep(.44+w,.44-w,d)*step(.3,ac(c+3.)); return clamp(a,0.,1.);
}
void main(){
  if(espelho>.5&&P.y<agua) discard;
  vec3 n=normalize(N), v=normalize(olho-P), c=C.rgb, luzes=vec3(0.); float ao=EX.x, br=clamp(I.y,0.,1.), lisura=.0; int mat=int(EX.y+.5);
  if(I.x>9.) br=1.;
  if(mat==1){ vec2 u=vec2(abs(n.x)>.5?P.z:P.x,P.y)+.5; float a=azulejo(u); c=mix(c,cAzu,a); lisura=.55;
    vec2 g=abs(fract(u*2.)-.5); float w=fwidth(u.x+u.y)*2.; c*=1.-.16*smoothstep(.49-w,.49,max(g.x,g.y)); }
  else if(mat==2){ vec2 g=abs(fract(P.xz)-.5); float w=fwidth(P.x)+fwidth(P.z), m=max(.0,.5-max(.5-g.x,.5-g.y)); // distância até a junta
    float j=smoothstep(.016+w,.016-w*.5,m); c*=(1.-.2*j)*(.955+.045*ac(floor(P.xz+.5))); lisura=.22;
#ifndef LEVE
    // de tempos em tempos uma luz corre pelas juntas
    float k=fract((P.x-P.z*.6)*.035-tempo*.07); luzes=cFriso*j*luz*(.13*noite+.5*smoothstep(.86,.97,k)*smoothstep(1.,.97,k));
#endif
  }
  else if(mat==3){ luzes=c*mix(.55,2.9,br); c*=.3; }
  else if(mat==4){ lisura=1.; }
  else if(mat==5){ // fachada de vidro em faixas; à noite, parte das janelas acende
    vec2 u=vec2((L.x+L.z)*.7,L.y*1.7), f=fract(u), i=floor(u); vec2 w=clamp(fwidth(u),.001,1.); float perto=1.-smoothstep(.35,.9,max(w.x,w.y));
    float q=smoothstep(.0,w.y,f.y-.22)*smoothstep(.0,w.x,f.x-.05); q=mix(.7,q,perto); float r=mix(.5,step(.48,ac(i+floor(P.xz*.02))),perto);
    c=mix(c*.8,vec3(.03,.06,.1),q); lisura=.8*q; luzes=vec3(1.,.72,.4)*q*r*mix(.06,1.5,noite); }
  else if(mat==6){ luzes=cFriso*luz*(.82+.18*sin((P.x-P.z)*1.3-tempo*1.6)); c*=.2; }
  else if(mat==7){ vec2 u=vec2(P.x+P.z,P.x-P.z)*3.5, g=abs(fract(u)-.5); float w=clamp(fwidth(u.x)+fwidth(u.y),.01,.5), t=smoothstep(.36-w,.36+w,max(g.x,g.y));
    luzes=c*(.62+.5*t+.35*sin(P.x*2.2-tempo*3.)*t); c*=.45; }
  else if(C.a>.5&&br>0.&&I.x<9.){ luzes=c*br*2.4; c*=1.-br*.7; }
  float d=max(dot(n,sol),0.); d*=d>0.?sombra(P,n):0.;
  float ceu=.5+.5*n.y, rasante=pow(1.-max(dot(n,v),0.),4.);
  vec3 r=c*(cAmb*mix(.5,1.05,ceu)*ao+cSol*d*forca*.5*mix(.8,1.,ao));
  r+=c*cHor*.14*max(-n.y,0.)+rasante*cHor*.12*ceu;
  if(lisura>0.){ vec3 rf=reflect(-v,n), h=normalize(sol+v); // concreto polido, azulejo esmaltado e vidro refletem o céu
    r+=mix(cHor*.35,mix(cHor,cTopo,smoothstep(.1,.9,rf.y)),smoothstep(-.15,.25,rf.y))*lisura*(.04+.6*rasante)*ao;
    r+=cSol*(d*.8+.2)*pow(max(dot(n,h),0.),mix(28.,110.,lisura))*lisura*lisura*1.6; }
  if(I.x>9.) r=r*1.12+c*(.18+.3*noite); // a pessoa fica um pouco mais clara que o cenário
  r+=luzes;
  float nev=smoothstep(26.,95.,length(P-olho)-length(olho)*.35); r=mix(r,cHor,nev*.8);
  if(espelho>.5) r*=.85;
  o=vec4(sai(r),1.);
}`;
  const HOLO = LUZ + ENTRA + `
void main(){
  if(espelho>.5&&P.y<agua) discard;
  vec3 n=normalize(N), v=normalize(olho-P), c=IC.rgb; float f=abs(dot(n,v)), clara=dot(C.rgb,vec3(.333)), alto=P.y-I.y;
  float w=fwidth(alto*9.), linhas=mix(.5+.5*sin(alto*56.-tempo*5.),.5,smoothstep(.2,.6,w));
  float b=pow(1.-f,1.8), falha=step(.988,ac(vec2(floor(P.y*22.),floor(tempo*9.))));
  float faixa=fract(alto*.55-tempo*.32); faixa=smoothstep(.9,.985,faixa)*smoothstep(1.,.985,faixa);
  vec3 r=c*(.38+.5*smoothstep(0.,.5,clara)+.3*max(n.y,0.)); // miolo na cor cheia: dá para saber qual eco é
  r*=.8+.32*linhas; r+=mix(c,vec3(1.),.5)*(b*1.9+faixa*1.1)+falha*c;
  if(EX.y>2.5&&EX.y<3.5) r=mix(c,vec3(1.),.6)*2.6;
  if(EX.y>3.5) r=c*.16+mix(c,vec3(1.),.6)*b*1.6;
  float a=mix(.8,.98,max(b,1.-clara))*(.9+.1*linhas);
  // os pés se desfazem em pontos de luz
  float pe=smoothstep(.02,.26,alto+.07*sin(P.x*60.+tempo*3.)*sin(P.z*60.-tempo*2.)); a*=mix(.5,1.,pe); r+=c*(1.-pe)*1.3;
  o=vec4(sai(r),a);
}`;
  const BRILHO = LUZ + ENTRA + `
void main(){
  if(espelho>.5&&P.y<agua) discard;
  vec3 c=IC.rgb; float a=IC.a, t=tempo, e=1.6; int j=int(I.x+.5);
  if(j==2){ // campo do portão: tijolos de luz que sobem, mais fortes na borda
    float l=I.y, x=L.x*l, y=L.y; vec2 k=abs(fract(vec2(x+.5*floor(P.y*2.2),P.y*2.2))-.5);
    float h=smoothstep(.34,.47,max(k.x,k.y)), on=.5+.5*sin(P.y*5.-t*2.6), b=smoothstep(.1,0.,min(y,1.-y));
    a*=.42+.5*h+.3*on*(1.-h); a+=.35*b; c=mix(c,vec3(1.),.15*h); e=1.+.9*h+.8*b; }
  else if(j==6){ // campo invertido: listras inclinadas, como fita de barreira
    float l=I.y, x=L.x*l, y=L.y, u=fract((x+P.y)*1.1-t*.22), w=clamp(fwidth((x+P.y)*1.1),.01,.3), h=smoothstep(.5-w,.5+w,abs(u-.5)*2.), b=smoothstep(.1,0.,min(y,1.-y));
    a*=.18+1.15*h; a+=.35*b; e=1.+1.*h+.5*b; }
  else if(j==3){ float d=length(L.xz); if(I.y<.5){ a*=pow(max(1.-d,0.),1.5); c=mix(c,vec3(1.),.15); e=1.3; } // halo no chão
    else if(I.y<1.5) e=2.2; // anel
    else { float w=clamp(fwidth(d),.01,.3); a*=max(smoothstep(w,0.,abs(d-.86)-.04),.6*smoothstep(.9,.1,d)); e=1.9; } } // projetor do eco
  else if(j==4){ a*=.75+.25*sin(t*31.); a*=.7+.3*sin(P.y*40.+t*9.); e=2.4; }
  else if(j==5){ vec2 u=vec2(L.x,L.y-.5)*2.; float d=length(u), an=atan(u.y,u.x), q=.5+.5*sin(an*3.-d*9.+t*4.);
    c=mix(c,vec3(1.,.87,.55),q*.8+.3*(1.-d)); a*=smoothstep(1.,.94,d)*(.62+.38*q); e=1.05+.9*q*(1.-d*.6)+.5*smoothstep(.35,0.,d); }
  else if(j==7){ float q=abs(dot(normalize(N),normalize(olho-P))); a*=(1.-L.z)*(1.-L.z)*q*q*q*(.8+.2*sin(L.z*26.-t*3.)); e=1.5; } // facho da saída
  else { // casa de ponte apagada: só o contorno tracejado
    vec2 u=L.xz; float m=max(abs(u.x),abs(u.y)), w=clamp(fwidth(m),.005,.3), s=abs(u.x)>abs(u.y)?u.y:u.x;
    float h=smoothstep(w,0.,abs(m-.93)-.045)*step(.3,fract(s*2.5+.15));
    if(j==9) h=max(h,smoothstep(w,0.,abs(u.x-u.y)*.7-.05)*step(m,.9)*step(.35,fract((u.x+u.y)*2.)));
    else h=max(h,smoothstep(w,0.,length(u)-.1-.03*sin(t*3.)));
    a*=h+.1; e=1.5; }
  o=vec4(sai(c*e),clamp(a,0.,1.));
}`;
  const FV = `out vec2 u; void main(){u=vec2(gl_VertexID&1,gl_VertexID>>1)*4.-1.;gl_Position=vec4(u,.99999,1.);}`;
  const CEU = SAI + `in vec2 u; out vec4 o; uniform vec3 raioF,raioX,raioY,cSol,cHor,cTopo; uniform float noite,tempo,luz;
float ac(vec2 p){return fract(sin(dot(p,vec2(41.3,289.1)))*43758.5453);}
void main(){ vec3 d=normalize(raioF+raioX*u.x+raioY*u.y); float h=max(d.y,0.);
  vec3 c=mix(cHor,cTopo,pow(smoothstep(0.,.5,h),.75));
  vec3 s=normalize(vec3(.3,.16,-.9)); float a=dot(d,s); // disco do sol ou da lua, sempre no horizonte
  float an=noite>.5?.99865:.9972; c=mix(c,mix(cSol,vec3(1.),.45)*mix(2.6,1.7,noite),smoothstep(an-.0003,an+.0002,a)); c+=cSol*pow(max(a,0.),noite>.5?60.:14.)*.28;
#ifndef LEVE
  // silhueta da cidade mais distante, quase da cor da névoa
  float az=atan(d.x,-d.z)*26.; for(int k=0;k<2;k++){ float q=az*(1.+float(k)*.6)+float(k)*7.3, i=floor(q), f=abs(fract(q)-.5), r=ac(vec2(i,float(k)));
    float alt=(.02+.075*r*r)*step(.25,ac(vec2(i,3.)))*smoothstep(.5,.3,f*(.6+.8*r)), w=fwidth(d.y); float m=smoothstep(w,-w,d.y-alt)*smoothstep(0.,.03,d.y);
    c=mix(c,mix(cHor,cTopo,.22+.2*float(k)),m*.75); vec2 g=vec2(q*9.,d.y*420.); c+=m*noite*vec3(1.,.75,.45)*step(.8,ac(floor(g)))*.55; }
  // anel em volta do planeta: um arco fino que cruza o céu
  float arco=dot(d,normalize(vec3(.34,.78,.52))), wa=fwidth(arco); float fa=smoothstep(.016+wa,.016,abs(arco-.05))*smoothstep(.03,.2,h);
  c=mix(c,mix(cHor,vec3(1.),.6)*mix(1.,1.3,noite),fa*(.45+.35*step(.0,abs(abs(arco-.05)-.007)-.0025)-.2*noite));
#endif
  // nuvens em faixas largas
  vec2 k=d.xz/(h+.12); float n=sin(k.x*.9+sin(k.y*1.3)*1.2+tempo*.01)*sin(k.y*2.1+k.x*.4); c=mix(c,mix(cHor,vec3(1.),.4),smoothstep(.45,.5,n)*smoothstep(.02,.12,h)*(noite>.5?.07:.4));
  if(noite>.5){ vec2 g=d.xz/(h+.3)*26.; vec2 i=floor(g); float r=ac(i); vec2 f=fract(g)-.5; c+=step(.9,r)*smoothstep(.13,.02,length(f))*smoothstep(.03,.2,h)*(1.+.6*sin(tempo*2.+r*90.)); }
  o=vec4(sai(c),1.);}`;
  const AV = `uniform mat4 vp; uniform float agua; uniform vec3 meio; out vec3 P; void main(){ vec2 q=vec2(gl_VertexID&1,gl_VertexID>>1)*2.-1.; P=vec3(meio.x+q.x*170.,agua,meio.z+q.y*170.); gl_Position=vp*vec4(P,1.);}`;
  const AGUA = LUZ + `in vec3 P; out vec4 o; uniform vec3 cFundo,cClaro; uniform vec2 tela; uniform sampler2D reflexo;
// inclinação da superfície: quatro ondas largas em direções diferentes
vec2 ondas(vec2 p,float t){ vec2 g=vec2(0.);
  g+=vec2(.9,.44)*cos(dot(p,vec2(.9,.44))*.9+t*.7)*.045; g+=vec2(-.5,.86)*cos(dot(p,vec2(-.5,.86))*1.7-t*.9+g.x*18.)*.045;
  g+=vec2(.2,-.98)*cos(dot(p,vec2(.2,-.98))*3.1+t*1.2+g.y*22.)*.035; g+=vec2(-.95,-.3)*cos(dot(p,vec2(-.95,-.3))*5.3-t*1.6+g.x*26.)*.022;
  return g; }
void main(){ vec3 v=normalize(olho-P); float dist=length(P-olho); vec2 p=P.xz, g=ondas(p,tempo)*smoothstep(90.,15.,dist);
  vec3 n=normalize(vec3(-g.x,1.,-g.y)); float fr=pow(1.-max(dot(n,v),0.),2.6), s=sombra(P,vec3(0,1,0));
  float largo=sin(p.x*.16+sin(p.y*.21+tempo*.05)*1.6)*sin(p.y*.13-tempo*.04);
  vec3 c=mix(cFundo,cClaro,clamp(.27+.09*largo+(g.x*.9+g.y*.6),0.,1.)); c*=mix(.72,1.,s);
  c=mix(c,mix(cHor,cTopo,.25),fr*.8);
  vec3 h=normalize(normalize(vec3(.3,.2,-.9))+v); float br=max(dot(n,h),0.); c+=cSol*(pow(br,90.)*.55+pow(br,900.)*2.2);
  // lampejos curtos, no lugar de linhas
  vec3 hs=normalize(sol+v); c+=cSol*s*pow(max(dot(normalize(vec3(-g.x*2.6,1.,-g.y*2.6)),hs),0.),260.)*.7;
  float nev=smoothstep(40.,150.,dist); c=mix(c,cHor,nev); vec3 r=sai(c);
#ifndef LEVE
  // quatro leituras espalhadas: some o serrilhado da tela menor e o reflexo fica macio como água
  vec2 uv=gl_FragCoord.xy/tela+g*min(.9,9./dist)*.13, e=.75/vec2(textureSize(reflexo,0));
  vec4 q=.25*(texture(reflexo,uv+e*vec2(.4,1.))+texture(reflexo,uv+e*vec2(-1.,.4))+texture(reflexo,uv+e*vec2(-.4,-1.))+texture(reflexo,uv+e*vec2(1.,-.4))); r=mix(r,q.rgb+r*(1.-q.a),clamp(.36+fr*.9,0.,.85)*(1.-nev));
#endif
  o=vec4(r,1.);}`;
  const SV = `layout(location=0) in vec3 p; layout(location=4) in vec4 m0; layout(location=5) in vec4 m1; layout(location=6) in vec4 m2; uniform mat4 vp; void main(){vec4 q=vec4(p,1.); gl_Position=vp*vec4(dot(m0,q),dot(m1,q),dot(m2,q),1.);}`;
  const NADA = `void main(){}`;
  // brilho: separa só o que é mais claro que qualquer superfície iluminada, reduz aos poucos e volta somando
  const FILTRA = `in vec2 u; out vec4 o; uniform sampler2D img; uniform vec2 passo;
vec3 le(vec2 p){vec3 c=texture(img,p).rgb;c=c*c*6.;float m=max(max(c.r,c.g),c.b);return c*smoothstep(1.75,2.5,m)/(1.+m*.35);}
void main(){vec2 p=u*.5+.5;vec3 c=le(p+passo*vec2(-1,-1))+le(p+passo*vec2(1,-1))+le(p+passo*vec2(-1,1))+le(p+passo*vec2(1,1));o=vec4(sqrt(c*(.25/6.)),1.);}`;
  const DESCE = `in vec2 u; out vec4 o; uniform sampler2D img; uniform vec2 passo; vec3 le(vec2 p){vec3 c=texture(img,p).rgb;return c*c;}
void main(){vec2 p=u*.5+.5;vec3 c=le(p)*4.+le(p+passo*vec2(-1,-1))+le(p+passo*vec2(1,-1))+le(p+passo*vec2(-1,1))+le(p+passo*vec2(1,1));o=vec4(sqrt(c*.125),1.);}`;
  const SOBE = `in vec2 u; out vec4 o; uniform sampler2D img, base; uniform vec2 passo; vec3 le(vec2 p){vec3 c=texture(img,p).rgb;return c*c;}
void main(){vec2 p=u*.5+.5;vec3 c=(le(p+passo*vec2(-1,-1))+le(p+passo*vec2(1,-1))+le(p+passo*vec2(-1,1))+le(p+passo*vec2(1,1)))*2.+le(p+passo*vec2(2,0))+le(p+passo*vec2(-2,0))+le(p+passo*vec2(0,2))+le(p+passo*vec2(0,-2));
 vec3 b=texture(base,p).rgb; o=vec4(sqrt(c*(.62/12.)+b*b*.5),1.);}`;
  const FINAL = TOM + `in vec2 u; out vec4 o; uniform sampler2D img, base; uniform vec2 passo; uniform float liso;
float l(vec3 c){return dot(min(c,vec3(.5)),vec3(.3,.59,.11));}
vec3 borda(vec2 p){ // alisa serrilhado quando não há amostras extras
  vec3 m=texture(img,p).rgb; float a=l(texture(img,p+passo*vec2(-1,-1)).rgb),b=l(texture(img,p+passo*vec2(1,-1)).rgb),c=l(texture(img,p+passo*vec2(-1,1)).rgb),d=l(texture(img,p+passo*vec2(1,1)).rgb),e=l(m);
  float mi=min(e,min(min(a,b),min(c,d))), ma=max(e,max(max(a,b),max(c,d))); if(ma-mi<.02) return m;
  vec2 g=vec2(-((a+b)-(c+d)),(a+c)-(b+d)); g=clamp(g/(min(abs(g.x),abs(g.y))+max((a+b+c+d)*.03,.004)),-6.,6.)*passo;
  vec3 x=.5*(texture(img,p-g/6.).rgb+texture(img,p+g/6.).rgb), y=.5*x+.25*(texture(img,p-g*.5).rgb+texture(img,p+g*.5).rgb); float q=l(y); return q<mi||q>ma?x:y; }
void main(){vec2 p=u*.5+.5; vec3 c=liso>.5?borda(p):texture(img,p).rgb, b=texture(base,p).rgb; c=c*c*6.+b*b*6.*.6;
 c=pow(curva(c),vec3(1./2.2)); c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.99,78.23)))*43758.55)-.5)/255.; o=vec4(c,1.);}`;
  const RECEITAS = {
    cheia: { solido: [VERT, SOLIDO], holo: [VERT, HOLO], fundo: [VERT, NADA], brilho: [VERT, BRILHO], ceu: [FV, CEU], agua: [AV, AGUA], sombra: [SV, NADA], filtra: [FV, FILTRA], desce: [FV, DESCE], sobe: [FV, SOBE], final: [FV, FINAL] },
    leve: { solido: [VERT, SOLIDO], holo: [VERT, HOLO], fundo: [VERT, NADA], brilho: [VERT, BRILHO], ceu: [FV, CEU], agua: [AV, AGUA], sombra: [SV, NADA] }
  };

  // --- programas: manda compilar tudo de uma vez e só pergunta depois ---
  const familia = q => NIVEIS[q].leve ? 'leve' : 'cheia';
  function compila(f) {
    if (progs[f]) return; const g = progs[f] = { lista: [], feitos: 0, pronto: false }, topo = CAB + (f === 'leve' ? '#define LEVE\n' : '');
    for (const nome in RECEITAS[f]) {
      const p = gl.createProgram(), hs = RECEITAS[f][nome].map((s, i) => { const h = gl.createShader(i ? gl.FRAGMENT_SHADER : gl.VERTEX_SHADER); gl.shaderSource(h, topo + s); gl.compileShader(h); gl.attachShader(p, h); return h; });
      g.lista.push({ nome, p, hs });
    }
    for (const x of g.lista) gl.linkProgram(x.p);
  }
  const terminou = f => progs[f] && (progs[f].pronto || !paralelo || progs[f].lista.every(x => gl.getProgramParameter(x.p, paralelo.COMPLETION_STATUS_KHR)));
  /** Confere um programa por vez e faz um desenho de um ponto invisível: a placa prepara tudo antes da primeira vez de verdade. */
  function termina(f, aos_poucos) {
    const g = progs[f];
    while (!g.pronto) {
      const { nome, p, hs } = g.lista[g.feitos++];
      if (!gl.getProgramParameter(p, gl.LINK_STATUS) && !gl.isContextLost()) throw new Error(nome + ': ' + (hs.map(h => gl.getShaderInfoLog(h)).join('') || gl.getProgramInfoLog(p)));
      hs.forEach(h => gl.deleteShader(h));
      const u = [], n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS) || 0;
      for (let i = 0; i < n; i++) { const a = gl.getActiveUniform(p, i); u.push({ nome: a.name, onde: gl.getUniformLocation(p, a.name), tipo: a.type }); }
      g[nome] = { p, u }; g.pronto = g.feitos === g.lista.length;
      if (aos_poucos) { usa(g[nome]); gl.bindVertexArray(vazio); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, 1, 1); gl.colorMask(false, false, false, false); gl.drawArrays(gl.TRIANGLES, 0, 3); gl.colorMask(true, true, true, true); break; }
    }
    return g;
  }
  // valores que os shaders leem; o mesmo objeto é reaproveitado em todos os quadros
  const cena = new Float32Array(64), v = { vp: cena.subarray(0, 16), lvp: cena.subarray(16, 32), olho: cena.subarray(32, 35), sol: cena.subarray(36, 39), meio: cena.subarray(42, 45),
    raioF: new Float32Array(3), raioX: new Float32Array(3), raioY: new Float32Array(3), tela: new Float32Array(2), passo: new Float32Array(2), som: 0, reflexo: 1, img: 2, base: 3, espelho: 0, liso: 0, macia: 0 };
  function usa(g) {
    gl.useProgram(g.p);
    for (const u of g.u) { const x = v[u.nome];
      if (u.tipo === gl.FLOAT) gl.uniform1f(u.onde, x); else if (u.tipo === gl.FLOAT_VEC3) gl.uniform3fv(u.onde, x); else if (u.tipo === gl.FLOAT_MAT4) gl.uniformMatrix4fv(u.onde, false, x);
      else if (u.tipo === gl.FLOAT_VEC2) gl.uniform2fv(u.onde, x); else gl.uniform1i(u.onde, x); }
  }

  // --- malhas ---
  const mem = (T, q, n) => new T(W.memory.buffer, W.onde(q), n ?? W.quanto(q));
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
  function nivel() { // a malha da fase não usa peças: matriz neutra fixa
    gl.bindVertexArray(niv.vao);
    gl.vertexAttrib4f(4, 1, 0, 0, 0); gl.vertexAttrib4f(5, 0, 1, 0, 0); gl.vertexAttrib4f(6, 0, 0, 1, 0); gl.vertexAttrib4f(7, 1, 1, 1, 1); gl.vertexAttrib4f(8, 0, 0, 0, 0);
    gl.drawElements(gl.TRIANGLES, niv.n, gl.UNSIGNED_INT, 0);
    chamadas++; triangulos += niv.n / 3;
  }
  let lotes;
  /** Desenha os lotes cujas passadas estão ligadas na máscara (bit 0 = passada 0). */
  function pecas(mascara) {
    gl.bindVertexArray(lib.vao); gl.bindBuffer(gl.ARRAY_BUFFER, bInst);
    for (let i = 0; i < lotes.length; i += 4) {
      if (!(mascara >> lotes[i] & 1)) continue;
      const pc = lotes[i + 1], ini = lotes[i + 2], n = lotes[i + 3];
      for (let l = 0; l < 5; l++) gl.vertexAttribPointer(4 + l, 4, gl.FLOAT, false, 80, ini * 80 + l * 16);
      gl.drawElementsInstanced(gl.TRIANGLES, faixas[pc * 2 + 1], gl.UNSIGNED_INT, faixas[pc * 2] * 4, n);
      chamadas++; triangulos += faixas[pc * 2 + 1] / 3 * n;
    }
  }
  function cheia(g, modo = gl.TRIANGLES, n = 3) { gl.bindVertexArray(vazio); usa(g); gl.drawArrays(modo, 0, n); chamadas++; triangulos += n - 2; }

  // --- telas internas ---
  function textura(formato, a, b, filtro = gl.LINEAR) {
    const t = gl.createTexture(); gl.activeTexture(gl.TEXTURE7); gl.bindTexture(gl.TEXTURE_2D, t); gl.texStorage2D(gl.TEXTURE_2D, 1, formato, a, b);
    for (const k of [gl.TEXTURE_MIN_FILTER, gl.TEXTURE_MAG_FILTER]) gl.texParameteri(gl.TEXTURE_2D, k, filtro);
    for (const k of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T]) gl.texParameteri(gl.TEXTURE_2D, k, gl.CLAMP_TO_EDGE);
    return t;
  }
  function quadroDe(cor, fundo, tipo = gl.TEXTURE_2D) {
    const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f);
    if (tipo === gl.TEXTURE_2D) gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, tipo, cor, 0); else gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, tipo, cor);
    if (fundo) gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, fundo);
    return f;
  }
  function tinta(formato, a, b, am) { const r = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, r); if (am) gl.renderbufferStorageMultisample(gl.RENDERBUFFER, am, formato, a, b); else gl.renderbufferStorage(gl.RENDERBUFFER, formato, a, b); return r; }
  function fazAlvos(q) {
    const [a, b] = tam, z = { a, b, q, t: [], r: [], f: [], luz: [] }, guarda = (l, x) => (z[l].push(x), x), N = NIVEIS[q];
    const COR = gl.RGB10_A2, FUNDO = gl.DEPTH_COMPONENT24;
    z.cor = guarda('t', textura(COR, a, b));
    const am = N.amostras && Math.min(N.amostras, (gl.getInternalformatParameter(gl.RENDERBUFFER, COR, gl.SAMPLES) || [0])[0] || 0);
    const fundo = guarda('r', tinta(FUNDO, a, b, am));
    if (am > 1) { z.junta = guarda('f', quadroDe(z.cor)); z.cena = guarda('f', quadroDe(guarda('r', tinta(COR, a, b, am)), fundo, gl.RENDERBUFFER)); }
    else z.cena = guarda('f', quadroDe(z.cor, fundo));
    z.ea = Math.max(1, Math.round(a * N.espelho)); z.eb = Math.max(1, Math.round(b * N.espelho));
    z.ref = guarda('t', textura(COR, z.ea, z.eb)); z.refF = guarda('f', quadroDe(z.ref, guarda('r', tinta(FUNDO, z.ea, z.eb))));
    for (let k = 0, d = N.brilho; k < N.passos && Math.min(a, b) / d >= 8; k++, d *= 2) {
      const w = Math.max(1, Math.round(a / d)), h = Math.max(1, Math.round(b / d)), x = { w, h };
      for (const s of ['desce', 'sobe']) { x[s] = guarda('t', textura(COR, w, h)); x[s + 'F'] = guarda('f', quadroDe(x[s])); }
      z.luz.push(x);
    }
    return z;
  }
  function larga(z) { if (!z) return; z.t.forEach(x => gl.deleteTexture(x)); z.r.forEach(x => gl.deleteRenderbuffer(x)); z.f.forEach(x => gl.deleteFramebuffer(x)); }
  function fazSombra(n) {
    if (sombra) { gl.deleteTexture(sombra.t); gl.deleteFramebuffer(sombra.f); }
    const t = textura(gl.DEPTH_COMPONENT24, n, n), f = gl.createFramebuffer();
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL);
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.TEXTURE_2D, t, 0); gl.drawBuffers([gl.NONE]);
    sombra = { t, f, n };
  }
  function prepara() {
    paralelo = gl.getExtension('KHR_parallel_shader_compile'); progs = {}; alvos = sombra = null; quadros = tamInst = 0;
    compila(familia(ativa));
    lib = malha(0, 1); niv = malha(3, 4); faixas = mem(Uint32Array, 2, W.quanto(2) * 2).slice();
    bInst = gl.createBuffer(); vazio = gl.createVertexArray();
    gl.bindVertexArray(lib.vao); gl.bindBuffer(gl.ARRAY_BUFFER, bInst);
    for (let l = 4; l < 9; l++) { gl.enableVertexAttribArray(l); gl.vertexAttribPointer(l, 4, gl.FLOAT, false, 80, 0); gl.vertexAttribDivisor(l, 1); }
    gl.bindVertexArray(null);
  }

  // --- qualidade ---
  const adianta = f => terminou(f) && termina(f, true).pronto;
  /** A troca só acontece quando os shaders da nova qualidade já estão prontos; até lá, a atual continua na tela. */
  function troca() {
    if (!quadros) { ativa = proxima; compila(familia(ativa)); return; } // nada na tela ainda
    if (quadros > 120) adianta('leve'), adianta('cheia');
    if (proxima === ativa) return;
    compila(familia(proxima));
    if (adianta(familia(proxima))) ativa = proxima;
  }
  let ultimo = 0, ritmo = 0, ritmoAntes = 0; // milissegundos por quadro, para saber se aliviar adiantou

  // --- o quadro ---
  function luzes(P) { // separa, espalha e devolve a textura de brilho
    const L = alvos.luz; if (!L.length) return null;
    const pinta = (g, x, f, a, b) => { gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, x.w, x.h); v.passo[0] = a; v.passo[1] = b; cheia(g); };
    gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, alvos.cor);
    const k = NIVEIS[alvos.q].brilho / 4; pinta(P.filtra, L[0], L[0].desceF, k / alvos.a, k / alvos.b);
    for (let i = 1; i < L.length; i++) { gl.bindTexture(gl.TEXTURE_2D, L[i - 1].desce); pinta(P.desce, L[i], L[i].desceF, 1 / L[i - 1].w, 1 / L[i - 1].h); }
    let de = L[L.length - 1].desce;
    for (let i = L.length - 2; i >= 0; i--) {
      gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, L[i].desce); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, de);
      pinta(P.sobe, L[i], L[i].sobeF, .5 / L[i + 1].w, .5 / L[i + 1].h); de = L[i].sobe;
    }
    return de;
  }
  return {
    inicia(tela, w) {
      W = w; gl = tela.getContext('webgl2', { antialias: false, alpha: false, stencil: false, powerPreference: 'high-performance' });
      if (!gl) return false;
      // celular começa na média: a tela é pequena e tem muitos pontos
      if (pedida === 'auto' && matchMedia('(pointer:coarse)').matches) proxima = 'media';
      ativa = proxima; prepara();
      tela.addEventListener('webglcontextlost', e => e.preventDefault());
      tela.addEventListener('webglcontextrestored', prepara);
      return true;
    },
    trocaNivel() { sobe(niv, 3, 4); },
    mede(tela) {
      troca();
      const r = Math.min(devicePixelRatio || 1, NIVEIS[ativa].dpr) * escala, a = Math.max(1, Math.round(tela.clientWidth * r)), b = Math.max(1, Math.round(tela.clientHeight * r));
      if (tela.width !== a || tela.height !== b) { tela.width = a; tela.height = b; } tam[0] = a; tam[1] = b; return a / b;
    },
    /** 'auto', 'alta', 'media' ou 'leve'. Devolve a escolha em vigor. */
    qualidade(q) {
      if (q === 'auto' || NIVEIS[q]) {
        if (q !== pedida) { escala = 1; travada = false; ritmoAntes = 0; }
        pedida = q; if (q !== 'auto') proxima = q;
        else if (gl) proxima = matchMedia('(pointer:coarse)').matches ? 'media' : 'alta';
      }
      return pedida;
    },
    /** O jogo chama quando os quadros demoram. No automático desce a qualidade e depois a resolução; na escolha manual, só a resolução. */
    alivia() {
      if (travada || proxima !== ativa) return escala;
      const k = ORDEM.indexOf(ativa);
      if (pedida === 'auto' && k < 2) { if (!ritmoAntes) ritmoAntes = ritmo; proxima = ORDEM[k + 1]; }
      else if (pedida === 'auto' && ritmoAntes && ritmo > ritmoAntes * .85) { proxima = 'media'; travada = true; } // aliviar não mudou nada: o limite não é o desenho
      else { ritmoAntes = 0; escala = Math.max(.5, escala * .8); }
      return escala;
    },
    estado() { return { qualidade: ativa, chamadas: conta.chamadas, triangulos: conta.triangulos }; },
    desenha() {
      const agora = performance.now(), dt = Math.min(agora - ultimo, 200); ultimo = agora; ritmo = ritmo ? ritmo + (dt - ritmo) * .06 : dt;
      cena.set(mem(Float32Array, 7));
      if (gl.isContextLost()) return cena[41];
      const N = NIVEIS[ativa], P = termina(familia(ativa)), leve = !!N.leve, ceu = CEUS[cena[40] | 0] || CEUS[0];
      // com o jogo já rodando, deixa pronta a outra família de shaders
      if (++quadros === 90) compila(leve ? 'cheia' : 'leve');
      chamadas = triangulos = 0; lotes = mem(Uint32Array, 6);
      const ni = W.quanto(5) * 4; gl.bindBuffer(gl.ARRAY_BUFFER, bInst);
      if (ni > tamInst) tamInst = Math.ceil(ni / 16384) * 16384;
      gl.bufferData(gl.ARRAY_BUFFER, tamInst, gl.STREAM_DRAW); gl.bufferSubData(gl.ARRAY_BUFFER, 0, mem(Float32Array, 5));
      if (!sombra || sombra.n !== N.sombra) fazSombra(N.sombra);
      if (leve) { if (alvos) { larga(alvos); alvos = null; } }
      else if (!alvos || alvos.q !== ativa || alvos.a !== tam[0] || alvos.b !== tam[1]) { larga(alvos); alvos = fazAlvos(ativa); }

      v.tempo = cena[35]; v.agua = cena[39]; v.noite = cena[40] === 2 ? 1 : 0; v.macia = N.macia; v.espelho = 0; v.tela[0] = tam[0]; v.tela[1] = tam[1];
      v.cSol = ceu.sol; v.cAmb = ceu.amb; v.cHor = ceu.hor; v.cTopo = ceu.topo; v.cAzu = ceu.azu; v.cFundo = ceu.fundo; v.cClaro = ceu.claro; v.cFriso = ceu.friso; v.forca = ceu.forca; v.luz = ceu.luz;
      // direção de cada ponto da tela, tirada das linhas da matriz da câmera
      const m = v.vp, qx = 1 / (m[0] * m[0] + m[4] * m[4] + m[8] * m[8]), qy = 1 / (m[1] * m[1] + m[5] * m[5] + m[9] * m[9]);
      for (let k = 0; k < 3; k++) { v.raioF[k] = m[k * 4 + 3]; v.raioX[k] = m[k * 4] * qx; v.raioY[k] = m[k * 4 + 1] * qy; }

      gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.disable(gl.BLEND); gl.depthMask(true); gl.colorMask(true, true, true, true);
      // 1. sombras
      gl.bindFramebuffer(gl.FRAMEBUFFER, sombra.f); gl.viewport(0, 0, sombra.n, sombra.n); gl.clear(gl.DEPTH_BUFFER_BIT);
      gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(1.5, 2);
      const vp = v.vp; v.vp = v.lvp; usa(P.sombra); v.vp = vp; nivel(); pecas(0b00011);
      gl.disable(gl.POLYGON_OFFSET_FILL);
      gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, sombra.t);
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ONE, gl.ONE);
      // 2. reflexo: a cena de cabeça para baixo, em tela menor; a água lê daqui
      if (!leve) {
        gl.bindFramebuffer(gl.FRAMEBUFFER, alvos.refF); gl.viewport(0, 0, alvos.ea, alvos.eb); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
        v.espelho = 1; const mac = v.macia; v.macia = 0;
        usa(P.solido); nivel(); pecas(0b01001);
        gl.enable(gl.BLEND); usa(P.holo); pecas(0b00010); gl.disable(gl.BLEND);
        v.espelho = 0; v.macia = mac; gl.invalidateFramebuffer(gl.FRAMEBUFFER, FUNDO_SO);
        gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, alvos.ref);
      }
      // 3. cena: primeiro o que tapa, depois água e céu só onde sobrou
      gl.bindFramebuffer(gl.FRAMEBUFFER, leve ? null : alvos.cena); gl.viewport(0, 0, tam[0], tam[1]); gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      usa(P.solido); nivel(); pecas(0b11001);
      cheia(P.agua, gl.TRIANGLE_STRIP, 4); cheia(P.ceu);
      // ecos: uma passada só de profundidade evita ver um braço através do corpo
      // e um empurrãozinho para trás deixa a pessoa na frente quando ela e o eco ocupam o mesmo lugar
      gl.enable(gl.POLYGON_OFFSET_FILL); gl.polygonOffset(3, 600);
      gl.colorMask(false, false, false, false); usa(P.fundo); pecas(0b00010); gl.colorMask(true, true, true, true);
      gl.enable(gl.BLEND); usa(P.holo); pecas(0b00010); gl.disable(gl.POLYGON_OFFSET_FILL);
      gl.depthMask(false); usa(P.brilho); pecas(0b00100); gl.depthMask(true); gl.disable(gl.BLEND);
      // 4. brilho das luzes e tom final
      if (!leve) {
        if (alvos.junta) {
          gl.bindFramebuffer(gl.READ_FRAMEBUFFER, alvos.cena); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, alvos.junta);
          gl.blitFramebuffer(0, 0, tam[0], tam[1], 0, 0, tam[0], tam[1], gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.invalidateFramebuffer(gl.READ_FRAMEBUFFER, COR_E_FUNDO);
        } else gl.invalidateFramebuffer(gl.FRAMEBUFFER, FUNDO_SO);
        gl.disable(gl.DEPTH_TEST);
        const halo = luzes(P);
        gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, tam[0], tam[1]);
        gl.activeTexture(gl.TEXTURE3); gl.bindTexture(gl.TEXTURE_2D, halo); gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D, alvos.cor);
        v.passo[0] = 1 / tam[0]; v.passo[1] = 1 / tam[1]; v.liso = alvos.junta ? 0 : 1; cheia(P.final);
      }
      gl.bindVertexArray(null);
      conta.chamadas = chamadas; conta.triangulos = Math.round(triangulos);
      return cena[41];
    }
  };
})();
