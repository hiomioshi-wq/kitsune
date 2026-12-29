// Full 3D Adopt Me!-style Kitsune World built on Three.js (zero-build ESM).
// High-craft stylized diorama using real data from data.js:
// - Custom GLSL pastel sky dome, glowing rainbow arc & drifting fluffy clouds
// - Floating sky islands hovering around the horizon for instant wow-factor depth
// - Procedural cobblestone plaza texture, soft contact shadow blobs & shoreline foam ring
// - Rounded pastel buildings with glowing windows, awnings, flower boxes & rising chimney smoke
// - Scarlet Torii Shrine, animated Wishing Fountain, glowing lanterns & swaying flower beds
// - 7 high-craft animated Adopt Me!-style 3D pets (Kitsune Spirit, Pastel Unicorn, Sky Dragon,
//   Sakura Neko, Golden Shiba, Starlight Bunny, Mega Neon Fox) with blinking eyes, wagging tails,
//   flapping wings, flopping ears, rainbow neon cycling, orbiting halos & heart/sparkle bursts!
import { BUILDINGS, NPCS } from "./data.js";

const THREE_CDN = "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";

let _threePromise = null;
function loadThree() {
  if (!_threePromise) _threePromise = import(/* @vite-ignore */ THREE_CDN);
  return _threePromise;
}

const VIBE_PALETTES = {
  natural: {
    skyTop: 0x38bdf8, skyHorizon: 0xffd6e8, fog: 0xffe4f0, fogDensity: 0.0046,
    sunColor: 0xfff0d4, sunInt: 2.1, hemiSky: 0xbae6fd, hemiGround: 0x86efac, hemiInt: 1.1,
    rimColor: 0xf9a8d4, rimInt: 0.6, sunPos: [55, 72, 42], exposure: 1.12, glowInt: 0.35,
  },
  golden: {
    skyTop: 0x60a5fa, skyHorizon: 0xffb36b, fog: 0xffcc99, fogDensity: 0.0054,
    sunColor: 0xffb45c, sunInt: 2.4, hemiSky: 0xfed7aa, hemiGround: 0x9a6b5c, hemiInt: 0.95,
    rimColor: 0xfda4af, rimInt: 0.7, sunPos: [-65, 28, 35], exposure: 1.1, glowInt: 0.75,
  },
  dusk: {
    skyTop: 0x4c1d95, skyHorizon: 0xf472b6, fog: 0xc084fc, fogDensity: 0.0062,
    sunColor: 0xf9a8d4, sunInt: 1.5, hemiSky: 0xd8b4fe, hemiGround: 0x4338ca, hemiInt: 0.88,
    rimColor: 0x7dd3fc, rimInt: 0.8, sunPos: [-55, 22, -40], exposure: 1.08, glowInt: 1.5,
  },
  night: {
    skyTop: 0x0f172a, skyHorizon: 0x3b3f8c, fog: 0x1e2554, fogDensity: 0.0068,
    sunColor: 0x93c5fd, sunInt: 0.95, hemiSky: 0x6366f1, hemiGround: 0x1e1b4b, hemiInt: 0.78,
    rimColor: 0xf472b6, rimInt: 0.6, sunPos: [40, 58, -50], exposure: 1.06, glowInt: 2.4,
  },
  sakura: {
    skyTop: 0xf48fb1, skyHorizon: 0xfff0f6, fog: 0xffe3ef, fogDensity: 0.005,
    sunColor: 0xffe4ec, sunInt: 1.95, hemiSky: 0xfbcfe8, hemiGround: 0xa7f3d0, hemiInt: 1.12,
    rimColor: 0x93c5fd, rimInt: 0.62, sunPos: [42, 62, 54], exposure: 1.15, glowInt: 0.55,
  },
};

const CENTER_TX = 60;
const CENTER_TY = 47;
const SCALE = 1.65;
const to3D = (tx, ty) => [(tx - CENTER_TX) * SCALE, (ty - CENTER_TY) * SCALE];

const LANDMARKS = [
  { id: "plaza", icon: "🦊", name: "Hollow Pine Plaza", pos: [0, 0] },
  { id: "shrine", icon: "⛩️", name: "Lantern Shrine", pos: [0, -34] },
  { id: "home", icon: "🏡", name: "Your Cozy House", pos: [-13, -17] },
  { id: "shelf", icon: "📚", name: "The Great Shelf", pos: [14, -18] },
  { id: "shop", icon: "🛍️", name: "Foxfire Goods", pos: [-16, 6] },
  { id: "market", icon: "🏮", name: "Night Market", pos: [0, 38] },
  { id: "tea", icon: "🍵", name: "The Tea Shop", pos: [-48, 25] },
  { id: "radio", icon: "📻", name: "Moth Radio Tower", pos: [-38, 22] },
  { id: "oz", icon: "🌈", name: "Emerald Gate", pos: [52, -4] },
  { id: "observatory", icon: "🔭", name: "Sky Observatory", pos: [42, -32] },
  { id: "ferris", icon: "🎡", name: "Starlight Ferris Wheel", pos: [-18, 38] },
  { id: "blackwood", icon: "⚰️", name: "Blackwood Campus", pos: [-46, -40] },
];

const PET_DEFS = [
  { id: "kitsune", icon: "🦊", name: "Kitsune Spirit", rarity: "LEGENDARY", mode: "hop" },
  { id: "unicorn", icon: "🦄", name: "Pastel Unicorn", rarity: "LEGENDARY", mode: "trot" },
  { id: "dragon",  icon: "🐉", name: "Sky Dragon", rarity: "MYTHIC", mode: "fly" },
  { id: "neko",    icon: "🐱", name: "Sakura Neko", rarity: "ULTRA-RARE", mode: "hop" },
  { id: "shiba",   icon: "🐶", name: "Golden Shiba", rarity: "RARE", mode: "hop" },
  { id: "bunny",   icon: "🐰", name: "Starlight Bunny", rarity: "ULTRA-RARE", mode: "boing" },
  { id: "neon",    icon: "👑", name: "Mega Neon Fox", rarity: "MEGA NEON", mode: "fly" },
];

const TOUR_3D_STOPS = [
  { name: "Hollow Pine Plaza", tag: "Origin · Adopt Me! 3D Town", desc: "Sunlit pastel square, Wishing Fountain, cobblestone textures & animated pets!", cam: [0, 15, 27], look: [0, 2, 0], hold: 2.3, travel: 0.5 },
  { name: "Meet the Animated Pets", tag: "7 High-Craft 3D Pets", desc: "Kitsune Spirit, Pastel Unicorn, flapping Sky Dragon, Sakura Neko, Shiba, Bunny & Mega Neon Fox!", cam: [-6.5, 6.2, 20.5], look: [0, 1.4, 12], hold: 2.6, travel: 2.0 },
  { name: "Lantern Shrine & Rainbow", tag: "North Ridge · Sacred Gate", desc: "Scarlet Torii gate beneath a pastel rainbow arc framed by fluffy sakura trees.", cam: [15, 13, -14], look: [0, 4.2, -36], hold: 2.2, travel: 2.3 },
  { name: "The Great Shelf", tag: "Grand Library · Stories", desc: "Mint-roofed rounded library with flower boxes beside your cozy cottage.", cam: [30, 14, -4], look: [12, 3, -18], hold: 2.0, travel: 2.1 },
  { name: "Your Cozy House", tag: "Home Sweet Home", desc: "Soft peach walls, glowing windows, wooden porch & rising chimney puffs.", cam: [-28, 12, -2], look: [-13, 2.5, -17], hold: 2.0, travel: 2.0 },
  { name: "Night Market", tag: "South District · Stalls", desc: "Lantern-lit stalls, awnings, swaying flower beds & smiling villagers.", cam: [22, 14, 58], look: [0, 2.5, 38], hold: 2.2, travel: 2.5 },
  { name: "Sky Observatory Spire", tag: "NE Ridge · Astral Cartographers", desc: "Rotating brass orrery rings, starlight crystal, roaming Guild NPCs & shimmering Aurora!", cam: [58, 17, -14], look: [42, 7.5, -32], hold: 2.4, travel: 2.3 },
  { name: "Blackwood University", tag: "NW Ridge · Mortality Services", desc: "Gothic Bell Tower, Mortality Services Hall, glowing vents, floating Sentient Thermos & live 3D terminal!", cam: [-24, 15, -18], look: [-46, 5, -42], hold: 2.6, travel: 2.5 },
  { name: "Floating Sky Islands", tag: "Horizon · Magical World", desc: "Hovering sky islands, rippling turquoise ocean, shoreline foam & drifting clouds.", cam: [0, 52, 86], look: [0, 2, 0], hold: 2.5, travel: 2.8 },
  { name: "Back to Your Fox", tag: "Ready to Explore!", desc: "Move with W A S D / Arrows · Space Jump · Shift Sprint · P Pet Hearts · 🐾 Switch Pets.", cam: [0, 8.2, 15.5], look: [0, 1.6, 12], hold: 0.9, travel: 2.2 },
];

const BUILDING_PALETTES = {
  home:   { wall: 0xffecd1, roof: 0xff758f, trim: 0xffffff, door: 0xc08457, awning: 0xffb3c6 },
  shelf:  { wall: 0xf4f1de, roof: 0x38b2ac, trim: 0xffe8a3, door: 0x8d5b4c, awning: 0x81e6d9 },
  shop:   { wall: 0xfff5e4, roof: 0xff9f43, trim: 0xffffff, door: 0xa47148, awning: 0xffd166 },
  shrine: { wall: 0xfff8f0, roof: 0xe63946, trim: 0xffd166, door: 0x6c3d2e, awning: 0xff6b6b },
  tea:    { wall: 0xfdf2f8, roof: 0x8ecae6, trim: 0xffffff, door: 0x9c6644, awning: 0xf9a8d4 },
  tower:  { wall: 0xe0f2fe, roof: 0x6366f1, trim: 0xffffff, door: 0x475569, awning: 0xa5b4fc },
  post:   { wall: 0xfef3c7, roof: 0xf43f5e, trim: 0xffffff, door: 0x78350f, awning: 0xfde68a },
  default:{ wall: 0xfff4e6, roof: 0xa78bfa, trim: 0xffffff, door: 0x8d5b4c, awning: 0xc4b5fd },
};

const easeInOutCubic = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const hash = (n) => {
  const s = Math.sin(n * 127.1 + 311.7) * 43758.5453123;
  return s - Math.floor(s);
};

function groundHeight(x, z) {
  const r = Math.hypot(x, z);
  if (r < 24) return 0;
  if (r < 76) {
    const t = Math.max(0, Math.min(1, (r - 24) / 22));
    return t * (Math.sin(x * 0.055) * Math.cos(z * 0.055) * 2.1 + 0.55);
  }
  const edge = Math.min(1, (r - 76) / 18);
  return (1 - edge) * 0.8 - edge * 4.2;
}

function makeGlowTexture(THREE) {
  const c = document.createElement("canvas");
  c.width = 64; c.height = 64;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, "rgba(255, 255, 255, 1)");
  g.addColorStop(0.45, "rgba(255, 255, 255, 0.7)");
  g.addColorStop(1, "rgba(255, 255, 255, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

// Procedural soft contact shadow blob texture
function makeShadowTexture(THREE) {
  const c = document.createElement("canvas");
  c.width = 64; c.height = 64;
  const ctx = c.getContext("2d");
  const g = ctx.createRadialGradient(32, 32, 2, 32, 32, 30);
  g.addColorStop(0, "rgba(32, 22, 52, 0.34)");
  g.addColorStop(0.55, "rgba(32, 22, 52, 0.14)");
  g.addColorStop(1, "rgba(32, 22, 52, 0)");
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

// Procedural warm cobblestone plaza tile texture
function makeCobbleTexture(THREE) {
  const c = document.createElement("canvas");
  c.width = 256; c.height = 256;
  const ctx = c.getContext("2d");
  ctx.fillStyle = "#f2e2c4";
  ctx.fillRect(0, 0, 256, 256);
  const shades = ["#fff4dc", "#fce9c8", "#f7dfc0", "#fff8ea", "#f0d9b8"];
  for (let row = 0; row < 8; row++) {
    const off = (row % 2) * 16;
    for (let col = -1; col < 9; col++) {
      const x = col * 32 + off + 2;
      const y = row * 32 + 2;
      ctx.fillStyle = shades[(row * 5 + col * 3 + 10) % shades.length];
      ctx.beginPath();
      ctx.roundRect(x, y, 28, 28, 8);
      ctx.fill();
      ctx.strokeStyle = "rgba(186, 152, 118, 0.25)";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = THREE.RepeatWrapping;
  tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(3.5, 3.5);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

// Procedural heart sprite texture for petting bursts
function makeHeartTexture(THREE) {
  const c = document.createElement("canvas");
  c.width = 64; c.height = 64;
  const ctx = c.getContext("2d");
  ctx.font = "44px system-ui, Apple Color Emoji, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("💖", 32, 34);
  return new THREE.CanvasTexture(c);
}

function buildSkyDome(THREE, pal) {
  const geo = new THREE.SphereGeometry(320, 32, 20);
  const mat = new THREE.ShaderMaterial({
    side: THREE.BackSide,
    depthWrite: false,
    uniforms: {
      topColor: { value: new THREE.Color(pal.skyTop) },
      horizonColor: { value: new THREE.Color(pal.skyHorizon) },
      sunDir: { value: new THREE.Vector3(...pal.sunPos).normalize() },
      sunColor: { value: new THREE.Color(0xfffbeb) },
    },
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 topColor;
      uniform vec3 horizonColor;
      uniform vec3 sunDir;
      uniform vec3 sunColor;
      varying vec3 vWorldPos;
      void main() {
        vec3 dir = normalize(vWorldPos);
        float h = clamp(dir.y * 1.15 + 0.08, 0.0, 1.0);
        vec3 col = mix(horizonColor, topColor, pow(h, 0.6));
        float sunAmt = max(dot(dir, sunDir), 0.0);
        col += sunColor * pow(sunAmt, 42.0) * 0.8;
        col += sunColor * pow(sunAmt, 5.0) * 0.18;
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  return new THREE.Mesh(geo, mat);
}

// Giant glowing pastel rainbow arc behind the Torii Shrine!
function createRainbow(THREE) {
  const g = new THREE.Group();
  const colors = [0xff758f, 0xffb36b, 0xffe066, 0x74d680, 0x7dd3fc, 0xc084fc];
  colors.forEach((col, i) => {
    const r = 74 - i * 1.9;
    const arc = new THREE.Mesh(
      new THREE.TorusGeometry(r, 0.88, 10, 48, Math.PI),
      new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: 0.42 })
    );
    g.add(arc);
  });
  g.position.set(0, 0, -78);
  return g;
}

// Hovering stepped voxel sky island with layered grass/dirt/stone tiers, voxel trees & glowing underside crystal
function createSkyIsland(THREE, seed) {
  const g = new THREE.Group();
  const grassMat = new THREE.MeshStandardMaterial({ color: 0x72db84, roughness: 0.8 });
  const dirtMat = new THREE.MeshStandardMaterial({ color: 0xb08968, roughness: 0.9 });
  const stoneMat = new THREE.MeshStandardMaterial({ color: 0x9aa5b4, roughness: 0.9 });

  // Stepped voxel island layers (wide grass cap tapering down to rocky keel)
  const grassTop = new THREE.Mesh(new THREE.BoxGeometry(15.5, 1.8, 15.5), grassMat);
  grassTop.position.y = 0.6;
  grassTop.castShadow = true; grassTop.receiveShadow = true;
  g.add(grassTop);

  const grassLip = new THREE.Mesh(new THREE.BoxGeometry(13.2, 1.2, 13.2), grassMat);
  grassLip.position.set(seed > 2 ? 0.6 : -0.6, 1.4, 0.3);
  grassLip.castShadow = true;
  g.add(grassLip);

  const dirtTier = new THREE.Mesh(new THREE.BoxGeometry(13.8, 2.4, 13.8), dirtMat);
  dirtTier.position.y = -1.3;
  g.add(dirtTier);

  const stone1 = new THREE.Mesh(new THREE.BoxGeometry(10.6, 2.6, 10.6), stoneMat);
  stone1.position.y = -3.7;
  g.add(stone1);

  const stone2 = new THREE.Mesh(new THREE.BoxGeometry(6.8, 2.4, 6.8), stoneMat);
  stone2.position.y = -6.0;
  g.add(stone2);

  const stoneTip = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.2, 3.4), stoneMat);
  stoneTip.position.y = -8.1;
  g.add(stoneTip);

  // Glowing hanging crystal spire & side shards
  const cryMat = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, emissive: 0x38bdf8, emissiveIntensity: 1.15, roughness: 0.2 });
  const crystal = new THREE.Mesh(new THREE.BoxGeometry(1.6, 3.2, 1.6), cryMat);
  crystal.position.y = -10.5;
  crystal.rotation.y = Math.PI / 4;
  g.add(crystal);
  for (let i = 0; i < 2; i++) {
    const sh = new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.8, 0.9), cryMat);
    sh.position.set(i === 0 ? 2.4 : -2.2, -7.2, i === 0 ? 1.2 : -1.4);
    sh.rotation.z = i === 0 ? 0.25 : -0.25;
    g.add(sh);
  }

  // Miniature voxel sakura & emerald trees on top
  const trunkMat = new THREE.MeshStandardMaterial({ color: 0x8d5b3c, roughness: 0.88 });
  for (let i = 0; i < 3; i++) {
    const a = (i / 3) * Math.PI * 2 + seed;
    const mx = Math.cos(a) * 3.8;
    const mz = Math.sin(a) * 3.8;
    const tr = new THREE.Mesh(new THREE.BoxGeometry(0.75, 2.6, 0.75), trunkMat);
    tr.position.set(mx, 2.8, mz);
    const lMat = new THREE.MeshStandardMaterial({ color: i === 0 ? 0xffa8cc : 0x52b788, roughness: 0.76 });
    const c1 = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.15, 3.2), lMat);
    c1.position.set(mx, 4.3, mz);
    const c2 = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.95, 2.1), lMat);
    c2.position.set(mx, 5.2, mz);
    g.add(tr, c1, c2);
  }
  return g;
}

// Helper: glossy Adopt Me! bead eye with bright white sparkle catchlight
function addCuteEyes(THREE, parent, xOff, y, z, eyeSize = 0.12) {
  const dark = new THREE.MeshStandardMaterial({ color: 0x1a1628, roughness: 0.15, metalness: 0.1 });
  const white = new THREE.MeshBasicMaterial({ color: 0xffffff });
  const blushMat = new THREE.MeshStandardMaterial({ color: 0xff9ec6, roughness: 0.45 });
  const eyes = [];
  for (const sx of [-1, 1]) {
    const eyePivot = new THREE.Group();
    eyePivot.position.set(sx * xOff, y, z);
    const e = new THREE.Mesh(new THREE.SphereGeometry(eyeSize, 12, 12), dark);
    const s = new THREE.Mesh(new THREE.SphereGeometry(eyeSize * 0.38, 8, 8), white);
    s.position.set(-sx * eyeSize * 0.25, eyeSize * 0.34, eyeSize * 0.78);
    eyePivot.add(e, s);
    parent.add(eyePivot);
    eyes.push(eyePivot);

    const blush = new THREE.Mesh(new THREE.SphereGeometry(eyeSize * 0.9, 10, 10), blushMat);
    blush.position.set(sx * (xOff + eyeSize * 1.1), y - eyeSize * 1.25, z - eyeSize * 0.45);
    blush.scale.set(1.15, 0.58, 0.35);
    parent.add(blush);
  }
  return eyes;
}

// High-craft animated 3D Pet Factory (7 unique species!)
function createAnimatedPet(THREE, def, shadowTex) {
  const root = new THREE.Group();
  const rig = new THREE.Group();
  root.add(rig);

  // Soft grounded contact shadow blob
  const shMat = new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false });
  const shadow = new THREE.Mesh(new THREE.PlaneGeometry(2.1, 2.1), shMat);
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.04;
  root.add(shadow);

  let wingL = null, wingR = null, earL = null, earR = null, tailPivot = null, halo = null, starRing = null;
  let neonMats = [];
  let eyes = [];

  const bodyColors = {
    kitsune: [0xff9e5e, 0xfff4e0, 0xffd166],
    unicorn: [0xffffff, 0xf9a8d4, 0xffd166],
    dragon:  [0x74e8c4, 0x7dd3fc, 0xffd166],
    neko:    [0xffa8cc, 0xfff0f6, 0xffd166],
    shiba:   [0xf4a261, 0xfff3e0, 0x5c3a21],
    bunny:   [0xd8b4fe, 0xffffff, 0xf9a8d4],
    neon:    [0x38bdf8, 0xf472b6, 0xfde047],
  }[def.id] || [0xfef3c7, 0xffffff, 0xffd166];

  const mainMat = new THREE.MeshStandardMaterial({
    color: bodyColors[0],
    roughness: def.id === "unicorn" || def.id === "neon" ? 0.2 : 0.42,
    metalness: def.id === "neon" ? 0.25 : 0.04,
    emissive: def.id === "neon" ? 0x38bdf8 : 0x000000,
    emissiveIntensity: def.id === "neon" ? 0.75 : 0,
  });
  const accMat = new THREE.MeshStandardMaterial({
    color: bodyColors[1],
    roughness: 0.35,
    emissive: def.id === "neon" ? 0xf472b6 : 0x000000,
    emissiveIntensity: def.id === "neon" ? 0.9 : 0,
  });
  const goldMat = new THREE.MeshStandardMaterial({
    color: bodyColors[2],
    roughness: 0.22,
    metalness: 0.65,
    emissive: def.id === "neon" ? 0xfde047 : 0x000000,
    emissiveIntensity: def.id === "neon" ? 0.85 : 0,
  });
  if (def.id === "neon") neonMats.push(mainMat, accMat, goldMat);

  // Chunky adorable plush body
  const body = new THREE.Mesh(
    new THREE.SphereGeometry(0.56, 16, 14),
    mainMat
  );
  body.position.set(0, 0.72, 0);
  body.scale.set(0.95, 0.88, 1.18);
  body.castShadow = true;
  rig.add(body);

  // Oversized cute head!
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.54, 18, 16), mainMat);
  head.position.set(0, 1.24, 0.44);
  head.scale.set(1.06, 0.94, 1.0);
  head.castShadow = true;
  rig.add(head);

  // Cream/pastel snout
  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), accMat);
  snout.position.set(0, 1.1, 0.85);
  snout.scale.set(1.1, 0.68, 0.78);
  rig.add(snout);

  const nose = new THREE.Mesh(
    new THREE.SphereGeometry(0.068, 10, 10),
    new THREE.MeshStandardMaterial({ color: 0x261d3a, roughness: 0.2 })
  );
  nose.position.set(0, 1.17, 1.04);
  rig.add(nose);

  // Glossy blinking bead eyes
  eyes = addCuteEyes(THREE, rig, 0.23, 1.32, 0.86, 0.11);

  // Tiny stubby legs
  const legGeo = new THREE.CapsuleGeometry(0.12, 0.18, 6, 8);
  for (const [lx, lz] of [[-0.25, 0.25], [0.25, 0.25], [-0.25, -0.25], [0.25, -0.25]]) {
    const leg = new THREE.Mesh(legGeo, accMat);
    leg.position.set(lx, 0.28, lz);
    leg.castShadow = true;
    rig.add(leg);
  }

  // Species-specific high-craft silhouette details!
  if (def.id === "bunny") {
    earL = new THREE.Group(); earL.position.set(-0.24, 1.66, 0.35);
    const e1 = new THREE.Mesh(new THREE.CapsuleGeometry(0.13, 0.68, 8, 10), mainMat);
    e1.position.y = 0.4;
    const e1i = new THREE.Mesh(new THREE.CapsuleGeometry(0.065, 0.46, 6, 8), accMat);
    e1i.position.set(0, 0.4, 0.08);
    earL.add(e1, e1i);
    earR = earL.clone(); earR.position.x = 0.24;
    rig.add(earL, earR);
  } else {
    const eGeo = new THREE.ConeGeometry(0.2, 0.48, 10);
    earL = new THREE.Mesh(eGeo, mainMat);
    earL.position.set(-0.33, 1.72, 0.38);
    earL.rotation.z = 0.28;
    earR = earL.clone();
    earR.position.x = 0.33;
    earR.rotation.z = -0.28;
    rig.add(earL, earR);
  }

  if (def.id === "unicorn") {
    const horn = new THREE.Mesh(new THREE.ConeGeometry(0.1, 0.62, 10), goldMat);
    horn.position.set(0, 1.82, 0.72);
    horn.rotation.x = 0.32;
    rig.add(horn);
    const maneCols = [0xff758f, 0xffd166, 0x74d680, 0x7dd3fc, 0xc084fc];
    maneCols.forEach((mc, i) => {
      const m = new THREE.Mesh(
        new THREE.SphereGeometry(0.18, 10, 10),
        new THREE.MeshStandardMaterial({ color: mc, roughness: 0.35 })
      );
      m.position.set(0, 1.6 - i * 0.14, 0.04 - i * 0.1);
      rig.add(m);
    });
  }

  if (def.id === "dragon" || def.id === "neon") {
    const wGeo = new THREE.BoxGeometry(0.95, 0.08, 0.56);
    const wMat = new THREE.MeshStandardMaterial({
      color: def.id === "dragon" ? 0xbae6fd : 0xf472b6,
      emissive: def.id === "dragon" ? 0x38bdf8 : 0xf472b6,
      emissiveIntensity: def.id === "neon" ? 0.9 : 0.25,
      transparent: true, opacity: 0.85, roughness: 0.2,
    });
    wingL = new THREE.Group(); wingL.position.set(-0.48, 0.95, 0);
    const wlM = new THREE.Mesh(wGeo, wMat); wlM.position.x = -0.46; wingL.add(wlM);
    wingR = new THREE.Group(); wingR.position.set(0.48, 0.95, 0);
    const wrM = new THREE.Mesh(wGeo, wMat); wrM.position.x = 0.46; wingR.add(wrM);
    rig.add(wingL, wingR);
    if (def.id === "neon") neonMats.push(wMat);
  }

  // Fluffy animated tail(s)!
  tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.72, -0.58);
  if (def.id === "kitsune" || def.id === "neon") {
    // Iconic triple kitsune tails!
    for (const ang of [-0.45, 0, 0.45]) {
      const t = new THREE.Mesh(new THREE.SphereGeometry(0.28, 12, 10), mainMat);
      t.position.set(Math.sin(ang) * 0.35, 0.22, -Math.cos(ang) * 0.45);
      t.scale.set(0.75, 0.85, 1.5);
      const tip = new THREE.Mesh(new THREE.SphereGeometry(0.2, 10, 8), accMat);
      tip.position.set(Math.sin(ang) * 0.56, 0.34, -Math.cos(ang) * 0.8);
      tailPivot.add(t, tip);
    }
  } else if (def.id === "bunny") {
    const puff = new THREE.Mesh(new THREE.SphereGeometry(0.24, 12, 10), accMat);
    puff.position.set(0, 0.08, -0.15);
    tailPivot.add(puff);
  } else {
    const t = new THREE.Mesh(new THREE.SphereGeometry(0.26, 12, 10), mainMat);
    t.position.set(0, 0.22, -0.35);
    t.scale.set(0.8, 0.85, 1.35);
    tailPivot.add(t);
  }
  rig.add(tailPivot);

  // Spirit Halo / Bell / Mythic Orbiting Star Ring!
  if (def.id === "kitsune" || def.id === "neon") {
    halo = new THREE.Mesh(
      new THREE.TorusGeometry(0.38, 0.055, 8, 20),
      new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xf59e0b, emissiveIntensity: 0.9 })
    );
    halo.rotation.x = Math.PI / 2;
    halo.position.set(0, 2.05, 0.42);
    rig.add(halo);
  }
  if (def.id === "neko") {
    const bell = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), goldMat);
    bell.position.set(0, 0.92, 0.78);
    rig.add(bell);
  }
  if (def.id === "neon") {
    starRing = new THREE.Group();
    starRing.position.y = 0.85;
    for (let i = 0; i < 6; i++) {
      const a = (i / 6) * Math.PI * 2;
      const st = new THREE.Mesh(new THREE.OctahedronGeometry(0.14, 0), goldMat);
      st.position.set(Math.cos(a) * 1.15, Math.sin(i * 1.3) * 0.25, Math.sin(a) * 1.15);
      starRing.add(st);
    }
    rig.add(starRing);
  }

  return {
    root, rig, shadow, def, eyes, wingL, wingR, earL, earR, tailPivot, halo, starRing, neonMats,
    blinkTimer: 1.5 + Math.random() * 2.5,
  };
}

