const $ = (id) => document.getElementById(id),
  R = (a, b) => a + Math.random() * (b - a),
  T = THREE;
const calm = matchMedia("(prefers-reduced-motion: reduce)").matches;
let renderer;
try {
  renderer = new T.WebGLRenderer({ antialias: true });
} catch (e) {
  $("err").textContent =
    "3D graphics (WebGL) is not available. Please try another browser.";
  $("go").disabled = true;
  throw e;
}
renderer.setPixelRatio(Math.min(devicePixelRatio, 1.5));
renderer.toneMapping = T.ACESFilmicToneMapping;
document.body.prepend(renderer.domElement);
const scene = new T.Scene();
scene.background = new T.Color("#12040c");
scene.fog = new T.FogExp2("#12040c", 0.025);
const cam = new T.PerspectiveCamera(45, 1, 0.1, 100);
cam.position.set(0, 1, 12);
const ctl = new T.OrbitControls(cam, renderer.domElement);
ctl.enablePan = false;
ctl.enableDamping = true;
ctl.minDistance = 5;
ctl.maxDistance = 18;
ctl.enabled = false;
function resize() {
  renderer.setSize(innerWidth, innerHeight);
  cam.aspect = innerWidth / innerHeight;
  cam.fov = cam.aspect < 0.8 ? 62 : 45;
  cam.updateProjectionMatrix();
}
addEventListener("resize", resize);
resize();

function light(c, i, x, y, z) {
  const l = new T.PointLight(c, i, 30);
  l.position.set(x, y, z);
  scene.add(l);
  return l;
}
scene.add(new T.AmbientLight(0xffc0cc, 0.45));
light(0xffd0b0, 1.2, 2, 4, 6);
light(0x8a5cff, 1, 7, 1, -3);
light(0xff3060, 1, -7, 0, 2);

const mat = (c, o = {}) =>
  new T.MeshStandardMaterial(
    Object.assign(
      { color: c, roughness: 0.3, metalness: 0.3, side: T.DoubleSide },
      o,
    ),
  );
const gold = mat(0xe0ad5c, { metalness: 0.8, emissive: 0x3a2005 });
const red = mat(0xd3144a, { emissive: 0x4a0418 });
function mesh(g, m, p, x = 0, y = 0, z = 0) {
  const o = new T.Mesh(g, m);
  o.position.set(x, y, z);
  p.add(o);
  return o;
}
function shape(pts) {
  const s = new T.Shape();
  s.moveTo(...pts[0]);
  pts.slice(1).forEach((p) => s.lineTo(...p));
  return new T.ShapeGeometry(s);
}

const hs = new T.Shape();
hs.moveTo(0, 0.45);
hs.bezierCurveTo(-0.5, 1.2, -1.6, 0.5, 0, -0.9);
hs.bezierCurveTo(1.6, 0.5, 0.5, 1.2, 0, 0.45);
const heartG = new T.ExtrudeGeometry(hs, {
  depth: 0.3,
  bevelEnabled: true,
  bevelSize: 0.12,
  bevelThickness: 0.15,
  bevelSegments: 4,
  curveSegments: 20,
});
heartG.center();

/* sparkle dots */
const dc = document.createElement("canvas");
dc.width = dc.height = 64;
const dx = dc.getContext("2d"),
  gr = dx.createRadialGradient(32, 32, 0, 32, 32, 32);
gr.addColorStop(0, "#fff");
gr.addColorStop(0.3, "#fffa");
gr.addColorStop(1, "#fff0");
dx.fillStyle = gr;
dx.fillRect(0, 0, 64, 64);
const dot = new T.CanvasTexture(dc);
function points(arr, color, size) {
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(arr, 3));
  const p = new T.Points(
    g,
    new T.PointsMaterial({
      color,
      size,
      map: dot,
      transparent: true,
      depthWrite: false,
      blending: T.AdditiveBlending,
    }),
  );
  scene.add(p);
  return p;
}
const cloud = (n, w) => Array.from({ length: n * 3 }, () => R(-w, w));
const stars = points(cloud(1200, 22), 0xffe6c4, 0.12),
  dust = points(cloud(500, 9), 0xffbd55, 0.1);

