import { esc, today } from "../util.js";
import { TREATS } from "../xmas/data.js";

const CROPS = [
  { id: "oats", name: "Honey Oats", icon: "🌾", cost: 8, seconds: 45, rank: 0, trait: 1, traitName: "Golden" },
  { id: "mint", name: "Lantern Mint", icon: "🌿", cost: 16, seconds: 120, rank: 1, trait: 8, traitName: "Emerald" },
  { id: "berry", name: "Prism Berries", icon: "🫐", cost: 27, seconds: 240, rank: 3, trait: 2, traitName: "Rainbow" },
];
const cropById = Object.fromEntries(CROPS.map((crop) => [crop.id, crop]));
const RECIPES = [
  { treat: "cookie", ingredients: { oats: 2 }, yield: 3 },
  { treat: "cocoa", ingredients: { oats: 1, mint: 2 }, yield: 3 },
  { treat: "cane", ingredients: { mint: 2, berry: 1 }, yield: 3 },
  { treat: "feast", ingredients: { oats: 2, mint: 2, berry: 2 }, yield: 2 },
];
const ORDERS = [
  { name: "Promenade bakery", ingredients: { oats: 3 }, mon: 30, bells: 10, rank: 0 },
  { name: "Lodge tea cart", ingredients: { oats: 2, mint: 3 }, mon: 65, bells: 22, rank: 1 },
  { name: "Academy reception", ingredients: { mint: 3, berry: 4 }, mon: 130, bells: 44, rank: 3 },
];

const emptyGarden = () => ({ plots: {}, stock: {}, delivered: 0, harvested: 0, day: "", orders: {} });
const plotCount = (garden) => garden.delivered >= 3 ? 6 : garden.delivered >= 1 ? 4 : 3;
const cargo = (ingredients) => Object.entries(ingredients).map(([id, n]) => `${n} ${cropById[id].name}`).join(" · ");
const hasStock = (garden, ingredients) => Object.entries(ingredients).every(([id, n]) => garden.stock[id] >= n);
const useStock = (garden, ingredients) => Object.entries(ingredients).forEach(([id, n]) => { garden.stock[id] -= n; });

export function greenhouseBeds(garden, now = Date.now()) {
  return Array.from({ length: garden ? plotCount(garden) : 3 }, (_, i) => {
    const plot = garden?.plots[i];
    const crop = cropById[plot?.crop];
    return { icon: crop?.icon || "", ready: !!crop && plot.readyAt <= now };
  });
}

