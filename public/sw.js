// Kitsune offline support. The app shell is cached on install; pages and
// API answers you've already opened keep working without a connection.
const VERSION = "kitsune-v522";
const SHELL = [
  "/js/xmas/houses/owls.js", "/js/xmas/houses/owls-art.js", "/js/xmas/houses/owls-game.js",
  "/js/xmas/houses/axolotls.js", "/js/xmas/houses/axolotls-art.js", "/js/xmas/houses/axolotls-game.js",
  "/js/world/blackwood-stars.js", "/js/world/blackwood-grafting.js",
  "/js/world/blackwood-clubs.js", "/js/world/blackwood-radio.js", "/js/world/blackwood-archive.js",
  "/js/world/blackwood-weather.js", "/js/world/blackwood-election.js", "/js/world/blackwood-wellness.js",
  "/js/world/blackwood-canteen.js", "/js/world/blackwood-checkout.js", "/js/world/blackwood-theater.js",
  "/js/world/realm-bureau.js", "/js/world/realm-cinderbell.js", "/js/world/realm-dreadco.js", "/js/world/realm-switchboard.js", "/js/world/world2b.js", "/js/world/world2bdata.js", "/js/world/world2bmap.js", "/js/world/world2bsystems.js",
  "/","/index.html","/css/app.css","/css/premium.css","/css/interface.css","/icon.svg","/manifest.webmanifest","/js/main.js","/js/wallpapers.js","/js/views/bingo.js","/js/views/thanksgiving.js","/js/views/cybermonday.js","/js/world/world2data.js","/js/world/world2map.js","/js/world/world2systems.js","/js/world/world2events.js","/js/world/world2plus.js","/js/world/world2.js","/js/xmas/mythic.js","/js/views/constellations.js","/js/views/sanctuary.js","/js/world/nexuscore.js","/js/world/nexus.js","/js/world/cardcore.js","/js/world/duel.js","/js/world/races.js","/js/world/siegecore.js","/js/world/sieges.js","/js/world/seacore.js","/js/world/sea-extra.js","/js/world/sailing.js","/js/world/baycore.js","/js/world/bay.js","/js/world/bayhotel.js","/js/world/baycare.js","/js/world/bayfun.js","/js/world/baywild.js","/js/world/baydaycare.js","/js/world/bayfish.js","/js/world/bayparade.js","/js/world/baygrove.js","/js/world/bayraffle.js","/js/world/baywish.js","/js/world/baycavern.js","/js/world/bayorchard.js","/js/world/baycoast.js","/js/world/bayyard.js","/js/world/carnival.js","/js/world/arena.js","/js/world/calypso.js","/js/world/codex.js","/js/world/roulette.js","/js/world/tavern.js","/js/world/achievements.js","/js/world/keno.js","/js/world/auction.js","/js/world/jukebox.js","/js/world/exchange.js","/js/world/quiz.js","/js/world/tarot.js","/js/world/explore.js","/js/world/inventory.js","/js/world/museum.js","/js/world/petarena.js","/js/world/stargaze.js","/js/world/postoffice.js","/js/world/tidepool.js","/js/world/photoclub.js","/js/world/smithy.js","/js/world/bakery.js","/js/world/weatherbell.js","/js/world/raffle.js","/js/world/lounge.js","/js/world/wishing.js","/js/world/memory.js","/js/world/express.js","/js/world/arcade.js","/js/world/teahouse.js","/js/world/bulletin.js","/js/world/botanical.js","/js/world/fireworks.js","/js/world/luckyspin.js","/js/world/clocktower.js","/js/world/beacon.js","/js/world/origami.js","/js/world/observatory.js","/js/world/bellfoundry.js","/js/world/cartography.js","/js/world/aquarium.js","/js/world/lanternpress.js","/js/world/windvane.js","/js/world/apiary.js","/js/world/aviary.js","/js/world/loom.js","/js/world/perfumery.js","/js/world/hedgemaze.js","/js/world/bindery.js","/js/world/puzzlekit.js","/js/world/locksmith.js","/js/world/mosaic.js","/js/world/canallock.js","/js/world/stainedglass.js","/js/world/wanderers.js","/js/world/interiors.js","/js/world/townhaven.js","/js/world/deep.js","/js/world/deepcore.js","/js/world/guild.js","/js/world/mindai.js","/js/world/mining.js","/js/world/powers.js","/js/world/realm-citadel.js","/js/world/realm-clockworks.js","/js/world/realm-deepbw.js","/js/world/realm-deepbw-extra.js","/js/world/realm-bw-extra.js","/js/world/realm-express.js","/js/world/realm-oz.js","/js/world/realm-undermarket.js","/js/world/sky.js","/js/world/skycore.js","/js/world/skyplus.js","/js/world/ozcity.js","/js/world/desert.js","/js/world/darwin.js","/js/webcompat2.js","/js/webadapters6.js","/js/webplus26.js","/js/webplus27.js","/js/views/plus.js","/js/plus/core.js","/js/plus/shell.js","/js/plus/audio.js","/js/plus/tools.js","/js/plus/social.js","/js/plus/make.js","/js/plus/worldplus.js","/js/plus/worldhook.js","/js/world/lifecore.js","/js/world/life.js","/js/world/lifeplay.js","/js/world/lifemap.js","/js/plus/festgames.js","/js/plus/extra2.js","/js/world/boards.js","/js/world/townplay.js","/js/world/square.js","/js/world/casecore.js","/js/world/agency.js","/js/world/hotelcore.js","/js/world/talecore.js","/js/world/chronicle.js","/js/world/events.js","/js/webplus.js","/js/webplus2.js","/js/webplus3.js","/js/webplus4.js","/js/webplus5.js","/js/webplus6.js","/js/webplus7.js","/js/webcompat.js","/js/webpages.js","/js/webadapters.js","/js/webadapters2.js","/js/webadapters3.js", "/js/webadapters4.js", "/js/webadapters5.js", "/js/syncgone.js", "/js/views/story.js", "/js/views/vn.js", "/js/views/shrine.js", "/js/views/world.js", "/js/views/xmas.js", "/js/views/town.js", "/js/town/core.js", "/js/xmas/data.js","/js/xmas/petrow-species.js", "/js/xmas/core.js", "/js/xmas/art.js","/js/xmas/variants.js", "/js/xmas/fx.js", "/js/xmas/games.js", "/js/xmas/more.js", "/js/xmas/frostcore.js", "/js/xmas/frostbound.js", "/js/world/data.js", "/js/world/art.js", "/js/world/winter.js", "/js/world/gates.js", "/js/world/far.js", "/js/world/delve.js", "/js/world/trials.js", "/js/world/sidequests.js", "/js/world/farm.js", "/js/world/extras.js", "/js/world/realm.js","/js/world/undertone.js", "/js/world/blackwood-dispatch.js", "/js/world/blackwood-boilers.js", "/js/world/blackwood-darkroom.js", "/js/world/blackwood-midnight-patrol.js", "/js/world/realms.js", "/js/world/realm-backrooms.js", "/js/world/boss.js", "/js/world/rpg.js", "/js/world/winterplay.js", "/js/world/bestie.js", "/js/vnparse.js", "/js/vnchoices.js", "/js/vnbranch.js", "/js/vnchar.js", "/js/sfx.js", "/js/views/settingtabs.js", "/js/vnart.js", "/js/views/tools.js", "/js/views/tools2.js", "/js/views/tools3.js", "/js/cast.js", "/js/cursors.js", "/js/decor.js", "/js/views/decorpicker.js", "/js/cursorfx.js", "/js/views/cursorpicker.js", "/js/views/homeplans.js", "/js/readers/bookplus.js", "/js/readers/bookui.js","/js/webrescue.js","/js/webcode.js","/js/webcode2.js","/js/webplus9.js","/js/webcache.js","/js/weblisten.js", "/js/webplus10.js", "/js/webplus11.js", "/js/webplus12.js", "/js/webplus13.js", "/js/webplus14.js", "/js/webplus15.js", "/js/webplus16.js", "/js/webplus17.js", "/js/webplus18.js", "/js/webplus19.js", "/js/webplus20.js", "/js/webplus21.js", "/js/webplus22.js", "/js/webplus23.js", "/js/webplus24.js", "/js/webplus25.js","/js/webprog.js","/js/pagetext.js","/js/webanswers.js","/js/webplus8.js","/js/feedlib.js","/js/feedbadge.js","/js/alerts-core.js","/js/alerts.js","/js/views/feeds.js","/js/util.js","/js/store.js","/js/palette.js","/js/epub.js","/js/importers.js","/js/gutendex.js","/js/lookup.js","/js/focus.js","/js/wikisource.js","/js/profiles.js","/js/welcome.js","/js/themes.js","/js/views/studio.js","/js/views/sources.js","/js/services.js","/js/views/find.js","/js/views/accounts.js","/js/views/create.js","/js/views/panels.js","/js/views/wiki.js","/js/views/search.js","/js/views/own.js","/js/originals.js","/js/mediawiki.js","/js/views/common.js","/js/views/home.js","/js/views/library.js","/js/views/discover.js","/js/views/manga.js","/js/views/books.js","/js/views/link.js","/js/views/stats.js","/js/views/settings.js","/js/views/notebook.js","/js/views/list.js","/js/readers/manga.js", "/js/readers/mangaplus.js", "/js/readers/mangaui.js","/js/readers/book.js","/js/ambience.js","/js/nowpill.js","/js/views/coverflow.js","/js/wrapped.js","/js/den.js","/js/views/den.js","/js/views/atlas.js","/js/sync.js","/js/trackers.js","/js/privacy.js","/js/fulltext.js","/js/reminders.js","/js/xray.js","/js/recall.js","/js/ink.js","/js/views/write.js","/js/ai.js","/js/views/ai.js","/js/views/lore.js","/js/lore-curated.js","/js/strips.js","/js/views/comics.js","/js/views/web.js","/js/embeds.js","/js/live-shim.js","/js/userscripts.js","/js/daemons.js","/js/readers/audio.js","/js/world/bookworm.js","/js/world/civic.js","/js/world/living.js","/js/world/reptilehouse.js","/js/world/worldrealms.js","/js/xmas/monitors.js","/js/xmas/reptileart.js","/js/xmas/reptiledata.js","/js/xmas/birdspecies.js","/js/xmas/birddata.js","/js/xmas/birdart.js","/js/xmas/birds.js","/js/world/birdhouse.js","/js/xmas/petshop.js","/js/world/pethouse.js","/js/world/petrow.js","/js/world/petrow-state.js","/js/world/petrow-halls.js","/js/world/petrow-greenhouse.js","/js/world/petrow-conservatory.js","/js/world/wildpets.js","/js/xmas/houses/index.js","/js/xmas/houses/shared.js","/js/xmas/houses/artkit.js","/js/xmas/houses/burrow.js","/js/xmas/houses/burrow-art.js","/js/xmas/houses/burrow-game.js","/js/xmas/houses/glow.js","/js/xmas/houses/glow-art.js","/js/xmas/houses/glow-game.js","/js/xmas/houses/reef.js","/js/xmas/houses/reef-art.js","/js/xmas/houses/reef-game.js","/js/xmas/houses/barn.js","/js/xmas/houses/barn-art.js","/js/xmas/houses/barn-game.js","/js/xmas/houses/grotto.js","/js/xmas/houses/grotto-art.js","/js/xmas/houses/grotto-game.js","/js/xmas/houses/pups.js","/js/xmas/houses/pups-art.js","/js/xmas/houses/pups-game.js","/js/xmas/houses/cats.js","/js/xmas/houses/cats-art.js","/js/xmas/houses/cats-game.js","/js/xmas/houses/amber.js","/js/xmas/houses/amber-art.js","/js/xmas/houses/amber-game.js","/js/xmas/houses/foxes.js","/js/xmas/houses/foxes-art.js","/js/xmas/houses/foxes-game.js","/js/xmas/houses/turtles.js","/js/xmas/houses/turtles-art.js","/js/xmas/houses/turtles-game.js","/js/xmas/houses/cephalopods.js","/js/xmas/houses/cephalopods-art.js","/js/xmas/houses/cephalopods-game.js","/js/xmas/houses/pouch.js","/js/xmas/houses/pouch-art.js","/js/xmas/houses/pouch-game.js","/js/xmas/houses/crabs.js","/js/xmas/houses/crabs-art.js","/js/xmas/houses/crabs-game.js","/js/xmas/houses/mythic.js","/js/xmas/houses/mythic-art.js","/js/xmas/houses/mythic-game.js","/js/xmas/houses/primates.js","/js/xmas/houses/primates-art.js","/js/xmas/houses/primates-game.js","/js/xmas/houses/penguins.js","/js/xmas/houses/penguins-art.js","/js/xmas/houses/penguins-game.js","/js/xmas/houses/bats.js","/js/xmas/houses/bats-art.js","/js/xmas/houses/bats-game.js","/js/xmas/houses/unicorns.js","/js/xmas/houses/unicorns-art.js","/js/xmas/houses/unicorns-game.js","/js/xmas/houses/deer.js","/js/xmas/houses/deer-art.js","/js/xmas/houses/deer-game.js","/js/xmas/houses/bears.js","/js/xmas/houses/bears-art.js","/js/xmas/houses/bears-game.js","/js/xmas/houses/sloths.js","/js/xmas/houses/sloths-art.js","/js/xmas/houses/sloths-game.js","/js/xmas/houses/raptors.js","/js/xmas/houses/raptors-art.js","/js/xmas/houses/raptors-game.js","/js/xmas/houses/peafowl.js","/js/xmas/houses/peafowl-art.js","/js/xmas/houses/peafowl-game.js","/js/xmas/houses/sharks.js","/js/xmas/houses/sharks-art.js","/js/xmas/houses/sharks-game.js","/js/xmas/houses/otters.js","/js/xmas/houses/otters-art.js","/js/xmas/houses/otters-game.js","/js/xmas/houses/camelids.js","/js/xmas/houses/camelids-art.js","/js/xmas/houses/camelids-game.js","/js/xmas/houses/sealions.js","/js/xmas/houses/sealions-art.js","/js/xmas/houses/sealions-game.js","/js/xmas/houses/redpandas.js","/js/xmas/houses/redpandas-art.js","/js/xmas/houses/redpandas-game.js","/js/xmas/houses/seahorses.js","/js/xmas/houses/seahorses-art.js","/js/xmas/houses/seahorses-game.js","/js/xmas/houses/songbirds.js","/js/xmas/houses/songbirds-art.js","/js/xmas/houses/songbirds-game.js","/js/xmas/houses/cetaceans.js","/js/xmas/houses/cetaceans-art.js","/js/xmas/houses/cetaceans-game.js","/js/xmas/houses/savanna.js","/js/xmas/houses/savanna-art.js","/js/xmas/houses/savanna-game.js","/js/xmas/houses/owls.js","/js/xmas/houses/owls-art.js","/js/xmas/houses/owls-game.js","/js/xmas/houses/axolotls.js","/js/xmas/houses/axolotls-art.js","/js/xmas/houses/axolotls-game.js","/js/xmas/houses/jellyfish.js","/js/xmas/houses/jellyfish-art.js","/js/xmas/houses/jellyfish-game.js","/js/xmas/houses/platypus.js","/js/xmas/houses/platypus-art.js","/js/xmas/houses/platypus-game.js","/js/xmas/houses/beetles.js","/js/xmas/houses/beetles-art.js","/js/xmas/houses/beetles-game.js","/js/xmas/houses/corals.js","/js/xmas/houses/corals-art.js","/js/xmas/houses/corals-game.js","/js/xmas/houses/lemurs.js","/js/xmas/houses/lemurs-art.js","/js/xmas/houses/lemurs-game.js","/js/xmas/houses/dragons.js","/js/xmas/houses/dragons-art.js","/js/xmas/houses/dragons-game.js","/js/xmas/houses/flamingos.js","/js/xmas/houses/flamingos-art.js","/js/xmas/houses/flamingos-game.js","/js/xmas/houses/chameleons.js","/js/xmas/houses/chameleons-art.js","/js/xmas/houses/chameleons-game.js","/js/xmas/houses/puffins.js","/js/xmas/houses/puffins-art.js","/js/xmas/houses/puffins-game.js","/js/xmas/houses/bunnies.js","/js/xmas/houses/bunnies-art.js","/js/xmas/houses/bunnies-game.js","/js/xmas/houses/frogs.js","/js/xmas/houses/frogs-art.js","/js/xmas/houses/frogs-game.js","/js/xmas/houses/hedgehogs.js","/js/xmas/houses/hedgehogs-art.js","/js/xmas/houses/hedgehogs-game.js","/js/xmas/houses/octopuses.js","/js/xmas/houses/octopuses-art.js","/js/xmas/houses/octopuses-game.js","/js/xmas/houses/toucans.js","/js/xmas/houses/toucans-art.js","/js/xmas/houses/toucans-game.js"];
