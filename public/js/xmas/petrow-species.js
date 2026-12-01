// Original Pet Row species, with a regular arrival for every habitat and a Chase for every house.
const arrivals = {
  cats: {
    sill: ["Marmalade Window Cat", "Taps the glass when the bakery turns on its lights."],
    parlour: ["Mulberry Velvet Cat", "Claims the armchair only while someone is reading in it."],
    loft: ["Copper Chimney Cat", "Climbs the loft ladder backwards for the applause."],
    wild: ["Duskmantle Sand Cat", "Leaves tiny tracks around the sanctuary viewing window.", "cats_sand"],
  },
  pups: {
    lawn: ["Clover Sprint Pup", "Carries a ball to every corner before anyone can throw it."],
    splash: ["Rainbarrel Retriever", "Fetches the toy and every floating leaf beside it."],
    snooze: ["Patchwork Hearth Hound", "Drags a little quilt from bench to bench."],
    trail: ["Juniper Trail Hound", "Checks the same trail twice in case a scent came back."],
  },
  burrow: {
    dunes: ["Saffron Sand Gerbil", "Builds two entrances and always uses the smaller one.", "burrow_gerbil"],
    meadow: ["Bluebell Lop", "Joins picnics by sitting patiently beside the basket.", "burrow_hollandlop"],
    wood: ["Walnut Ladder Squirrel", "Tucks a walnut in every fork of the climbing tree.", "burrow_flying_sq"],
    night: ["Moonpocket Dormouse", "Sleeps in a curled leaf with just one ear showing.", "burrow_dormouse"],
  },
  barn: {
    paddock: ["Buttercup Bell Calf", "Comes trotting when the gate latch clicks.", "barn_mini_cow"],
    hayloft: ["Plumfleece Lamb", "Hides a ribbon under the softest patch of hay."],
    wallow: ["Copper Snout Piglet", "Arranges smooth stones around its favorite puddle."],
    fell: ["Snowdrift Yak Calf", "Watches the first snow from the ridge above the barn.", "barn_yak"],
  },
  reef: {
    lily: ["Penny Lotus Koi", "Surfaces under the smallest lily pad every morning.", "reef_kohaku"],
    river: ["Lilac Ribbon Tetra", "Darts through the river plants in figure eights.", "reef_neon"],
    coral: ["Tangerine Lantern Clownfish", "Waits for its reflection to come out of the coral."],
    moon: ["Moonveil Coelacanth Pup", "Rests in the shadow of a shell until the lights dim.", "reef_coelacanth"],
  },
  grotto: {
    lagoon: ["Peachmist Axolotl", "Flicks its gills whenever someone sits by the glass."],
    canopy: ["Dewdrop Tree Frog", "Tests every leaf before settling on the highest one."],
    hollow: ["Cedarbutton Salamander", "Peers from a new knot in the log each afternoon."],
    burrow: ["Lantern Cave Toad", "Waits inside the cave mouth for the first drop of rain."],
  },
  glow: {
    nectar: ["Marigold Garden Monarch", "Follows the sun from one pane of glass to the next."],
    moonwalk: ["Violet Lantern Moth", "Circles the lamp once before settling on its hook."],
    orchid: ["Mintglass Orchid Mantis", "Rocks like an orchid petal when the door opens."],
    logs: ["Coppercap Log Beetle", "Rolls a moss pellet uphill every evening."],
  },
  amber: {
    fern: ["Clovercrest Ceratops", "Hides the top of its head under the broadest fern."],
    ridge: ["Garnet Ridge Raptor", "Runs the ridge at dawn to catch the first updraft.", "amber_microraptor"],
    shallows: ["Opalwake Plesiosaur", "Leaves a row of shining ripples behind each turn.", "amber_plesiosaurus"],
    camp: ["Heatherwool Mammoth", "Scoops loose hay into piles for everyone in camp."],
  },
  foxes: {
    timber: ["Rowan Ember Fox", "Paces the lane until the lantern keeper arrives."],
    snow: ["Bluehour Tundra Fox", "Catches snowflakes on one ear at a time."],
    dune: ["Saffron Bell Fennec", "Listens for the treat bell beneath a pile of cushions."],
    bamboo: ["Jadeleaf Fox", "Tucks bamboo leaves into the gaps in its sleeping basket.", "fx_sakurafox"],
  },
  turtles: {
    lily: ["Citrus Lilypad Turtle", "Pushes an empty lily pad from bank to bank."],
    bask: ["Ochre Sunstone Tortoise", "Changes basking stones when their shadows touch."],
    reed: ["Copper Reed Terrapin", "Stops next to each reed that knocks against the glass."],
    bog: ["Hushmoss Barrow Turtle", "Blows a single bubble when disturbed from its nap."],
  },
  cephalopods: {
    tide: ["Paprika Tidepool Octopus", "Keeps its smallest shells in a pile by the door."],
    reef: ["Prismfin Cuttlefish", "Copies the colors of passing visitors' scarves."],
    deep: ["Inkstar Trench Squid", "Waits below the shelf until all the surface lights dim.", "ce_vampire"],
    glow: ["Moonlace Glow Squid", "Bends its arms into a wreath just before drifting off.", "ce_firefly"],
  },
  pouch: {
    cushions: ["Nutmeg Cushion Hedgehog", "Finds the one cushion with a corner sticking out."],
    eucalyptus: ["Silverleaf Pocket Glider", "Stores eucalyptus leaves beside the highest perch."],
    springs: ["Marmalade Spring Capybara", "Splashes its feet while waiting for the springs to warm."],
    dust: ["Velvet Soot Chinchilla", "Returns to its dust bath for a final roll every time."],
  },
  crabs: {
    shells: ["Buttonstripe Hermit Crab", "Tries every new shell and goes back to the oldest one."],
    kelp: ["Copperfrond Seadragon", "Floats head-down when the kelp begins to sway.", "cr_leafydragon"],
    coral: ["Rosette Cushion Star", "Moves a little closer each time the reef lamps flicker."],
    ancient: ["Mossrim Horseshoe Crab", "Traces a wide circle around the lagoon at dusk."],
  },
  mythic: {
    hearth: ["Cinnabar Hearth Wyrm", "Warms the teapot with a tiny puff after bedtime.", "my_drake"],
    moss: ["Fernbell Shrine Sprite", "Rings a shrine bell whenever a leaf hits the path."],
    dream: ["Lullaby Nimbus Baku", "Stirs in its sleep when someone hums off key."],
    star: ["Cometlace Astral Fox", "Lines up beads to match the sky outside.", "my_astralfox"],
  },
  primates: {
    lemur: ["Apricot Sun-Ledge Lemur", "Warms one paw at a time on the stone ledge."],
    tamarin: ["Coppercurl Vine Tamarin", "Stacks loose twigs where the rope bridge begins."],
    night: ["Lilac Moon-Branch Tarsier", "Looks for the moon through gaps in the canopy."],
    tropics: ["Honeyfig Orchard Monkey", "Leaves a fig at the end of every branch it visits."],
  },
  penguins: {
    floe: ["Sleet Scarf Penguin", "Slides a pebble back to the nest after every lap."],
    surf: ["Coppercrest Surf Penguin", "Waits for the third breaker before jumping in."],
    kelp: ["Blue Cove Kelp Runner", "Shakes the kelp out of its feathers at the same rock."],
    aurora: ["Pinkglow Aurora Penguin", "Waddles out to the lagoon as the first lights appear.", "pg_goldking"],
  },
  bats: {
    tent: ["Peachfold Tent Bat", "Checks both ends of the leaf before hanging up."],
    orchard: ["Sundrop Orchard Bat", "Saves the softest fig until all the others are gone."],
    moss: ["Fernshadow Moss Kiwi", "Prods the damp ferns with its bill after sundown."],
    belfry: ["Starbell Belfry Bat", "Wakes when the tower bell is still vibrating."],
  },
  unicorns: {
    meadow: ["Sugarclover Unicorn", "Leaves a patch of white clover where it naps."],
    sky: ["Lilac Cirrus Colt", "Circles the deck until the clouds part below."],
    moon: ["Pearlshade Moon Mare", "Waits for moonlight to reach the far side of the stall."],
    sun: ["Marigold Crown Unicorn", "Leaves little circles of warm dust in the riding ring."],
  },
  deer: {
    meadow: ["Buttercup Meadow Fawn", "Stands still for the butterflies until they move on."],
    mini: ["Teacup Thyme Dik-Dik", "Takes the long route through the thicket to smell the thyme."],
    mist: ["Cedarveil Ridge Deer", "Walks the ridge early enough to leave prints in the dew."],
    grove: ["Redleaf Lantern Hart", "Lowers its antlers for visitors carrying wooden lanterns."],
  },
  bears: {
    bamboo: ["Jadebutton Bamboo Cub", "Carries a single bamboo shoot from grove to bench."],
    honey: ["Gingercomb Honey Bear", "Lets a sticky pawprint dry before licking it off."],
    river: ["Copperpaw Creek Bear", "Looks under the bridge for leaves caught in the current."],
    snow: ["Bluefrost Glacier Cub", "Burrows nose-first into the drift beside the den."],
  },
  sloths: {
    hammock: ["Lilac Cecropia Sloth", "Waits for the hammock to stop moving before shifting over."],
    scales: ["Coppertile Den Armadillo", "Tests the den floor with two taps before curling up.", "sl_nineband"],
    ants: ["Paprika Porch Anteater", "Inspects the cracks in every step on the porch."],
    spring: ["Mintgrass Spring Manatee", "Returns to the warmest part of the spring after a slow lap."],
  },
  raptors: {
    cliff: ["Saffron Aerie Falcon", "Takes the branch above the window when the wind turns."],
    marsh: ["Roseveil Marsh Crane", "Practises its bow while looking down into the pool."],
    savanna: ["Copperstride Secretarybird", "Checks the yard in long, measured strides."],
    cloud: ["Jadecrest Cloud Eagle", "Glides out of the clouds just before the storm passes.", "rp_harpy"],
  },
  peafowl: {
    lawn: ["Orchard Gold Peafowl", "Fans beside the fountain whenever the water clears."],
    coop: ["Plumfluff Bantam", "Brings a bit of straw to every empty nest."],
    pond: ["Pearlglint Mirror Swan", "Holds still until its reflection stops rippling."],
    pergola: ["Red Lantern Pheasant", "Paces the length of the pergola while the lanterns come on."],
  },
  sharks: {
    sand: ["Copperwing Sand Ray", "Flutters up from the sand in a cloud of bubbles."],
    coral: ["Mintband Reef Shark", "Counts the same coral shelves on every circuit."],
    kelp: ["Mossback Kelp Shark", "Waits for a gap in the kelp before swimming through."],
    blue: ["Lavender Starwake Shark", "Turns once in the open water whenever the tank lights fade."],
  },
};

