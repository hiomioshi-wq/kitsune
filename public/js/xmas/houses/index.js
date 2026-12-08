// Registry of the pet houses built from packs. Add a house by importing its data and art here.
// Packs are pure data and art only imports artkit.js, so data.js can depend on this file without cycles.
import { expandPetRowPack } from "../petrow-species.js";
import { buildHouse } from "./shared.js";
import cats from "./cats.js";
import catsArt from "./cats-art.js";
import burrow from "./burrow.js";
import burrowArt from "./burrow-art.js";
import barn from "./barn.js";
import barnArt from "./barn-art.js";
import pups from "./pups.js";
import pupsArt from "./pups-art.js";
import reef from "./reef.js";
import reefArt from "./reef-art.js";
import grotto from "./grotto.js";
import grottoArt from "./grotto-art.js";
import glow from "./glow.js";
import glowArt from "./glow-art.js";
import amber from "./amber.js";
import amberArt from "./amber-art.js";
import foxes from "./foxes.js";
import foxesArt from "./foxes-art.js";
import turtles from "./turtles.js";
import turtlesArt from "./turtles-art.js";
import cephalopods from "./cephalopods.js";
import cephalopodsArt from "./cephalopods-art.js";
import pouch from "./pouch.js";
import pouchArt from "./pouch-art.js";
import crabs from "./crabs.js";
import crabsArt from "./crabs-art.js";
import mythic from "./mythic.js";
import mythicArt from "./mythic-art.js";
import primates from "./primates.js";
import primatesArt from "./primates-art.js";
import penguins from "./penguins.js";
import penguinsArt from "./penguins-art.js";
import bats from "./bats.js";
import batsArt from "./bats-art.js";
import unicorns from "./unicorns.js";
import unicornsArt from "./unicorns-art.js";
import deer from "./deer.js";
import deerArt from "./deer-art.js";
import bears from "./bears.js";
import bearsArt from "./bears-art.js";
import sloths from "./sloths.js";
import slothsArt from "./sloths-art.js";
import raptors from "./raptors.js";
import raptorsArt from "./raptors-art.js";
import peafowl from "./peafowl.js";
import peafowlArt from "./peafowl-art.js";
import sharks from "./sharks.js";
import sharksArt from "./sharks-art.js";
import otters from "./otters.js";
import ottersArt from "./otters-art.js";
import camelids from "./camelids.js";
import camelidsArt from "./camelids-art.js";
import sealions from "./sealions.js";
import sealionsArt from "./sealions-art.js";
import redpandas from "./redpandas.js";
import redpandasArt from "./redpandas-art.js";
import seahorses from "./seahorses.js";
import seahorsesArt from "./seahorses-art.js";
import songbirds from "./songbirds.js";
import songbirdsArt from "./songbirds-art.js";
import cetaceans from "./cetaceans.js";
import cetaceansArt from "./cetaceans-art.js";
import savanna from "./savanna.js";
import savannaArt from "./savanna-art.js";
import owls from "./owls.js";
import owlsArt from "./owls-art.js";
import axolotls from "./axolotls.js";
import axolotlsArt from "./axolotls-art.js";
import jellyfish from "./jellyfish.js";
import jellyfishArt from "./jellyfish-art.js";
import platypus from "./platypus.js";
import platypusArt from "./platypus-art.js";
import beetles from "./beetles.js";
import beetlesArt from "./beetles-art.js";
import corals from "./corals.js";
import coralsArt from "./corals-art.js";
import lemurs from "./lemurs.js";
import lemursArt from "./lemurs-art.js";
import dragons from "./dragons.js";
import dragonsArt from "./dragons-art.js";
import flamingos from "./flamingos.js";
import flamingosArt from "./flamingos-art.js";
import chameleons from "./chameleons.js";
import chameleonsArt from "./chameleons-art.js";
import puffins from "./puffins.js";
import puffinsArt from "./puffins-art.js";
import bunnies from "./bunnies.js";
import bunniesArt from "./bunnies-art.js";
import frogs from "./frogs.js";
import frogsArt from "./frogs-art.js";
import hedgehogs from "./hedgehogs.js";
import hedgehogsArt from "./hedgehogs-art.js";
import octopuses from "./octopuses.js";
import octopusesArt from "./octopuses-art.js";
import toucans from "./toucans.js";
import toucansArt from "./toucans-art.js";
import butterflies from "./butterflies.js";
import butterfliesArt from "./butterflies-art.js";
import raccoons from "./raccoons.js";
import raccoonsArt from "./raccoons-art.js";
import waterfowl from "./waterfowl.js";
import waterfowlArt from "./waterfowl-art.js";
import snails from "./snails.js";
import snailsArt from "./snails-art.js";
import bees from "./bees.js";
import beesArt from "./bees-art.js";
import mustelids from "./mustelids.js";
import mustelidsArt from "./mustelids-art.js";
import kingfishers from "./kingfishers.js";
import kingfishersArt from "./kingfishers-art.js";
import sprites from "./sprites.js";
import spritesArt from "./sprites-art.js";
import squirrels from "./squirrels.js";
import squirrelsArt from "./squirrels-art.js";
import koi from "./koi.js";
import koiArt from "./koi-art.js";
import hummingbirds from "./hummingbirds.js";
import hummingbirdsArt from "./hummingbirds-art.js";
import dinos from "./dinos.js";
import dinosArt from "./dinos-art.js";
import capybaras from "./capybaras.js";
import capybarasArt from "./capybaras-art.js";
import seals from "./seals.js";
import sealsArt from "./seals-art.js";
import fireflies from "./fireflies.js";
import firefliesArt from "./fireflies-art.js";
import phoenixes from "./phoenixes.js";
import phoenixesArt from "./phoenixes-art.js";