// Keep downloaded Originals and samples available across app updates.
const STATIC = ["/originals/weather-cartographer-1/000.svg","/originals/weather-cartographer-1/001.svg","/originals/weather-cartographer-1/002.svg","/originals/weather-cartographer-1/003.svg","/originals/nine-umbrellas-1/000.svg","/originals/nine-umbrellas-1/001.svg","/originals/nine-umbrellas-1/002.svg","/originals/nine-umbrellas-1/003.svg","/originals/tea-shop-1/000.svg","/originals/tea-shop-1/001.svg","/originals/tea-shop-1/002.svg","/originals/tea-shop-1/003.svg","/originals/moth-radio-1/000.svg","/originals/moth-radio-1/001.svg","/originals/moth-radio-1/002.svg","/originals/moth-radio-1/003.svg","/originals/pells-bindery-1/000.svg","/originals/pells-bindery-1/001.svg","/originals/pells-bindery-1/002.svg","/originals/pells-bindery-1/003.svg","/originals/pells-bindery-1/004.svg","/originals/kitsu-delivers-5/000.svg","/originals/kitsu-delivers-5/001.svg","/originals/kitsu-delivers-5/002.svg","/originals/kitsu-delivers-5/003.svg","/originals/kitsu-delivers-5/004.svg","/originals/kitsu-delivers-5/005.svg","/originals/kitsu-delivers-4/000.svg","/originals/kitsu-delivers-4/001.svg","/originals/kitsu-delivers-4/002.svg","/originals/kitsu-delivers-4/003.svg","/originals/kitsu-delivers-4/004.svg","/originals/kitsu-delivers-4/005.svg","/originals/kitsu-delivers-4/006.svg","/originals/kitsu-delivers-1/000.svg","/originals/kitsu-delivers-1/001.svg","/originals/kitsu-delivers-1/002.svg","/originals/kitsu-delivers-1/003.svg","/originals/kitsu-delivers-1/004.svg","/originals/kitsu-delivers-1/005.svg","/originals/kitsu-delivers-1/006.svg","/originals/kitsu-delivers-1/007.svg","/originals/kitsu-delivers-1/008.svg","/originals/the-lantern-courier.txt","/originals/the-library-under-the-lake.txt","/originals/nine-umbrellas.txt","/originals/page-zero.txt","/originals/the-night-market-bookbinder.txt","/originals/the-sleeper-train-to-tsukimi.txt","/originals/the-weather-cartographer.txt","/originals/covers/the-night-market-bookbinder.svg","/originals/covers/the-sleeper-train-to-tsukimi.svg","/originals/covers/the-weather-cartographer.svg","/originals/the-color-thief-of-oz.txt","/originals/madison-of-oz.txt","/originals/the-cephalotus-of-oz.txt","/originals/the-hiccup-of-oz.txt","/originals/covers/the-hiccup-of-oz.svg","/originals/covers/the-cephalotus-of-oz.svg","/originals/covers/madison-of-oz.svg","/originals/covers/the-color-thief-of-oz.svg","/originals/covers/the-lantern-courier.svg","/originals/covers/the-library-under-the-lake.svg","/originals/covers/nine-umbrellas.svg","/originals/covers/page-zero.svg","/originals/the-tea-shop-at-the-end-of-the-line.txt","/originals/covers/the-tea-shop-at-the-end-of-the-line.svg","/originals/moth-radio.txt","/originals/covers/moth-radio.svg","/originals/the-snow-postman.txt","/originals/covers/the-snow-postman.svg","/originals/the-clockmakers-apprentice.txt","/originals/covers/the-clockmakers-apprentice.svg","/originals/interactive/the-thirteenth-letter.json","/originals/the-carnival-of-nine-lanterns.txt","/originals/covers/the-carnival-of-nine-lanterns.svg","/originals/the-melody-bank-of-oz.txt","/originals/covers/the-melody-bank-of-oz.svg","/originals/the-fourteenth-color-of-oz.txt","/originals/covers/the-fourteenth-color-of-oz.svg","/originals/the-royal-weather-of-oz.txt","/originals/covers/the-royal-weather-of-oz.svg","/originals/the-nine-windows-of-oz.txt","/originals/covers/the-nine-windows-of-oz.svg","/originals/the-courthouse-of-oz.txt","/originals/covers/the-courthouse-of-oz.svg","/originals/the-migrating-meadow-of-oz.txt","/originals/covers/the-migrating-meadow-of-oz.svg","/originals/the-moth-librarian.txt","/originals/covers/the-moth-librarian.svg","/originals/the-radio-that-broadcast-next-week.txt","/originals/covers/the-radio-that-broadcast-next-week.svg","/originals/the-ferrymans-ledger.txt","/originals/covers/the-ferrymans-ledger.svg","/sample/000.svg","/sample/001.svg","/sample/002.svg","/sample/003.svg"];
const VN_PAINTINGS = [
  "moonlit-forest", "station-teashop", "storm-lighthouse", "lantern-street",
  "snowbound-pass", "moonlit-archive", "lantern-market", "twilight-carriage",
  "morning-cove", "woodland-glade", "emerald-hall", "fluorescent-corridor",
]
  .map((name) => `/originals/vn-art/${name}.jpg`);