/* floating hearts, petals, candles */
const floaters = [];
for (let i = 0; i < 110; i++) {
  const m = mesh(heartG, red, scene, R(-13, 13), R(-8, 8), R(-14, -3));
  m.scale.setScalar(R(0.08, 0.3));
  floaters.push({ m, y: m.position.y, o: R(0, 9) });
}
const petalG = new T.SphereGeometry(0.16, 10, 8);
petalG.scale(1, 0.7, 0.15);
const petals = Array.from({ length: 120 }, () => {
  const m = mesh(petalG, red, scene, R(-10, 10), R(-7, 8), R(-8, 4));
  return { m, v: R(0.4, 1.1), o: R(0, 9) };
});
const flames = [];
[
  [-5.5, -1],
  [5.5, -1],
  [-4, -3],
  [4, -3],
  [-7, 1],
  [7, 1],
].forEach(([x, z], i) => {
  const h = 1 + (i % 3) * 0.5;
  mesh(
    new T.CylinderGeometry(0.22, 0.25, h, 20),
    mat(0xf6dcc0, { emissive: 0x3a1c08 }),
    scene,
    x,
    -4 + h / 2,
    z,
  );
  const f = mesh(
    new T.SphereGeometry(0.12, 12, 12),
    new T.MeshBasicMaterial({ color: 0xffb347 }),
    scene,
    x,
    -3.75 + h,
    z,
  );
  const glow = new T.Sprite(
    new T.SpriteMaterial({
      map: dot,
      color: 0xff8a20,
      blending: T.AdditiveBlending,
      depthWrite: false,
    }),
  );
  glow.position.copy(f.position);
  scene.add(glow);
  flames.push({ f, glow, o: i });
});
light(0xff9a40, 1.4, -5, -1, 1);
light(0xff9a40, 1.4, 5, -1, 1);

function rose(p, x, y, z, s) {
  const g = new T.Group();
  g.position.set(x, y, z);
  g.scale.setScalar(s);
  p.add(g);
  for (let i = 0; i < 22; i++) {
    const a = i * 2.4,
      r = 0.04 + i * 0.022,
      m = mesh(
        new T.SphereGeometry(0.22 + i * 0.008, 10, 8, 0, Math.PI),
        red,
        g,
        Math.cos(a) * r,
        Math.sin(a) * r,
        -i * 0.012,
      );
    m.scale.z = 0.4;
    m.rotation.set(Math.sin(a) * 0.6, -Math.cos(a) * 0.6, a);
  }
  return g;
}
const roses = [
  rose(scene, -5, 2.5, -3, 1.3),
  rose(scene, 5, 2.8, -4, 1.4),
  rose(scene, -3.5, -3, 0, 1),
  rose(scene, 3.5, -3, 0, 1),
];

/* envelope */
const envG = new T.Group();
scene.add(envG);
const velvet = mat(0x7a0f30, { roughness: 0.6 }),
  fold = mat(0x951a40, { roughness: 0.5 });
mesh(new T.BoxGeometry(5, 3.2, 0.08), velvet, envG, 0, 0, -0.2);
const W = 2.5,
  H = 1.6;
[
  [
    [-W, H],
    [0, -0.1],
    [-W, -H],
  ],
  [
    [W, H],
    [0, -0.1],
    [W, -H],
  ],
].forEach((p) => mesh(shape(p), velvet, envG, 0, 0, 0.14));
mesh(
  shape([
    [-W, -H],
    [0, 0.2],
    [W, -H],
  ]),
  fold,
  envG,
  0,
  0,
  0.16,
);
function trim(p, a, b, z = 0) {
  const dx = b[0] - a[0],
    dy = b[1] - a[1];
  mesh(
    new T.BoxGeometry(Math.hypot(dx, dy), 0.05, 0.04),
    gold,
    p,
    (a[0] + b[0]) / 2,
    (a[1] + b[1]) / 2,
    z,
  ).rotation.z = Math.atan2(dy, dx);
}
[
  [
    [-W, -H],
    [W, -H],
  ],
  [
    [W, -H],
    [W, H],
  ],
  [
    [-W, -H],
    [-W, H],
  ],
  [
    [-W, -H],
    [0, 0.2],
  ],
  [
    [W, -H],
    [0, 0.2],
  ],
].forEach((s) => trim(envG, ...s, 0.19));
const flap = new T.Group();
flap.position.set(0, H, 0.21);
envG.add(flap);
mesh(
  shape([
    [-W, 0],
    [W, 0],
    [0, -1.85],
  ]),
  fold,
  flap,
);
trim(flap, [-W, 0], [0, -1.85], 0.03);
trim(flap, [W, 0], [0, -1.85], 0.03);
const seal = new T.Group();
seal.position.set(0, -0.2, 0.34);
envG.add(seal);
const sealMat = mat(0xe0103c, { emissive: 0x660018, metalness: 0.5 });
mesh(heartG, sealMat, seal).scale.setScalar(0.38);
const ring = mesh(new T.TorusGeometry(0.6, 0.045, 10, 48), gold, seal);
const paper = new T.Group();
envG.add(paper);
const cream = mat(0xfff0dc, {
  emissive: 0x443322,
  metalness: 0,
  roughness: 0.8,
});
mesh(new T.PlaneGeometry(4.4, 1.4), cream, paper);
const lid = new T.Group();
lid.position.set(0, 0.7, 0.02);
paper.add(lid);
mesh(new T.PlaneGeometry(4.4, 1.4), cream, lid, 0, 0.7);

