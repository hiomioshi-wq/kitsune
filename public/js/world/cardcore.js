// Lantern Cards rules. Three lanterns, six rounds. Whoever has more power at a lantern lights it, and two lanterns wins.
// No page code in here, so matches can be simulated. A match is plain JSON.
const C = (id, name, cost, power, fx, text, kind = "folk") => ({ id, name, cost, power, fx, text, kind });
// Common cards anyone can find in packs.
export const COMMONS = [
  C("cub", "Fox Cub", 1, 2, null, "", "beast"), C("moth", "Lamp Moth", 1, 1, ["draw", 1], "Reveal: draw a card.", "beast"), C("sparrow", "Hedge Sparrow", 1, 1, ["hop"], "Reveal: flies to your weakest other lantern.", "beast"), C("wick", "Spare Wick", 1, 1, ["charge", 1], "Reveal: +1 energy next round.", "thing"), C("pebble", "Lucky Pebble", 1, 1, ["handbuff", 2], "Reveal: a card in your hand gets +2.", "thing"), C("frog", "Bog Frog", 1, 2, ["alone", 2], "+2 while it's alone here.", "beast"),
  C("heron", "Grey Heron", 2, 3, null, "", "beast"), C("courier", "Night Courier", 2, 2, ["draw", 1], "Reveal: draw a card."), C("lamplighter", "Lamplighter", 2, 2, ["buff", 1], "Reveal: your other cards here get +1."), C("thief", "Pickpocket", 2, 2, ["curse", 1], "Reveal: enemy cards here get -1."), C("sapling", "Pine Sapling", 2, 1, ["grow", 1], "Gains +1 at the end of each round.", "thing"), C("twins", "Paper Twins", 2, 2, ["summon", 1], "Reveal: adds a 1-power Paper Fox to each other lantern.", "thing"),
  C("badger", "Old Badger", 3, 5, null, "", "beast"), C("choir", "Village Choir", 3, 2, ["aura", 1], "Your other cards here have +1."), C("snowfall", "Sudden Snowfall", 3, 3, ["curse", 2], "Reveal: enemy cards here get -2.", "thing"), C("lastbus", "Last Bus", 3, 2, ["late", 4], "+4 if played in round 5 or 6.", "thing"),
  C("stag", "Forest Stag", 4, 7, null, "", "beast"), C("bonfire", "Bonfire", 4, 3, ["buff", 2], "Reveal: your other cards here get +2.", "thing"), C("owl", "Great Owl", 4, 4, ["draw", 2], "Reveal: draw two cards.", "beast"), C("bear", "Mountain Bear", 5, 9, null, "", "beast"), C("avalanche", "Avalanche", 5, 4, ["sweep", 2], "Reveal: all enemy cards get -2.", "thing"), C("dragon", "Paper Dragon", 6, 12, null, "", "beast"),
  C("bell", "Sleigh Bell", 1, 1, ["charge", 1], "Reveal: +1 energy next round.", "thing"), C("gargoyle_c", "Stone Gargoyle", 2, 4, ["fragile", 2], "-2 if there's an enemy card here.", "thing"), C("cupcake_c", "Pink Cupcake", 2, 2, ["steal", 1], "Reveal: takes 1 power from the strongest enemy card here.", "thing"),
  C("crowbar_c", "Iron Crowbar", 3, 4, ["curse", 2], "Reveal: enemy cards here get -2.", "thing"), C("geyser", "Thermal Vent", 4, 5, ["grow", 2], "Gains +2 at the end of each round.", "thing"), C("leviathan_c", "Deep Leviathan", 6, 13, ["alone", 3], "+3 while alone here.", "beast"),
  C("seventhbell_c", "The Seventh Bell", 4, 4, ["aura", 2], "Your other cards here have +2. Forged in silver.", "thing"), C("malakor_c", "Dean Malakor", 5, 7, ["curse", 2], "Reveal: enemy cards here get -2. Velvet and antlers."),
  C("draft_c", "Draft (Open Doors)", 2, 3, ["alone", 2], "+2 while alone here. Six years in an intake jar.", "thing"), C("trunk19_c", "Trunk 19", 3, 4, ["charge", 1], "Reveal: +1 energy next round. Ticks backward 9 to 0.", "thing"),
  C("chesney_c", "Chesney the Kettle", 2, 2, ["handbuff", 2], "Reveal: a card in hand gets +2. Yesterday's water.", "thing"), C("almanac_c", "Cradle Bay Almanac", 4, 5, ["aura", 1], "Your other cards here have +1. Tarred canvas.", "thing"),
  C("holdqueue_c", "1974 Hold Queue", 3, 3, ["late", 3], "+3 if played in round 5 or 6. Four hundred cords.", "thing"), C("frostlily_c", "Silver Frost-Lily", 1, 2, ["grow", 1], "Gains +1 at the end of each round. Moonlight ink.", "thing"),
  C("calypso_espresso_c", "C-Sharp Espresso", 2, 3, ["steal", 2], "Reveal: takes 2 power from the strongest enemy card here. Black Friday.", "thing"), C("calypso_rimowa_c", "Stolen Rimowa", 3, 4, ["draw", 1], "Reveal: draw a card. Zero guilt, bestie.", "thing"),
  C("matchbook_c", "Phosphor Matchbook", 1, 2, ["charge", 1], "Reveal: +1 energy next round. Warm sulfur map.", "thing"),
  C("teawren_c", "Cirrus Wren", 2, 2, ["hop"], "Reveal: glides to your weakest other lantern.", "beast"),
  C("mail4b_c", "Mailbox Key 4B", 2, 3, ["handbuff", 2], "Reveal: a card in hand gets +2. Brass tag.", "thing"),
  C("stilllantern_c", "Still-Tide Buoy", 3, 4, ["anchor", 1], "Cannot be weakened above calm water.", "thing"),
  C("starling_c", "Starling Flock", 2, 2, ["summon", 1], "Reveal: adds a Paper Fox to each other lantern.", "beast"),
  C("fifthmic_c", "Fifth Condenser", 3, 3, ["aura", 1], "Your other cards here have +1.", "thing"),
  C("brasspear_c", "Ticking Pear", 2, 2, ["grow", 1], "Gains +1 at the end of each round.", "thing"),
  C("redthread_c", "Scarlet Bobbin", 3, 4, ["steal", 1], "Reveal: takes 1 power from the strongest enemy card here.", "thing"),
  C("tomorrowcase_c", "Tomorrow Vitrine", 4, 4, ["late", 4], "+4 if played in round 5 or 6.", "thing"),
  C("river_eel_c", "Symphony Ribbon-Eel", 3, 4, ["buff", 1], "Reveal: your other cards here get +1.", "beast"),
  C("papercrane_c", "Circus Crane", 2, 2, ["perfriend", 2], "+2 for each other card of yours here.", "beast"),
  C("ashfolio_c", "Basalt Reading Lamp", 5, 7, ["sweep", 2], "Reveal: all enemy cards get -2.", "thing"),
];
// One signature card per resident, won by beating them.
export const SIGNATURES = [
  C("c-kitsu", "Kitsu", 3, 4, ["draw", 1], "Reveal: draw a card. The post gets through."), C("c-ponzu", "Ponzu", 2, 2, ["handbuff", 3], "Reveal: a card in hand gets +3. It's steeped too long."), C("c-wren", "Wren", 2, 3, ["late", 3], "+3 if played in round 5 or 6. It's nearly two."), C("c-fennick", "Fennick", 3, 3, ["hop"], "Reveal: walks to your weakest other lantern."), C("c-tibb", "Tibb", 3, 3, ["grow", 1], "Gains +1 each round, three seconds late."), C("c-mina", "Mina", 2, 2, ["draw", 1], "Reveal: draw a card. It's only twenty years overdue."), C("c-librarian", "The Librarian", 4, 4, ["curse", 2], "Reveal: enemy cards here get -2. There is a fine."), C("c-tamba", "Tamba", 3, 3, ["summon", 1], "Reveal: an umbrella opens at each other lantern."), C("c-pell", "Pell", 3, 2, ["aura", 1], "Your other cards here have +1. She mends things."), C("c-haru", "Haru", 4, 5, ["charge", 2], "Reveal: +2 energy next round. No tickets."), C("c-odo", "Odo", 2, 2, ["curse", 1], "Reveal: enemy cards here get -1. A cold front."), C("c-puffin", "Wren of Saltwick", 1, 2, ["draw", 1], "Reveal: draw a card. She notices things."), C("c-artist", "Haru the artist", 4, 3, ["copy"], "Reveal: gains the power of your strongest card here."), C("c-bungle", "Bungle", 2, 5, ["fragile", 3], "-3 if there's an enemy card here. Careful, it's glass."), C("c-scraps", "Scraps", 3, 2, ["perfriend", 2], "+2 for each other card of yours here."), C("c-tam", "Tam", 1, 1, ["handbuff", 2], "Reveal: a card in hand gets +2. He carries the eggs."), C("c-tallowmere", "Wren Tallowmere", 3, 4, ["buff", 1], "Reveal: your other cards here get +1."), C("c-cephalotus", "Cephalotus", 4, 3, ["eat", 3], "Reveal: eats your weakest other card here and gains its power +3."), C("c-billina", "Billina", 2, 3, ["alone", 3], "+3 while alone here. She has opinions."), C("c-madison", "Madison", 3, 3, ["steal", 2], "Reveal: takes 2 power from the strongest enemy card here."), C("c-glinda", "Glinda", 5, 6, ["aura", 2], "Your other cards here have +2."),
  C("c-sorrel", "Sorrel", 2, 3, ["hop"], "Reveal: leads the way to your weakest other lantern."), C("c-bram", "Old Bram", 4, 8, ["slow", 2], "Costs you 2 energy next round. He'll get there."), C("c-sensei", "Sensei Kuro", 4, 4, ["sweep", 1], "Reveal: all enemy cards get -1."), C("c-mei", "Mei", 2, 2, ["grow", 1], "Gains +1 each round. She can hear it growing."), C("c-hana", "Hana", 3, 3, ["buff", 2], "Reveal: your other cards here get +2."), C("c-ren", "Ren the Poet", 5, 2, ["late", 9], "+9 if played in round 5 or 6. He's been saving it."), C("c-zaira", "Zaira", 3, 3, ["charge", 2], "Reveal: +2 energy next round. Water is money."), C("c-tumble", "Tumble", 1, 1, ["hop"], "Reveal: scouts your weakest other lantern."), C("c-moss", "Auntie Moss", 3, 3, ["curse", 2], "Reveal: enemy cards here get -2. Mind the plank."), C("c-fen", "Fen", 3, 4, ["alone", 4], "+4 while alone here."), C("c-ignis", "Ignis", 5, 7, ["curse", 2], "Reveal: enemy cards here get -2."), C("c-cinder", "Little Cinder", 2, 4, ["burnself", 1], "Loses 1 power at the end of each round."), C("c-marin", "Marin", 4, 5, ["draw", 2], "Reveal: draw two cards. She leaves the light on."), C("c-gull", "Captain Gull", 3, 5, ["fragile", 2], "-2 if there's an enemy card here. No ship."), C("c-vesper", "Vesper", 5, 5, ["buff", 2], "Reveal: your other cards here get +2. Filed."), C("c-emperor", "The Last Emperor's Cat", 6, 10, ["sweep", 2], "Reveal: all enemy cards get -2. It wants fish."),
  C("c-nori", "Nori", 2, 2, ["draw", 1], "Reveal: draw a card. The tide goes out twice a day."), C("c-barnaby", "Old Barnaby", 3, 4, ["buff", 1], "Reveal: your other cards here get +1. Polished brass."),
  C("c-spore", "Spore", 2, 2, ["grow", 1], "Gains +1 each round. The mushrooms echo."), C("c-vespera", "Vespera", 4, 5, ["curse", 2], "Reveal: enemy cards here get -2. Deep quartz."),
  C("c-boreal", "Boreal", 4, 6, ["alone", 3], "+3 while alone here. Starfall cold."), C("c-kaelen", "Kaelen", 3, 3, ["charge", 2], "Reveal: +2 energy next round. Still warm."),
  C("c-sylva", "Sylva", 3, 3, ["buff", 2], "Reveal: your other cards here get +2. Warm amber."), C("c-acorn", "Acorn", 1, 2, ["hop"], "Reveal: scouts your weakest other lantern."),
  C("c-mirage", "Mirage", 4, 4, ["copy"], "Reveal: gains the power of your strongest card here."), C("c-brine", "Old Brine", 3, 5, ["alone", 3], "+3 while alone here. Pickled boots."),
  C("c-basalt", "Basalt", 5, 6, ["curse", 2], "Reveal: enemy cards here get -2. Sharp as obsidian."), C("c-ashling", "Ashling", 2, 3, ["grow", 1], "Gains +1 each round. Warm embers."),
  C("c-marina", "Marina", 3, 3, ["draw", 2], "Reveal: draw two cards. Tidekeeper's bell."), C("c-pip", "Pip", 2, 2, ["handbuff", 2], "Reveal: a card in hand gets +2."),
  C("c-iris", "Iris", 4, 3, ["aura", 2], "Your other cards here have +2. Seven colours."), C("c-kale", "Kale", 2, 3, ["summon", 1], "Reveal: adds a Paper Fox to each other lantern."),
  C("c-vance2", "Captain Vance", 5, 7, ["sweep", 1], "Reveal: all enemy cards get -1. Holds the line."), C("c-storm", "Little Storm", 2, 2, ["charge", 2], "Reveal: +2 energy next round. Tastes like copper."),
  C("c-glacial", "Glacial", 4, 5, ["curse", 2], "Reveal: enemy cards here get -2. Whiteout cold."), C("c-rime", "Rime", 2, 3, ["alone", 3], "+3 while alone here. Frozen compass."),
  C("c-jadekeeper", "Master Lin", 4, 4, ["buff", 2], "Reveal: your other cards here get +2. Patient water."), C("c-lotus", "Lotus", 2, 2, ["grow", 1], "Gains +1 each round. Jade blossom."),
  C("c-helios", "Helios", 5, 6, ["aura", 2], "Your other cards here have +2. Noon mirror."), C("c-sandpiper", "Pippa", 1, 2, ["hop"], "Reveal: scouts your weakest other lantern."),
  C("c-horizon", "Keeper Horizon", 5, 8, ["late", 4], "+4 if played in round 5 or 6. Last lantern."), C("c-drift", "Drift", 3, 3, ["draw", 2], "Reveal: draw two cards. Message in a bottle."),
  C("c-coral_t", "Tide", 3, 4, ["buff", 1], "Reveal: your other cards here get +1. Ambergris diver."), C("c-shell_m", "Maris", 2, 2, ["handbuff", 3], "Reveal: a card in hand gets +3. Forty-two shells."),
  C("c-mirror_k", "Keeper Clara", 4, 4, ["copy"], "Reveal: gains the power of your strongest card here."), C("c-shard_b", "Fin", 2, 3, ["hop"], "Reveal: glides across the glass to your weakest lantern."),
  C("c-pumice", "Pumice", 5, 7, ["curse", 2], "Reveal: enemy cards here get -2. Volcanic forge."), C("c-spark_k", "Little Spark", 2, 3, ["grow", 1], "Gains +1 each round. Flying ember."),
  C("c-warden_w", "Warden Sol", 6, 10, ["sweep", 2], "Reveal: all enemy cards get -2. World's Edge."), C("c-star_e", "Estelle", 4, 5, ["aura", 2], "Your other cards here have +2. Porch starlight."),
  C("c-astra", "Astra", 4, 5, ["draw", 2], "Reveal: draw two cards. Aurora light."), C("c-borealis", "Borealis", 3, 4, ["alone", 3], "+3 while alone here. Spinning compass."),
  C("c-kazuha", "Kazuha", 4, 4, ["buff", 2], "Reveal: your other cards here get +2. Velvet eaves."), C("c-momo", "Momo", 2, 2, ["grow", 1], "Gains +1 each round. Nine pots of tea."),
  C("c-sable", "Sable", 3, 4, ["hop"], "Reveal: rides the canyon wind to your weakest lantern."), C("c-dune_d", "Dune", 2, 3, ["handbuff", 3], "Reveal: a card in hand gets +3. Canyon opal."),
  C("c-pyre", "Pyre", 5, 7, ["curse", 2], "Reveal: enemy cards here get -2. Spire foundry."), C("c-cinderheart", "Cinderheart", 3, 4, ["burnself", 1], "Loses 1 power each round. Flying sparks."),
  C("c-selene", "Selene", 4, 5, ["aura", 2], "Your other cards here have +2. Silver tide."), C("c-nautjr", "Nautilus Jr.", 2, 2, ["summon", 1], "Reveal: adds a Paper Fox to each other lantern."),
  C("c-vega", "Vega", 5, 6, ["copy"], "Reveal: gains the power of your strongest card here."), C("c-orion", "Orion", 3, 4, ["charge", 2], "Reveal: +2 energy next round. Fourteen stars."),
  C("c-galejr", "Gale Jr.", 3, 4, ["late", 4], "+4 if played in round 5 or 6. Squall watch."), C("c-squall", "Squall", 2, 3, ["hop"], "Reveal: hops across the storm-lily channels."),
  C("c-celeste", "Keeper Celeste", 6, 11, ["sweep", 2], "Reveal: all enemy cards get -2. Furthest cape."), C("c-aether", "Aether", 5, 6, ["aura", 2], "Your other cards here have +2. Citadel light."),
  C("c-krystal", "Krystal", 4, 5, ["curse", 2], "Reveal: enemy cards here get -2. Crystal ridge."), C("c-frostwind", "Frostwind", 3, 4, ["alone", 3], "+3 while alone here. Whiteout wind."),
  C("c-akane", "Akane", 4, 4, ["buff", 2], "Reveal: your other cards here get +2. Crimson boughs."), C("c-maple", "Maple", 2, 2, ["grow", 1], "Gains +1 each round. Steeped leaf."),
  C("c-zahir", "Zahir", 3, 4, ["hop"], "Reveal: glides across the gold dunes to your weakest lantern."), C("c-amber_d", "Amber", 2, 3, ["handbuff", 3], "Reveal: a card in hand gets +3. Desert gold."),
  C("c-vulcan", "Vulcan", 5, 8, ["curse", 2], "Reveal: enemy cards here get -2. Volcanic steel."), C("c-ember_k", "Ember", 3, 4, ["burnself", 1], "Loses 1 power each round. Bright spark."),
  C("c-nereus", "Nereus", 4, 5, ["draw", 2], "Reveal: draw two cards. Silver moon-pearl."), C("c-coralie", "Coralie", 2, 3, ["summon", 1], "Reveal: adds a Paper Fox to each other lantern."),
  C("c-barnacle_d", "Old Barnacle", 4, 6, ["copy"], "Reveal: gains the power of your strongest card here."), C("c-gulliver", "Gulliver", 3, 4, ["charge", 2], "Reveal: +2 energy next round. Lost twice."),
  C("c-nyx", "Nyx", 5, 7, ["late", 5], "+5 if played in round 5 or 6. Violet tide."), C("c-umbra", "Umbra", 3, 4, ["alone", 4], "+4 while alone here. Shadow bay."),
  C("c-nova", "Keeper Nova", 6, 12, ["sweep", 2], "Reveal: all enemy cards get -2. Starlight Terminus."), C("c-zenith", "Zenith", 5, 7, ["aura", 2], "Your other cards here have +2. Forty-nine regions."),
  C("c-lyra", "Lyra", 4, 5, ["curse", 2], "Reveal: enemy cards here get -2. Silver ridge."), C("c-glacier_k", "Glacier", 3, 4, ["alone", 3], "+3 while alone here. High pass."),
  C("c-taro", "Master Taro", 4, 4, ["buff", 2], "Reveal: your other cards here get +2. Elder bamboo."), C("c-sora", "Sora", 2, 2, ["grow", 1], "Gains +1 each round. Bamboo wind."),
  C("c-cyrus", "Cyrus", 3, 4, ["hop"], "Reveal: glides across the red cliffs to your weakest lantern."), C("c-red_d", "Red", 2, 3, ["handbuff", 3], "Reveal: a card in hand gets +3. Red dust."),
  C("c-cinderon", "Cinderon", 5, 8, ["curse", 2], "Reveal: enemy cards here get -2. Abyss foundry."), C("c-slag", "Slag", 3, 4, ["burnself", 1], "Loses 1 power each round. White-hot vent."),
  C("c-nerissa", "Nerissa", 4, 5, ["draw", 2], "Reveal: draw two cards. Dawn coral."), C("c-finley", "Finley", 2, 3, ["summon", 1], "Reveal: adds a Paper Fox to each other lantern."),
  C("c-fenris", "Fenris", 4, 6, ["copy"], "Reveal: gains the power of your strongest card here."), C("c-willow", "Willow", 3, 4, ["charge", 2], "Reveal: +2 energy next round. Mist lanterns."),
  C("c-vespera_jr", "Vespera Jr.", 5, 7, ["late", 5], "+5 if played in round 5 or 6. Violet sea."), C("c-noctis", "Noctis", 3, 4, ["alone", 4], "+4 while alone here. Night watch."),
  C("c-kael_s", "Sovereign Kael", 6, 13, ["sweep", 2], "Reveal: all enemy cards get -2. Sovereign Crown."), C("c-aurora_s", "Aurora", 5, 8, ["aura", 2], "Your other cards here have +2. Fifty-seven regions."),
  C("c-orionis", "Orionis", 4, 8, ["boost", 2], "Reveal: +2 to your other cards here. Astral Ridge."), C("c-glint", "Glint", 2, 5, ["loot", 2], "Reveal: draw 2 cards. Ice prism."),
  C("c-yume", "Yume", 4, 7, ["aura", 2], "Your other cards here have +2. Elder Sakura."), C("c-koi_n", "Koi-no-Taki", 3, 6, ["copy", 1], "Reveal: copy an ally's ability. Waterfall spirit."),
  C("c-solis", "Solis", 5, 10, ["sweep", 1], "Reveal: all enemy cards get -1. Ambergris Dunes."), C("c-sirocco", "Sirocco", 3, 6, ["shift", 1], "Reveal: +1 per ally here. Desert gale."),
  C("c-ignis_jr", "Ignis Jr.", 4, 9, ["burn", 2], "Reveal: deal 2 to the strongest enemy here. Magma Rim."), C("c-cinderling", "Cinderling", 2, 5, ["boost", 2], "Reveal: +2 to adjacent allies. Warm ember."),
  C("c-lunaire", "Lunaire", 5, 9, ["aura", 2], "Your other cards here have +2. Moon-Pearl Atoll."), C("c-tidepool", "Tidepool", 3, 6, ["loot", 1], "Reveal: draw a card. Lagoon keeper."),
  C("c-misty", "Misty", 4, 7, ["anchor", 1], "Cannot be weakened. Fog Archipelago."), C("c-reed_k", "Reed", 3, 7, ["shift", 2], "Reveal: +2 if you have another card here."),
  C("c-naut3", "Nautilus III", 5, 11, ["anchor", 1], "Cannot be weakened. Deepest Trench."), C("c-dusk", "Dusk", 4, 8, ["sweep", 1], "Reveal: all enemy cards get -1. Trench diver."),
  C("c-archon", "Archon", 6, 14, ["sweep", 2], "Reveal: all enemy cards get -2. Astral Terminus."), C("c-star_s", "Star-S", 5, 10, ["aura", 3], "Your other cards here have +3. Sixty-five regions."),
  C("c-halley", "Halley", 4, 8, ["boost", 2], "Reveal: +2 to your other cards here. Comet Peaks."), C("c-sparkle", "Sparkle", 2, 5, ["loot", 2], "Reveal: draw 2 cards. Comet prism."),
  C("c-renata", "Renata", 4, 7, ["aura", 2], "Your other cards here have +2. Lotus Heights."), C("c-petal_k", "Petal", 3, 6, ["copy", 1], "Reveal: copy an ally's ability. Terrace spirit."),
  C("c-zephyr_d", "Zephyr", 5, 10, ["sweep", 1], "Reveal: all enemy cards get -1. Saffron Dunes."), C("c-miraj", "Miraj", 3, 6, ["shift", 1], "Reveal: +1 per ally here. Desert gale."),
  C("c-hearth", "Hearth", 4, 9, ["burn", 2], "Reveal: deal 2 to the strongest enemy here. Cinder Crest."), C("c-flint", "Flint", 2, 5, ["boost", 2], "Reveal: +2 to adjacent allies. Warm ember."),
  C("c-marina_s", "Marina S.", 5, 9, ["aura", 2], "Your other cards here have +2. Starfish Atoll."), C("c-shell_k", "Shell", 3, 6, ["loot", 1], "Reveal: draw a card. Lagoon keeper."),
  C("c-bogart", "Bogart", 4, 7, ["anchor", 1], "Cannot be weakened. Reed Archipelago."), C("c-rush", "Rush", 3, 7, ["shift", 2], "Reveal: +2 if you have another card here."),
  C("c-naut4", "Nautilus IV", 5, 11, ["anchor", 1], "Cannot be weakened. Cobalt Deep."), C("c-abyss_k", "Abyss", 4, 8, ["sweep", 1], "Reveal: all enemy cards get -1. Trench diver."),
  C("c-zenith_k", "Keeper Zenith", 6, 15, ["sweep", 2], "Reveal: all enemy cards get -2. Zenith Terminus."), C("c-celestia", "Celestia", 5, 11, ["aura", 3], "Your other cards here have +3. Seventy-three regions."),
  C("c-orion_n", "Orion N.", 4, 8, ["boost", 2], "Reveal: +2 to your other cards here. Nebula Ridge."), C("c-glimmer", "Glimmer", 2, 5, ["loot", 2], "Reveal: draw 2 cards. Nebula prism."),
  C("c-ume", "Ume", 4, 7, ["aura", 2], "Your other cards here have +2. Plum Heights."), C("c-blossom_k", "Blossom", 3, 6, ["copy", 1], "Reveal: copy an ally's ability. Terrace spirit."),
  C("c-sahara", "Sahara", 5, 10, ["sweep", 1], "Reveal: all enemy cards get -1. Ochre Dunes."), C("c-gale_d", "Gale D.", 3, 6, ["shift", 1], "Reveal: +1 per ally here. Desert gale."),
  C("c-forge_p", "Master Pyre", 4, 9, ["burn", 2], "Reveal: deal 2 to the strongest enemy here. Pyre Crest."), C("c-spark_p", "Spark P.", 2, 5, ["boost", 2], "Reveal: +2 to adjacent allies. Warm ember."),
  C("c-conch", "Conch", 5, 9, ["aura", 2], "Your other cards here have +2. Shell Atoll."), C("c-pearl_s", "Pearl S.", 3, 6, ["loot", 1], "Reveal: draw a card. Lagoon keeper."),
  C("c-osier", "Osier", 4, 7, ["anchor", 1], "Cannot be weakened. Willow Archipelago."), C("c-marsh_w", "Marsh W.", 3, 7, ["shift", 2], "Reveal: +2 if you have another card here."),
  C("c-naut5", "Nautilus V", 5, 11, ["anchor", 1], "Cannot be weakened. Indigo Deep."), C("c-trench_i", "Trench", 4, 8, ["sweep", 1], "Reveal: all enemy cards get -1. Trench diver."),
  C("c-apex_k", "Keeper Apex", 6, 16, ["sweep", 2], "Reveal: all enemy cards get -2. Apex Terminus."), C("c-aurora_a", "Aurora A.", 5, 12, ["aura", 3], "Your other cards here have +3. Eighty-one regions."),
  C("c-nova_g", "Nova G.", 4, 8, ["boost", 2], "Reveal: +2 to your other cards here. Galaxy Ridge."), C("c-gleam", "Gleam", 2, 5, ["loot", 2], "Reveal: draw 2 cards. Galaxy prism."),
  C("c-fuji", "Fuji", 4, 7, ["aura", 2], "Your other cards here have +2. Wisteria Heights."), C("c-bloom_w", "Bloom", 3, 6, ["copy", 1], "Reveal: copy an ally's ability. Terrace spirit."),
  C("c-kalahari", "Kalahari", 5, 10, ["sweep", 1], "Reveal: all enemy cards get -1. Topaz Dunes."), C("c-zeph_t", "Zeph T.", 3, 6, ["shift", 1], "Reveal: +1 per ally here. Desert gale."),
  C("c-anvil_i", "Master Anvil", 4, 9, ["burn", 2], "Reveal: deal 2 to the strongest enemy here. Ignis Crest."), C("c-cinder_i", "Cinder I.", 2, 5, ["boost", 2], "Reveal: +2 to adjacent allies. Warm ember."),
  C("c-lagoon", "Lagoon", 5, 9, ["aura", 2], "Your other cards here have +2. Coral Crest Atoll."), C("c-nacre", "Nacre", 3, 6, ["loot", 1], "Reveal: draw a card. Lagoon keeper."),
  C("c-bracken", "Bracken", 4, 7, ["anchor", 1], "Cannot be weakened. Fern Archipelago."), C("c-fen_f", "Fen F.", 3, 7, ["shift", 2], "Reveal: +2 if you have another card here."),
  C("c-naut6", "Nautilus VI", 5, 11, ["anchor", 1], "Cannot be weakened. Sapphire Deep."), C("c-trench_s", "Trench S.", 4, 8, ["sweep", 1], "Reveal: all enemy cards get -1. Trench diver."),
  C("c-crown_k", "Keeper Crown", 6, 17, ["sweep", 2], "Reveal: all enemy cards get -2. Crown Terminus."), C("c-celeste_c", "Celeste C.", 5, 13, ["aura", 3], "Your other cards here have +3. Eighty-nine regions."),
  C("c-pulsar", "Pulsar", 4, 8, ["boost", 2], "Reveal: +2 to your other cards here. Quasar Ridge."), C("c-glint_q", "Glint Q.", 2, 5, ["loot", 2], "Reveal: draw 2 cards. Quasar prism."),
  C("c-tsubaki", "Tsubaki", 4, 7, ["aura", 2], "Your other cards here have +2. Camellia Heights."), C("c-petal_c", "Petal C.", 3, 6, ["copy", 1], "Reveal: copy an ally's ability. Terrace spirit."),
  C("c-dune_c", "Dune C.", 5, 10, ["sweep", 1], "Reveal: all enemy cards get -1. Citrine Dunes."), C("c-zeph_c", "Zeph C.", 3, 6, ["shift", 1], "Reveal: +1 per ally here. Desert gale."),
  C("c-ember_f", "Master Flare", 4, 9, ["burn", 2], "Reveal: deal 2 to the strongest enemy here. Flare Crest."), C("c-slag_f", "Slag F.", 2, 5, ["boost", 2], "Reveal: +2 to adjacent allies. Warm ember."),
  C("c-opal_k", "Opal K.", 5, 9, ["aura", 2], "Your other cards here have +2. Opal Atoll."), C("c-shimmer", "Shimmer", 3, 6, ["loot", 1], "Reveal: draw a card. Lagoon keeper."),
  C("c-sedge", "Sedge", 4, 7, ["anchor", 1], "Cannot be weakened. Lotus Archipelago."), C("c-marsh_l", "Marsh L.", 3, 7, ["shift", 2], "Reveal: +2 if you have another card here."),
  C("c-naut7", "Nautilus VII", 5, 11, ["anchor", 1], "Cannot be weakened. Obsidian Abyss."), C("c-trench_o", "Trench O.", 4, 8, ["sweep", 1], "Reveal: all enemy cards get -1. Trench diver."),
  C("c-eternity_k", "Keeper Eternity", 6, 18, ["sweep", 2], "Reveal: all enemy cards get -2. Eternity Terminus."), C("c-lyra_e", "Lyra E.", 5, 14, ["aura", 3], "Your other cards here have +3. Ninety-seven regions."),
  C("c-nova_r", "Nova R.", 4, 8, ["boost", 2], "Reveal: +2 to your other cards here. Nova Ridge."), C("c-frost_n", "Frost N.", 2, 5, ["loot", 2], "Reveal: draw 2 cards. Nova prism."),
  C("c-satsuki", "Satsuki", 4, 7, ["aura", 2], "Your other cards here have +2. Azalea Heights."), C("c-petal_a", "Petal A.", 3, 6, ["copy", 1], "Reveal: copy an ally's ability. Terrace spirit."),
  C("c-dune_a", "Dune A.", 5, 10, ["sweep", 1], "Reveal: all enemy cards get -1. Amberite Dunes."), C("c-zeph_a", "Zeph A.", 3, 6, ["shift", 1], "Reveal: +1 per ally here. Desert gale."),
  C("c-ember_s", "Master Solstice", 4, 9, ["burn", 2], "Reveal: deal 2 to the strongest enemy here. Solstice Crest."), C("c-slag_s", "Slag S.", 2, 5, ["boost", 2], "Reveal: +2 to adjacent allies. Warm ember."),
  C("c-nautil_k", "Nautilus K.", 5, 9, ["aura", 2], "Your other cards here have +2. Nautilus Atoll."), C("c-shimmer_n", "Shimmer N.", 3, 6, ["loot", 1], "Reveal: draw a card. Lagoon keeper."),
  C("c-fen_m", "Fen M.", 4, 7, ["anchor", 1], "Cannot be weakened. Moss Archipelago."), C("c-marsh_m", "Marsh M.", 3, 7, ["shift", 2], "Reveal: +2 if you have another card here."),
  C("c-naut8", "Nautilus VIII", 5, 11, ["anchor", 1], "Cannot be weakened. Void Abyss."), C("c-trench_v", "Trench V.", 4, 8, ["sweep", 1], "Reveal: all enemy cards get -1. Trench diver."),
  C("c-infinity_k", "Keeper Infinity", 6, 19, ["sweep", 2], "Reveal: all enemy cards get -2. Infinity Terminus."), C("c-lyra_i", "Lyra I.", 5, 15, ["aura", 3], "Your other cards here have +3. One hundred and five regions."),
  C("c-vega_p", "Vega P.", 4, 8, ["boost", 2], "Reveal: +2 to your other cards here. Pulsar Ridge."), C("c-rime_p", "Rime P.", 2, 5, ["loot", 2], "Reveal: draw 2 cards. Pulsar prism."),
  C("c-botan", "Botan", 4, 7, ["aura", 2], "Your other cards here have +2. Peony Heights."), C("c-petal_p", "Petal P.", 3, 6, ["copy", 1], "Reveal: copy an ally's ability. Terrace spirit."),
  C("c-dune_j", "Dune J.", 5, 10, ["sweep", 1], "Reveal: all enemy cards get -1. Jasper Dunes."), C("c-zeph_j", "Zeph J.", 3, 6, ["shift", 1], "Reveal: +1 per ally here. Desert gale."),
  C("c-ember_x", "Master Phoenix", 4, 9, ["burn", 2], "Reveal: deal 2 to the strongest enemy here. Phoenix Crest."), C("c-slag_x", "Slag X.", 2, 5, ["boost", 2], "Reveal: +2 to adjacent allies. Warm ember."),
  C("c-abalone_k", "Abalone K.", 5, 9, ["aura", 2], "Your other cards here have +2. Abalone Atoll."), C("c-shimmer_a", "Shimmer A.", 3, 6, ["loot", 1], "Reveal: draw a card. Lagoon keeper."),
  C("c-fen_l", "Fen L.", 4, 7, ["anchor", 1], "Cannot be weakened. Lichen Archipelago."), C("c-marsh_x", "Marsh X.", 3, 7, ["shift", 2], "Reveal: +2 if you have another card here."),
  C("c-naut9", "Nautilus IX", 5, 11, ["anchor", 1], "Cannot be weakened. Mythril Abyss."), C("c-trench_m", "Trench M.", 4, 8, ["sweep", 1], "Reveal: all enemy cards get -1. Trench diver."),
  C("c-omega_k", "Keeper Omega", 6, 20, ["sweep", 2], "Reveal: all enemy cards get -2. Omega Terminus."), C("c-lyra_o", "Lyra O.", 5, 16, ["aura", 3], "Your other cards here have +3. One hundred and thirteen regions."),
  C("c-orion_a", "Orion A.", 4, 8, ["boost", 2], "Reveal: +2 to your other cards here. Aether Ridge."), C("c-rime_a", "Rime A.", 2, 5, ["loot", 2], "Reveal: draw 2 cards. Aether prism."),
  C("c-mokuren", "Mokuren", 4, 7, ["aura", 2], "Your other cards here have +2. Magnolia Heights."), C("c-petal_m", "Petal M.", 3, 6, ["copy", 1], "Reveal: copy an ally's ability. Terrace spirit."),
  C("c-dune_r", "Dune R.", 5, 10, ["sweep", 1], "Reveal: all enemy cards get -1. Carnelian Dunes."), C("c-zeph_r", "Zeph R.", 3, 6, ["shift", 1], "Reveal: +1 per ally here. Desert gale."),
  C("c-ember_v", "Master Supernova", 4, 9, ["burn", 2], "Reveal: deal 2 to the strongest enemy here. Supernova Crest."), C("c-slag_v", "Slag V.", 2, 5, ["boost", 2], "Reveal: +2 to adjacent allies. Warm ember."),
  C("c-cowrie_k", "Cowrie K.", 5, 9, ["aura", 2], "Your other cards here have +2. Cowrie Atoll."), C("c-shimmer_c", "Shimmer C.", 3, 6, ["loot", 1], "Reveal: draw a card. Lagoon keeper."),
  C("c-fen_s", "Fen S.", 4, 7, ["anchor", 1], "Cannot be weakened. Sedge Archipelago."), C("c-marsh_s", "Marsh S.", 3, 7, ["shift", 2], "Reveal: +2 if you have another card here."),
  C("c-naut10", "Nautilus X", 5, 11, ["anchor", 1], "Cannot be weakened. Amethyst Abyss."), C("c-trench_a", "Trench A.", 4, 8, ["sweep", 1], "Reveal: all enemy cards get -1. Trench diver."),
  C("c-cosmos_k", "Keeper Cosmos", 6, 21, ["sweep", 2], "Reveal: all enemy cards get -2. Cosmos Terminus."), C("c-lyra_c", "Lyra C.", 5, 17, ["aura", 3], "Your other cards here have +3. One hundred and twenty-one regions."),
  C("c-orion_h", "Orion H.", 4, 8, ["boost", 2], "Reveal: +2 to your other cards here. Halo Ridge."), C("c-rime_h", "Rime H.", 2, 5, ["loot", 2], "Reveal: draw 2 cards. Halo prism."),
  C("c-ran", "Ran", 4, 7, ["aura", 2], "Your other cards here have +2. Orchid Heights."), C("c-petal_o", "Petal O.", 3, 6, ["copy", 1], "Reveal: copy an ally's ability. Terrace spirit."),
  C("c-dune_b", "Dune B.", 5, 10, ["sweep", 1], "Reveal: all enemy cards get -1. Beryl Dunes."), C("c-zeph_b", "Zeph B.", 3, 6, ["shift", 1], "Reveal: +1 per ally here. Desert gale."),
  C("c-ember_r", "Master Radiance", 4, 9, ["burn", 2], "Reveal: deal 2 to the strongest enemy here. Radiance Crest."), C("c-slag_r", "Slag R.", 2, 5, ["boost", 2], "Reveal: +2 to adjacent allies. Warm ember."),
  C("c-triton_k", "Triton K.", 5, 9, ["aura", 2], "Your other cards here have +2. Triton Atoll."), C("c-shimmer_t", "Shimmer T.", 3, 6, ["loot", 1], "Reveal: draw a card. Lagoon keeper."),
  C("c-fen_k", "Fen K.", 4, 7, ["anchor", 1], "Cannot be weakened. Kelp Outer Archipelago."), C("c-marsh_k", "Marsh K.", 3, 7, ["shift", 2], "Reveal: +2 if you have another card here."),
  C("c-naut11", "Nautilus XI", 5, 11, ["anchor", 1], "Cannot be weakened. Diamond Abyss."), C("c-trench_d", "Trench D.", 4, 8, ["sweep", 1], "Reveal: all enemy cards get -1. Trench diver."),
  C("c-genesis_k", "Keeper Genesis", 6, 22, ["sweep", 2], "Reveal: all enemy cards get -2. Genesis Terminus."), C("c-lyra_g", "Lyra G.", 5, 18, ["aura", 3], "Your other cards here have +3. One hundred and twenty-nine regions."),
  C("c-orion_s", "Orion S.", 4, 8, ["boost", 2], "Reveal: +2 to your other cards here. Solaris Ridge."), C("c-rime_s", "Rime S.", 2, 5, ["loot", 2], "Reveal: draw 2 cards. Solaris prism."),
  C("c-ayame", "Ayame", 4, 7, ["aura", 2], "Your other cards here have +2. Iris Heights."), C("c-petal_i", "Petal I.", 3, 6, ["copy", 1], "Reveal: copy an ally's ability. Terrace spirit."),
  C("c-dune_g", "Dune G.", 5, 10, ["sweep", 1], "Reveal: all enemy cards get -1. Garnet Dunes."), C("c-zeph_g", "Zeph G.", 3, 6, ["shift", 1], "Reveal: +1 per ally here. Desert gale."),
  C("c-ember_e", "Master Eclipse", 4, 9, ["burn", 2], "Reveal: deal 2 to the strongest enemy here. Eclipse Crest."), C("c-slag_e", "Slag E.", 2, 5, ["boost", 2], "Reveal: +2 to adjacent allies. Warm ember."),
  C("c-scallop_k", "Scallop K.", 5, 9, ["aura", 2], "Your other cards here have +2. Scallop Atoll."), C("c-shimmer_s", "Shimmer S.", 3, 6, ["loot", 1], "Reveal: draw a card. Lagoon keeper."),
  C("c-fen_r", "Fen R.", 4, 7, ["anchor", 1], "Cannot be weakened. Rush Archipelago."), C("c-marsh_r", "Marsh R.", 3, 7, ["shift", 2], "Reveal: +2 if you have another card here."),
  C("c-naut12", "Nautilus XII", 5, 11, ["anchor", 1], "Cannot be weakened. Quartz Abyss."), C("c-trench_q", "Trench Q.", 4, 8, ["sweep", 1], "Reveal: all enemy cards get -1. Trench diver."),
  C("c-paragon_k", "Keeper Paragon", 6, 23, ["sweep", 2], "Reveal: all enemy cards get -2. Paragon Terminus."), C("c-lyra_p", "Lyra P.", 5, 19, ["aura", 3], "Your other cards here have +3. One hundred and thirty-seven regions."),
  C("c-orion_m", "Orion M.", 4, 8, ["boost", 2], "Reveal: +2 to your other cards here. Meridian Ridge."), C("c-rime_m", "Rime M.", 2, 5, ["loot", 2], "Reveal: draw 2 cards. Meridian prism."),
  C("c-ajisai", "Ajisai", 4, 7, ["aura", 2], "Your other cards here have +2. Hydrangea Heights."), C("c-petal_h", "Petal H.", 3, 6, ["copy", 1], "Reveal: copy an ally's ability. Terrace spirit."),
  C("c-dune_o", "Dune O.", 5, 10, ["sweep", 1], "Reveal: all enemy cards get -1. Onyx Dunes."), C("c-zeph_o", "Zeph O.", 3, 6, ["shift", 1], "Reveal: +1 per ally here. Desert gale."),
  C("c-ember_m", "Master Meteor", 4, 9, ["burn", 2], "Reveal: deal 2 to the strongest enemy here. Meteor Crest."), C("c-slag_m", "Slag M.", 2, 5, ["boost", 2], "Reveal: +2 to adjacent allies. Warm ember."),
  C("c-turban_k", "Turban K.", 5, 9, ["aura", 2], "Your other cards here have +2. Turban Atoll."), C("c-shimmer_u", "Shimmer U.", 3, 6, ["loot", 1], "Reveal: draw a card. Lagoon keeper."),
  C("c-fen_c", "Fen C.", 4, 7, ["anchor", 1], "Cannot be weakened. Clover Archipelago."), C("c-marsh_c", "Marsh C.", 3, 7, ["shift", 2], "Reveal: +2 if you have another card here."),
  C("c-naut13", "Nautilus XIII", 5, 11, ["anchor", 1], "Cannot be weakened. Peridot Abyss."), C("c-trench_p", "Trench P.", 4, 8, ["sweep", 1], "Reveal: all enemy cards get -1. Trench diver."),
  C("c-empyrean_k", "Keeper Empyrean", 6, 24, ["sweep", 2], "Reveal: all enemy cards get -2. Empyrean Terminus."), C("c-lyra_m", "Lyra M.", 5, 20, ["aura", 3], "Your other cards here have +3. One hundred and forty-five regions."),
  C("c-orion_f", "Orion F.", 4, 8, ["boost", 2], "Reveal: +2 to your other cards here. Seraph Ridge."), C("c-rime_f", "Rime F.", 2, 5, ["loot", 2], "Reveal: draw 2 cards. Seraph prism."),
  C("c-kuchinashi", "Kuchinashi", 4, 7, ["aura", 2], "Your other cards here have +2. Gardenia Heights."), C("c-petal_g", "Petal G.", 3, 6, ["copy", 1], "Reveal: copy an ally's ability. Terrace spirit."),
  C("c-dune_p", "Dune P.", 5, 10, ["sweep", 1], "Reveal: all enemy cards get -1. Spinel Dunes."), C("c-zeph_p", "Zeph P.", 3, 6, ["shift", 1], "Reveal: +1 per ally here. Desert gale."),
  C("c-ember_a", "Master Apogee", 4, 9, ["burn", 2], "Reveal: deal 2 to the strongest enemy here. Apogee Crest."), C("c-slag_a", "Slag A.", 2, 5, ["boost", 2], "Reveal: +2 to adjacent allies. Warm ember."),
  C("c-limpet_k", "Limpet K.", 5, 9, ["aura", 2], "Your other cards here have +2. Limpet Atoll."), C("c-shimmer_l", "Shimmer L.", 3, 6, ["loot", 1], "Reveal: draw a card. Lagoon keeper."),
  C("c-fen_t", "Fen T.", 4, 7, ["anchor", 1], "Cannot be weakened. Cattail Archipelago."), C("c-marsh_t", "Marsh T.", 3, 7, ["shift", 2], "Reveal: +2 if you have another card here."),
  C("c-naut14", "Nautilus XIV", 5, 11, ["anchor", 1], "Cannot be weakened. Zircon Abyss."), C("c-trench_z", "Trench Z.", 4, 8, ["sweep", 1], "Reveal: all enemy cards get -1. Trench diver."),
  C("c-elysian_k", "Keeper Elysian", 6, 25, ["sweep", 2], "Reveal: all enemy cards get -2. Elysian Terminus."), C("c-lyra_y", "Lyra Y.", 5, 21, ["aura", 3], "Your other cards here have +3. One hundred and fifty-three regions."),
  C("c-yuki_bw", "Yuki Tanaka", 4, 5, ["sweep", 2], "Reveal: all enemy cards get -2. Mortality Services."), C("c-reaper_bw", "Grim Reaper", 5, 8, ["curse", 3], "Reveal: enemy cards here get -3. Nine to never."),
  C("c-lux_bw", "Lux", 4, 5, ["aura", 2], "Your other cards here have +2. Panopticon."), C("c-velvette_bw", "Velvette", 3, 4, ["steal", 2], "Reveal: takes 2 power from the strongest enemy card here."),
  C("c-hero_bw", "Captain Hero", 3, 5, ["burnself", 1], "Loses 1 power each round. Left pec."), C("c-kevin_bw", "Kevin", 2, 2, ["hop"], "Reveal: drifts in zero-G to your weakest other lantern."),
  C("c-imani_bw", "Imani", 4, 6, ["draw", 2], "Reveal: draw two cards. One leaf."), C("c-simone_bw", "Simone", 5, 7, ["buff", 2], "Reveal: your other cards here get +2. Meridian Sector 4."),
  C("c-biscuit_bw", "Biscuit", 3, 4, ["summon", 1], "Reveal: adds a Paper Fox to each other lantern. Eight legs."), C("c-quorum_bw", "Trustee Duck", 3, 4, ["late", 4], "+4 if played in round 5 or 6. Quorum met."),
  C("c-marigold", "Marigold", 3, 3, ["curse", 1], "Reveal: enemy cards here get -1. She counts the butterflies out loud."), C("c-glasswing", "The Glasswing", 5, 5, ["fragile", 2], "-2 if there's an enemy card here. Clear as window-glass."),
  // Winterfest-carnival wave: Marigold's butterflies, Lantern Carnival folk, the Night Siege's ward, and one well-insulated bird.
  C("c-flit", "Marigold's Butterflies", 2, 3, ["summon", 1], "Reveal: a butterfly settles on each other lantern. The count is ruined."), C("c-glassmoth", "Glasswing Moth", 2, 5, ["fragile", 3], "-3 if there's an enemy card here. Ten percent moth, ninety percent window."),
  C("c-monarch", "The Monarch", 3, 4, ["late", 4], "+4 if played in round 5 or 6. It arrives with the last warm day."), C("c-barker", "Barker Pin", 3, 4, ["steal", 2], "Reveal: takes 2 power from the strongest enemy card here. Two tickets a ring."),
  C("c-fortuna", "Madam Fortuna", 4, 5, ["draw", 2], "Reveal: draw two cards. She never lies, but she does ramble."), C("c-wardbeacon", "The Ward Beacon", 4, 5, ["aura", 2], "Your other cards here have +2. The night checks its watch and moves on."),
  C("c-ptarmigan", "Blizzard Ptarmigan", 2, 3, ["alone", 3], "+3 while alone here. It naps through the whole blizzard."), C("c-wassail", "Wassail Server", 3, 3, ["buff", 2], "Reveal: your other cards here get +2. Served before their patience melts."),
  C("c-sera", "Sera Vale", 3, 4, ["buff", 2], "Reveal: your other cards here get +2. Line Seven."), C("c-vesperthorne", "Vesper Thorne", 4, 6, ["hop"], "Reveal: flies to your weakest other lantern. Gold-seamed wings."), C("c-minapark", "Mina Park", 2, 3, ["draw", 1], "Reveal: draw a card. Bottled lightning."),
  C("c-mott", "Mott", 3, 4, ["charge", 1], "Reveal: +1 energy next round. Ferryman of Moonwake Bay."), C("c-gault", "Gault", 3, 5, ["draw", 1], "Reveal: draw a card. Sound Salvage Company."), C("c-tilda", "Tilda", 2, 3, ["late", 3], "+3 if played in round 5 or 6. Next week's broadcast."),
  C("c-master_indigo", "Master Indigo", 4, 5, ["aura", 2], "Your other cards here have +2. The Fourteenth Color."), C("c-hengist", "Hengist", 3, 4, ["handbuff", 2], "Reveal: a card in hand gets +2. Harmony interest."), C("c-judge_bahomet", "Judge Bahomet", 4, 6, ["curse", 2], "Reveal: enemy cards here get -2. Case dismissed."),
  C("c-plum_badger", "Plum Badger", 2, 3, ["buff", 2], "Reveal: your other cards here get +2. Apology sourdough."), C("c-iona_fenn", "Iona Fenn", 3, 4, ["grow", 2], "Gains +2 at the end of each round. Cradle Bay Tidewriter."), C("c-ambrose_vell", "Ambrose Vell", 3, 4, ["steal", 1], "Reveal: takes 1 power from the strongest enemy card here. Office of Coasts."),
  C("c-calypso_cruise", "Calypso (All-Inclusive)", 5, 7, ["eat", 3], "Reveal: eats your weakest other card here and gains its power +3. Four thousand passengers."), C("c-calypso_afterparty", "Calypso (Afterparty)", 4, 6, ["aura", 2], "Your other cards here have +2. Zero character growth at the 24-hour diner."),
  C("c-ie_press", "Proof-Runner Mara", 3, 4, ["buff", 2], "Reveal: your other cards here get +2. Hot lead & matchbooks."),
  C("c-ot_kettle", "Hostess Hana (Orbit)", 4, 5, ["aura", 2], "Your other cards here have +2. Jasmine above clouds."),
  C("c-bb_clinic", "Neighbor Mina (4B)", 2, 3, ["draw", 1], "Reveal: draw a card. Answers late knocks."),
  C("c-ss2_light", "Watchman Orin (Still Sea)", 4, 6, ["anchor", 1], "Cannot be weakened. Paused tide sentinel."),
  C("c-rs_runner", "Runner Mira (Riverstone)", 3, 4, ["hop"], "Reveal: glides to your weakest other lantern."),
  C("c-ut_studio", "Vocalist Mei (Channel 5)", 4, 5, ["steal", 2], "Reveal: takes 2 power from the strongest enemy card here."),
  C("c-sw_jonas", "Concierge Jonas (Suite 7)", 3, 4, ["handbuff", 3], "Reveal: a card in hand gets +3. Seven shutters."),
  C("c-co_tamsin", "Orchardist Tamsin", 2, 3, ["grow", 2], "Gains +2 at the end of each round. Brass pears."),
  C("c-rt_faye", "Detective Faye (Thread)", 4, 5, ["curse", 2], "Reveal: enemy cards here get -2. Pins receipts."),
  C("c-mt_bram", "Docent Bram (Tomorrows)", 4, 5, ["late", 4], "+4 if played in round 5 or 6. Glass vitrine."),
  C("c-sg_mariner", "Diver Toma (Sunken Signal)", 3, 4, ["charge", 2], "Reveal: +2 energy next round. Silt cable."),
  C("c-pc_ringmaster", "Pippin (Paper Circus)", 3, 4, ["summon", 1], "Reveal: adds a Paper Fox to each other lantern."),
];
export const TOKEN = C("token", "Paper Fox", 0, 1, null, "A folded fox.", "thing");
export const ALL_CARDS = [...COMMONS, ...SIGNATURES, TOKEN];
export const EXTRA_CARDS = [];
export const registerCards = (list) => { for (const c of list || []) if (!ALL_CARDS.some((x) => x.id === c.id)) { ALL_CARDS.push(c); EXTRA_CARDS.push(c); } };
export const card = (id) => ALL_CARDS.find((c) => c.id === id);
export const NPC_CARD = Object.fromEntries(SIGNATURES.map((c) => [{ "c-puffin": "puffin", "c-artist": "artist" }[c.id] || c.id.slice(2), c.id]));
export const STARTER = ["cub", "cub", "moth", "wick", "heron", "courier", "lamplighter", "thief", "badger", "choir", "stag", "bonfire"];
export const DECK = 12;
// Each lantern has its own rule, revealed one per round.
export const LANTERNS = [
  ["plain", "Plain Lantern", "No special rule."],
  ["frost", "Frost Lantern", "Cards here have -1."],
  ["fox", "Foxfire Lantern", "Cards here have +1."],
  ["tiny", "Little Shrine", "Cards costing 2 or less have +2."],
  ["high", "High Post", "Cards costing 4 or more have +3."],
  ["narrow", "Narrow Bridge", "Only 2 cards each."],
  ["well", "Wishing Well", "Playing here draws a card."],
  ["market", "Night Market", "+1 energy next round for playing here."],
  ["hush", "Hush Wood", "Reveal effects don't work here."],
  ["beast", "Wild Lantern", "Beasts have +2."],
  ["vault", "Gilded Vault", "Cards costing 3 have +2."],
  ["echo", "Echo Cavern", "Cards with effects have +1."],
  ["void", "Abyssal Trench", "Cards here have -2."],
  ["meridian", "Meridian Core", "All cards here gain +1 each round."],
  ["tavern", "Tavern Lantern", "Cards costing 3 or less have +2."],
  ["mirror", "Mirror Pond", "Cards here have +2 if you have 2+ cards here."],
  ["forge", "Ember Forge", "Cards played here gain +2 power."],
  ["shrine", "Kitsune Shrine", "Summons a Paper Fox for both sides when lit."],
  ["tide", "Moonwake Tide", "Odd-cost cards have +2."],
  ["velvet", "Velvet Stage", "Reveal effects trigger twice here."],
  ["even", "Orbital Teahouse", "Even-cost cards have +2."],
  ["thing", "Clockwork Press", "Thing cards have +2."],
  ["folk", "Bluebell Parlor", "Folk cards have +2."],
  ["quiet", "Sleeping Sea", "Cards costing 1 or 5 have +2."],
  ["alpine", "Riverstone Bridge", "Cards here have +2 while alone."],
  ["studio", "Undertone Studio", "Cards costing 4+ have +2."],
];
export const FX_META = {
  draw: { tag: "Draw", tone: "sky" },
  loot: { tag: "Draw", tone: "sky" },
  buff: { tag: "Rally", tone: "gold" },
  boost: { tag: "Rally", tone: "gold" },
  aura: { tag: "Aura", tone: "cyan" },
  curse: { tag: "Curse", tone: "rose" },
  sweep: { tag: "Sweep", tone: "rose" },
  steal: { tag: "Steal", tone: "rose" },
  burn: { tag: "Burn", tone: "rose" },
  handbuff: { tag: "Forge", tone: "gold" },
  charge: { tag: "Energy", tone: "sky" },
  slow: { tag: "Heavy", tone: "slate" },
  summon: { tag: "Swarm", tone: "jade" },
  hop: { tag: "Scout", tone: "violet" },
  shift: { tag: "Shift", tone: "violet" },
  copy: { tag: "Mirror", tone: "violet" },
  eat: { tag: "Devour", tone: "amber" },
  grow: { tag: "Grow", tone: "jade" },
  burnself: { tag: "Fading", tone: "slate" },
  alone: { tag: "Solo", tone: "amber" },
  late: { tag: "Finale", tone: "gold" },
  fragile: { tag: "Fragile", tone: "slate" },
  perfriend: { tag: "Pack", tone: "jade" },
  anchor: { tag: "Anchor", tone: "cyan" },
};
export const fxMeta = (d) => (d?.fx ? FX_META[d.fx[0]] || { tag: "Effect", tone: "gold" } : { tag: "Vanilla", tone: "slate" });
export const cardRarity = (d) => (!d ? "common" : d.id === "token" ? "token" : d.id.startsWith("u-") ? "custom" : d.id.startsWith("c-") ? "signature" : "common");
const rng = (m) => { m.seed = (m.seed + 0x6D2B79F5) | 0; let x = Math.imul(m.seed ^ (m.seed >>> 15), 1 | m.seed); x ^= x + Math.imul(x ^ (x >>> 7), 61 | x); return ((x ^ (x >>> 14)) >>> 0) / 4294967296; };
const shuffle = (m, l) => { const a = [...l]; for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rng(m) * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const handicap = (m) => (m.skill < .3 ? 1 : m.skill < .5 ? m.round % 2 : m.skill < .6 && m.round <= 3 ? 1 : 0);
const other = (s) => (s === "me" ? "foe" : "me");
let uid = 1;
const inst = (id) => ({ u: uid++, id, bonus: 0, pow: 0, round: 0 });
export const BOONS = [
  { id: "energy", name: "Kindled Wick", desc: "+1 Energy in Round 1." },
  { id: "draw", name: "Full Satchel", desc: "Start with +1 extra card in hand." },
  { id: "beast", name: "Wild Spirit", desc: "Your Beasts have +1 Power." },
  { id: "folk", name: "Village Pact", desc: "Your Folk have +1 Power." },
  { id: "thing", name: "Craftsman's Oil", desc: "Your Things have +1 Power." },
  { id: "forge", name: "Ember Spark", desc: "Every card you play gains +1 Power." },
];
export function newMatch(myDeck, foeDeck, seed = Date.now() & 0x7fffffff, skill = .6, opts = {}) {
  const m = { seed, skill, round: 1, phase: "plan", lanes: [], me: {}, foe: {}, queue: [], pending: [], log: [], winner: null, mulliganed: false, stakes: 1, boon: opts.boon || "", first: rng({ seed }) < .5 ? "me" : "foe" };
  const pool = shuffle(m, LANTERNS.slice(1)).slice(0, 3);
  m.lanes = pool.map((l, i) => ({ type: l[0], shown: i === 0, me: [], foe: [] }));
  for (const [s, d] of [["me", myDeck], ["foe", foeDeck]]) {
    const deck = shuffle(m, d).map(inst);
    m[s] = { deck, hand: deck.splice(0, 3), energy: 1 + (s === "me" && m.boon === "energy" ? 1 : 0), extra: 0, used: 0 };
  }
  draw(m, "me", m.boon === "draw" ? 2 : 1);
  draw(m, "foe");
  if (m.lanes[0].type === "shrine") summonShrine(m, 0);
  return m;
}
function summonShrine(m, i) {
  for (const s of ["me", "foe"]) {
    if (m.lanes[i][s].length < limit(m, i)) {
      const t = inst("token");
      t.round = m.round;
      m.lanes[i][s].push(t);
    }
  }
}
export function mulligan(m, indices = null) {
  if (m.phase !== "plan" || m.round !== 1 || m.mulliganed || queued(m, "me").length) return false;
  const p = m.me;
  const pick = Array.isArray(indices) && indices.length ? [...new Set(indices)].filter((i) => i >= 0 && i < p.hand.length) : p.hand.map((_, i) => i);
  if (!pick.length || p.deck.length < 1) return false;
  const kept = [];
  const returned = [];
  p.hand.forEach((c, i) => (pick.includes(i) ? returned : kept).push(c));
  p.hand = kept;
  const need = Math.min(returned.length, p.deck.length);
  for (let i = 0; i < need; i++) p.hand.push(p.deck.shift());
  p.deck.push(...returned);
  p.deck = shuffle(m, p.deck);
  while (p.hand.length < 4 && p.deck.length) p.hand.push(p.deck.shift());
  m.mulliganed = true;
  return true;
}
function draw(m, s, n = 1) { for (let i = 0; i < n; i++) { const p = m[s]; if (p.deck.length && p.hand.length < 7) p.hand.push(p.deck.shift()); } }
const lt = (m, i) => (m.lanes[i].shown ? m.lanes[i].type : "plain");
export function powerBreakdown(m, c, i, s, opts = {}) {
  const d = card(c.id), L = m.lanes[i], mine = opts.mine || L[s], foes = opts.foes || L[other(s)], rd = c.round || opts.round || m.round;
  const out = [{ label: "Base", delta: d.power }];
  if (c.bonus) out.push({ label: "Effects", delta: c.bonus });
  const t = lt(m, i);
  if (!c.anchored && t === "frost") out.push({ label: "Frost Lantern", delta: -1 });
  if (!c.anchored && t === "void") out.push({ label: "Abyssal Trench", delta: -2 });
  if (t === "fox") out.push({ label: "Foxfire Lantern", delta: 1 });
  if (t === "tiny" && d.cost <= 2) out.push({ label: "Little Shrine", delta: 2 });
  if (t === "vault" && d.cost === 3) out.push({ label: "Gilded Vault", delta: 2 });
  if (t === "tavern" && d.cost <= 3) out.push({ label: "Tavern Lantern", delta: 2 });
  if (t === "high" && d.cost >= 4) out.push({ label: "High Post", delta: 3 });
  if (t === "beast" && d.kind === "beast") out.push({ label: "Wild Lantern", delta: 2 });
  if (t === "echo" && d.fx) out.push({ label: "Echo Cavern", delta: 1 });
  if (t === "mirror" && mine.length >= 2) out.push({ label: "Mirror Pond", delta: 2 });
  if (t === "tide" && d.cost % 2 === 1) out.push({ label: "Moonwake Tide", delta: 2 });
  if (t === "even" && d.cost % 2 === 0) out.push({ label: "Orbital Teahouse", delta: 2 });
  if (t === "thing" && d.kind === "thing") out.push({ label: "Clockwork Press", delta: 2 });
  if (t === "folk" && d.kind === "folk") out.push({ label: "Bluebell Parlor", delta: 2 });
  if (t === "quiet" && (d.cost === 1 || d.cost === 5)) out.push({ label: "Sleeping Sea", delta: 2 });
  if (t === "alpine" && mine.length === 1) out.push({ label: "Riverstone Bridge", delta: 2 });
  if (t === "studio" && d.cost >= 4) out.push({ label: "Undertone Studio", delta: 2 });
  if (s === "me" && m.boon && m.boon === d.kind) out.push({ label: "Gauntlet Boon", delta: 1 });
  const fx = d.fx;
  if (fx) {
    if (fx[0] === "alone" && mine.length === 1) out.push({ label: "Solo bonus", delta: fx[1] });
    if (fx[0] === "late" && rd >= 5) out.push({ label: "Finale bonus", delta: fx[1] });
    if (!c.anchored && fx[0] === "fragile" && foes.length) out.push({ label: "Fragile", delta: -fx[1] });
    if (fx[0] === "perfriend" && mine.length > 1) out.push({ label: "Pack bonus", delta: (mine.length - 1) * fx[1] });
  }
  for (const o of mine) if (o !== c && card(o.id).fx?.[0] === "aura") out.push({ label: card(o.id).name, delta: card(o.id).fx[1] });
  return out;
}
export function basePower(m, c, i, s) {
  const d = card(c.id), L = m.lanes[i], mine = L[s], foes = L[other(s)];
  let n = d.power + c.bonus;
  const t = lt(m, i);
  if (!c.anchored && t === "frost") n -= 1;
  if (!c.anchored && t === "void") n -= 2;
  if (t === "fox") n += 1;
  if (t === "tiny" && d.cost <= 2) n += 2;
  if (t === "vault" && d.cost === 3) n += 2;
  if (t === "tavern" && d.cost <= 3) n += 2;
  if (t === "high" && d.cost >= 4) n += 3;
  if (t === "beast" && d.kind === "beast") n += 2;
  if (t === "echo" && d.fx) n += 1;
  if (t === "mirror" && mine.length >= 2) n += 2;
  if (t === "tide" && d.cost % 2 === 1) n += 2;
  if (t === "even" && d.cost % 2 === 0) n += 2;
  if (t === "thing" && d.kind === "thing") n += 2;
  if (t === "folk" && d.kind === "folk") n += 2;
  if (t === "quiet" && (d.cost === 1 || d.cost === 5)) n += 2;
  if (t === "alpine" && mine.length === 1) n += 2;
  if (t === "studio" && d.cost >= 4) n += 2;
  if (s === "me" && m.boon && m.boon === d.kind) n += 1;
  const fx = d.fx;
  if (fx) {
    if (fx[0] === "alone" && mine.length === 1) n += fx[1];
    if (fx[0] === "late" && c.round >= 5) n += fx[1];
    if (!c.anchored && fx[0] === "fragile" && foes.length) n -= fx[1];
    if (fx[0] === "perfriend") n += (mine.length - 1) * fx[1];
  }
  for (const o of mine) if (o !== c && card(o.id).fx?.[0] === "aura") n += card(o.id).fx[1];
  return n;
}
export function projectedCardPower(m, c, i, s = "me", extraList = null) {
  const L = m.lanes[i];
  const qCards = extraList || queued(m, s).filter((q) => q.lane === i).map((q) => q.c);
  const mine = [...L[s], ...qCards.filter((x) => !L[s].includes(x))];
  if (!mine.includes(c)) mine.push(c);
  const bd = powerBreakdown(m, c, i, s, { mine, foes: L[other(s)], round: m.round });
  let total = bd.reduce((a, b) => a + b.delta, 0);
  if (lt(m, i) === "forge" && !L[s].includes(c)) total += 2;
  return total;
}
export function projectedLaneTotal(m, i, s = "me") {
  const L = m.lanes[i];
  const qCards = queued(m, s).filter((q) => q.lane === i).map((q) => q.c);
  const mine = [...L[s], ...qCards];
  return mine.reduce((a, c) => a + projectedCardPower(m, c, i, s, qCards), 0);
}
export function initiative(m) {
  let a = 0, b = 0, ta = 0, tb = 0;
  for (let i = 0; i < 3; i++) {
    const x = laneTotal(m, i, "me"), y = laneTotal(m, i, "foe");
    ta += x; tb += y;
    if (x > y) a++; else if (y > x) b++;
  }
  if (a !== b) return a > b ? "me" : "foe";
  if (ta !== tb) return ta > tb ? "me" : "foe";
  return m.first || "me";
}
export const laneTotal = (m, i, s) => m.lanes[i][s].reduce((a, c) => a + basePower(m, c, i, s), 0);
export const limit = (m, i) => (lt(m, i) === "narrow" ? 2 : 4);
const queued = (m, s) => m.queue.filter((q) => q.s === s);
export const energyLeft = (m, s = "me") => m[s].energy - queued(m, s).reduce((a, q) => a + card(q.c.id).cost, 0);
export const canPlay = (m, s, c, i) => m.phase === "plan" && card(c.id).cost <= energyLeft(m, s) && m.lanes[i][s].length + queued(m, s).filter((q) => q.lane === i).length < limit(m, i);
export function queuePlay(m, c, i, s = "me") { if (!canPlay(m, s, c, i)) return false; const p = m[s]; p.hand = p.hand.filter((x) => x !== c); m.queue.push({ s, c, lane: i }); return true; }
export function unqueue(m, c) { const q = m.queue.find((x) => x.c === c && x.s === "me"); if (!q || m.phase !== "plan") return false; m.queue = m.queue.filter((x) => x !== q); m.me.hand.push(c); return true; }
function ai(m) {
  const p = m.foe, skill = m.skill;
  for (let g = 0; g < 8; g++) {
    const opts = p.hand.filter((c) => card(c.id).cost <= energyLeft(m, "foe")).sort((a, b) => card(b.id).cost - card(a.id).cost);
    let best = null, bs = -1e9;
    for (const c of opts) {
      const d = card(c.id);
      for (let i = 0; i < 3; i++) {
        if (!canPlay(m, "foe", c, i)) continue;
        const foeQ = queued(m, "foe").filter((q) => q.lane === i).map((q) => q.c);
        const mineCount = m.lanes[i].foe.length + foeQ.length;
        const yoursCount = m.lanes[i].me.length;
        const mine = laneTotal(m, i, "foe") + foeQ.reduce((a, q) => a + card(q.id).power + q.bonus, 0);
        const yours = laneTotal(m, i, "me");
        const gap = yours - mine;
        let v = d.power + c.bonus + d.cost * 1.1;
        // Lane contest scoring: focus on contested or close lanes, avoid overkilling
        if (gap >= -2 && gap <= 8) v += 4.5;
        else if (gap > 14) v -= 4;
        else if (gap < -10) v -= 4.5;
        const t = lt(m, i);
        if (t === "fox") v += 1;
        if (t === "frost") v -= 1.2;
        if (t === "void") v -= 2.2;
        if (t === "forge") v += 2;
        if (t === "tiny" && d.cost <= 2) v += 2;
        if (t === "vault" && d.cost === 3) v += 2;
        if (t === "tavern" && d.cost <= 3) v += 2;
        if (t === "high" && d.cost >= 4) v += 3;
        if (t === "beast" && d.kind === "beast") v += 2;
        if (t === "echo" && d.fx) v += 1;
        if (t === "mirror" && mineCount >= 1) v += 2;
        if (t === "tide" && d.cost % 2 === 1) v += 2;
        if (t === "even" && d.cost % 2 === 0) v += 2;
        if (t === "thing" && d.kind === "thing") v += 2;
        if (t === "folk" && d.kind === "folk") v += 2;
        if (t === "quiet" && (d.cost === 1 || d.cost === 5)) v += 2;
        if (t === "alpine" && mineCount === 0) v += 2;
        if (t === "studio" && d.cost >= 4) v += 2;
        const f = d.fx;
        if (f && t !== "hush") {
          const mult = t === "velvet" ? 2 : 1;
          if (f[0] === "alone") v += mineCount === 0 ? f[1] : -f[1];
          if (f[0] === "fragile" && yoursCount > 0) v -= f[1];
          if (f[0] === "curse" && yoursCount > 0) v += f[1] * Math.min(3, yoursCount) * mult;
          if ((f[0] === "buff" || f[0] === "boost") && mineCount > 0) v += f[1] * mineCount * mult;
          if (f[0] === "aura" && mineCount > 0) v += f[1] * mineCount;
          if (f[0] === "sweep") v += f[1] * m.lanes.reduce((a, l) => a + l.me.length, 0) * 0.7 * mult;
          if (f[0] === "steal" && yoursCount > 0) v += f[1] * 2 * mult;
          if (f[0] === "burn" && yoursCount > 0) v += f[1] * mult;
          if (f[0] === "draw" || f[0] === "loot") v += (m.round <= 4 ? 2.2 : 0.8) * mult;
          if (f[0] === "charge") v += (m.round <= 4 ? 2.5 : 0) * mult;
          if (f[0] === "grow") v += (6 - m.round) * f[1] * 0.7;
          if (f[0] === "late") v += m.round >= 5 ? f[1] : -2;
          if (f[0] === "perfriend") v += mineCount * f[1];
          if (f[0] === "eat" && mineCount === 0) v -= 2;
        }
        v += (rng(m) - .5) * (1 - skill) * 12;
        if (v > bs) { bs = v; best = [c, i]; }
      }
    }
    if (!best) break;
    if (rng(m) > .62 + skill * .45 && p.hand.length > 1 && g > 0) break;
    queuePlay(m, best[0], best[1], "foe");
  }
}
export function endTurn(m) {
  if (m.phase !== "plan") return false;
  if (!m.pvp) ai(m);
  const me = queued(m, "me"), foe = queued(m, "foe");
  const lead = initiative(m);
  const first = lead === "me" ? [me, foe] : [foe, me];
  const order = [];
  for (let i = 0; i < Math.max(me.length, foe.length); i++) {
    if (first[0][i]) order.push(first[0][i]);
    if (first[1][i]) order.push(first[1][i]);
  }
  m.pending = order;
  m.queue = [];
  m.phase = "reveal";
  return true;
}
function applyFx(m, c, i, s) {
  const d = card(c.id), L = m.lanes[i], foes = L[other(s)], mine = L[s], fx = d.fx;
  if (!fx) return "";
  if (lt(m, i) === "hush") return "Hush Wood silenced it";
  const [k, n] = fx;
  const times = lt(m, i) === "velvet" ? 2 : 1;
  for (let rep = 0; rep < times; rep++) {
    if (k === "draw") draw(m, s, n);
    else if (k === "buff" || k === "boost") mine.forEach((o) => { if (o !== c) o.bonus += n; });
    else if (k === "curse") foes.forEach((o) => { if (!o.anchored) o.bonus -= n; });
    else if (k === "sweep") m.lanes.forEach((l) => l[other(s)].forEach((o) => { if (!o.anchored) o.bonus -= n; }));
    else if (k === "handbuff") { const h = m[s].hand; if (h.length) h[Math.floor(rng(m) * h.length)].bonus += n; }
    else if (k === "charge") m[s].extra += n;
    else if (k === "slow") m[s].extra -= n;
    else if (k === "summon") m.lanes.forEach((l, q) => { if (q !== i && l[s].length < limit(m, q)) { const t = inst("token"); t.round = m.round; l[s].push(t); } });
    else if (k === "hop") {
      let to = -1, low = 1e9;
      for (let q = 0; q < 3; q++) {
        if (q === i || m.lanes[q][s].length >= limit(m, q)) continue;
        const v = laneTotal(m, q, s);
        if (v < low) { low = v; to = q; }
      }
      if (to >= 0) { L[s] = L[s].filter((o) => o !== c); m.lanes[to][s].push(c); break; }
    } else if (k === "copy") {
      const others = mine.filter((o) => o !== c);
      if (others.length) c.bonus += Math.max(0, Math.max(...others.map((o) => basePower(m, o, i, s))) - basePower(m, c, i, s));
    } else if (k === "eat") {
      const others = L[s].filter((o) => o !== c).sort((a, b) => basePower(m, a, i, s) - basePower(m, b, i, s));
      if (others[0]) { c.bonus += Math.max(0, basePower(m, others[0], i, s)) + n; L[s] = L[s].filter((o) => o !== others[0]); }
    } else if (k === "steal") {
      const t = [...foes].sort((a, b) => basePower(m, b, i, other(s)) - basePower(m, a, i, other(s)))[0];
      if (t) { if (!t.anchored) t.bonus -= n; c.bonus += n; }
    } else if (k === "loot") draw(m, s, n);
    else if (k === "burn") {
      const t = [...foes].sort((a, b) => basePower(m, b, i, other(s)) - basePower(m, a, i, other(s)))[0];
      if (t && !t.anchored) t.bonus -= n;
    } else if (k === "shift") {
      const from = m.lanes.map((l, q) => (q !== i ? l[s].filter((o) => !o.anchored) : [])).flat();
      if (from.length && L[s].length < limit(m, i)) {
        const pick = from[Math.floor(rng(m) * from.length)];
        m.lanes.forEach((l, q) => { if (q !== i) l[s] = l[s].filter((o) => o !== pick); });
        pick.bonus += n;
        L[s].push(pick);
      }
    } else if (k === "anchor") { c.anchored = 1; c.bonus += n; }
  }
  return times > 1 && ["draw", "loot", "buff", "boost", "curse", "sweep", "handbuff", "charge", "slow", "summon", "copy", "eat", "steal", "burn", "shift", "anchor"].includes(k) ? "Velvet Stage doubled it" : "";
}
export function revealNext(m) {
  if (m.phase !== "reveal") return null;
  const q = m.pending.shift();
  if (!q) { const ticks = endRound(m); return { done: true, ticks }; }
  const L = m.lanes[q.lane];
  q.c.round = m.round;
  if (L[q.s].length >= limit(m, q.lane)) { return { s: q.s, c: q.c, lane: q.lane, fizzled: true, popups: ["Fizzled!"] }; }
  L[q.s].push(q.c);
  const popups = [];
  const t = lt(m, q.lane);
  if (t === "well") { draw(m, q.s); popups.push("+1 🃏"); }
  if (t === "market") { m[q.s].extra += 1; popups.push("+1 ⚡"); }
  if (t === "forge") { q.c.bonus += 2; popups.push("🔥 +2"); }
  if (q.s === "me" && m.boon === "forge") { q.c.bonus += 1; popups.push("✨ +1"); }
  const note = applyFx(m, q.c, q.lane, q.s);
  const fx = card(q.c.id).fx;
  if (fx && t !== "hush") {
    const [k, n] = fx;
    if (k === "draw" || k === "loot") popups.push(`+${n} 🃏`);
    else if (k === "buff" || k === "boost") popups.push(`+${n} Rally`);
    else if (k === "curse" || k === "sweep" || k === "burn") popups.push(`-${n} 💀`);
    else if (k === "steal") popups.push(`Steal ${n}`);
    else if (k === "charge") popups.push(`+${n} ⚡`);
    else if (k === "summon") popups.push(`+🦊`);
    else if (k === "handbuff") popups.push(`Hand +${n}`);
  }
  return { s: q.s, c: q.c, lane: q.lane, note, popups };
}
function endRound(m) {
  const ticks = [];
  for (let i = 0; i < 3; i++) {
    for (const s of ["me", "foe"]) {
      for (const c of m.lanes[i][s]) {
        const f = card(c.id).fx;
        if (f?.[0] === "grow") { c.bonus += f[1]; ticks.push({ lane: i, s, u: c.u, label: `${card(c.id).name} +${f[1]}` }); }
        if (f?.[0] === "burnself") { c.bonus -= f[1]; ticks.push({ lane: i, s, u: c.u, label: `${card(c.id).name} -${f[1]}` }); }
        if (lt(m, i) === "meridian") { c.bonus += 1; ticks.push({ lane: i, s, u: c.u, label: `Meridian +1` }); }
      }
    }
  }
  if (m.round >= 6) { m.phase = "over"; const res = score(m); m.winner = res.winner; m.result = res; return ticks; }
  m.round++;
  if (m.round <= 3) {
    const idx = m.round - 1;
    m.lanes[idx].shown = true;
    if (m.lanes[idx].type === "shrine") summonShrine(m, idx);
  }
  m.first = rng(m) < .5 ? "me" : "foe";
  for (const s of ["me", "foe"]) {
    const p = m[s];
    p.energy = Math.max(s === "foe" ? 1 : 0, m.round + p.extra - (s === "foe" ? handicap(m) : 0));
    p.extra = 0;
    draw(m, s);
  }
  m.phase = "plan";
  return ticks;
}
export function score(m) { let a = 0, b = 0, ta = 0, tb = 0; const lanes = [0, 1, 2].map((i) => { const x = laneTotal(m, i, "me"), y = laneTotal(m, i, "foe"); ta += x; tb += y; if (x > y) a++; else if (y > x) b++; return x > y ? "me" : y > x ? "foe" : "tie"; }); return { lanes, me: a, foe: b, ta, tb, winner: a > b ? "me" : b > a ? "foe" : ta > tb ? "me" : tb > ta ? "foe" : "draw" }; }
export function buildDeck(id, tier, seedN) { let h = seedN >>> 0; const r = () => { h = (Math.imul(h ^ (h >>> 13), 1274126177) + 7) >>> 0; return h / 4294967296; }, sig = NPC_CARD[id], pick = (l) => l[Math.floor(r() * l.length)], out = sig ? [sig, sig] : [], curve = [1, 1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 5, 6], pool = tier >= 3 ? [...COMMONS, ...SIGNATURES] : COMMONS; let g = 0; while (out.length < DECK && g++ < 200) { const cost = curve[Math.floor(r() * curve.length)], l = pool.filter((c) => c.cost === cost && (tier > 1 || c.cost <= 5)); const c = pick(l.length ? l : COMMONS); if (out.filter((x) => x === c.id).length < 2) out.push(c.id); } return out; }
export const DECK_PRESETS = {
  balanced: { label: "Balanced", curve: [1, 1, 2, 2, 2, 3, 3, 3, 4, 4, 5, 6], score: (d) => d.power + (d.fx ? 1.6 : 0) },
  rush: { label: "Swarm & Rally", curve: [1, 1, 1, 1, 2, 2, 2, 2, 3, 3, 3, 4], score: (d) => d.power + (["buff", "aura", "summon", "perfriend", "draw", "hop"].includes(d.fx?.[0]) ? 3 : d.fx ? 1 : 0) },
  heavy: { label: "Big Beasts", curve: [1, 1, 2, 2, 3, 3, 4, 4, 5, 5, 6, 6], score: (d) => d.power + (["charge", "grow", "late", "alone", "handbuff"].includes(d.fx?.[0]) ? 2.5 : 0) + (d.kind === "beast" ? 0.6 : 0) },
  control: { label: "Curse & Steal", curve: [1, 2, 2, 2, 3, 3, 3, 4, 4, 5, 5, 6], score: (d) => d.power + (["curse", "sweep", "steal", "burn", "draw", "copy"].includes(d.fx?.[0]) ? 3 : 0) },
};
export function autoDeck(ownedPool, preset = "balanced") {
  const cfg = DECK_PRESETS[preset] || DECK_PRESETS.balanced;
  const out = [];
  for (const cost of cfg.curve) {
    const left = ownedPool
      .filter((d) => !out.includes(d) || ownedPool.filter((x) => x === d).length > out.filter((x) => x === d).length)
      .sort((a, b) => Math.abs(a.cost - cost) - Math.abs(b.cost - cost) || cfg.score(b) - cfg.score(a));
    if (left[0]) out.push(left[0]);
  }
  return out.map((d) => d.id);
}
export const skillFor = (tier) => [.2, .35, .55, .72, .9][Math.min(4, tier)];
export const PACK_COST = 70, GRAND_PACK_COST = 180, randomCommon = (r = Math.random) => COMMONS[Math.floor(r() * COMMONS.length)].id;