const chases = {
  cats: ["parlour", "Inkblot Velvet Rex", "Leaves a dent in every cushion without making a sound.", "cats_selkirk"],
  pups: ["trail", "Midnight Compass Hound", "Finds its basket by scent even after the furniture moves."],
  burrow: ["night", "Starwhisker Dormouse", "Keeps its favorite thimble upside down by the nest.", "burrow_dormouse"],
  barn: ["hayloft", "Blue Hour Bell Lamb", "Follows the quietest bell out to the loft stairs."],
  reef: ["lily", "Midnight Ripple Koi", "Breaks the surface beside whichever lantern is lit last.", "reef_moonkoi"],
  grotto: ["lagoon", "Black Opal Axolotl", "Emerges from the hollow after the last bubbles settle."],
  glow: ["moonwalk", "Blackglass Luna Moth", "Only crosses the hall while the lamps are dim."],
  amber: ["camp", "Obsidian Woolly Mammoth", "Carries a single bright leaf tucked behind one ear."],
  foxes: ["snow", "Vesper Snow Fox", "Stands in the shadow of the snowbank while the sky turns pink."],
  turtles: ["bog", "Amethyst Moss Turtle", "Keeps its head out of the pool for the last stripe of daylight."],
  cephalopods: ["deep", "Violet Lantern Squid", "Signals back when the keeper flicks the tank light.", "ce_vampire"],
  pouch: ["eucalyptus", "Silver Comet Glider", "Drops from the highest branch and lands on the softest moss."],
  crabs: ["shells", "Glassbead Hermit Crab", "Picks up beads after the tide goes out."],
  mythic: ["star", "Nightglass Kirin", "Draws a circle in the dust before lying down.", "my_kirin"],
  primates: ["night", "Eclipse Branch Tarsier", "Waits for every other resident to fall asleep before climbing."],
  penguins: ["aurora", "Cometcrest King Penguin", "Taps its beak against the ice when green light crosses it.", "pg_goldking"],
  bats: ["belfry", "Night Chime Bat", "Changes rafters whenever the bell sounds twice."],
  unicorns: ["moon", "Nocturne Moon Mare", "Leaves hoofprints that show up only under the stall lamp."],
  deer: ["grove", "Inkbranch Shrine Hart", "Grazes by the gate after the lantern bearer has passed."],
  bears: ["snow", "Moonwake Glacier Bear", "Tucks loose snow around the den before settling in."],
  sloths: ["scales", "Starplate Armadillo", "Unrolls one plate at a time when the porch goes quiet.", "sl_nineband"],
  raptors: ["cliff", "Obsidian Night Falcon", "Glides past the highest window once each evening."],
  peafowl: ["pergola", "Twilight Crown Pheasant", "Inspects the shade below every lantern before choosing a roost."],
  sharks: ["blue", "Nightcurrent Whale Shark", "Swims in a slow spiral below the surface lights."],
  otters: ["ridge", "Northstar Wolverine", "Leaves a line of pale pawprints that points toward the hidden den."],
  camelids: ["frost", "Aurora-Crown Highland Yak", "Shakes a soft curtain of colored light from its winter fringe."],
  sealions: ["deep", "Prismwhisker Baikal Nerpa", "Follows a ribbon of refracted light through the crystal grotto."],
  redpandas: ["shrine", "Moon-Scroll Kinkajou", "Unrolls a leaf beside the shrine, then curls up beneath it."],
  seahorses: ["moon", "Velvet Comet Seadragon", "Drifts beneath the reef arch with a comet-tail of silver flecks."],
  songbirds: ["twilight", "Aurora Glasswing Hummingbird", "Its throat catches the night and returns it in shifting colors."],
  cetaceans: ["star", "Constellation Blue Whale", "Carries a moving map of stars across its back through the deep."],
  savanna: ["sunset", "Sunfire Giraffe", "Its amber markings glow as the last light reaches the kopje."],
};

