// Wild Pet Spawner & Catcher for World 1 & World 2:
// Spawns roaming Pet Row, Bird House, Reptile House, and Winterfest pets across the overworld map
// so players can encounter and catch all species directly in the wild!
import { SPECIES, RARITY } from "../xmas/data.js";
import { petUrl } from "../xmas/art.js";
import { xs, loadXmas, save as saveXmas } from "../xmas/core.js";
import { today } from "../util.js";

const RAR_PAY = { c: [15, 10], r: [25, 16], e: [45, 25], l: [80, 45] };

export function createWildPets({ map, W, H, T, blocked, count = 90, s, save, hud, ping, toast, burst, addXp }) {
  const imgCache = new Map();
  const list = [];
  const open = map.open || (() => {
    const arr = [];
    for (let i = 0; i < W * H; i++) if (!map.solid[i] && map.reach?.[i] !== 0) arr.push(i);
    return arr;
  })();

  const sprite = (id) => {
    if (!imgCache.has(id)) {
      const im = new Image();
      im.src = petUrl(id, 1, "happy");
      imgCache.set(id, im);
    }
    return imgCache.get(id);
  };

  function pickSpecies(seed) {
    // Weighted toward Commons/Rares, with Epics & Legendaries appearing too!
    const u = ((seed * 2654435761) >>> 0) % 1000;
    const want = u < 520 ? "c" : u < 820 ? "r" : u < 955 ? "e" : "l";
    const pool = SPECIES.filter((sp) => sp[2] === want);
    return (pool.length ? pool : SPECIES)[seed % (pool.length || SPECIES.length)];
  }

  function spawnOne(i, seed) {
    if (!open.length) return null;
    const h = (Math.imul((seed + i * 7919) ^ ((seed + i) >>> 13), 1274126177) + 31) >>> 0;
    const idx = open[h % open.length];
    const sp = pickSpecies(h);
    return {
      id: i,
      sp,
      x: ((idx % W) + 0.5) * T,
      y: (Math.floor(idx / W) + 0.5) * T,
      vx: 0,
      vy: 0,
      t: Math.random() * 3,
      respawnAt: 0,
    };
  }

  for (let i = 0; i < count; i++) {
    const p = spawnOne(i, 4242 + i * 17);
    if (p) list.push(p);
  }

  loadXmas().catch(() => {});

  return {
    list,
    update(dt, now = performance.now()) {
      for (const p of list) {
        if (p.respawnAt) {
          if (now >= p.respawnAt) {
            const np = spawnOne(p.id, Math.floor(now) + p.id * 97);
            if (np) Object.assign(p, np);
          }
          continue;
        }
        p.t -= dt;
        if (p.t <= 0) {
          p.t = 1.4 + Math.random() * 2.4;
          const a = Math.random() * 6.283;
          const spd = Math.random() < 0.3 ? 0 : 18 + Math.random() * 24;
          p.vx = Math.cos(a) * spd;
          p.vy = Math.sin(a) * spd;
        }
        const nx = p.x + p.vx * dt, ny = p.y + p.vy * dt;
        if (!blocked(nx, p.y)) p.x = nx; else p.vx *= -1;
        if (!blocked(p.x, ny)) p.y = ny; else p.vy *= -1;
      }
    },
    draw(g, things, px, py, vw, vh, now) {
      for (const p of list) {
        if (p.respawnAt || Math.abs(p.x - px) > vw || Math.abs(p.y - py) > vh) continue;
        const im = sprite(p.sp[0]);
        const rar = RARITY[p.sp[2]] || RARITY.c;
        things.push([p.y + 10, () => {
          const bob = Math.sin(now / 240 + p.id) * 2;
          g.fillStyle = p.sp[2] === "c" ? "rgba(0,0,0,0.22)" : `${rar[1]}55`;
          g.beginPath(); g.ellipse(p.x, p.y + 10, 11, 4.5, 0, 0, 7); g.fill();
          if (im.complete && im.naturalWidth) {
            g.drawImage(im, p.x - 16, p.y - 22 + bob, 32, 32);
          } else {
            g.fillStyle = p.sp[3] || "#ffd27a";
            g.beginPath(); g.arc(p.x, p.y - 4 + bob, 7, 0, 7); g.fill();
          }
          if (p.sp[2] === "e" || p.sp[2] === "l") {
            g.fillStyle = rar[1];
            g.font = "800 9px system-ui";
            g.textAlign = "center";
            g.fillText("★", p.x, p.y - 24 + bob);
          }
        }]);
      }
    },
    near(x, y) {
      let best = null, bd = 46;
      for (const p of list) {
        if (p.respawnAt) continue;
        const d = Math.hypot(p.x - x, p.y - y);
        if (d < bd) { bd = d; best = p; }
      }
      return best;
    },
    async catchPet(p) {
      if (!p || p.respawnAt) return;
      p.respawnAt = performance.now() + 20000;
      await loadXmas().catch(() => {});
      const x = xs();
      const sp = p.sp;
      const rar = RARITY[sp[2]] || RARITY.c;
      const [monPay, bellPay] = RAR_PAY[sp[2]] || RAR_PAY.c;
      let msg = "";
      if (x) {
        x.pets ||= {};
        const dupe = !!x.pets[sp[0]];
        if (dupe) {
          x.pets[sp[0]].xp = (x.pets[sp[0]].xp || 0) + 60;
          x.pets[sp[0]].joy = 100;
          s.mon += 12;
          x.bells = (x.bells || 0) + 8;
          msg = `Caught Wild ${sp[1]}! (Already yours → +60 XP, 100% Joy, +12 mon & +8 Snowbells!)`;
        } else {
          x.pets[sp[0]] = { sp: sp[0], id: sp[0], name: sp[1], xp: 0, joy: 100, hunger: 100, at: Date.now(), born: today() };
          s.mon += monPay;
          x.bells = (x.bells || 0) + bellPay;
          msg = `🎉 Caught Wild ${sp[1]} (${rar[0]})! Added to Pets & Pet Row (+${monPay} mon, +${bellPay} Snowbells)!`;
        }
        saveXmas();
      } else {
        s.mon += monPay;
        msg = `Caught Wild ${sp[1]}! (+${monPay} mon)`;
      }
      addXp?.(sp[2] === "l" ? 40 : sp[2] === "e" ? 25 : 15);
      save?.();
      hud?.();
      ping?.("done");
      burst?.(p.x, p.y, 22);
      toast?.(msg);
    },
  };
}
