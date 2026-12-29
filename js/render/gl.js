/* Small WebGL2 toolkit: matrices, programs, meshes, baked ground materials, shadow map and final picture pass */
(function () {
  'use strict';
  const S = window.SAM;

  /* ---- 4x4 matrices, column major ---- */
  const M4 = (S.M4 = {
    mul(a, b, o) { o = o || new Float32Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; },
    persp(f, asp, n, fr) { const t = 1 / Math.tan(f / 2), o = new Float32Array(16); o[0] = t / asp; o[5] = t; o[10] = (fr + n) / (n - fr); o[11] = -1; o[14] = (2 * fr * n) / (n - fr); return o; },
    ortho(l, r, b, t, n, f) { const o = new Float32Array(16); o[0] = 2 / (r - l); o[5] = 2 / (t - b); o[10] = -2 / (f - n); o[12] = -(r + l) / (r - l); o[13] = -(t + b) / (t - b); o[14] = -(f + n) / (f - n); o[15] = 1; return o; },
    look(e, a, u) { let zx = e[0] - a[0], zy = e[1] - a[1], zz = e[2] - a[2], q = 1 / Math.hypot(zx, zy, zz); zx *= q; zy *= q; zz *= q; let xx = u[1] * zz - u[2] * zy, xy = u[2] * zx - u[0] * zz, xz = u[0] * zy - u[1] * zx; q = 1 / Math.hypot(xx, xy, xz); xx *= q; xy *= q; xz *= q; const yx = zy * xz - zz * xy, yy = zz * xx - zx * xz, yz = zx * xy - zy * xx; return new Float32Array([xx, yx, zx, 0, xy, yy, zy, 0, xz, yz, zz, 0, -(xx * e[0] + xy * e[1] + xz * e[2]), -(yx * e[0] + yy * e[1] + yz * e[2]), -(zx * e[0] + zy * e[1] + zz * e[2]), 1]); },
    inv(m) { const a = m, o = new Float32Array(16), b0 = a[0] * a[5] - a[1] * a[4], b1 = a[0] * a[6] - a[2] * a[4], b2 = a[0] * a[7] - a[3] * a[4], b3 = a[1] * a[6] - a[2] * a[5], b4 = a[1] * a[7] - a[3] * a[5], b5 = a[2] * a[7] - a[3] * a[6], b6 = a[8] * a[13] - a[9] * a[12], b7 = a[8] * a[14] - a[10] * a[12], b8 = a[8] * a[15] - a[11] * a[12], b9 = a[9] * a[14] - a[10] * a[13], b10 = a[9] * a[15] - a[11] * a[13], b11 = a[10] * a[15] - a[11] * a[14], d = 1 / (b0 * b11 - b1 * b10 + b2 * b9 + b3 * b8 - b4 * b7 + b5 * b6);
      o[0] = (a[5] * b11 - a[6] * b10 + a[7] * b9) * d; o[1] = (a[2] * b10 - a[1] * b11 - a[3] * b9) * d; o[2] = (a[13] * b5 - a[14] * b4 + a[15] * b3) * d; o[3] = (a[10] * b4 - a[9] * b5 - a[11] * b3) * d; o[4] = (a[6] * b8 - a[4] * b11 - a[7] * b7) * d; o[5] = (a[0] * b11 - a[2] * b8 + a[3] * b7) * d; o[6] = (a[14] * b2 - a[12] * b5 - a[15] * b1) * d; o[7] = (a[8] * b5 - a[10] * b2 + a[11] * b1) * d; o[8] = (a[4] * b10 - a[5] * b8 + a[7] * b6) * d; o[9] = (a[1] * b8 - a[0] * b10 - a[3] * b6) * d; o[10] = (a[12] * b4 - a[13] * b2 + a[15] * b0) * d; o[11] = (a[9] * b2 - a[8] * b4 - a[11] * b0) * d; o[12] = (a[5] * b7 - a[4] * b9 - a[6] * b6) * d; o[13] = (a[0] * b9 - a[1] * b7 + a[2] * b6) * d; o[14] = (a[13] * b1 - a[12] * b3 - a[14] * b0) * d; o[15] = (a[8] * b3 - a[9] * b1 + a[10] * b0) * d; return o; },
    pt(m, x, y, z) { const w = m[3] * x + m[7] * y + m[11] * z + m[15]; return [(m[0] * x + m[4] * y + m[8] * z + m[12]) / w, (m[1] * x + m[5] * y + m[9] * z + m[13]) / w, (m[2] * x + m[6] * y + m[10] * z + m[14]) / w, w]; }
  });

  /* ---- shared shader text ---- */
  const HEAD = '#version 300 es\nprecision highp float;precision highp int;precision highp sampler2D;precision highp sampler2DShadow;precision highp sampler2DArray;\n';
  /* light, shadow, fog of war and haze: the same for ground, water, buildings and men */
  const LIGHT = `
uniform vec3 uEye,uSun,uSunC,uSky,uGnd,uHaze;uniform mat4 uSVP,uSVP2;uniform sampler2DShadow uShad,uShad2;uniform vec4 uTm2;/* softness, lift, on, 0 */uniform sampler2D uFow;uniform vec4 uTm;uniform vec4 uMapR;uniform vec4 uMist;
const vec2 PD[12]=vec2[12](vec2(-.326,-.406),vec2(-.840,-.074),vec2(-.696,.457),vec2(-.203,.621),vec2(.962,-.195),vec2(.473,-.480),vec2(.519,.767),vec2(.185,-.893),vec2(.507,.064),vec2(.896,.412),vec2(-.322,-.933),vec2(-.792,-.598));
float shadow(vec3 P,vec3 N){if(uTm2.z>.5){vec4 q=uSVP2*vec4(P+N*uTm2.y,1.);vec3 s=q.xyz*.5+.5;vec2 e=min(s.xy,1.-s.xy);float m=min(e.x,e.y);if(m>.012&&s.z<1.){float r=0.;for(int k=0;k<12;k++)r+=texture(uShad2,vec3(s.xy+PD[k]*uTm2.x,s.z));return r/12.;}}
 vec4 q=uSVP*vec4(P+N*uTm.z,1.);vec3 s=q.xyz*.5+.5;if(s.x<.002||s.y<.002||s.x>.998||s.y>.998||s.z>1.)return 1.;float r=0.;for(int k=0;k<12;k++)r+=texture(uShad,vec3(s.xy+PD[k]*uTm.y*1.5,s.z));vec2 e=min(s.xy,1.-s.xy);return mix(1.,r/12.,smoothstep(.0,.05,min(e.x,e.y)));}
vec3 lit(vec3 a,vec3 N,vec3 P,float ao,float gloss,float metal,float sh){
 float nl=dot(N,uSun),d=max(nl,0.)*.92+.08*max(nl*.5+.5,0.);vec3 V=normalize(uEye-P),H=normalize(V+uSun);
 vec3 amb=mix(uGnd,uSky,N.y*.5+.5)*ao;float s=pow(max(dot(N,H),0.),mix(8.,90.,gloss))*gloss*gloss*3.;float fr=pow(1.-max(dot(N,V),0.),4.);
 vec3 c=a*(uSunC*d*sh+amb)*(1.-metal*.72);c+=mix(vec3(.45),a*1.6,metal)*(uSunC*s*sh+uSky*fr*(.05+gloss*.55)*ao);if(metal>.05){vec3 R=reflect(-V,N);float h=smoothstep(-.12,.10,R.y);vec3 e=mix(uGnd*(1.1+.9*sh),mix(uHaze*.9+uSunC*.10,uSky*1.25,smoothstep(.05,.8,R.y)),h);c+=a*e*metal*(.55+.65*gloss)*ao;}return c;}
vec3 finish(vec3 c,vec3 P){vec2 m=uMapR.xy;vec2 o=max(-P.xz,P.xz-m);float e=max(max(o.x,o.y),0.);
 float f=texture(uFow,clamp(P.xz/m,0.,1.)).r*uMapR.w;float l=dot(c,vec3(.3,.55,.15));c=mix(c,mix(vec3(l),c,.35)*vec3(.40,.44,.52),f);
 c=mix(c,uHaze,uMist.x*smoothstep(uMist.y,uMist.z,length(P-uEye)));
 float k=smoothstep(4.,uMapR.z*.62,e);float l2=dot(c,vec3(.3,.55,.15));c=mix(c,vec3(l2)*uHaze*1.3,smoothstep(0.,60.,e)*.55*max(0.,1.-uMist.w));return mix(c,uHaze*uMist.w,k);}
`;
  /* which hex a ground point is in, and how far it is from the nearest edge */
  const HEXG = `
uniform vec4 uHx;/* size, map w, map h, inverse map */
vec2 hexOf(vec2 p){float s=uHx.x,c=1.7320508*s;float ry=floor((p.y/s-1.)/1.5+.5);vec2 b=vec2(0.);float bd=1e9;for(float k=-1.;k<=1.;k++){float y=ry+k,off=.5*mod(y+64.,2.)+.5;float x=floor(p.x/c-off+.5);vec2 q=vec2((x+off)*c,(1.5*y+1.)*s)-p;float d=dot(q,q);if(d<bd){bd=d;b=vec2(x,y);}}return b;}
vec2 hexC(vec2 h){return vec2((h.x+.5*mod(h.y+64.,2.)+.5)*1.7320508,1.5*h.y+1.)*uHx.x;}
/* returns distance to nearest edge (0 at edge) and the direction index of that edge */
vec2 hexEdge(vec2 d){float m=-1e9,k=0.;for(int i=0;i<6;i++){float a=float(i)*1.0471976;float q=dot(d,vec2(cos(a),sin(a)));if(q>m){m=q;k=float(i);}}return vec2(uHx.x*.8660254-m,k);}
vec2 hexStep(vec2 h,float d){float o=mod(h.y+64.,2.);int k=int(d+.5);if(k==0)return h+vec2(1,0);if(k==3)return h-vec2(1,0);if(k==1)return h+vec2(o,1);if(k==2)return h+vec2(o-1.,1);if(k==4)return h+vec2(o-1.,-1);return h+vec2(o,-1);}
`;
  S.GLSL = { HEAD, LIGHT, HEXG };

  S.GL = class {
    constructor(cv, soft) {
      const gl = (this.gl = cv.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance', failIfMajorPerformanceCaveat: !soft })); if (!gl) throw new Error('no WebGL2');
      this.cv = cv; this.cf = gl.getExtension('EXT_color_buffer_float') ? [gl.R11F_G11F_B10F, gl.RGB, gl.HALF_FLOAT] : gl.getExtension('EXT_color_buffer_half_float') ? [gl.RGBA16F, gl.RGBA, gl.HALF_FLOAT] : null; this.hdr = !!this.cf; this.maxTex = gl.getParameter(gl.MAX_TEXTURE_SIZE); this.aniso = gl.getExtension('EXT_texture_filter_anisotropic'); this.quad = gl.createVertexArray(); this.progs = {}; if (!this.hdr) throw new Error('no float targets');
      const info = gl.getExtension('WEBGL_debug_renderer_info'); this.name = info ? gl.getParameter(info.UNMASKED_RENDERER_WEBGL) : '';
    }
    /* programs start compiling as soon as they are named and are only waited for when first used, so the driver can work on many at once */
    prog(vs, fs, def) {
      const key = vs + '~' + fs + '~' + (def || ''); if (this.progs[key]) return this.progs[key]; const gl = this.gl, d = (def || []).map((x) => '#define ' + x + '\n').join(''), mk = (t, src) => { const s = gl.createShader(t); gl.shaderSource(s, HEAD + d + src); gl.compileShader(s); return s; }, a = mk(gl.VERTEX_SHADER, vs), b = mk(gl.FRAGMENT_SHADER, fs), p = gl.createProgram(); gl.attachShader(p, a); gl.attachShader(p, b); gl.linkProgram(p); return (this.progs[key] = { p, a, b, u: null, unit: {} });
    }
    settle(o) {
      if (o.u) return o; const gl = this.gl, { p, a, b } = o; if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('shader: ' + (gl.getShaderInfoLog(a) || '') + (gl.getShaderInfoLog(b) || '') + (gl.getProgramInfoLog(p) || ''));
      o.u = {}; let nt = 0; gl.useProgram(p); for (let k = 0, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS); k < n; k++) { const i = gl.getActiveUniform(p, k), nm = i.name.replace('[0]', ''), l = gl.getUniformLocation(p, i.name); o.u[nm] = [l, i.type, i.size]; if ([gl.SAMPLER_2D, gl.SAMPLER_2D_SHADOW, gl.SAMPLER_2D_ARRAY].includes(i.type)) { o.unit[nm] = nt; gl.uniform1i(l, nt++); } }
      gl.deleteShader(a); gl.deleteShader(b); return o;
    }
    /* start every program the 3D view will need */
    warm() { this.gl.getExtension('KHR_parallel_shader_compile'); for (const f of S.WARM || []) for (const q of f()) this.prog(q[0], q[1]); }
    use(o, vals) { if (!o.u) this.settle(o); this.gl.useProgram(o.p); this.cur = o; if (vals) this.set(vals); return o; }
    set(vals) {
      const gl = this.gl, o = this.cur; for (const k in vals) { const q = o.u[k]; if (!q) continue; const v = vals[k], l = q[0]; switch (q[1]) {
        case gl.FLOAT: q[2] > 1 ? gl.uniform1fv(l, v) : gl.uniform1f(l, v); break; case gl.FLOAT_VEC2: gl.uniform2fv(l, v); break; case gl.FLOAT_VEC3: gl.uniform3fv(l, v); break; case gl.FLOAT_VEC4: gl.uniform4fv(l, v); break; case gl.FLOAT_MAT4: gl.uniformMatrix4fv(l, false, v); break; case gl.INT: case gl.BOOL: gl.uniform1i(l, v); break;
        default: gl.activeTexture(gl.TEXTURE0 + o.unit[k]); gl.bindTexture(q[1] === gl.SAMPLER_2D_ARRAY ? gl.TEXTURE_2D_ARRAY : gl.TEXTURE_2D, v); } }
    }
    /* tex({w,h,fmt:[internal,format,type],data,lin,mip,rep}) */
    tex(o) { const gl = this.gl, t = o.t || gl.createTexture(), T = gl.TEXTURE_2D; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(T, t); gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1); if (o.src) gl.texImage2D(T, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, o.src); else gl.texImage2D(T, 0, o.fmt[0], o.w, o.h, 0, o.fmt[1], o.fmt[2], o.data || null); gl.texParameteri(T, gl.TEXTURE_MAG_FILTER, o.lin === false ? gl.NEAREST : gl.LINEAR); gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, o.mip ? gl.LINEAR_MIPMAP_LINEAR : o.lin === false ? gl.NEAREST : gl.LINEAR); const w = o.rep ? gl.REPEAT : gl.CLAMP_TO_EDGE; gl.texParameteri(T, gl.TEXTURE_WRAP_S, w); gl.texParameteri(T, gl.TEXTURE_WRAP_T, w); if (o.mip) gl.generateMipmap(T); return t; }
    /* indexed mesh. attrs: [[size, type, norm, isInt]] interleaved */
    vao(vbo, ibo, attrs, stride, base) { const gl = this.gl, v = gl.createVertexArray(); gl.bindVertexArray(v); if (ibo) gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo); this.attrs(vbo, attrs, stride, base || 0, 0, 0); gl.bindVertexArray(null); return v; }
    attrs(buf, attrs, stride, loc, off, div) { const gl = this.gl, SZ = { [gl.FLOAT]: 4, [gl.BYTE]: 1, [gl.UNSIGNED_BYTE]: 1, [gl.HALF_FLOAT]: 2 }; gl.bindBuffer(gl.ARRAY_BUFFER, buf); for (const [n, t, nm] of attrs) { gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, n, t, !!nm, stride, off); if (div) gl.vertexAttribDivisor(loc, div); off += n * SZ[t]; loc++; } return loc; }
    buf(data, el, dyn) { const gl = this.gl, b = gl.createBuffer(), T = el ? gl.ELEMENT_ARRAY_BUFFER : gl.ARRAY_BUFFER; gl.bindVertexArray(null); gl.bindBuffer(T, b); gl.bufferData(T, data, dyn ? gl.DYNAMIC_DRAW : gl.STATIC_DRAW); return b; }
    screen() { const gl = this.gl; gl.bindVertexArray(this.quad); gl.drawArrays(gl.TRIANGLES, 0, 3); }

    /* ---- render targets ---- */
    targets(w, h, ms) {
      const gl = this.gl, R = this.rt || (this.rt = {}); if (R.w === w && R.h === h && R.ms === ms) return R; for (const k of ['c', 'd']) if (R[k]) gl.deleteRenderbuffer(R[k]); for (const k of ['f', 'rf', 'b0f', 'b1f', 'b2f']) if (R[k]) gl.deleteFramebuffer(R[k]); for (const k of ['t', 'b0', 'b1', 'b2']) if (R[k]) gl.deleteTexture(R[k]); R.w = w; R.h = h; R.ms = ms;
      const F = this.cf, n = ms ? Math.min(4, gl.getInternalformatParameter(gl.RENDERBUFFER, F[0], gl.SAMPLES)[0] || 0) : 0; this.samples = n;
      R.f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, R.f); R.c = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, R.c); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, F[0], w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.RENDERBUFFER, R.c); R.d = gl.createRenderbuffer(); gl.bindRenderbuffer(gl.RENDERBUFFER, R.d); gl.renderbufferStorageMultisample(gl.RENDERBUFFER, n, gl.DEPTH_COMPONENT24, w, h); gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, R.d); if (gl.checkFramebufferStatus(gl.FRAMEBUFFER) !== gl.FRAMEBUFFER_COMPLETE) throw new Error('render target');
      const mk = (a, b, W, H) => { R[a] = this.tex({ w: W, h: H, fmt: F }); R[b] = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, R[b]); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, R[a], 0); }; mk('t', 'rf', w, h); R.bw = Math.max(2, w >> 2); R.bh = Math.max(2, h >> 2); mk('b0', 'b0f', R.bw, R.bh); mk('b1', 'b1f', R.bw, R.bh); return R;
    }
    shadowMap(n, w) { const gl = this.gl, K = this.sms || (this.sms = {}), old = K[w || 0]; if (old && old.n === n) return old; if (old) { gl.deleteTexture(old.t); gl.deleteFramebuffer(old.f); } const t = gl.createTexture(), T = gl.TEXTURE_2D; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(T, t); gl.texStorage2D(T, 1, gl.DEPTH_COMPONENT24, n, n); gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, gl.LINEAR); gl.texParameteri(T, gl.TEXTURE_MAG_FILTER, gl.LINEAR); gl.texParameteri(T, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(T, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE); gl.texParameteri(T, gl.TEXTURE_COMPARE_MODE, gl.COMPARE_REF_TO_TEXTURE); gl.texParameteri(T, gl.TEXTURE_COMPARE_FUNC, gl.LEQUAL); const f = gl.createFramebuffer(); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, T, t, 0); gl.drawBuffers([gl.NONE]); gl.readBuffer(gl.NONE); return (K[w || 0] = { t, f, n }); }
    /* resolve, glow, tone and grade into the canvas (or a given framebuffer) */
    post(opt, out) {
      const gl = this.gl, R = this.rt, P = this.pp || (this.pp = { b: this.prog(FSQ, BLUR), f: this.prog(FSQ, POST) }); gl.bindFramebuffer(gl.READ_FRAMEBUFFER, R.f); gl.bindFramebuffer(gl.DRAW_FRAMEBUFFER, R.rf); gl.blitFramebuffer(0, 0, R.w, R.h, 0, 0, R.w, R.h, gl.COLOR_BUFFER_BIT, gl.NEAREST); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE);
      gl.viewport(0, 0, R.bw, R.bh); gl.bindFramebuffer(gl.FRAMEBUFFER, R.b0f); this.use(P.b, { uT: R.t, uD: [1 / R.w, 1 / R.h, 1, 0] }); this.screen(); for (let k = 0; k < 2; k++) { gl.bindFramebuffer(gl.FRAMEBUFFER, R.b1f); this.set({ uT: R.b0, uD: [(1 + k * 1.6) / R.bw, 0, 0, 0] }); this.screen(); gl.bindFramebuffer(gl.FRAMEBUFFER, R.b0f); this.set({ uT: R.b1, uD: [0, (1 + k * 1.6) / R.bh, 0, 0] }); this.screen(); }
      gl.bindFramebuffer(gl.FRAMEBUFFER, out ? out.f : null); gl.viewport(0, 0, out ? out.w : this.cv.width, out ? out.h : this.cv.height); this.use(P.f, { uT: R.t, uB: R.b0, uK: opt.k || [1, 0.5, 1.12, 0.35], uTint: opt.tint || [1, 1, 1], uPx: [1 / R.w, 1 / R.h] }); this.screen(); gl.enable(gl.DEPTH_TEST);
    }
    /* ---- ground materials, painted by the graphics chip once at start ---- */
    materials() {
      if (this.mats) return this.mats; const gl = this.gl, N = 512, L = 10, mk = () => { const t = gl.createTexture(), T = gl.TEXTURE_2D_ARRAY; gl.activeTexture(gl.TEXTURE0); gl.bindTexture(T, t); gl.texStorage3D(T, 10, gl.RGBA8, N, N, L); gl.texParameteri(T, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); gl.texParameteri(T, gl.TEXTURE_MAG_FILTER, gl.LINEAR); if (this.aniso) gl.texParameterf(T, this.aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4); return t; }, A = mk(), B = mk(), f = gl.createFramebuffer(), p = this.prog(FSQ, BAKE), q = this.prog(FSQ, BAKEN); gl.disable(gl.DEPTH_TEST); gl.disable(gl.BLEND); gl.disable(gl.CULL_FACE); gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.viewport(0, 0, N, N);
      this.use(p); for (let k = 0; k < L; k++) { gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, A, 0, k); this.set({ uL: k }); this.screen(); } gl.bindTexture(gl.TEXTURE_2D_ARRAY, A); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); this.use(q, { uA: A }); for (let k = 0; k < L; k++) { gl.framebufferTextureLayer(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, B, 0, k); this.set({ uL: k }); this.screen(); } gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D_ARRAY, B); gl.generateMipmap(gl.TEXTURE_2D_ARRAY); gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.deleteFramebuffer(f); return (this.mats = { a: A, n: B });
    }
  };

  const FSQ = 'out vec2 vU;void main(){vec2 p=vec2(gl_VertexID==1?3.:-1.,gl_VertexID==2?3.:-1.);vU=p*.5+.5;gl_Position=vec4(p,0.,1.);}'; S.GLSL.FSQ = FSQ;
  const BLUR = 'in vec2 vU;out vec4 o;uniform sampler2D uT;uniform vec4 uD;void main(){if(uD.z>.5){vec3 c=vec3(0.);for(int y=0;y<2;y++)for(int x=0;x<2;x++)c+=min(texture(uT,vU+(vec2(x,y)*2.-1.)*uD.xy).rgb,vec3(6.));c*=.25;float l=max(c.r,max(c.g,c.b));o=vec4(c*smoothstep(1.15,2.6,l),1.);return;}vec3 c=texture(uT,vU).rgb*.227;c+=(texture(uT,vU+uD.xy*1.385).rgb+texture(uT,vU-uD.xy*1.385).rgb)*.316;c+=(texture(uT,vU+uD.xy*3.231).rgb+texture(uT,vU-uD.xy*3.231).rgb)*.0703;o=vec4(c,1.);}';
  /* uK: exposure, glow, saturation, vignette */
  const POST = `in vec2 vU;out vec4 o;uniform sampler2D uT,uB;uniform vec4 uK;uniform vec3 uTint;uniform vec2 uPx;
vec3 aces(vec3 x){return clamp((x*(2.51*x+.03))/(x*(2.43*x+.59)+.14),0.,1.);}
void main(){vec3 c=texture(uT,vU).rgb;vec3 n=texture(uT,vU+vec2(uPx.x,0.)).rgb+texture(uT,vU-vec2(uPx.x,0.)).rgb+texture(uT,vU+vec2(0.,uPx.y)).rgb+texture(uT,vU-vec2(0.,uPx.y)).rgb;c=max(c+(c-n*.25)*.35,0.);c+=texture(uB,vU).rgb*uK.y;c=aces(c*uK.x*uTint);c=pow(c,vec3(1./2.2));float l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,uK.z);c=mix(c*c*(3.-2.*c),c,.62);
 c*=mix(vec3(.96,.97,1.04),vec3(1.03,1.,.95),l);vec2 q=vU-.5;c*=1.-uK.w*smoothstep(.18,.62,dot(q,q)*1.35);float h=fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5453);o=vec4(c+(h-.5)/255.,1.);}`;
  const BAKE = `in vec2 vU;out vec4 o;uniform int uL;
float h1(vec2 p,float s){vec3 q=fract(vec3(p.xyx)*.1031+s*.0713);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
vec2 h2(vec2 p,float s){return vec2(h1(p,s),h1(p,s+17.3));}
float vn(vec2 u,float n,float s){u*=n;vec2 i=floor(u),f=fract(u);f=f*f*f*(f*(f*6.-15.)+10.);return mix(mix(h1(mod(i,n),s),h1(mod(i+vec2(1,0),n),s),f.x),mix(h1(mod(i+vec2(0,1),n),s),h1(mod(i+vec2(1,1),n),s),f.x),f.y);}
float fbm(vec2 u,float n,float s){float a=.5,r=0.;for(int k=0;k<5;k++){r+=a*vn(u,n,s+float(k)*3.1);n*=2.;a*=.5;}return r;}
vec3 vor(vec2 u,float n,float s){u*=n;vec2 i=floor(u);float a=9.,b=9.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 c=i+vec2(x,y),w=mod(c,n);float d=length(c+h2(w,s)*.86+.07-u);if(d<a){b=a;a=d;id=h1(w,s+5.);}else b=min(b,d);}return vec3(a,b,id);}
vec2 blades(vec2 u,float n,float s,float len,float wid){vec2 g=u*n,i=floor(g);float best=0.,id=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 c=i+vec2(x,y),w=mod(c,n);float a=h1(w,s+7.)*6.283;vec2 d=g-(c+h2(w,s)),r=vec2(cos(a),sin(a));float t=clamp(dot(d,r),-len,len);float q=1.-length(d-r*t)/(wid*(1.-.7*abs(t)/len));if(q>best){best=q;id=h1(w,s+3.);}}return vec2(best,id);}
void main(){vec2 u=vU;float a=fbm(u,4.,1.),b=fbm(u,9.,40.),f=fbm(u,48.,80.);vec3 c;float h=.5;
 if(uL==0||uL==1){vec3 d=uL==0?vec3(.215,.30,.105):vec3(.44,.36,.19),m=uL==0?vec3(.33,.42,.16):vec3(.58,.50,.32),l=uL==0?vec3(.50,.565,.25):vec3(.74,.66,.45);c=mix(d,m,a*1.1);h=.25+a*.2;for(int k=0;k<6;k++){vec2 q=blades(u,46.+float(k)*11.,float(k)*13.+float(uL)*50.,.50,.19);float w=smoothstep(.0,.45,q.x)*.72;vec3 t=mix(m,l,q.y);if(q.y>.86)t=mix(t,uL==0?vec3(.62,.60,.28):vec3(.55,.52,.25),.6);c=mix(c,t*(.72+.36*q.x),w*.8);h=mix(h,.35+.1*float(k)*.6+.3*q.x,w);}c*=.86+.3*b;}
 else if(uL==2){c=mix(vec3(.36,.245,.15),vec3(.50,.36,.225),b);float r=vor(u,30.,3.).x;c*=.8+.35*f+.1*r;h=f*.6+.3*(1.-r);vec2 q=blades(u,40.,9.,.4,.12);c=mix(c,vec3(.55,.47,.26),smoothstep(.2,.6,q.x)*step(.6,q.y)*.7);}
 else if(uL==3){c=mix(vec3(.17,.165,.075),vec3(.29,.25,.12),a);h=.2+.2*a;for(int k=0;k<5;k++){vec2 q=blades(u,22.+float(k)*8.,float(k)*11.+300.,.34,.26);float w=smoothstep(.05,.4,q.x);vec3 t=q.y<.4?vec3(.27,.31,.12):q.y<.7?vec3(.38,.29,.14):vec3(.44,.37,.18);c=mix(c,t*(.65+.45*q.x),w*.75);h=mix(h,.3+.4*q.x,w);}}
 else if(uL==4){vec3 v=vor(u+vec2(b,a)*.05,7.,1.),w=vor(u+vec2(f)*.02,19.,8.);float cr=smoothstep(.0,.16,v.y-v.x),c2=smoothstep(.0,.2,w.y-w.x);c=mix(vec3(.40,.355,.29),vec3(.60,.545,.455),v.z*.6+b*.5);c*=.62+.38*cr;c*=.8+.2*c2;c*=.8+.42*f;c=mix(c,vec3(.36,.39,.2),smoothstep(.55,.75,a)*.45);h=(.35+.5*v.z)*cr+.15*c2+.15*f;}
 else if(uL==5){float w=sin((u.y*24.+a*3.+sin(u.x*12.566+b*4.)*.35)*6.2831853)*.5+.5;c=mix(vec3(.76,.61,.385),vec3(.89,.75,.50),w*.6+b*.4);c*=.9+.18*f;h=w*.55+f*.25;}
 else if(uL==6){vec3 v=vor(u+b*.04,13.,4.);c=mix(vec3(.23,.19,.115),vec3(.36,.31,.19),b);c*=.8+.3*f;c=mix(c,vec3(.25,.31,.13),smoothstep(.5,.7,a)*.7);h=.3+.4*smoothstep(0.,.3,v.y-v.x)*b;}
 else if(uL==7){c=mix(vec3(.80,.84,.90),vec3(.97,.98,1.),a);h=a*.7+f*.2;}
 else if(uL==8){float st=smoothstep(.62,.5,vor(u,40.,6.).x*1.4);c=mix(vec3(.55,.42,.27),vec3(.72,.58,.39),b);c*=.86+.26*f;c=mix(c,c*1.18,st*.35);h=.4+.25*f+.2*st;}
 else{vec3 v=vor(u,22.,2.);float p=smoothstep(.55,.2,v.x);c=mix(vec3(.62,.54,.38),vec3(.76,.67,.49),b);c=mix(c,mix(vec3(.45,.42,.37),vec3(.74,.70,.62),v.z),p*step(.45,v.z)*.85);c*=.86+.25*f;h=.3+.5*p*step(.45,v.z)+.1*f;}
 o=vec4(clamp(c,0.,1.),clamp(h,0.,1.));}`;
  const BAKEN = 'in vec2 vU;out vec4 o;uniform sampler2DArray uA;uniform int uL;float H(vec2 d){return textureLod(uA,vec3(fract(vU+d/512.),float(uL)),0.).a;}void main(){float x=H(vec2(1,0))-H(vec2(-1,0)),y=H(vec2(0,1))-H(vec2(0,-1));float m=0.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++)m+=H(vec2(i,j)*3.);float ao=clamp(1.-(m/9.-H(vec2(0)))*1.8,.35,1.);o=vec4(clamp(vec2(-x,-y)*1.5+.5,0.,1.),ao,H(vec2(0)));}';
  (S.WARM = S.WARM || []).push(() => [[FSQ, BLUR], [FSQ, POST], [FSQ, BAKE], [FSQ, BAKEN]]);
})();
