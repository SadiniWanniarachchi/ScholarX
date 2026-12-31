// 1. Each key frame is a path-traced photo of the room plus its depth. A fine grid is pushed out to that depth,
//    so the photo can be looked at from a slightly different place.
export const warpVertex = /* glsl */ `
precision highp float;
uniform sampler2D depthMap; uniform vec3 eye; uniform mat3 basis; uniform vec2 lens; uniform vec2 range; uniform mat4 toView;
out vec2 vUv; out vec2 vZ; // depth in the photo, depth on screen
void main(){
  vUv = position.xy;
  ivec2 size = textureSize(depthMap, 0);
  vec2 c = clamp(vUv, 0., 1.);
  ivec2 q = min(ivec2(c * vec2(size)), size - 1);
  float inv = mix(range.y, range.x, texelFetch(depthMap, q, 0).r);
  vec2 xy = (vUv * 2. - 1.) * lens;
  vec3 world = eye + basis * vec3(xy, -1.) / inv;
  gl_Position = toView * vec4(world, 1.);
  vZ = vec2(1. / inv, gl_Position.w);
}`;
export const warpFragment = /* glsl */ `
precision highp float;
uniform sampler2D photo; uniform sampler2D depthMap; uniform float unit, exact; // photo area under one screen pixel when nothing is stretched; 1 = seen from where it was taken
in vec2 vUv; in vec2 vZ; out vec4 o;
void main(){
  vec2 c = clamp(vUv, .0006, .9994);
  float r = clamp(vZ.y / vZ.x, .55, 1.8);
  float area = abs(dFdx(vUv.x) * dFdy(vUv.y) - dFdx(vUv.y) * dFdy(vUv.x)) / (unit * r * r);
  float sure = max(exact, texture(depthMap, c).g * smoothstep(.10, .45, area));
  vec2 edge = .5 - abs(vUv - .5); // trust a photo less towards its own border, so no seam shows where it ends
  sure *= smoothstep(-.001, .07, edge.x) * smoothstep(-.001, .07, edge.y);
  // Where something near hid the view from both photos, continue the background instead of smearing the object
  if (sure < .98){
  vec2 px = 2.5 / vec2(textureSize(depthMap, 0));
  vec2 g = vec2(texture(depthMap, c + vec2(px.x, 0.)).r - texture(depthMap, c - vec2(px.x, 0.)).r, texture(depthMap, c + vec2(0., px.y)).r - texture(depthMap, c - vec2(0., px.y)).r);
  float l = length(g);
  if (l > .012) c -= g / l * px * 1.8 * (1. - sure);
  }
  o = vec4(texture(photo, clamp(c, .0006, .9994)).rgb, max(sure, .004));
}`;