// Extra arrivals give every Pet Row house a newcomer beyond its habitat set.
const bonusArrivals = {
  cats: ["parlour", "Velvet Button Cat", "Leaves a tiny knitted button beside the book someone is reading.", "r"],
  pups: ["splash", "Puddlewhistle Spaniel Pup", "Finds the shallowest puddle and invites every passerby to splash.", "r"],
  burrow: ["dunes", "Lantern Thimble Jerboa", "Hops between sand ridges carrying a seed no bigger than a bead.", "e"],
  barn: ["paddock", "Rainbell Miniature Donkey", "Rings the soft brass bell on its halter when the clouds break.", "r"],
  reef: ["coral", "Pearllight Damselfish", "Darts through the coral arches leaving one bright blue glimmer behind.", "e"],
  grotto: ["lagoon", "Bluebell Glass Axolotl", "Waves its feathery gills whenever the cave pool catches the morning light.", "r"],
  glow: ["orchid", "Honeyglass Orchid Bee", "Nests beside the warmest orchid and dusts its wings with gold pollen.", "r"],
  amber: ["shallows", "Ripplecrest Nothosaur", "Paddles in slow circles around the stones warmed by the sun.", "e"],
  foxes: ["timber", "Maple Lantern Fox", "Carries a red leaf along the path and leaves it by the gate each evening.", "r"],
  turtles: ["bask", "Sunwarm Mosaic Tortoise", "Chooses a different patch of sunlight for each colorful shell plate.", "e"],
  cephalopods: ["reef", "Inkberry Reef Octopus", "Arranges three shells in a row, then changes their order before supper.", "r"],
  pouch: ["springs", "Clovercloud Potoroo", "Pats down a springy nest of clover before curling up for a nap.", "r"],
  crabs: ["ancient", "Bluebell Shore Crab", "Leaves a scalloped trail around the tidepool's smallest blue stone.", "r"],
  mythic: ["dream", "Sleepy Comet Manticore", "Dreams of flying and wakes with a little star caught in its mane.", "e"],
  primates: ["tamarin", "Sunthread Lion Tamarin", "Uses its bright mane to lead friends to the ripest figs.", "r"],
  penguins: ["surf", "Saffron Wave Penguin", "Waits for a golden wave and slides back to the same smooth pebble.", "r"],
  bats: ["orchard", "Blueberry Blossom Bat", "Pollinates the night flowers before carrying one berry back to its roost.", "e"],
  unicorns: ["sky", "Cloudstep Kirin Foal", "Trots across the high pasture as if each cloud were a stepping stone.", "e"],
  deer: ["mini", "Cloverbell Pudu Fawn", "Rings a soft bell as it squeezes through the garden's smallest gate.", "r"],
  bears: ["river", "Puddleberry Spectacled Cub", "Collects round river berries and stacks them beside its favorite rock.", "r"],
  sloths: ["hammock", "Mossbutton Three-Toed Sloth", "Takes all morning to settle in, then shares the hammock without a fuss.", "r"],
  raptors: ["marsh", "Lanternpink Spoonbill Chick", "Stirs the shallows with its bill until the water reflects pink.", "e"],
  peafowl: ["pond", "Roseglass Mandarin Duckling", "Follows the pond lantern's reflection from one lily pad to the next.", "r"],
  sharks: ["sand", "Sunstripe Bamboo Shark Pup", "Rests on the sand with golden stripes lined up like tiny rays.", "r"],
  otters: ["kelp", "Pebblemoon Sea Otter", "Keeps a pale shell balanced on its tummy until the moon reaches the river bend.", "e"],
  camelids: ["meadow", "Cloudberry Huacaya Alpaca", "Carries a clover crown from one terrace cushion to the next.", "r"],
  sealions: ["cove", "Sunspot Harbor Seal", "Follows the warmest patch of light across the tidepool stones.", "r"],
  redpandas: ["lantern", "Cinnamon Scroll Tanuki", "Rolls a fallen maple leaf into a neat little tea-room mat.", "e"],
  seahorses: ["seafan", "Roseglass Sea Dragon", "Holds perfectly still while the coral fans paint its fins pink.", "e"],
  songbirds: ["nectar", "Jewel Dew Hummingbird", "Leaves a bead of morning dew on the blossom after every visit.", "r"],
  cetaceans: ["arctic", "Aurora Bubble Beluga", "Blows a bright bubble ring whenever the northern lights appear.", "e"],
  savanna: ["acacia", "Acacia Button Giraffe", "Gently nudges one leaf down for each smaller nursery friend.", "r"],
};