function createCuteBuilding(THREE, spec) {
  const group = new THREE.Group();
  const [id, , , bw, bh, style, name] = spec;
  const pal = BUILDING_PALETTES[style] || BUILDING_PALETTES.default;
  const w = Math.max(6.2, Math.min(12.5, bw * 1.65));
  const d = Math.max(5.6, Math.min(10.5, bh * 1.65));
  const h = style === "tower" ? 13.5 : style === "shelf" ? 7.8 : 5.4;

  const base = new THREE.Mesh(
    new THREE.CylinderGeometry(Math.max(w, d) * 0.76, Math.max(w, d) * 0.82, 0.65, 8),
    new THREE.MeshStandardMaterial({ color: 0xefe9e1, roughness: 0.75 })
  );
  base.position.y = 0.25; base.receiveShadow = true; base.castShadow = true; base.scale.set(1, 1, 0.92);
  group.add(base);

  const wall = new THREE.Mesh(
    new THREE.BoxGeometry(w, h, d),
    new THREE.MeshStandardMaterial({ color: pal.wall, roughness: 0.55 })
  );
  wall.position.y = h / 2 + 0.5; wall.castShadow = true; wall.receiveShadow = true;
  group.add(wall);

  const pillarMat = new THREE.MeshStandardMaterial({ color: pal.trim, roughness: 0.42 });
  const pillarGeo = new THREE.CylinderGeometry(0.42, 0.46, h + 0.2, 12);
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const p = new THREE.Mesh(pillarGeo, pillarMat);
    p.position.set(sx * (w / 2 - 0.08), h / 2 + 0.5, sz * (d / 2 - 0.08));
    p.castShadow = true; group.add(p);
  }

  const roofMat = new THREE.MeshStandardMaterial({ color: pal.roof, roughness: 0.28, metalness: 0.08 });
  if (style === "tower") {
    const spire = new THREE.Mesh(new THREE.ConeGeometry(w * 0.78, 5.2, 12), roofMat);
    spire.position.y = h + 3.0; spire.castShadow = true; group.add(spire);
    const orb = new THREE.Mesh(
      new THREE.SphereGeometry(0.58, 16, 16),
      new THREE.MeshStandardMaterial({ color: 0x7dd3fc, emissive: 0x38bdf8, emissiveIntensity: 1.7 })
    );
    orb.position.y = h + 6.4; group.add(orb);
  } else {
    const roof = new THREE.Mesh(new THREE.ConeGeometry(Math.max(w, d) * 0.86, 4.1, 4), roofMat);
    roof.rotation.y = Math.PI / 4; roof.position.y = h + 2.45;
    roof.scale.set((w / Math.max(w, d)) * 1.12, 1, (d / Math.max(w, d)) * 1.12);
    roof.castShadow = true; roof.receiveShadow = true; group.add(roof);
    const trim = new THREE.Mesh(new THREE.BoxGeometry(w + 1.2, 0.4, d + 1.2), pillarMat);
    trim.position.y = h + 0.55; trim.castShadow = true; group.add(trim);
  }

  let chimneyPos = null;
  if (style === "home" || style === "tea") {
    const ch = new THREE.Mesh(
      new THREE.CylinderGeometry(0.42, 0.5, 2.2, 10),
      new THREE.MeshStandardMaterial({ color: 0xe2d5c8, roughness: 0.65 })
    );
    ch.position.set(w * 0.28, h + 2.8, -d * 0.22);
    ch.castShadow = true; group.add(ch);
    chimneyPos = ch.position.clone().add(new THREE.Vector3(0, 1.3, 0));
  }

  // Door, mat, golden knob & awning
  const door = new THREE.Mesh(new THREE.BoxGeometry(1.7, 2.6, 0.3), new THREE.MeshStandardMaterial({ color: pal.door, roughness: 0.55 }));
  door.position.set(0, 1.8, d / 2 + 0.08); group.add(door);
  const mat = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.08, 1.1), new THREE.MeshStandardMaterial({ color: pal.awning, roughness: 0.7 }));
  mat.position.set(0, 0.58, d / 2 + 0.8); group.add(mat);
  const knob = new THREE.Mesh(new THREE.SphereGeometry(0.14, 10, 10), new THREE.MeshStandardMaterial({ color: 0xffd166, roughness: 0.2, metalness: 0.75 }));
  knob.position.set(0.52, 1.75, d / 2 + 0.28); group.add(knob);
  const awning = new THREE.Mesh(new THREE.BoxGeometry(2.9, 0.26, 1.3), new THREE.MeshStandardMaterial({ color: pal.awning, roughness: 0.36 }));
  awning.position.set(0, 3.25, d / 2 + 0.64); awning.rotation.x = 0.26; awning.castShadow = true; group.add(awning);

  // Glowing windows + cute flower boxes!
  const winMat = new THREE.MeshStandardMaterial({ color: 0xfff7cc, emissive: 0xffd27a, emissiveIntensity: 0.6, roughness: 0.14 });
  for (const sx of [-1, 1]) {
    const win = new THREE.Mesh(new THREE.BoxGeometry(1.18, 1.18, 0.24), winMat);
    win.position.set(sx * (w * 0.29), 2.9, d / 2 + 0.08); group.add(win);
    const box = new THREE.Mesh(new THREE.BoxGeometry(1.45, 0.36, 0.42), new THREE.MeshStandardMaterial({ color: 0xc08457 }));
    box.position.set(sx * (w * 0.29), 2.18, d / 2 + 0.22); group.add(box);
    for (let fi = -1; fi <= 1; fi++) {
      const fl = new THREE.Mesh(
        new THREE.SphereGeometry(0.16, 8, 8),
        new THREE.MeshStandardMaterial({ color: fi === 0 ? 0xff758f : fi < 0 ? 0xffe066 : 0xc084fc })
      );
      fl.position.set(sx * (w * 0.29) + fi * 0.38, 2.45, d / 2 + 0.24);
      group.add(fl);
    }
  }

  group.userData = { id, name, style, kind: "building", winMat, chimneyPos };
  return group;
}

// Dedicated 3D Blackwood University Campus District (Gothic-Cute Dark Academia!)
function createBlackwoodCampus(THREE, shadowTex) {
  const g = new THREE.Group();
  const slateMat = new THREE.MeshStandardMaterial({ color: 0x3b3552, roughness: 0.62 });
  const darkSlate = new THREE.MeshStandardMaterial({ color: 0x262138, roughness: 0.52 });
  const plumWall = new THREE.MeshStandardMaterial({ color: 0x4c3f66, roughness: 0.56 });
  const brassMat = new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.25, metalness: 0.65 });
  const amberGlow = new THREE.MeshStandardMaterial({ color: 0xffe8a3, emissive: 0xf59e0b, emissiveIntensity: 1.5 });
  const purpleGlow = new THREE.MeshStandardMaterial({ color: 0xe879f9, emissive: 0xa855f7, emissiveIntensity: 1.7 });
  const acidGlow = new THREE.MeshStandardMaterial({ color: 0x86efac, emissive: 0x22c55e, emissiveIntensity: 1.4 });
  const crimsonGlow = new THREE.MeshStandardMaterial({ color: 0xfca5a5, emissive: 0xef4444, emissiveIntensity: 1.8 });

  // Slate cobblestone campus quad
  const quad = new THREE.Mesh(
    new THREE.CylinderGeometry(17.5, 18.2, 0.36, 12),
    new THREE.MeshStandardMaterial({ color: 0x322c44, roughness: 0.78 })
  );
  quad.position.y = 0.14;
  quad.receiveShadow = true;
  g.add(quad);

  // Mortality Services Hall (main centerpiece!)
  const hall = new THREE.Group();
  hall.position.set(0, 0, -6);
  const hBody = new THREE.Mesh(new THREE.BoxGeometry(14, 7.6, 8.2), plumWall);
  hBody.position.y = 4.0;
  hBody.castShadow = true;
  hBody.receiveShadow = true;
  hall.add(hBody);

  const hRoof = new THREE.Mesh(new THREE.ConeGeometry(10.8, 5.2, 4), darkSlate);
  hRoof.rotation.y = Math.PI / 4;
  hRoof.position.y = 10.2;
  hRoof.scale.set(1.18, 1, 0.8);
  hRoof.castShadow = true;
  hall.add(hRoof);

  // Brass corner pilasters & steps
  for (const sx of [-1, 1]) {
    for (const sz of [-1, 1]) {
      const p = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.48, 7.8, 10), darkSlate);
      p.position.set(sx * 7.0, 4.0, sz * 4.1);
      p.castShadow = true;
      hall.add(p);
    }
  }
  const steps = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.55, 2.2), slateMat);
  steps.position.set(0, 0.45, 5.0);
  steps.receiveShadow = true;
  hall.add(steps);

  // Heavy double doors + glowing amber transom
  const door = new THREE.Mesh(new THREE.BoxGeometry(2.8, 3.8, 0.35), darkSlate);
  door.position.set(0, 2.2, 4.15);
  hall.add(door);
  const transom = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.55, 0.28), amberGlow);
  transom.position.set(0, 4.45, 4.15);
  hall.add(transom);

  // Flickering amber campus windows
  for (const wx of [-4.6, -2.5, 2.5, 4.6]) {
    for (const wy of [2.6, 5.4]) {
      const w = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.45, 0.22), amberGlow);
      w.position.set(wx, wy, 4.14);
      hall.add(w);
    }
  }

  // Glowing "Mortality Services" roof crest sign
  const sign = new THREE.Mesh(new THREE.BoxGeometry(7.2, 1.0, 0.35), purpleGlow);
  sign.position.set(0, 8.3, 4.35);
  hall.add(sign);
  g.add(hall);

  // Gothic Bell Tower (iconic silhouette!)
  const tower = new THREE.Group();
  tower.position.set(-10.5, 0, -3.5);
  const tBase = new THREE.Mesh(new THREE.BoxGeometry(4.6, 15.5, 4.6), slateMat);
  tBase.position.y = 7.75;
  tBase.castShadow = true;
  tBase.receiveShadow = true;
  tower.add(tBase);
  const tSpire = new THREE.Mesh(new THREE.ConeGeometry(3.7, 7.2, 4), darkSlate);
  tSpire.rotation.y = Math.PI / 4;
  tSpire.position.y = 19.0;
  tSpire.castShadow = true;
  tower.add(tSpire);
  // Glowing clock face on both sides
  const clock = new THREE.Mesh(new THREE.CylinderGeometry(1.35, 1.35, 0.28, 18), amberGlow);
  clock.rotation.x = Math.PI / 2;
  clock.position.set(0, 12.2, 2.34);
  tower.add(clock);
  // Pulsing crimson beacon orb on top
  const beacon = new THREE.Mesh(new THREE.SphereGeometry(0.55, 14, 14), crimsonGlow);
  beacon.position.y = 23.0;
  tower.add(beacon);
  g.add(tower);

  // Dorm B / East Stairwell with glowing vent & floating Sentient Thermos!
  const dorm = new THREE.Group();
  dorm.position.set(10.5, 0, -2.5);
  const dBody = new THREE.Mesh(new THREE.BoxGeometry(5.6, 7.2, 5.4), slateMat);
  dBody.position.y = 3.6;
  dBody.castShadow = true;
  dorm.add(dBody);
  const dRoof = new THREE.Mesh(new THREE.ConeGeometry(4.8, 3.2, 4), darkSlate);
  dRoof.rotation.y = Math.PI / 4;
  dRoof.position.y = 8.6;
  dorm.add(dRoof);
  const vent = new THREE.Mesh(new THREE.BoxGeometry(1.6, 1.1, 0.35), acidGlow);
  vent.position.set(0, 4.8, 2.75);
  dorm.add(vent);
  // Sentient silver thermos floating playfully out of the vent!
  const thermos = new THREE.Group();
  const thBody = new THREE.Mesh(
    new THREE.CylinderGeometry(0.42, 0.42, 1.35, 14),
    new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.18, metalness: 0.85 })
  );
  const thCap = new THREE.Mesh(new THREE.CylinderGeometry(0.32, 0.44, 0.38, 12), brassMat);
  thCap.position.y = 0.84;
  const thRing = new THREE.Mesh(new THREE.TorusGeometry(0.62, 0.06, 8, 18), acidGlow);
  thRing.rotation.x = Math.PI / 2;
  thermos.add(thBody, thCap, thRing);
  thermos.position.set(0, 6.8, 4.1);
  dorm.add(thermos);
  g.add(dorm);

  // Sub-Basement 4 Spectral Entrance Arch!
  const arch = new THREE.Group();
  arch.position.set(0, 0, 12.2);
  for (const sx of [-1, 1]) {
    const col = new THREE.Mesh(new THREE.CylinderGeometry(0.45, 0.58, 6.2, 10), darkSlate);
    col.position.set(sx * 3.8, 3.1, 0);
    col.castShadow = true;
    arch.add(col);
    const orb = new THREE.Mesh(new THREE.SphereGeometry(0.46, 12, 12), purpleGlow);
    orb.position.set(sx * 3.8, 6.65, 0);
    arch.add(orb);
  }
  const crossbar = new THREE.Mesh(new THREE.BoxGeometry(9.6, 0.72, 0.9), darkSlate);
  crossbar.position.y = 6.2;
  crossbar.castShadow = true;
  arch.add(crossbar);
  const rune = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.42, 0.28), purpleGlow);
  rune.position.set(0, 6.2, 0.52);
  arch.add(rune);
  g.add(arch);

  // Campus wrought-iron amber lamps
  for (const [lx, lz] of [[-5.5, 4.5], [5.5, 4.5], [-5.5, 9.5], [5.5, 9.5]]) {
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.15, 4.1, 8), darkSlate);
    pole.position.set(lx, 2.05, lz);
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.36, 10, 10), amberGlow);
    bulb.position.set(lx, 4.35, lz);
    g.add(pole, bulb);
  }

  // Iconic Blackwood Cast NPCs standing on the quad (Kevin, Lux, Death, Sgt. Rusk, Madison, Saffron!)
  const bwCast = [
    ["bw_kevin", "Kevin (Dorm C)", "Kevin", "", "", 0, 0, ["I only microwaved the thermos because it sounded lonely. Is that a felony?"], { c: "#4f46e5", a: "#86efac", h: "#3b2314" }],
    ["bw_lux", "Chancellor Lux", "Lux", "", "", 0, 0, ["Good news! The stairwell biting surcharge is now called 'Interactive Architecture'."], { c: "#7e22ce", a: "#fbbf24", h: "#1e1b2e" }],
    ["bw_death", "Director Death", "Death", "", "", 0, 0, ["Please sign the laminated waiver before entering Sub-Basement 4."], { c: "#18181b", a: "#e879f9", h: "#09090b" }],
    ["bw_rusk", "Sgt. Rusk", "Sgt. Rusk", "", "", 0, 0, ["No arrests until after finals. I refuse to file the paperwork twice."], { c: "#1e3a5f", a: "#fb923c", h: "#475569" }],
    ["bw_madison", "Madison", "Madison", "", "", 0, 0, ["Want a pumpkin cupcake? Totally legal. Definitely not persuasive."], { c: "#be185d", a: "#fde047", h: "#2b1d2e" }],
  ];
  const bwNpcs = [];
  bwCast.forEach((npc, i) => {
    const m = createNpcVillager(THREE, npc, shadowTex);
    const nx = (i - 2) * 3.1;
    const nz = 1.6 + (i % 2) * 2.2;
    m.position.set(nx, 0.16, nz);
    m.userData.isBlackwood = true;
    g.add(m);
    bwNpcs.push(m);
  });

  g.userData = { beacon, thermos, bwNpcs, amberGlow, purpleGlow };
  return g;
}

function createToriiGate(THREE) {
  const g = new THREE.Group();
  const red = new THREE.MeshStandardMaterial({ color: 0xe63946, roughness: 0.42 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x2b2d42, roughness: 0.58 });
  const gold = new THREE.MeshStandardMaterial({ color: 0xffd166, roughness: 0.28, metalness: 0.58 });
  const lanGlow = new THREE.MeshStandardMaterial({ color: 0xffedd5, emissive: 0xff9f1c, emissiveIntensity: 1.4, roughness: 0.3 });
  for (const sx of [-1, 1]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(1.05, 8.4, 1.05), red);
    col.position.set(sx * 4.4, 4.2, 0); col.castShadow = true; col.receiveShadow = true; g.add(col);
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.58, 1.15, 1.58), dark);
    base.position.set(sx * 4.4, 0.58, 0); base.castShadow = true; g.add(base);
    const collar = new THREE.Mesh(new THREE.BoxGeometry(1.32, 0.35, 1.32), dark);
    collar.position.set(sx * 4.4, 1.3, 0); g.add(collar);
    // Hanging voxel lantern under crossbeam
    const cord = new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.9, 0.14), dark);
    cord.position.set(sx * 3.1, 5.95, 0.65);
    const lan = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.85, 0.68), lanGlow);
    lan.position.set(sx * 3.1, 5.25, 0.65);
    const lCap = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.2, 0.84), dark);
    lCap.position.set(sx * 3.1, 5.72, 0.65);
    g.add(cord, lan, lCap);
  }
  const top = new THREE.Mesh(new THREE.BoxGeometry(12.2, 0.88, 1.25), red);
  top.position.y = 8.4; top.castShadow = true; g.add(top);
  const cap = new THREE.Mesh(new THREE.BoxGeometry(13.2, 0.48, 1.52), dark);
  cap.position.y = 8.98; cap.castShadow = true; g.add(cap);
  // Upturned stepped voxel wing tips
  for (const sx of [-1, 1]) {
    const tip = new THREE.Mesh(new THREE.BoxGeometry(1.2, 0.55, 1.56), dark);
    tip.position.set(sx * 6.9, 9.3, 0); tip.castShadow = true; g.add(tip);
  }
  const mid = new THREE.Mesh(new THREE.BoxGeometry(10.4, 0.58, 0.82), red);
  mid.position.y = 6.55; mid.castShadow = true; g.add(mid);
  const plaque = new THREE.Mesh(new THREE.BoxGeometry(1.25, 1.75, 0.36), dark);
  plaque.position.y = 7.45; g.add(plaque);
  const plaqueTrim = new THREE.Mesh(new THREE.BoxGeometry(1.42, 1.92, 0.24), gold);
  plaqueTrim.position.y = 7.45; g.add(plaqueTrim);
  return g;
}

function createWishingFountain(THREE) {
  const g = new THREE.Group();
  const stone = new THREE.MeshStandardMaterial({ color: 0xf4eee5, roughness: 0.68 });
  const stoneDark = new THREE.MeshStandardMaterial({ color: 0xd6cec2, roughness: 0.78 });
  const waterMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.35, roughness: 0.14, metalness: 0.12, transparent: true, opacity: 0.88 });
  // Stepped square-ish voxel basin
  const base = new THREE.Mesh(new THREE.BoxGeometry(8.6, 0.55, 8.6), stoneDark);
  base.position.y = 0.27; base.castShadow = true; base.receiveShadow = true; g.add(base);
  const rimOuter = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.72, 7.8), stone);
  rimOuter.position.y = 0.78; rimOuter.castShadow = true; rimOuter.receiveShadow = true; g.add(rimOuter);
  const pool = new THREE.Mesh(new THREE.BoxGeometry(6.4, 0.24, 6.4), waterMat);
  pool.position.y = 1.08; g.add(pool);
  // Corner voxel pillars with glowing water lanterns
  for (const sx of [-1, 1]) for (const sz of [-1, 1]) {
    const cap = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.05, 1.1), stoneDark);
    cap.position.set(sx * 3.55, 1.1, sz * 3.55); cap.castShadow = true; g.add(cap);
  }
  const ped = new THREE.Mesh(new THREE.BoxGeometry(1.75, 2.2, 1.75), stone);
  ped.position.y = 1.95; ped.castShadow = true; g.add(ped);
  const bowl = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.62, 3.2), stone);
  bowl.position.y = 3.1; bowl.castShadow = true; g.add(bowl);
  const bowlWater = new THREE.Mesh(new THREE.BoxGeometry(2.55, 0.2, 2.55), waterMat);
  bowlWater.position.y = 3.36; g.add(bowlWater);
  const topOrb = new THREE.Mesh(
    new THREE.BoxGeometry(0.92, 0.92, 0.92),
    new THREE.MeshStandardMaterial({ color: 0xffd27a, emissive: 0xf59e0b, emissiveIntensity: 1.15, roughness: 0.16 })
  );
  topOrb.position.y = 4.35; topOrb.rotation.set(0.4, Math.PI / 4, 0.2); g.add(topOrb);

  const drops = [];
  const dropGeo = new THREE.BoxGeometry(0.24, 0.24, 0.24);
  const dropMat = new THREE.MeshStandardMaterial({ color: 0xe0f2fe, emissive: 0x7dd3fc, emissiveIntensity: 0.68 });
  for (let i = 0; i < 18; i++) {
    const m = new THREE.Mesh(dropGeo, dropMat);
    m.userData = { angle: (Math.PI * 2 * i) / 18, phase: i / 18 };
    drops.push(m); g.add(m);
  }
  g.userData = { drops, topOrb };
  return g;
}

function createFoxAvatar(THREE, shadowTex) {
  const root = new THREE.Group();
  const bodyGroup = new THREE.Group();
  root.add(bodyGroup);

  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(2.5, 2.5),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2;
  shadow.position.y = 0.05;
  root.add(shadow);

  const orange = new THREE.MeshStandardMaterial({ color: 0xff8c42, roughness: 0.4 });
  const cream = new THREE.MeshStandardMaterial({ color: 0xfff3e0, roughness: 0.44 });
  const dark = new THREE.MeshStandardMaterial({ color: 0x1e1b2e, roughness: 0.2 });
  const scarf = new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.36 });

  const torso = new THREE.Mesh(new THREE.CapsuleGeometry(0.58, 0.45, 10, 16), orange);
  torso.position.y = 1.1; torso.castShadow = true; bodyGroup.add(torso);
  const belly = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 12), cream);
  belly.position.set(0, 1.05, 0.36); belly.scale.set(0.9, 1.05, 0.5); bodyGroup.add(belly);
  const sc = new THREE.Mesh(new THREE.TorusGeometry(0.52, 0.14, 10, 18), scarf);
  sc.rotation.x = Math.PI / 2; sc.position.y = 1.62; sc.castShadow = true; bodyGroup.add(sc);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.76, 18, 16), orange);
  head.position.y = 2.22; head.scale.set(1.08, 0.94, 1.02); head.castShadow = true; bodyGroup.add(head);
  const snout = new THREE.Mesh(new THREE.SphereGeometry(0.42, 14, 12), cream);
  snout.position.set(0, 2.02, 0.52); snout.scale.set(1.15, 0.72, 0.85); bodyGroup.add(snout);
  const nose = new THREE.Mesh(new THREE.SphereGeometry(0.11, 10, 10), dark);
  nose.position.set(0, 2.1, 0.86); bodyGroup.add(nose);

  const eyes = addCuteEyes(THREE, bodyGroup, 0.31, 2.3, 0.62, 0.14);

  for (const sx of [-1, 1]) {
    const ear = new THREE.Mesh(new THREE.ConeGeometry(0.32, 0.72, 10), orange);
    ear.position.set(sx * 0.48, 2.95, 0.02); ear.rotation.z = -sx * 0.26; ear.castShadow = true; bodyGroup.add(ear);
    const inner = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.44, 8), cream);
    inner.position.set(sx * 0.48, 2.9, 0.14); inner.rotation.z = -sx * 0.26; bodyGroup.add(inner);
  }

  const legGeo = new THREE.CapsuleGeometry(0.18, 0.28, 8, 10);
  const legL = new THREE.Mesh(legGeo, dark); legL.position.set(-0.27, 0.38, 0); legL.castShadow = true;
  const legR = legL.clone(); legR.position.x = 0.27;
  bodyGroup.add(legL, legR);

  const armGeo = new THREE.CapsuleGeometry(0.16, 0.26, 8, 10);
  const armL = new THREE.Mesh(armGeo, orange); armL.position.set(-0.68, 1.18, 0); armL.rotation.z = 0.32; armL.castShadow = true;
  const armR = armL.clone(); armR.position.x = 0.68; armR.rotation.z = -0.32;
  bodyGroup.add(armL, armR);

  const tailPivot = new THREE.Group();
  tailPivot.position.set(0, 0.92, -0.52);
  const tailBase = new THREE.Mesh(new THREE.SphereGeometry(0.46, 14, 12), orange);
  tailBase.position.set(0, 0.22, -0.45); tailBase.scale.set(0.88, 0.85, 1.45); tailBase.castShadow = true;
  const tailTip = new THREE.Mesh(new THREE.SphereGeometry(0.32, 12, 10), cream);
  tailTip.position.set(0, 0.36, -0.96);
  tailPivot.add(tailBase, tailTip);
  bodyGroup.add(tailPivot);

  return { root, bodyGroup, legL, legR, armL, armR, tailPivot, eyes, shadow, blinkTimer: 2.2 };
}

function createNpcVillager(THREE, npc, shadowTex) {
  const [, title, shortName, , , , , lines, look] = npc;
  const g = new THREE.Group();
  const shadow = new THREE.Mesh(
    new THREE.PlaneGeometry(1.9, 1.9),
    new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false })
  );
  shadow.rotation.x = -Math.PI / 2; shadow.position.y = 0.04; g.add(shadow);

  const body = new THREE.Mesh(new THREE.CapsuleGeometry(0.45, 0.42, 8, 12), new THREE.MeshStandardMaterial({ color: look?.c || "#6366f1", roughness: 0.45 }));
  body.position.y = 0.88; body.castShadow = true; g.add(body);
  const head = new THREE.Mesh(new THREE.SphereGeometry(0.48, 14, 12), new THREE.MeshStandardMaterial({ color: 0xffe4cc, roughness: 0.44 }));
  head.position.y = 1.82; head.castShadow = true; g.add(head);
  const hair = new THREE.Mesh(new THREE.SphereGeometry(0.51, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.58), new THREE.MeshStandardMaterial({ color: look?.h || "#2d1f2d", roughness: 0.5 }));
  hair.position.y = 1.88; g.add(hair);
  const badge = new THREE.Mesh(new THREE.SphereGeometry(0.14, 8, 8), new THREE.MeshStandardMaterial({ color: look?.a || "#ffd166", emissive: look?.a || "#ffd166", emissiveIntensity: 0.5 }));
  badge.position.set(0, 2.55, 0); g.add(badge);
  addCuteEyes(THREE, g, 0.17, 1.82, 0.41, 0.068);

  g.userData = { name: shortName || title, title: title || shortName, line: (lines && lines[0]) || "Welcome to Kitsune World!", badge, phase: Math.random() * Math.PI * 2, kind: "npc" };
  return g;
}

function createCloud(THREE) {
  const g = new THREE.Group();
  const topMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.92 });
  const baseMat = new THREE.MeshStandardMaterial({ color: 0xe6effc, roughness: 0.95 });
  const slabs = [
    [10, 1.5, 5.5, 0, 0, 0, baseMat],
    [6.5, 1.8, 4.4, -1.2, 1.2, 0.2, topMat],
    [4.6, 1.4, 3.6, 2.6, 0.95, -0.4, topMat],
    [3.8, 1.1, 3.2, -3.8, 0.55, -0.3, topMat],
  ];
  for (const [w, h, d, x, y, z, mat] of slabs) {
    const blk = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
    blk.position.set(x, y, z);
    g.add(blk);
  }
  return g;
}

