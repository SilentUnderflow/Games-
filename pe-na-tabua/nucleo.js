// Motorzinho 3D: contas, malhas e desenho com WebGL 2. Sem bibliotecas.
window.N = (() => {
  const V={
    soma:(a,b)=>[a[0]+b[0],a[1]+b[1],a[2]+b[2]], sub:(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]], vez:(a,k)=>[a[0]*k,a[1]*k,a[2]*k],
    dot:(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2], cruz:(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],
    tam:a=>Math.hypot(a[0],a[1],a[2]), uni:a=>{const l=Math.hypot(a[0],a[1],a[2])||1;return [a[0]/l,a[1]/l,a[2]/l]}, mix:(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t]
  };
  // matrizes 4x4 em colunas
  const M={
    id:()=>[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1],
    mul(a,b){const o=new Array(16);for(let c=0;c<4;c++)for(let r=0;r<4;r++)o[c*4+r]=a[r]*b[c*4]+a[4+r]*b[c*4+1]+a[8+r]*b[c*4+2]+a[12+r]*b[c*4+3];return o},
    mov:(x,y,z)=>[1,0,0,0,0,1,0,0,0,0,1,0,x,y,z,1], esc:(x,y=x,z=x)=>[x,0,0,0,0,y,0,0,0,0,z,0,0,0,0,1],
    rx(a){const c=Math.cos(a),s=Math.sin(a);return [1,0,0,0,0,c,s,0,0,-s,c,0,0,0,0,1]},
    ry(a){const c=Math.cos(a),s=Math.sin(a);return [c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1]},
    rz(a){const c=Math.cos(a),s=Math.sin(a);return [c,s,0,0,-s,c,0,0,0,0,1,0,0,0,0,1]},
    base:(x,y,z,p)=>[x[0],x[1],x[2],0,y[0],y[1],y[2],0,z[0],z[1],z[2],0,p[0],p[1],p[2],1],
    pt:(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2]+m[12],m[1]*p[0]+m[5]*p[1]+m[9]*p[2]+m[13],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]+m[14]],
    dir:(m,p)=>[m[0]*p[0]+m[4]*p[1]+m[8]*p[2],m[1]*p[0]+m[5]*p[1]+m[9]*p[2],m[2]*p[0]+m[6]*p[1]+m[10]*p[2]],
    persp(fy,as,n,f){const t=1/Math.tan(fy/2);return [t/as,0,0,0,0,t,0,0,0,0,(f+n)/(n-f),-1,0,0,2*f*n/(n-f),0]},
    orto:(w,h,n,f)=>[1/w,0,0,0,0,1/h,0,0,0,0,-2/(f-n),0,0,0,-(f+n)/(f-n),1],
    olha(e,a,up=[0,1,0]){const z=V.uni(V.sub(e,a)),x=V.uni(V.cruz(up,z)),y=V.cruz(z,x);return [x[0],y[0],z[0],0,x[1],y[1],z[1],0,x[2],y[2],z[2],0,-V.dot(x,e),-V.dot(y,e),-V.dot(z,e),1]},
    cadeia:(...l)=>l.reduce(M.mul)
  };
  const sorteio=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
  const INK='#23183f', cc=new Map();
  // alfa da cor escolhe o material: 255 com luz, 128 piso da rua, 0 sem luz (contorno, brilho)
  const cor=(h,a=255)=>{const q=h+a;let v=cc.get(q);if(v===undefined){const n=parseInt(h.slice(1),16);v=((a<<24)|((n&255)<<16)|(n&0xff00)|(n>>16))>>>0;cc.set(q,v)}return v};
  const tom=(h,k)=>{const n=parseInt(h.slice(1),16);return '#'+[n>>16,n>>8&255,n&255].map(v=>Math.max(0,Math.min(255,Math.round(k<0?v*(1+k):v+(255-v)*k))).toString(16).padStart(2,'0')).join('')};
  const BR=[.004,.004];

  class Malha{
    constructor(ink=.05){this.v=[];this.i=[];this.n=0;this.ink=ink;this.m=M.id();this.p=[]}
    com(m,fn){this.p.push(this.m);this.m=M.mul(this.m,m);fn(this);this.m=this.p.pop();return this}
    face(p,n,col,uv,inv,mat=255){
      const a=p[0],b=p[1],c=p[2],q=V.cruz(V.sub(b,a),V.sub(c,a)),m=Array.isArray(n[0]),nn=m?n.reduce(V.soma):n;let vira=V.dot(q,nn)<0;if(inv)vira=!vira;
      const k=typeof col==='number'?col:cor(col,mat),i0=this.n;
      p.forEach((x,i)=>{const w=M.pt(this.m,x),d=M.dir(this.m,m?n[i]:n),t=uv?uv[i]:BR;this.v.push(w[0],w[1],w[2],d[0],d[1],d[2],k,t[0],t[1]);this.n++});
      for(let i=1;i<p.length-1;i++)vira?this.i.push(i0,i0+i+1,i0+i):this.i.push(i0,i0+i,i0+i+1);
    }
    // x,z no centro; y na base
    caixa(x,y,z,w,h,d,col,o={}){
      const faz=(e,k,inv,mat)=>{const X=w/2+e,Z=d/2+e,y0=-e,y1=h+e,P=[[-X,y0,-Z],[X,y0,-Z],[X,y1,-Z],[-X,y1,-Z],[-X,y0,Z],[X,y0,Z],[X,y1,Z],[-X,y1,Z]];
        [[[0,1,2,3],[0,0,-1]],[[4,5,6,7],[0,0,1]],[[0,3,7,4],[-1,0,0]],[[1,2,6,5],[1,0,0]],[[3,2,6,7],[0,1,0]],[[0,1,5,4],[0,-1,0]]].forEach(([f,n],i)=>{if(o.semBase&&i===5)return;this.face(f.map(j=>P[j]),n,i===4&&o.topo&&!inv?o.topo:k,null,inv,mat)})};
      const ink=o.ink??this.ink,r=o.r;let m=M.mov(x,y,z);if(r)m=M.cadeia(m,M.ry(r[1]||0),M.rx(r[0]||0),M.rz(r[2]||0));
      this.com(m,()=>{faz(0,col,false,o.luz?0:255);if(ink)faz(ink,INK,true,0)});return this;
    }
    // sólido de revolução em volta do eixo y: perfil [[raio,altura],...] de baixo para cima
    torno(x,y,z,perf,n,col,o={}){
      const ink=o.ink??this.ink,N=perf.map((p,i)=>{const a=perf[Math.max(0,i-1)],b=perf[Math.min(perf.length-1,i+1)],d=[b[1]-a[1],-(b[0]-a[0])],l=Math.hypot(...d)||1;return [d[0]/l,d[1]/l]});
      const faz=(e,k,inv,mat)=>{const pf=perf.map((p,i)=>[Math.max(0,p[0]+N[i][0]*e),p[1]+N[i][1]*e]);
        for(let i=0;i<pf.length-1;i++)for(let j=0;j<n;j++){const a=j/n*6.28319,b=(j+1)/n*6.28319,ca=Math.cos(a),sa=Math.sin(a),cb=Math.cos(b),sb=Math.sin(b),A=pf[i],B=pf[i+1];
          let ps=[[A[0]*ca,A[1],A[0]*sa],[A[0]*cb,A[1],A[0]*sb],[B[0]*cb,B[1],B[0]*sb],[B[0]*ca,B[1],B[0]*sa]],nn;
          if(o.duro){const h=(a+b)/2,dx=B[1]-A[1],dy=-(B[0]-A[0]);nn=Array(4).fill([Math.cos(h)*dx,dy,Math.sin(h)*dx])}
          else nn=[[N[i][0]*ca,N[i][1],N[i][0]*sa],[N[i][0]*cb,N[i][1],N[i][0]*sb],[N[i+1][0]*cb,N[i+1][1],N[i+1][0]*sb],[N[i+1][0]*ca,N[i+1][1],N[i+1][0]*sa]];
          if(A[0]<1e-5){ps=[ps[0],ps[2],ps[3]];nn=[nn[0],nn[2],nn[3]]}else if(B[0]<1e-5){ps=ps.slice(0,3);nn=nn.slice(0,3)}
          this.face(ps,nn,Array.isArray(col)&&!inv?col[(o.anel?i:j)%col.length]:(Array.isArray(k)?k[0]:k),null,inv,mat)}};
      let m=M.mov(x,y,z);const r=o.r;if(r)m=M.cadeia(m,M.ry(r[1]||0),M.rx(r[0]||0),M.rz(r[2]||0));if(o.s)m=M.mul(m,M.esc(...o.s));
      this.com(m,()=>{faz(0,col,false,o.luz?0:255);if(ink)faz(ink,INK,true,0)});return this;
    }
    bola(x,y,z,r,col,o={}){const k=o.k||6,a0=o.corte??0,p=[];for(let i=0;i<=k;i++){const a=-Math.PI/2+a0+(Math.PI-a0)*i/k;p.push([i===k||(i===0&&!a0)?0:Math.cos(a)*r,Math.sin(a)*r])}return this.torno(x,y,z,p,o.n||10,col,o)}
    cil(x,y,z,r,h,col,o={}){const r2=o.r2??r;return this.torno(x,y,z,[[0,0],[r,0],[r,.0001],[r2,h-.0001],[r2,h],[0,h]],o.n||10,col,{duro:1,...o})}
    tubo(a,b,r,col,o={}){const d=V.sub(b,a),l=V.tam(d),y=V.uni(d),z=V.uni(V.cruz(Math.abs(y[1])>.9?[1,0,0]:[0,1,0],y)),x=V.cruz(y,z);return this.com(M.base(x,y,z,a),()=>this.cil(0,0,0,r,l,col,{n:6,...o}))}
    // polígono convexo [[x,y],...] esticado em z, centrado
    prisma(x,y,z,pts,d,col,o={}){
      const ink=o.ink??this.ink,c=pts.reduce((s,p)=>[s[0]+p[0]/pts.length,s[1]+p[1]/pts.length],[0,0]);
      const faz=(e,inv,mat)=>{const P=pts.map(p=>{const dx=p[0]-c[0],dy=p[1]-c[1],l=Math.hypot(dx,dy)||1,k=1+e*1.35/l;return [c[0]+dx*k,c[1]+dy*k]}),D=d/2+e,k=inv?INK:col;
        this.face(P.map(p=>[p[0],p[1],D]),[0,0,1],inv?k:o.frente||k,o.uv&&!inv?P.map(o.uv):null,inv,mat);this.face(P.map(p=>[p[0],p[1],-D]),[0,0,-1],k,null,inv,mat);
        P.forEach((a,i)=>{const b=P[(i+1)%P.length],mx=(a[0]+b[0])/2-c[0],my=(a[1]+b[1])/2-c[1];let n=[b[1]-a[1],-(b[0]-a[0]),0];if(n[0]*mx+n[1]*my<0)n=[-n[0],-n[1],0];this.face([[a[0],a[1],-D],[b[0],b[1],-D],[b[0],b[1],D],[a[0],a[1],D]],V.uni(n),k,null,inv,mat)})};
      let m=M.mov(x,y,z);const r=o.r;if(r)m=M.cadeia(m,M.ry(r[1]||0),M.rx(r[0]||0),M.rz(r[2]||0));
      this.com(m,()=>{faz(0,false,255);if(ink)faz(ink,true,0)});return this;
    }
    // figura do atlas num retângulo: centro, eixo x, eixo y
    fig(c,ex,ey,reg,col='#ffffff',luz){const [u0,v0,u1,v1]=reg,n=V.uni(V.cruz(ex,ey)),p=(a,b)=>V.soma(c,V.soma(V.vez(ex,a),V.vez(ey,b)));this.face([p(-.5,-.5),p(.5,-.5),p(.5,.5),p(-.5,.5)],n,col,[[u0,v1],[u1,v1],[u1,v0],[u0,v0]],false,luz?0:255);return this}
    sobe(din){return new Buf(this,din)}
  }
  let gl,P={},luzes,texBr;
  class Buf{
    constructor(m,din){this.vao=gl.createVertexArray();this.vb=gl.createBuffer();this.ib=gl.createBuffer();gl.bindVertexArray(this.vao);gl.bindBuffer(gl.ARRAY_BUFFER,this.vb);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,this.ib);
      const S=36;[[0,3,gl.FLOAT,false,0],[1,3,gl.FLOAT,false,12],[2,4,gl.UNSIGNED_BYTE,true,24],[3,2,gl.FLOAT,false,28]].forEach(([l,n,t,k,o])=>{gl.enableVertexAttribArray(l);gl.vertexAttribPointer(l,n,t,k,S,o)});this.poe(m,din);gl.bindVertexArray(null)}
    poe(m,din){const a=new ArrayBuffer(m.v.length*4),f=new Float32Array(a),u=new Uint32Array(a);for(let i=0;i<m.v.length;i++)i%9===6?u[i]=m.v[i]:f[i]=m.v[i];gl.bindVertexArray(this.vao);gl.bindBuffer(gl.ARRAY_BUFFER,this.vb);gl.bufferData(gl.ARRAY_BUFFER,a,din?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER,this.ib);gl.bufferData(gl.ELEMENT_ARRAY_BUFFER,new Uint32Array(m.i),din?gl.DYNAMIC_DRAW:gl.STATIC_DRAW);this.q=m.i.length;gl.bindVertexArray(null)}
    solta(){gl.deleteVertexArray(this.vao);gl.deleteBuffer(this.vb);gl.deleteBuffer(this.ib)}
  }
  const VS=`#version 300 es
  layout(location=0) in vec3 p;layout(location=1) in vec3 n;layout(location=2) in vec4 c;layout(location=3) in vec2 u;
  uniform mat4 uVP,uM,uSM;out vec3 vN;out vec4 vC;out vec2 vU;out vec4 vS;out vec3 vW;
  void main(){vec4 w=uM*vec4(p,1.);vW=w.xyz;vN=mat3(uM)*n;vC=c;vU=u;vS=uSM*(w+vec4(normalize(vN+1e-5)*.06,0.));gl_Position=uVP*w;}`;
  const FS=`#version 300 es
  precision highp float;precision highp sampler2DShadow;
  in vec3 vN;in vec4 vC;in vec2 vU;in vec4 vS;in vec3 vW;out vec4 o;
  uniform sampler2D uT;uniform sampler2DShadow uSh;uniform vec3 uL,uSol,uAmb,uNev,uCam,uTinta;uniform vec2 uFog;uniform int uPiso;uniform float uSombra;
  float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
  float ru(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
  void main(){
    vec3 k=vC.rgb;float dist=length(vW-uCam);
    if(vC.a>.4&&vC.a<.6){float lod=clamp(1.-dist/55.,0.,1.);
      if(uPiso==1){vec2 q=vU*vec2(3.2,3.2);q.x+=.5*mod(floor(q.y),2.);vec2 f=fract(q),i=floor(q);float e=min(min(f.x,1.-f.x),min(f.y,1.-f.y));k*=mix(1.,.86+.26*h(i),lod);k*=mix(.93,mix(.62,1.,smoothstep(.04,.14,e)),lod);}
      else if(uPiso==2){vec2 q=vU/vec2(2.75,4.);vec2 f=fract(q)*vec2(2.75,4.),i=floor(q);float e=min(min(f.x,2.75-f.x),min(f.y,4.-f.y));k*=.95+.1*h(i);k*=mix(.75,1.,smoothstep(.02,.07,e));k*=.95+.1*ru(vU*2.);}
      else{k*=.92+.16*ru(vU*.5);k*=1.+(ru(vU*vec2(26.,17.))-.5)*.26*lod*lod;}
    }else{vec4 t=texture(uT,vU);if(t.a<.5)discard;k*=t.rgb;}
    if(vC.a>.2){vec3 N=normalize(vN);k*=uTinta;float d=smoothstep(.0,.18,dot(N,uL));
      vec3 s=vS.xyz/vS.w*.5+.5;if(uSombra>0.&&s.x>0.&&s.x<1.&&s.y>0.&&s.y<1.&&s.z<1.){float a=0.;vec2 px=vec2(1./2048.);a+=texture(uSh,vec3(s.xy+px*vec2(-.7,-.3),s.z-.0012));a+=texture(uSh,vec3(s.xy+px*vec2(.7,-.6),s.z-.0012));a+=texture(uSh,vec3(s.xy+px*vec2(0.,.8),s.z-.0012));float bo=smoothstep(.0,.08,min(min(s.x,1.-s.x),min(s.y,1.-s.y)));d*=mix(1.,a/3.,bo);}
      k*=mix(uAmb,uSol,d)*(1.+.06*N.y);}
    k=mix(k,uNev,smoothstep(uFog.x,uFog.y,dist));o=vec4(k,1.);}`;
  const VZ=`#version 300 es
  layout(location=0) in vec3 p;layout(location=2) in vec4 c;uniform mat4 uSM,uM;void main(){gl_Position=c.a<.1?vec4(2.,2.,2.,1.):uSM*uM*vec4(p,1.);}`;
  const FZ=`#version 300 es
  precision mediump float;void main(){}`;
  const VC=`#version 300 es
  out vec2 q;void main(){vec2 p=vec2((gl_VertexID<<1)&2,gl_VertexID&2);q=p;gl_Position=vec4(p*2.-1.,.9999,1.);}`;
  const FC=`#version 300 es
  precision highp float;in vec2 q;out vec4 o;uniform vec3 uA,uB,uSolC;uniform vec4 uCam;uniform vec3 uSolP;void main(){float y=(q.y*2.-1.)*uCam.x+uCam.y;vec3 k=mix(uB,uA,smoothstep(-.05,.75,y));vec2 d=vec2((q.x-uSolP.x)*uCam.z,q.y-uSolP.y);float r=length(d);if(uSolP.z>0.){k=mix(k,uSolC,smoothstep(uSolP.z+.004,uSolP.z,r));k+=uSolC*.22*exp(-r*5.);}o=vec4(k,1.);}`;
  function prog(v,f){const p=gl.createProgram();for(const [t,s] of [[gl.VERTEX_SHADER,v],[gl.FRAGMENT_SHADER,f]]){const x=gl.createShader(t);gl.shaderSource(x,s);gl.compileShader(x);if(!gl.getShaderParameter(x,gl.COMPILE_STATUS)&&!gl.isContextLost())throw Error(gl.getShaderInfoLog(x));gl.attachShader(p,x)}gl.linkProgram(p);const u={};for(let i=0,n=gl.getProgramParameter(p,gl.ACTIVE_UNIFORMS);i<n;i++){const a=gl.getActiveUniform(p,i).name;u[a]=gl.getUniformLocation(p,a)}return {p,u}}
  function textura(cv,rep){const t=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,t);gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL,false);gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,gl.RGBA,gl.UNSIGNED_BYTE,cv);gl.generateMipmap(gl.TEXTURE_2D);gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR);const x=gl.getExtension('EXT_texture_filter_anisotropic');if(x)gl.texParameteri(gl.TEXTURE_2D,x.TEXTURE_MAX_ANISOTROPY_EXT,4);if(!rep)for(const w of [gl.TEXTURE_WRAP_S,gl.TEXTURE_WRAP_T])gl.texParameteri(gl.TEXTURE_2D,w,gl.CLAMP_TO_EDGE);return t}
  let fbo,zt;const TS=2048;
  function liga(cv){
    gl=cv.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});if(!gl)return false;
    P.cor=prog(VS,FS);P.z=prog(VZ,FZ);P.ceu=prog(VC,FC);
    zt=gl.createTexture();gl.bindTexture(gl.TEXTURE_2D,zt);gl.texImage2D(gl.TEXTURE_2D,0,gl.DEPTH_COMPONENT24,TS,TS,0,gl.DEPTH_COMPONENT,gl.UNSIGNED_INT,null);
    for(const [a,b] of [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,gl.CLAMP_TO_EDGE],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE],[gl.TEXTURE_COMPARE_MODE,gl.COMPARE_REF_TO_TEXTURE],[gl.TEXTURE_COMPARE_FUNC,gl.LEQUAL]])gl.texParameteri(gl.TEXTURE_2D,a,b);
    fbo=gl.createFramebuffer();gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.framebufferTexture2D(gl.FRAMEBUFFER,gl.DEPTH_ATTACHMENT,gl.TEXTURE_2D,zt,0);gl.drawBuffers([gl.NONE]);gl.readBuffer(gl.NONE);gl.bindFramebuffer(gl.FRAMEBUFFER,null);
    const c=document.createElement('canvas');c.width=c.height=4;const x=c.getContext('2d');x.fillStyle='#fff';x.fillRect(0,0,4,4);texBr=textura(c);
    gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);return true}
  const rgb=h=>{const n=parseInt(h.slice(1),16);return [(n>>16)/255,(n>>8&255)/255,(n&255)/255]};
  // cena: {vista:[x,y,w,h], cam:{e,a,fov,up}, luz:{dir,sol,amb,nev,fog,ceu,hor,...}, piso, foco, raio, itens:[{b,m,t,tex,semSombra,fundo}]}
  function pinta(C,comSombra=true){
    const [X,Y,W,H]=C.vista,L=C.luz,ld=V.uni(L.dir),as=W/H,proj=M.persp(C.cam.fov,as,.12,900),vis=M.olha(C.cam.e,C.cam.a,C.cam.up),VP=M.mul(proj,vis);
    const R=C.raio||34,SM=M.mul(M.orto(R,R,1,R*5),M.olha(V.soma(C.foco,V.vez(ld,R*2.4)),C.foco,[0,0,1]));
    if(comSombra){gl.bindFramebuffer(gl.FRAMEBUFFER,fbo);gl.viewport(0,0,TS,TS);gl.clear(gl.DEPTH_BUFFER_BIT);gl.useProgram(P.z.p);gl.uniformMatrix4fv(P.z.u.uSM,false,SM);gl.disable(gl.CULL_FACE);gl.enable(gl.POLYGON_OFFSET_FILL);gl.polygonOffset(1.5,3);
      for(const i of C.itens)if(!i.semSombra&&!i.fundo){gl.uniformMatrix4fv(P.z.u.uM,false,i.m);gl.bindVertexArray(i.b.vao);gl.drawElements(gl.TRIANGLES,i.b.q,gl.UNSIGNED_INT,0)}
      gl.disable(gl.POLYGON_OFFSET_FILL);gl.enable(gl.CULL_FACE);gl.bindFramebuffer(gl.FRAMEBUFFER,null)}
    gl.viewport(X,Y,W,H);gl.enable(gl.SCISSOR_TEST);gl.scissor(X,Y,W,H);gl.clear(gl.DEPTH_BUFFER_BIT);
    const f=V.uni(V.sub(C.cam.a,C.cam.e)),cu=P.ceu.u;gl.useProgram(P.ceu.p);gl.disable(gl.DEPTH_TEST);gl.uniform3fv(cu.uA,rgb(L.ceu));gl.uniform3fv(cu.uB,rgb(L.nev));gl.uniform3fv(cu.uSolC,rgb(L.disco||'#fff6c8'));gl.uniform4f(cu.uCam,Math.tan(C.cam.fov/2),f[1]/Math.hypot(f[0],f[2]),as,0);
    let sp=[0,0,0];if(L.astro){const d=V.uni(L.astro),q=M.dir(vis,d);if(q[2]<-.05)sp=[(q[0]*proj[0]/-q[2])*.5+.5,(q[1]*proj[5]/-q[2])*.5+.5,L.raio||.05]}gl.uniform3fv(cu.uSolP,sp);
    gl.bindVertexArray(null);gl.drawArrays(gl.TRIANGLES,0,3);gl.enable(gl.DEPTH_TEST);
    const u=P.cor.u;gl.useProgram(P.cor.p);gl.uniformMatrix4fv(u.uVP,false,VP);gl.uniformMatrix4fv(u.uSM,false,SM);gl.uniform3fv(u.uL,ld);gl.uniform3fv(u.uSol,L.sol);gl.uniform3fv(u.uAmb,L.amb);gl.uniform3fv(u.uNev,rgb(L.nev));gl.uniform3fv(u.uCam,C.cam.e);gl.uniform1i(u.uPiso,C.piso||0);gl.uniform1f(u.uSombra,comSombra?1:0);gl.uniform1i(u.uT,0);gl.uniform1i(u.uSh,1);
    gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,zt);gl.activeTexture(gl.TEXTURE0);let tx=null,fg=null;
    for(const i of C.itens){const t=i.tex||C.atlas||texBr;if(t!==tx){gl.bindTexture(gl.TEXTURE_2D,t);tx=t}const F=i.fundo?1:0;if(F!==fg){gl.uniform2f(u.uFog,F?1e6:L.fog[0],F?2e6:L.fog[1]);fg=F}
      gl.uniform3fv(u.uTinta,i.t||[1,1,1]);gl.uniformMatrix4fv(u.uM,false,i.m);gl.bindVertexArray(i.b.vao);gl.drawElements(gl.TRIANGLES,i.b.q,gl.UNSIGNED_INT,0);if(i.fundo==='fim'){gl.clear(gl.DEPTH_BUFFER_BIT)}}
    gl.bindVertexArray(null);gl.disable(gl.SCISSOR_TEST);gl.activeTexture(gl.TEXTURE1);gl.bindTexture(gl.TEXTURE_2D,null);gl.activeTexture(gl.TEXTURE0);return VP}
  return {V,M,Malha,Buf,liga,pinta,textura,apagaTex:t=>gl.deleteTexture(t),cor,tom,rgb,sorteio,INK,BR,get gl(){return gl}};
})();
