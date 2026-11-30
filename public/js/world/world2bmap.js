// Kitsune World 2B (960x720 The Neon Undergrid) map generator & synthwave/cyberpunk tile sprites.
import { W2B, H2B, T2B, W2B_SPAWN, W2B_TILES as t, W2B_REGIONS, W2B_BUILDINGS, W2B_RELAYS, w2bDoor } from "./world2bdata.js";

const rng = (seed) => () => {
  seed = (seed + 0x6D2B79F5) | 0;
  let x = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  x ^= x + Math.imul(x ^ (x >>> 7), 61 | x);
  return ((x ^ (x >>> 14)) >>> 0) / 4294967296;
};

export const W2B_COLORS = {
  [t.asphalt]:    "#0b0e1a",
  [t.neonpath]:   "#192442",
  [t.canal]:      "#06263b",
  [t.grate]:      "#1c2432",
  [t.server]:     "#0d1528",
  [t.holo]:       "#103036",
  [t.chrome]:     "#2d3952",
  [t.cryo]:       "#103652",
  [t.skybridge]:  "#351e54",
  [t.plaza]:      "#171332",
  [t.bio]:        "#0c2e24",
  [t.catwalk]:    "#2c221c",
  [t.rust]:       "#2e1d16",
  [t.copper]:     "#422616",
  [t.coral]:      "#3b1236",
  [t.slag]:       "#1a1420",
  [t.plasma]:     "#4a0d1c",
  [t.neonsakura]: "#261030",
  [t.petal]:      "#4c1646",
  [t.prism]:      "#13304f",
  [t.monolith]:   "#202530",
  [t.bamboo]:     "#0d302c",
  [t.ruin]:       "#1e212b",
};