/* heart world */
const world = new T.Group();
world.visible = false;
scene.add(world);
const big = mesh(
  heartG,
  new T.MeshPhysicalMaterial({
    color: 0xff1f55,
    metalness: 0.3,
    roughness: 0.05,
    clearcoat: 1,
    transparent: true,
    opacity: 0.75,
    emissive: 0x770022,
  }),
  world,
);
const orbit = new T.Group();
world.add(orbit);
for (let i = 0; i < 14; i++) {
  const a = (i / 14) * 6.283;
  mesh(
    heartG,
    i % 2 ? gold : red,
    orbit,
    Math.cos(a) * 3.6,
    Math.sin(a * 3) * 0.8,
    Math.sin(a) * 3.6,
  ).scale.setScalar(0.25);
}
const wing = shape([
  [0, 0],
  [0.45, 0.35],
  [0.55, 0],
  [0.3, -0.3],
]);
const flies = Array.from({ length: 12 }, (_, i) => {
  const g = new T.Group();
  world.add(g);
  const l = mesh(wing, gold, g),
    r = mesh(wing, gold, g);
  return { g, l, r, o: i * 0.9, rad: R(2.5, 5) };
});
for (let i = -2; i <= 2; i++)
  mesh(
    new T.ConeGeometry(1.1, 11, 24, 1, true),
    new T.MeshBasicMaterial({
      color: 0xffc877,
      transparent: true,
      opacity: 0.05,
      blending: T.AdditiveBlending,
      depthWrite: false,
      side: T.DoubleSide,
    }),
    world,
    i * 2.2,
    2,
    -3,
  ).rotation.z = i * 0.2;

/* 2027 built from golden hearts */
const year = new T.Group();
year.visible = false;
scene.add(year);
const tc = document.createElement("canvas");
tc.width = 80;
tc.height = 30;
const tx = tc.getContext("2d");
tx.font = "bold 30px Arial";
tx.textAlign = "center";
tx.fillText("2027", 40, 26);
const px = tx.getImageData(0, 0, 80, 30).data;
for (let y = 0; y < 30; y++)
  for (let x = 0; x < 80; x++)
    if (px[(y * 80 + x) * 4 + 3] > 128) {
      const m = mesh(
        heartG,
        gold,
        year,
        (x - 40) * 0.11,
        (15 - y) * 0.11 + 0.4,
        0,
      );
      m.scale.setScalar(0.07);
    }

/* bursts: fireworks, confetti, seal shards */
let bursts = [];
function burst(x, y, z, color, n = 150, speed = 4) {
  const v = [];
  for (let i = 0; i < n; i++) {
    const d = new T.Vector3(R(-1, 1), R(-1, 1), R(-1, 1))
      .normalize()
      .multiplyScalar(R(0.3, 1) * speed);
    v.push(d);
  }
  bursts.push({
    p: points(Array.from({ length: n }, () => [x, y, z]).flat(), color, 0.18),
    v,
    life: 2.5,
  });
}

/* sound: generated with Web Audio */
let ac,
  muted = false,
  music,
  beat = 0;