export async function mountWorld3D(container, opts = {}) {
  const THREE = await loadThree();

  const root = document.createElement("div");
  root.className = "kw3d-root";
  root.innerHTML = `
    <canvas class="kw3d-canvas"></canvas>
    <div class="kw3d-hud">
      <div class="kw3d-pill kw3d-brand">🦊 Kitsune World <b>3D</b></div>
      <div class="kw3d-pill" data-kw3d-zone>Hollow Pine Plaza</div>
      <div class="kw3d-pill kw3d-stats">
        <span>🪙 <b data-kw3d-coins>0</b></span>
        <span>✨ <b data-kw3d-orbs>0</b></span>
        <span><b>7</b> Pets</span>
        <span><b>243</b> Buildings</span>
      </div>
    </div>
    <div class="kw3d-topbar">
      <button type="button" class="kw3d-btn" data-kw3d-shop style="background:#fef3c7;color:#92400e;border-color:#fbbf24">🛒 Shop</button>
      <button type="button" class="kw3d-btn" data-kw3d-race title="Start Star Ring Chase! (+15 coins/ring)">⭐ Race</button>
      <button type="button" class="kw3d-btn" data-kw3d-ride title="Ride / Fly your pet (R)">🚀 Ride</button>
      <button type="button" class="kw3d-btn" data-kw3d-firework title="Launch 3D Fireworks (F)">🎆 Boom</button>
      <button type="button" class="kw3d-btn" data-kw3d-aurora title="Toggle Aurora Borealis & Starfall" style="background:rgba(99,102,241,0.28);color:#e0e7ff;border-color:#818cf8">🌌 Aurora</button>
      <button type="button" class="kw3d-btn" data-kw3d-meteor title="Trigger Shooting Star Meteor Shower!" style="background:rgba(245,158,11,0.28);color:#fef3c7;border-color:#fbbf24">☄️ Meteors</button>
      <button type="button" class="kw3d-btn" data-kw3d-emote title="Dance / Spin / Backflip (G)">💃 Dance</button>
      <button type="button" class="kw3d-btn" data-kw3d-tnt title="Drop a TNT Crate (B)" style="background:#7f1d1d;color:#fecaca;border-color:#ef4444">🧨 TNT</button>
      <button type="button" class="kw3d-btn" data-kw3d-pets-toggle>🐾 Pets</button>
      <button type="button" class="kw3d-btn" data-kw3d-heart>❤️ Pet</button>
      <button type="button" class="kw3d-btn" data-kw3d-bw style="background:#3b2654;color:#fde68a;border-color:#c084fc">⚰️ Blackwood</button>
      <button type="button" class="kw3d-btn" data-kw3d-tp-toggle>📍 Travel</button>
      <button type="button" class="kw3d-btn" data-kw3d-cycle title="Auto-cycle day/night sky">⏱ Sky</button>
      <button type="button" class="kw3d-btn" data-kw3d-tour>🎬 Tour</button>
      <button type="button" class="kw3d-btn" data-kw3d-snap title="Save 3D Postcard PNG">📸</button>
      <button type="button" class="kw3d-btn" data-kw3d-2d>🗺️ 2D</button>
    </div>
    <div class="kw3d-tp-pop kw3d-shop-pop" hidden>
      <button type="button" data-buy="crown"><span>👑 Golden Crown</span> <small style="opacity:.75;float:right">15 🪙</small></button>
      <button type="button" data-buy="wizard"><span>🎩 Starlight Hat</span> <small style="opacity:.75;float:right">20 🪙</small></button>
      <button type="button" data-buy="halo"><span>😇 Spirit Halo</span> <small style="opacity:.75;float:right">15 🪙</small></button>
      <button type="button" data-buy="aura"><span>🌈 Rainbow Aura</span> <small style="opacity:.75;float:right">25 🪙</small></button>
      <button type="button" data-buy="show" style="background:#ffe4ef"><span>🎆 Mega Firework Show!</span> <small style="opacity:.75;float:right">FREE</small></button>
    </div>
    <div class="kw3d-tp-pop kw3d-pets-pop" hidden>
      <button type="button" data-pet-squad="1" style="background:#ffe4ef"><span>✨ Toggle Full Pet Squad!</span></button>
      ${PET_DEFS.map((p) => `<button type="button" data-equip-pet="${p.id}"><span>${p.icon} ${p.name}</span> <small style="opacity:.65;float:right">${p.rarity}</small></button>`).join("")}
    </div>
    <div class="kw3d-tp-pop kw3d-travel-pop" hidden>
      ${LANDMARKS.map((l) => `<button type="button" data-tp="${l.id}"><span>${l.icon} ${l.name}</span></button>`).join("")}
    </div>
    <div class="kw3d-prompt" hidden></div>
    <canvas class="kw3d-minimap" width="118" height="118" aria-label="3D World minimap" style="position:absolute;left:14px;bottom:14px;width:118px;height:118px;border-radius:50%;border:2px solid rgba(255,255,255,0.45);background:rgba(15,23,42,0.58);backdrop-filter:blur(6px);box-shadow:0 8px 24px rgba(0,0,0,0.35);pointer-events:none;z-index:8"></canvas>
    <div class="kw3d-dialog" hidden>
      <strong data-d-title></strong>
      <p data-d-text></p>
      <button type="button" class="kw3d-btn primary" data-d-close>Close</button>
    </div>
    <div class="kw3d-tour" hidden>
      <div class="kw3d-tour-tag" data-t-tag></div>
      <div class="kw3d-tour-row">
        <div>
          <h3 data-t-name></h3>
          <p data-t-desc></p>
        </div>
        <div class="kw3d-tour-ctrls">
          <button type="button" class="kw3d-btn" data-t-prev>◀</button>
          <button type="button" class="kw3d-btn" data-t-next>Next ▶</button>
          <button type="button" class="kw3d-btn primary" data-t-skip>Play Now</button>
        </div>
      </div>
      <div class="kw3d-tour-bar"><i data-t-bar></i></div>
    </div>
    <div class="kw3d-hint">WASD Move · Shift Sprint · Space Jump · R Ride/Fly · F Firework · B TNT · G Dance · P Hearts · E Talk/Ignite</div>
  `;
  container.appendChild(root);

  const canvas = root.querySelector(".kw3d-canvas");
  const zoneEl = root.querySelector("[data-kw3d-zone]");
  const coinsEl = root.querySelector("[data-kw3d-coins]");
  const orbsEl = root.querySelector("[data-kw3d-orbs]");
  const rideBtn = root.querySelector("[data-kw3d-ride]");
  const petsPop = root.querySelector(".kw3d-pets-pop");
  const shopPop = root.querySelector(".kw3d-shop-pop");
  const tpPop = root.querySelector(".kw3d-travel-pop");
  const promptEl = root.querySelector(".kw3d-prompt");
  const dlgEl = root.querySelector(".kw3d-dialog");
  const tourEl = root.querySelector(".kw3d-tour");
  const tTag = root.querySelector("[data-t-tag]");
  const tName = root.querySelector("[data-t-name]");
  const tDesc = root.querySelector("[data-t-desc]");
  const tBar = root.querySelector("[data-t-bar]");

  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.12;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;

  const scene = new THREE.Scene();
  let curVibe = opts.vibe || "natural";
  let pal = VIBE_PALETTES[curVibe] || VIBE_PALETTES.natural;
  scene.fog = new THREE.FogExp2(pal.fog, pal.fogDensity);

  const camera = new THREE.PerspectiveCamera(54, 16 / 9, 0.2, 650);
  camera.position.set(0, 14, 24);

  const shadowTex = makeShadowTexture(THREE);
  const glowTex = makeGlowTexture(THREE);
  const cobbleTex = makeCobbleTexture(THREE);
  const heartTex = makeHeartTexture(THREE);

  const sky = buildSkyDome(THREE, pal);
  scene.add(sky);

  const rainbow = createRainbow(THREE);
  scene.add(rainbow);

  const hemi = new THREE.HemisphereLight(pal.hemiSky, pal.hemiGround, pal.hemiInt);
  scene.add(hemi);
  const sun = new THREE.DirectionalLight(pal.sunColor, pal.sunInt);
  sun.position.set(...pal.sunPos);
  sun.castShadow = true;
  sun.shadow.mapSize.set(2048, 2048);
  sun.shadow.camera.near = 2; sun.shadow.camera.far = 230;
  const sd = 64;
  sun.shadow.camera.left = -sd; sun.shadow.camera.right = sd; sun.shadow.camera.top = sd; sun.shadow.camera.bottom = -sd;
  sun.shadow.bias = -0.0003;
  sun.shadow.normalBias = 0.04;
  sun.shadow.radius = 2.0;
  scene.add(sun);
  const rim = new THREE.DirectionalLight(pal.rimColor, pal.rimInt);
  rim.position.set(-45, 32, -52);
  scene.add(rim);

  // ===== VOXEL QUALITY TEXTURE SUITE (NearestFilter pixel-art PBR + bump maps) =====
  function makeVoxelTex(size, drawFn, repeatX = 1, repeatY = 1, isColor = true) {
    const cv = document.createElement("canvas");
    cv.width = size; cv.height = size;
    const ctx = cv.getContext("2d");
    drawFn(ctx, size);
    const tex = new THREE.CanvasTexture(cv);
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
    tex.magFilter = THREE.NearestFilter;
    tex.minFilter = THREE.LinearMipmapLinearFilter;
    if (isColor) tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }

  const voxelGrassTex = makeVoxelTex(32, (ctx, s) => {
    const shades = ["#6fd67e", "#63cc73", "#7ce08a", "#58be68", "#88e694"];
    for (let y = 0; y < s; y += 2) {
      for (let x = 0; x < s; x += 2) {
        const n = hash(x * 13.7 + y * 29.3);
        ctx.fillStyle = shades[Math.floor(n * shades.length) % shades.length];
        ctx.fillRect(x, y, 2, 2);
      }
    }
    // Tiny pixel clover / blade flecks
    ctx.fillStyle = "#a7f3a0";
    for (let i = 0; i < 16; i++) {
      const fx = Math.floor(hash(i * 4.1) * (s / 2)) * 2;
      const fy = Math.floor(hash(i * 9.7) * (s / 2)) * 2;
      ctx.fillRect(fx, fy, 2, 2);
    }
  }, 36, 36, true);

  const voxelGrassBump = makeVoxelTex(32, (ctx, s) => {
    for (let y = 0; y < s; y += 2) {
      for (let x = 0; x < s; x += 2) {
        const v = 100 + Math.floor(hash(x * 11.3 + y * 17.9) * 140);
        ctx.fillStyle = `rgb(${v},${v},${v})`;
        ctx.fillRect(x, y, 2, 2);
      }
    }
  }, 36, 36, false);

  const voxelCobbleTex = makeVoxelTex(32, (ctx, s) => {
    ctx.fillStyle = "#9c938a";
    ctx.fillRect(0, 0, s, s);
    const stones = [
      [1, 1, 14, 14, "#efe6dc"], [17, 1, 14, 14, "#e6dbd0"],
      [1, 17, 10, 14, "#e3d6c8"], [13, 17, 18, 14, "#f4ece2"],
    ];
    for (const [x, y, w, h, c] of stones) {
      ctx.fillStyle = c;
      ctx.fillRect(x, y, w, h);
      ctx.fillStyle = "rgba(255,255,255,0.4)";
      ctx.fillRect(x, y, w, 2);
      ctx.fillRect(x, y, 2, h);
      ctx.fillStyle = "rgba(80,60,45,0.18)";
      ctx.fillRect(x, y + h - 2, w, 2);
      ctx.fillRect(x + w - 2, y, 2, h);
    }
    // Subtle moss pixel accents
    ctx.fillStyle = "#74c69d";
    ctx.fillRect(15, 14, 2, 2);
    ctx.fillRect(10, 30, 2, 2);
  }, 9, 9, true);

  const voxelCobbleBump = makeVoxelTex(32, (ctx, s) => {
    ctx.fillStyle = "#222";
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#eee";
    ctx.fillRect(1, 1, 14, 14);
    ctx.fillRect(17, 1, 14, 14);
    ctx.fillRect(1, 17, 10, 14);
    ctx.fillRect(13, 17, 18, 14);
  }, 9, 9, false);

  const voxelBarkTex = makeVoxelTex(16, (ctx, s) => {
    const cols = ["#8d5b3c", "#7a4c30", "#9c6644", "#6e4228"];
    for (let x = 0; x < s; x += 2) {
      for (let y = 0; y < s; y += 2) {
        const n = hash(x * 7.1 + Math.floor(y / 4) * 13.3);
        ctx.fillStyle = cols[Math.floor(n * cols.length) % cols.length];
        ctx.fillRect(x, y, 2, 2);
      }
    }
  }, 1, 2, true);

  const voxelLeafSakuraTex = makeVoxelTex(16, (ctx, s) => {
    const cols = ["#ffb7d5", "#ffa3ca", "#ff8fc0", "#ffd1e6", "#ff9ac4"];
    for (let y = 0; y < s; y += 2) {
      for (let x = 0; x < s; x += 2) {
        const n = hash(x * 19.1 + y * 31.7);
        ctx.fillStyle = cols[Math.floor(n * cols.length) % cols.length];
        ctx.fillRect(x, y, 2, 2);
      }
    }
  }, 1, 1, true);

  const voxelLeafGreenTex = makeVoxelTex(16, (ctx, s) => {
    const cols = ["#52b788", "#40916c", "#74c69d", "#2d6a4f", "#64c796"];
    for (let y = 0; y < s; y += 2) {
      for (let x = 0; x < s; x += 2) {
        const n = hash(x * 23.3 + y * 17.1);
        ctx.fillStyle = cols[Math.floor(n * cols.length) % cols.length];
        ctx.fillRect(x, y, 2, 2);
      }
    }
  }, 1, 1, true);

  const voxelWaterTex = makeVoxelTex(32, (ctx, s) => {
    ctx.fillStyle = "#38bdf8";
    ctx.fillRect(0, 0, s, s);
    for (let y = 0; y < s; y += 4) {
      for (let x = 0; x < s; x += 4) {
        const n = hash(x * 5.7 + y * 9.1);
        if (n > 0.72) {
          ctx.fillStyle = "#7dd3fc";
          ctx.fillRect(x, y, 4, 2);
        } else if (n < 0.22) {
          ctx.fillStyle = "#0ea5e9";
          ctx.fillRect(x, y, 4, 4);
        }
      }
    }
  }, 28, 28, true);

  // Sculpted pastel island terrain with crisp voxel grass PBR texture & bump relief
  const tGeo = new THREE.PlaneGeometry(210, 210, 72, 72);
  tGeo.rotateX(-Math.PI / 2);
  const tPos = tGeo.attributes.position;
  const colors = new Float32Array(tPos.count * 3);
  const col = new THREE.Color();
  for (let i = 0; i < tPos.count; i++) {
    const x = tPos.getX(i), z = tPos.getZ(i);
    tPos.setY(i, groundHeight(x, z));
    const r = Math.hypot(x, z);
    if (r < 12.5) col.setHex(0xfff4dc);
    else if (r < 72) col.setHex(hash(x * 0.17 + z * 0.23) > 0.5 ? 0xdfffe2 : 0xcaf7d0);
    else col.setHex(0xffe5b4);
    colors[i * 3] = col.r; colors[i * 3 + 1] = col.g; colors[i * 3 + 2] = col.b;
  }
  tGeo.setAttribute("color", new THREE.BufferAttribute(colors, 3));
  tGeo.computeVertexNormals();
  const terrain = new THREE.Mesh(
    tGeo,
    new THREE.MeshStandardMaterial({
      vertexColors: true,
      map: voxelGrassTex,
      bumpMap: voxelGrassBump,
      bumpScale: 0.14,
      roughness: 0.86,
    })
  );
  terrain.receiveShadow = true;
  scene.add(terrain);

  // Handcrafted textured voxel cobblestone plaza disc + stepped stone curb ring
  const plazaDisc = new THREE.Mesh(
    new THREE.CylinderGeometry(16, 16.4, 0.16, 36),
    new THREE.MeshStandardMaterial({ map: voxelCobbleTex, bumpMap: voxelCobbleBump, bumpScale: 0.18, roughness: 0.72 })
  );
  plazaDisc.position.y = 0.04;
  plazaDisc.receiveShadow = true;
  scene.add(plazaDisc);

  const curbGeo = new THREE.BoxGeometry(1.15, 0.32, 0.75);
  const curbMat = new THREE.MeshStandardMaterial({ color: 0xe6dcd1, roughness: 0.72 });
  const curbCount = 36;
  const plazaCurb = new THREE.InstancedMesh(curbGeo, curbMat, curbCount);
  plazaCurb.castShadow = true; plazaCurb.receiveShadow = true;
  const curbDummy = new THREE.Object3D();
  for (let i = 0; i < curbCount; i++) {
    const ang = (i / curbCount) * Math.PI * 2;
    const rad = 16.2;
    curbDummy.position.set(Math.cos(ang) * rad, 0.14, Math.sin(ang) * rad);
    curbDummy.rotation.set(0, -ang + Math.PI / 2, 0);
    curbDummy.scale.set(1, i % 2 === 0 ? 1 : 0.82, 1);
    curbDummy.updateMatrix();
    plazaCurb.setMatrixAt(i, curbDummy.matrix);
  }
  scene.add(plazaCurb);

  // Radiating pastel voxel cobblestone walkways
  const pathMat = new THREE.MeshStandardMaterial({ map: voxelCobbleTex, bumpMap: voxelCobbleBump, bumpScale: 0.16, roughness: 0.74 });
  for (const [len, rotY, px, pz] of [[92, 0, 0, 0], [108, Math.PI / 2, 0, 0], [60, Math.PI / 4, -18, 12]]) {
    const p = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.14, len), pathMat);
    p.position.set(px, 0.05, pz); p.rotation.y = rotY; p.receiveShadow = true; scene.add(p);
  }

  // Animated pixel-caustic turquoise ocean + white shoreline foam ring!
  const waterGeo = new THREE.PlaneGeometry(520, 520, 48, 48);
  waterGeo.rotateX(-Math.PI / 2);
  const water = new THREE.Mesh(
    waterGeo,
    new THREE.MeshStandardMaterial({
      color: 0x5cc8ff,
      map: voxelWaterTex,
      roughness: 0.16,
      metalness: 0.12,
      transparent: true,
      opacity: 0.88,
    })
  );
  water.position.y = -2.1; water.receiveShadow = true; scene.add(water);
  const wPos = waterGeo.attributes.position;
  const wBase = new Float32Array(wPos.count);
  for (let i = 0; i < wPos.count; i++) wBase[i] = wPos.getY(i);

  const foamRing = new THREE.Mesh(
    new THREE.RingGeometry(82, 86.5, 64),
    new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.45, side: THREE.DoubleSide })
  );
  foamRing.rotation.x = -Math.PI / 2;
  foamRing.position.y = -1.92;
  scene.add(foamRing);

  // Hovering floating sky islands around the horizon!
  const skyIslands = [];
  for (const [ix, iy, iz, sc, seed] of [
    [-78, 22, -62, 1.15, 0.4],
    [82, 26, -54, 1.3, 1.6],
    [92, 19, 48, 1.0, 2.7],
    [-86, 25, 58, 1.1, 4.1],
  ]) {
    const isl = createSkyIsland(THREE, seed);
    isl.position.set(ix, iy, iz);
    isl.scale.setScalar(sc);
    isl.userData = { baseY: iy, phase: seed };
    scene.add(isl);
    skyIslands.push(isl);
  }

  // Central Wishing Fountain & Scarlet Torii Gate
  const fountain = createWishingFountain(THREE);
  scene.add(fountain);
  const torii = createToriiGate(THREE);
  torii.position.set(0, groundHeight(0, -34), -34);
  scene.add(torii);

  // Voxel Stone Shrine Lanterns lining the North Torii Avenue
  const slStoneMat = new THREE.MeshStandardMaterial({ color: 0xb8bec9, roughness: 0.88 });
  const slDarkMat = new THREE.MeshStandardMaterial({ color: 0x4b5563, roughness: 0.82 });
  const slGlowMat = new THREE.MeshStandardMaterial({ color: 0xfff3b0, emissive: 0xffb703, emissiveIntensity: 1.45, roughness: 0.25 });
  function addVoxelLantern(lx, lz) {
    const g = new THREE.Group();
    const base = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.45, 1.15), slStoneMat);
    base.position.y = 0.22; base.castShadow = true; base.receiveShadow = true;
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.48, 2.0, 0.48), slStoneMat);
    post.position.y = 1.4; post.castShadow = true;
    const tray = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.22, 0.95), slDarkMat);
    tray.position.y = 2.5;
    const core = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.72, 0.68), slGlowMat);
    core.position.y = 2.95;
    const roof1 = new THREE.Mesh(new THREE.BoxGeometry(1.38, 0.28, 1.38), slDarkMat);
    roof1.position.y = 3.45; roof1.castShadow = true;
    const roof2 = new THREE.Mesh(new THREE.BoxGeometry(0.82, 0.24, 0.82), slDarkMat);
    roof2.position.y = 3.72;
    const finial = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.28, 0.32), slStoneMat);
    finial.position.y = 3.96;
    g.add(base, post, tray, core, roof1, roof2, finial);
    g.position.set(lx, groundHeight(lx, lz), lz);
    scene.add(g);
  }
  for (const lz of [-18, -24, -30, 18, 26]) {
    addVoxelLantern(-4.8, lz);
    addVoxelLantern(4.8, lz);
  }
  for (const lx of [-18, 18]) {
    addVoxelLantern(lx, -4.8);
    addVoxelLantern(lx, 4.8);
  }

  // Voxel Hedge Planters framing Hollow Pine Plaza quadrants
  const hedgeMat = new THREE.MeshStandardMaterial({ map: voxelLeafGreenTex, roughness: 0.84 });
  const planterMat = new THREE.MeshStandardMaterial({ color: 0x9c6644, roughness: 0.82 });
  for (const [hx, hz, ry] of [
    [-11.5, -11.5, 0.78], [11.5, -11.5, -0.78],
    [-11.5, 11.5, -0.78], [11.5, 11.5, 0.78],
  ]) {
    const hg = new THREE.Group();
    const box = new THREE.Mesh(new THREE.BoxGeometry(3.6, 0.65, 1.25), planterMat);
    box.position.y = 0.32; box.castShadow = true; box.receiveShadow = true;
    const bush = new THREE.Mesh(new THREE.BoxGeometry(3.3, 0.95, 1.05), hedgeMat);
    bush.position.y = 1.05; bush.castShadow = true; bush.receiveShadow = true;
    const trim = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.32, 0.42), new THREE.MeshStandardMaterial({ color: 0xffa8cc, roughness: 0.6 }));
    trim.position.set(-0.9, 1.62, 0);
    const trim2 = trim.clone(); trim2.position.set(0.9, 1.62, 0);
    hg.add(box, bush, trim, trim2);
    hg.position.set(hx, 0.08, hz);
    hg.rotation.y = ry;
    scene.add(hg);
  }

  // Voxel Wooden Harbor Pier extending south into the pixel-caustic sea
  const pierGroup = new THREE.Group();
  const plankMat = new THREE.MeshStandardMaterial({ color: 0xb08968, roughness: 0.86 });
  const pilingMat = new THREE.MeshStandardMaterial({ color: 0x6f4e37, roughness: 0.9 });
  for (let pz = 72; pz <= 92; pz += 1.45) {
    const plank = new THREE.Mesh(new THREE.BoxGeometry(5.8, 0.32, 1.25), plankMat);
    plank.position.set(0, -1.0, pz);
    plank.castShadow = true; plank.receiveShadow = true;
    pierGroup.add(plank);
  }
  for (const pz of [74, 80, 86, 92]) {
    for (const px of [-2.4, 2.4]) {
      const post = new THREE.Mesh(new THREE.BoxGeometry(0.55, 3.6, 0.55), pilingMat);
      post.position.set(px, -1.7, pz);
      post.castShadow = true;
      pierGroup.add(post);
    }
  }
  // Glowing harbor pier lamp at the end
  const pierLamp = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.85, 0.75), slGlowMat);
  pierLamp.position.set(-2.4, 0.55, 92);
  const pierCap = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.28, 1.15), slDarkMat);
  pierCap.position.set(-2.4, 1.1, 92);
  pierGroup.add(pierLamp, pierCap);
  scene.add(pierGroup);

  // Moored bobbing voxel rowboat beside the pier
  const boat = new THREE.Group();
  const boatWood = new THREE.MeshStandardMaterial({ color: 0x9c6644, roughness: 0.82 });
  const boatTrim = new THREE.MeshStandardMaterial({ color: 0x7f4f24, roughness: 0.86 });
  const bFloor = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.28, 5.2), boatWood);
  bFloor.position.y = 0.0;
  const bSideL = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.78, 5.2), boatTrim);
  bSideL.position.set(-1.18, 0.45, 0);
  const bSideR = bSideL.clone(); bSideR.position.x = 1.18;
  const bFront = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.78, 0.32), boatTrim);
  bFront.position.set(0, 0.45, 2.45);
  const bBack = bFront.clone(); bBack.position.z = -2.45;
  const bBench = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.22, 0.75), boatWood);
  bBench.position.set(0, 0.48, 0);
  const bLan = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.52, 0.45), slGlowMat);
  bLan.position.set(0, 0.96, 2.1);
  boat.add(bFloor, bSideL, bSideR, bFront, bBack, bBench, bLan);
  boat.position.set(5.4, -1.78, 86.5);
  boat.rotation.y = 0.22;
  scene.add(boat);

  // Cozy Voxel Park Benches facing the Wishing Fountain
  const benchWood = new THREE.MeshStandardMaterial({ color: 0xc08457, roughness: 0.78 });
  const benchLeg = new THREE.MeshStandardMaterial({ color: 0x374151, roughness: 0.65 });
  for (const [bx, bz, rot] of [
    [-7.6, 0, Math.PI / 2],
    [7.6, 0, -Math.PI / 2],
    [0, 7.8, Math.PI],
    [0, -7.8, 0],
  ]) {
    const bn = new THREE.Group();
    const seat = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.24, 0.9), benchWood);
    seat.position.y = 0.62; seat.castShadow = true; seat.receiveShadow = true;
    const back = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.68, 0.18), benchWood);
    back.position.set(0, 1.05, -0.36); back.castShadow = true;
    const l1 = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.62, 0.78), benchLeg);
    l1.position.set(-1.1, 0.31, 0); l1.castShadow = true;
    const l2 = l1.clone(); l2.position.x = 1.1;
    bn.add(seat, back, l1, l2);
    bn.position.set(bx, 0.1, bz);
    bn.rotation.y = rot;
    scene.add(bn);
  }

  // Colorful Voxel Market Stalls flanking the South Promenade
  for (const [sx, sz, rot, c1, c2] of [
    [-9.2, 24, Math.PI / 2, 0xff758f, 0xffffff],
    [9.2, 24, -Math.PI / 2, 0x38bdf8, 0xfff8e7],
    [-9.2, 32, Math.PI / 2, 0xffd166, 0xffffff],
    [9.2, 32, -Math.PI / 2, 0xa78bfa, 0xfef3c7],
  ]) {
    const st = new THREE.Group();
    const counter = new THREE.Mesh(new THREE.BoxGeometry(4.4, 1.15, 1.55), benchWood);
    counter.position.y = 0.58; counter.castShadow = true; counter.receiveShadow = true;
    st.add(counter);
    for (const px of [-1.9, 1.9]) {
      const pole = new THREE.Mesh(new THREE.BoxGeometry(0.26, 3.2, 0.26), pilingMat);
      pole.position.set(px, 1.6, -0.55); pole.castShadow = true; st.add(pole);
    }
    // Striped voxel canopy
    for (let k = 0; k < 5; k++) {
      const stripe = new THREE.Mesh(
        new THREE.BoxGeometry(0.92, 0.28, 2.35),
        new THREE.MeshStandardMaterial({ color: k % 2 === 0 ? c1 : c2, roughness: 0.65 })
      );
      stripe.position.set(-1.84 + k * 0.92, 3.18, 0.05);
      stripe.rotation.x = 0.16;
      stripe.castShadow = true;
      st.add(stripe);
    }
    // Mini fruit/tea voxel goods on counter
    for (let g = 0; g < 3; g++) {
      const crate = new THREE.Mesh(
        new THREE.BoxGeometry(0.68, 0.42, 0.58),
        new THREE.MeshStandardMaterial({ color: g === 0 ? 0xff9f43 : g === 1 ? 0x74c69d : 0xf472b6, roughness: 0.6 })
      );
      crate.position.set(-1.2 + g * 1.2, 1.36, 0.15);
      st.add(crate);
    }
    st.position.set(sx, groundHeight(sx, sz), sz);
    st.rotation.y = rot;
    scene.add(st);
  }

  // ===== VOXEL LIGHTHOUSE WITH ROTATING GOLDEN BEAM (SE Headland) =====
  const lhX = 56, lhZ = 54;
  const lighthouse = new THREE.Group();
  const lhBaseMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.88 });
  const lhWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.72 });
  const lhRedMat = new THREE.MeshStandardMaterial({ color: 0xef4444, roughness: 0.65 });
  const lhDarkMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.72 });
  const lhLampMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, emissive: 0xfbbf24, emissiveIntensity: 1.9, roughness: 0.15 });

  const lhRock = new THREE.Mesh(new THREE.BoxGeometry(8.5, 2.2, 8.5), lhBaseMat);
  lhRock.position.y = 0.4; lhRock.castShadow = true; lhRock.receiveShadow = true; lighthouse.add(lhRock);
  // 5 alternating red/white voxel tower tiers
  const lhTiers = [
    [5.0, 2.8, lhWhiteMat],
    [4.4, 2.8, lhRedMat],
    [3.9, 2.8, lhWhiteMat],
    [3.4, 2.8, lhRedMat],
    [3.0, 2.4, lhWhiteMat],
  ];
  let lhY = 1.5;
  for (const [w, h, mat] of lhTiers) {
    const tier = new THREE.Mesh(new THREE.BoxGeometry(w, h, w), mat);
    tier.position.y = lhY + h / 2;
    tier.castShadow = true; tier.receiveShadow = true;
    lighthouse.add(tier);
    lhY += h;
  }
  const lhDeck = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.45, 4.4), lhDarkMat);
  lhDeck.position.y = lhY + 0.22; lighthouse.add(lhDeck);
  const lhLantern = new THREE.Mesh(new THREE.BoxGeometry(2.1, 2.0, 2.1), lhLampMat);
  lhLantern.position.y = lhY + 1.45; lighthouse.add(lhLantern);
  const lhRoof1 = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.65, 3.2), lhRedMat);
  lhRoof1.position.y = lhY + 2.78; lighthouse.add(lhRoof1);
  const lhRoof2 = new THREE.Mesh(new THREE.BoxGeometry(1.7, 0.75, 1.7), lhRedMat);
  lhRoof2.position.y = lhY + 3.45; lighthouse.add(lhRoof2);

  // Rotating golden light beam pivot
  const lhBeamPivot = new THREE.Group();
  lhBeamPivot.position.set(0, lhY + 1.45, 0);
  const beamMat = new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.16, depthWrite: false, side: THREE.DoubleSide });
  const beamGeo = new THREE.ConeGeometry(4.2, 34, 12, 1, true);
  beamGeo.rotateX(Math.PI / 2);
  beamGeo.translate(0, 0, 17);
  const beamA = new THREE.Mesh(beamGeo, beamMat);
  const beamB = new THREE.Mesh(beamGeo, beamMat);
  beamB.rotation.y = Math.PI;
  lhBeamPivot.add(beamA, beamB);
  lighthouse.add(lhBeamPivot);
  lighthouse.position.set(lhX, groundHeight(lhX, lhZ) - 0.3, lhZ);
  scene.add(lighthouse);

  // ===== COZY VOXEL CAMPFIRE & LOG CIRCLE (SW Meadow) =====
  const cfX = -26, cfZ = 24;
  const campfire = new THREE.Group();
  const cfStoneMat = new THREE.MeshStandardMaterial({ color: 0x6b7280, roughness: 0.9 });
  const cfLogMat = new THREE.MeshStandardMaterial({ color: 0x7c4f28, roughness: 0.88 });
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const stn = new THREE.Mesh(new THREE.BoxGeometry(0.62, 0.38, 0.62), cfStoneMat);
    stn.position.set(Math.cos(ang) * 1.45, 0.19, Math.sin(ang) * 1.45);
    stn.rotation.y = ang;
    campfire.add(stn);
  }
  const fLog1 = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.32, 0.34), cfLogMat);
  fLog1.position.y = 0.22; fLog1.rotation.y = 0.4;
  const fLog2 = fLog1.clone(); fLog2.rotation.y = -0.8;
  campfire.add(fLog1, fLog2);

  // Sitting logs around campfire
  for (const [lx, lz, rot] of [[0, 3.6, 0], [0, -3.6, 0], [3.6, 0, Math.PI / 2], [-3.6, 0, Math.PI / 2]]) {
    const seat = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.56, 0.72), cfLogMat);
    seat.position.set(lx, 0.28, lz);
    seat.rotation.y = rot;
    seat.castShadow = true; seat.receiveShadow = true;
    campfire.add(seat);
  }
  // Animated flame cubes
  const cfFlames = [];
  for (let i = 0; i < 3; i++) {
    const fl = new THREE.Mesh(
      new THREE.BoxGeometry(0.62 - i * 0.14, 0.85 - i * 0.14, 0.62 - i * 0.14),
      new THREE.MeshBasicMaterial({ color: i === 0 ? 0xff5c33 : i === 1 ? 0xfbbf24 : 0xfef08a })
    );
    fl.position.set((i - 1) * 0.24, 0.65 + i * 0.28, (i === 1 ? 0.12 : -0.1));
    fl.userData = { baseY: fl.position.y, phase: i * 1.9 };
    cfFlames.push(fl);
    campfire.add(fl);
  }
  campfire.position.set(cfX, groundHeight(cfX, cfZ), cfZ);
  scene.add(campfire);

  // ===== DRIFTING PASTEL VOXEL HOT AIR BALLOONS =====
  const voxelBalloons = [];
  const balloonSpecs = [
    { x: -34, y: 31, z: -26, r: 22, spd: 0.11, phase: 0.4, c1: 0xff758f, c2: 0xfff8e7 },
    { x: 38,  y: 36, z: 18,  r: 26, spd: -0.09, phase: 2.1, c1: 0x38bdf8, c2: 0xfef08a },
    { x: -12, y: 39, z: 36,  r: 18, spd: 0.08, phase: 4.2, c1: 0xc084fc, c2: 0xfbcfe8 },
  ];
  for (const bs of balloonSpecs) {
    const bg = new THREE.Group();
    const m1 = new THREE.MeshStandardMaterial({ color: bs.c1, roughness: 0.62 });
    const m2 = new THREE.MeshStandardMaterial({ color: bs.c2, roughness: 0.66 });
    const bBot = new THREE.Mesh(new THREE.BoxGeometry(3.4, 2.0, 3.4), m1);
    bBot.position.y = 4.0;
    const bMid = new THREE.Mesh(new THREE.BoxGeometry(5.2, 3.2, 5.2), m2);
    bMid.position.y = 6.5;
    const bTop = new THREE.Mesh(new THREE.BoxGeometry(3.8, 1.8, 3.8), m1);
    bTop.position.y = 8.9;
    const bCap = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.9, 2.2), m2);
    bCap.position.y = 10.1;
    const basket = new THREE.Mesh(new THREE.BoxGeometry(1.9, 1.4, 1.9), cfLogMat);
    basket.position.y = 0.7;
    const burner = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.55, 0.65), lhLampMat);
    burner.position.y = 2.15;
    bg.add(bBot, bMid, bTop, bCap, basket, burner);
    // Corner ropes
    for (const rx of [-0.8, 0.8]) for (const rz of [-0.8, 0.8]) {
      const rope = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.0, 0.08), lhDarkMat);
      rope.position.set(rx, 2.1, rz);
      bg.add(rope);
    }
    bg.position.set(bs.x, bs.y, bs.z);
    bg.userData = bs;
    voxelBalloons.push(bg);
    scene.add(bg);
  }

  // ===== VOXEL WINDMILL WITH SPINNING TIMBER SAILS (Eastern Meadow) =====
  const wmX = 34, wmZ = -2;
  const windmill = new THREE.Group();
  const wmWallMat = new THREE.MeshStandardMaterial({ color: 0xfef3c7, roughness: 0.78 });
  const wmRoofMat = new THREE.MeshStandardMaterial({ color: 0xd94638, roughness: 0.62 });
  const wmSailMat = new THREE.MeshStandardMaterial({ color: 0xfff8eb, roughness: 0.85, side: THREE.DoubleSide });
  const wmBase = new THREE.Mesh(new THREE.BoxGeometry(5.6, 2.8, 5.6), lhBaseMat);
  wmBase.position.y = 1.4; wmBase.castShadow = true; wmBase.receiveShadow = true; windmill.add(wmBase);
  const wmMid = new THREE.Mesh(new THREE.BoxGeometry(4.4, 5.2, 4.4), wmWallMat);
  wmMid.position.y = 5.4; wmMid.castShadow = true; wmMid.receiveShadow = true; windmill.add(wmMid);
  const wmTop = new THREE.Mesh(new THREE.BoxGeometry(3.8, 2.2, 3.8), wmWallMat);
  wmTop.position.y = 9.1; wmTop.castShadow = true; windmill.add(wmTop);
  const wmRoof1 = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.2, 4.8), wmRoofMat);
  wmRoof1.position.y = 10.6; wmRoof1.castShadow = true; windmill.add(wmRoof1);
  const wmRoof2 = new THREE.Mesh(new THREE.BoxGeometry(3.2, 1.2, 3.2), wmRoofMat);
  wmRoof2.position.y = 11.7; wmRoof2.castShadow = true; windmill.add(wmRoof2);
  const wmDoor = new THREE.Mesh(new THREE.BoxGeometry(1.5, 2.1, 0.35), cfLogMat);
  wmDoor.position.set(0, 1.05, 2.85); windmill.add(wmDoor);
  const wmWin = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 0.3), lhLampMat);
  wmWin.position.set(0, 6.2, 2.25); windmill.add(wmWin);

  // Rotating 4-blade voxel sails
  const wmRotor = new THREE.Group();
  wmRotor.position.set(0, 9.0, 2.5);
  const wmHub = new THREE.Mesh(new THREE.BoxGeometry(1.1, 1.1, 1.2), cfLogMat);
  wmRotor.add(wmHub);
  for (let i = 0; i < 4; i++) {
    const blade = new THREE.Group();
    const spar = new THREE.Mesh(new THREE.BoxGeometry(0.32, 6.2, 0.24), cfLogMat);
    spar.position.y = 3.2; spar.castShadow = true; blade.add(spar);
    const cloth = new THREE.Mesh(new THREE.BoxGeometry(1.55, 4.6, 0.1), wmSailMat);
    cloth.position.set(0.85, 3.7, 0.04); cloth.castShadow = true; blade.add(cloth);
    blade.rotation.z = (i * Math.PI) / 2;
    wmRotor.add(blade);
  }
  windmill.add(wmRotor);
  windmill.position.set(wmX, groundHeight(wmX, wmZ), wmZ);
  windmill.rotation.y = -0.7;
  scene.add(windmill);

  // ===== VOXEL WISHING WELL & CROSSROADS SIGNPOST =====
  const well = new THREE.Group();
  const wellRim = new THREE.Mesh(new THREE.BoxGeometry(2.6, 1.15, 2.6), slStoneMat);
  wellRim.position.y = 0.58; wellRim.castShadow = true; wellRim.receiveShadow = true;
  const wellWater = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.16, 1.9), new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.18 }));
  wellWater.position.y = 1.05;
  well.add(wellRim, wellWater);
  for (const sx of [-1.0, 1.0]) {
    const wp = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.2, 0.28), cfLogMat);
    wp.position.set(sx, 2.0, 0); wp.castShadow = true; well.add(wp);
  }
  const wellRoof1 = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.42, 2.6), wmRoofMat);
  wellRoof1.position.y = 3.25; wellRoof1.castShadow = true;
  const wellRoof2 = new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.42, 1.6), wmRoofMat);
  wellRoof2.position.y = 3.62;
  const wellRope = new THREE.Mesh(new THREE.BoxGeometry(0.08, 1.4, 0.08), slDarkMat);
  wellRope.position.y = 2.1;
  const wellBucket = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.48, 0.55), pilingMat);
  wellBucket.position.y = 1.45;
  well.add(wellRoof1, wellRoof2, wellRope, wellBucket);
  well.position.set(-14.2, groundHeight(-14.2, -3.6), -3.6);
  scene.add(well);

  // Wooden crossroads signpost near Plaza entrance
  const signPost = new THREE.Group();
  const spPole = new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.3, 0.32), cfLogMat);
  spPole.position.y = 1.65; spPole.castShadow = true; signPost.add(spPole);
  for (const [sy, rot, col] of [[2.65, 0, 0xfbbf24], [2.15, Math.PI / 2, 0xf472b6], [1.65, -Math.PI / 2, 0x38bdf8]]) {
    const arrow = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.42, 0.16), new THREE.MeshStandardMaterial({ color: col, roughness: 0.58 }));
    arrow.position.set(0.45, sy, 0);
    arrow.rotation.y = rot;
    arrow.castShadow = true;
    signPost.add(arrow);
  }
  signPost.position.set(13.5, groundHeight(13.5, 4.2), 4.2);
  scene.add(signPost);

  // Voxel stepping-stone trail linking South Promenade to the Harbor Pier
  const stepStoneMat = new THREE.MeshStandardMaterial({ color: 0xe6dcd1, roughness: 0.78 });
  for (let i = 0; i < 12; i++) {
    const sz = 46 + i * 2.15;
    const sx = Math.sin(i * 1.1) * 0.9;
    const st = new THREE.Mesh(new THREE.BoxGeometry(2.1, 0.2, 1.45), stepStoneMat);
    st.position.set(sx, groundHeight(sx, sz) + 0.08, sz);
    st.rotation.y = (hash(i * 3.7) - 0.5) * 0.35;
    st.receiveShadow = true;
    scene.add(st);
  }

  // ===== VOXEL GAZEBO PAVILION (Western Meadow Overlook) =====
  const gzX = -36, gzZ = -2;
  const gazebo = new THREE.Group();
  const gzBase = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.65, 6.8), slStoneMat);
  gzBase.position.y = 0.32; gzBase.castShadow = true; gzBase.receiveShadow = true;
  const gzStep = new THREE.Mesh(new THREE.BoxGeometry(7.6, 0.32, 7.6), stepStoneMat);
  gzStep.position.y = 0.16; gzStep.receiveShadow = true;
  gazebo.add(gzBase, gzStep);
  const gzWhite = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.65 });
  const gzTeal = new THREE.MeshStandardMaterial({ color: 0x2a9d8f, roughness: 0.62 });
  for (const sx of [-2.6, 2.6]) for (const sz of [-2.6, 2.6]) {
    const col = new THREE.Mesh(new THREE.BoxGeometry(0.48, 3.8, 0.48), gzWhite);
    col.position.set(sx, 2.55, sz); col.castShadow = true; gazebo.add(col);
  }
  // Low railings on 3 sides
  for (const [rx, rz, rw, rd] of [[0, -2.6, 5.2, 0.22], [-2.6, 0, 0.22, 5.2], [2.6, 0, 0.22, 5.2]]) {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(rw, 0.26, rd), gzWhite);
    rail.position.set(rx, 1.45, rz); gazebo.add(rail);
  }
  const gzRoof1 = new THREE.Mesh(new THREE.BoxGeometry(7.8, 0.65, 7.8), gzTeal);
  gzRoof1.position.y = 4.65; gzRoof1.castShadow = true;
  const gzRoof2 = new THREE.Mesh(new THREE.BoxGeometry(5.6, 0.72, 5.6), gzTeal);
  gzRoof2.position.y = 5.32; gzRoof2.castShadow = true;
  const gzRoof3 = new THREE.Mesh(new THREE.BoxGeometry(3.0, 0.68, 3.0), gzTeal);
  gzRoof3.position.y = 6.0; gzRoof3.castShadow = true;
  const gzFinial = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.85, 0.55), lhLampMat);
  gzFinial.position.y = 6.72;
  const gzLan = new THREE.Mesh(new THREE.BoxGeometry(0.75, 0.85, 0.75), slGlowMat);
  gzLan.position.y = 3.65;
  gazebo.add(gzRoof1, gzRoof2, gzRoof3, gzFinial, gzLan);
  gazebo.position.set(gzX, groundHeight(gzX, gzZ), gzZ);
  scene.add(gazebo);

  // ===== PASTEL VOXEL FLOWER CART (Near Plaza) =====
  const cart = new THREE.Group();
  const cartBody = new THREE.Mesh(new THREE.BoxGeometry(2.8, 0.85, 1.55), benchWood);
  cartBody.position.y = 1.05; cartBody.castShadow = true;
  cart.add(cartBody);
  for (const sx of [-1.05, 1.05]) for (const sz of [-0.82, 0.82]) {
    const wh = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.68, 0.22), pilingMat);
    wh.position.set(sx, 0.34, sz); wh.castShadow = true; cart.add(wh);
  }
  const cartFlowers = [0xff758f, 0xffd166, 0xc084fc, 0x7dd3fc, 0xffb7d5];
  for (let i = 0; i < 5; i++) {
    const fl = new THREE.Mesh(
      new THREE.BoxGeometry(0.5, 0.52, 0.5),
      new THREE.MeshStandardMaterial({ color: cartFlowers[i], roughness: 0.58 })
    );
    fl.position.set(-0.95 + i * 0.48, 1.7, (i % 2 === 0 ? 0.24 : -0.24));
    cart.add(fl);
  }
  cart.position.set(11.6, groundHeight(11.6, -5.6), -5.6);
  cart.rotation.y = -0.52;
  scene.add(cart);

  // ===== VOXEL BAMBOO GROVE CLUMPS (Framing Pier Approach) =====
  const bamMat = new THREE.MeshStandardMaterial({ color: 0x52b788, roughness: 0.68 });
  const bamLight = new THREE.MeshStandardMaterial({ color: 0x74c69d, roughness: 0.7 });
  for (const [bx, bz] of [[-7.5, 62], [-8.8, 64.2], [-6.4, 65.5], [7.8, 63], [9.2, 65.2], [6.8, 66.8]]) {
    const bg = new THREE.Group();
    const h = 4.2 + hash(bx * 3.1 + bz * 5.7) * 2.6;
    const stalk = new THREE.Mesh(new THREE.BoxGeometry(0.42, h, 0.42), bamMat);
    stalk.position.y = h / 2; stalk.castShadow = true; bg.add(stalk);
    const leaf1 = new THREE.Mesh(new THREE.BoxGeometry(1.5, 0.28, 0.65), bamLight);
    leaf1.position.set(0.65, h - 0.5, 0);
    const leaf2 = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.28, 1.4), bamLight);
    leaf2.position.set(-0.2, h + 0.15, 0.55);
    bg.add(leaf1, leaf2);
    bg.position.set(bx, groundHeight(bx, bz), bz);
    scene.add(bg);
  }

  // ===== SWIMMING VOXEL DUCKS IN THE HARBOR COVE =====
  const voxelDucks = [];
  const duckBodyMat = new THREE.MeshStandardMaterial({ color: 0xfef08a, roughness: 0.55 });
  const duckBeakMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.5 });
  for (let i = 0; i < 4; i++) {
    const d = new THREE.Group();
    const db = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.55, 1.25), duckBodyMat);
    const dh = new THREE.Mesh(new THREE.BoxGeometry(0.66, 0.62, 0.66), duckBodyMat);
    dh.position.set(0, 0.52, 0.42);
    const beak = new THREE.Mesh(new THREE.BoxGeometry(0.36, 0.18, 0.34), duckBeakMat);
    beak.position.set(0, 0.48, 0.85);
    d.add(db, dh, beak);
    d.userData = { cx: -6.5 + (i % 2) * 14, cz: 84 + Math.floor(i / 2) * 7, r: 3.2 + (i % 2) * 1.4, spd: 0.55 + i * 0.12, phase: i * 1.6 };
    voxelDucks.push(d);
    scene.add(d);
  }

  // ===== VOXEL LILY POND & ARCHED FOOTBRIDGE (NE Meadow) =====
  const pdX = 20, pdZ = -26;
  const pond = new THREE.Group();
  const pondWater = new THREE.Mesh(
    new THREE.BoxGeometry(11.5, 0.22, 8.2),
    new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.25, roughness: 0.14, transparent: true, opacity: 0.9 })
  );
  pondWater.position.y = 0.08;
  pond.add(pondWater);
  // Stepping stone rim blocks
  for (let i = 0; i < 14; i++) {
    const ang = (i / 14) * Math.PI * 2;
    const rb = new THREE.Mesh(new THREE.BoxGeometry(1.4, 0.42, 1.15), slStoneMat);
    rb.position.set(Math.cos(ang) * 5.9, 0.2, Math.sin(ang) * 4.2);
    rb.rotation.y = -ang;
    rb.castShadow = true; rb.receiveShadow = true;
    pond.add(rb);
  }
  // Lily pads & pink lotus blossoms
  for (const [lx, lz, hasLotus] of [[-3.2, 1.6, true], [2.8, -1.8, true], [-1.8, -2.2, false], [3.5, 1.9, false]]) {
    const pad = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.12, 1.15), new THREE.MeshStandardMaterial({ color: 0x40916c, roughness: 0.72 }));
    pad.position.set(lx, 0.22, lz);
    pond.add(pad);
    if (hasLotus) {
      const lot = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.36, 0.55), new THREE.MeshStandardMaterial({ color: 0xffb7d5, roughness: 0.55 }));
      lot.position.set(lx, 0.42, lz);
      pond.add(lot);
    }
  }
  // Arched stepped red-and-timber voxel bridge across the pond
  const bridgeRed = new THREE.MeshStandardMaterial({ color: 0xe63946, roughness: 0.48 });
  for (let s = -4; s <= 4; s++) {
    const archY = 0.45 + Math.cos((s / 4) * (Math.PI / 2)) * 1.15;
    const step = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.28, 1.05), benchWood);
    step.position.set(0, archY, s * 0.96);
    step.castShadow = true; step.receiveShadow = true;
    pond.add(step);
    for (const sx of [-1.2, 1.2]) {
      const rail = new THREE.Mesh(new THREE.BoxGeometry(0.24, 0.95, 0.24), bridgeRed);
      rail.position.set(sx, archY + 0.55, s * 0.96);
      pond.add(rail);
    }
  }
  pond.position.set(pdX, groundHeight(pdX, pdZ) - 0.05, pdZ);
  scene.add(pond);

  // ===== VOXEL MARKET LANTERN ARCHWAY (South Promenade Entrance) =====
  const arch = new THREE.Group();
  for (const sx of [-3.6, 3.6]) {
    const ap = new THREE.Mesh(new THREE.BoxGeometry(0.68, 5.2, 0.68), bridgeRed);
    ap.position.set(sx, 2.6, 0); ap.castShadow = true; arch.add(ap);
    const ab = new THREE.Mesh(new THREE.BoxGeometry(1.1, 0.55, 1.1), slDarkMat);
    ab.position.set(sx, 0.28, 0); arch.add(ab);
  }
  const aBeam = new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.58, 0.72), bridgeRed);
  aBeam.position.y = 5.25; aBeam.castShadow = true; arch.add(aBeam);
  for (let i = -2; i <= 2; i++) {
    const lan = new THREE.Mesh(new THREE.BoxGeometry(0.55, 0.68, 0.55), slGlowMat);
    lan.position.set(i * 1.45, 4.55, 0);
    arch.add(lan);
  }
  arch.position.set(0, 0.06, 16.4);
  scene.add(arch);

  // ===== GLIDING VOXEL SEAGULLS (Over Lighthouse & Harbor) =====
  const voxelGulls = [];
  const gullWhite = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.6 });
  for (let i = 0; i < 6; i++) {
    const gull = new THREE.Group();
    const gBody = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.28, 0.95), gullWhite);
    const wL = new THREE.Mesh(new THREE.BoxGeometry(1.15, 0.12, 0.48), gullWhite);
    wL.position.set(-0.68, 0.08, 0);
    const wR = wL.clone(); wR.position.x = 0.68;
    gull.add(gBody, wL, wR);
    gull.userData = {
      cx: i % 2 === 0 ? 42 : 4,
      cz: i % 2 === 0 ? 48 : 82,
      y: 20 + (i % 3) * 4.5,
      r: 10 + (i % 3) * 4.5,
      spd: 0.45 + i * 0.08,
      phase: i * 1.15,
      wL, wR,
    };
    voxelGulls.push(gull);
    scene.add(gull);
  }

  // ===== VOXEL TEA TABLES WITH STRIPED PARASOLS (Plaza Cafe Corner) =====
  for (const [tx, tz, pCol] of [[-11.2, 4.8, 0xff758f], [-15.2, 8.6, 0x38bdf8]]) {
    const tc = new THREE.Group();
    const tbl = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.2, 1.85), benchWood);
    tbl.position.y = 1.05; tbl.castShadow = true; tbl.receiveShadow = true;
    const tLeg = new THREE.Mesh(new THREE.BoxGeometry(0.32, 1.05, 0.32), pilingMat);
    tLeg.position.y = 0.52;
    const pole = new THREE.Mesh(new THREE.BoxGeometry(0.18, 2.2, 0.18), pilingMat);
    pole.position.y = 2.15;
    const cap1 = new THREE.Mesh(new THREE.BoxGeometry(3.1, 0.28, 3.1), new THREE.MeshStandardMaterial({ color: pCol, roughness: 0.62 }));
    cap1.position.y = 3.2; cap1.castShadow = true;
    const cap2 = new THREE.Mesh(new THREE.BoxGeometry(1.9, 0.26, 1.9), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.68 }));
    cap2.position.y = 3.46;
    const teapot = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.32, 0.38), new THREE.MeshStandardMaterial({ color: 0x74c69d, roughness: 0.35 }));
    teapot.position.set(0.38, 1.3, -0.2);
    tc.add(tbl, tLeg, pole, cap1, cap2, teapot);
    for (const [sx, sz] of [[-1.15, 0], [1.15, 0]]) {
      const stool = new THREE.Mesh(new THREE.BoxGeometry(0.58, 0.62, 0.58), benchWood);
      stool.position.set(sx, 0.31, sz); stool.castShadow = true; tc.add(stool);
    }
    tc.position.set(tx, groundHeight(tx, tz), tz);
    scene.add(tc);
  }

  // ===== VOXEL VILLAGE MAILBOX & NOTICE BOARD =====
  const notice = new THREE.Group();
  for (const sx of [-1.25, 1.25]) {
    const np = new THREE.Mesh(new THREE.BoxGeometry(0.28, 2.9, 0.28), cfLogMat);
    np.position.set(sx, 1.45, 0); np.castShadow = true; notice.add(np);
  }
  const board = new THREE.Mesh(new THREE.BoxGeometry(2.7, 1.55, 0.22), new THREE.MeshStandardMaterial({ color: 0x8d5b3c, roughness: 0.85 }));
  board.position.y = 2.05; board.castShadow = true;
  const paper1 = new THREE.Mesh(new THREE.BoxGeometry(0.72, 0.85, 0.08), new THREE.MeshStandardMaterial({ color: 0xfff8e7, roughness: 0.8 }));
  paper1.position.set(-0.62, 2.08, 0.14);
  const paper2 = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.62, 0.08), new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.8 }));
  paper2.position.set(0.58, 2.15, 0.14);
  const nRoof = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.34, 0.72), wmRoofMat);
  nRoof.position.y = 2.95; nRoof.castShadow = true;
  notice.add(board, paper1, paper2, nRoof);
  notice.position.set(-6.8, groundHeight(-6.8, -11.8), -11.8);
  notice.rotation.y = 0.45;
  scene.add(notice);

  // Cute crimson voxel postbox beside notice board
  const postbox = new THREE.Group();
  const pbBase = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.9, 0.32), slDarkMat);
  pbBase.position.y = 0.45;
  const pbBody = new THREE.Mesh(new THREE.BoxGeometry(0.78, 1.1, 0.62), bridgeRed);
  pbBody.position.y = 1.35; pbBody.castShadow = true;
  const pbSlot = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.12, 0.08), slDarkMat);
  pbSlot.position.set(0, 1.55, 0.32);
  postbox.add(pbBase, pbBody, pbSlot);
  postbox.position.set(-4.6, groundHeight(-4.6, -11.2), -11.2);
  scene.add(postbox);

  // ===== CRUISING VOXEL SAILBOAT (Lagoon Perimeter) =====
  const sailBoat = new THREE.Group();
  const sbHull = new THREE.Mesh(new THREE.BoxGeometry(3.2, 0.9, 6.8), new THREE.MeshStandardMaterial({ color: 0x9c6644, roughness: 0.82 }));
  sbHull.position.y = 0.25;
  const sbDeck = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.25, 5.4), new THREE.MeshStandardMaterial({ color: 0xe6ccb2, roughness: 0.78 }));
  sbDeck.position.y = 0.72;
  const sbMast = new THREE.Mesh(new THREE.BoxGeometry(0.32, 6.6, 0.32), pilingMat);
  sbMast.position.set(0, 3.9, 0.2);
  const sbSail = new THREE.Mesh(new THREE.BoxGeometry(0.18, 4.6, 3.6), new THREE.MeshStandardMaterial({ color: 0xfff8f0, roughness: 0.72 }));
  sbSail.position.set(0.2, 4.3, -1.2);
  const sbFlag = new THREE.Mesh(new THREE.BoxGeometry(0.12, 0.55, 1.1), bridgeRed);
  sbFlag.position.set(0, 7.1, -0.35);
  const sbLamp = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.5, 0.45), slGlowMat);
  sbLamp.position.set(0, 1.1, 3.1);
  sailBoat.add(sbHull, sbDeck, sbMast, sbSail, sbFlag, sbLamp);
  scene.add(sailBoat);

  // ===== VOXEL CLOCK TOWER WITH SWINGING BELL (NW Plaza Overlook) =====
  const ct = new THREE.Group();
  const ctBase = new THREE.Mesh(new THREE.BoxGeometry(4.6, 2.2, 4.6), slStoneMat);
  ctBase.position.y = 1.1; ctBase.castShadow = true; ctBase.receiveShadow = true;
  const ctMid = new THREE.Mesh(new THREE.BoxGeometry(3.6, 6.2, 3.6), wmWallMat);
  ctMid.position.y = 5.3; ctMid.castShadow = true; ctMid.receiveShadow = true;
  const ctDeck = new THREE.Mesh(new THREE.BoxGeometry(4.4, 0.48, 4.4), slDarkMat);
  ctDeck.position.y = 8.6;
  // Clock faces (glowing cream-gold dials on all 4 sides)
  const dialMat = new THREE.MeshStandardMaterial({ color: 0xfff8e7, emissive: 0xfde68a, emissiveIntensity: 0.65, roughness: 0.35 });
  for (const [fx, fz, ry] of [[0, 1.85, 0], [0, -1.85, Math.PI], [1.85, 0, Math.PI / 2], [-1.85, 0, -Math.PI / 2]]) {
    const dial = new THREE.Mesh(new THREE.BoxGeometry(1.55, 1.55, 0.16), dialMat);
    dial.position.set(fx, 6.6, fz); dial.rotation.y = ry; ct.add(dial);
  }
  // Open belfry posts + swinging bronze bell
  for (const sx of [-1.45, 1.45]) for (const sz of [-1.45, 1.45]) {
    const bp = new THREE.Mesh(new THREE.BoxGeometry(0.42, 3.1, 0.42), cfLogMat);
    bp.position.set(sx, 10.35, sz); bp.castShadow = true; ct.add(bp);
  }
  const ctBellPivot = new THREE.Group();
  ctBellPivot.position.y = 11.4;
  const ctBell = new THREE.Mesh(new THREE.BoxGeometry(1.15, 1.25, 1.15), new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.3, metalness: 0.65 }));
  ctBell.position.y = -0.85;
  ctBellPivot.add(ctBell);
  const ctRoof1 = new THREE.Mesh(new THREE.BoxGeometry(4.8, 1.0, 4.8), gzTeal);
  ctRoof1.position.y = 12.2; ctRoof1.castShadow = true;
  const ctRoof2 = new THREE.Mesh(new THREE.BoxGeometry(2.8, 1.15, 2.8), gzTeal);
  ctRoof2.position.y = 13.2; ctRoof2.castShadow = true;
  const ctSpire = new THREE.Mesh(new THREE.BoxGeometry(0.45, 1.8, 0.45), lhLampMat);
  ctSpire.position.y = 14.5;
  ct.add(ctBase, ctMid, ctDeck, ctBellPivot, ctRoof1, ctRoof2, ctSpire);
  ct.position.set(-22, groundHeight(-22, -16), -16);
  scene.add(ct);

  // ===== VOXEL PUMPKIN & MELON GARDEN PATCH (SE Meadow) =====
  const garden = new THREE.Group();
  const soilMat = new THREE.MeshStandardMaterial({ color: 0x6b4226, roughness: 0.94 });
  const pumpMat = new THREE.MeshStandardMaterial({ color: 0xf97316, roughness: 0.62 });
  const melonMat = new THREE.MeshStandardMaterial({ color: 0x40916c, roughness: 0.6 });
  for (let row = 0; row < 3; row++) {
    const strip = new THREE.Mesh(new THREE.BoxGeometry(6.8, 0.24, 1.55), soilMat);
    strip.position.set(0, 0.12, (row - 1) * 2.15); strip.receiveShadow = true; garden.add(strip);
    for (let col = 0; col < 3; col++) {
      const isPump = (row + col) % 2 === 0;
      const crop = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.82, 0.95), isPump ? pumpMat : melonMat);
      crop.position.set((col - 1) * 2.1, 0.62, (row - 1) * 2.15);
      crop.castShadow = true;
      const stem = new THREE.Mesh(new THREE.BoxGeometry(0.2, 0.28, 0.2), bamMat);
      stem.position.set((col - 1) * 2.1, 1.12, (row - 1) * 2.15);
      garden.add(crop, stem);
    }
  }
  garden.position.set(24, groundHeight(24, 16), 16);
  scene.add(garden);

  // ===== CHECKERED VOXEL PICNIC BLANKET (Beside Lily Pond) =====
  const picnic = new THREE.Group();
  for (let gx = 0; gx < 4; gx++) for (let gz = 0; gz < 4; gz++) {
    const tile = new THREE.Mesh(
      new THREE.BoxGeometry(0.95, 0.1, 0.95),
      new THREE.MeshStandardMaterial({ color: (gx + gz) % 2 === 0 ? 0xff758f : 0xfff8f0, roughness: 0.82 })
    );
    tile.position.set((gx - 1.5) * 0.95, 0.08, (gz - 1.5) * 0.95);
    tile.receiveShadow = true;
    picnic.add(tile);
  }
  const pBasket = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.62, 0.72), benchWood);
  pBasket.position.set(-0.65, 0.42, -0.55); pBasket.castShadow = true;
  const pPlate = new THREE.Mesh(new THREE.BoxGeometry(0.7, 0.12, 0.7), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 }));
  pPlate.position.set(0.55, 0.18, 0.45);
  const pCake = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.34, 0.42), new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.5 }));
  pCake.position.set(0.55, 0.4, 0.45);
  picnic.add(pBasket, pPlate, pCake);
  picnic.position.set(14.5, groundHeight(14.5, -19.5), -19.5);
  picnic.rotation.y = 0.3;
  scene.add(picnic);

  // ===== VOXEL LITTLE FREE LIBRARY KIOSK (Plaza NE Edge) =====
  const lfl = new THREE.Group();
  const lflPost = new THREE.Mesh(new THREE.BoxGeometry(0.38, 1.5, 0.38), cfLogMat);
  lflPost.position.y = 0.75; lflPost.castShadow = true;
  const lflBox = new THREE.Mesh(new THREE.BoxGeometry(1.75, 1.35, 1.05), benchWood);
  lflBox.position.y = 2.05; lflBox.castShadow = true;
  const lflRoof = new THREE.Mesh(new THREE.BoxGeometry(2.15, 0.36, 1.45), gzTeal);
  lflRoof.position.y = 2.86; lflRoof.castShadow = true;
  const lflLamp = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.32, 0.32), slGlowMat);
  lflLamp.position.set(0, 3.16, 0.32);
  lfl.add(lflPost, lflBox, lflRoof, lflLamp);
  const bookCols = [0xff758f, 0x38bdf8, 0xfbbf24, 0xc084fc, 0x74c69d];
  for (let i = 0; i < 5; i++) {
    const bk = new THREE.Mesh(
      new THREE.BoxGeometry(0.24, 0.62, 0.14),
      new THREE.MeshStandardMaterial({ color: bookCols[i], roughness: 0.6 })
    );
    bk.position.set(-0.56 + i * 0.28, 1.92, 0.54);
    lfl.add(bk);
  }
  lfl.position.set(7.4, groundHeight(7.4, -12.6), -12.6);
  lfl.rotation.y = -0.35;
  scene.add(lfl);

  // ===== VOXEL WATERFALL GROTTO (Western Slope) =====
  const wf = new THREE.Group();
  for (const [rx, ry, rz, rw, rh, rd] of [
    [-2.4, 2.2, 0, 2.8, 4.4, 2.6],
    [2.4, 2.2, 0, 2.8, 4.4, 2.6],
    [0, 4.4, -0.4, 7.2, 1.8, 3.2],
  ]) {
    const blk = new THREE.Mesh(new THREE.BoxGeometry(rw, rh, rd), slStoneMat);
    blk.position.set(rx, ry, rz); blk.castShadow = true; blk.receiveShadow = true; wf.add(blk);
  }
  const mossCap = new THREE.Mesh(new THREE.BoxGeometry(7.35, 0.45, 3.35), hedgeMat);
  mossCap.position.set(0, 5.45, -0.4); wf.add(mossCap);
  const wfDrops = [];
  const wfMat = new THREE.MeshStandardMaterial({ color: 0x38bdf8, emissive: 0x0ea5e9, emissiveIntensity: 0.42, roughness: 0.16, transparent: true, opacity: 0.85 });
  for (let i = 0; i < 6; i++) {
    const d = new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.95, 0.38), wfMat);
    d.position.set((i % 3 - 1) * 0.72, 0.8 + Math.floor(i / 3) * 1.9, 0.85);
    d.userData = { baseX: d.position.x, phase: i * 0.55 };
    wfDrops.push(d);
    wf.add(d);
  }
  const wfPool = new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.28, 3.4), wfMat);
  wfPool.position.set(0, 0.14, 2.1); wf.add(wfPool);
  const wfFoam = new THREE.Mesh(new THREE.BoxGeometry(2.6, 0.3, 0.85), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.78 }));
  wfFoam.position.set(0, 0.28, 0.95); wf.add(wfFoam);
  wf.position.set(-42, groundHeight(-42, 16) - 0.1, 16);
  wf.rotation.y = 0.85;
  scene.add(wf);

  // ===== VOXEL STARLIGHT TELESCOPE DECK (North Ridge) =====
  const td = new THREE.Group();
  const tdDeck = new THREE.Mesh(new THREE.BoxGeometry(3.8, 0.35, 3.8), benchWood);
  tdDeck.position.y = 0.18; tdDeck.receiveShadow = true; td.add(tdDeck);
  for (const [lx, lz, rx, rz] of [[-0.45, 0.4, 0.2, 0.2], [0.45, 0.4, 0.2, -0.2], [0, -0.5, -0.25, 0]]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.18, 1.65, 0.18), cfLogMat);
    leg.position.set(lx, 1.1, lz); leg.rotation.set(rx, 0, rz); td.add(leg);
  }
  const tube = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.46, 2.15), new THREE.MeshStandardMaterial({ color: 0xfbbf24, roughness: 0.28, metalness: 0.72 }));
  tube.position.set(0, 2.1, -0.15);
  tube.rotation.x = 0.48;
  tube.castShadow = true;
  td.add(tube);
  td.position.set(11.2, groundHeight(11.2, -31.5), -31.5);
  td.rotation.y = -0.35;
  scene.add(td);

  // ===== STEAMING VOXEL ONSEN HOT SPRING (NW Meadow) =====
  const onsen = new THREE.Group();
  const onsenWater = new THREE.Mesh(
    new THREE.BoxGeometry(7.2, 0.25, 5.6),
    new THREE.MeshStandardMaterial({ color: 0x5eead4, emissive: 0x14b8a6, emissiveIntensity: 0.35, roughness: 0.14, transparent: true, opacity: 0.88 })
  );
  onsenWater.position.y = 0.14; onsen.add(onsenWater);
  for (let i = 0; i < 12; i++) {
    const ang = (i / 12) * Math.PI * 2;
    const rock = new THREE.Mesh(new THREE.BoxGeometry(1.35, 0.72 + (i % 3) * 0.22, 1.2), slStoneMat);
    rock.position.set(Math.cos(ang) * 3.8, 0.36, Math.sin(ang) * 3.0);
    rock.rotation.y = ang; rock.castShadow = true; rock.receiveShadow = true;
    onsen.add(rock);
  }
  // Bamboo privacy screen along back edge
  for (let i = -3; i <= 3; i++) {
    const bk = new THREE.Mesh(new THREE.BoxGeometry(0.85, 2.4, 0.28), bamMat);
    bk.position.set(i * 0.95, 1.2, -3.55); bk.castShadow = true; onsen.add(bk);
  }
  const onsenBucket = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.52, 0.65), benchWood);
  onsenBucket.position.set(2.8, 0.48, 2.3); onsen.add(onsenBucket);
  const onsenSteam = [];
  const steamMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 });
  for (let i = 0; i < 6; i++) {
    const sp = new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.45, 0.65), steamMat);
    sp.position.set((i % 3 - 1) * 1.4, 0.6 + Math.floor(i / 3) * 1.2, (i % 2 === 0 ? -0.5 : 0.6));
    sp.userData = { bx: sp.position.x, bz: sp.position.z, phase: i * 0.6 };
    onsenSteam.push(sp);
    onsen.add(sp);
  }
  onsen.position.set(-30, groundHeight(-30, -28), -28);
  onsen.rotation.y = 0.4;
  scene.add(onsen);

  // ===== SWAYING VOXEL GARDEN SWING (Beside Picnic Blanket) =====
  const swing = new THREE.Group();
  for (const sx of [-1.8, 1.8]) {
    const post = new THREE.Mesh(new THREE.BoxGeometry(0.32, 4.2, 0.32), cfLogMat);
    post.position.set(sx, 2.1, 0); post.castShadow = true; swing.add(post);
    const foot = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.28, 1.8), pilingMat);
    foot.position.set(sx, 0.14, 0); swing.add(foot);
  }
  const topBar = new THREE.Mesh(new THREE.BoxGeometry(4.2, 0.36, 0.36), cfLogMat);
  topBar.position.y = 4.15; topBar.castShadow = true; swing.add(topBar);
  const swingPivot = new THREE.Group();
  swingPivot.position.y = 4.0;
  for (const sx of [-0.75, 0.75]) {
    const rope = new THREE.Mesh(new THREE.BoxGeometry(0.08, 2.75, 0.08), slDarkMat);
    rope.position.set(sx, -1.38, 0); swingPivot.add(rope);
  }
  const seatPlank = new THREE.Mesh(new THREE.BoxGeometry(1.85, 0.18, 0.72), benchWood);
  seatPlank.position.y = -2.75; seatPlank.castShadow = true; swingPivot.add(seatPlank);
  swing.add(swingPivot);
  swing.position.set(19, groundHeight(19, -15.5), -15.5);
  swing.rotation.y = -0.55;
  scene.add(swing);

  // ===== VOXEL SUNDIAL & FLOWER RING (Eastern Garden) =====
  const sdGroup = new THREE.Group();
  const sdPlinth = new THREE.Mesh(new THREE.BoxGeometry(2.2, 0.45, 2.2), slStoneMat);
  sdPlinth.position.y = 0.22; sdPlinth.receiveShadow = true;
  const sdCol = new THREE.Mesh(new THREE.BoxGeometry(0.95, 1.35, 0.95), gzWhite);
  sdCol.position.y = 1.1; sdCol.castShadow = true;
  const sdDial = new THREE.Mesh(new THREE.BoxGeometry(1.65, 0.24, 1.65), new THREE.MeshStandardMaterial({ color: 0xfde68a, roughness: 0.35, metalness: 0.55 }));
  sdDial.position.y = 1.88;
  const sdGnomon = new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.9, 0.55), new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.28, metalness: 0.72 }));
  sdGnomon.position.set(0, 2.32, 0); sdGnomon.rotation.x = 0.4;
  sdGroup.add(sdPlinth, sdCol, sdDial, sdGnomon);
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const fl = new THREE.Mesh(new THREE.BoxGeometry(0.45, 0.32, 0.45), new THREE.MeshStandardMaterial({ color: i % 2 === 0 ? 0xff758f : 0xc084fc, roughness: 0.6 }));
    fl.position.set(Math.cos(ang) * 2.2, 0.2, Math.sin(ang) * 2.2);
    sdGroup.add(fl);
  }
  sdGroup.position.set(30, groundHeight(30, 8), 8);
  scene.add(sdGroup);

  // Dedicated 3D Blackwood University Campus District on the NW Ridge!
  const bwX = -46, bwZ = -42;
  const bwCampus = createBlackwoodCampus(THREE, shadowTex);
  bwCampus.position.set(bwX, groundHeight(bwX, bwZ) - 0.1, bwZ);
  bwCampus.rotation.y = Math.atan2(-bwX, -bwZ);
  scene.add(bwCampus);
  const bwHallWorldPos = new THREE.Vector3(bwX, groundHeight(bwX, bwZ), bwZ);
  let inBlackwoodZone = false;
  let savedPreBwVibe = curVibe;

  // Cute buildings from real Kitsune World data!
  const buildingMeshes = [];
  const winMats = [];
  const smokeSources = [];
  for (const b of BUILDINGS.slice(0, 14)) {
    const [bx, bz] = to3D(b[1], b[2]);
    const r = Math.hypot(bx, bz);
    const sx = r > 58 ? (bx / r) * 58 : bx;
    const sz = r > 58 ? (bz / r) * 58 : bz;
    const finalX = Math.hypot(sx, sz) < 13 ? (sx >= 0 ? 15 : -15) : sx;
    const finalZ = Math.hypot(sx, sz) < 13 ? (sz >= 0 ? 15 : -15) : sz;
    const mesh = createCuteBuilding(THREE, b);
    mesh.position.set(finalX, groundHeight(finalX, finalZ), finalZ);
    mesh.rotation.y = Math.atan2(-finalX, -finalZ);
    scene.add(mesh);
    buildingMeshes.push(mesh);
    if (mesh.userData.winMat) winMats.push(mesh.userData.winMat);
    if (mesh.userData.chimneyPos) {
      const wp = mesh.userData.chimneyPos.clone().applyMatrix4(mesh.matrixWorld);
      smokeSources.push(wp);
    }
  }

  // Chimney smoke puffs
  const smokePuffs = [];
  const puffGeo = new THREE.SphereGeometry(0.45, 8, 8);
  const puffMat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.55 });
  for (const src of smokeSources) {
    for (let i = 0; i < 4; i++) {
      const p = new THREE.Mesh(puffGeo, puffMat);
      p.userData = { src, phase: i / 4 };
      scene.add(p);
      smokePuffs.push(p);
    }
  }

  // Multi-tier voxel Sakura & Emerald Trees (square bark trunks + root blocks + 3-layer stepped voxel canopies!)
  const treePositions = [];
  for (let i = 0; i < 95; i++) {
    const ang = hash(i * 1.37) * Math.PI * 2;
    const rad = 18.5 + hash(i * 2.91) * 53;
    const tx = Math.cos(ang) * rad, tz = Math.sin(ang) * rad;
    if (Math.abs(tx) < 5.5 || Math.abs(tz) < 5.5) continue;
    if (buildingMeshes.some((bm) => Math.hypot(bm.position.x - tx, bm.position.z - tz) < 9.5)) continue;
    treePositions.push([tx, groundHeight(tx, tz), tz, 0.8 + hash(i * 4.1) * 0.55, hash(i * 7.3) > 0.52]);
  }
  const barkMat = new THREE.MeshStandardMaterial({ map: voxelBarkTex, roughness: 0.88 });
  const trunks = new THREE.InstancedMesh(new THREE.BoxGeometry(0.82, 3.2, 0.82), barkMat, treePositions.length);
  trunks.castShadow = true; trunks.receiveShadow = true;
  const trunkRoots = new THREE.InstancedMesh(new THREE.BoxGeometry(1.36, 0.52, 1.36), barkMat, treePositions.length);
  trunkRoots.castShadow = true; trunkRoots.receiveShadow = true;

  const sakuraCount = Math.max(1, treePositions.filter((t) => t[4]).length);
  const greenCount = Math.max(1, treePositions.length - treePositions.filter((t) => t[4]).length);
  const sakuraMat = new THREE.MeshStandardMaterial({ map: voxelLeafSakuraTex, roughness: 0.78 });
  const greenMat = new THREE.MeshStandardMaterial({ map: voxelLeafGreenTex, roughness: 0.82 });

  // 3 stepped voxel crown layers per tree
  const sakLower = new THREE.InstancedMesh(new THREE.BoxGeometry(4.0, 1.25, 4.0), sakuraMat, sakuraCount);
  const sakMid = new THREE.InstancedMesh(new THREE.BoxGeometry(3.1, 1.15, 3.1), sakuraMat, sakuraCount);
  const sakTop = new THREE.InstancedMesh(new THREE.BoxGeometry(1.85, 0.85, 1.85), sakuraMat, sakuraCount);
  const grnLower = new THREE.InstancedMesh(new THREE.BoxGeometry(3.8, 1.3, 3.8), greenMat, greenCount);
  const grnMid = new THREE.InstancedMesh(new THREE.BoxGeometry(2.9, 1.2, 2.9), greenMat, greenCount);
  const grnTop = new THREE.InstancedMesh(new THREE.BoxGeometry(1.65, 0.9, 1.65), greenMat, greenCount);
  for (const m of [sakLower, sakMid, sakTop, grnLower, grnMid, grnTop]) {
    m.castShadow = true;
    m.receiveShadow = true;
  }

  const dummy = new THREE.Object3D();
  let si = 0, gi = 0;
  for (let i = 0; i < treePositions.length; i++) {
    const [tx, ty, tz, sc, isSakura] = treePositions[i];
    const rotY = Math.floor(hash(i) * 4) * (Math.PI / 2);
    dummy.position.set(tx, ty + 1.55 * sc, tz); dummy.scale.set(sc, sc, sc); dummy.rotation.set(0, rotY, 0); dummy.updateMatrix();
    trunks.setMatrixAt(i, dummy.matrix);
    dummy.position.set(tx, ty + 0.2 * sc, tz); dummy.scale.set(sc, sc, sc); dummy.updateMatrix();
    trunkRoots.setMatrixAt(i, dummy.matrix);

    if (isSakura && si < sakuraCount) {
      dummy.position.set(tx, ty + 3.25 * sc, tz); dummy.scale.set(sc, sc, sc); dummy.updateMatrix();
      sakLower.setMatrixAt(si, dummy.matrix);
      dummy.position.set(tx, ty + 4.35 * sc, tz); dummy.updateMatrix();
      sakMid.setMatrixAt(si, dummy.matrix);
      dummy.position.set(tx, ty + 5.22 * sc, tz); dummy.updateMatrix();
      sakTop.setMatrixAt(si, dummy.matrix);
      si++;
    } else if (gi < greenCount) {
      dummy.position.set(tx, ty + 3.2 * sc, tz); dummy.scale.set(sc, sc, sc); dummy.updateMatrix();
      grnLower.setMatrixAt(gi, dummy.matrix);
      dummy.position.set(tx, ty + 4.35 * sc, tz); dummy.updateMatrix();
      grnMid.setMatrixAt(gi, dummy.matrix);
      dummy.position.set(tx, ty + 5.28 * sc, tz); dummy.updateMatrix();
      grnTop.setMatrixAt(gi, dummy.matrix);
      gi++;
    }
  }
  scene.add(trunks, trunkRoots, sakLower, sakMid, sakTop, grnLower, grnMid, grnTop);

  // Two-part crisp voxel flowers (stem + square blossom cap) carpeting the meadows!
  const flowerCount = 240;
  const flowerStems = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.14, 0.36, 0.14),
    new THREE.MeshStandardMaterial({ color: 0x3f9d5a, roughness: 0.85 }),
    flowerCount
  );
  const flowers = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.42, 0.28, 0.42),
    new THREE.MeshStandardMaterial({ roughness: 0.52 }),
    flowerCount
  );
  const fPalette = [0xff758f, 0xffe066, 0xc084fc, 0xffffff, 0x7dd3fc];
  const fCol = new THREE.Color();
  for (let i = 0; i < flowerCount; i++) {
    const ang = hash(i * 3.17) * Math.PI * 2;
    const rad = 17 + hash(i * 5.23) * 49;
    const fx = Math.cos(ang) * rad, fz = Math.sin(ang) * rad;
    const fy = groundHeight(fx, fz);
    const fsc = 0.85 + hash(i) * 0.6;
    const ry = Math.floor(hash(i * 2.1) * 4) * (Math.PI / 2);
    dummy.position.set(fx, fy + 0.18 * fsc, fz);
    dummy.rotation.set(0, ry, 0);
    dummy.scale.setScalar(fsc);
    dummy.updateMatrix();
    flowerStems.setMatrixAt(i, dummy.matrix);
    dummy.position.set(fx, fy + 0.44 * fsc, fz);
    dummy.updateMatrix();
    flowers.setMatrixAt(i, dummy.matrix);
    fCol.setHex(fPalette[i % fPalette.length]);
    flowers.setColorAt(i, fCol);
  }
  scene.add(flowerStems);

  // Voxel grass tufts for lush meadow depth
  const tuftCount = 180;
  const tuftMat = new THREE.MeshStandardMaterial({ color: 0x4db86e, roughness: 0.86 });
  const grassTufts = new THREE.InstancedMesh(new THREE.BoxGeometry(0.28, 0.5, 0.28), tuftMat, tuftCount);
  for (let i = 0; i < tuftCount; i++) {
    const ang = hash(i * 6.41) * Math.PI * 2;
    const rad = 17.5 + hash(i * 8.13) * 52;
    const gx = Math.cos(ang) * rad, gz = Math.sin(ang) * rad;
    const gsc = 0.7 + hash(i * 1.9) * 0.85;
    dummy.position.set(gx, groundHeight(gx, gz) + 0.22 * gsc, gz);
    dummy.rotation.set(0, hash(i * 3.3) * Math.PI, 0);
    dummy.scale.set(gsc, gsc * (0.7 + hash(i * 2.7) * 0.7), gsc);
    dummy.updateMatrix();
    grassTufts.setMatrixAt(i, dummy.matrix);
  }
  scene.add(grassTufts);

  // Mossy voxel boulders & shoreline stepping stones
  const rockCount = 44;
  const rocks = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1.5, 1.0, 1.35),
    new THREE.MeshStandardMaterial({ color: 0x9aa5b4, roughness: 0.86 }),
    rockCount
  );
  const rockMoss = new THREE.InstancedMesh(
    new THREE.BoxGeometry(1.56, 0.22, 1.4),
    new THREE.MeshStandardMaterial({ color: 0x62bd7d, roughness: 0.88 }),
    rockCount
  );
  rocks.castShadow = true; rocks.receiveShadow = true;
  rockMoss.receiveShadow = true;
  for (let i = 0; i < rockCount; i++) {
    const ang = hash(i * 5.03) * Math.PI * 2;
    const rad = 24 + hash(i * 9.31) * 50;
    const rx = Math.cos(ang) * rad, rz = Math.sin(ang) * rad;
    if (Math.abs(rx) < 6 || Math.abs(rz) < 6) continue;
    const rsc = 0.75 + hash(i * 3.8) * 1.15;
    const ry = groundHeight(rx, rz);
    dummy.position.set(rx, ry + 0.34 * rsc, rz);
    dummy.rotation.set(0, hash(i * 2.5) * Math.PI, 0);
    dummy.scale.set(rsc, rsc * (0.7 + hash(i * 1.4) * 0.6), rsc);
    dummy.updateMatrix();
    rocks.setMatrixAt(i, dummy.matrix);
    dummy.position.set(rx, ry + 0.72 * rsc, rz);
    dummy.scale.set(rsc, 1, rsc);
    dummy.updateMatrix();
    rockMoss.setMatrixAt(i, dummy.matrix);
  }
  scene.add(rocks, rockMoss);
  flowers.instanceColor.needsUpdate = true;
  scene.add(flowers);

  // Glowing streetlamps
  const lampPostMat = new THREE.MeshStandardMaterial({ color: 0x3b3556, roughness: 0.5 });
  const lampGlowMat = new THREE.MeshStandardMaterial({ color: 0xfff3c4, emissive: 0xffb703, emissiveIntensity: 1.45 });
  for (const [lx, lz] of [[9, 9], [-9, 9], [9, -9], [-9, -9], [6, -24], [-6, -24], [6, -42], [-6, -42], [6, 22], [-6, 22], [22, 6], [-22, 6]]) {
    const lg = new THREE.Group();
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 4.4, 8), lampPostMat);
    pole.position.y = 2.2; pole.castShadow = true;
    const bulb = new THREE.Mesh(new THREE.SphereGeometry(0.42, 12, 12), lampGlowMat);
    bulb.position.y = 4.65;
    lg.add(pole, bulb);
    lg.position.set(lx, groundHeight(lx, lz), lz);
    scene.add(lg);
  }

  // Fluffy drifting clouds
  const clouds = [];
  for (let i = 0; i < 16; i++) {
    const c = createCloud(THREE);
    const ang = (i / 16) * Math.PI * 2, rad = 45 + (i % 3) * 35;
    c.position.set(Math.cos(ang) * rad, 34 + (i % 4) * 7, Math.sin(ang) * rad);
    c.userData = { speed: 1.2 + Math.random() * 1.6 };
    scene.add(c); clouds.push(c);
  }

  // Living rounded 3D NPC villagers
  const npcMeshes = [];
  for (let i = 0; i < 18; i++) {
    const m = createNpcVillager(THREE, NPCS[i], shadowTex);
    const ang = (i / 18) * Math.PI * 2, rad = 11 + (i % 3) * 9;
    const nx = Math.cos(ang) * rad, nz = Math.sin(ang) * rad;
    m.position.set(nx, groundHeight(nx, nz), nz);
    m.rotation.y = Math.atan2(-nx, -nz);
    scene.add(m); npcMeshes.push(m);
  }

  // Player Fox Avatar
  const fox = createFoxAvatar(THREE, shadowTex);
  const player = { x: 0, y: 0, z: 12, vy: 0, yaw: Math.PI, grounded: true, runT: 0 };
  fox.root.position.set(player.x, player.y, player.z);
  scene.add(fox.root);

  // Full squad of 7 High-Craft Animated 3D Pets!
  // By default show your equipped pet + 2 adorable squad buddies (toggle ALL 7 anytime!).
  const pets = PET_DEFS.map((def, i) => {
    const p = createAnimatedPet(THREE, def, shadowTex);
    p.root.position.set((i - 1) * 2.5, 0, 14 + (i % 2) * 1.5);
    p.visible = true;
    scene.add(p.root);
    return p;
  });
  let squadMode = true; // Start with ALL 7 animated pets showcasing around you!
  let equippedId = "kitsune";

  // Gentle Web-Audio chime SFX (zero external files, plays only after user gesture)
  let _audioCtx = null;
  function playChime(freq = 660, dur = 0.14, type = "sine") {
    try {
      if (!_audioCtx) _audioCtx = new (window.AudioContext || window.webkitAudioContext)();
      const o = _audioCtx.createOscillator();
      const g = _audioCtx.createGain();
      o.type = type;
      o.frequency.setValueAtTime(freq, _audioCtx.currentTime);
      o.frequency.exponentialRampToValueAtTime(freq * 1.35, _audioCtx.currentTime + dur);
      g.gain.setValueAtTime(0.08, _audioCtx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, _audioCtx.currentTime + dur);
      o.connect(g); g.connect(_audioCtx.destination);
      o.start(); o.stop(_audioCtx.currentTime + dur);
    } catch {}
  }

  // Giant spinning pastel Ferris Wheel on the East skyline!
  const ferris = new THREE.Group();
  const fWheel = new THREE.Group();
  fWheel.position.y = 19;
  const fRim = new THREE.Mesh(
    new THREE.TorusGeometry(13.5, 0.42, 10, 36),
    new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: 0xffd6e8, emissiveIntensity: 0.45 })
  );
  fWheel.add(fRim);
  const fHub = new THREE.Mesh(
    new THREE.CylinderGeometry(1.4, 1.4, 2.2, 16),
    new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xf59e0b, emissiveIntensity: 0.65 })
  );
  fHub.rotation.x = Math.PI / 2;
  fWheel.add(fHub);
  const gondColors = [0xff758f, 0xffd166, 0x74d680, 0x7dd3fc, 0xc084fc, 0xff9f43];
  const gondolas = [];
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    const spoke = new THREE.Mesh(new THREE.BoxGeometry(0.18, 27, 0.18), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    spoke.rotation.z = a;
    fWheel.add(spoke);
    const gond = new THREE.Mesh(
      new THREE.SphereGeometry(1.35, 12, 10),
      new THREE.MeshStandardMaterial({ color: gondColors[i % gondColors.length], emissive: gondColors[i % gondColors.length], emissiveIntensity: 0.25, roughness: 0.3 })
    );
    gond.position.set(Math.cos(a) * 13.5, Math.sin(a) * 13.5, 0);
    fWheel.add(gond);
    gondolas.push(gond);
  }
  const legMat = new THREE.MeshStandardMaterial({ color: 0xf4f1de, roughness: 0.4 });
  for (const sx of [-1, 1]) {
    const leg = new THREE.Mesh(new THREE.BoxGeometry(0.75, 22, 0.75), legMat);
    leg.position.set(sx * 5.2, 10, 0);
    leg.rotation.z = sx * 0.24;
    ferris.add(leg);
  }
  ferris.add(fWheel);
  ferris.position.set(46, groundHeight(46, 26), 26);
  ferris.rotation.y = -0.7;
  scene.add(ferris);

  // 24 Spinning Collectible Golden Coins & Glowing Cyan Foxfire Orbs!
  let coins = 0, orbs = 0;
  const collectibles = [];
  const coinGeo = new THREE.CylinderGeometry(0.62, 0.62, 0.18, 16);
  coinGeo.rotateX(Math.PI / 2);
  const coinMat = new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xf59e0b, emissiveIntensity: 0.55, metalness: 0.75, roughness: 0.2 });
  const orbGeo = new THREE.OctahedronGeometry(0.55, 0);
  const orbMat = new THREE.MeshStandardMaterial({ color: 0x7dd3fc, emissive: 0x38bdf8, emissiveIntensity: 1.0, roughness: 0.15 });
  for (let i = 0; i < 24; i++) {
    const isOrb = i % 3 === 0;
    const ang = (i / 24) * Math.PI * 2;
    const rad = 11 + (i % 4) * 12;
    const cx = Math.cos(ang) * rad;
    const cz = Math.sin(ang) * rad;
    const m = new THREE.Mesh(isOrb ? orbGeo : coinGeo, isOrb ? orbMat : coinMat);
    const baseY = groundHeight(cx, cz) + 1.45;
    m.position.set(cx, baseY, cz);
    m.userData = { isOrb, baseY, respawn: 0, phase: i * 0.7 };
    scene.add(m);
    collectibles.push(m);
  }

  // 6 Glowing Super Jump Boost Pads!
  const jumpPads = [];
  const padGeo = new THREE.CylinderGeometry(2.1, 2.4, 0.28, 18);
  const padMat = new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xec4899, emissiveIntensity: 0.85, roughness: 0.25 });
  for (const [px, pz] of [[0, 18], [18, 0], [-18, 0], [0, -20], [32, 20], [-36, -30]]) {
    const p = new THREE.Mesh(padGeo, padMat);
    p.position.set(px, groundHeight(px, pz) + 0.16, pz);
    const ring = new THREE.Mesh(new THREE.TorusGeometry(2.1, 0.12, 8, 24), new THREE.MeshBasicMaterial({ color: 0xffffff }));
    ring.rotation.x = Math.PI / 2; ring.position.y = 0.2;
    p.add(ring);
    scene.add(p);
    jumpPads.push(p);
  }

  // ===== INTERACTIVE TNT CRATES (Fuse, Chain Reactions, Shockwave & Drop with B) =====
  function makeTntSideTex() {
    const cv = document.createElement("canvas");
    cv.width = 128; cv.height = 128;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "#c8231d";
    ctx.fillRect(0, 0, 128, 128);
    // Vertical dynamite stick stripes
    for (let x = 0; x < 128; x += 16) {
      ctx.fillStyle = (x / 16) % 2 === 0 ? "#dc2626" : "#a61c17";
      ctx.fillRect(x, 0, 16, 128);
    }
    // White label band
    ctx.fillStyle = "#f8fafc";
    ctx.fillRect(0, 42, 128, 44);
    ctx.fillStyle = "#1f2937";
    ctx.fillRect(0, 40, 128, 4);
    ctx.fillRect(0, 84, 128, 4);
    ctx.font = "900 32px sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillStyle = "#111827";
    ctx.fillText("TNT", 64, 65);
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }
  function makeTntCapTex() {
    const cv = document.createElement("canvas");
    cv.width = 128; cv.height = 128;
    const ctx = cv.getContext("2d");
    ctx.fillStyle = "#7f1d1d";
    ctx.fillRect(0, 0, 128, 128);
    ctx.strokeStyle = "#450a0a";
    ctx.lineWidth = 6;
    ctx.strokeRect(4, 4, 120, 120);
    ctx.fillStyle = "#dc2626";
    for (let y = 16; y < 112; y += 24) {
      for (let x = 16; x < 112; x += 24) {
        ctx.beginPath();
        ctx.arc(x + 8, y + 8, 8, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    const tex = new THREE.CanvasTexture(cv);
    tex.colorSpace = THREE.SRGBColorSpace;
    return tex;
  }
  const tntSideTex = makeTntSideTex();
  const tntCapTex = makeTntCapTex();
  const tntBoxGeo = new THREE.BoxGeometry(1.75, 1.75, 1.75);
  const tntFuseGeo = new THREE.CylinderGeometry(0.08, 0.1, 0.42, 6);
  const tntFuseMat = new THREE.MeshStandardMaterial({ color: 0x3f2e21, roughness: 0.9 });
  const tntSparkGeo = new THREE.SphereGeometry(0.18, 6, 6);
  const tntSparkMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  const tntWaveGeo = new THREE.TorusGeometry(1.0, 0.22, 8, 28);
  tntWaveGeo.rotateX(Math.PI / 2);
  const tntFlashGeo = new THREE.SphereGeometry(1.0, 12, 12);
  const tntChunkGeo = new THREE.BoxGeometry(0.36, 0.36, 0.36);

  const tntCrates = [];
  const tntEffects = [];
  let camShake = 0;

  function playBoom() {
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      const ac = new AC();
      const now = ac.currentTime;
      const osc = ac.createOscillator();
      const g = ac.createGain();
      osc.type = "sawtooth";
      osc.frequency.setValueAtTime(140, now);
      osc.frequency.exponentialRampToValueAtTime(28, now + 0.45);
      g.gain.setValueAtTime(0.24, now);
      g.gain.exponentialRampToValueAtTime(0.001, now + 0.5);
      osc.connect(g); g.connect(ac.destination);
      osc.start(now); osc.stop(now + 0.52);

      const bufLen = Math.floor(ac.sampleRate * 0.42);
      const buf = ac.createBuffer(1, bufLen, ac.sampleRate);
      const ch = buf.getChannelData(0);
      for (let i = 0; i < bufLen; i++) ch[i] = (Math.random() * 2 - 1) * (1 - i / bufLen);
      const noise = ac.createBufferSource();
      noise.buffer = buf;
      const lp = ac.createBiquadFilter();
      lp.type = "lowpass";
      lp.frequency.setValueAtTime(750, now);
      lp.frequency.exponentialRampToValueAtTime(90, now + 0.42);
      const ng = ac.createGain();
      ng.gain.setValueAtTime(0.26, now);
      ng.gain.exponentialRampToValueAtTime(0.001, now + 0.42);
      noise.connect(lp); lp.connect(ng); ng.connect(ac.destination);
      noise.start(now);
      setTimeout(() => { try { ac.close(); } catch {} }, 650);
    } catch {}
  }

  function createTntCrate(x, z, temporary = false) {
    const sideMat = new THREE.MeshStandardMaterial({ map: tntSideTex, roughness: 0.55 });
    const capMat = new THREE.MeshStandardMaterial({ map: tntCapTex, roughness: 0.65 });
    const mats = [sideMat, sideMat, capMat, capMat, sideMat, sideMat];
    const g = new THREE.Group();
    const box = new THREE.Mesh(tntBoxGeo, mats);
    box.castShadow = true; box.receiveShadow = true;
    g.add(box);
    const fuse = new THREE.Mesh(tntFuseGeo, tntFuseMat);
    fuse.position.set(0, 1.05, 0);
    g.add(fuse);
    const spark = new THREE.Mesh(tntSparkGeo, tntSparkMat);
    spark.position.set(0, 1.32, 0);
    spark.visible = false;
    g.add(spark);
    const gy = groundHeight(x, z) + 0.88;
    g.position.set(x, gy, z);
    g.userData = {
      name: "TNT Crate",
      kind: "tnt",
      baseY: gy,
      armed: false,
      fuse: 0,
      respawn: 0,
      temporary,
      box,
      spark,
      mats,
      crateRef: g,
    };
    scene.add(g);
    tntCrates.push(g);
    return g;
  }

  function igniteTnt(crate, delay = 1.45) {
    if (!crate || crate.userData.armed || crate.userData.respawn > 0) return;
    crate.userData.armed = true;
    crate.userData.fuse = delay;
    crate.userData.spark.visible = true;
    playChime(320, 0.14, "square");
  }

  function dropPlayerTnt() {
    const fx = player.x - Math.sin(player.yaw) * 3.4;
    const fz = player.z - Math.cos(player.yaw) * 3.4;
    const crate = createTntCrate(fx, fz, true);
    igniteTnt(crate, 1.65);
    zoneEl.textContent = "🧨 TNT armed! Stand back!";
  }

  function detonateTnt(crate) {
    const { x, y, z } = crate.position;
    playBoom();
    camShake = Math.min(1.4, camShake + 0.95);

    // Expanding shockwave ring
    const waveMat = new THREE.MeshBasicMaterial({ color: 0xffedd5, transparent: true, opacity: 0.9 });
    const wave = new THREE.Mesh(tntWaveGeo, waveMat);
    wave.position.set(x, groundHeight(x, z) + 0.25, z);
    wave.userData = { kind: "wave", age: 0, life: 0.48 };
    scene.add(wave);
    tntEffects.push(wave);

    // Bright blast core flash
    const flashMat = new THREE.MeshBasicMaterial({ color: 0xfde047, transparent: true, opacity: 0.95 });
    const flash = new THREE.Mesh(tntFlashGeo, flashMat);
    flash.position.set(x, y + 0.3, z);
    flash.userData = { kind: "flash", age: 0, life: 0.28 };
    scene.add(flash);
    tntEffects.push(flash);

    // Fire, amber & smoke debris chunks
    const blastColors = [0xff5c33, 0xfbbf24, 0xfef08a, 0x374151, 0x57534e];
    for (let i = 0; i < 28; i++) {
      const col = blastColors[i % blastColors.length];
      const sp = new THREE.Mesh(i % 2 === 0 ? tntChunkGeo : fwGeo, new THREE.MeshBasicMaterial({ color: col, transparent: true }));
      sp.position.set(x, y + 0.2, z);
      const theta = Math.random() * Math.PI * 2;
      const spd = 4 + Math.random() * 14;
      sp.userData = {
        vx: Math.cos(theta) * spd,
        vy: 5 + Math.random() * 13,
        vz: Math.sin(theta) * spd,
        age: 0,
        life: 0.75 + Math.random() * 0.55,
      };
      scene.add(sp);
      fwParticles.push(sp);
    }

    // Playful player launch bounce if nearby
    if (!touring) {
      const pDist = Math.hypot(player.x - x, player.z - z);
      if (pDist < 8.5) {
        const strength = 1 - pDist / 8.5;
        player.vy = Math.max(player.vy, 11 + strength * 10);
        player.grounded = false;
        fox.bodyGroup.scale.set(0.75, 1.32, 0.75);
      }
    }

    // Chain-react nearby TNT crates!
    for (const other of tntCrates) {
      if (other === crate || other.userData.armed || other.userData.respawn > 0) continue;
      if (Math.hypot(other.position.x - x, other.position.z - z) < 9.5) {
        igniteTnt(other, 0.28 + Math.random() * 0.14);
      }
    }

    // Hide & schedule respawn (or remove player-dropped TNT)
    if (crate.userData.temporary) {
      scene.remove(crate);
      const idx = tntCrates.indexOf(crate);
      if (idx !== -1) tntCrates.splice(idx, 1);
      zoneEl.textContent = "💥 BOOM!";
    } else {
      crate.visible = false;
      crate.userData.armed = false;
      crate.userData.fuse = 0;
      crate.userData.spark.visible = false;
      crate.userData.respawn = 14;
      crate.scale.setScalar(1);
      for (const m of crate.userData.mats) m.emissive.setHex(0x000000);
      coins += 3;
      coinsEl.textContent = String(coins);
      zoneEl.textContent = "💥 BOOM! (+3 🪙)";
    }
  }

  // Place 10 TNT crates in fun chain-reaction clusters around the world
  for (const [tx, tz] of [
    [10, 12], [13.5, 12.6], [11.8, 15.6],
    [-14, 14], [-17.2, 12.8],
    [22, -12], [25.5, -13.2],
    [-26, -18],
    [35, 18], [38.2, 16.5],
  ]) {
    createTntCrate(tx, tz, false);
  }

  // ===== GRAND NEXUS 3D UPGRADE =====
  // 1) Sky Observatory Spire & Rotating Brass Orrery (NE Ridge: 42, -32)
  const obsGroup = new THREE.Group();
  const obsX = 42, obsZ = -32;
  obsGroup.position.set(obsX, groundHeight(obsX, obsZ), obsZ);
  const obsBase = new THREE.Mesh(
    new THREE.CylinderGeometry(5.6, 6.8, 2.4, 10),
    new THREE.MeshStandardMaterial({ color: 0x312e81, roughness: 0.55 })
  );
  obsBase.position.y = 1.2; obsGroup.add(obsBase);
  const obsTower = new THREE.Mesh(
    new THREE.CylinderGeometry(2.6, 3.8, 9.5, 10),
    new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.4 })
  );
  obsTower.position.y = 6.5; obsGroup.add(obsTower);
  const obsDome = new THREE.Mesh(
    new THREE.SphereGeometry(3.2, 16, 12, 0, Math.PI * 2, 0, Math.PI * 0.55),
    new THREE.MeshStandardMaterial({ color: 0x6366f1, metalness: 0.35, roughness: 0.28 })
  );
  obsDome.position.y = 11.1; obsGroup.add(obsDome);
  const orreryRing1 = new THREE.Mesh(
    new THREE.TorusGeometry(6.2, 0.18, 10, 48),
    new THREE.MeshStandardMaterial({ color: 0xfbbf24, emissive: 0xd97706, emissiveIntensity: 0.45, metalness: 0.7, roughness: 0.25 })
  );
  orreryRing1.position.y = 14.2; obsGroup.add(orreryRing1);
  const orreryRing2 = new THREE.Mesh(
    new THREE.TorusGeometry(4.5, 0.14, 10, 40),
    new THREE.MeshStandardMaterial({ color: 0x7dd3fc, emissive: 0x38bdf8, emissiveIntensity: 0.55, metalness: 0.5, roughness: 0.25 })
  );
  orreryRing2.position.y = 14.2; orreryRing2.rotation.x = Math.PI / 3; obsGroup.add(orreryRing2);
  const obsCrystal = new THREE.Mesh(
    new THREE.OctahedronGeometry(1.45, 0),
    new THREE.MeshStandardMaterial({ color: 0xc4b5fd, emissive: 0x818cf8, emissiveIntensity: 1.2, roughness: 0.1 })
  );
  obsCrystal.position.y = 14.2; obsGroup.add(obsCrystal);
  scene.add(obsGroup);

  // 2) Luminous Toggleable Aurora Borealis Ribbons
  const auroraGroup = new THREE.Group();
  const auroraColors = [0x34d399, 0x818cf8, 0xf472b6];
  const auroraMeshes = [];
  for (let i = 0; i < 3; i++) {
    const aMat = new THREE.MeshBasicMaterial({
      color: auroraColors[i], transparent: true, opacity: 0.26, side: THREE.DoubleSide, depthWrite: false,
    });
    const aMesh = new THREE.Mesh(new THREE.TorusGeometry(78 + i * 9, 4.8 - i * 0.6, 8, 64, Math.PI * 0.85), aMat);
    aMesh.position.set(0, 34 + i * 7, -18 + i * 4);
    aMesh.rotation.z = Math.PI * 0.08;
    aMesh.rotation.x = Math.PI * 0.12;
    auroraGroup.add(aMesh);
    auroraMeshes.push(aMesh);
  }
  let auroraOn = true;
  auroraGroup.visible = auroraOn;
  scene.add(auroraGroup);

  const auroraBtn = root.querySelector("[data-kw3d-aurora]");
  auroraBtn?.addEventListener("click", (e) => {
    e.stopPropagation();
    auroraOn = !auroraOn;
    auroraGroup.visible = auroraOn;
    playChime(auroraOn ? 660 : 330, 0.18, "sine");
    if (auroraOn) launchFirework(player.x, player.y + 18, player.z);
    auroraBtn.style.opacity = auroraOn ? "1" : "0.6";
  });

  // 3) 18 Drifting Glowing Sky Lanterns
  const skyLanterns = [];
  const lanternGeo = new THREE.CylinderGeometry(0.42, 0.3, 0.9, 8);
  const lanternMat = new THREE.MeshBasicMaterial({ color: 0xffd166, transparent: true, opacity: 0.88 });
  for (let i = 0; i < 18; i++) {
    const lan = new THREE.Mesh(lanternGeo, lanternMat);
    lan.position.set((Math.random() - 0.5) * 90, 6 + Math.random() * 28, (Math.random() - 0.5) * 90);
    lan.userData = { speed: 0.9 + Math.random() * 1.1, sway: Math.random() * Math.PI * 2, baseX: lan.position.x };
    scene.add(lan);
    skyLanterns.push(lan);
  }

  // 4) 16 Fluttering Pastel Butterflies around Hollow Pine Plaza
  const nexusButterflies = [];
  const nexusBfGeo = new THREE.BoxGeometry(0.42, 0.05, 0.24);
  const nexusBfPalette = [0xf9a8d4, 0x93c5fd, 0xfde68a, 0xc4b5fd, 0x6ee7b7];
  for (let i = 0; i < 16; i++) {
    const bf = new THREE.Mesh(nexusBfGeo, new THREE.MeshBasicMaterial({ color: nexusBfPalette[i % nexusBfPalette.length] }));
    const ang = (i / 16) * Math.PI * 2;
    const rad = 7 + (i % 4) * 5.2;
    bf.userData = { ang, rad, speed: 0.45 + Math.random() * 0.4, h: 1.8 + Math.random() * 2.4, phase: i * 1.3 };
    bf.position.set(Math.cos(ang) * rad, bf.userData.h, Math.sin(ang) * rad);
    scene.add(bf);
    nexusButterflies.push(bf);
  }

  // 5) 6 Roaming 3D Guild NPCs patrolling around the town & Observatory!
  const guildRoster = [
    { name: "Lyra Vane", line: "The Observatory orrery sings when the Aurora drapes across Hollow Pine!", color: 0x818cf8, cx: 38, cz: -28, r: 8 },
    { name: "Orion Kase", line: "Counted three shooting stars over the Lantern Shrine tonight!", color: 0x6366f1, cx: 8, cz: -24, r: 7 },
    { name: "Mira Cogsworth", line: "Clockwork express is right on time — try the pink jump pads!", color: 0xf59e0b, cx: -12, cz: 10, r: 8 },
    { name: "Bram Nickel", line: "Boost springs tuned to max bounce. Watch out for low clouds!", color: 0xfbbf24, cx: 14, cz: 12, r: 7 },
    { name: "Hana Sorrel", line: "Steeping moonlit matcha by the fountain. Want a warm cup?", color: 0x34d399, cx: 0, cz: 8, r: 6 },
    { name: "Mei Lanternleaf", line: "Released eighteen sky lanterns from the Night Market gate!", color: 0x2dd4bf, cx: 0, cz: 32, r: 9 },
  ];
  const guildNpcMeshes = [];
  for (let i = 0; i < guildRoster.length; i++) {
    const g = guildRoster[i];
    const grp = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.CapsuleGeometry(0.48, 0.85, 6, 12),
      new THREE.MeshStandardMaterial({ color: g.color, roughness: 0.45 })
    );
    body.position.y = 0.9; grp.add(body);
    const head = new THREE.Mesh(
      new THREE.SphereGeometry(0.44, 12, 12),
      new THREE.MeshStandardMaterial({ color: 0xffe4d6, roughness: 0.55 })
    );
    head.position.y = 1.75; grp.add(head);
    const badge = new THREE.Mesh(
      new THREE.OctahedronGeometry(0.28, 0),
      new THREE.MeshBasicMaterial({ color: g.color })
    );
    badge.position.y = 2.6; grp.add(badge);
    grp.userData = {
      kind: "npc", name: g.name, line: g.line, phase: i * 1.1, badge,
      cx: g.cx, cz: g.cz, r: g.r, speed: 0.35 + (i % 3) * 0.1,
    };
    grp.position.set(g.cx + g.r, groundHeight(g.cx + g.r, g.cz), g.cz);
    scene.add(grp);
    npcMeshes.push(grp);
    guildNpcMeshes.push(grp);
  }

  // Minimap canvas ref
  const minimapCanvas = root.querySelector(".kw3d-minimap");
  const minimapCtx = minimapCanvas?.getContext("2d") || null;

  // 6) Observatory Starlight Sky-Beam + 3 Floating Sky Platforms
  const obsBeam = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 1.3, 62, 12, 1, true),
    new THREE.MeshBasicMaterial({ color: 0xa5b4fc, transparent: true, opacity: 0.22, side: THREE.DoubleSide, depthWrite: false })
  );
  obsBeam.position.set(0, 44, 0);
  obsGroup.add(obsBeam);

  const skyPlatforms = [];
  for (const [px, py, pz, rad] of [[30, 12, -24, 3.2], [54, 15, -26, 2.8], [44, 19, -46, 3.6]]) {
    const plat = new THREE.Group();
    const top = new THREE.Mesh(
      new THREE.CylinderGeometry(rad, rad * 0.72, 1.1, 8),
      new THREE.MeshStandardMaterial({ color: 0xc7d2fe, roughness: 0.55 })
    );
    const under = new THREE.Mesh(
      new THREE.ConeGeometry(rad * 0.7, 2.8, 8),
      new THREE.MeshStandardMaterial({ color: 0x4338ca, roughness: 0.7 })
    );
    under.rotation.x = Math.PI; under.position.y = -1.9;
    plat.add(top, under);
    plat.position.set(px, py, pz);
    plat.userData = { baseY: py, phase: px * 0.2 };
    scene.add(plat);
    skyPlatforms.push(plat);
  }

  // 7) 5 Collectible Starlight Relics around major landmarks (+30 coins each!)
  const starRelics = [];
  const relicCoords = [
    [0, -30],    // Lantern Shrine
    [42, -25],   // Sky Observatory
    [-42, 24],   // Tea Shop
    [0, 42],     // Night Market
    [48, -4],    // Emerald Gate
  ];
  const relicGeo = new THREE.OctahedronGeometry(0.95, 0);
  for (let i = 0; i < relicCoords.length; i++) {
    const [rx, rz] = relicCoords[i];
    const rel = new THREE.Mesh(
      relicGeo,
      new THREE.MeshStandardMaterial({ color: 0xfde68a, emissive: 0xf59e0b, emissiveIntensity: 1.05, roughness: 0.15, metalness: 0.4 })
    );
    const ring = new THREE.Mesh(
      new THREE.TorusGeometry(1.35, 0.08, 8, 24),
      new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 })
    );
    ring.rotation.x = Math.PI / 2;
    rel.add(ring);
    const baseY = groundHeight(rx, rz) + 2.2;
    rel.position.set(rx, baseY, rz);
    rel.userData = { baseY, collected: false, phase: i * 1.3 };
    scene.add(rel);
    starRelics.push(rel);
  }

  // 8) Streaking Shooting Stars / Meteors system
  const shootingStars = [];
  const meteorGeo = new THREE.SphereGeometry(0.55, 8, 8);
  const meteorTrailGeo = new THREE.ConeGeometry(0.45, 7.5, 6);
  meteorTrailGeo.rotateX(Math.PI / 2);
  function spawnMeteorShower(count = 6) {
    playChime(780, 0.22, "sine");
    for (let i = 0; i < count; i++) {
      const grp = new THREE.Group();
      const head = new THREE.Mesh(meteorGeo, new THREE.MeshBasicMaterial({ color: 0xfffbeb }));
      const tail = new THREE.Mesh(meteorTrailGeo, new THREE.MeshBasicMaterial({ color: 0xfbbf24, transparent: true, opacity: 0.65 }));
      tail.position.z = -3.8;
      grp.add(head, tail);
      const sx = (Math.random() - 0.5) * 90;
      const sy = 48 + Math.random() * 24;
      const sz = -60 - Math.random() * 30;
      grp.position.set(sx, sy, sz);
      grp.lookAt(sx + 25, sy - 18, sz + 55);
      grp.userData = { vx: 18 + Math.random() * 14, vy: -14 - Math.random() * 8, vz: 32 + Math.random() * 18, life: 2.2 + Math.random() * 0.9, age: -i * 0.18 };
      grp.visible = false;
      scene.add(grp);
      shootingStars.push(grp);
    }
  }
  root.querySelector("[data-kw3d-meteor]")?.addEventListener("click", (e) => {
    e.stopPropagation();
    spawnMeteorShower(8);
    launchFirework(player.x, player.y + 20, player.z);
  });

  // 9) Drifting 3D Skyship / Airship circling above Hollow Pine Plaza!
  const skyship = new THREE.Group();
  const hull = new THREE.Mesh(
    new THREE.SphereGeometry(3.1, 16, 12),
    new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.45 })
  );
  hull.scale.set(1.0, 0.72, 1.9);
  skyship.add(hull);
  const stripe = new THREE.Mesh(
    new THREE.TorusGeometry(2.65, 0.16, 8, 28),
    new THREE.MeshBasicMaterial({ color: 0xfde68a })
  );
  stripe.rotation.y = Math.PI / 2;
  skyship.add(stripe);
  const gondola = new THREE.Mesh(
    new THREE.BoxGeometry(1.7, 1.1, 3.0),
    new THREE.MeshStandardMaterial({ color: 0x92400e, roughness: 0.7 })
  );
  gondola.position.y = -3.4;
  skyship.add(gondola);
  const cabinLamp = new THREE.Mesh(
    new THREE.SphereGeometry(0.42, 8, 8),
    new THREE.MeshBasicMaterial({ color: 0xfef08a })
  );
  cabinLamp.position.set(0, -3.5, 1.7);
  skyship.add(cabinLamp);
  skyship.position.set(28, 28, 0);
  scene.add(skyship);

  // 10) Emerald Gate Rainbow Ring Portal (walk through for launch boost + fireworks!)
  const emeraldPortal = new THREE.Group();
  const portalX = 52, portalZ = -4;
  emeraldPortal.position.set(portalX, groundHeight(portalX, portalZ) + 4.4, portalZ);
  emeraldPortal.rotation.y = Math.PI / 2;
  const pRing1 = new THREE.Mesh(new THREE.TorusGeometry(4.0, 0.34, 10, 36), new THREE.MeshBasicMaterial({ color: 0x34d399 }));
  const pRing2 = new THREE.Mesh(new THREE.TorusGeometry(3.2, 0.22, 10, 32), new THREE.MeshBasicMaterial({ color: 0xf472b6 }));
  emeraldPortal.add(pRing1, pRing2);
  let portalCooldown = 0;
  scene.add(emeraldPortal);

  // 11) 24 Pulsing Ambient 3D Fireflies around Hollow Pine Plaza
  const nexusFireflies = [];
  const ffGeo = new THREE.SphereGeometry(0.18, 6, 6);
  for (let i = 0; i < 24; i++) {
    const ff = new THREE.Mesh(ffGeo, new THREE.MeshBasicMaterial({ color: 0xfef08a, transparent: true, opacity: 0.9 }));
    const ang = (i / 24) * Math.PI * 2;
    const rad = 5 + (i % 5) * 4.6;
    ff.userData = { ang, rad, baseY: 1.4 + (i % 4) * 0.9, phase: i * 0.9, speed: 0.25 + (i % 3) * 0.09 };
    ff.position.set(Math.cos(ang) * rad, ff.userData.baseY, Math.sin(ang) * rad);
    scene.add(ff);
    nexusFireflies.push(ff);
  }

  // 12) Giant Rotating 3D Starlight Ferris Wheel near Night Market (-18, 38)
  const ferrisGroup = new THREE.Group();
  const fwX = -18, fwZ = 38;
  ferrisGroup.position.set(fwX, groundHeight(fwX, fwZ), fwZ);
  const fwLegGeo = new THREE.CylinderGeometry(0.42, 0.55, 16, 8);
  const fwLegMat = new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45 });
  const fwLegL = new THREE.Mesh(fwLegGeo, fwLegMat); fwLegL.position.set(-2.8, 7.2, 0); fwLegL.rotation.z = -0.18;
  const fwLegR = new THREE.Mesh(fwLegGeo, fwLegMat); fwLegR.position.set(2.8, 7.2, 0); fwLegR.rotation.z = 0.18;
  ferrisGroup.add(fwLegL, fwLegR);
  const ferrisWheel = new THREE.Group();
  ferrisWheel.position.y = 14.5;
  const fwRim = new THREE.Mesh(
    new THREE.TorusGeometry(9.6, 0.36, 10, 36),
    new THREE.MeshStandardMaterial({ color: 0xf472b6, emissive: 0xec4899, emissiveIntensity: 0.55 })
  );
  ferrisWheel.add(fwRim);
  const gondolaColors = [0xfde68a, 0x93c5fd, 0xc4b5fd, 0x6ee7b7, 0xf9a8d4, 0xfdba74];
  for (let i = 0; i < 8; i++) {
    const a = (i / 8) * Math.PI * 2;
    const spoke = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.12, 9.6, 6),
      new THREE.MeshBasicMaterial({ color: 0xffffff })
    );
    spoke.position.set(Math.cos(a) * 4.8, Math.sin(a) * 4.8, 0);
    spoke.rotation.z = a - Math.PI / 2;
    ferrisWheel.add(spoke);
    const pod = new THREE.Mesh(
      new THREE.BoxGeometry(1.6, 1.35, 1.6),
      new THREE.MeshStandardMaterial({ color: gondolaColors[i % gondolaColors.length], emissive: gondolaColors[i % gondolaColors.length], emissiveIntensity: 0.35 })
    );
    pod.position.set(Math.cos(a) * 9.6, Math.sin(a) * 9.6, 0);
    ferrisWheel.add(pod);
  }
  ferrisGroup.add(ferrisWheel);
  scene.add(ferrisGroup);

  // 13) 14 Floating Water Lanterns bobbing along the outer shoreline ring
  const waterLanterns = [];
  const wlBaseGeo = new THREE.BoxGeometry(1.1, 0.25, 1.1);
  const wlGlowGeo = new THREE.CylinderGeometry(0.32, 0.32, 0.65, 6);
  const wlBaseMat = new THREE.MeshStandardMaterial({ color: 0xd6a574, roughness: 0.8 });
  const wlGlowMat = new THREE.MeshBasicMaterial({ color: 0xfef08a });
  for (let i = 0; i < 14; i++) {
    const wl = new THREE.Group();
    const base = new THREE.Mesh(wlBaseGeo, wlBaseMat);
    const lamp = new THREE.Mesh(wlGlowGeo, wlGlowMat);
    lamp.position.y = 0.42;
    wl.add(base, lamp);
    const ang = (i / 14) * Math.PI * 2;
    const rad = 82 + (i % 3) * 4;
    wl.userData = { ang, rad, speed: 0.03 + (i % 3) * 0.01, phase: i * 1.1 };
    wl.position.set(Math.cos(ang) * rad, -3.5, Math.sin(ang) * rad);
    scene.add(wl);
    waterLanterns.push(wl);
  }
  // ===== END GRAND NEXUS 3D UPGRADE =====

  // 3D Fireworks particle bursts!
  const fwParticles = [];
  const fwGeo = new THREE.SphereGeometry(0.28, 8, 8);
  const fwColors = [0xff758f, 0xffd166, 0x74d680, 0x7dd3fc, 0xc084fc, 0xffffff];
  function launchFirework(x, y, z) {
    playChime(520, 0.18, "triangle");
    const colHex = fwColors[Math.floor(Math.random() * fwColors.length)];
    const mat = new THREE.MeshBasicMaterial({ color: colHex, transparent: true });
    for (let i = 0; i < 32; i++) {
      const sp = new THREE.Mesh(fwGeo, mat);
      sp.position.set(x, y, z);
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.random() * Math.PI;
      const spd = 8 + Math.random() * 14;
      sp.userData = {
        vx: Math.sin(phi) * Math.cos(theta) * spd,
        vy: Math.cos(phi) * spd + 4,
        vz: Math.sin(phi) * Math.sin(theta) * spd,
        age: 0, life: 1.1 + Math.random() * 0.5,
      };
      scene.add(sp);
      fwParticles.push(sp);
    }
  }

  // Ride / Fly mode + Dance / Emote state
  let riding = false;
  let danceTimer = 0;
  function toggleRide() {
    riding = !riding;
    rideBtn.textContent = riding ? "🚶 Walk" : "🚀 Ride";
    rideBtn.classList.toggle("primary", riding);
    playChime(riding ? 780 : 420, 0.14, "sine");
    if (riding) spawnHeartBurst(player.x, player.y + 1, player.z);
  }
  function triggerDance() {
    danceTimer = 2.0;
    playChime(880, 0.2, "triangle");
    spawnHeartBurst(player.x, player.y + 1, player.z);
  }
  function take3DSnapshot() {
    renderer.render(scene, camera);
    try {
      const a = document.createElement("a");
      a.download = `kitsune-world-3d-${new Date().toISOString().slice(0, 19).replace(/[:T]/g, "-")}.png`;
      a.href = canvas.toDataURL("image/png");
      a.click();
      playChime(920, 0.16, "sine");
    } catch {}
  }

  // 3 Giant Pastel Hot Air Balloons drifting around the sky!
  const balloons = [];
  const balCols = [0xff758f, 0x7dd3fc, 0xc084fc];
  for (let i = 0; i < 3; i++) {
    const bg = new THREE.Group();
    const env = new THREE.Mesh(
      new THREE.SphereGeometry(5.6, 16, 14),
      new THREE.MeshStandardMaterial({ color: balCols[i], roughness: 0.42 })
    );
    env.scale.set(1, 1.2, 1);
    const stripe = new THREE.Mesh(
      new THREE.TorusGeometry(5.65, 0.42, 8, 24),
      new THREE.MeshBasicMaterial({ color: 0xfff8e7 })
    );
    stripe.rotation.x = Math.PI / 2;
    const basket = new THREE.Mesh(
      new THREE.BoxGeometry(2.1, 1.6, 2.1),
      new THREE.MeshStandardMaterial({ color: 0xc08457, roughness: 0.72 })
    );
    basket.position.y = -8.2;
    const burner = new THREE.Mesh(
      new THREE.SphereGeometry(0.65, 10, 10),
      new THREE.MeshBasicMaterial({ color: 0xffd166 })
    );
    burner.position.y = -6.2;
    bg.add(env, stripe, basket, burner);
    bg.userData = { ang: (i / 3) * Math.PI * 2, rad: 56 + i * 10, baseY: 36 + i * 5, speed: 0.06 + i * 0.015 };
    scene.add(bg);
    balloons.push(bg);
  }

  // Adorable Pastel Express Toy Train circling the island!
  const trainGroup = new THREE.Group();
  const trainCars = [];
  const carCols = [0xff758f, 0xffd166, 0x7dd3fc, 0x74d680];
  const trainTrackR = 30.5;
  const trackRing = new THREE.Mesh(
    new THREE.TorusGeometry(trainTrackR, 0.24, 6, 72),
    new THREE.MeshStandardMaterial({ color: 0x94a3b8, roughness: 0.45, metalness: 0.4 })
  );
  trackRing.rotation.x = Math.PI / 2;
  trackRing.position.y = 0.22;
  scene.add(trackRing);
  for (let i = 0; i < 4; i++) {
    const cg = new THREE.Group();
    const body = new THREE.Mesh(
      new THREE.BoxGeometry(2.2, i === 0 ? 2.4 : 1.9, 3.6),
      new THREE.MeshStandardMaterial({ color: carCols[i], roughness: 0.35 })
    );
    body.position.y = 1.45; body.castShadow = true;
    const roof = new THREE.Mesh(
      new THREE.BoxGeometry(2.5, 0.35, 3.9),
      new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.35 })
    );
    roof.position.y = i === 0 ? 2.75 : 2.5;
    cg.add(body, roof);
    if (i === 0) {
      const stack = new THREE.Mesh(
        new THREE.CylinderGeometry(0.32, 0.42, 1.3, 10),
        new THREE.MeshStandardMaterial({ color: 0x261d3a })
      );
      stack.position.set(0, 3.2, 1.1);
      const light = new THREE.Mesh(
        new THREE.SphereGeometry(0.38, 10, 10),
        new THREE.MeshBasicMaterial({ color: 0xfff3c4 })
      );
      light.position.set(0, 1.5, 1.9);
      cg.add(stack, light);
    }
    scene.add(cg);
    trainCars.push(cg);
  }
  scene.add(trainGroup);

  // 12 Fluttering Pastel 3D Butterflies!
  const butterflies = [];
  const bfCols = [0xffa8cc, 0xffe066, 0x7dd3fc, 0xd8b4fe];
  for (let i = 0; i < 12; i++) {
    const bf = new THREE.Group();
    const wm = new THREE.MeshBasicMaterial({ color: bfCols[i % bfCols.length], side: THREE.DoubleSide });
    const wl = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.42), wm); wl.position.x = -0.28;
    const wr = new THREE.Mesh(new THREE.PlaneGeometry(0.55, 0.42), wm); wr.position.x = 0.28;
    bf.add(wl, wr);
    const a = (i / 12) * Math.PI * 2;
    bf.userData = { cx: Math.cos(a) * 18, cz: Math.sin(a) * 18, wl, wr, phase: i * 1.1, baseY: 2.2 + (i % 3) * 0.9 };
    scene.add(bf);
    butterflies.push(bf);
  }

  // Unlockable 3D Fox Accessories (Shop!)
  const hatSlots = {};
  const crown = new THREE.Mesh(
    new THREE.CylinderGeometry(0.45, 0.36, 0.42, 8),
    new THREE.MeshStandardMaterial({ color: 0xffd166, emissive: 0xf59e0b, emissiveIntensity: 0.5, metalness: 0.75, roughness: 0.2 })
  );
  crown.position.set(0, 3.02, 0.05); crown.visible = false; fox.bodyGroup.add(crown);
  hatSlots.crown = crown;

  const wiz = new THREE.Group();
  const wCone = new THREE.Mesh(new THREE.ConeGeometry(0.58, 1.35, 12), new THREE.MeshStandardMaterial({ color: 0x6366f1, roughness: 0.4 }));
  wCone.position.y = 3.4;
  const wBrim = new THREE.Mesh(new THREE.CylinderGeometry(0.88, 0.88, 0.12, 16), new THREE.MeshStandardMaterial({ color: 0x4f46e5 }));
  wBrim.position.y = 2.86;
  wiz.add(wCone, wBrim); wiz.visible = false; fox.bodyGroup.add(wiz);
  hatSlots.wizard = wiz;

  const fHalo = new THREE.Mesh(
    new THREE.TorusGeometry(0.55, 0.075, 8, 22),
    new THREE.MeshStandardMaterial({ color: 0xffe066, emissive: 0xfbbf24, emissiveIntensity: 1.0 })
  );
  fHalo.rotation.x = Math.PI / 2; fHalo.position.set(0, 3.35, 0); fHalo.visible = false; fox.bodyGroup.add(fHalo);
  hatSlots.halo = fHalo;

  const aura = new THREE.Mesh(
    new THREE.TorusGeometry(1.55, 0.14, 10, 28),
    new THREE.MeshBasicMaterial({ color: 0xf472b6, transparent: true, opacity: 0.78 })
  );
  aura.rotation.x = Math.PI / 2; aura.position.y = 0.25; aura.visible = false; fox.root.add(aura);
  hatSlots.aura = aura;

  // Star-Chase Mini-Game Ring!
  const raceRing = new THREE.Mesh(
    new THREE.TorusGeometry(2.6, 0.3, 10, 24),
    new THREE.MeshStandardMaterial({ color: 0xffe066, emissive: 0xf59e0b, emissiveIntensity: 1.25 })
  );
  raceRing.visible = false;
  scene.add(raceRing);
  let raceActive = false, raceStreak = 0;
  function spawnRaceRing() {
    const a = Math.random() * Math.PI * 2;
    const r = 12 + Math.random() * 26;
    const rx = Math.cos(a) * r, rz = Math.sin(a) * r;
    raceRing.position.set(rx, groundHeight(rx, rz) + 2.6, rz);
    raceRing.visible = true;
  }

  // Turbo Rainbow Footstep Trail pool
  const trailPool = [];
  const trailGeo = new THREE.SphereGeometry(0.28, 7, 7);
  let trailTimer = 0;

  // Auto day/night sky cycle toggle
  let autoCycle = false, cycleTimer = 0;

  // Floating heart burst sprites when petting!
  const hearts = [];
  function spawnHeartBurst(x, y, z) {
    for (let i = 0; i < 8; i++) {
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: heartTex, transparent: true }));
      sp.position.set(x + (Math.random() - 0.5) * 1.8, y + 1.8, z + (Math.random() - 0.5) * 1.8);
      sp.scale.setScalar(0.65);
      sp.userData = { vy: 2.2 + Math.random() * 1.6, vx: (Math.random() - 0.5) * 1.5, vz: (Math.random() - 0.5) * 1.5, life: 1.2, age: 0 };
      scene.add(sp);
      hearts.push(sp);
    }
  }

  // Drifting golden fireflies / sakura petals
  const ptCount = 180;
  const ptPos = new Float32Array(ptCount * 3);
  for (let i = 0; i < ptCount; i++) {
    ptPos[i * 3] = (Math.random() - 0.5) * 140;
    ptPos[i * 3 + 1] = 1.5 + Math.random() * 24;
    ptPos[i * 3 + 2] = (Math.random() - 0.5) * 140;
  }
  const ptGeo = new THREE.BufferGeometry();
  ptGeo.setAttribute("position", new THREE.BufferAttribute(ptPos, 3));
  const ptMat = new THREE.PointsMaterial({ color: 0xfff0f6, map: glowTex, size: 1.05, transparent: true, opacity: 0.92, depthWrite: false, blending: THREE.AdditiveBlending });
  scene.add(new THREE.Points(ptGeo, ptMat));

  // Fluttering 3D voxel sakura petals tumbling through the breeze
  const petalCount = 65;
  const petalData = [];
  const petalMesh = new THREE.InstancedMesh(
    new THREE.BoxGeometry(0.32, 0.08, 0.24),
    new THREE.MeshBasicMaterial({ color: 0xffb7d5, transparent: true, opacity: 0.9 }),
    petalCount
  );
  for (let i = 0; i < petalCount; i++) {
    petalData.push({
      x: (Math.random() - 0.5) * 95,
      y: 2 + Math.random() * 20,
      z: (Math.random() - 0.5) * 95,
      vy: 0.65 + Math.random() * 0.75,
      sway: 0.6 + Math.random() * 1.1,
      phase: Math.random() * Math.PI * 2,
    });
  }
  const petalDummy = new THREE.Object3D();
  scene.add(petalMesh);

  // Camera & input state
  const keys = new Set();
  let camYaw = 0, camPitch = 0.32, camDist = 16.5;
  let dragging = false, lastPX = 0, lastPY = 0;
  let nearbyTarget = null;
  let touring = !!opts.autoTour;
  let tourIdx = 0, tourPhase = "hold", tourElapsed = 0;
  const tourFromPos = new THREE.Vector3(...TOUR_3D_STOPS[0].cam);

  function setTourStop(i) {
    tourIdx = (i + TOUR_3D_STOPS.length) % TOUR_3D_STOPS.length;
    const s = TOUR_3D_STOPS[tourIdx];
    tTag.textContent = `${tourIdx + 1} / ${TOUR_3D_STOPS.length} · ${s.tag}`;
    tName.textContent = s.name;
    tDesc.textContent = s.desc;
    tourFromPos.copy(camera.position);
    tourPhase = "travel"; tourElapsed = 0;
  }
  function startTour() {
    touring = true; tourEl.hidden = false;
    setTourStop(0); tourFromPos.set(...TOUR_3D_STOPS[0].cam); camera.position.copy(tourFromPos); tourPhase = "hold";
  }
  function stopTour() { touring = false; tourEl.hidden = true; }

  function applyVibe(vibeId) {
    curVibe = vibeId;
    pal = VIBE_PALETTES[vibeId] || VIBE_PALETTES.natural;
    scene.fog.color.setHex(pal.fog); scene.fog.density = pal.fogDensity;
    sky.material.uniforms.topColor.value.setHex(pal.skyTop);
    sky.material.uniforms.horizonColor.value.setHex(pal.skyHorizon);
    sky.material.uniforms.sunDir.value.set(...pal.sunPos).normalize();
    hemi.color.setHex(pal.hemiSky); hemi.groundColor.setHex(pal.hemiGround); hemi.intensity = pal.hemiInt;
    sun.color.setHex(pal.sunColor); sun.intensity = pal.sunInt; sun.position.set(...pal.sunPos);
    rim.color.setHex(pal.rimColor); rim.intensity = pal.rimInt;
    renderer.toneMappingExposure = pal.exposure;
    lampGlowMat.emissiveIntensity = 0.8 + pal.glowInt;
    for (const wm of winMats) wm.emissiveIntensity = 0.35 + pal.glowInt * 0.55;
    ptMat.color.setHex(vibeId === "night" || vibeId === "dusk" ? 0xffe8a3 : 0xffd6e7);
    rainbow.visible = vibeId !== "night";
  }

  function syncPetVisibility() {
    for (const p of pets) p.root.visible = squadMode || p.def.id === equippedId;
  }
  syncPetVisibility();

  function resize() {
    const rect = root.getBoundingClientRect();
    const w = Math.max(1, Math.round(rect.width)), h = Math.max(1, Math.round(rect.height));
    renderer.setSize(w, h, false);
    camera.aspect = w / h; camera.updateProjectionMatrix();
  }
  resize();
  const ro = new ResizeObserver(resize);
  ro.observe(root);

  function teleportTo(id) {
    const l = LANDMARKS.find((x) => x.id === id);
    if (!l) return;
    stopTour();
    if (id === "blackwood") {
      player.x = bwX + 12;
      player.z = bwZ + 14;
      camYaw = Math.atan2(player.x - bwX, player.z - bwZ);
      camPitch = 0.28;
      camDist = 25;
    } else {
      player.x = l.pos[0]; player.z = l.pos[1] + 6;
    }
    player.y = groundHeight(player.x, player.z); player.vy = 0;
    zoneEl.textContent = `${l.icon} ${l.name}`;
    tpPop.hidden = true;
  }

  const onKeyDown = (e) => {
    const tag = document.activeElement?.tagName;
    if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
    if (e.key === "Escape") {
      if (touring) { stopTour(); return; }
      if (!dlgEl.hidden) { dlgEl.hidden = true; return; }
      tpPop.hidden = true; petsPop.hidden = true; return;
    }
    if (touring && (e.key === " " || e.key.startsWith("Arrow") || ["w", "a", "s", "d", "W", "A", "S", "D"].includes(e.key))) stopTour();
    if (e.key === " " && player.grounded && !touring) {
      player.vy = 11.8; player.grounded = false; fox.bodyGroup.scale.set(0.82, 1.26, 0.82);
    }
    if (e.key === "p" || e.key === "P") {
      for (const p of pets) if (p.root.visible) spawnHeartBurst(p.root.position.x, p.root.position.y, p.root.position.z);
    }
    if ((e.key === "e" || e.key === "E") && nearbyTarget && !touring) {
      if (nearbyTarget.kind === "fountain") {
        coins += 10; coinsEl.textContent = String(coins);
        spawnHeartBurst(0, 3.5, 0);
        launchFirework((Math.random() - 0.5) * 8, 22, (Math.random() - 0.5) * 8);
        playChime(980, 0.25, "sine");
        return;
      }
      if (nearbyTarget.kind === "blackwood-terminal") {
        opts.onOpenBlackwood?.();
        return;
      }
      if (nearbyTarget.kind === "tnt") {
        igniteTnt(nearbyTarget.crateRef);
        return;
      }
      dlgEl.querySelector("[data-d-title]").textContent = nearbyTarget.name || nearbyTarget.title;
      dlgEl.querySelector("[data-d-text]").textContent = nearbyTarget.line || `Exploring ${nearbyTarget.name} in 3D Kitsune World!`;
      dlgEl.hidden = false;
    }
    if (e.key === "t" || e.key === "T") startTour();
    if (e.key === "r" || e.key === "R") toggleRide();
    if (e.key === "f" || e.key === "F") launchFirework(player.x + (Math.random() - 0.5) * 14, player.y + 18 + Math.random() * 8, player.z + (Math.random() - 0.5) * 14);
    if (e.key === "b" || e.key === "B") dropPlayerTnt();
    if (e.key === "g" || e.key === "G") triggerDance();
    keys.add(e.key.toLowerCase());
  };
  const onKeyUp = (e) => keys.delete(e.key.toLowerCase());
  const onPtrDown = (e) => { if (e.target !== canvas) return; dragging = true; lastPX = e.clientX; lastPY = e.clientY; if (touring) stopTour(); };
  const onPtrMove = (e) => {
    if (!dragging) return;
    camYaw -= (e.clientX - lastPX) * 0.0065;
    camPitch = Math.max(0.14, Math.min(1.18, camPitch + (e.clientY - lastPY) * 0.005));
    lastPX = e.clientX; lastPY = e.clientY;
  };
  const onPtrUp = () => { dragging = false; };
  const onWheel = (e) => { if (e.target !== canvas) return; e.preventDefault(); camDist = Math.max(7, Math.min(48, camDist + e.deltaY * 0.02)); };

  root.addEventListener("click", (e) => {
    if (e.target.closest("[data-kw3d-shop]")) { shopPop.hidden = !shopPop.hidden; petsPop.hidden = true; tpPop.hidden = true; return; }
    const buyBtn = e.target.closest("[data-buy]");
    if (buyBtn) {
      const id = buyBtn.dataset.buy;
      if (id === "show") {
        for (let i = 0; i < 5; i++) {
          launchFirework(player.x + (i - 2) * 9, player.y + 18 + (i % 2) * 6, player.z - 8 + (i % 3) * 5);
        }
        shopPop.hidden = true; return;
      }
      const costs = { crown: 15, wizard: 20, halo: 15, aura: 25 };
      if (hatSlots[id]?.visible) {
        hatSlots[id].visible = false;
        shopPop.hidden = true; return;
      }
      const cost = costs[id] || 0;
      if (coins >= cost || hatSlots[id]?.userData?.owned) {
        if (!hatSlots[id]?.userData?.owned) { coins -= cost; coinsEl.textContent = String(coins); hatSlots[id].userData.owned = true; }
        if (hatSlots[id]) hatSlots[id].visible = true;
        playChime(960, 0.2, "triangle");
        spawnHeartBurst(player.x, player.y + 2, player.z);
        zoneEl.textContent = `✨ Equipped ${id}!`;
      } else {
        zoneEl.textContent = `🪙 Need ${cost} coins (collect or toss at fountain!)`;
        playChime(320, 0.14, "sawtooth");
      }
      shopPop.hidden = true; return;
    }
    if (e.target.closest("[data-kw3d-race]")) {
      raceActive = !raceActive;
      raceStreak = 0;
      if (raceActive) { spawnRaceRing(); zoneEl.textContent = "⭐ Chase the Golden Ring!"; playChime(740, 0.16, "sine"); }
      else { raceRing.visible = false; zoneEl.textContent = "🦊 Hollow Pine Plaza"; }
      return;
    }
    if (e.target.closest("[data-kw3d-cycle]")) {
      autoCycle = !autoCycle;
      cycleTimer = 0;
      const ids = Object.keys(VIBE_PALETTES);
      const next = ids[(ids.indexOf(curVibe) + 1) % ids.length];
      applyVibe(next); opts.onVibe?.(next);
      zoneEl.textContent = autoCycle ? `⏱ Sky Cycle ON (${next})` : `☀️ Sky: ${next}`;
      return;
    }
    if (e.target.closest("[data-kw3d-ride]")) { toggleRide(); return; }
    if (e.target.closest("[data-kw3d-firework]")) {
      launchFirework(player.x + (Math.random() - 0.5) * 12, player.y + 20 + Math.random() * 6, player.z + (Math.random() - 0.5) * 12);
      return;
    }
    if (e.target.closest("[data-kw3d-emote]")) { triggerDance(); return; }
    if (e.target.closest("[data-kw3d-tnt]")) { dropPlayerTnt(); return; }
    if (e.target.closest("[data-kw3d-snap]")) { take3DSnapshot(); return; }
    if (e.target.closest("[data-kw3d-pets-toggle]")) { petsPop.hidden = !petsPop.hidden; tpPop.hidden = true; return; }
    if (e.target.closest("[data-kw3d-bw]")) {
      teleportTo("blackwood");
      opts.onOpenBlackwood?.();
      return;
    }
    if (e.target.closest("[data-kw3d-tp-toggle]")) { tpPop.hidden = !tpPop.hidden; petsPop.hidden = true; return; }
    if (e.target.closest("[data-kw3d-heart]")) {
      for (const p of pets) if (p.root.visible) spawnHeartBurst(p.root.position.x, p.root.position.y, p.root.position.z);
      return;
    }
    if (e.target.closest("[data-pet-squad]")) { squadMode = !squadMode; syncPetVisibility(); petsPop.hidden = true; return; }
    const ep = e.target.closest("[data-equip-pet]");
    if (ep) { equippedId = ep.dataset.equipPet; squadMode = false; syncPetVisibility(); petsPop.hidden = true; spawnHeartBurst(player.x, player.y + 1, player.z); return; }
    const tp = e.target.closest("[data-tp]");
    if (tp) { teleportTo(tp.dataset.tp); return; }
    if (e.target.closest("[data-kw3d-tour]")) { startTour(); return; }
    if (e.target.closest("[data-kw3d-vibe]")) {
      const ids = Object.keys(VIBE_PALETTES);
      const next = ids[(ids.indexOf(curVibe) + 1) % ids.length];
      applyVibe(next); opts.onVibe?.(next); return;
    }
    if (e.target.closest("[data-kw3d-2d]")) { opts.onExit3D?.(); return; }
    if (e.target.closest("[data-d-close]")) { dlgEl.hidden = true; return; }
    if (e.target.closest("[data-t-skip]")) { stopTour(); return; }
    if (e.target.closest("[data-t-prev]")) { setTourStop(tourIdx - 1); return; }
    if (e.target.closest("[data-t-next]")) { setTourStop(tourIdx + 1); return; }
  });

  window.addEventListener("keydown", onKeyDown);
  window.addEventListener("keyup", onKeyUp);
  window.addEventListener("pointerdown", onPtrDown);
  window.addEventListener("pointermove", onPtrMove);
  window.addEventListener("pointerup", onPtrUp);
  canvas.addEventListener("wheel", onWheel, { passive: false });

  if (touring) startTour();

  let rafId = 0, stopped = false;
  const clock = new THREE.Clock();
  const tmpVec = new THREE.Vector3();
  const curLook = new THREE.Vector3(0, 2, 0);
  const neonColor = new THREE.Color();

  function animate() {
    if (stopped) return;
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(0.05, clock.getDelta());
    const t = clock.elapsedTime;

    // Animated ocean ripples & shoreline foam pulse
    for (let i = 0; i < wPos.count; i++) {
      const wx = wPos.getX(i), wz = wPos.getZ(i);
      wPos.setY(i, wBase[i] + Math.sin(wx * 0.08 + t * 1.4) * 0.28 + Math.cos(wz * 0.07 + t * 1.1) * 0.24);
    }
    wPos.needsUpdate = true;
    voxelWaterTex.offset.x = (t * 0.035) % 1;
    voxelWaterTex.offset.y = (t * 0.022) % 1;
    // Gentle rowboat wave bob beside the pier
    boat.position.y = -1.78 + Math.sin(t * 1.8) * 0.14;
    boat.rotation.z = Math.sin(t * 1.3) * 0.06;
    boat.rotation.x = Math.cos(t * 1.5) * 0.04;
    // Rotating lighthouse beam
    lhBeamPivot.rotation.y = t * 0.55;
    // Spinning voxel windmill sails
    wmRotor.rotation.z = -t * 0.72;
    // Swimming voxel ducks circling in the harbor cove
    for (const d of voxelDucks) {
      const u = d.userData;
      const ang = t * u.spd + u.phase;
      d.position.set(u.cx + Math.cos(ang) * u.r, -1.86 + Math.sin(t * 3.5 + u.phase) * 0.06, u.cz + Math.sin(ang) * u.r);
      d.rotation.y = -ang;
    }
    // Gliding voxel seagulls with flapping wings
    for (const g of voxelGulls) {
      const u = g.userData;
      const ang = t * u.spd + u.phase;
      g.position.set(u.cx + Math.cos(ang) * u.r, u.y + Math.sin(t * 1.6 + u.phase) * 1.1, u.cz + Math.sin(ang) * u.r);
      g.rotation.y = -ang;
      const flap = Math.sin(t * 7.5 + u.phase) * 0.42;
      u.wL.rotation.z = flap;
      u.wR.rotation.z = -flap;
    }
    // Cruising voxel sailboat circling the outer turquoise lagoon
    const sbAng = t * 0.095 + 1.2;
    sailBoat.position.set(Math.cos(sbAng) * 96, -1.76 + Math.sin(t * 1.9) * 0.16, Math.sin(sbAng) * 96);
    sailBoat.rotation.y = -sbAng + Math.PI / 2;
    sailBoat.rotation.z = Math.sin(t * 1.2) * 0.05;
    // Gentle clock tower bell swing
    ctBellPivot.rotation.z = Math.sin(t * 2.1) * 0.24;
    // Animated voxel waterfall cascade
    for (const d of wfDrops) {
      d.position.y = 4.2 - ((t * 3.8 + d.userData.phase) % 4.0);
    }
    // Swaying voxel garden swing
    swingPivot.rotation.x = Math.sin(t * 1.9) * 0.36;
    // Rising onsen steam puffs
    for (const sp of onsenSteam) {
      const p = (t * 0.55 + sp.userData.phase) % 1;
      sp.position.y = 0.5 + p * 2.8;
      sp.position.x = sp.userData.bx + Math.sin(t * 1.4 + sp.userData.phase) * 0.25;
      sp.scale.setScalar(0.65 + p * 0.75);
    }
    // Flickering voxel campfire flames
    for (const fl of cfFlames) {
      const f = Math.sin(t * 14 + fl.userData.phase);
      fl.position.y = fl.userData.baseY + f * 0.12;
      fl.scale.set(1 + f * 0.12, 0.9 + Math.abs(f) * 0.35, 1 - f * 0.1);
      fl.rotation.y = t * 1.5 + fl.userData.phase;
    }
    // Drifting pastel voxel hot air balloons
    for (const bg of voxelBalloons) {
      const bs = bg.userData;
      const ang = t * bs.spd + bs.phase;
      bg.position.x = bs.x + Math.cos(ang) * 9;
      bg.position.z = bs.z + Math.sin(ang) * 9;
      bg.position.y = bs.y + Math.sin(t * 0.7 + bs.phase) * 1.6;
      bg.rotation.y = -ang;
    }
    const foamScale = 1 + Math.sin(t * 1.6) * 0.018;
    foamRing.scale.set(foamScale, foamScale, 1);

    // Floating sky islands bob gently
    for (const isl of skyIslands) isl.position.y = isl.userData.baseY + Math.sin(t * 0.7 + isl.userData.phase) * 1.4;

    // Clouds & chimney puffs
    for (const c of clouds) { c.position.x += c.userData.speed * dt; if (c.position.x > 140) c.position.x = -140; }
    for (const sp of smokePuffs) {
      const p = (t * 0.35 + sp.userData.phase) % 1;
      sp.position.set(sp.userData.src.x + Math.sin(t + p * 6) * 0.4, sp.userData.src.y + p * 5.2, sp.userData.src.z);
      sp.scale.setScalar(0.55 + p * 1.4);
    }

    // Drift pastel Hot Air Balloons lazily across the sky
    for (const bg of balloons) {
      bg.userData.ang += bg.userData.speed * dt;
      bg.position.set(
        Math.cos(bg.userData.ang) * bg.userData.rad,
        bg.userData.baseY + Math.sin(t * 0.65 + bg.userData.ang) * 2.8,
        Math.sin(bg.userData.ang) * bg.userData.rad
      );
    }

    // Chug the Pastel Express Toy Train smoothly around the circular track!
    const tBaseA = t * 0.28;
    for (let i = 0; i < trainCars.length; i++) {
      const ca = tBaseA - i * 0.155;
      const cx = Math.cos(ca) * trainTrackR;
      const cz = Math.sin(ca) * trainTrackR;
      const car = trainCars[i];
      car.position.set(cx, groundHeight(cx, cz), cz);
      car.rotation.y = -ca;
    }

    // Fluttering pastel 3D Butterflies!
    for (const bf of butterflies) {
      const ph = t * 0.8 + bf.userData.phase;
      const bx = bf.userData.cx + Math.cos(ph) * 4.5;
      const bz = bf.userData.cz + Math.sin(ph * 1.3) * 4.5;
      bf.position.set(bx, bf.userData.baseY + Math.sin(ph * 2.4) * 0.7, bz);
      const flap = Math.sin(t * 16 + bf.userData.phase) * 0.85;
      bf.userData.wl.rotation.y = flap;
      bf.userData.wr.rotation.y = -flap;
    }

    // Rainbow Aura ring pulsing + Fox Halo spin
    if (hatSlots.aura?.visible) {
      hatSlots.aura.material.color.setHSL((t * 0.4) % 1, 0.95, 0.62);
      const asc = 1 + Math.sin(t * 4) * 0.12;
      hatSlots.aura.scale.set(asc, asc, 1);
    }
    if (hatSlots.halo?.visible) hatSlots.halo.rotation.z = t * 2.4;

    // Auto Day/Night Sky Cycle
    if (autoCycle) {
      cycleTimer += dt;
      if (cycleTimer > 8) {
        cycleTimer = 0;
        const ids = Object.keys(VIBE_PALETTES);
        const next = ids[(ids.indexOf(curVibe) + 1) % ids.length];
        applyVibe(next); opts.onVibe?.(next);
      }
    }

    // Star-Chase Mini-Game Ring!
    if (raceActive && raceRing.visible) {
      raceRing.rotation.y = t * 2.2;
      if (Math.hypot(raceRing.position.x - player.x, raceRing.position.z - player.z) < 3.4) {
        raceStreak += 1;
        coins += 15; coinsEl.textContent = String(coins);
        playChime(780 + Math.min(400, raceStreak * 40), 0.16, "sine");
        spawnHeartBurst(raceRing.position.x, raceRing.position.y, raceRing.position.z);
        if (raceStreak % 3 === 0) launchFirework(player.x, player.y + 18, player.z);
        zoneEl.textContent = `⭐ Combo ×${raceStreak}! (+15 🪙)`;
        spawnRaceRing();
      }
    }

    // Spin giant pastel Ferris Wheel lazily
    fWheel.rotation.z = t * 0.22;

    // Spinning collectible coins & foxfire orbs + magnet pickup!
    for (const c of collectibles) {
      if (c.userData.respawn > 0) {
        c.userData.respawn -= dt;
        c.visible = c.userData.respawn <= 0;
        continue;
      }
      c.rotation.y = t * 2.6 + c.userData.phase;
      c.position.y = c.userData.baseY + Math.sin(t * 3.0 + c.userData.phase) * 0.3;
      const dist = Math.hypot(c.position.x - player.x, c.position.z - player.z);
      if (dist < 2.6) {
        c.visible = false;
        c.userData.respawn = 12;
        if (c.userData.isOrb) {
          orbs += 1; orbsEl.textContent = String(orbs);
          playChime(880, 0.14, "sine");
        } else {
          coins += 5; coinsEl.textContent = String(coins);
          playChime(660, 0.12, "triangle");
        }
        spawnHeartBurst(c.position.x, c.position.y - 0.8, c.position.z);
      }
    }

    // Super Jump Boost Pads!
    if (!touring && player.grounded) {
      for (const pad of jumpPads) {
        if (Math.hypot(pad.position.x - player.x, pad.position.z - player.z) < 2.2) {
          player.vy = 22.5;
          player.grounded = false;
          fox.bodyGroup.scale.set(0.75, 1.38, 0.75);
          playChime(540, 0.2, "sawtooth");
          spawnHeartBurst(player.x, player.y + 0.5, player.z);
          break;
        }
      }
    }

    // 3D Fireworks burst particles!
    for (let i = fwParticles.length - 1; i >= 0; i--) {
      const fp = fwParticles[i];
      fp.userData.age += dt;
      fp.userData.vy -= 14 * dt;
      fp.position.x += fp.userData.vx * dt;
      fp.position.y += fp.userData.vy * dt;
      fp.position.z += fp.userData.vz * dt;
      const frac = Math.max(0, 1 - fp.userData.age / fp.userData.life);
      fp.scale.setScalar(frac * 1.15);
      if (fp.userData.age >= fp.userData.life) { scene.remove(fp); fwParticles.splice(i, 1); }
    }

    // TNT Crates: fuse sizzle, pulse flash, detonation & respawn
    for (let i = tntCrates.length - 1; i >= 0; i--) {
      const cr = tntCrates[i];
      const u = cr.userData;
      if (u.respawn > 0) {
        u.respawn -= dt;
        if (u.respawn <= 0) {
          cr.visible = true;
          cr.position.y = u.baseY;
          cr.scale.setScalar(0.15);
        }
        continue;
      }
      if (cr.scale.x < 1 && !u.armed) {
        const s = Math.min(1, cr.scale.x + dt * 3.8);
        cr.scale.setScalar(s);
      }
      if (u.armed) {
        u.fuse -= dt;
        const flashOn = Math.sin(t * 28) > 0;
        const swell = 1 + Math.max(0, (1.5 - u.fuse)) * 0.14 + (flashOn ? 0.08 : 0);
        cr.scale.set(swell, swell * 0.96, swell);
        cr.position.y = u.baseY + (flashOn ? 0.1 : 0);
        u.spark.scale.setScalar(0.75 + Math.random() * 0.8);
        for (const m of u.mats) m.emissive.setHex(flashOn ? 0xffffff : 0x7f1d1d);
        if (u.fuse <= 0) detonateTnt(cr);
      }
    }

    // TNT shockwave rings & blast flash spheres
    for (let i = tntEffects.length - 1; i >= 0; i--) {
      const ef = tntEffects[i];
      ef.userData.age += dt;
      const p = Math.min(1, ef.userData.age / ef.userData.life);
      if (ef.userData.kind === "wave") {
        ef.scale.setScalar(0.8 + p * 8.6);
        ef.material.opacity = (1 - p) * 0.9;
      } else {
        ef.scale.setScalar(0.9 + p * 5.2);
        ef.material.opacity = (1 - p) * 0.95;
      }
      if (ef.userData.age >= ef.userData.life) {
        scene.remove(ef);
        ef.material.dispose();
        tntEffects.splice(i, 1);
      }
    }

    // Dance spin / backflip animation!
    if (danceTimer > 0) {
      danceTimer -= dt;
      fox.bodyGroup.rotation.y = Math.sin(danceTimer * 12) * Math.PI;
      fox.bodyGroup.position.y += Math.abs(Math.sin(danceTimer * 10)) * 0.55;
    } else {
      fox.bodyGroup.rotation.y = 0;
    }

    // Wishing fountain water arcs & orb
    fountain.userData.topOrb.position.y = 4.1 + Math.sin(t * 2.4) * 0.16;
    for (const dr of fountain.userData.drops) {
      const p = (t * 0.9 + dr.userData.phase) % 1;
      const rad = p * 3.1;
      dr.position.set(Math.cos(dr.userData.angle) * rad, 3.6 + Math.sin(p * Math.PI) * 1.8 - p * 2.4, Math.sin(dr.userData.angle) * rad);
    }

    // Animate Blackwood Bell Tower beacon, floating Sentient Thermos & cast NPCs
    if (bwCampus.userData.beacon) {
      const pulse = 0.8 + Math.sin(t * 4.5) * 0.65;
      bwCampus.userData.beacon.scale.setScalar(0.85 + pulse * 0.28);
    }
    if (bwCampus.userData.thermos) {
      bwCampus.userData.thermos.position.y = 6.8 + Math.sin(t * 2.4) * 0.48;
      bwCampus.userData.thermos.rotation.y = t * 1.4;
    }
    for (const bn of bwCampus.userData.bwNpcs) {
      bn.position.y = 0.16 + Math.abs(Math.sin(t * 2.0 + bn.userData.phase)) * 0.14;
      bn.userData.badge.position.y = 2.55 + Math.sin(t * 3.2 + bn.userData.phase) * 0.12;
    }

    // Automatic Gothic Dusk vibe shift when entering/leaving Blackwood Campus!
    const distToBw = Math.hypot(player.x - bwHallWorldPos.x, player.z - bwHallWorldPos.z);
    if (!touring) {
      if (distToBw < 22 && !inBlackwoodZone) {
        inBlackwoodZone = true;
        savedPreBwVibe = curVibe;
        applyVibe("dusk");
        zoneEl.textContent = "⚰️ Blackwood University";
      } else if (distToBw >= 25 && inBlackwoodZone) {
        inBlackwoodZone = false;
        applyVibe(savedPreBwVibe);
        zoneEl.textContent = "🦊 Hollow Pine Plaza";
      }
    }

    // NPCs (including roaming Guild NPCs!)
    for (const n of npcMeshes) {
      if (n.userData.cx !== undefined) {
        const ang = t * n.userData.speed + n.userData.phase;
        const nx = n.userData.cx + Math.cos(ang) * n.userData.r;
        const nz = n.userData.cz + Math.sin(ang) * n.userData.r;
        n.position.x = nx;
        n.position.z = nz;
        n.rotation.y = -ang;
      }
      n.position.y = groundHeight(n.position.x, n.position.z) + Math.abs(Math.sin(t * 1.8 + n.userData.phase)) * 0.14;
      n.userData.badge.position.y = 2.55 + Math.sin(t * 3 + n.userData.phase) * 0.12;
      if (n.userData.cx !== undefined) n.userData.badge.rotation.y = t * 2.2;
    }

    // Animate Sky Observatory Orrery, Aurora, Sky Lanterns & Butterflies
    orreryRing1.rotation.y = t * 0.65;
    orreryRing1.rotation.x = Math.sin(t * 0.4) * 0.3;
    orreryRing2.rotation.y = -t * 0.9;
    orreryRing2.rotation.z = t * 0.35;
    obsCrystal.rotation.y = t * 1.4;
    obsCrystal.position.y = 14.2 + Math.sin(t * 2.1) * 0.35;
    obsBeam.rotation.y = t * 0.4;
    obsBeam.material.opacity = 0.16 + Math.sin(t * 1.8) * 0.08;
    for (const plat of skyPlatforms) {
      plat.position.y = plat.userData.baseY + Math.sin(t * 1.2 + plat.userData.phase) * 0.7;
    }
    // Starlight Relics pickup & hover
    for (const rel of starRelics) {
      if (rel.userData.collected) continue;
      rel.rotation.y = t * 2.0 + rel.userData.phase;
      rel.position.y = rel.userData.baseY + Math.sin(t * 2.6 + rel.userData.phase) * 0.35;
      if (!touring && Math.hypot(rel.position.x - player.x, rel.position.z - player.z) < 3.6) {
        rel.userData.collected = true;
        rel.visible = false;
        coins += 30;
        if (coinsEl) coinsEl.textContent = String(coins);
        playChime(880, 0.25, "triangle");
        launchFirework(rel.position.x, rel.position.y + 8, rel.position.z);
        spawnHeartBurst(rel.position.x, rel.position.y + 1, rel.position.z);
      }
    }
    // Update shooting stars / meteors
    for (let i = shootingStars.length - 1; i >= 0; i--) {
      const ms = shootingStars[i];
      ms.userData.age += dt;
      if (ms.userData.age < 0) continue;
      ms.visible = true;
      ms.position.x += ms.userData.vx * dt;
      ms.position.y += ms.userData.vy * dt;
      ms.position.z += ms.userData.vz * dt;
      if (ms.userData.age >= ms.userData.life) {
        scene.remove(ms);
        shootingStars.splice(i, 1);
      }
    }
    if (auroraGroup.visible) {
      auroraMeshes.forEach((am, i) => {
        am.material.opacity = 0.2 + Math.sin(t * 0.9 + i * 1.4) * 0.08;
        am.position.x = Math.sin(t * 0.22 + i) * 6;
      });
    }
    for (const lan of skyLanterns) {
      lan.position.y += lan.userData.speed * dt;
      lan.position.x = lan.userData.baseX + Math.sin(t * 0.7 + lan.userData.sway) * 1.8;
      if (lan.position.y > 46) lan.position.y = 5;
    }
    for (const bf of nexusButterflies) {
      bf.userData.ang += bf.userData.speed * dt;
      bf.position.x = Math.cos(bf.userData.ang) * bf.userData.rad;
      bf.position.z = Math.sin(bf.userData.ang) * bf.userData.rad;
      bf.position.y = bf.userData.h + Math.sin(t * 4.5 + bf.userData.phase) * 0.55;
      bf.rotation.y = -bf.userData.ang;
      bf.scale.x = 0.5 + Math.abs(Math.sin(t * 14 + bf.userData.phase)) * 0.9;
    }
    // Animate circling Skyship, Emerald Portal & pulsing Fireflies
    const shipAng = t * 0.14;
    skyship.position.set(Math.cos(shipAng) * 34, 27 + Math.sin(t * 0.8) * 1.6, Math.sin(shipAng) * 34);
    skyship.rotation.y = -shipAng;
    pRing1.rotation.z = t * 1.1;
    pRing2.rotation.z = -t * 1.6;
    if (portalCooldown > 0) portalCooldown -= dt;
    if (!touring && portalCooldown <= 0 && Math.hypot(player.x - portalX, player.z - portalZ) < 4.5) {
      portalCooldown = 3.2;
      player.vy = 20.5;
      player.grounded = false;
      coins += 15;
      if (coinsEl) coinsEl.textContent = String(coins);
      playChime(720, 0.28, "triangle");
      launchFirework(portalX, groundHeight(portalX, portalZ) + 12, portalZ);
      spawnHeartBurst(player.x, player.y + 1.5, player.z);
    }
    for (const ff of nexusFireflies) {
      ff.userData.ang += ff.userData.speed * dt;
      ff.position.x = Math.cos(ff.userData.ang) * ff.userData.rad;
      ff.position.z = Math.sin(ff.userData.ang) * ff.userData.rad;
      ff.position.y = ff.userData.baseY + Math.sin(t * 2.2 + ff.userData.phase) * 0.65;
      ff.material.opacity = 0.3 + Math.abs(Math.sin(t * 3.1 + ff.userData.phase)) * 0.7;
    }
    // Rotate Night Market Ferris Wheel & drift shoreline Water Lanterns
    ferrisWheel.rotation.z = t * 0.28;
    for (const wl of waterLanterns) {
      wl.userData.ang += wl.userData.speed * dt;
      wl.position.x = Math.cos(wl.userData.ang) * wl.userData.rad;
      wl.position.z = Math.sin(wl.userData.ang) * wl.userData.rad;
      wl.position.y = -3.45 + Math.sin(t * 1.4 + wl.userData.phase) * 0.22;
      wl.rotation.y = -wl.userData.ang;
    }

    // Draw compact 3D Minimap Radar
    if (minimapCtx) {
      const w = 118, h = 118, cx = w / 2, cy = h / 2, sc = 0.76;
      minimapCtx.clearRect(0, 0, w, h);
      minimapCtx.fillStyle = "rgba(15,23,42,0.72)";
      minimapCtx.beginPath(); minimapCtx.arc(cx, cy, cx - 2, 0, Math.PI * 2); minimapCtx.fill();
      minimapCtx.strokeStyle = "rgba(148,163,184,0.28)";
      minimapCtx.lineWidth = 1;
      minimapCtx.beginPath(); minimapCtx.arc(cx, cy, 28, 0, Math.PI * 2); minimapCtx.stroke();
      // Jump pads (pink)
      minimapCtx.fillStyle = "#f472b6";
      for (const pad of jumpPads) {
        minimapCtx.fillRect(cx + pad.position.x * sc - 2, cy + pad.position.z * sc - 2, 4, 4);
      }
      // Observatory spire (indigo star)
      minimapCtx.fillStyle = "#818cf8";
      minimapCtx.beginPath(); minimapCtx.arc(cx + obsX * sc, cy + obsZ * sc, 4, 0, Math.PI * 2); minimapCtx.fill();
      // Roaming Guild NPCs (emerald/gold)
      minimapCtx.fillStyle = "#34d399";
      for (const gn of guildNpcMeshes) {
        minimapCtx.beginPath(); minimapCtx.arc(cx + gn.position.x * sc, cy + gn.position.z * sc, 2.6, 0, Math.PI * 2); minimapCtx.fill();
      }
      // Wishing Fountain center ring
      minimapCtx.strokeStyle = "rgba(125,211,252,0.75)";
      minimapCtx.beginPath(); minimapCtx.arc(cx, cy, 4.5, 0, Math.PI * 2); minimapCtx.stroke();
      // Uncollected Starlight Relics (gold pulsing)
      minimapCtx.fillStyle = "#fde68a";
      for (const rel of starRelics) {
        if (rel.userData.collected) continue;
        minimapCtx.beginPath(); minimapCtx.arc(cx + rel.position.x * sc, cy + rel.position.z * sc, 3.1, 0, Math.PI * 2); minimapCtx.fill();
      }
      // Active TNT crates (crimson squares, flashing yellow when armed)
      for (const cr of tntCrates) {
        if (!cr.visible || cr.userData.respawn > 0) continue;
        minimapCtx.fillStyle = cr.userData.armed && Math.sin(t * 24) > 0 ? "#fef08a" : "#ef4444";
        minimapCtx.fillRect(cx + cr.position.x * sc - 2.2, cy + cr.position.z * sc - 2.2, 4.4, 4.4);
      }
      // Circling Skyship (coral) & Emerald Portal (magenta ring)
      minimapCtx.fillStyle = "#fb7185";
      minimapCtx.beginPath(); minimapCtx.arc(cx + skyship.position.x * sc, cy + skyship.position.z * sc, 3.2, 0, Math.PI * 2); minimapCtx.fill();
      minimapCtx.strokeStyle = "#f472b6";
      minimapCtx.beginPath(); minimapCtx.arc(cx + portalX * sc, cy + portalZ * sc, 4.0, 0, Math.PI * 2); minimapCtx.stroke();
      // Night Market Ferris Wheel (violet dot)
      minimapCtx.fillStyle = "#c084fc";
      minimapCtx.beginPath(); minimapCtx.arc(cx + fwX * sc, cy + fwZ * sc, 3.6, 0, Math.PI * 2); minimapCtx.fill();
      // Player arrow (bright amber)
      minimapCtx.save();
      minimapCtx.translate(cx + player.x * sc, cy + player.z * sc);
      minimapCtx.rotate(-player.yaw + Math.PI);
      minimapCtx.fillStyle = "#fde68a";
      minimapCtx.beginPath(); minimapCtx.moveTo(0, -5); minimapCtx.lineTo(4, 4); minimapCtx.lineTo(-4, 4); minimapCtx.closePath(); minimapCtx.fill();
      minimapCtx.restore();
    }

    // Floating heart bursts
    for (let i = hearts.length - 1; i >= 0; i--) {
      const h = hearts[i];
      h.userData.age += dt;
      h.position.y += h.userData.vy * dt;
      h.position.x += h.userData.vx * dt;
      h.position.z += h.userData.vz * dt;
      h.material.opacity = Math.max(0, 1 - h.userData.age / h.userData.life);
      if (h.userData.age >= h.userData.life) { scene.remove(h); h.material.dispose(); hearts.splice(i, 1); }
    }

    // Ambient particles
    const pa = ptGeo.attributes.position;
    for (let i = 0; i < ptCount; i++) {
      let py = pa.getY(i) - dt * 0.65;
      if (py < 0.8) py = 24;
      pa.setY(i, py);
      pa.setX(i, pa.getX(i) + Math.sin(t * 0.6 + i) * dt * 0.45);
    }
    pa.needsUpdate = true;

    // Fluttering 3D voxel sakura petals
    for (let i = 0; i < petalCount; i++) {
      const pd = petalData[i];
      pd.y -= pd.vy * dt;
      pd.x += Math.sin(t * pd.sway + pd.phase) * dt * 1.1;
      pd.z += Math.cos(t * pd.sway * 0.8 + pd.phase) * dt * 0.75;
      if (pd.y < 0.35) { pd.y = 20 + Math.random() * 4; pd.x = (Math.random() - 0.5) * 95; pd.z = (Math.random() - 0.5) * 95; }
      petalDummy.position.set(pd.x, pd.y, pd.z);
      petalDummy.rotation.set(t * 2.1 + pd.phase, t * 1.6 + pd.phase, Math.sin(t * 2.5 + pd.phase) * 0.8);
      petalDummy.updateMatrix();
      petalMesh.setMatrixAt(i, petalDummy.matrix);
    }
    petalMesh.instanceMatrix.needsUpdate = true;

    // Player movement & expressive fox animation
    let mvX = 0, mvZ = 0;
    if (!touring) {
      if (keys.has("w") || keys.has("arrowup")) mvZ -= 1;
      if (keys.has("s") || keys.has("arrowdown")) mvZ += 1;
      if (keys.has("a") || keys.has("arrowleft")) mvX -= 1;
      if (keys.has("d") || keys.has("arrowright")) mvX += 1;
    }
    const moving = mvX !== 0 || mvZ !== 0;
    // Sparkling rainbow trail while sprinting or flying in Ride mode!
    if ((moving && keys.has("shift")) || (moving && riding)) {
      trailTimer -= dt;
      if (trailTimer <= 0) {
        trailTimer = 0.055;
        const tc = new THREE.Color().setHSL((t * 1.4) % 1, 0.95, 0.65);
        const tm = new THREE.Mesh(trailGeo, new THREE.MeshBasicMaterial({ color: tc, transparent: true, opacity: 0.85 }));
        tm.position.set(player.x, player.y + 0.7, player.z);
        tm.userData = { age: 0, life: 0.55 };
        scene.add(tm);
        trailPool.push(tm);
      }
    }
    for (let i = trailPool.length - 1; i >= 0; i--) {
      const tr = trailPool[i];
      tr.userData.age += dt;
      const frac = Math.max(0, 1 - tr.userData.age / tr.userData.life);
      tr.scale.setScalar(frac);
      tr.material.opacity = frac * 0.85;
      if (tr.userData.age >= tr.userData.life) { scene.remove(tr); tr.material.dispose(); trailPool.splice(i, 1); }
    }
    if (moving) {
      const len = Math.hypot(mvX, mvZ); mvX /= len; mvZ /= len;
      const spd = (keys.has("shift") ? 19.5 : 11.8) * (riding ? 1.75 : 1);
      const sin = Math.sin(camYaw), cos = Math.cos(camYaw);
      const wx = mvX * cos + mvZ * sin, wz = -mvX * sin + mvZ * cos;
      player.x = Math.max(-74, Math.min(74, player.x + wx * spd * dt));
      player.z = Math.max(-74, Math.min(74, player.z + wz * spd * dt));
      player.yaw = Math.atan2(wx, wz);
      player.runT += dt * (keys.has("shift") ? 14 : 9.5);
    }
    const gY = groundHeight(player.x, player.z);
    if (!player.grounded) {
      player.vy -= 28 * dt; player.y += player.vy * dt;
      if (player.y <= gY) { player.y = gY; player.vy = 0; player.grounded = true; fox.bodyGroup.scale.set(1.24, 0.78, 1.24); }
    } else player.y = gY + (riding ? 2.4 + Math.sin(t * 3.5) * 0.35 : 0);
    fox.bodyGroup.scale.lerp(tmpVec.set(1, 1, 1), Math.min(1, dt * 10));
    fox.root.position.set(player.x, player.y, player.z);
    fox.root.rotation.y = player.yaw;
    const swing = moving ? Math.sin(player.runT) * 0.65 : 0;
    fox.legL.rotation.x = swing; fox.legR.rotation.x = -swing;
    fox.armL.rotation.x = -swing * 0.85; fox.armR.rotation.x = swing * 0.85;
    fox.bodyGroup.position.y = moving ? Math.abs(Math.sin(player.runT)) * 0.22 : Math.sin(t * 2.4) * 0.05;
    fox.tailPivot.rotation.y = Math.sin(t * (moving ? 10 : 3.2)) * (moving ? 0.55 : 0.25);

    // Blinking fox eyes
    fox.blinkTimer -= dt;
    const fBlink = fox.blinkTimer < 0.12 ? 0.1 : 1;
    if (fox.blinkTimer < 0) fox.blinkTimer = 2.6 + Math.random() * 2.4;
    for (const e of fox.eyes) e.scale.y = fBlink;

    // Animate ALL 7 high-craft Adopt Me!-style pets!
    pets.forEach((p, idx) => {
      if (!p.root.visible) return;
      const spreadAngle = squadMode ? (idx / pets.length) * Math.PI * 2 + t * 0.35 : 0.7;
      const followRad = squadMode ? 4.4 : 2.9;
      const tx = player.x + Math.sin(spreadAngle) * followRad;
      const tz = player.z + Math.cos(spreadAngle) * followRad;
      p.root.position.x += (tx - p.root.position.x) * Math.min(1, dt * 4.2);
      p.root.position.z += (tz - p.root.position.z) * Math.min(1, dt * 4.2);
      const gy = groundHeight(p.root.position.x, p.root.position.z);
      p.root.position.y = gy;
      p.root.rotation.y = Math.atan2(player.x - p.root.position.x, player.z - p.root.position.z);

      // Species-specific lifelike animation!
      if (p.def.mode === "fly") {
        const hover = 1.6 + Math.sin(t * 3.4 + idx) * 0.45;
        p.rig.position.y = hover;
        p.shadow.scale.setScalar(Math.max(0.55, 1.15 - hover * 0.18));
      } else if (p.def.mode === "boing") {
        const hop = Math.abs(Math.sin(t * 5.2 + idx));
        p.rig.position.y = hop * 1.15;
        p.rig.scale.set(1 + (1 - hop) * 0.14, 0.88 + hop * 0.24, 1 + (1 - hop) * 0.14);
      } else {
        const hop = Math.abs(Math.sin(t * 4.6 + idx * 1.1));
        p.rig.position.y = hop * 0.55;
        p.rig.scale.set(1 + (1 - hop) * 0.08, 0.94 + hop * 0.12, 1 + (1 - hop) * 0.08);
      }

      if (p.wingL && p.wingR) {
        const flap = Math.sin(t * 11 + idx) * 0.55;
        p.wingL.rotation.z = flap; p.wingR.rotation.z = -flap;
      }
      if (p.earL && p.earR && p.def.id === "bunny") {
        const flop = Math.sin(t * 5.2 + idx) * 0.28;
        p.earL.rotation.x = flop; p.earR.rotation.x = flop;
      }
      if (p.tailPivot) p.tailPivot.rotation.y = Math.sin(t * 7.5 + idx) * 0.45;
      if (p.halo) p.halo.rotation.z = t * 2.2;
      if (p.starRing) p.starRing.rotation.y = t * 2.6;

      // Mega Neon Rainbow cycling!
      if (p.neonMats.length) {
        const hue = (t * 0.28 + idx * 0.1) % 1;
        neonColor.setHSL(hue, 0.92, 0.6);
        p.neonMats[0].color.copy(neonColor);
        p.neonMats[0].emissive.copy(neonColor);
        neonColor.setHSL((hue + 0.33) % 1, 0.95, 0.62);
        p.neonMats[1].color.copy(neonColor);
        p.neonMats[1].emissive.copy(neonColor);
      }

      // Expressive blinking eyes
      p.blinkTimer -= dt;
      const bScale = p.blinkTimer < 0.11 ? 0.1 : 1;
      if (p.blinkTimer < 0) p.blinkTimer = 1.8 + Math.random() * 2.8;
      for (const e of p.eyes) e.scale.y = bScale;
    });

    // Proximity prompt
    if (!touring) {
      let best = null, bestD = 7.5;
      for (const n of npcMeshes) {
        const d = Math.hypot(n.position.x - player.x, n.position.z - player.z);
        if (d < bestD) { bestD = d; best = n.userData; }
      }
      for (const cr of tntCrates) {
        if (!cr.visible || cr.userData.armed || cr.userData.respawn > 0) continue;
        const d = Math.hypot(cr.position.x - player.x, cr.position.z - player.z);
        if (d < Math.min(bestD, 5.2)) { bestD = d; best = cr.userData; }
      }
      if (!best && Math.hypot(player.x, player.z) < 7.2) {
        best = { name: "Wishing Fountain (Make a Wish! +10 🪙)", kind: "fountain" };
      }
      if (!best && distToBw < 18) {
        const wpos = new THREE.Vector3();
        for (const bn of bwCampus.userData.bwNpcs) {
          bn.getWorldPosition(wpos);
          const d = Math.hypot(wpos.x - player.x, wpos.z - player.z);
          if (d < bestD) { bestD = d; best = bn.userData; }
        }
        if (!best) best = { name: "Blackwood Mortality Services", kind: "blackwood-terminal" };
      }
      if (!best) for (const b of buildingMeshes) {
        if (Math.hypot(b.position.x - player.x, b.position.z - player.z) < 10.5) { best = b.userData; break; }
      }
      nearbyTarget = best;
      promptEl.hidden = !best;
      if (best) promptEl.textContent = `[E] ${best.kind === "npc" ? "Talk to" : best.kind === "tnt" ? "Light" : "Inspect"} ${best.name}`;
    } else promptEl.hidden = true;

    // Camera
    if (touring) {
      const s = TOUR_3D_STOPS[tourIdx];
      tourElapsed += dt;
      if (tourPhase === "travel") {
        const prog = Math.min(1, tourElapsed / s.travel);
        camera.position.lerpVectors(tourFromPos, tmpVec.set(...s.cam), easeInOutCubic(prog));
        curLook.lerp(new THREE.Vector3(...s.look), Math.min(1, dt * 3.5));
        tBar.style.width = `${Math.round(((tourIdx + prog * 0.5) / TOUR_3D_STOPS.length) * 100)}%`;
        if (prog >= 1) { tourPhase = "hold"; tourElapsed = 0; }
      } else {
        const prog = Math.min(1, tourElapsed / s.hold);
        camera.position.set(s.cam[0] + Math.sin(t * 0.7) * 2.0, s.cam[1] + Math.sin(t * 0.5) * 0.5, s.cam[2]);
        curLook.lerp(new THREE.Vector3(...s.look), Math.min(1, dt * 4.0));
        tBar.style.width = `${Math.round(((tourIdx + 0.5 + prog * 0.5) / TOUR_3D_STOPS.length) * 100)}%`;
        if (prog >= 1) { if (tourIdx >= TOUR_3D_STOPS.length - 1) stopTour(); else setTourStop(tourIdx + 1); }
      }
      camera.lookAt(curLook);
    } else {
      const tx = player.x + Math.sin(camYaw) * Math.cos(camPitch) * camDist;
      const ty = player.y + 3.1 + Math.sin(camPitch) * camDist;
      const tz = player.z + Math.cos(camYaw) * Math.cos(camPitch) * camDist;
      camera.position.lerp(tmpVec.set(tx, ty, tz), Math.min(1, dt * 7.5));
      if (camShake > 0.01) {
        camera.position.x += (Math.random() - 0.5) * camShake * 1.1;
        camera.position.y += (Math.random() - 0.5) * camShake * 0.9;
        camShake = Math.max(0, camShake - dt * 2.6);
      } else {
        camShake = 0;
      }
      curLook.lerp(new THREE.Vector3(player.x, player.y + 2.1, player.z), Math.min(1, dt * 9.0));
      camera.lookAt(curLook);
    }

    sun.position.set(player.x + pal.sunPos[0] * 0.75, pal.sunPos[1] * 0.75, player.z + pal.sunPos[2] * 0.75);
    sun.target.position.set(player.x, player.y, player.z);
    sun.target.updateMatrixWorld();

    renderer.render(scene, camera);
  }
  animate();

  return {
    setVibe: applyVibe,
    startTour,
    stopTour,
    dispose() {
      stopped = true; cancelAnimationFrame(rafId); ro.disconnect();
      window.removeEventListener("keydown", onKeyDown); window.removeEventListener("keyup", onKeyUp);
      window.removeEventListener("pointerdown", onPtrDown); window.removeEventListener("pointermove", onPtrMove);
      window.removeEventListener("pointerup", onPtrUp); canvas.removeEventListener("wheel", onWheel);
      renderer.dispose(); root.remove();
    },
  };
}