const SERIES_LOGOS = ["afterlight-academy", "amber-umbrella-club", "apartment-owed-rent", "archive-of-rain", "backrooms", "backrooms-after-hours", "blackwood-university", "blue-hour-observatory", "bluebell-apartment", "bone-key-inn", "borrowed-hours", "brassbird-express", "breakwater-rooms", "bureau", "call-sheet-zero", "calypso", "calypso-after-the-storm", "cedar-and-crow", "choir-of-machines", "cinder-snow", "cinderbell", "clockwork-orchard", "closed-caption-city", "cloudberry-night-school", "crayon-weather-bureau", "dead-letter-lease", "dreadco", "electric-eel-orchestra", "emergency-librarian", "every-door-at-once", "extinct-colors", "ferrymans-ledger", "foxglove-ferry", "garden-of-small-doors", "ghostlight-tailors", "harbor-of-sleeping-boats", "hollow-chime", "hollow-pine-post", "honey-telephone", "incarnate", "incarnate-afterlight", "ink-and-embers", "kitsu-delivers", "kitsune", "kitsune-convergence", "lake-library", "lantern-postcats", "lanterns-of-the-last-stop", "last-bus-union", "last-light-arcade", "last-save-lunch", "library-of-lost-maps", "little-weather-office", "low-water-cinema", "lux-velvette", "madison-nomad", "marble-moon-hotel", "midnight-bakery", "midnight-mountain-rescue", "midnight-switchboard", "moon-repair-club", "moonlit-market", "mosslight-station", "moth-librarian", "moth-radio", "mothglass", "mountain-tea-line", "museum-of-almost", "museum-of-tomorrows", "night-bridge", "night-garden-radio", "nine-umbrellas", "paper-dragon-post", "paper-moon-divers", "pells-bindery", "petal-clockmakers", "pocket-sized-palace", "pocket-weather", "rain-appeal", "red-thread-detectives", "river-of-small-lights", "riverstone-runners", "salt-lantern-theater", "saltwind-kitchen", "seven-window-hotel", "sound-salvage", "starling-post", "stationery-sea", "sunken-signal", "teacup-foxes", "the-apology-aquarium", "the-apology-architect", "the-archive-of-small-noises", "the-bellmakers-sleep", "the-black-box-laundromat", "the-blue-hour-clinic", "the-borrowed-birthday-keeper", "the-borrowed-hour-clockmaker", "the-borrowed-morning-library", "the-borrowed-name-observatory", "the-borrowed-shadow", "the-borrowed-shadow-museum", "the-bottled-sunset-harbor", "the-bridge-insurance-clerk", "the-bus-stop-choir", "the-cemetery-of-unfinished-names", "the-choir-under-asphalt", "the-city-light-beekeeper", "the-clockwork-ferry", "the-complaint-department", "the-dead-battery-repairer", "the-delayed-goodbye-station", "the-department-of-lost-colors", "the-department-of-stolen-afternoons", "the-direction-bakery", "the-direction-gardener", "the-direction-station", "the-dream-hive-keeper", "the-dream-lighthouse", "the-dream-tailor", "the-echo-gardener", "the-echo-photographer", "the-echo-repairer", "the-elevator-botanist", "the-elevator-choir", "the-elevator-to-yesterday", "the-elevator-union", "the-fever-archive", "the-fog-that-knows-your-name", "the-footstep-repair-shop", "the-forgotten-object-ferry", "the-forgotten-weather-ferry", "the-future-lost-and-found", "the-homesick-place-clinic", "the-homesick-star-clinic", "the-hotel-of-borrowed-names", "the-house-of-borrowed-teeth", "the-house-of-voices", "the-house-that-keeps-tuesday", "the-house-that-receives-calls", "the-impossible-bridge-inspector", "the-impossible-door-locksmith", "the-impossible-florist", "the-impossible-postbox", "the-keyhole-mason", "the-knife-that-cuts-noise", "the-last-errand-office", "the-last-greenhouse", "the-last-paper-circus", "the-last-post-office", "the-last-tenant-of-room-404", "the-last-train-for-dead-end", "the-last-window-cleaner", "the-laundry-of-lost-days", "the-letter-lighthouse", "the-lighthouse-elevator", "the-lighthouse-inside-a-lung", "the-lighthouse-tailor", "the-lonely-constellation-clinic", "the-lost-color-night-train", "the-lost-direction-lighthouse", "the-lost-umbrella-station", "the-lullaby-clinic", "the-map-repairer", "the-memory-baker", "the-memory-elevator", "the-memory-greenhouse", "the-memory-teahouse", "the-midnight-census", "the-midnight-clinic", "the-missing-star-observatory", "the-moon-greenhouse", "the-moon-repair-apprentice", "the-moon-tuner", "the-moonlight-bakery", "the-motel-that-checks-out-guests", "the-moving-cloud-school", "the-museum-of-never-was", "the-museum-of-unfinished-goodbyes", "the-museum-of-unfinished-weather", "the-name-harbor", "the-name-lending-station", "the-name-tailor", "the-night-bus-librarian", "the-night-courier-school", "the-night-market-cartographer", "the-night-river-garden", "the-orbiting-teashop", "the-orchard-of-unsent-texts", "the-orchard-on-platform-zero", "the-orchard-under-the-bed", "the-ordinary-giant", "the-pavement-theater", "the-post-train", "the-postcard-diver", "the-promise-repair-shop", "the-public-dream-office", "the-quiet-repair-shop", "the-quiet-room-gardener", "the-quiet-storm-courier", "the-rain-archivist", "the-rationed-sun", "the-recipe-keeper", "the-red-thread-morgue", "the-redacted-wedding-photographer", "the-reflection-aquarium", "the-reflection-harbor", "the-reflection-repair-shop", "the-renters-of-rain", "the-river-archivist", "the-river-current-tailor", "the-river-school", "the-road-disappearing-mechanic", "the-rooftop-apiculturist", "the-rooftop-moonlight-school", "the-runaway-weather-school", "the-salt-clock-orchard", "the-school-of-lost-names", "the-season-train", "the-second-chance-shop", "the-sentence-courier", "the-shadow-repair-shop", "the-shadow-train", "the-silence-rental", "the-sleep-locksmith", "the-sleeping-city-gardener", "the-sleeping-sea", "the-small-claims-witch", "the-small-door-gardener", "the-soup-court", "the-spare-morning-train", "the-subway-of-forgotten-songs", "the-tea-shop-at-the-end-of-the-line", "the-teeth-of-saint-monday", "the-tiny-storm-school", "the-town-beneath-the-tongue", "the-town-clock-keeper", "the-train-car-greenhouse", "the-tree-post-office", "the-under-river-radio", "the-undercity-garden", "the-underground-choir", "the-underground-lake-garden", "the-unfinished-dream-library", "the-unfinished-ferry", "the-unfinished-journey-harbor", "the-unfinished-morning-bakery", "the-unfinished-shadow-harbor", "the-unread-letter-library", "the-vanished-color-museum", "the-vanished-street-cartographer", "the-voice-bakery", "the-weather-cafe", "the-weather-cartographer", "the-weather-motel", "the-weather-museum", "the-weather-tailor", "the-weather-vending-machine", "the-weatherman-without-a-face", "the-window-tax", "the-winter-greenhouse", "the-winter-signal-station", "thimble-moon", "tiny-volcano-library", "undertone", "velvet-comet", "vn-library-brand", "vow-auditor", "whale-song-bookshop"].map((name)=>`/originals/series-logos/${name}.png`);
const FEATURE_LOGOS = [
  "world", "novels", "originals", "wiki", "library", "studio",
  "books", "comics", "discover", "den", "atlas", "winterfest",
]
  .map((name) => `/originals/feature-logos/${name}.png`);