const palettes = [
  ["#db8c47", "#ffdfab", "#913b2b"], ["#a576ad", "#efcfea", "#58375d"],
  ["#80ab97", "#d8f2cc", "#3a6a56"], ["#7496ca", "#d4e8ff", "#414872"],
  ["#b96e6b", "#f4c9ad", "#68344b"], ["#c19c57", "#f8e6a9", "#724926"],
];

export function expandPetRowPack(pack) {
  const entries = arrivals[pack.slug] || {};
  const bonus = bonusArrivals[pack.slug];
  if (!Object.keys(entries).length && !bonus) return pack;
  const artModels = {};
  const newPets = [];
  const habitats = pack.habitats.map((habitat, index) => {
    const entry = entries[habitat.id];
    if (!entry) return habitat;
    const [name, personality, artModel = habitat.showcase[0]] = entry;
    const id = `${pack.slug}_pr_${habitat.id}`;
    const tier = ["c", "r", "e", "l"][index];
    const paletteIndex = (pack.slug.charCodeAt(0) + index) % palettes.length;
    newPets.push([id, name, tier, habitat.id, ...palettes[paletteIndex], "Kitsune World original", habitat.name, personality]);
    artModels[id] = artModel;
    return { ...habitat, showcase: [id, ...habitat.showcase] };
  });
  if (bonus) {
    const [zone, name, personality, tier] = bonus;
    const habitat = habitats.find((entry) => entry.id === zone);
    if (habitat) {
      const id = `${pack.slug}_pr_bonus`;
      const palette = palettes[(pack.slug.charCodeAt(0) + pack.slug.length) % palettes.length];
      newPets.push([id, name, tier, zone, ...palette, "Kitsune World original", habitat.name, personality]);
      const showcaseModel = habitat.showcase[0];
      artModels[id] = artModels[showcaseModel] || showcaseModel;
      habitat.showcase = [id, ...habitat.showcase];
    }
  }
  const chase = chases[pack.slug];
  if (chase) {
    const [zone, name, personality, artModel] = chase;
    const chaseId = `${pack.slug}_pr_chase`;
    const chaseHabitat = pack.habitats.find((habitat) => habitat.id === zone);
    if (chaseHabitat) {
      newPets.push([chaseId, name, "chase", zone, "#4a385e", "#d8c2eb", "#f3c875", "Kitsune World original", chaseHabitat.name, personality]);
      artModels[chaseId] = artModel || chaseHabitat.showcase[0];
    }
  }
  return { ...pack, habitats, pets: [...pack.pets, ...newPets], artModels };
}