function tone(f, d = 1, vol = 0.08, type = "sine", when = 0) {
  if (!ac || muted) return;
  const o = ac.createOscillator(),
    g = ac.createGain(),
    t = ac.currentTime + when;
  o.type = type;
  o.frequency.value = f;
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(vol, t + 0.02);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  o.connect(g);
  g.connect(ac.destination);
  o.start(t);
  o.stop(t + d);
}
const chime = () =>
  [784, 988, 1175, 1568].forEach((f, i) => tone(f, 1.2, 0.06, "sine", i * 0.1));
const boom = () => {
  tone(70, 0.7, 0.3);
  tone(110, 0.4, 0.1, "sawtooth");
};
function startAudio() {
  if (!ac) {
    const A = window.AudioContext || window.webkitAudioContext;
    if (A) ac = new A();
  }
  if (ac) ac.resume();
  clearInterval(music);
  const notes = [262, 330, 392, 494, 440, 349, 330, 294];
  music = setInterval(() => {
    tone(notes[beat % 8], 1.8, 0.05, "triangle");
    if (beat % 4 == 0) tone(notes[beat % 8] / 2, 2.5, 0.05);
    beat++;
  }, 600);
}
$("snd").onclick = () => {
  muted = !muted;
  $("snd").textContent = muted ? "🔇 Sound off" : "🔊 Sound on";
};
$("cine").onclick = () => document.body.classList.toggle("cine");

/* flow */
let stage = "intro",
  name = "";
$("ok").onclick = () => {
  name = $("name").value.trim();
  if (!name) {
    $("err2").textContent = "Please type your name first.";
    return;
  }
  $("err2").textContent = "";
  chime();
  burst(0, 0, 1, 0xffd27a, 250, 6);
  reveal();
};
$("name").onkeydown = (e) => {
  if (e.key === "Enter") $("ok").click();
};
/* name written with golden sparkles */
let nameP;
function sparkleName() {
  if (nameP) {
    world.remove(nameP);
    nameP.geometry.dispose();
    nameP.material.dispose();
  }
  const c = document.createElement("canvas");
  c.width = 300;
  c.height = 60;
  const x = c.getContext("2d");
  x.font = "bold 40px serif";
  x.textAlign = "center";
  x.textBaseline = "middle";
  x.fillText(name, 150, 30, 290);
  const d = x.getImageData(0, 0, 300, 60).data,
    w = Math.min(x.measureText(name).width, 290),
    k = Math.min(cam.aspect < 0.8 ? 5 : 8, w * 0.05) / w,
    to = [];
  for (let j = 0; j < 60; j += 2)
    for (let i = 0; i < 300; i += 2)
      if (d[(j * 300 + i) * 4 + 3] > 128)
        to.push((i - 150) * k, (30 - j) * k + 3.2, 1);
  const from = to.map(() => R(-9, 9));
  nameP = points(from, 0xffd27a, 0.13);
  world.add(nameP);
  const a = nameP.geometry.attributes.position,
    o = { v: 0 };
  gsap.to(o, {
    v: 1,
    duration: 3,
    delay: 1,
    ease: "power3.inOut",
    onUpdate: () => {
      to.forEach((q, i) => (a.array[i] = from[i] + (q - from[i]) * o.v));
      a.needsUpdate = true;
    },
  });
}
function show(id) {
  stage = id;
  document
    .querySelectorAll(".s")
    .forEach((s) => s.classList.toggle("on", s.id === id));
  gsap.fromTo("#" + id, { opacity: 0 }, { opacity: 1, duration: 1 });
}
const fly = (x, y, z, d = 2) =>
  gsap.to(cam.position, { x, y, z, duration: d, ease: "power2.inOut" });