const FEATURE_ICONS = [
  "journal", "map", "satchel", "chat", "film", "manga",
  "fox-mask", "lantern", "tree", "castle", "quill", "key", "astrolabe", "teacup", "arcade", "crest", "bouquet", "bell",
  "sun", "moon", "wave", "mountain", "star", "book", "leaf", "shell", "feather", "sparkle",
]
  .map((name) => `/originals/feature-icons/${name}.png`);
const STATIC_CACHE = "kitsune-static";
const LIBS = /^https:\/\/(cdnjs\.cloudflare\.com|fonts\.(googleapis|gstatic)\.com)\//;

self.addEventListener("install", (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    await cache.addAll(SHELL.map((url) => new Request(new URL(url, location.origin), { cache: "reload" })));
    const originals = await caches.open(STATIC_CACHE);
    const shellOriginals = SHELL.filter((url) => /^\/(originals|sample)\//.test(url) && url !== "/originals/lore-data.json");
    await Promise.allSettled([...new Set([...STATIC, ...shellOriginals, ...VN_PAINTINGS, ...FEATURE_LOGOS, ...FEATURE_ICONS, ...SERIES_LOGOS])].map(async (url) => {
      const hit = await cache.match(url);
      if (hit) await originals.put(url, hit);
      else if (!(await originals.match(url))) await originals.add(url);
    }));
    await self.skipWaiting();
  })());
});
self.addEventListener("activate", (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter((key) => key.startsWith("kitsune-") &&
      key !== VERSION && key !== "kitsune-api" && key !== "kitsune-share" && key !== STATIC_CACHE).map((key) => caches.delete(key)));
    if (keys.includes("kitsune-api")) {
      const api = await caches.open("kitsune-api");
      await Promise.all((await api.keys()).filter((req) => isBrowserRoute(new URL(req.url).pathname)).map((req) => api.delete(req)));
    }
    await self.clients.claim();
  })());
});

