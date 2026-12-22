// Mat bien 3D o cuoi trang: logo troi giua nuoc. Ve bang WebGL2, khong thu vien ngoai.
const FS=`#version 300 es
precision highp float;
uniform vec2 R;uniform float T,F,SH,PX;uniform vec4 L;uniform vec4 D[6];uniform sampler2D K;out vec4 O;
const float DEP=.62;const vec3 C=vec3(0.,1.62,6.5);
float wav(vec2 p,int n){float f=.95,a=1.,s=0.,A=0.,v=1.15,k=0.;
  for(int i=0;i<n;i++){vec2 d=vec2(sin(k),cos(k));float x=dot(d,p)*f+T*v+k*3.1,w=exp(sin(x)-1.);p-=d*w*cos(x)*a*.3;s+=w*a;A+=a;a*=.8;f*=1.19;v*=1.06;k+=2.399;}
  return s/A;}
float rip(vec2 p){float d=length(vec2(max(abs(p.x-L.x)-.95,0.),p.y)),h=.022*sin(d*10.-T*4.2)*exp(-d*1.25)*(1.+L.w);
  for(int i=0;i<6;i++){if(D[i].w<=0.)continue;float e=length(p-D[i].xy)-D[i].z*1.25;h+=D[i].w*cos(e*10.)*exp(-e*e*7.-D[i].z*1.3);}return h;}
float hei(vec2 p,int n){return (wav(p,n)-.42)*DEP+rip(p);}
vec3 sky(vec3 d){float y=max(d.y,0.);vec3 c=mix(vec3(.0075,.040,.105),vec3(.0008,.0042,.012),pow(min(y*2.4,1.),.5));
  c+=vec3(.008,.052,.135)*exp(-y*12.)*exp(-d.x*d.x*5.);
  c+=vec3(.012,.055,.15)*pow(max(dot(d,normalize(vec3(0.,.12,-1.))),0.),30.)*.6;return c;}
vec4 raw(vec2 q,float lod){float s=sin(L.z),c=cos(L.z);q-=vec2(L.x,L.y);q=mat2(c,s,-s,c)*q;vec2 u=q/4.0+.5;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)return vec4(0.);return textureLod(K,vec2(u.x,1.-u.y),lod);}
vec4 pic(vec2 q,float l){vec4 c=raw(q,l);return vec4(c.rgb*c.rgb*1.15,c.a);}
vec3 glo(vec2 q){return (raw(q,5.).rgb*.10+raw(q,6.4).rgb*.16)*vec3(.35,.75,1.25);}
float h1(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
void main(){
  vec2 p=(2.*gl_FragCoord.xy-R)/R.y;p.y-=SH;vec3 rd=normalize(vec3(p,-F)),col;
  float tl=-C.z/rd.z,tw=1e5;vec2 q=(C+rd*tl).xy;
  bool wat=false;vec3 P;
  if(rd.y<-.004){float t=(DEP*.6-C.y)/rd.y,e=(-DEP*.55-C.y)/rd.y;for(int i=0;i<20;i++){P=C+rd*t;float g=P.y-hei(P.xz,8);if(g<.0015*t||t>e)break;t+=g*.72/(-rd.y+.22);}tw=min(t,e);wat=true;}
  if(wat){P=C+rd*tw;
    int n=tw<9.?18:11;vec2 e=vec2(.006+.0022*tw,0.);float a=hei(P.xz,n);
    vec3 N=normalize(vec3(a-hei(P.xz+e.xy,n),e.x,a-hei(P.xz+e.yx,n)));
    N=normalize(mix(N,vec3(0.,1.,0.),min(.86,sqrt(tw*.012))));
    float fr=.025+.975*pow(1.-max(dot(N,-rd),0.),5.);
    vec3 rl=reflect(rd,N);rl.y=abs(rl.y);
    vec3 re=sky(rl);
    // anh trang lap lanh
    vec3 S=normalize(vec3(.05,.20,-1.));float sp=max(dot(rl,S),0.);re+=vec3(.55,.82,1.)*(pow(sp,700.)*1.5+pow(sp,90.)*.045);
    if(P.z>0.&&rl.z<-.01){float k=-P.z/rl.z;vec2 r=(P+rl*k).xy;vec3 g=vec3(0.);for(int i=-1;i<=1;i++)g+=pic(r+vec2(0.,float(i)*.07),2.6).rgb;re+=g*1.5+glo(r)*2.6;}
    // than nuoc: mau sau, dinh song sang hon
    float cr=smoothstep(-.12,.26,a);vec3 bo=mix(vec3(.0006,.0052,.017),vec3(.0022,.030,.070),cr*.8);
    vec2 dl=vec2(max(abs(P.x-L.x)-.7,0.),P.z);bo+=vec3(.003,.060,.135)*exp(-dot(dl,dl)*.42)*(.45+cr);
    if(P.z>0.){vec3 rf=refract(rd,N,.752);float k=-P.z/min(rf.z,-.02);vec2 r=(P+rf*k).xy;vec3 ab=exp(-k*vec3(1.25,.42,.27));bo+=(pic(r,1.5).rgb*2.2+glo(r)*1.6)*ab;}
    col=mix(bo,re,fr);col+=re*.035;
    // bot nuoc om chan logo
    float f=length(vec2(max(abs(P.x-L.x)-.9,0.),P.z));float fo=smoothstep(.62,.98,wav(P.xz*3.4+7.,12)*1.9)*exp(-f*2.6);col+=vec3(.20,.42,.58)*fo*.16;
    // xa mo vao chan troi
    col=mix(col,sky(vec3(rd.x,.015,rd.z)),1.-exp(-max(tw-7.,0.)*.03));
  }else{col=sky(rd);float st=h1(floor(gl_FragCoord.xy/2.));if(st>.9988&&rd.y>.09)col+=vec3(.14,.22,.32)*(st-.9988)/.0012*(.6+.4*sin(T*1.7+st*9e4));}
  if(tl<tw){vec4 g=pic(q,PX);col=col*(1.-g.a*.45)+g.rgb*1.5+glo(q);}
  else if(!wat)col+=glo(q);
  col=1.-exp(-col*1.28);col=pow(col,vec3(.4545));
  float y=gl_FragCoord.y/R.y;col=mix(col,vec3(.012,.05,.10),smoothstep(.86,1.,y));col*=mix(.62,1.,smoothstep(0.,.42,y));
  O=vec4(col+(h1(gl_FragCoord.xy+T)-.5)/200.,1.);}`;