function reset() {
  gsap.globalTimeline.clear();
  ctl.enabled = false;
  world.visible = year.visible = false;
  envG.visible = true;
  envG.scale.setScalar(0.8);
  envG.position.set(0, 0, 0);
  envG.rotation.set(0, 0, 0);
  $("name").value = "";
  $("hint").textContent = "Drag to rotate. Tap the heart seal ❤️";
  flap.rotation.x = 0;
  flap.position.z = 0.21;
  seal.visible = true;
  seal.scale.setScalar(1);
  seal.rotation.z = 0;
  paper.position.set(0, -0.6, 0);
  paper.scale.setScalar(1);
  lid.rotation.x = Math.PI;
  envG.visible = false;
  cam.position.set(0, 1, 12);
  show("intro");
}
$("go").onclick = () => {
  startAudio();
  chime();
  show("env");
  envG.visible = true;
  gsap.fromTo(
    envG.scale,
    { x: 0.05, y: 0.05, z: 0.05 },
    { x: 0.8, y: 0.8, z: 0.8, duration: 1.6, ease: "back.out(1.7)" },
  );
  gsap.fromTo(envG.rotation, { y: -6.283 }, { y: 0, duration: 2 });
  fly(0, 0.5, 10).then(() => {
    if (stage === "env") ctl.enabled = true;
  });
};

function open() {
  stage = "opening";
  ctl.enabled = false;
  $("hint").textContent = "";
  fly(0, 0.6, 9, 1.2);
  gsap.to(envG.rotation, { x: 0, y: 0, duration: 1 });
  gsap
    .timeline()
    .to(seal.scale, {
      x: 1.4,
      y: 1.4,
      z: 1.4,
      duration: 0.3,
      yoyo: true,
      repeat: 3,
    })
    .to(seal.rotation, { z: 0.25, duration: 0.08, yoyo: true, repeat: 7 }, "<")
    .call(() => {
      seal.visible = false;
      boom();
      burst(0, -0.16, 0.5, 0xff2255, 120, 3);
      burst(0, -0.16, 0.5, 0xffcc66, 100, 4);
    })
    .to(
      flap.rotation,
      { x: -Math.PI, duration: 1.5, ease: "power2.inOut" },
      "+=.4",
    )
    .set(flap.position, { z: -0.14 })
    .to(paper.position, { y: 1.5, duration: 1.6, ease: "power2.out" })
    .to(paper.position, { z: 1, y: 1, duration: 0.8 })
    .call(() => tone(440, 1, 0.1, "triangle"))
    .to(lid.rotation, { x: 0, duration: 1.4, ease: "power2.inOut" })
    .call(() => {
      chime();
      burst(0, 0, 0.5, 0xffd27a, 300, 6);
      burst(0, 0, 0.5, 0xff5c8a, 200, 4);
    })
    .call(
      () => {
        show("ask");
        $("name").focus();
      },
      null,
      "+=1",
    );
}
function reveal() {
  show("letter");
  fly(0, 1, 8);
  const p = $("paper");
  p.textContent = "";
  const h = document.createElement("h2");
  h.textContent = "Dear " + name + " ❤️";
  p.append(h);
  const text =
    "Some people make ordinary moments extraordinary.\n\nSome smiles become unforgettable memories.\n\nAnd some wishes are simply too beautiful to keep inside a letter.\n\nMay your life always be filled with love, happiness and endless beautiful moments.";
  (text + "\n\nWith Love, Always ❤️").split(/(\s+)/).forEach((w) => {
    const s = document.createElement("span");
    s.textContent = w;
    p.append(s);
  });
  gsap.to("#paper span", {
    opacity: 1,
    duration: 0.4,
    stagger: 0.06,
    delay: 0.5,
  });
}
$("toWorld").onclick = () => {
  tone(180, 1.5, 0.15, "sawtooth");
  envG.visible = false;
  world.visible = true;
  show("world");
  sparkleName();
  cam.position.set(0, 3, 18);
  fly(0, 1, 10, 2.5);
};
$("toEnd").onclick = () => {
  world.visible = false;
  year.visible = true;
  show("end");
  chime();
  $("end").querySelector("h2").textContent =
    "Happy New Year 2027, " + name + " ❤️";
  cam.position.set(-12, 4, 8);
  fly(0, 0, cam.aspect < 0.8 ? 18 : 13, 3);
  gsap.from(year.scale, {
    x: 0,
    y: 0,
    z: 0,
    duration: 2.5,
    ease: "elastic.out(1,.5)",
  });
  const boomLoop = () => {
    if (stage !== "end") return;
    burst(
      R(-6, 6),
      R(0, 5),
      R(-6, -1),
      new T.Color().setHSL(
        Math.random() < 0.5 ? R(0, 0.05) : R(0.09, 0.14),
        1,
        0.6,
      ),
      180,
      5,
    );
    boom();
    gsap.delayedCall(calm ? 2 : 0.6, boomLoop);
  };
  boomLoop();
};
$("replay").onclick = reset;