export const AVIARY_ARRIVALS = [
  { zone: "raptor", tier: "chase", row: ["pr_chase_eclipse_owl", "Eclipse Lantern Owl", "l", "#49365e", "#f1d5cd", "#ecc567", "bowl", "short", "Swivels toward the candles just before the loft falls dark."] },
  { zone: "song", row: ["pr_russet_wren", "Russet Lantern Wren", "c", "#c47c55", "#f7d2ab", "#522f31", "bsmall", "short", "Sings from inside the seed hopper when the hall goes quiet."] },
  { zone: "raptor", row: ["pr_dusk_kestrel", "Duskband Kestrel", "e", "#876585", "#e8c9c4", "#ffbf65", "braptor", "long", "Hovers beside the loft window while waiting for it to open."] },
  { zone: "water", row: ["pr_copper_teal", "Copper Reed Teal", "r", "#aa704d", "#eadcc1", "#438a78", "bduck", "short", "Tows a reed down the pool before choosing where to nap."] },
  { zone: "tropic", row: ["pr_mango_lorikeet", "Mango Lantern Lorikeet", "l", "#88ad57", "#ffe1a3", "#e58c46", "bparrot", "long", "Checks each rope bridge for mango before settling near the mist."] },
];

export const REPTILE_ARRIVALS = [
  { zone: "outback", tier: "chase", chance: "0.02% (1 in 5,000)", row: ["pr_chase_eclipse_monitor", "Obsidian Eclipse Monitor", "l", "#3c324c", "#d2abc7", "#f6ca72", "monitor", "heavy", "Watches the path from a cool crevice until the last lantern goes out."] },
  { zone: "mesa", row: ["pr_apricot_gecko", "Apricot Pebble Gecko", "c", "#eda06b", "#ffe4bf", "#a65a44", "gecko", "fat", "Chooses a sun-warmed pebble and guards it until supper."] },
  { zone: "canopy", row: ["pr_lichen_gecko", "Lichen Canopy Gecko", "r", "#748d58", "#d8d8ad", "#485440", "gecko", "thin", "Clings to misty branches with one eye open."] },
  { zone: "lagoon", row: ["pr_copper_iguana", "Copper Mangrove Iguana", "e", "#b47753", "#f0d9a8", "#527757", "agamid", "whip", "Watches the lagoon from the corner of a driftwood raft."] },
  { zone: "outback", row: ["pr_ember_monitor", "Ember Ridge Monitor", "l", "#7c534d", "#e8c5a4", "#e29b58", "monitor", "long", "Makes a slow circuit of the red-rock terrace at sunset."] },
  { zone: "mesa", row: ["pr_sandbell_tortoise", "Sandbell Tortoise", "c", "#b28e59", "#f5df9a", "#674625", "chelonian", "dome", "Waits for the sun to reach the rim of its favorite flat stone."] },
  { zone: "mesa", row: ["pr_ochre_skink", "Ochre Dune Skink", "r", "#ca7b48", "#f5d8a1", "#694235", "skink", "flat", "Draws a crooked line in the sand while searching for shade."] },
  { zone: "mesa", row: ["pr_cinder_dragon", "Cindercrest Basking Dragon", "e", "#965b50", "#f0b88b", "#ffce63", "agamid", "whip", "Finds the warmest ledge just before the lamps dim."] },
  { zone: "canopy", row: ["pr_fern_anole", "Fernbutton Anole", "c", "#7daa5a", "#ddedaa", "#e29c45", "agamid", "whip", "Hops between fern stems as the first mist settles."] },
  { zone: "canopy", row: ["pr_mulberry_chameleon", "Mulberry Veil Chameleon", "r", "#886695", "#dec6dd", "#536e53", "chameleon", "curl", "Tests a new branch with one foot before putting any weight on it."] },
  { zone: "canopy", row: ["pr_jade_coil", "Jade Ribbon Tree Snake", "e", "#50a87b", "#b8eccb", "#246b5d", "snake", "coil", "Leaves a gap in its coil for a leaf to catch the rain."] },
  { zone: "lagoon", row: ["pr_reed_slider", "Russet Reed Slider", "c", "#867256", "#efd58b", "#a34240", "chelonian", "pond", "Peeks out from beneath the bend in the reeds."] },
  { zone: "lagoon", row: ["pr_pumice_caiman", "Pumice Drift Caiman", "r", "#798a78", "#e6dcd0", "#454f60", "croc", "long", "Rests with its nose just above the still water."] },
  { zone: "lagoon", row: ["pr_moonreed_cobra", "Moonreed False Water Cobra", "e", "#66828d", "#c9d9d2", "#393c59", "fwc", "normal", "Uncoils at dusk beside the reflection of the glass roof."] },
  { zone: "outback", row: ["pr_eucalyptus_skink", "Eucalyptus Blue-Tongue", "c", "#aba48a", "#ede1b7", "#537687", "skink", "flat", "Pokes its head out whenever dry eucalyptus leaves crackle."] },
  { zone: "outback", row: ["pr_copper_frill", "Copper Fan Frilled Lizard", "r", "#996c54", "#e5c19e", "#e99758", "agamid", "frill", "Runs two quick steps and pauses under the same log every morning."] },
  { zone: "outback", row: ["pr_tinlace_monitor", "Tinlace Ridge Monitor", "l", "#7d8c9e", "#c9d7dd", "#dba064", "monitor", "spiny", "Moves between warm stripes of light along the ridge."] },
  { zone: "canopy", tier: "chase", chance: "0.015% (about 1 in 6,667)", row: ["pr_chase_violet_viper", "Violet Glass Viper", "l", "#7960a3", "#dacbf5", "#f2b75e", "snake", "coil", "Almost disappears among the violet flowers until it blinks."] },
  { zone: "mesa", morph: true, row: ["pr_morph_sherbet_gecko", "Sherbet Leopard Gecko", "r", "#ffab75", "#fff0ce", "#b35450", "gecko", "fat", "Tangerine spots and a creamy tail tipped with peach."] },
  { zone: "mesa", morph: true, row: ["pr_morph_cinder_gecko", "Cinder Snow Gecko", "e", "#b2b7c4", "#f0f2f6", "#494255", "gecko", "fat", "Cool silver scales under charcoal freckles."] },
  { zone: "mesa", morph: true, row: ["pr_morph_ember_beardie", "Emberstripe Bearded Dragon", "l", "#a75149", "#ffcf91", "#653040", "agamid", "whip", "Rust-red scales and a cream stripe from chin to tail."] },
  { zone: "canopy", morph: true, row: ["pr_morph_orchid_cham", "Orchid Veil Chameleon", "r", "#aa79b5", "#f4d4ec", "#667baa", "chameleon", "curl", "Soft violet scales with a blue crest and blush belly."] },
  { zone: "canopy", morph: true, row: ["pr_morph_ghost_cham", "Ghostmint Panther Chameleon", "e", "#9ad7be", "#ecfcde", "#438177", "chameleon", "curl", "Mint flanks and pale bands that stand out against dark leaves."] },
  { zone: "canopy", morph: true, tier: "chase", chance: "0.01% (1 in 10,000)", row: ["pr_chase_amberglass_cham", "Amberglass Panther Chameleon", "l", "#e6a43f", "#fff1ad", "#6d3d69", "chameleon", "curl", "Honey-gold scales with plum markings around the crest."] },
  { zone: "lagoon", morph: true, row: ["pr_morph_butterscotch_fwc", "Butterscotch False Water Cobra", "r", "#bb733f", "#ffdda8", "#81504a", "fwc", "hypo", "Rich caramel saddles over a pale gold belly."] },
  { zone: "lagoon", morph: true, row: ["pr_morph_iris_fwc", "Iris Mist False Water Cobra", "e", "#8177a5", "#d9d0e9", "#524263", "fwc", "normal", "Slate-violet saddles with a cool, pale belly."] },
  { zone: "lagoon", morph: true, tier: "chase", chance: "0.015% (about 1 in 6,667)", row: ["pr_chase_moonopal_fwc", "Moon Opal False Water Cobra", "l", "#b3a5cf", "#f5e4f9", "#7597ac", "fwc", "patternless", "An unbroken lilac coat with a pearl-white underside."] },
  { zone: "outback", morph: true, row: ["pr_morph_slate_skink", "Slate Ember Blue-Tongue", "r", "#627588", "#e4c4a5", "#a16d52", "skink", "flat", "Blue-grey scales with copper-brown markings."] },
  { zone: "outback", morph: true, row: ["pr_morph_pearl_monitor", "Pearl Ash Ridge Monitor", "e", "#b7b8b6", "#eee9d5", "#857489", "monitor", "spiny", "Pale ash scales with a dusty violet tail pattern."] },
  { zone: "outback", morph: true, row: ["pr_morph_topaz_monitor", "Topaz Dune Monitor", "l", "#ac7848", "#f9dfa7", "#6e535c", "monitor", "heavy", "A warm topaz back and smoky bands along a heavy tail."] },
  { zone: "mesa", morph: true, row: ["pr_morph_apricot_tortoise", "Apricot Star Tortoise", "e", "#c38c53", "#ffe3b0", "#88523c", "chelonian", "dome", "Apricot shell plates with dark spokes around the center."] },
  { zone: "canopy", morph: true, row: ["pr_morph_rainfern_gecko", "Rainfern Crested Gecko", "r", "#799424", "#e1dda2", "#574a4e", "gecko", "thin", "Olive flecks over a pale fern-green crest."] },
  { zone: "lagoon", morph: true, row: ["pr_morph_cream_reed_cobra", "Cream Reed False Water Cobra", "l", "#dcc391", "#fff3cb", "#a27359", "fwc", "hypo", "Ivory belly scales and sparse honey-colored saddles."] },
  { zone: "outback", morph: true, row: ["pr_morph_rustglass_frill", "Rustglass Frilled Lizard", "e", "#9c4e3e", "#f7cc95", "#64969e", "agamid", "frill", "A rusty-orange fan with a muted blue edge."] },
  { zone: "mesa", morph: true, row: ["pr_morph_copper_dune_gecko", "Copper Dune Gecko", "r", "#c87956", "#ffe0b3", "#773c36", "gecko", "fat", "Copper speckles with a pale stripe along the tail."] },
  { zone: "canopy", morph: true, row: ["pr_morph_moonblush_cham", "Moonblush Veil Chameleon", "e", "#ce9db2", "#fae4c5", "#587486", "chameleon", "curl", "Dusky rose scales and a blue-grey crest."] },
  { zone: "lagoon", morph: true, row: ["pr_morph_lavender_slider", "Lavender Reed Slider", "e", "#8d7dad", "#e5d7c7", "#4f5276", "chelonian", "pond", "Lavender shell plates with a warm ivory rim."] },
  { zone: "outback", morph: true, row: ["pr_morph_brindle_monitor", "Golden Brindle Ridge Monitor", "l", "#96764c", "#f3da8c", "#594156", "monitor", "spiny", "Fine dark bands and gold flecks along the tail."] },
  { zone: "mesa", morph: true, row: ["pr_morph_sunwash_skink", "Sunwash Dune Skink", "r", "#c99b70", "#fce7be", "#85534b", "skink", "flat", "A pale sunrise stripe along a sandy back."] },
  { zone: "outback", morph: true, row: ["pr_morph_silverback_monitor", "Silverback Spinytail Monitor", "e", "#91a3a2", "#ebefd8", "#595267", "monitor", "spiny", "Silvery scales with charcoal bars along the spiny tail."] },
];

export const PET_ROW_CHASE_IDS = [
  ...Object.keys(chases).map((slug) => `${slug}_pr_chase`),
  ...[...AVIARY_ARRIVALS, ...REPTILE_ARRIVALS].filter(({ tier }) => tier === "chase").map(({ row }) => row[0]),
];