const isBrowserRoute = (path) => /^\/api\/browse(?:\/|$)/.test(path);

function fetchAndCache(event, cache, revalidate) {
  const req = event.request;
  let write;
  const network = (revalidate && req.mode !== "navigate" ? fetch(req, { cache: "no-cache" }) : fetch(req)).then((res) => {
    if ((res.ok || res.type === "opaque") && !/\bno-store\b/i.test(res.headers.get("Cache-Control") || "")) {
      const copy = res.clone();
      write = cache.then((c) => c.put(req, copy));
    }
    return res;
  });
  event.waitUntil(network.then(() => write).catch(() => {}));
  return network;
}

function networkFirst(event, cacheName, timeout = 0, revalidate = false) {
  const req = event.request;
  const cache = caches.open(cacheName);
  const network = fetchAndCache(event, cache, revalidate);
  let timer;
  const deadline = timeout && new Promise((_, reject) => {
    timer = setTimeout(() => reject(new Error("Network timeout")), timeout);
  });
  return (deadline ? Promise.race([network, deadline]) : network).then((response) => {
    if (response.status < 500) return response;
    throw new Error("Server unavailable");
  }).catch(async () => {
    const c = await cache;
    const hit = await c.match(req, { ignoreSearch: req.mode === "navigate" });
    if (hit) return hit;
    const url = new URL(req.url);
    if (revalidate && /^\/(js|css)\//.test(url.pathname) && /^\?v=\d+$/.test(url.search)) {
      const asset = await c.match(url.pathname);
      if (asset) return asset;
    }
    if (req.mode === "navigate") {
      const shell = await c.match("/index.html");
      if (shell) return shell;
    }
    return network.catch(() => Response.error());
  }).finally(() => clearTimeout(timer));
}