/* tap: seal or big heart */
const ray = new T.Raycaster(),
  mouse = new T.Vector2();
let down;
function hit(e, o) {
  mouse.set(
    (e.clientX / innerWidth) * 2 - 1,
    1 - (e.clientY / innerHeight) * 2,
  );
  ray.setFromCamera(mouse, cam);
  return ray.intersectObject(o, true).length;
}
const cv = renderer.domElement;
cv.onpointerdown = (e) => (down = [e.clientX, e.clientY]);
cv.onpointerup = (e) => {
  if (!down || Math.hypot(e.clientX - down[0], e.clientY - down[1]) > 8) return;
  if (stage === "env" && hit(e, seal)) open();
  else if (stage === "world" && hit(e, big)) {
    boom();
    chime();
    [0xff2255, 0xffc866, 0xff8fab].forEach((c) => burst(0, 0, 0, c, 250, 7));
  }
};
cv.onpointermove = (e) => {
  const on =
    (stage === "env" && hit(e, seal)) || (stage === "world" && hit(e, big));
  cv.style.cursor = on ? "pointer" : "grab";
  sealMat.emissive.setHex(on ? 0xff3355 : 0x660018);
};

const clock = new T.Clock();
function loop() {
  requestAnimationFrame(loop);
  const dt = Math.min(clock.getDelta(), 0.05),
    t = clock.elapsedTime,
    m = calm ? 0.2 : 1;
  stars.rotation.y = t * 0.01 * m;
  dust.rotation.y = -t * 0.05 * m;
  floaters.forEach((f) => {
    f.m.position.y = f.y + Math.sin(t + f.o) * 0.5 * m;
    f.m.rotation.y += dt * m;
  });
  petals.forEach((p) => {
    const q = p.m.position;
    q.y -= p.v * dt * m;
    q.x += Math.sin(t + p.o) * 0.006 * m;
    p.m.rotation.x += dt * m;
    p.m.rotation.z += dt * m * 0.6;
    if (q.y < -7) q.y = 8;
  });
  flames.forEach((f) => {
    const k = 1 + Math.sin(t * 9 + f.o * 3) * 0.15;
    f.f.scale.set(0.8, 1.8 * k, 0.8);
    f.glow.scale.setScalar(1.3 * k);
  });
  roses.forEach((r, i) => {
    r.rotation.z = t * 0.15 * m + i;
    r.rotation.y = Math.sin(t + i) * 0.3;
  });
  ring.rotation.z = t;
  if (stage === "env") envG.position.y = Math.sin(t * 1.4) * 0.12;
  big.scale.setScalar(
    1.5 * (1 + Math.pow(Math.max(0, Math.sin(t * 4)), 8) * 0.12),
  );
  big.rotation.y = Math.sin(t * 0.7) * 0.5;
  orbit.rotation.y = t * 0.5 * m;
  flies.forEach((f) => {
    const a = t * 0.4 * m + f.o;
    f.g.position.set(
      Math.cos(a) * f.rad,
      Math.sin(a * 2) * 2,
      Math.sin(a) * f.rad,
    );
    f.g.rotation.y = -a;
    const w = Math.sin(t * 12 + f.o);
    f.l.rotation.y = w;
    f.r.rotation.y = Math.PI - w;
  });
  year.rotation.y = Math.sin(t * 0.6) * 0.25 * m;
  bursts = bursts.filter((b) => {
    b.life -= dt;
    const a = b.p.geometry.attributes.position;
    b.v.forEach((v, i) => {
      v.y -= dt * 1.5;
      v.multiplyScalar(0.98);
      a.setXYZ(
        i,
        a.getX(i) + v.x * dt,
        a.getY(i) + v.y * dt,
        a.getZ(i) + v.z * dt,
      );
    });
    a.needsUpdate = true;
    b.p.material.opacity = Math.min(1, b.life);
    if (b.life > 0) return true;
    scene.remove(b.p);
    b.p.geometry.dispose();
    b.p.material.dispose();
    return false;
  });
  if (ctl.enabled) ctl.update();
  else cam.lookAt(0, 0, 0);
  renderer.render(scene, cam);
}
reset();
loop();