export function buildWorld2bMap() {
  const g = new Uint8Array(W2B * H2B).fill(t.asphalt);
  const solid = new Uint8Array(W2B * H2B);
  const r = rng(20288);
  const at = (x, y) => (x < 0 || y < 0 || x >= W2B || y >= H2B ? t.canal : g[y * W2B + x]);
  const put = (x, y, v) => { if (x >= 0 && y >= 0 && x < W2B && y < H2B) g[y * W2B + x] = v; };

  const blob = (cx, cy, rx, ry, v, keep) => {
    for (let y = Math.floor(cy - ry - 3); y <= cy + ry + 3; y++) {
      for (let x = Math.floor(cx - rx - 3); x <= cx + rx + 3; x++) {
        if (x < 1 || y < 1 || x >= W2B - 1 || y >= H2B - 1) continue;
        const a = Math.atan2(y - cy, x - cx);
        const w = 1 + Math.sin(a * 4 + cx) * 0.06 + Math.cos(a * 6 + cy) * 0.05;
        if (((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= w && (!keep || keep(at(x, y)))) put(x, y, v);
      }
    }
  };

  // Outer perimeter cyber-moat
  for (let y = 0; y < H2B; y++) {
    for (let x = 0; x < W2B; x++) {
      const e = Math.min(x, y, W2B - 1 - x, H2B - 1 - y);
      const n = 10 + Math.sin(x / 12) * 2 + Math.cos(y / 11) * 2;
      if (e < n) g[y * W2B + x] = t.canal;
    }
  }

  // Sector 0 & Inner Ring
  blob(404, 300, 36, 28, t.grate);
  blob(404, 300, 18, 12, t.neonpath, (v) => v === t.grate);
  blob(480, 276, 40, 26, t.cryo);
  blob(480, 276, 16, 10, t.canal, (v) => v === t.cryo);
  blob(556, 300, 36, 28, t.neonsakura);
  blob(556, 300, 16, 12, t.petal, (v) => v === t.neonsakura);

  blob(382, 360, 38, 32, t.canal);
  blob(382, 360, 20, 16, t.grate, (v) => v === t.canal);
  blob(578, 360, 38, 32, t.plaza);
  blob(578, 360, 16, 12, t.prism, (v) => v === t.plaza);

  blob(404, 424, 38, 28, t.rust);
  blob(404, 424, 16, 12, t.copper, (v) => v === t.rust);
  blob(480, 444, 42, 26, t.slag);
  blob(464, 448, 8, 4, t.plasma, (v) => v === t.slag);
  blob(496, 448, 8, 4, t.plasma, (v) => v === t.slag);
  blob(556, 424, 38, 28, t.bio);
  blob(556, 424, 14, 10, t.holo, (v) => v === t.bio);

  // Mid Ring
  blob(310, 224, 44, 32, t.chrome);
  blob(480, 186, 48, 30, t.bamboo);
  blob(650, 224, 44, 32, t.plaza);
  blob(650, 224, 18, 14, t.prism, (v) => v === t.plaza);
  blob(268, 360, 42, 40, t.canal);
  blob(268, 360, 24, 22, t.cryo, (v) => v === t.canal);
  blob(692, 360, 42, 40, t.monolith);
  blob(692, 360, 20, 18, t.catwalk, (v) => v === t.monolith);
  blob(310, 496, 44, 32, t.canal);
  blob(310, 496, 24, 18, t.coral, (v) => v === t.canal);
  blob(480, 534, 48, 30, t.rust);
  blob(480, 534, 22, 14, t.copper, (v) => v === t.rust);
  blob(650, 496, 44, 32, t.prism);
  blob(650, 496, 20, 16, t.canal, (v) => v === t.prism);

  // Outer Ring
  blob(168, 148, 52, 40, t.slag);
  blob(168, 148, 26, 20, t.ruin, (v) => v === t.slag);
  blob(480, 100, 56, 34, t.chrome);
  blob(480, 100, 26, 14, t.plaza, (v) => v === t.chrome);
  blob(792, 148, 52, 40, t.neonsakura);
  blob(792, 148, 24, 18, t.petal, (v) => v === t.neonsakura);
  blob(142, 360, 46, 52, t.bio);
  blob(142, 360, 18, 22, t.canal, (v) => v === t.bio);
  blob(818, 360, 46, 52, t.monolith);
  blob(818, 360, 22, 24, t.prism, (v) => v === t.monolith);
  blob(168, 572, 52, 40, t.ruin);
  blob(168, 572, 24, 18, t.canal, (v) => v === t.ruin);
  blob(792, 572, 52, 40, t.slag);
  blob(792, 572, 24, 18, t.plasma, (v) => v === t.slag);

  // Sector Zero central synthwave plaza
  for (let y = 340; y <= 378; y++) {
    for (let x = 462; x <= 498; x++) {
      g[y * W2B + x] = (x + y) % 9 === 0 ? t.prism : t.plaza;
    }
  }

  // Neon highways connecting hubs
  const road = (x1, y1, x2, y2, w = 1) => {
    const steps = Math.max(Math.abs(x2 - x1), Math.abs(y2 - y1)) * 2 + 1;
    for (let i = 0; i <= steps; i++) {
      const px = Math.round(x1 + ((x2 - x1) * i) / steps);
      const py = Math.round(y1 + ((y2 - y1) * i) / steps);
      for (let dy = -w; dy <= w; dy++) {
        for (let dx = -w; dx <= w; dx++) {
          const tx = px + dx, ty = py + dy;
          if (tx < 2 || ty < 2 || tx >= W2B - 2 || ty >= H2B - 2) continue;
          const cur = at(tx, ty);
          if (cur === t.canal || cur === t.plasma) put(tx, ty, t.skybridge);
          else if (cur !== t.plaza && cur !== t.prism) put(tx, ty, t.neonpath);
        }
      }
    }
  };

  const links = [
    ["nexus0", "ramenalley"], ["nexus0", "servercore"], ["nexus0", "synthpark"],
    ["nexus0", "lasercanal"], ["nexus0", "plazacircuit"], ["nexus0", "rustyard"],
    ["nexus0", "plasmacore"], ["nexus0", "biopond"],
    ["ramenalley", "chromedeck"], ["servercore", "fiberforest"], ["synthpark", "arcadeward"],
    ["lasercanal", "cryodock"], ["plazacircuit", "substation"], ["rustyard", "neonreef"],
    ["plasmacore", "scrapridge"], ["biopond", "prismdeck"],
    ["chromedeck", "voidvault"], ["fiberforest", "rooftop"], ["arcadeward", "cybertemple"],
    ["cryodock", "glitchfen"], ["substation", "solararray"], ["neonreef", "undercrypt"],
    ["prismdeck", "edgegrid"], ["chromedeck", "fiberforest"], ["fiberforest", "arcadeward"],
    ["arcadeward", "substation"], ["substation", "prismdeck"], ["prismdeck", "scrapridge"],
    ["scrapridge", "neonreef"], ["neonreef", "cryodock"], ["cryodock", "chromedeck"],
  ];
  for (const [a, b] of links) {
    const ra = W2B_REGIONS[a], rb = W2B_REGIONS[b];
    if (ra && rb) road(ra[1], ra[2], rb[1], rb[2], 1);
  }

  // Scatter cyber-pillars & fiber-optic trees in open non-road areas
  for (let y = 14; y < H2B - 14; y++) {
    for (let x = 14; x < W2B - 14; x++) {
      const v = at(x, y);
      if (v === t.neonpath || v === t.skybridge || v === t.plaza || v === t.prism || v === t.canal || v === t.plasma) continue;
      if (Math.hypot(x - W2B_SPAWN[0], y - W2B_SPAWN[1]) < 26) continue;
      if (r() < 0.032) {
        g[y * W2B + x] = t.server;
      }
    }
  }

  // Clear pads around sector hubs and relays
  for (const reg of Object.values(W2B_REGIONS)) {
    for (let dy = -3; dy <= 3; dy++) {
      for (let dx = -3; dx <= 3; dx++) {
        const tx = reg[1] + dx, ty = reg[2] + dy;
        if (at(tx, ty) === t.server || at(tx, ty) === t.canal || at(tx, ty) === t.plasma) put(tx, ty, t.neonpath);
      }
    }
  }
  for (const rel of W2B_RELAYS) {
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const tx = rel.x + dx, ty = rel.y + dy;
        if (at(tx, ty) === t.server || at(tx, ty) === t.canal || at(tx, ty) === t.plasma) put(tx, ty, t.neonpath);
      }
    }
  }

  // Mark solid tiles
  for (let i = 0; i < W2B * H2B; i++) {
    const v = g[i];
    if (v === t.canal || v === t.plasma || v === t.server) solid[i] = 1;
  }

  // Carve building footprints + paved door approaches
  for (const b of W2B_BUILDINGS) {
    const [, bx, by, bw, bh] = b;
    for (let y = by - 1; y <= by + bh + 1; y++) {
      for (let x = bx - 1; x <= bx + bw; x++) {
        if (x < 1 || y < 1 || x >= W2B - 1 || y >= H2B - 1) continue;
        const inFootprint = x >= bx && x < bx + bw && y >= by && y < by + bh;
        if (inFootprint) {
          g[y * W2B + x] = t.monolith;
          solid[y * W2B + x] = 1;
        } else {
          if (solid[y * W2B + x]) g[y * W2B + x] = t.neonpath;
          solid[y * W2B + x] = 0;
        }
      }
    }
    const [dx, dy] = w2bDoor(b);
    for (let y = dy; y <= dy + 2; y++) {
      for (let x = dx - 1; x <= dx + 1; x++) {
        if (x > 0 && y > 0 && x < W2B - 1 && y < H2B - 1) {
          g[y * W2B + x] = t.neonpath;
          solid[y * W2B + x] = 0;
        }
      }
    }
  }

  // Ensure spawn is clear
  for (let dy = -2; dy <= 2; dy++) {
    for (let dx = -2; dx <= 2; dx++) {
      const idx = (W2B_SPAWN[1] + dy) * W2B + (W2B_SPAWN[0] + dx);
      g[idx] = t.plaza;
      solid[idx] = 0;
    }
  }

  // 450 collectible Data Shards placed on walkable tiles
  const shards = [];
  let attempts = 0;
  while (shards.length < 450 && attempts < 20000) {
    attempts++;
    const x = 16 + Math.floor(r() * (W2B - 32));
    const y = 16 + Math.floor(r() * (H2B - 32));
    const idx = y * W2B + x;
    if (solid[idx]) continue;
    if (shards.some((m) => Math.abs(m.x - x) < 9 && Math.abs(m.y - y) < 9)) continue;
    shards.push({ id: `s_${shards.length}`, x, y, kind: shards.length % 3 });
  }

  // 12 Cyber-Relics scattered in outer/mid sectors
  const relicCoords = [
    [310, 218], [480, 180], [650, 218], [262, 355],
    [698, 355], [310, 490], [480, 528], [650, 490],
    [168, 142], [792, 142], [168, 566], [792, 566],
  ];
  const relics = relicCoords.map(([rx, ry], i) => {
    let x = rx, y = ry;
    while (solid[y * W2B + x] && y < H2B - 10) y++;
    return { idx: i, x, y };
  });

  return { g, solid, shards, relics };
}