// [pack, art, lazy game loader], in Pet Row street order.
const PACKS = [
  [cats, catsArt, () => import("./cats-game.js")],
  [pups, pupsArt, () => import("./pups-game.js")],
  [burrow, burrowArt, () => import("./burrow-game.js")],
  [barn, barnArt, () => import("./barn-game.js")],
  [reef, reefArt, () => import("./reef-game.js")],
  [grotto, grottoArt, () => import("./grotto-game.js")],
  [glow, glowArt, () => import("./glow-game.js")],
  [amber, amberArt, () => import("./amber-game.js")],
  [foxes, foxesArt, () => import("./foxes-game.js")],
  [turtles, turtlesArt, () => import("./turtles-game.js")],
  [cephalopods, cephalopodsArt, () => import("./cephalopods-game.js")],
  [pouch, pouchArt, () => import("./pouch-game.js")],
  [crabs, crabsArt, () => import("./crabs-game.js")],
  [mythic, mythicArt, () => import("./mythic-game.js")],
  [primates, primatesArt, () => import("./primates-game.js")],
  [penguins, penguinsArt, () => import("./penguins-game.js")],
  [bats, batsArt, () => import("./bats-game.js")],
  [unicorns, unicornsArt, () => import("./unicorns-game.js")],
  [deer, deerArt, () => import("./deer-game.js")],
  [bears, bearsArt, () => import("./bears-game.js")],
  [sloths, slothsArt, () => import("./sloths-game.js")],
  [raptors, raptorsArt, () => import("./raptors-game.js")],
  [peafowl, peafowlArt, () => import("./peafowl-game.js")],
  [sharks, sharksArt, () => import("./sharks-game.js")],
  [otters, ottersArt, () => import("./otters-game.js")],
  [camelids, camelidsArt, () => import("./camelids-game.js")],
  [sealions, sealionsArt, () => import("./sealions-game.js")],
  [redpandas, redpandasArt, () => import("./redpandas-game.js")],
  [seahorses, seahorsesArt, () => import("./seahorses-game.js")],
  [songbirds, songbirdsArt, () => import("./songbirds-game.js")],
  [cetaceans, cetaceansArt, () => import("./cetaceans-game.js")],
  [savanna, savannaArt, () => import("./savanna-game.js")],
  [owls, owlsArt, () => import("./owls-game.js")],
  [axolotls, axolotlsArt, () => import("./axolotls-game.js")],
  [jellyfish, jellyfishArt, () => import("./jellyfish-game.js")],
  [platypus, platypusArt, () => import("./platypus-game.js")],
  [beetles, beetlesArt, () => import("./beetles-game.js")],
  [corals, coralsArt, () => import("./corals-game.js")],
  [lemurs, lemursArt, () => import("./lemurs-game.js")],
  [dragons, dragonsArt, () => import("./dragons-game.js")],
  [flamingos, flamingosArt, () => import("./flamingos-game.js")],
  [chameleons, chameleonsArt, () => import("./chameleons-game.js")],
  [puffins, puffinsArt, () => import("./puffins-game.js")],
  [bunnies, bunniesArt, () => import("./bunnies-game.js")],
  [frogs, frogsArt, () => import("./frogs-game.js")],
  [hedgehogs, hedgehogsArt, () => import("./hedgehogs-game.js")],
  [octopuses, octopusesArt, () => import("./octopuses-game.js")],
  [toucans, toucansArt, () => import("./toucans-game.js")],
  [butterflies, butterfliesArt, () => import("./butterflies-game.js")],
  [raccoons, raccoonsArt, () => import("./raccoons-game.js")],
  [waterfowl, waterfowlArt, () => import("./waterfowl-game.js")],
  [snails, snailsArt, () => import("./snails-game.js")],
  [bees, beesArt, () => import("./bees-game.js")],
  [mustelids, mustelidsArt, () => import("./mustelids-game.js")],
  [kingfishers, kingfishersArt, () => import("./kingfishers-game.js")],
  [sprites, spritesArt, () => import("./sprites-game.js")],
  [squirrels, squirrelsArt, () => import("./squirrels-game.js")],
  [koi, koiArt, () => import("./koi-game.js")],
  [hummingbirds, hummingbirdsArt, () => import("./hummingbirds-game.js")],
  [dinos, dinosArt, () => import("./dinos-game.js")],
  [capybaras, capybarasArt, () => import("./capybaras-game.js")],
  [seals, sealsArt, () => import("./seals-game.js")],
  [fireflies, firefliesArt, () => import("./fireflies-game.js")],
  [phoenixes, phoenixesArt, () => import("./phoenixes-game.js")],
];

export const HOUSES = PACKS.map(([pack, art, loadGame]) => buildHouse({ ...expandPetRowPack(pack), loadGame }, art));
export const HOUSE_BY_SLUG = Object.fromEntries(HOUSES.map((h) => [h.slug, h]));
export const HOUSE_SPECIES = HOUSES.flatMap((h) => h.species);
export const HOUSE_BEHAVIOURS = Object.assign({}, ...HOUSES.map((h) => h.behaviours));
export const HOUSE_CHASE = HOUSES.flatMap((h) => h.chaseIds);

/** Draw a pet whose SPECIES row has family "house:<slug>". */
export function housePetSvg(family, id, name, tier, c, b, a, stage, mood, size, act) {
  const house = HOUSE_BY_SLUG[family.slice(6)];
  return house ? house.art({ id: house.artModels?.[id] || id, name, tier, c, b, a, stage, mood, size, act }) : "";
}
