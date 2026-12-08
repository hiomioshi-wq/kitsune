// Wild Pet Spawner & Catcher for World 1 & World 2:
// Spawns roaming Pet Row, Bird House, Reptile House, and Winterfest pets across the overworld map
// so players can encounter and catch all species directly in the wild!
import { SPECIES, RARITY } from "../xmas/data.js";
import { petUrl } from "../xmas/art.js";
import { EGG_ULTRA_CHASE_ID, xs, loadXmas, save as saveXmas } from "../xmas/core.js";
import { PET_ROW_CHASE_IDS } from "../xmas/petrow-species.js";
import { PET_TRAITS, petVariantName, rollPetVariant } from "../xmas/variants.js";
import { today } from "../util.js";

const chaseIds = new Set(PET_ROW_CHASE_IDS);
const chasePool = SPECIES.filter(([id]) => chaseIds.has(id));
const pools = Object.fromEntries(Object.keys(RARITY).map((rar) => [
  rar, SPECIES.filter(([id, , tier]) => tier === rar && id !== EGG_ULTRA_CHASE_ID && !chaseIds.has(id)),
]));
const wildName = ({ sp, variant }) => `${chaseIds.has(sp[0]) ? "Chase " : ""}${variant ? `${petVariantName(variant)} ` : ""}${sp[1]}`;

const RAR_PAY = { c: [15, 10], r: [25, 16], e: [45, 25], l: [80, 45] };

export function createWildPets({ map, W, H, T, blocked, count = 90, s, save, hud, ping, toast, burst, addXp }) {
  const imgCache = new Map();
  const list = [];
  const open = map.open || (() => {
    const arr = [];
    for (let i = 0; i < W * H; i++) if (!map.solid[i] && map.reach?.[i] !== 0) arr.push(i);
    return arr;
  })();

  const sprite = (id, variant) => {
    const key = `${id}:${variant}`;
    if (!imgCache.has(key)) {
      const im = new Image();
      im.src = petUrl(id, 1, "happy", "", variant);
      imgCache.set(key, im);
    }
    return imgCache.get(key);
  };

  function pickSpecies(seed) {
    // Weighted toward Commons/Rares, with Epics & Legendaries appearing too!
    const u = ((seed * 2654435761) >>> 0) % 1000;
    const want = u < 520 ? "c" : u < 820 ? "r" : u < 955 ? "e" : "l";
    const pool = Math.random() < .005 ? chasePool : pools[want];
    return pool[Math.floor(Math.random() * pool.length)];
  }

  function spawnOne(i, seed) {
    if (!open.length) return null;
    const h = (Math.imul((seed + i * 7919) ^ ((seed + i) >>> 13), 1274126177) + 31) >>> 0;
    const idx = open[h % open.length];
    const sp = pickSpecies(h);
    return {
      id: i,
      sp,
      variant: rollPetVariant(sp[0], Math.random, s?.charmedBy || ""),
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
    name: wildName,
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
        const im = sprite(p.sp[0], p.variant);
        const isChase = chaseIds.has(p.sp[0]);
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
          if (isChase) {
            g.fillStyle = "#ff91d0";
            g.font = "800 11px system-ui";
            g.textAlign = "center";
            g.fillText("◆", p.x, p.y - (p.variant ? 32 : 24) + bob);
          }
          if (p.variant) {
            const traits = PET_TRAITS.filter(({ bit }) => p.variant & bit);
            traits.forEach(({ color }, i) => {
              g.fillStyle = color;
              g.beginPath(); g.arc(p.x + (i - (traits.length - 1) / 2) * 6, p.y - 25 + bob, 2.5, 0, 7); g.fill();
            });
          } else if (!isChase && (p.sp[2] === "e" || p.sp[2] === "l")) {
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
    async catchPet(encounter) {
      if (!encounter || encounter.respawnAt) return;
      encounter.respawnAt = performance.now() + 20000;
      const { sp, variant, x: catchX, y: catchY } = encounter;
      const name = wildName({ sp, variant });
      await loadXmas().catch(() => {});
      const x = xs();
      const rarityName = chaseIds.has(sp[0]) ? "Chase" : (RARITY[sp[2]] || RARITY.c)[0];
      const [monPay, bellPay] = RAR_PAY[sp[2]] || RAR_PAY.c;
      let msg = "";
      if (x) {
        x.pets ||= {};
        const id = sp[0];
        const owned = x.pets[id];
        const newCoat = variant && !owned?.variants?.[variant];
        const pet = owned || (x.pets[id] = { sp: id, id, name: sp[1], xp: 0, joy: 100, hunger: 100, at: Date.now(), born: today() });
        if (variant) {
          pet.variants ||= {};
          pet.variants[variant] = (pet.variants[variant] || 0) + 1;
          if (!owned) pet.variant = variant;
        }
        if (owned && !newCoat) {
          pet.xp = (pet.xp || 0) + 60;
          pet.joy = 100;
          s.mon += 12;
          x.bells = (x.bells || 0) + 8;
          msg = `Caught Wild ${name}! +60 XP, +12 mon & +8 Snowbells.`;
        } else {
          s.mon += monPay;
          x.bells = (x.bells || 0) + bellPay;
          const reward = newCoat ? "Coat discovered" : "Added to Pets";
          msg = `Caught Wild ${name} (${rarityName})! ${reward}. +${monPay} mon & +${bellPay} Snowbells.`;
        }
        saveXmas();
      } else {
        s.mon += monPay;
        msg = `Caught Wild ${name}! (+${monPay} mon)`;
      }
      addXp?.(sp[2] === "l" ? 40 : sp[2] === "e" ? 25 : 15);
      save?.();
      hud?.();
      ping?.("done");
      burst?.(catchX, catchY, 22);
      toast?.(msg);
    },
  };
}
