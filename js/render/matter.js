/* Surfaces: photographed ground and cloth (js/data/textures.js) plus a few painted by the graphics chip, and the shader code that lays them on things */
(function () {
  'use strict';
  const S = window.SAM, G = S.GLSL, P = S.GL.prototype, NG = 512, NO = 256, LG = 12, LO = 17;
  /* average colour each ground layer is pulled towards, so the kinds of country stay easy to tell apart */
  const TONE = [[0.325, 0.365, 0.185], [0.555, 0.49, 0.315], [0.47, 0.35, 0.23], [0.30, 0.245, 0.135], [0.50, 0.45, 0.37], [0.79, 0.66, 0.44], [0.31, 0.26, 0.17], [0.88, 0.91, 0.95], [0.60, 0.48, 0.33], [0.61, 0.54, 0.41], [0.36, 0.255, 0.165], [0.70, 0.57, 0.31]];

  /* how much of its own patchy colour each photo keeps */
  const KEEP = [0.48, 0.42, 0.6, 0.7, 0.6, 0.6, 0.7, 1, 0.6, 0.6, 0.7, 0.7];

  /* painted object surfaces: height only, relief is worked out from it. 4 skin 5 coat 6 hide 7 wood 8 steel 12 stone blocks 13 tiles 15 hair */
  const PAINT = `in vec2 vU;out vec4 o;uniform int uL;
float h1(vec2 p,float s){vec3 q=fract(vec3(p.xyx)*.1031+s*.0713);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
float vn(vec2 u,vec2 n,float s){u*=n;vec2 i=floor(u),f=fract(u);f=f*f*(3.-2.*f);return mix(mix(h1(mod(i,n),s),h1(mod(i+vec2(1,0),n),s),f.x),mix(h1(mod(i+vec2(0,1),n),s),h1(mod(i+vec2(1,1),n),s),f.x),f.y);}
float fb(vec2 u,vec2 n,float s){float a=.5,r=0.;for(int k=0;k<5;k++){r+=a*vn(u,n,s+float(k)*3.1);n*=2.;a*=.5;}return r;}
vec3 vor(vec2 u,float n,float s){u*=n;vec2 i=floor(u);float a=9.,b=9.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 c=i+vec2(x,y),w=mod(c,n);float d=length(c+vec2(h1(w,s),h1(w,s+17.3))*.86+.07-u);if(d<a){b=a;a=d;id=h1(w,s+5.);}else b=min(b,d);}return vec3(a,b,id);}
void main(){vec2 u=vU;float h=.5,l=.5;
 if(uL==4){vec3 v=vor(u,34.,2.);h=.45+.25*smoothstep(0.,.3,v.y-v.x)+.3*fb(u,vec2(8.),3.);l=.42+.16*fb(u,vec2(5.),9.)+.03*h;}
 else if(uL==5||uL==15){float k=uL==5?1.:2.;h=.55*vn(u+vec2(vn(u,vec2(6.),1.)*.03,0.),vec2(70.,7.)*1.,2.)+.45*vn(u,vec2(128.,14.),5.);l=uL==5?.40+.12*h+.16*fb(u,vec2(4.),7.):.22+.62*h*h;}
 else if(uL==6){vec3 v=vor(u+fb(u,vec2(6.),4.)*.05,11.,2.),w=vor(u+fb(u,vec2(9.),8.)*.03,30.,6.);float a=smoothstep(0.,.16,v.y-v.x),b=smoothstep(0.,.22,w.y-w.x);h=.5*a+.32*b+.18*fb(u,vec2(20.),1.);l=.32+.13*a+.08*b+.16*fb(u,vec2(5.),6.);}
 else if(uL==7){float r=fb(u,vec2(34.,3.),2.),q=vn(u+vec2(fb(u,vec2(3.),4.)*.06,0.),vec2(16.,1.),6.);h=.55*r+.45*q;float pl=smoothstep(0.,.03,abs(fract(u.x*4.)-.5)-.0)*1.;float g=smoothstep(.0,.022,min(fract(u.x*4.),1.-fract(u.x*4.)));h*=g;l=(.30+.34*h+.1*h1(vec2(floor(u.x*4.),0.),3.))*mix(.45,1.,g);}
 else if(uL==8){h=.45+.3*fb(u,vec2(9.),1.)+.18*vn(u,vec2(120.,6.),3.)*.6+.12*vn(u,vec2(5.,130.),4.);l=.40+.22*fb(u,vec2(6.),5.)-.14*smoothstep(.55,.75,fb(u,vec2(11.),12.));}
 else if(uL==12||uL==13){vec2 n=uL==12?vec2(4.,8.):vec2(9.,7.),q=u*n;float row=floor(q.y);q.x+=.5*mod(row,2.);vec2 id=vec2(mod(floor(q.x),n.x),row),f=fract(q);if(uL==12){float e=min(min(f.x,1.-f.x)*1.9,min(f.y,1.-f.y));float k=smoothstep(.015,.10,e+.035*(fb(u,vec2(24.),2.)-.5));h=k*(.62+.22*h1(id,1.))+.2*fb(u,vec2(30.),6.);l=mix(.30,.40+.2*h1(id,2.),k)+.14*(fb(u,vec2(12.),9.)-.5)-.1*smoothstep(.5,.8,fb(u,vec2(4.),13.));}else{float r=sqrt(max(0.,1.-pow(abs(f.x*2.-1.),2.)));h=r*.6+.4*(1.-f.y);l=(.34+.24*h1(id,2.))*(.55+.45*smoothstep(0.,.16,f.y))*(.7+.3*r)+.1*(fb(u,vec2(16.),3.)-.5);}}
 else if(uL==9){vec2 q=u+vec2(fb(u,vec2(3.,2.),21.)-.5,fb(u,vec2(2.,3.),27.)-.5)*.34;float a=1.-abs(2.*vn(q,vec2(5.,3.),3.)-1.),b=1.-abs(2.*vn(q+.37,vec2(10.,5.),11.)-1.);h=.60*a*a*a+.28*b*b*b+.12*fb(u,vec2(12.),5.);}
 o=vec4(l,h,0.,1.);}`;
  const RELIEF = 'in vec2 vU;out vec4 o;uniform sampler2D uT;uniform float uK;float H(vec2 d){return texture(uT,vU+d/256.).g;}void main(){vec2 c=texture(uT,vU).rg;float x=H(vec2(1,0))-H(vec2(-1,0)),y=H(vec2(0,1))-H(vec2(0,-1)),m=0.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++)m+=H(vec2(i,j)*3.);o=vec4(c.r,clamp(vec2(-x,-y)*uK+.5,0.,1.),clamp(1.-(m/9.-c.g)*1.7,.3,1.));}';

  S.WARM.push(() => [[G.FSQ, PAINT], [G.FSQ, RELIEF]]);
  const load = (u) => new Promise((ok) => { const i = new Image(); i.onload = () => ok(i); i.onerror = () => ok(null); i.src = u; }), px = (i, w, h) => { const c = document.createElement('canvas'); c.width = w; c.height = h; const x = c.getContext('2d', { willReadFrequently: true }); x.drawImage(i, 0, 0, w, h); return x.getImageData(0, 0, w, h).data; };
  const arr = (R, N, L) => { const gl = R.gl, t = gl.createTexture(), T = gl.TEXTURE_2D_ARRAY; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(T, t); gl.texStorage3D(T, Math.log2(N) + 1, gl.RGBA8, N, N, L); gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(T, gl.TEXTURE_MAG_FILTER, gl.LINEAR); if (R.aniso) gl.texParameterf(T, R.aniso.TEXTURE_MAX_ANISOTROPY_EXT, 8); return t; };

  const old = P.materials;
  P.materials = function () {
    if (this.mats) return this.mats; const m = old.call(this), gl = this.gl, T = gl.TEXTURE_2D_ARRAY, D = S.TEX; m.o = this.things(); if (!D) return m;
    const rd = (t, k, d, N) => { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(T, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 4); gl.texSubImage3D(T, 0, 0, 0, k, N, N, 1, gl.RGBA, gl.UNSIGNED_BYTE, d); };
    this.ready = (async () => {
      const A = arr(this, NG, LG), B = arr(this, NG, LG), pic = await Promise.all(D.g.map((q) => Promise.all(q.map(load)))); if (pic.some((q) => !q[0] || !q[1]) || gl.isContextLost()) return;
      for (let k = 0; k < LG; k++) {
        const n = NG * NG, c = px(pic[k][0], NG, NG), s = px(pic[k][1], NG, NG * 3), a = new Uint8Array(n * 4), b = new Uint8Array(n * 4), m3 = [0, 0, 0]; for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) m3[j] += c[i * 4 + j]; const g = m3.map((v, j) => 0.18 + (0.82 * TONE[k][j] * 255) / (v / n)), H = (x, y) => s[(((y & 511) * NG + (x & 511)) + 2 * n) * 4], kp = KEEP[k], tl = TONE[k][0] * 0.3 + TONE[k][1] * 0.55 + TONE[k][2] * 0.15;
        for (let y = 0; y < NG; y++) for (let x = 0; x < NG; x++) { const i = y * NG + x, o = i * 4, h = s[(i + 2 * n) * 4]; const lu = (c[o] * g[0] * 0.3 + c[o + 1] * g[1] * 0.55 + c[o + 2] * g[2] * 0.15) / tl; for (let j = 0; j < 3; j++) a[o + j] = Math.min(255, c[o + j] * g[j] * kp + lu * TONE[k][j] * (1 - kp)); a[o + 3] = h; b[o] = s[o]; b[o + 1] = 255 - s[(i + n) * 4]; const v = (H(x - 5, y) + H(x + 5, y) + H(x, y - 5) + H(x, y + 5)) / 4; b[o + 2] = Math.max(70, Math.min(255, 255 - (v - h) * 1.9)); b[o + 3] = h; }
        rd(A, k, a, NG); rd(B, k, b, NG); await new Promise((r) => setTimeout(r, 4)); if (gl.isContextLost()) return;
      }
      for (const t of [A, B]) { gl.bindTexture(T, t); gl.generateMipmap(T); } gl.deleteTexture(m.a); gl.deleteTexture(m.n); m.a = A; m.n = B; m.photo = 1;
      const ids = Object.keys(D.o), im = await Promise.all(ids.map((k) => load(D.o[k]))); ids.forEach((k, q) => { if (!im[q]) return; const n = NO * NO, s = px(im[q], NO, NO * 3), d = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { d[i * 4] = s[i * 4]; d[i * 4 + 1] = s[(i + n) * 4]; d[i * 4 + 2] = 255 - s[(i + 2 * n) * 4]; d[i * 4 + 3] = Math.max(110, Math.min(255, 150 + s[i * 4] * 0.8)); } rd(m.o, +k, d, NO); }); gl.bindTexture(T, m.o); gl.generateMipmap(T); if (this.onready) this.onready();
    })(); return m;
  };
  /* object surfaces, ready at once in plain form; the photographs replace some of them as they load */
  P.things = function () {
    const gl = this.gl, t = arr(this, NO, LO), f = gl.createFramebuffer(), a = this.prog(G.FSQ, PAINT), b = this.prog(G.FSQ, RELIEF), h = this.tex({ w: NO, h: NO, fmt: [gl.RGBA8, gl.RGBA, gl.UNSIGNED_BYTE], rep: true }); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, NO, NO);
    for (let k = 0; k < LO; k++) { gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, h, 0); this.use(a, { uL: k }); this.screen(); gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, t, 0, k); this.use(b, { uT: h, uK: { 6: 1.5, 12: 1.6, 13: 1.3, 7: 0.9, 8: 0.5, 9: 4.2, 5: 0.6, 15: 1.2, 4: 0.45 }[k] || 0 }); this.screen(); }
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(f); gl.deleteTexture(h); gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, t); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); return t;
  };

  /* lay a surface on a solid from three sides, in the thing's own space, so it moves with the body. r: place, n: facing; returns brightness and bends n */
  G.MATTER = `uniform sampler2DArray uOb;
const vec3 MT[17]=vec3[17](vec3(0.),vec3(.125,1.,.9),vec3(.075,1.25,1.5),vec3(.12,.8,.6),vec3(.22,.7,.22),vec3(.10,.7,.16),vec3(.17,.85,.55),vec3(.12,.95,.75),vec3(.11,.8,.35),vec3(0.),vec3(.085,.85,.7),vec3(.12,1.,1.),vec3(.075,1.,.9),vec3(.12,1.,.9),vec3(.13,1.,1.),vec3(.30,.95,.75),vec3(.15,1.,1.));
float matter(int k,vec3 r,inout vec3 n,out float ao){ao=1.;if(k<=0||k>16||MT[k].x==0.)return 1.;vec3 m=MT[k],w=abs(n);w*=w;w*=w;w/=w.x+w.y+w.z;float L=float(k),l=0.;vec3 d=vec3(0.);ao=0.;vec3 q=r*m.x,qx=dFdx(q),qy=dFdy(q);
 if(w.x>.06){vec4 t=textureGrad(uOb,vec3(q.zy,L),qx.zy,qy.zy);l+=t.r*w.x;ao+=t.a*w.x;d+=vec3(0.,t.b-.5,t.g-.5)*w.x;}else{l+=.5*w.x;ao+=w.x;}
 if(w.y>.06){vec4 t=textureGrad(uOb,vec3(q.xz,L),qx.xz,qy.xz);l+=t.r*w.y;ao+=t.a*w.y;d+=vec3(t.g-.5,0.,t.b-.5)*w.y;}else{l+=.5*w.y;ao+=w.y;}
 if(w.z>.06){vec4 t=textureGrad(uOb,vec3(q.xy,L),qx.xy,qy.xy);l+=t.r*w.z;ao+=t.a*w.z;d+=vec3(t.g-.5,t.b-.5,0.)*w.z;}else{l+=.5*w.z;ao+=w.z;}
 n=normalize(n+d*2.*m.z);
 if(k==1||k==16||k==2){float f=.066/m.x,e=0.;vec3 g=q*f,gx=qx*f,gy=qy*f;d=vec3(0.);
  if(w.x>.06){vec4 t=textureGrad(uOb,vec3(g.zy,9.),gx.zy,gy.zy);e+=t.a*w.x;d+=vec3(0.,t.b-.5,t.g-.5)*w.x;}else e+=w.x;
  if(w.y>.06){vec4 t=textureGrad(uOb,vec3(g.xz,9.),gx.xz,gy.xz);e+=t.a*w.y;d+=vec3(t.g-.5,0.,t.b-.5)*w.y;}else e+=w.y;
  if(w.z>.06){vec4 t=textureGrad(uOb,vec3(g.xy,9.),gx.xy,gy.xy);e+=t.a*w.z;d+=vec3(t.g-.5,t.b-.5,0.)*w.z;}else e+=w.z;
  float z=k==2?.5:1.;n=normalize(n+d*1.7*z);ao*=mix(1.,e,.75*z);}
 return mix(1.,l*2.,m.y);}
`;
})();
