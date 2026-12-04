// Hero water: a still sea gradient blooms in, then the net of light that plays on
// things just under a sunlit surface (caustics) fades in over the open water.
// Both sit behind the page and scroll away with the hero, so the light is left
// at the surface as the visitor goes deeper.
// The caustics are drawn at half resolution in WebGL and only run while the hero
// is on screen. Under reduced motion one frame is drawn and nothing moves.

const VERT = `attribute vec2 p; void main(){ gl_Position = vec4(p, 0., 1.); }`;

// Caustic lines are the edges between cells of a moving cellular (Voronoi) pattern.
// Two layers at different scales and speeds, slightly warped, read as light
// focused by a rippling surface.
const FRAG = `precision mediump float;
uniform vec2 res; uniform float t;
vec2 hash(vec2 p){ p = vec2(dot(p, vec2(127.1, 311.7)), dot(p, vec2(269.5, 183.3))); return fract(sin(p) * 43758.5453); }
float edge(vec2 uv, float speed){
  vec2 g = floor(uv), f = fract(uv);
  float d1 = 8., d2 = 8.;
  for (int y = -1; y <= 1; y++) for (int x = -1; x <= 1; x++) {
    vec2 o = vec2(float(x), float(y));
    vec2 h = hash(g + o);
    vec2 pt = o + .5 + .42 * sin(t * speed + 6.2831 * h);
    float d = length(pt - f);
    if (d < d1) { d2 = d1; d1 = d; } else if (d < d2) { d2 = d; }
  }
  return d2 - d1;
}
void main(){
  vec2 uv = gl_FragCoord.xy / res.y;
  // a strong, slow warp turns straight cell walls into wavering filaments
  vec2 w = uv + .085 * vec2(sin(uv.y * 5.1 + t * .5) + sin(uv.x * 3.1 - t * .37), cos(uv.x * 4.3 - t * .45) + cos(uv.y * 2.7 + t * .33));
  float a = edge(w * 3.4, .5);
  float b = edge(w * 6.1 + 3.1, .72);
  float la = 1. - smoothstep(0., .07, a), lb = 1. - smoothstep(0., .05, b);
  // light gathers where the two nets cross; the rest is a faint web, brighter in drifting patches
  float glow = .55 + .45 * sin(uv.x * 1.7 + t * .21) * cos(uv.y * 1.3 - t * .16);
  float c = min(1., (la * .75 + lb * .45 + la * lb * 1.2) * glow);
  vec3 col = mix(vec3(.16, .52, .82), vec3(.36, .68, .92), c);
  gl_FragColor = vec4(col * c, c);
}`;

export function initWater({ reduce }) {
  const sea = document.querySelector(".sea"), cv = document.getElementById("water");
  const hero = document.querySelector(".hero");
  if (!sea || !cv || !hero) return;

  // Size both layers to the hero; they live at the top of the document.
  const fit = () => {
    const h = hero.getBoundingClientRect().bottom + scrollY;
    document.documentElement.style.setProperty("--hero-h", `${Math.round(h)}px`);
  };
  fit();
  addEventListener("resize", fit);

  // The ladder: clean page, then the sea's colour, then the light.
  const on = (el) => el.classList.add("is-on");
  if (reduce) { on(sea); } else { setTimeout(() => on(sea), 600); }

  const gl = cv.getContext("webgl", { premultipliedAlpha: true, antialias: false, alpha: true });
  if (!gl) return; // the gradient alone is a finished page
  const sh = (type, src) => { const s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s); if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.warn("water shader:", gl.getShaderInfoLog(s)); return s; };
  const prog = gl.createProgram();
  gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
  gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
  gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) { console.warn("water shader:", gl.getProgramInfoLog(prog)); return; }
  gl.useProgram(prog);
  const buf = gl.createBuffer();
  gl.bindBuffer(gl.ARRAY_BUFFER, buf);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const loc = gl.getAttribLocation(prog, "p");
  gl.enableVertexAttribArray(loc);
  gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0);
  const uRes = gl.getUniformLocation(prog, "res"), uT = gl.getUniformLocation(prog, "t");

  const SCALE = 0.5; // half resolution: soft light does not need more
  const size = () => {
    const w = Math.max(1, Math.round(cv.clientWidth * SCALE)), h = Math.max(1, Math.round(cv.clientHeight * SCALE));
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; gl.viewport(0, 0, w, h); }
    gl.uniform2f(uRes, w, h);
  };
  const draw = (sec) => { size(); gl.uniform1f(uT, sec); gl.drawArrays(gl.TRIANGLES, 0, 3); };

  if (reduce) {
    draw(12);
    on(cv);
    addEventListener("resize", () => draw(12));
    return;
  }

  let raf = 0, visible = true, t0 = performance.now();
  const frame = (now) => { draw((now - t0) / 1000 + 12); raf = requestAnimationFrame(frame); };
  const run = () => { if (!raf && visible && !document.hidden) raf = requestAnimationFrame(frame); };
  const halt = () => { cancelAnimationFrame(raf); raf = 0; };
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; visible ? run() : halt(); }).observe(cv);
  document.addEventListener("visibilitychange", () => (document.hidden ? halt() : run()));
  run();
  setTimeout(() => on(cv), 1500);
}