// 2. The two nearest views are joined, then the living things are added: rain on the glass, sun rays, lamp glow, torch, film grain.
export const joinVertex = /* glsl */ `out vec2 vUv; void main(){ vUv = position.xy * .5 + .5; gl_Position = vec4(position.xy, 0., 1.); }`;
export const joinFragment = /* glsl */ `
precision highp float;
uniform sampler2D a, b, za, zb, city; uniform float pane; // phones: the view outside, photographed without the window
uniform float line, open, edge, solo; // phones: where the words begin, how softly the page begins, only one photo in use
uniform float soft, wet, fall, sky, bare; uniform vec3 expo, sunAt; // phones: focus, water shadows, lamp falloff, how much sunrise, exposure and tint, where the sun is
uniform float t, time, lamp, torchOn, rain, sun, dim, side, tall, live, aspect;
uniform vec2 torch, nf, lampAt; uniform float lampSize;
uniform vec3 eye, ax, ay, az; // camera basis scaled so that world ray = az + ndc.x*ax + ndc.y*ay
in vec2 vUv; out vec4 o;

float h1(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
vec2 h2(vec2 p){ float n = h1(p); return vec2(n, h1(p + n + 7.1)); }
float metres(float z){ float n = nf.x, f = nf.y; return 2. * n * f / (f + n - (z * 2. - 1.) * (f - n)); }

// Window opening: centre .95, width 1.75, sill .55, spring of the arch 2.425
float opening(vec2 p){
  p.x -= .95; float r = .875;
  float d = p.y > 2.425 ? length(p - vec2(0., 2.425)) - r : abs(p.x) - r;
  return smoothstep(.012, -.012, max(d, .55 - p.y));
}
float bars(vec2 p){
  float x = abs(fract((p.x - .075) / .4375 + .5) - .5) * .4375;
  float z = p.y < 2.45 ? abs(fract((p.y - .55) / .375 + .5) - .5) * .375 : 1.;
  return smoothstep(.010, .022, min(x, z));
}

// Drops that sit on the pane and drops that run down it. Returns refraction offset (xy) and presence (z).
vec3 drops(vec2 p, float size, float speed, float keep){
  vec2 g = p / vec2(size, size * (speed > 0. ? 5. : 1.));
  float col = floor(g.x);
  if (speed > 0.) g.y += time * speed * (.6 + .8 * h1(vec2(col, 3.))) + h1(vec2(col, 9.)) * 9.;
  vec2 id = floor(g); vec2 f = fract(g); vec2 r = h2(id + size * 91.);
  if (r.x > keep) return vec3(0.);
  vec2 c = vec2(.28 + .44 * r.y, speed > 0. ? .16 : .3 + .4 * h1(id + 2.));
  if (speed > 0.) c.x += sin(f.y * 9. + r.y * 40. + g.y) * .05;
  vec2 d = (f - c) * vec2(1., speed > 0. ? 5. : 1.);
  float rad = speed > 0. ? .17 + .1 * r.y : (.12 + .2 * r.y) * (.55 + .45 * sin(time * .25 + r.y * 30.));
  float l = length(d * vec2(1., d.y > 0. ? .72 : 1.));
  float on = smoothstep(rad, rad * .7, l);
  vec3 v = vec3(d / rad * on, on);
  if (speed > 0. && f.y > c.y){ // the wet trail it leaves
    float w = smoothstep(.10, .02, abs(f.x - c.x)) * (1. - (f.y - c.y) / .84);
    float beads = smoothstep(.55, .9, h1(vec2(floor(f.y * 26.), col + id.y)));
    v += vec3((f.x - c.x) * 6., 0., 1.) * w * (.18 + .5 * beads) * (1. - on);
  }
  return v;
}

float trust = 1.; // how much of what we see here a photo really saw
vec4 view(vec2 uv, float k, out float depth){
  if (solo > .5){ depth = texture(za, uv).r; return vec4(texture(a, uv).rgb, 1.); }
  vec4 A = texture(a, uv), B = texture(b, uv);
  float da = texture(za, uv).r, db = texture(zb, uv).r;
  float ma = metres(da), mb = metres(db);
  float s = smoothstep(.18, .82, k); // mostly one photo at a time, the other fills what it cannot see
  float wa = A.a * max(1. - s, .015), wb = B.a * max(s, .015);
  if (torchOn > .5){ wa = 1. - k; wb = k; }
  if (A.a > .3 && B.a > .3){ float r = ma / mb; wa *= r > 1.10 ? .12 : 1.; wb *= r < .91 ? .12 : 1.; }
  float w = wa + wb + 1e-6;
  depth = wb > wa ? db : da; trust = (A.a * wa + B.a * wb) / w;
  return vec4((A.rgb * wa + B.rgb * wb) / w, 1.);
}

void main(){
  vec2 ndc = vUv * 2. - 1.;
  float k = t, shine = 0., gloom = 1.;
  if (torchOn > .5){ // same camera, lamp off and lamp on: the pointer is a torch until the lamp is lit
    vec2 d = (vUv - torch) * vec2(aspect, 1.);
    float beam = smoothstep(tall > .5 ? .25 : .34, .02, length(d) + .012 * sin(atan(d.y, d.x) * 5.)) * .92;
    if (tall > .5) shine = beam * (1. - lamp); // a finger hides a lot, so the torch is stronger on phones
    k = clamp(max(lamp, beam), 0., 1.);
    if (tall > .5) gloom = mix(.5, 1., k); // small screens: a clear difference between on and off
  }
  float z; vec3 c = view(vUv, k, z).rgb; float seen = trust;
  if (soft > .0006){ // the lens finds its focus as a page arrives: a disc of samples, turned at every pixel so it reads as film and not as a pattern
    float a0 = h1(gl_FragCoord.xy) * 6.2832; vec3 acc = c * c; float zz;
    for (float i = 1.; i < 11.; i++){
      float r = sqrt(i / 10.), an = a0 + i * 2.39996;
      vec3 q = view(clamp(vUv + vec2(cos(an) / aspect, sin(an)) * r * soft, .001, .999), k, zz).rgb; acc += q * q;
    }
    c = sqrt(acc / 11.);
  }
  c = (1. - pow(1. - c, vec3(1. + shine * 1.6))) * gloom; float dist = metres(z);
  vec3 ray = az + ndc.x * ax + ndc.y * ay; // z component along the view is 1

  // Behind the panes the camera sees the real outside, so nothing smears round the window bars while it walks
  if (pane > .5 && ray.y > .05){
    float at = (2.45 - eye.y) / ray.y; vec2 p = (eye + ray * at).xz;
    float g = opening(p) * bars(p);
    if (g > .01 && (dist > at + .05 || seen < .3)){
      c = mix(c, texture(city, vec2(ray.x / .30, ray.z / .55) / ray.y * .5 + .5).rgb * .96 * gloom, g);
      if (g > .5) dist = 45.;
    }
  }

  if (ray.y > .05 && rain > .001){
    float at = (2.45 - eye.y) / ray.y;
    if (at > .1 && dist > at + 1.5){
      vec2 p = (eye + ray * at).xz;
      float inside = opening(p);
      if (inside > .01){
        float near = smoothstep(4.6, 1.2, at);
        vec3 w = drops(p, .034, .55, .62) + drops(p + .37, .052, .38, .5) + drops(p * 1.03, .014, 0., .5) + drops(p + 1.7, .023, 0., .42);
        w *= rain * inside;
        float zz; vec2 off = clamp(w.xy, -1.5, 1.5) * vec2(-.030, -.045) * mix(.5, 1., near);
        vec3 r = view(clamp(vUv + off, .002, .998), k, zz).rgb;
        if (metres(zz) > at + 1.5) c = mix(c, r * 1.12 + .02, clamp(w.z, 0., 1.));
        c += vec3(.55, .62, .75) * smoothstep(.45, 1., w.y) * clamp(w.z, 0., 1.) * .10;
        // rain falling outside
        for (float i = 0.; i < 3.; i++){
          vec2 q = vec2((p.x + p.y * .06) * (34. + i * 21.), p.y * (1.5 + i * .5) + time * (5.2 - i));
          vec2 id = floor(q); float r1 = h1(id + i * 17.);
          c += vec3(.34, .42, .56) * step(.80, r1) * smoothstep(.5, .0, abs(fract(q.x) - .5) * 3.2) * smoothstep(0., .6, fract(q.y)) * smoothstep(1., .8, fract(q.y)) * .085 * rain * inside;
        }
      }
    }
  }

  if (tall > .5){
    vec3 at = eye + ray * dist;
    // One exposure for the whole night: paper close to the lamp is held back, dark corners are lifted, and light falls off away from the lamp
    c *= expo * mix(1., .50, fall * smoothstep(.22, .80, length((vUv - vec2(.52, .70)) * vec2(aspect * 1.25, 1.))));
    // Rain runs down the window, and its shadows run over whatever lies on the desk
    if (wet > .01 && at.y < 1.9){
      vec2 q = at.xy * vec2(15., 11.) + vec2(sin(at.y * 21.) * .25, time * .42);
      vec2 i = floor(q), f = fract(q); f = f * f * (3. - 2. * f);
      float n = mix(mix(h1(i), h1(i + vec2(1., 0.)), f.x), mix(h1(i + vec2(0., 1.)), h1(i + 1.), f.x), f.y);
      c *= 1. + wet * (n - .5) * smoothstep(.70, .76, at.z);
    }
    // A lamp is never perfectly still
    c *= 1. + .022 * (sin(time * 1.7) * .6 + sin(time * 2.9 + 1.) * .4) * live * smoothstep(.02, .20, c.r - c.b) * (1. - sun);
  }

  // Early sun through the panes
  float core = 0.;
  if (sun > .002){
    vec3 s = normalize(sunAt);
    if (sky > .001){ // the sun itself climbs from behind the skyline
      vec3 g = normalize(ray); float close = max(dot(g, s), 0.); float out_ = step(30., dist);
      float open_ = out_ * smoothstep(.50, .66, c.g);
      float disc = smoothstep(.99885, .99925, close); core = max(disc * open_, pow(close, 900.) * .8 * open_);
      c = mix(c, vec3(1., .95, .80), disc * open_ * sky);
      c += (vec3(1., .74, .40) * pow(close, 420.) * .70 * mix(.35, 1., open_) + vec3(1., .50, .20) * pow(close, 46.) * .34) * out_ * sky;
    }
    float len = min(dist, 6.5); float step_ = len / 11.; float j = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(.06711056, .00583715)))); if (tall > .5) j = fract(j + floor(time * 24.) * .618034); float acc = 0.;
    for (float i = 0.; i < 11.; i++){
      vec3 p = eye + ray * (i + j) * step_;
      if (p.y > 2.15) continue;
      vec2 w = (p + s * (2.15 - p.y) / s.y).xz;
      acc += opening(w) * mix(bars(w), 1., sky) * (.75 + .25 * sin(p.x * 5. + p.z * 7. + time * .3));
    }
    float look = max(dot(normalize(ray), s), 0.); float toward = look * look * look * look * look;
    vec3 glow = vec3(1., .58, .26) * acc / 11. * len * (.030 + .17 * toward) + vec3(1., .55, .22) * pow(look, 60.) * .42;
    c = 1. - (1. - min(c, 1.)) * (1. - clamp(glow * sun, 0., .8));
  }

  if (sky > .001){ c = min(c, vec3(1., mix(.90, .965, core), mix(.80, .85, core))); c.b = max(c.b, c.g * .76 * smoothstep(.56, .84, c.g)); } // the brightest light stays warm white instead of turning green

  // Air around the lamp
  if (lampSize > 0.){
    vec2 d = (vUv - lampAt) * vec2(aspect, 1.);
    float g = exp(-dot(d, d) / (lampSize * lampSize)) * .20 + exp(-length(d) / (lampSize * 2.4)) * .10;
    float on = torchOn > .5 ? lamp : 1.;
    c += vec3(1., .62, .28) * g * on * (1. + .05 * sin(time * 13.) * sin(time * 7.3)) * (1. - sun);
  }

  // Quiet the side that carries the words
  float x = vUv.x;
  if (tall > .5){
    // While the camera walks, what lies below the desk top stays in the dark
    vec3 spot = eye + ray * dist; // not beyond the window, where the city lies lower than the desk
    float under = (1. - smoothstep(.50, .75, spot.z)) * (1. - smoothstep(1.9, 2.3, spot.y)) * smoothstep(0., .22, open);
    c = mix(c, vec3(.047, .031, .024), under * .45 * (1. - bare));
    float low = 1. - smoothstep(line - .06, line + .15, vUv.y);
    c = mix(c, vec3(.047, .031, .024), max(low * .90 * (1. - max(open, bare) * .92), dim));
    c = mix(c, vec3(.047, .031, .024), (1. - smoothstep(.0, .16, vUv.y)) * .8 * (1. - bare));
    c *= 1. - .55 * smoothstep(.87, 1., vUv.y);
  } else {
    float left = (1. - smoothstep(.16, .70, x)) * max(-side, 0.), right = smoothstep(.30, .84, x) * max(side, 0.);
    c = mix(c, vec3(.028, .020, .016), max((left + right) * .87, dim));
    c *= 1. - .42 * smoothstep(.82, 1., vUv.y);
  }
  vec2 v = ndc * vec2(.82, .9); c *= 1. - .28 * dot(v, v) * .5;
  c += (h1(gl_FragCoord.xy + fract(time * .713 * live) * 97.) - .5) * .028;
  o = vec4(c, edge > 0. ? smoothstep(0., edge, 1. - vUv.y) : 1.);
  gl_FragDepth = z;
}`;