export function createGreenhouse({ show, card, button, s, commit, reward }) {
  function open(station, d, selection = 0) {
    const garden = (d.pr.district.greenhouse ||= emptyGarden());
    const { x } = d;
    const reopen = () => open(station, d, selection);
    const stock = CROPS.map(({ id, icon, name }) => `${icon} ${name} ×${garden.stock[id] || 0}`).join(" · ");

    if (station.id === "beds") {
      const pet = x.pets[x.active];
      const crop = CROPS[selection];
      const locked = garden.delivered < crop.rank;
      const now = Date.now();
      const affinity = !!(pet?.variant & crop.trait);
      show(station, `${plotCount(garden)} plots · ${stock}`, `
        <div class="chips">${CROPS.map((seed, i) => button("seed", `${seed.icon} ${seed.name}`, i, i === selection)).join("")}</div>
        <p>${crop.name} seeds cost ${crop.cost} mon and grow in ${crop.seconds} seconds.
          ${locked ? `Unlock after ${crop.rank} deliveries.` : `A ${crop.traitName} companion adds one crop at planting.`}</p>
        <p>${pet ? `Planting with <strong>${esc(pet.name)}</strong>${affinity ? " applies the companion bonus." : "."}` : "Choose a companion in My Flock to use its coat affinity."}</p>
        ${Array.from({ length: plotCount(garden) }, (_, i) => {
          const plot = garden.plots[i];
          const title = `<strong>Plot ${i + 1}</strong>`;
          if (!plot) return card(`${title} · Empty ${button("plant", "Plant seed", i, locked || s.mon < crop.cost)}`);
          const planted = cropById[plot.crop];
          const seconds = Math.max(0, Math.ceil((plot.readyAt - now) / 1000));
          return card(`${title} · ${planted.icon} ${planted.name} ×${plot.amount}
            ${seconds ? `<small>${seconds}s remaining</small>
              ${plot.tended ? "<small>Already tended</small>" : `${button("water", "Water · grow faster", i)} ${button("prune", "Prune · +1 crop", i)}`}`
              : button("harvest", "Harvest", i)}`);
        }).join("")}
        ${button("refresh", "Refresh beds")}`, {
        seed: (value) => open(station, d, +value),
        refresh: reopen,
        plant: (i) => {
          if (+i < 0 || +i >= plotCount(garden) || garden.plots[i] || locked || s.mon < crop.cost) return;
          s.mon -= crop.cost;
          garden.plots[i] = { crop: crop.id, amount: affinity ? 4 : 3, readyAt: Date.now() + crop.seconds * 1000, tended: false };
          commit();
          reopen();
        },
        water: (i) => tend(i, true),
        prune: (i) => tend(i, false),
        harvest: (i) => {
          const plot = garden.plots[i];
          if (!plot || plot.readyAt > Date.now()) return;
          garden.stock[plot.crop] = (garden.stock[plot.crop] || 0) + plot.amount;
          garden.harvested += plot.amount;
          delete garden.plots[i];
          commit();
          reopen();
        },
      });
      function tend(i, speed) {
        const plot = garden.plots[i], timestamp = Date.now();
        if (!plot || plot.tended || plot.readyAt <= timestamp) return;
        plot.tended = true;
        if (speed) plot.readyAt = timestamp + Math.ceil((plot.readyAt - timestamp) / 2);
        else plot.amount++;
        commit();
        reopen();
      }
      return;
    }

    if (station.id === "kitchen") {
      show(station, stock, `<p>Cook with your harvest. Treats go to the shared Pets inventory.</p>
        ${RECIPES.map(({ treat, ingredients, yield: amount }, i) =>
          card(`<strong>${TREATS[treat][0]} ×${amount}</strong> · ${cargo(ingredients)} ${button("cook", "Cook", i, !hasStock(garden, ingredients))}`)).join("")}`, {
        cook: (i) => {
          const recipe = RECIPES[i];
          if (!recipe || !hasStock(garden, recipe.ingredients)) return;
          useStock(garden, recipe.ingredients);
          x.treats ||= {};
          x.treats[recipe.treat] = (x.treats[recipe.treat] || 0) + recipe.yield;
          commit();
          reopen();
        },
      });
      return;
    }

    if (station.id === "orders") {
      function daily() {
        const date = today();
        if (garden.day !== date) { garden.day = date; garden.orders = {}; }
      }
      daily();
      show(station, `${garden.delivered} lifetime deliveries · ${stock}`, ORDERS.map((order, i) =>
        card(`<strong>${order.name}</strong> · ${cargo(order.ingredients)}<br>
          <small>+${order.mon} mon · +${order.bells} Snowbells${garden.delivered < order.rank ? ` · Unlock after ${order.rank} deliveries` : ""}</small>
          ${button("deliver", garden.orders[i] ? "Delivered today" : "Deliver", i, garden.orders[i] || garden.delivered < order.rank || !hasStock(garden, order.ingredients))}`)).join(""), {
        deliver: (i) => {
          daily();
          const order = ORDERS[i];
          if (!order || garden.orders[i] || garden.delivered < order.rank || !hasStock(garden, order.ingredients)) return;
          useStock(garden, order.ingredients);
          garden.orders[i] = true;
          garden.delivered++;
          reward(x, order);
          reopen();
        },
      });
      return;
    }

    show(station, `${garden.harvested} crops harvested · ${garden.delivered} orders filled`, `
      ${card(`<strong>${plotCount(garden)} plots available</strong><p>Unlock a fourth plot and Lantern Mint after 1 delivery. Unlock two more plots and Prism Berries after 3 deliveries.</p>`)}
      ${CROPS.map((crop) => card(`<strong>${crop.icon} ${crop.name}</strong><p>${crop.traitName} companions add 1 crop when planting.</p>`)).join("")}`);
  }

  return { open };
}
