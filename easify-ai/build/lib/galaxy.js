// Quiet deep-space backdrop for dark scenes: faint brand-hued nebula, a soft galactic band with dust lanes,
// three parallax star layers and a few far, out-of-focus dark-glass shapes catching rim light.
// One WebGL2 fragment shader, fully deterministic from t (hash-based, no Math.random).
// Usage: const sky = createGalaxy(canvas, { cx, cy, quietRx, quietRy, hz }); sky.draw(t, { cam, swell })
window.createGalaxy = function (canvas, opt = {}) {
  const o = Object.assign({ cx: 960, cy: 540, quietRx: 560, quietRy: 430, hz: 1080 }, opt)
  const gl = canvas.getContext('webgl2', { preserveDrawingBuffer: true, antialias: false, premultipliedAlpha: false })
  const vs = `#version 300 es
  in vec2 p; void main() { gl_Position = vec4(p, 0., 1.); }`
  const fs = `#version 300 es
  precision highp float;
  uniform vec2 uRes, uC, uQ;
  uniform float uT, uCam, uSwell, uHz, uNeb, uStars, uFade;
  out vec4 outC;

  float h21(vec2 p) { vec3 q = fract(vec3(p.xyx) * .1031); q += dot(q, q.yzx + 33.33); return fract((q.x + q.y) * q.z); }
  vec2 h22(vec2 p) { vec3 q = fract(vec3(p.xyx) * vec3(.1031, .1030, .0973)); q += dot(q, q.yzx + 33.33); return fract((q.xx + q.yz) * q.zy); }
  float vnoise(vec2 p) {
    vec2 i = floor(p), f = fract(p); vec2 u = f * f * (3. - 2. * f);
    return mix(mix(h21(i), h21(i + vec2(1, 0)), u.x), mix(h21(i + vec2(0, 1)), h21(i + vec2(1, 1)), u.x), u.y);
  }
  float fbm(vec2 p) {
    float a = .5, s = 0.; mat2 r = mat2(.8, -.6, .6, .8);
    for (int i = 0; i < 5; i++) { s += a * vnoise(p); p = r * p * 2.03 + 11.7; a *= .5; }
    return s;
  }
  const vec3 ROSE = vec3(.89, .35, .42), BLUE = vec3(.44, .60, .76), YEL = vec3(.95, .79, .30), MAUVE = vec3(.69, .48, .61);

  // Out-of-focus glass arc: returns rim light; writes body coverage and a refraction offset.
  float glassArc(vec2 p, vec2 c, float R, float w, float blur, float a0, float a1, inout float body, inout vec2 disp, out float ang) {
    vec2 d = p - c; float r = length(d);
    ang = atan(d.y, d.x);
    float am = smoothstep(a0 - .25, a0 + .25, ang) * (1. - smoothstep(a1 - .25, a1 + .25, ang));
    float sd = abs(r - R) - w;
    float b = (1. - smoothstep(-blur, blur, sd)) * am;
    vec2 n = d / max(r, 1e-4) * sign(r - R);
    float rim = exp(-pow((sd + blur * .15) / (blur * .55), 2.)) * am;
    float facing = pow(clamp(.5 + .5 * dot(n, normalize(vec2(-.45, -1.))), 0., 1.), 3.);
    body = max(body, b);
    disp += n * b * clamp(-sd / w, 0., 1.) * .035;
    return rim * (.25 + .75 * facing);
  }

  float stars(vec2 p, float cell, float dens, float sd, float tw, out vec3 tint) {
    vec2 g = p / cell, id = floor(g), f = fract(g);
    float r = h21(id + sd);
    tint = vec3(1);
    if (r > dens) return 0.;
    vec2 sp = .2 + .6 * h22(id * 1.37 + sd);
    float dpx = length((f - sp) * cell);
    float m = h21(id + sd * 3.1 + 7.);
    float b = pow(m, 7.);
    float size = .55 + 1.1 * b;
    float k = .5 + .5 * sin(uT * (.7 + 1.6 * r) + r * 70.);
    float hue = h21(id + 2.7 * sd);
    tint = hue < .25 ? mix(vec3(1), BLUE, .35) : hue > .85 ? mix(vec3(1), YEL, .3) : vec3(1);
    return (.12 + .88 * b) * exp(-dpx * dpx / (size * size)) * (1. - tw + tw * k);
  }

  void main() {
    vec2 px = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y);
    float floorK = 1.;
    if (px.y > uHz) { floorK = .16 * exp(-(px.y - uHz) / 110.); px.y = 2. * uHz - px.y; }

    // Quiet zone around the hero (also keeps the visor clean).
    float qd = length((px - uC) / uQ);
    float quiet = smoothstep(.5, 1.3, qd);

    vec2 uv = (px - uC) / uRes.y;

    // Far glass shapes (parallax: they sit nearer than the nebula).
    vec2 gp = uv / (1. + (uCam - 1.) * .9) + vec2(uT * .0016, -uT * .0006);
    float body = 0.; vec2 disp = vec2(0); float a1, a2, a3;
    float rim1 = glassArc(gp, vec2(-.78, -.62), .62, .055, .045, -.35, 2.1, body, disp, a1);
    float rim2 = glassArc(gp, vec2(1.02, -.36), .40, .045, .075, 1.95, 3.9, body, disp, a2);
    float rim3 = glassArc(gp, vec2(.70, -.42), 0., .15, .035, -3.3, 3.3, body, disp, a3);

    // Nebula + galactic band.
    vec2 q = uv / (1. + (uCam - 1.) * .55) + vec2(uT * .0035, uT * .0012) + disp;
    vec2 w = vec2(fbm(q * 1.5 + vec2(1.7, 9.2) + uT * .012), fbm(q * 1.5 + vec2(8.3, 2.8) - uT * .009));
    float n = fbm(q * 2.1 + w * 1.3);
    float cloud = smoothstep(.42, .92, n);
    mat2 rot = mat2(.948, .317, -.317, .948);
    vec2 r = rot * q;
    float band = exp(-pow((r.y + .16 + .10 * (w.y - .5)) / .22, 2.));
    float lanes = smoothstep(.40, .70, fbm(r * vec2(2.6, 8.5) + w * 1.6));
    float hx = q.x * .85 + (w.x - .5) * .9;
    vec3 col = mix(ROSE, MAUVE, smoothstep(-.85, -.25, hx));
    col = mix(col, BLUE, smoothstep(-.05, .65, hx));
    col = mix(col, YEL, smoothstep(.62, .9, fbm(q * 1.2 + 4.1)) * .55);
    float neb = cloud * .55 + band * (.35 + .65 * n) * (1. - .7 * lanes);
    float I = .17 * (1. + uSwell * .45) * uNeb;
    vec3 c = col * neb * I * mix(.14, 1., quiet);
    // band core: a touch of warm white
    c += vec3(1., .95, .9) * band * smoothstep(.45, .8, n) * (1. - lanes) * .04 * quiet * uNeb;

    // Base: deep midnight, very slightly lifted toward the top.
    vec3 base = mix(vec3(.022, .024, .036), vec3(.030, .032, .050), smoothstep(1., 0., px.y / uRes.y));
    c += base;

    // Dark glass: absorbs a little of what is behind, tints, and catches a rim of light.
    c = mix(c, c * .75 + vec3(.004, .005, .008), body * .6);
    vec3 t1 = mix(YEL, mix(ROSE, BLUE, smoothstep(.6, 1.6, a1)), smoothstep(-.2, .6, a1));
    vec3 t2 = mix(BLUE, MAUVE, smoothstep(2.4, 3.6, a2));
    vec3 rimC = (t1 * .6 + .4) * rim1 * .10 + (t2 * .6 + .4) * rim2 * .085 + (ROSE * .5 + .5) * rim3 * .07;
    c += rimC * (1. + uSwell * .8) * mix(.3, 1., quiet);

    // Stars: three depths, parallax with the push-in and a slow drift.
    vec2 sp0 = px - uC; vec3 tn; float s = 0.; vec3 sc = vec3(0);
    float z;
    z = 1. + (uCam - 1.) * .25; float s1 = stars(sp0 / z + vec2(uT * 1.2, uT * .3) + uC, 7., .30, 1., .3, tn); sc += tn * s1 * .55;
    z = 1. + (uCam - 1.) * .8;  float s2 = stars(sp0 / z + vec2(uT * 2.6, uT * .6) + uC + 300., 19., .22, 9., .5, tn); sc += tn * s2 * .75;
    z = 1. + (uCam - 1.) * 1.8; float s3 = stars(sp0 / z + vec2(uT * 5., uT * 1.1) + uC + 900., 55., .16, 23., .6, tn); sc += tn * s3 * .9;
    float sMask = smoothstep(.62, 1.15, qd) * (1. - body * .5) * (.7 + .3 * clamp(neb * 2., 0., 1.));
    c += sc * sMask * .75 * uStars;

    c *= floorK * uFade;
    // triangular dither, ±1.5 LSB: keeps the dark gradient smooth (no steps) through 8-bit and the H.264 encode
    vec2 dq = gl_FragCoord.xy + floor(uT * 30.) * 17.31;
    c += (h21(dq) + h21(dq + 71.3) - 1.) * 1.5 / 255.;
    outC = vec4(c, 1.);
  }`
  const sh = (type, src) => {
    const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s)
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(s))
    return s
  }
  const prog = gl.createProgram()
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, vs)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, fs)); gl.linkProgram(prog)
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(prog))
  gl.useProgram(prog)
  const buf = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(prog, 'p'); gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  const U = n => gl.getUniformLocation(prog, n)
  const u = { res: U('uRes'), c: U('uC'), q: U('uQ'), t: U('uT'), cam: U('uCam'), swell: U('uSwell'), hz: U('uHz'), neb: U('uNeb'), stars: U('uStars'), fade: U('uFade') }
  gl.viewport(0, 0, canvas.width, canvas.height)
  return {
    draw(t, { cam = 1, swell = 0, hz = o.hz, fade = 1 } = {}) {
      gl.useProgram(prog); gl.uniform1f(u.neb, o.neb ?? 1); gl.uniform1f(u.stars, o.stars ?? 1); gl.uniform1f(u.fade, fade)
      gl.uniform2f(u.res, canvas.width, canvas.height)
      gl.uniform2f(u.c, o.cx, o.cy); gl.uniform2f(u.q, o.quietRx, o.quietRy)
      gl.uniform1f(u.t, t); gl.uniform1f(u.cam, cam); gl.uniform1f(u.swell, swell); gl.uniform1f(u.hz, hz)
      gl.drawArrays(gl.TRIANGLES, 0, 3)
      gl.finish()
    },
  }
}