let B;
function make(calm){
  const cv=document.createElement('canvas');cv.className='sea';cv.setAttribute('aria-hidden','true');
  const g=cv.getContext('webgl2',{alpha:false,antialias:false,powerPreference:'high-performance'});if(!g)return null;
  const sh=(k,s)=>{const x=g.createShader(k);g.shaderSource(x,s);g.compileShader(x);if(!g.getShaderParameter(x,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(x));return x};
  const pr=g.createProgram();g.attachShader(pr,sh(g.VERTEX_SHADER,'#version 300 es\nvoid main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);gl_Position=vec4(p,0.,1.);}'));g.attachShader(pr,sh(g.FRAGMENT_SHADER,FS));g.linkProgram(pr);if(!g.getProgramParameter(pr,g.LINK_STATUS))throw Error(g.getProgramInfoLog(pr));g.useProgram(pr);
  const U={};for(const n of['R','T','F','SH','PX','L','D'])U[n]=g.getUniformLocation(pr,n);
  const drops=[];let q=1,seen=false,run=false,t0=0,T=40,born=-1,ok=false,Y=0,Z=0,kick=0,F=2.9,SHF=.36,lx=null,lz=0;
  const im=new Image();im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=1280;const x=c.getContext('2d');x.drawImage(im,(1280-970)/2,(1280-1020)/2,970,1020);const t=g.createTexture();g.bindTexture(g.TEXTURE_2D,t);g.pixelStorei(g.UNPACK_PREMULTIPLY_ALPHA_WEBGL,true);g.texImage2D(g.TEXTURE_2D,0,g.RGBA,g.RGBA,g.UNSIGNED_BYTE,c);g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR);for(const w of[g.TEXTURE_WRAP_S,g.TEXTURE_WRAP_T])g.texParameteri(g.TEXTURE_2D,w,g.CLAMP_TO_EDGE);ok=true;tune();if(calm)one();else go()};im.src='bk-lon.webp';
  // ban sao cua ham song de logo nhap nho dung theo mat nuoc
  const wav=(x,z,t)=>{let f=.95,a=1,s=0,A=0,v=1.15,k=0;for(let i=0;i<7;i++){const dx=Math.sin(k),dz=Math.cos(k),h=(dx*x+dz*z)*f+t*v+k*3.1,w=Math.exp(Math.sin(h)-1),m=w*Math.cos(h)*a*.3;x-=dx*m;z-=dz*m;s+=w*a;A+=a;a*=.8;f*=1.19;v*=1.06;k+=2.399}return (s/A-.42)*.62};
  const fit=()=>{const w=cv.clientWidth,h=cv.clientHeight;if(!w||!h)return;const d=Math.min(devicePixelRatio||1,1.5)*q;cv.width=Math.round(w*d);cv.height=Math.round(h*d);const as=w/h;F=Math.min(2.95,as*2*.86/.468);SHF=as<.9?.40:.33};
  const draw=dt=>{T+=dt;const a=wav(-.8,0,T),b=wav(.8,0,T);const e=calm?1:1-Math.exp(-dt*2.6);Y+=((a+b)/2-Y)*e;Z+=((b-a)/1.6*.7-Z)*e;const age=calm?99:T-born,up=Math.exp(-age*.95)*Math.cos(age*1.5)*-2.1;kick*=Math.exp(-dt*1.6);
    for(let i=drops.length;i--;){drops[i][2]+=dt;if(drops[i][2]>4)drops.splice(i,1)}
    const y=.88+Y*1.25+Math.sin(T*.8)*.17+up,D=new Float32Array(24);drops.forEach((r,i)=>D.set(r,i*4));
    g.viewport(0,0,cv.width,cv.height);g.uniform2f(U.R,cv.width,cv.height);g.uniform1f(U.T,T);g.uniform1f(U.F,F);g.uniform1f(U.SH,SHF);g.uniform1f(U.PX,Math.max(0,Math.log2(1280/(4*F/6.5*cv.height/2))-.25));g.uniform4f(U.L,Math.sin(T*.23)*.07,y,Z+Math.sin(T*.55)*.035,Math.min(3,Math.abs(up)*3+kick));g.uniform4fv(U.D,D);g.drawArrays(g.TRIANGLES,0,3)};
  const tune=()=>{const b=new Uint8Array(4),f=()=>{draw(0);g.readPixels(0,0,1,1,g.RGBA,g.UNSIGNED_BYTE,b)};fit();f();let ms=99;for(let i=0;i<4;i++){const a=performance.now();f();ms=Math.min(ms,performance.now()-a)}q=Math.max(.45,Math.min(1,Math.sqrt(5.5/ms)));fit();cv.dataset.ms=ms.toFixed(1)};
  const one=()=>{if(!ok)return;fit();draw(0)};
  const step=n=>{if(!cv.isConnected||!seen||document.hidden){run=false;return}const dt=Math.min(.05,(n-t0)/1000);t0=n;if(born<0)born=T;draw(dt);
    requestAnimationFrame(step)};
  const go=()=>{if(run||!seen||!ok||calm)return;run=true;t0=performance.now();requestAnimationFrame(step)};
  new ResizeObserver(()=>{fit();if(calm)one()}).observe(cv);new IntersectionObserver(e=>{seen=e[e.length-1].isIntersecting;if(!seen&&born>0&&!cv.isConnected)born=-1;go()},{rootMargin:'-6% 0px'}).observe(cv);document.addEventListener('visibilitychange',go);
  const hit=e=>{const r=cv.getBoundingClientRect(),px=(2*(e.clientX-r.left)-r.width)/r.height,py=1-2*(e.clientY-r.top)/r.height-SHF;if(py>-.05)return null;const k=1.62*F/-py/F;return [px*k,6.5-F*k]};
  const drop=(p,w)=>{if(drops.length>5)drops.shift();drops.push([p[0],p[1],0,w])};
  return {cv,wire(el){born=-1;if(calm)return;
    el.addEventListener('pointermove',e=>{const p=hit(e);if(!p)return;if(lx===null||Math.hypot(p[0]-lx,p[1]-lz)>.55){lx=p[0];lz=p[1];drop(p,.045)}},{passive:true});
    el.addEventListener('pointerdown',e=>{const p=hit(e);if(p){drop(p,.13);kick=1.5}})}};
}
export function sea(slot,calm){
  try{if(B===undefined)B=make(calm)}catch(e){console.warn('sea',e);B=null}
  if(!B){const i=new Image();i.src='bk-lon.webp';i.alt='';i.className='sea-img';slot.replaceWith(i);return}
  slot.replaceWith(B.cv);B.wire(B.cv.parentElement);
}
