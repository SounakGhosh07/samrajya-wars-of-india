/* The skin of the land: photographed earth, sown and ploughed fields, and grass and crops that stand up when the camera comes near */
(function () {
  'use strict';
  const S = window.SAM, G = S.GLSL;
  /* fields: long plots with raised banks between them. kind 0 ripe grain, 1 green crop, 2 mustard in flower, 3 ploughed, 4 fallow */
  const FIELD = `
float h1(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
void fieldAt(vec2 p,out int kind,out float edge,out float row,out vec2 rd,out float id){p+=7.*sin(p.yx*.021)+3.*sin(p.yx*.057+1.);vec2 C=vec2(64.,44.),q=vec2(p.x*.94+p.y*.34,p.y*.94-p.x*.34);float rw=floor(q.y/C.y);q.x+=rw*21.7;vec2 c=vec2(floor(q.x/C.x),rw),f=vec2(fract(q.x/C.x)*C.x,fract(q.y/C.y)*C.y);float r=h1(c+3.),r2=h1(c+9.),w=C.x;if(r2>.62){w*=.5;if(f.x>w){f.x-=w;r=h1(c+31.);}}bool v=fract(r2*7.3)>.5;row=(v?f.x:f.y)/2.7;rd=v?vec2(.94,.34):vec2(-.34,.94);edge=min(min(f.x,w-f.x),min(f.y,C.y-f.y));kind=r<.30?0:r<.56?1:r<.65?2:r<.83?3:4;id=r;}`;

  /* needs G.LIGHT and the hex overlay in front of it */
  const GROUND = FIELD + `
in vec3 vP;in vec2 vG;out vec4 o;uniform sampler2DArray uA,uN;uniform sampler2D uNr,uSA,uSB,uFt;uniform vec4 uSea;/* 0, wetness, detail, standing grass drawn */
const float TS[12]=float[12](50.,56.,48.,46.,96.,88.,64.,96.,52.,44.,40.,44.);
vec4 A,NN;float W,mk;vec2 dX,dY;
void smp(int l,vec2 u,vec2 gx,vec2 gy,out vec4 a,out vec4 n){a=vec4(0.);n=vec4(0.);float L=float(l);if(mk<.99){a=textureGrad(uA,vec3(u,L),gx,gy)*(1.-mk);n=textureGrad(uN,vec3(u,L),gx,gy)*(1.-mk);}if(mk>.01){vec2 v=vec2(u.x*.8-u.y*.6,u.x*.6+u.y*.8)*.77+.37;a+=textureGrad(uA,vec3(v,L),gx,gy)*mk;vec4 m=textureGrad(uN,vec3(v,L),gx,gy);vec2 q=m.xy-.5;m.xy=vec2(q.x*.8+q.y*.6,q.y*.8-q.x*.6)+.5;n+=m*mk;}}
/* up close the ground is seen at its true size; from far away the same picture is laid on larger, so it never turns to plain colour */
void add(int l,float w,vec3 t){if(w<.02)return;float s=1./TS[l];vec2 u=vP.xz*s,gx=dX*s,gy=dY*s;float f=smoothstep(2.2,7.,max(length(gx),length(gy))*512.);vec4 a,n;if(f<.99)smp(l,u,gx,gy,a,n);if(f>.01){vec4 a2,n2;smp(l,u*.17,gx*.17,gy*.17,a2,n2);if(f<.99){a=mix(a,a2,f);n=mix(n,n2,f);}else{a=a2;n=n2;}}float k=w*exp2((a.a-.5)*4.5);A+=vec4(a.rgb*t,a.a)*k;NN+=n*k;W+=k;}
void main(){vec4 nr=texture(uNr,vG),sa=texture(uSA,vG),sb=texture(uSB,vG),ft=texture(uFt,vG);vec2 p=vP.xz;dX=dFdx(p);dY=dFdy(p);vec3 N0=normalize(vec3(nr.x*2.-1.,.62,nr.y*2.-1.)),N=N0;
 float g1=textureLod(uA,vec3(p/690.,4.),3.).a,g2=textureLod(uA,vec3(p.yx/1210.+.3,3.),3.).a,g3=textureLod(uA,vec3(p/233.+.7,8.),2.).a,big=g1*.6+g2*.8;mk=smoothstep(.42,.58,g3);float lush=clamp(sb.a+(big-.68)*.5,0.,1.),rd=(ft.r-.5)*64.;
 float bank=smoothstep(7.,0.,rd),farm=sa.g*(1.-smoothstep(.25,.7,ft.b)),sand=sa.a,mud=sb.r,snow=sb.g,beach=sb.b,road=ft.g*(1.-snow),town=ft.b*(1.-snow),slope=1.-N0.y,rock=clamp(sa.b+smoothstep(.16,.42,slope)*.9,0.,1.),forest=sa.r,left=clamp(1.-rock,0.,1.);
 vec2 n2=vec2(0.);float fm=smoothstep(.25,.6,farm)*left*(1.-bank)*(1.-snow);float gr=clamp(1.-forest*.85-sand-mud*.7-beach-snow,0.,1.)*left*(1.-fm)*(1.-town*.9);
 add(0,gr*smoothstep(.34,.66,lush),vec3(1.));add(1,gr*smoothstep(.66,.34,lush),mix(vec3(1.),vec3(1.05,.97,.88),.5));float bare=gr*smoothstep(.50,.70,g1*.5+g3*.6)*(1.-lush*.7);add(2,bare*1.5,vec3(1.08));add(3,forest*left*.95,mix(vec3(1.2,1.1,.92),vec3(1.),lush));add(5,sand*left,vec3(1.));add(6,max(mud*.8*left,bank*.75*lush),vec3(1.));add(9,max(beach,bank*.8*(1.-lush*.7)),vec3(1.));add(4,rock*(1.-snow*.75),mix(vec3(1.1,1.0,.85),vec3(1.),lush));add(7,snow,vec3(1.));add(8,town*1.6,vec3(1.));
 if(fm>.02){int k;float e,row,id;vec2 dr;fieldAt(p,k,e,row,dr,id);float w=max(length(dX),length(dY)),sh=smoothstep(1.5,.55,w),c=cos(row*6.2831853),b=smoothstep(2.4,1.1,e),near=uSea.w*smoothstep(260.,150.,length(vP-uEye)),cov=mix(.62,smoothstep(-.55,.55,c+(g3-.5)),sh)*(1.-.55*near);float q=fm*(1.-b);vec3 gt=mix(vec3(1.22,1.12,.80),vec3(.95,1.08,.75),lush);
  if(k==3){add(10,q*1.4,mix(vec3(1.25,1.2,1.12),vec3(1.),lush));n2=dr*sin(row*6.2831853)*sh*.85*q;}else if(k==4){add(1,q,vec3(.95,.98,.85));add(2,q*.5,vec3(1.));}else{add(10,q*(1.05-cov),vec3(1.2,1.14,1.05));n2=dr*sin(row*6.2831853)*sh*.6*q;if(k==0)add(11,q*cov*1.5,vec3(1.16,1.04,.80));else add(0,q*cov*1.5,k==1?gt:mix(gt,vec3(2.2,1.75,.42),.62));}
  add(1,fm*b,vec3(.92,.95,.80));add(2,fm*b*.6,vec3(.95));n2+=dr*0.;}
 add(8,road*2.6,mix(vec3(1.05),vec3(.92,.9,.88),lush));
 vec3 c=A.rgb/max(W,1e-4);vec4 nn=NN/max(W,1e-4);vec2 dn=(nn.xy*2.-1.)*uSea.z*1.15+n2;N=normalize(N0+vec3(dn.x,0.,dn.y)*.8);float ao=mix(1.,nn.z,.8*uSea.z)*nr.z;
 c*=.84+.36*big;c=mix(vec3(dot(c,vec3(.3,.55,.15))),c,.9);c=c*c*(c*.25+.80)*.88;c*=mix(vec3(1.),vec3(.96,.99,1.02),uSea.y);
 float wet=max(uSea.y*.6,smoothstep(3.5,-1.,rd)*.8);wet=max(wet,smoothstep(1.2,-1.6,vP.y)*.7);wet=max(wet,uSea.y*smoothstep(.45,.25,nn.w));c*=1.-.45*wet;
 vec3 r=lit(c,N,vP,ao,mix(.05,.55,wet*wet),0.,shadow(vP,N0));overlay(vP.xz,r);o=vec4(finish(r,vP),1.);}`;

  /* one square of tufts, copied over the ground near the camera. Each tuft reads the soil under it and becomes grass, grain, mustard or nothing. */
  const CELL = 2.4, NT = 18;
  const VGR = G.LIGHT + FIELD + `
layout(location=0) in vec4 aT;/* tuft x, y, blade, side */layout(location=1) in float aH;layout(location=2) in vec2 iO;
uniform mat4 uVP;uniform sampler2D uH,uNr,uSA,uSB,uFt,uHS;uniform vec4 uGr,uWi,uHx2;/* wind time, reach, sway, 0 */out vec3 vP,vC;out vec4 vL;
void main(){vec2 cell=iO*${NT}.+aT.xy;float a=h1(cell+.5),b=h1(cell.yx+17.),bl=h1(cell+aT.z*7.3+3.),bl2=h1(cell.yx+aT.z*3.1+8.);vec2 p=(cell+vec2(a,b)*.95)*${CELL.toFixed(1)};vec2 uv=(p+uGr.w)/uGr.z+.5;uv/=uGr.xy;vec4 sa=textureLod(uSA,uv,0.),sb=textureLod(uSB,uv,0.),ft=textureLod(uFt,uv,0.),nr=textureLod(uNr,uv,0.);float rdv=(ft.r-.5)*64.,lush=sb.a,ht=0.,wd=.17,lean=.55,sprd=.62;vec3 lo=vec3(0.),hi=vec3(0.);float slope=1.-normalize(vec3(nr.x*2.-1.,.62,nr.y*2.-1.)).y,rock=clamp(sa.b+smoothstep(.16,.42,slope)*.9,0.,1.);
 float open=(1.-sa.a)*(1.-sb.g)*(1.-sb.b)*(1.-smoothstep(.15,.5,rock))*(1.-smoothstep(.1,.4,ft.g))*smoothstep(1.,6.,rdv)*(1.-smoothstep(.2,.6,ft.b));bool crop=false;
 if(sa.g>.42){int k;float e,row,id;vec2 d;fieldAt(p,k,e,row,d,id);if(e<1.9||k==4){ht=(k==4?1.2:1.5)*(.5+b);lo=vec3(.30,.28,.13);hi=vec3(.52,.47,.24);if(k==4&&a>.55)ht=0.;}else if(k==3)ht=0.;else{crop=true;p-=d*(fract(row)-step(.5,fract(row)))*2.7*.86;sprd=.5;if(k==0){ht=4.1+.8*b;lo=vec3(.42,.34,.14);hi=vec3(.80,.64,.31);wd=.15;lean=.42;}else if(k==1){ht=2.9+.8*b;lo=mix(vec3(.24,.26,.09),vec3(.13,.22,.07),lush);hi=mix(vec3(.47,.50,.20),vec3(.33,.47,.16),lush);wd=.24;}else{ht=3.3+.8*b;lo=vec3(.18,.26,.08);hi=aT.z<2.5?vec3(.90,.74,.12):vec3(.36,.46,.15);wd=.28;}}}
 else{float n=h1(floor(p/9.)+2.)*.5+h1(floor(p/31.)+5.)*.5;float want=mix(.42,.95,lush)*(1.-sa.r*.55);ht=a<want?mix(1.0,1.9,lush)*(.45+.9*b)*(.6+.9*n):0.;if(sb.r>.4&&a<.6)ht=2.6+2.*b;lo=mix(vec3(.45,.385,.215),vec3(.17,.235,.08),lush);hi=mix(vec3(.75,.65,.40),vec3(.42,.49,.21),lush);hi=mix(hi,vec3(.66,.58,.34),step(.8,bl2)*.7);}
 ht*=smoothstep(.35,.75,open);
 /* trampled where troops stand */
 {float s=uHx2.x,c=1.7320508*s;float ry=floor((p.y/s-1.)/1.5+.5);vec2 best=vec2(-1.);float bd=1e9;for(float k=-1.;k<=1.;k++){float y=ry+k,off=.5*mod(y+64.,2.)+.5,x=floor(p.x/c-off+.5);vec2 q=vec2((x+off)*c,(1.5*y+1.)*s)-p;float d=dot(q,q);if(d<bd){bd=d;best=vec2(x,y);}}if(best.x>=0.&&best.y>=0.&&best.x<uHx2.y&&best.y<uHx2.z&&texelFetch(uHS,ivec2(best),0).b>0.){float k=smoothstep(30.,22.,sqrt(bd));ht*=1.-k*(crop?.62:.38);lean+=k*.5;}}
 float y=textureLod(uH,uv,0.).r,ds=distance(vec3(p.x,y,p.y),uEye);ht*=smoothstep(uWi.y,uWi.y*.72,ds);float an=aT.z*2.3999+a*6.283+bl,t=aH;vec2 dir=vec2(cos(an),sin(an)),sd=vec2(-dir.y,dir.x);ht*=.72+.5*bl;float wv=sin(uWi.x*1.7+p.x*.045+p.y*.03)*.5+sin(uWi.x*3.1+p.x*.21+a*6.)*.22+.35;vec2 bend=dir*lean*(.35+bl)*t*t+vec2(.85,.4)*wv*uWi.z*t*t*.42;float far=1.+ds*.0042;
 vec3 P=vec3(p.x,y-.12,p.y)+vec3(dir.x,0.,dir.y)*sprd*bl2+vec3(sd.x,0.,sd.y)*aT.w*wd*far*(1.-t*.86);P.xz+=bend*ht*.62;P.y+=ht*t*(1.-.18*dot(bend,bend));if(ht<.05)P=vec3(0.,-900.,0.);
 vec3 c=mix(lo,hi,t*t*.55+t*.45)*(.80+.42*bl2)*(.86+.3*h1(floor(p/23.)));c=c*c*(c*.3+.76);vP=P;vC=c;vL=vec4(normalize(vec3(nr.x*2.-1.+bend.x*.5+dir.x*.28,.75,nr.y*2.-1.+bend.y*.5+dir.y*.28)),mix(.38,1.,smoothstep(0.,.75,t)));gl_Position=uVP*vec4(P,1.);}`;
  const FGR = G.LIGHT + `in vec3 vP,vC;in vec4 vL;out vec4 o;void main(){vec3 N=normalize(vL.xyz);float sh=shadow(vP,vec3(0.,1.,0.));vec3 V=normalize(uEye-vP),r=lit(vC,N,vP,vL.w,.12,0.,sh);r+=vC*vec3(1.1,1.15,.5)*uSunC*sh*pow(max(dot(V,-uSun),0.),3.)*.8*vL.w;o=vec4(finish(r,vP),1.);}`;

  S.WARM.push(() => [[VGR, FGR]]);
  S.TURF = { GROUND, grass(view, z, com) {
    const R = view.R, gl = R.gl, L = view.land, q = view.q, lim = q > 1 ? 1.9 : 2.8; if (q < 1 || z < lim || L.o.india || !R.mats || !R.mats.photo) return 0;
    let T = R.turf; if (!T) { const v = [], ix = [], BL = 6; for (let y = 0; y < NT; y++) for (let x = 0; x < NT; x++) for (let b = 0; b < BL; b++) { const o = v.length / 5; v.push(x, y, b, -1, 0, x, y, b, 1, 0, x, y, b, -0.8, 0.5, x, y, b, 0.8, 0.5, x, y, b, 0, 1); ix.push(o, o + 1, o + 3, o, o + 3, o + 2, o + 2, o + 3, o + 4); } T = R.turf = { p: R.prog(VGR, FGR), v: R.buf(new Float32Array(v)), i: R.buf(new Uint32Array(ix), true), n: ix.length, o: gl.createBuffer(), a: gl.createVertexArray() }; gl.bindVertexArray(T.a); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, T.i); R.attrs(T.v, [[4, gl.FLOAT], [1, gl.FLOAT]], 20, 0, 0, 0); R.attrs(T.o, [[2, gl.FLOAT]], 8, 2, 0, 1); gl.bindVertexArray(null); }
    const w = CELL * NT, reach = Math.min(q > 1 ? 420 : 250, view.D * 1.35 + 60), e = view.eye, O = [], r = reach, x0 = Math.floor((e[0] - r) / w), x1 = Math.floor((e[0] + r) / w), z0 = Math.floor((e[2] - r) / w), z1 = Math.floor((e[2] + r) / w); for (let b = z0; b <= z1; b++) for (let a = x0; a <= x1; a++) { const X = (a + 0.5) * w, Z = (b + 0.5) * w; if (Math.hypot(X - e[0], Z - e[2]) > r + w * 0.7) continue; if (view.see(X, L.height(X, Z), Z, w * 0.75)) O.push([Math.hypot(X - e[0], Z - e[2]), a, b]); }
    O.sort((a, b) => a[0] - b[0]); if (O.length > (q > 1 ? 260 : 110)) O.length = q > 1 ? 260 : 110; const D = new Float32Array(O.length * 2); O.forEach((p, k) => { D[k * 2] = p[1]; D[k * 2 + 1] = p[2]; });
    R.use(T.p, com); const M = view.g._M; R.set({ uH: L.T.h, uNr: L.T.nr, uSA: L.T.sa, uSB: L.T.sb, uFt: L.T.ft, uHS: view.hsT, uGr: [L.gw, L.gh, L.st, L.mg], uWi: [view.calm ? 0 : view.time, reach, view.calm ? 0.2 : 1, 0], uHx2: [S.HS, M.w, M.h, 0] }); gl.bindBuffer(gl.ARRAY_BUFFER, T.o); gl.bufferData(gl.ARRAY_BUFFER, D, gl.DYNAMIC_DRAW); gl.bindVertexArray(T.a); gl.drawElementsInstanced(gl.TRIANGLES, T.n, gl.UNSIGNED_INT, 0, O.length); return O.length; } };
})();
