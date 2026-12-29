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
import shibas from "./shibas.js";
import shibasArt from "./shibas-art.js";
import hamsters from "./hamsters.js";
import hamstersArt from "./hamsters-art.js";
import tanukis from "./tanukis.js";
import tanukisArt from "./tanukis-art.js";
import cranes from "./cranes.js";
import cranesArt from "./cranes-art.js";
import moths from "./moths.js";
import mothsArt from "./moths-art.js";
import narwhals from "./narwhals.js";
import narwhalsArt from "./narwhals-art.js";
import pandas from "./pandas.js";
import pandasArt from "./pandas-art.js";
import mantas from "./mantas.js";
import mantasArt from "./mantas-art.js";
import griffins from "./griffins.js";
import griffinsArt from "./griffins-art.js";
import slimes from "./slimes.js";
import slimesArt from "./slimes-art.js";
import kitsunes from "./kitsunes.js";
import kitsunesArt from "./kitsunes-art.js";
import alpacas from "./alpacas.js";
import alpacasArt from "./alpacas-art.js";
import fennecs from "./fennecs.js";
import fennecsArt from "./fennecs-art.js";
import quokkas from "./quokkas.js";
import quokkasArt from "./quokkas-art.js";
import swans from "./swans.js";
import swansArt from "./swans-art.js";
import starfish from "./starfish.js";
import starfishArt from "./starfish-art.js";
import seadragons from "./seadragons.js";
import seadragonsArt from "./seadragons-art.js";
import peacocks from "./peacocks.js";
import peacocksArt from "./peacocks-art.js";
import ghosts from "./ghosts.js";
import ghostsArt from "./ghosts-art.js";
import celestials from "./celestials.js";
import celestialsArt from "./celestials-art.js";
import pangolins from "./pangolins.js";
import pangolinsArt from "./pangolins-art.js";
import meerkats from "./meerkats.js";
import meerkatsArt from "./meerkats-art.js";
import chinchillas from "./chinchillas.js";
import chinchillasArt from "./chinchillas-art.js";
import lynxes from "./lynxes.js";
import lynxesArt from "./lynxes-art.js";
import nudibranchs from "./nudibranchs.js";
import nudibranchsArt from "./nudibranchs-art.js";
import okapis from "./okapis.js";
import okapisArt from "./okapis-art.js";
import sugarGliders from "./sugar_gliders.js";
import sugarGlidersArt from "./sugar_gliders-art.js";
import shoebills from "./shoebills.js";
import shoebillsArt from "./shoebills-art.js";
import caracals from "./caracals.js";
import caracalsArt from "./caracals-art.js";
import binturongs from "./binturongs.js";
import binturongsArt from "./binturongs-art.js";
import wombats from "./wombats.js";
import wombatsArt from "./wombats-art.js";
import tapirs from "./tapirs.js";
import tapirsArt from "./tapirs-art.js";
import kiwis from "./kiwis.js";
import kiwisArt from "./kiwis-art.js";
import pikas from "./pikas.js";
import pikasArt from "./pikas-art.js";
import numbats from "./numbats.js";
import numbatsArt from "./numbats-art.js";
import servals from "./servals.js";
import servalsArt from "./servals-art.js";
import manuls from "./manuls.js";
import manulsArt from "./manuls-art.js";
import shoalRays from "./shoal_rays.js";
import shoalRaysArt from "./shoal_rays-art.js";
import kiang from "./kiang.js";
import kiangArt from "./kiang-art.js";
import qilin from "./qilin.js";
import qilinArt from "./qilin-art.js";
import cloudedLeopards from "./clouded_leopards.js";
import cloudedLeopardsArt from "./clouded_leopards-art.js";
import armadillos from "./armadillos.js";
import armadillosArt from "./armadillos-art.js";
import tarsiers from "./tarsiers.js";
import tarsiersArt from "./tarsiers-art.js";
import kakapos from "./kakapos.js";
import kakaposArt from "./kakapos-art.js";
import sableAntelopes from "./sable_antelopes.js";
import sableAntelopesArt from "./sable_antelopes-art.js";
import seaAngels from "./sea_angels.js";
import seaAngelsArt from "./sea_angels-art.js";
import dugongs from "./dugongs.js";
import dugongsArt from "./dugongs-art.js";
import quolls from "./quolls.js";
import quollsArt from "./quolls-art.js";
import markhors from "./markhors.js";
import markhorsArt from "./markhors-art.js";
import kakarikis from "./kakarikis.js";
import kakarikisArt from "./kakarikis-art.js";
import margays from "./margays.js";
import margaysArt from "./margays-art.js";
import viscachas from "./viscachas.js";
import viscachasArt from "./viscachas-art.js";
import genets from "./genets.js";
import genetsArt from "./genets-art.js";
import potoos from "./potoos.js";
import potoosArt from "./potoos-art.js";
import fennecSprites from "./fennec_sprites.js";
import fennecSpritesArt from "./fennec_sprites-art.js";
import rockHyrax from "./rock_hyrax.js";
import rockHyraxArt from "./rock_hyrax-art.js";
import mandarinDucks from "./mandarin_ducks.js";
import mandarinDucksArt from "./mandarin_ducks-art.js";
import skyWhales from "./sky_whales.js";
import skyWhalesArt from "./sky_whales-art.js";
import treeKangaroos from "./tree_kangaroos.js";
import treeKangaroosArt from "./tree_kangaroos-art.js";
import snowOwls from "./snow_owls.js";
import snowOwlsArt from "./snow_owls-art.js";
import prismKitsunes from "./prism_kitsunes.js";
import prismKitsunesArt from "./prism_kitsunes-art.js";
import dumboOctopuses from "./dumbo_octopuses.js";
import dumboOctopusesArt from "./dumbo_octopuses-art.js";
import leafSheep from "./leaf_sheep.js";
import leafSheepArt from "./leaf_sheep-art.js";
import sandCats from "./sand_cats.js";
import sandCatsArt from "./sand_cats-art.js";
import kinkajous from "./kinkajous.js";
import kinkajousArt from "./kinkajous-art.js";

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
  [shibas, shibasArt, () => import("./shibas-game.js")],
  [hamsters, hamstersArt, () => import("./hamsters-game.js")],
  [tanukis, tanukisArt, () => import("./tanukis-game.js")],
  [cranes, cranesArt, () => import("./cranes-game.js")],
  [moths, mothsArt, () => import("./moths-game.js")],
  [narwhals, narwhalsArt, () => import("./narwhals-game.js")],
  [pandas, pandasArt, () => import("./pandas-game.js")],
  [mantas, mantasArt, () => import("./mantas-game.js")],
  [griffins, griffinsArt, () => import("./griffins-game.js")],
  [slimes, slimesArt, () => import("./slimes-game.js")],
  [kitsunes, kitsunesArt, () => import("./kitsunes-game.js")],
  [alpacas, alpacasArt, () => import("./alpacas-game.js")],
  [fennecs, fennecsArt, () => import("./fennecs-game.js")],
  [quokkas, quokkasArt, () => import("./quokkas-game.js")],
  [swans, swansArt, () => import("./swans-game.js")],
  [starfish, starfishArt, () => import("./starfish-game.js")],
  [seadragons, seadragonsArt, () => import("./seadragons-game.js")],
  [peacocks, peacocksArt, () => import("./peacocks-game.js")],
  [ghosts, ghostsArt, () => import("./ghosts-game.js")],
  [celestials, celestialsArt, () => import("./celestials-game.js")],
  [pangolins, pangolinsArt, () => import("./pangolins-game.js")],
  [meerkats, meerkatsArt, () => import("./meerkats-game.js")],
  [chinchillas, chinchillasArt, () => import("./chinchillas-game.js")],
  [lynxes, lynxesArt, () => import("./lynxes-game.js")],
  [nudibranchs, nudibranchsArt, () => import("./nudibranchs-game.js")],
  [okapis, okapisArt, () => import("./okapis-game.js")],
  [sugarGliders, sugarGlidersArt, () => import("./sugar_gliders-game.js")],
  [shoebills, shoebillsArt, () => import("./shoebills-game.js")],
  [caracals, caracalsArt, () => import("./caracals-game.js")],
  [binturongs, binturongsArt, () => import("./binturongs-game.js")],
  [wombats, wombatsArt, () => import("./wombats-game.js")],
  [tapirs, tapirsArt, () => import("./tapirs-game.js")],
  [kiwis, kiwisArt, () => import("./kiwis-game.js")],
  [pikas, pikasArt, () => import("./pikas-game.js")],
  [numbats, numbatsArt, () => import("./numbats-game.js")],
  [servals, servalsArt, () => import("./servals-game.js")],
  [manuls, manulsArt, () => import("./manuls-game.js")],
  [shoalRays, shoalRaysArt, () => import("./shoal_rays-game.js")],
  [kiang, kiangArt, () => import("./kiang-game.js")],
  [qilin, qilinArt, () => import("./qilin-game.js")],
  [cloudedLeopards, cloudedLeopardsArt, () => import("./clouded_leopards-game.js")],
  [armadillos, armadillosArt, () => import("./armadillos-game.js")],
  [tarsiers, tarsiersArt, () => import("./tarsiers-game.js")],
  [kakapos, kakaposArt, () => import("./kakapos-game.js")],
  [sableAntelopes, sableAntelopesArt, () => import("./sable_antelopes-game.js")],
  [seaAngels, seaAngelsArt, () => import("./sea_angels-game.js")],
  [dugongs, dugongsArt, () => import("./dugongs-game.js")],
  [quolls, quollsArt, () => import("./quolls-game.js")],
  [markhors, markhorsArt, () => import("./markhors-game.js")],
  [kakarikis, kakarikisArt, () => import("./kakarikis-game.js")],
  [margays, margaysArt, () => import("./margays-game.js")],
  [viscachas, viscachasArt, () => import("./viscachas-game.js")],
  [genets, genetsArt, () => import("./genets-game.js")],
  [potoos, potoosArt, () => import("./potoos-game.js")],
  [fennecSprites, fennecSpritesArt, () => import("./fennec_sprites-game.js")],
  [rockHyrax, rockHyraxArt, () => import("./rock_hyrax-game.js")],
  [mandarinDucks, mandarinDucksArt, () => import("./mandarin_ducks-game.js")],
  [skyWhales, skyWhalesArt, () => import("./sky_whales-game.js")],
  [treeKangaroos, treeKangaroosArt, () => import("./tree_kangaroos-game.js")],
  [snowOwls, snowOwlsArt, () => import("./snow_owls-game.js")],
  [prismKitsunes, prismKitsunesArt, () => import("./prism_kitsunes-game.js")],
  [dumboOctopuses, dumboOctopusesArt, () => import("./dumbo_octopuses-game.js")],
  [leafSheep, leafSheepArt, () => import("./leaf_sheep-game.js")],
  [sandCats, sandCatsArt, () => import("./sand_cats-game.js")],
  [kinkajous, kinkajousArt, () => import("./kinkajous-game.js")],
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