function staleWhileRevalidate(event) {
  const cache = caches.open(VERSION);
  const network = fetchAndCache(event, cache, false);
  return cache.then((c) => c.match(event.request)).then((hit) => hit || network.catch(() => Response.error()));
}

// Files shared to Kitsune from a phone's Share menu: keep them briefly, then open the app.
async function receiveShare(req) {
  const form = await req.formData();
  const cache = await caches.open("kitsune-share");
  const id = `${Date.now()}-${crypto.randomUUID()}`;
  const prefix = `/shared/${id}/`;
  const written = [];
  const put = async (name, response) => {
    const key = new URL(prefix + name, location.origin).href;
    await cache.put(key, response);
    written.push(key);
  };
  try {
    let n = 0;
    for (const file of form.getAll("files")) {
      if (!(file instanceof File)) continue;
      await put(String(n++), new Response(file, { headers: {
        "Content-Type": file.type || "application/octet-stream",
        "X-Name": encodeURIComponent(file.name),
      } }));
    }
    const link = form.get("url") || (String(form.get("text") || "").match(/https?:\/\/\S+/) || [])[0];
    if (link) await put("link", new Response(String(link)));
  } catch (error) {
    await Promise.allSettled(written.map((key) => cache.delete(key)));
    throw error;
  }
  const cutoff = Date.now() - 86400_000;
  try {
    const keys = await cache.keys();
    await Promise.allSettled(keys.filter((key) => {
      const match = new URL(key.url).pathname.match(/^\/shared\/(\d+)-[a-f0-9-]+\//i);
      return match && Number(match[1]) < cutoff;
    }).map((key) => cache.delete(key)));
  } catch {}
  return Response.redirect(new URL(`/#shared/${id}`, location.origin), 303);
}

self.addEventListener("fetch", (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method === "POST" && url.pathname === "/share-target") {
    if (url.origin !== location.origin || req.headers.get("sec-fetch-site") === "cross-site") {
      e.respondWith(new Response("Forbidden", { status: 403 }));
      return;
    }
    e.respondWith(receiveShare(req).catch(() => new Response("Kitsune could not save this share. Try sharing it again.", { status: 503 })));
    return;
  }
  if (req.method !== "GET" || req.cache === "no-store" || req.headers.has("Range")) return;
  if (url.origin === location.origin) {
    if (isBrowserRoute(url.pathname) || url.pathname.startsWith("/api/library") || url.pathname.startsWith("/api/proxy")) return;
    // Large books and pages are saved directly into the library.
    if (/\/api\/(ia\/[^/]+\/page|books\/\d+\/(epub|text))/.test(url.pathname)) return;
    if (url.pathname.startsWith("/api/")) {
      if (req.mode !== "navigate") e.respondWith(networkFirst(e, "kitsune-api"));
      return;
    }
    if (req.mode === "navigate") { e.respondWith(networkFirst(e, VERSION, 4000)); return; }
    if (url.pathname === "/originals/lore-data.json") { e.respondWith(networkFirst(e, VERSION, 12000, true)); return; }
    if (/^\/(originals|sample)\//.test(url.pathname)) { e.respondWith(networkFirst(e, STATIC_CACHE, 4000, true)); return; }
    if (/^\/(js|css)\//.test(url.pathname)) { e.respondWith(networkFirst(e, VERSION, 12000, true)); return; }
    e.respondWith(staleWhileRevalidate(e));
    return;
  }
  if (LIBS.test(req.url)) e.respondWith(staleWhileRevalidate(e));
});