// 3. Dust in the light, and steam above the tea
export const moteVertex = /* glsl */ `
precision highp float;
attribute vec4 seed; uniform float time, px, sun, kick; varying float vA;
void main(){
  vec3 p = position;
  p += vec3(sin(time * .11 + seed.x * 40.), cos(time * .09 + seed.y * 40.), sin(time * .13 + seed.z * 40.)) * (.07 + .10 * seed.w);
  p.z += mod(time * .012 * (seed.w - .4), 1.) * .3 + kick * (.05 + .09 * seed.w);
  vec4 v = modelViewMatrix * vec4(p, 1.);
  gl_Position = projectionMatrix * v;
  float d = -v.z;
  gl_PointSize = clamp(px * (.0016 + .0022 * seed.w) / d, 1., 26.) * (d < .5 ? 1.6 : 1.);
  float lamp = exp(-dot((p - vec3(.72, .5, 1.0)) * vec3(1.1, 1.3, 1.5), (p - vec3(.72, .5, 1.0)) * vec3(1.1, 1.3, 1.5)) * 2.2);
  vec3 s = normalize(vec3(.36, 1., .215)); vec2 w = (p + s * (2.15 - p.y) / s.y).xz - vec2(.95, 1.9);
  float beam = smoothstep(1.5, .3, length(w * vec2(1.6, 1.)));
  vA = mix(lamp * 1.0 + .05, beam * .9 + .06, sun) * (.35 + .65 * sin(time * (.5 + seed.y) + seed.x * 60.) * .5 + .3) * smoothstep(.12, .4, d);
}`;
export const moteFragment = /* glsl */ `
precision highp float; varying float vA; uniform float on;
void main(){ vec2 d = gl_PointCoord - .5; float a = smoothstep(.5, .05, length(d)); gl_FragColor = vec4(vec3(1., .76, .46) * a * vA * .55 * on, 1.); }`;
export const steamVertex = /* glsl */ `
varying vec2 vUv; uniform vec3 right; uniform float kick; void main(){ vUv = uv; vec3 p = vec3(1.31, .72, .865) + right * (position.x * .075 + kick * .05 * uv.y * uv.y) + vec3(0., 0., position.y * .20 * (1. - abs(kick) * .25) + .10); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.); }`;
export const steamFragment = /* glsl */ `
precision highp float; varying vec2 vUv; uniform float time, on;
float h(vec2 p){ p = fract(p * vec2(123.34, 456.21)); p += dot(p, p + 45.32); return fract(p.x * p.y); }
float n(vec2 p){ vec2 i = floor(p), f = fract(p); f = f * f * (3. - 2. * f); return mix(mix(h(i), h(i + vec2(1., 0.)), f.x), mix(h(i + vec2(0., 1.)), h(i + vec2(1., 1.)), f.x), f.y); }
void main(){
  vec2 p = vUv; p.x += (n(vec2(p.y * 2.6 - time * .34, time * .1)) - .5) * .55 * p.y;
  float w = n(vec2(p.x * 7., p.y * 3.2 - time * .5)) * n(vec2(p.x * 13. + 4., p.y * 5. - time * .8));
  float a = smoothstep(.16, .5, w) * smoothstep(.34, .0, abs(p.x - .5)) * smoothstep(0., .14, p.y) * smoothstep(1., .35, p.y);
  gl_FragColor = vec4(vec3(1., .86, .70) * a * .26 * on, 1.);
}`;
// The globe turns inside its own photograph: map colours x the light that fell on a plain white globe
export const globeFragment = /* glsl */ `
precision highp float;
uniform sampler2D photo, clay, map; uniform mat3 basis, turn; uniform vec3 eye, centre; uniform vec2 lens; uniform float radius, amount; uniform vec4 pin; uniform float time;
in vec2 vUv; out vec4 o;
vec3 lin(vec3 c){ return pow(c, vec3(2.2)); }
void main(){
  vec3 base = texture(photo, vUv).rgb; vec4 k = texture(clay, vUv);
  vec3 d = normalize(basis * vec3((vUv * 2. - 1.) * lens, -1.)); vec3 q = eye - centre; float b = dot(q, d), c = dot(q, q) - radius * radius, h = b * b - c;
  o = vec4(base, 1.);
  if (h > 0. && k.a > .01){
    vec3 n = transpose(turn) * ((q + d * (-b - sqrt(h))) / radius);
    float lon = atan(n.y, n.x), lat = asin(clamp(n.z, -1., 1.));
    vec2 m = vec2(lon / 6.2831853 + .5, lat / 3.14159265 + .5);
    vec3 ink = textureLod(map, m, 0.).rgb;
    if (pin.w > .01){ float a = length(n - normalize(pin.xyz)); float ring = smoothstep(.012, .0, abs(a - (.075 + .03 * sin(time * 2.4)))) ; ink = mix(ink, vec3(.93, .16, .07), max(1. - smoothstep(.030, .038, a), ring * .8) * pin.w); }
    vec3 lit = pow(lin(k.rgb) / .60 * lin(ink) * 1.05 + max(lin(k.rgb) - .72, 0.) * .8, vec3(1. / 2.2));
    o.rgb = mix(base, lit, k.a * amount);
  }
}`;