export function w2bTileSprites() {
  const mk = (fn) => {
    const c = document.createElement("canvas");
    c.width = c.height = T2B;
    fn(c.getContext("2d"));
    return c;
  };
  const base = (col, fn) => mk((g) => {
    g.fillStyle = col;
    g.fillRect(0, 0, T2B, T2B);
    fn?.(g);
  });

  return {
    [t.asphalt]: base("#0b0e1a", (g) => {
      g.fillStyle = "#12182b";
      g.fillRect(3, 5, 4, 2);
      g.fillRect(19, 21, 5, 2);
      g.fillStyle = "rgba(56,246,255,0.08)";
      g.fillRect(10, 14, 8, 1);
    }),
    [t.neonpath]: base("#192442", (g) => {
      g.strokeStyle = "rgba(56,246,255,0.28)";
      g.lineWidth = 1;
      g.strokeRect(1.5, 1.5, T2B - 3, T2B - 3);
      g.fillStyle = "rgba(255,62,165,0.25)";
      g.fillRect(14, 14, 4, 4);
    }),
    [t.canal]: base("#06263b", (g) => {
      g.fillStyle = "#0a3b59";
      g.fillRect(4, 8, 12, 2);
      g.fillRect(16, 22, 11, 2);
      g.fillStyle = "rgba(56,246,255,0.35)";
      g.fillRect(8, 8, 5, 1);
      g.fillRect(19, 22, 6, 1);
    }),
    [t.grate]: base("#1c2432", (g) => {
      g.fillStyle = "#10151f";
      for (let i = 4; i < T2B; i += 6) g.fillRect(i, 2, 2, T2B - 4);
      g.fillStyle = "rgba(255,224,102,0.18)";
      g.fillRect(0, 0, T2B, 2);
    }),
    [t.server]: base("#0d1528", (g) => {
      g.fillStyle = "#15203b";
      g.fillRect(4, 2, 24, 28);
      g.fillStyle = "#38f6ff";
      g.fillRect(8, 7, 4, 2);
      g.fillRect(8, 14, 4, 2);
      g.fillStyle = "#ff3ea5";
      g.fillRect(18, 10, 4, 2);
      g.fillStyle = "#7bff5f";
      g.fillRect(18, 20, 4, 2);
    }),
    [t.holo]: base("#103036", (g) => {
      g.fillStyle = "#26e6c8";
      g.fillRect(7, 8, 3, 3);
      g.fillRect(21, 19, 3, 3);
      g.fillStyle = "#7bff5f";
      g.fillRect(14, 24, 3, 2);
    }),
    [t.chrome]: base("#2d3952", (g) => {
      g.fillStyle = "rgba(255,255,255,0.12)";
      g.beginPath(); g.moveTo(0, 8); g.lineTo(12, 0); g.lineTo(18, 0); g.lineTo(0, 14); g.fill();
      g.strokeStyle = "rgba(168,216,255,0.22)";
      g.strokeRect(0.5, 0.5, T2B - 1, T2B - 1);
    }),
    [t.cryo]: base("#103652", (g) => {
      g.strokeStyle = "rgba(160,240,255,0.35)";
      g.beginPath(); g.moveTo(4, 6); g.lineTo(16, 16); g.lineTo(26, 10); g.stroke();
    }),
    [t.skybridge]: base("#351e54", (g) => {
      g.fillStyle = "#ff3ea5";
      g.fillRect(0, 1, T2B, 2);
      g.fillRect(0, T2B - 3, T2B, 2);
      g.fillStyle = "rgba(56,246,255,0.25)";
      for (let i = 4; i < T2B; i += 8) g.fillRect(i, 6, 4, T2B - 12);
    }),
    [t.plaza]: base("#171332", (g) => {
      g.strokeStyle = "rgba(255,62,165,0.35)";
      g.strokeRect(0.5, 0.5, T2B - 1, T2B - 1);
      g.strokeStyle = "rgba(56,246,255,0.2)";
      g.beginPath(); g.moveTo(16, 0); g.lineTo(16, T2B); g.moveTo(0, 16); g.lineTo(T2B, 16); g.stroke();
    }),
    [t.bio]: base("#0c2e24", (g) => {
      g.fillStyle = "#7bff5f";
      g.fillRect(6, 7, 3, 3);
      g.fillRect(22, 20, 3, 3);
      g.fillStyle = "#38f6ff";
      g.fillRect(15, 13, 2, 2);
    }),
    [t.catwalk]: base("#2c221c", (g) => {
      g.fillStyle = "#4a382d";
      g.fillRect(0, 6, T2B, 4);
      g.fillRect(0, 18, T2B, 4);
      g.fillStyle = "#ffaa44";
      g.fillRect(4, 28, 4, 2);
    }),
    [t.rust]: base("#2e1d16", (g) => {
      g.fillStyle = "#452a1e";
      g.fillRect(6, 10, 6, 3);
      g.fillRect(18, 22, 5, 3);
    }),
    [t.copper]: base("#422616", (g) => {
      g.strokeStyle = "#ff9a3a";
      g.lineWidth = 1.5;
      g.beginPath(); g.arc(16, 16, 9, 0, 6.28); g.stroke();
    }),
    [t.coral]: base("#3b1236", (g) => {
      g.fillStyle = "#ff3ea5";
      g.fillRect(8, 8, 4, 10);
      g.fillRect(18, 12, 4, 8);
      g.fillStyle = "#38f6ff";
      g.fillRect(12, 16, 6, 3);
    }),
    [t.slag]: base("#1a1420", (g) => {
      g.fillStyle = "#292033";
      g.fillRect(5, 8, 6, 4);
      g.fillRect(19, 19, 5, 4);
    }),
    [t.plasma]: base("#4a0d1c", (g) => {
      g.fillStyle = "#ff3b1d";
      g.fillRect(3, 10, 14, 3);
      g.fillRect(15, 22, 12, 3);
      g.fillStyle = "#ffe066";
      g.fillRect(8, 11, 5, 1);
    }),
    [t.neonsakura]: base("#261030", (g) => {
      g.fillStyle = "#ff3ea5";
      g.fillRect(7, 9, 3, 2);
      g.fillRect(21, 21, 3, 2);
      g.fillStyle = "#ff99d6";
      g.fillRect(14, 16, 2, 2);
    }),
    [t.petal]: base("#4c1646", (g) => {
      g.fillStyle = "#ff77c8";
      g.fillRect(5, 6, 4, 3);
      g.fillRect(18, 14, 4, 3);
      g.fillRect(10, 23, 4, 3);
    }),
    [t.prism]: base("#13304f", (g) => {
      g.strokeStyle = "#38f6ff";
      g.beginPath(); g.moveTo(16, 4); g.lineTo(28, 16); g.lineTo(16, 28); g.lineTo(4, 16); g.closePath(); g.stroke();
    }),
    [t.monolith]: base("#202530", (g) => {
      g.strokeStyle = "#2d3444";
      g.strokeRect(2, 2, T2B - 4, T2B - 4);
    }),
    [t.bamboo]: base("#0d302c", (g) => {
      g.fillStyle = "#38f6ff";
      g.fillRect(8, 2, 2, T2B - 4);
      g.fillRect(22, 2, 2, T2B - 4);
      g.fillStyle = "#7bff5f";
      g.fillRect(6, 12, 6, 2);
      g.fillRect(20, 20, 6, 2);
    }),
    [t.ruin]: base("#1e212b", (g) => {
      g.fillStyle = "#2b303f";
      g.fillRect(2, 4, 12, 10);
      g.fillRect(17, 18, 12, 10);
      g.fillStyle = "rgba(56,246,255,0.2)";
      g.fillRect(14, 14, 4, 4);
    }),
  };
}
