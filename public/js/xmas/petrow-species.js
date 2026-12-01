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
  otters: {
    creek: ["Pocketful River Otter", "Brings a pebble to bath time and gets very cross if it sinks.", "ot_north"],
    pine: ["Sootbib Pine Marten", "Drops pinecones from the same branch until someone looks up.", "ot_marten"],
    ridge: ["Porcelain Stripe Badger", "Sweeps the mouth of its burrow with a twig too big to carry properly.", "ot_badger"],
  },
  camelids: {
    peaks: ["Cairn Hopper Ibex", "Insists on standing on the smallest rock in every pile.", "cm_ibex"],
    dunes: ["Date Palm Dromedary", "Lifts the lid of the feed box with its nose and closes it with its chin.", "cm_dromedary"],
    frost: ["Brass Scarf Takin", "Pushes a warm hollow into fresh snow and waits there for the herd.", "cm_takin"],
  },
  sealions: {
    ice: ["Thimble Ringed Seal", "Pops through the same ice hole to watch the others slide past.", "sl_ringed"],
    kelp: ["Supper Bell Fur Seal", "Throws a ribbon of kelp into the air and tries to catch both ends.", "sl_fur"],
    deep: ["Driftwood Walrus Calf", "Practises its loudest snort into a hollow log.", "sl_walrus"],
  },
  redpandas: {
    bamboo: ["Tea Crumb Red Panda", "Eats the tender bamboo leaves first and hides the tough ones under its tail.", "rp_himalayan"],
    canopy: ["Ropewalk Coati", "Walks one vine like a tightrope even though there is a perfectly good branch below.", "rp_coati"],
    shrine: ["Rice Paper Red Panda", "Catches scraps of lantern paper and tucks them between the shrine stones.", "rp_albino"],
  },
  seahorses: {
    kelp: ["Ribbon Rack Weedy Seadragon", "Hides beside the longest blade of kelp and sways a beat behind it.", "shs_weedy"],
    grass: ["Paintbrush Ghost Pipefish", "Drifts headfirst through the grass as if it were signing its name.", "shs_ghost"],
    moon: ["Opaline Potbelly Seahorse", "Hooks its tail to a reef arch to watch moonlight ripple across the sand.", "shs_potbelly"],
  },
  songbirds: {
    brook: ["Siltflash Kingfisher", "Dives at its own reflection and comes back pretending that was the plan.", "sb_kingfisher"],
    orchard: ["Cherry Button Waxwing", "Leaves one berry at the end of the branch for whoever comes next.", "sb_waxwing"],
    twilight: ["Jasmine Echo Nightingale", "Answers the latch on the bower gate with the same two notes.", "sb_nightingale"],
  },
  cetaceans: {
    lagoon: ["Corkscrew Spinner Dolphin", "Does one extra turn when it notices someone counting.", "ct_spinner"],
    river: ["Mulberry River Dolphin", "Follows fallen blossoms until the current carries them under the bridge.", "ct_pink"],
    star: ["Chorus Humpback Calf", "Leaves a pause in every song for a second voice to join in.", "ct_humpback"],
  },
  savanna: {
    plains: ["Scribble Stripe Zebra", "Takes the long way to the shade so it can kick through the dry grass.", "sv_zebra"],
    waterhole: ["Mud Pie Elephant Calf", "Makes one mud pie, steps in it, and makes a second immediately.", "sv_elephant"],
    sunset: ["Cricket Catcher Aardwolf", "Stops midstride to listen when a cricket chirps from under a stone.", "sv_aardwolf"],
  },
  owls: {
    belfry: ["Cedar Shaving Barn Owlet", "Drops a cedar shaving from the rafters and watches it spiral down.", "ow_barn"],
    pines: ["Pine Needle Saw-Whet", "Nests so deep in a pine fork that only its eyes show.", "ow_sawwhet"],
    desert: ["Dust Lantern Burrowing Owl", "Runs to the burrow entrance whenever the lantern throws a shadow across it.", "ow_burrowing"],
    tundra: ["Whiteout Snowy Owl", "Blends into a snowbank until the wind lifts its feathers.", "ow_snowy"],
  },
  axolotls: {
    lotus: ["Pink Thread Axolotl", "Waits under a lily pad with just its pink gills peeking out.", "ax_leucistic"],
    moss: ["Patina Copper Axolotl", "Traces the edge of the green moss before settling in beside it.", "ax_copper"],
    cave: ["Chalk Water Olm", "Drifts along the limestone wall until the current carries it back.", "ax_olm"],
    glow: ["Pinprick Firefly Axolotl", "Turns slowly beneath the lamp so each bright speck comes into view.", "ax_firefly"],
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
  owls: ["tundra", "Polar Midnight Owl", "Takes off just as the night sky turns blue over the snow.", "ow_astral"],
  axolotls: ["glow", "Black Lotus Axolotl", "Floats beneath the darkest lily pad until its gills catch the light.", "ax_starlight"],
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

// A second resident for every habitat, using the matching house art.
const habitatArrivals = {
  cats: {
    sill: ["Ink Stamp Tuxedo Cat", "Sits on envelopes until the ink dries.", "cats_tuxedo"],
    parlour: ["Hemline Maine Coon", "Falls asleep halfway through inspecting a curtain.", "cats_mainecoon"],
    loft: ["Hot Water Bottle Sphynx", "Climbs into a sweater while someone is still knitting it.", "cats_sphynx"],
    wild: ["Quartz Dune Sand Cat", "Chases the shadow of a pebble down the dune.", "cats_sand"],
  },
  pups: {
    lawn: ["Fencepost Collie", "Makes a point of checking every gate before coming inside.", "pups_bordercollie"],
    splash: ["Dockmaster Newfoundland", "Brings soggy sticks to the dock and sorts them by length.", "pups_newf"],
    snooze: ["Velour Greyhound", "Folds itself into a basket that looks two sizes too small.", "pups_greyhound"],
    trail: ["Brass Buckle Dachshund", "Inspects every boot that comes back muddy.", "pups_dachsmooth"],
  },
  burrow: {
    dunes: ["Matchstick Gerbil", "Carries shavings crosswise even when the doorway is narrow.", "burrow_gerbil"],
    meadow: ["Checkered Picnic Rabbit", "Waits until the picnic blanket is folded to hop onto it.", "burrow_dutch"],
    wood: ["Keyhole Ferret", "Has never met a pocket it could leave alone.", "burrow_ferret"],
    night: ["Lampwick Hedgehog", "Takes a crooked path so it can sniff every stone.", "burrow_hedgehog"],
  },
  barn: {
    paddock: ["Oat Bin Fjord Pony", "Rattles the empty oat scoop when breakfast is late.", "barn_fjord"],
    hayloft: ["Pincushion Lamb", "Pulls hay over its knees when it settles down.", "barn_babydoll"],
    wallow: ["Mud Apron Piglet", "Has clean ears and absolutely nothing else.", "barn_kunekune"],
    fell: ["Candlewick Reindeer Calf", "Nudges the gate until the snow drops off the latch.", "barn_reindeer"],
  },
  reef: {
    lily: ["Satsuma Oranda", "Blows bubbles at the underside of an empty feeding ring.", "reef_oranda"],
    river: ["Tin Foil Tetra", "Flashes once when it turns back toward the school.", "reef_neon"],
    coral: ["Biro Blue Tang", "Follows the blue hose and ignores all the others.", "reef_bluetang"],
    moon: ["Paper Lantern Jelly", "Drifts up to the glass when the room goes quiet.", "reef_moonjelly"],
  },
  grotto: {
    lagoon: ["Pepper Pot Axolotl", "Pokes only the tips of its gills out from under a tile.", "grotto_axolotl_wild"],
    canopy: ["Lipstick Leaf Frog", "Sticks to the underside of whichever leaf was just watered.", "grotto_redeye"],
    hollow: ["Lantern Spot Salamander", "Takes the same shortcut through the log every night.", "grotto_firesal"],
    burrow: ["Buttonhole Rain Frog", "Squeaks at the scoop that moves its sand.", "grotto_rainfrog"],
  },
  glow: {
    nectar: ["Breadbin Bumblebee", "Comes home with pollen up to its elbows.", "glow_bumblebee"],
    moonwalk: ["Porchlight Firefly", "Flashes at a porch lamp as if it expects an answer.", "glow_firefly"],
    orchid: ["Velvet Fan Jumper", "Raises one leg to check whether anyone is paying attention.", "glow_peacock_spider"],
    logs: ["Pocket Marble Woodlouse", "Rolls into a ball whenever the bark creaks.", "glow_pill_woodlouse"],
  },
  amber: {
    fern: ["Roof Tile Stegosaur", "Brushes fern fronds off its plates by walking under a low branch.", "amber_stegosaurus"],
    ridge: ["Flint Heel Raptor", "Shuffles gravel over its own footprints.", "amber_velociraptor"],
    shallows: ["Compass Shell Ammonite", "Turns a little with each ripple in the shallow tank.", "amber_dactylioceras"],
    camp: ["Thimble Fang Sabercat", "Guards a blanket by sleeping on just one corner.", "amber_smilodon"],
  },
  foxes: {
    timber: ["Bonfire Cross Fox", "Carries pine needles home stuck between its toes.", "fx_cross"],
    snow: ["Parchment Arctic Fox", "Buries the point of its nose in the warm side of its tail.", "fx_arctic"],
    dune: ["Broadcast Bat-Eared Fox", "Holds both ears against the sand before it digs.", "fx_bateared"],
    bamboo: ["Red Bean Bamboo Panda", "Leaves bitten bamboo ends propped against the fence.", "fx_redpanda"],
  },
  turtles: {
    lily: ["Jam Stripe Painted Turtle", "Slides into the water whenever the feeding spoon clinks.", "tu_painted"],
    bask: ["Patchwork Star Tortoise", "Stops on every warm patch as though trying out a mattress.", "tu_star"],
    reed: ["Thimbleback Terrapin", "Pops up in the gap where two reeds cross.", "tu_diamond"],
    bog: ["Leaf Pile Mata Mata", "Lets fallen leaves settle on its head and waits for supper.", "tu_matamata"],
  },
  cephalopods: {
    tide: ["Teacup Coconut Octopus", "Pulls two shells together like a pair of curtains.", "ce_coconut"],
    reef: ["Quilt Patch Cuttlefish", "Changes color halfway across a checkerboard tile.", "ce_flamboyant"],
    deep: ["Parachute Dumbo Octopus", "Holds both fins still before drifting gently down.", "ce_dumbo"],
    glow: ["Blue Match Firefly Squid", "Signals twice at the bright edge of the tank.", "ce_firefly"],
  },
  pouch: {
    cushions: ["Sock Drawer Hedgehog", "Disappears under the lining and snores at the far end.", "po_longear"],
    eucalyptus: ["Sunday Nap Koala", "Reaches for a leaf without opening either eye.", "po_koala"],
    springs: ["Bread Roll Quokka", "Sits beside the step where the keepers stop for lunch.", "po_quokka"],
    dust: ["Thistle Bundle Pika", "Drops half its hay and goes back for each stem.", "po_pika"],
  },
  crabs: {
    shells: ["Peppercorn Strawberry Hermit", "Tries a new shell, then checks whether the old one fits better.", "cr_strawberry"],
    kelp: ["Petticoat Leafy Seadragon", "Tucks its frills into the kelp when the current picks up.", "cr_leafydragon"],
    coral: ["Button Box Cleaner Shrimp", "Checks underneath every coral ledge for crumbs.", "cr_cleaner"],
    ancient: ["Tin Hat Horseshoe Crab", "Comes out from under the sand with a shell balanced on its back.", "cr_horseshoe"],
  },
  mythic: {
    hearth: ["Kindling Salamander", "Sleeps underneath the last stick in the firewood basket.", "my_salamander"],
    moss: ["Cork Head Kodama", "Knocks on hollow trees and listens with both hands.", "my_kodama"],
    dream: ["Pillow Seam Moon Hare", "Follows a line of stitches straight into a dream.", "my_moonhare"],
    star: ["Doorstep Guardian Pup", "Growls at its own statue until the lanterns go out.", "my_foopup"],
  },
  primates: {
    lemur: ["Supper Call Ruffed Lemur", "Calls the whole troupe over for one piece of fruit.", "pr_redruffed"],
    tamarin: ["Apron Pocket Tamarin", "Crawls into any empty pocket left within reach.", "pr_goldenlion"],
    night: ["Night Shift Loris", "Waits for the keeper to turn off every lamp before opening both eyes.", "pr_slowloris"],
    tropics: ["Loose Rung Gibbon", "Always skips the same rung on the rope ladder.", "pr_gibbon"],
  },
  penguins: {
    floe: ["Post Office King Penguin", "Brings a pebble to the nesting ledge like a parcel.", "pg_king"],
    surf: ["Mustard Crest Macaroni Penguin", "Steps into the surf just in time to get its crest wet.", "pg_macaroni"],
    kelp: ["Snowball Harp Seal", "Rolls over when a snowball comes to rest beside it.", "pg_harpseal"],
    aurora: ["Tuning Fork Narwhal", "Waits under the ice until it hears the keeper tap twice.", "pg_narwhal"],
  },
  bats: {
    tent: ["Envelope Tent Bat", "Folds one more corner of the leaf before settling in.", "bt_honduran"],
    orchard: ["Orchard Specs Flying Fox", "Always starts with the side of the fruit facing away from the branch.", "bt_spectacled"],
    moss: ["Fern Duster Kakapo", "Brushes low ferns with its belly as it walks.", "bt_kakapo"],
    belfry: ["Lint Tuft Saw-Whet Owl", "Peers out from the dustiest beam in the tower.", "bt_sawwhet"],
  },
  unicorns: {
    meadow: ["Dandelion Teacup Unicorn", "Blows the seeds off a dandelion and startles at every one.", "un_teacup"],
    sky: ["Laundry Line Pegasus", "Flies underneath the drying sheets whenever the wind rises.", "un_pegasus"],
    moon: ["Porch Star Mare", "Waits where the stable window throws a square of light.", "un_starmane"],
    sun: ["Brass Tack Kirin", "Leaves tiny rings of light where its hooves touch the yard.", "un_crystalkirin"],
  },
  deer: {
    meadow: ["Picnic Spot Fallow Fawn", "Lies down in the exact middle of the open picnic blanket.", "dr_fallow"],
    mini: ["Teaspoon Pudu", "Takes one cautious step whenever the gate clicks.", "dr_pudu"],
    mist: ["Gate Latch Muntjac", "Scampers back up the path when it hears the gate shut.", "dr_muntjac"],
    grove: ["Hearth Antler Hangul", "Rests its chin against the post where the lantern hangs.", "dr_kashmir"],
  },
  bears: {
    bamboo: ["Split Cane Panda Cub", "Keeps the longest piece of bamboo balanced between its paws.", "br_panda"],
    honey: ["Honey Dip Sun Bear", "Checks the spoon for honey before looking in the jar.", "br_sun"],
    river: ["Laundry Day Raccoon", "Rinses the same stone until you take it away.", "br_raccoon"],
    snow: ["Frost Bib Polar Cub", "Scoops snow onto its chest and shakes itself all over the den.", "br_polar"],
  },
  sloths: {
    hammock: ["Blanket Fold Sloth", "Hangs from the edge of the hammock it meant to climb into.", "sl_twotoed"],
    scales: ["Shingleback Pangolin", "Pats the dirt down before curling up.", "sl_pangolin"],
    ants: ["Chalk Nose Tamandua", "Ends every walk with dust on the tip of its nose.", "sl_tamandua"],
    spring: ["Kettle Steam Dugong", "Sets off little waves as it breathes beside the spring bank.", "sl_dugong"],
  },
  raptors: {
    cliff: ["Weather Vane Kestrel", "Hovers over the arrow on the roof until the wind changes.", "rp_kestrel"],
    marsh: ["Broom Crest Crane", "Inspects its muddy toes before stepping onto the boardwalk.", "rp_crowned"],
    savanna: ["Quill Leg Secretarybird", "Marches past the same tuft of grass like it is on parade.", "rp_secretary"],
    cloud: ["Silk Bookmark Quetzal", "Lets one long feather hang down the side of the highest branch.", "rp_quetzal"],
  },
  peafowl: {
    lawn: ["Lace Curtain Peacock", "Fans beside the window whenever the curtain moves.", "pf_white"],
    coop: ["Feather Duster Silkie", "Rolls in dust and tracks the whole bath back into the coop.", "pf_silkie"],
    pond: ["Button Bill Call Duck", "Insists on following the biggest ripple in the pond.", "pf_callduck"],
    pergola: ["Kettle Lid Monal", "Turns its head until the light catches the green behind its eye.", "pf_monal"],
  },
  sharks: {
    sand: ["Pepper Speck Eagle Ray", "Fans sand off the same rock at feeding time.", "sh_eagleray"],
    coral: ["Saddle Patch Epaulette Shark", "Walks over the coral shelf and swims back under it.", "sh_epaulette"],
    kelp: ["Dried Ink Zebra Shark", "Settles where the moving kelp casts stripes.", "sh_zebra"],
    blue: ["Silver Shovel Bonnethead", "Turns a slow lap beneath the round viewing window.", "sh_bonnethead"],
  },
  otters: {
    kelp: ["Clamshell Pocket Otter", "Feels for its shell before it opens either eye.", "ot_sea"],
    creek: ["Silt Toe Small-Clawed Otter", "Presses both paws onto the creek bed before it dives.", "ot_smallclaw"],
    pine: ["Paper Cuff Stoat", "Pokes its head between two roots like a sleeve sticking out.", "ot_stoat"],
    ridge: ["Slate Step Wolverine", "Takes its nap on the one ledge nobody else can reach.", "ot_wolverine"],
  },
  camelids: {
    meadow: ["Spun Silk Suri Alpaca", "Drags one lock of fleece along the fence rail.", "cm_suri"],
    peaks: ["Cliff Path Guanaco", "Takes a steep detour whenever the terrace gets crowded.", "cm_guanaco"],
    dunes: ["Sackcloth Bactrian Calf", "Sleeps in a shallow dip with both humps showing.", "cm_bactrian"],
    frost: ["Snowbank Fringe Yak", "Walks away from the hay with a mouthful caught in its fringe.", "cm_yak"],
  },
  sealions: {
    cove: ["Salt Speck Seal", "Rolls toward whichever rock dries first.", "sl_spotted"],
    ice: ["Powder Puff Harp Seal", "Shakes snow off one flipper at a time.", "sl_harp"],
    kelp: ["Dock Bell Sea Lion", "Barks back whenever the keeper rings for lunch.", "sl_california"],
    deep: ["Boulder Blink Nerpa", "Looks like a rock until both eyes open at once.", "sl_baikal"],
  },
  redpandas: {
    bamboo: ["Brick Dust Red Panda", "Comes down the tree wearing a leaf on each ear.", "rp_styans"],
    lantern: ["Tea Scoop Tanuki", "Paws through the leaf litter until it finds the spoon.", "rp_tanuki"],
    canopy: ["Moss Shelf Olinguito", "Picks the shortest branch with the softest moss.", "rp_olinguito"],
    shrine: ["Lantern Soot Red Panda", "Brushes the shrine step with its tail every evening.", "rp_star"],
  },
  seahorses: {
    seafan: ["Pin Cushion Pygmy Seahorse", "Lets go of its sea fan only when it has picked the next place to hold.", "shs_pygmy"],
    kelp: ["Selvedge Leafy Seadragon", "Keeps its nose just beyond the edge of a kelp blade.", "shs_leafy"],
    grass: ["Quilt Stripe Pipefish", "Changes direction without bending its stiff little body.", "shs_harlequin"],
    moon: ["Milk Glass Seahorse", "Turns into a pale dot when the reef lamps go down.", "shs_pearl"],
  },
  songbirds: {
    nectar: ["Sugar Pin Bee Hummingbird", "Buzzes around tiny blossoms that the bigger birds pass over.", "sb_bee"],
    brook: ["Moss Stitch Fairywren", "Makes a nest so low it can step right out of it.", "sb_wren"],
    orchard: ["Patch Pocket Gouldian Finch", "Shakes loose seeds out of a fold in the feeder.", "sb_gouldian"],
    twilight: ["Night Window Fairywren", "Waits on the sill for the moths to come out.", "sb_moon"],
  },
  cetaceans: {
    arctic: ["Flour Cap Beluga", "Blows small bubbles that gather in one corner of the bay.", "ct_beluga"],
    lagoon: ["Skipping Stone Dolphin", "Sends a pebble gliding along the bottom with one nudge.", "ct_bottlenose"],
    river: ["Rain Barrel Irrawaddy Dolphin", "Stays where the raindrops stipple the surface.", "ct_irrawaddy"],
    star: ["Ink Patch Orca Calf", "Copies the older orcas and always turns half a beat late.", "ct_moonorca"],
  },
  savanna: {
    acacia: ["Stocking Step Okapi", "Steps delicately over fallen branches with its striped feet.", "sv_okapi"],
    plains: ["Dust Mop Cheetah Cub", "Sits in the dust it just kicked up and sneezes.", "sv_cheetah"],
    waterhole: ["Mud Plaster Rhino Calf", "Leans against the bank until the mud comes off its shoulder.", "sv_rhino"],
    sunset: ["Porch Ears Fox Kit", "Hears the supper dish coming before the sun clears the rocks.", "sv_batfox"],
  },
  owls: {
    belfry: ["Soot Rafter Screech Owl", "Crouches beside a smoke stain on the highest beam.", "ow_screech"],
    pines: ["Acorn Cap Tawny Owl", "Tucks a dry acorn cap into a notch on its favorite branch.", "ow_tawny"],
    desert: ["Clay Thumb Elf Owl", "Peers from a hollow just wider than the keeper's thumb.", "ow_elf"],
    tundra: ["Snow Trench Ural Owl", "Glides over the shallow trench where the wind collects snow.", "ow_ural"],
  },
  axolotls: {
    lotus: ["Honey Ripple Axolotl", "Rests where bright ripples break against the edge of a lily pad.", "ax_gold"],
    moss: ["Stone Moss Newt", "Waits on a wet stone with the same green mottling as its back.", "ax_marbled"],
    cave: ["Sootstone Melanoid Axolotl", "Settles under a shelf of dark limestone after feeding time.", "ax_melanoid"],
    glow: ["Glow Wick Axolotl", "Flicks its bright tail out from beneath one edge of a sunken leaf.", "ax_firefly"],
  },
};

const habitatCompanions = {
  cats: {
    sill: ["Windowbox Tabby", "Pats the outside of a flowerpot to check whether anything lives in it.", "cats_ginger"],
    parlour: ["Powder Room Persian", "Claims the vanity stool as soon as its cushion is straightened.", "cats_persian"],
    loft: ["Rafter Song Siamese", "Yowls into the attic vent and waits for its echo.", "cats_siamese"],
    wild: ["Felt Boot Pallas Cat", "Sits on its own tail when the rocks get cold.", "cats_pallas"],
  },
  pups: {
    lawn: ["Croquet Corgi", "Rolls every ball toward the same wicket.", "pups_corgi"],
    splash: ["Rain Gauge Retriever", "Brings the keeper a branch whenever the rain starts.", "pups_golden"],
    snooze: ["Tea Cozy Chow", "Sleeps standing up while someone warms its cushion.", "pups_chow"],
    trail: ["Breadcrumb Beagle", "Knows the route home from the smell of toast.", "pups_beagle"],
  },
  burrow: {
    dunes: ["Sunflower Cheek Hamster", "Empties both cheek pouches into the same jar lid.", "burrow_syrian"],
    meadow: ["Patch of Clover Rabbit", "Leaves a tidy circle in the clover where it grazes.", "burrow_american"],
    wood: ["Ash Fluff Chinchilla", "Shakes out its fur after every passage through the tunnel.", "burrow_chinchilla"],
    night: ["Soot Sock Ferret", "Pushes a feather through the narrowest gap in the fence.", "burrow_bfferret"],
  },
  barn: {
    paddock: ["Bracken Shetland Pony", "Picks a bracken frond and carries it around the field.", "barn_shetland"],
    hayloft: ["Black Button Valais Lamb", "Runs up the hay ramp and carefully backs down.", "barn_valais"],
    wallow: ["Peat Bog Highland Calf", "Leaves two muddy hoofprints on the barn step.", "barn_highland"],
    fell: ["Cream Bobbin Alpaca", "Tucks its head into its fleece when the hill wind blows.", "barn_huacaya"],
  },
  reef: {
    lily: ["Apricot Brush Koi", "Follows the brush that sweeps leaves off the pond.", "reef_kohaku"],
    river: ["Satin Pleat Betta", "Flares at the folds in a leaf drifting past the glass.", "reef_halfmoon"],
    coral: ["Ember Bib Clownfish", "Darts back into its anemone when the feeding ring moves.", "reef_clown"],
    moon: ["Night Shelf Octopus", "Keeps a neat row of stones on the shelf above its den.", "reef_octopus"],
  },
  grotto: {
    lagoon: ["Milk Thread Axolotl", "Flicks one gill every time a bubble reaches the surface.", "grotto_axolotl_leucistic"],
    canopy: ["Ceramic Blue Dart Frog", "Hops from leaf to leaf along the edge of the mist.", "grotto_azureus"],
    hollow: ["Moss Seam Frog", "Sits with its feet hidden so only its eyes give it away.", "grotto_mossy"],
    burrow: ["Pumpkin Seed Horned Frog", "Settles into a dip in the sand and waits for the scoop.", "grotto_pacman"],
  },
  glow: {
    nectar: ["Paper Crown Monarch", "Touches down on every other flower in the border.", "glow_monarch"],
    moonwalk: ["Pale Envelope Luna Moth", "Rests against the glass with its wings spread like opened mail.", "glow_luna"],
    orchid: ["Cream Petal Mantis", "Holds one foreleg out while it balances on a stem.", "glow_orchid_mantis"],
    logs: ["Walnut Shell Rhinoceros Beetle", "Pushes scraps of bark away from the mouth of its hollow.", "glow_rhino_beetle"],
  },
  amber: {
    fern: ["Fern Fork Triceratops", "Lifts soft fern fronds with the sides of its horns.", "amber_triceratops"],
    ridge: ["Pumice Jaw Tyrannosaur", "Sits on the ridge to watch loose stones tumble downhill.", "amber_tyrannosaurus"],
    shallows: ["Slate Ripple Plesiosaur", "Leaves a narrow wake between two banks of reeds.", "amber_plesiosaurus"],
    camp: ["Fleece Knot Mammoth", "Works burrs loose from its shaggy coat with its trunk.", "amber_woollymammoth"],
  },
  foxes: {
    timber: ["Crackleleaf Red Fox", "Takes the path where every dry leaf makes a different sound.", "fx_red"],
    snow: ["Frost Cuff Stoat", "Pokes its black tail tip out of the snow before its head.", "fx_stoat"],
    dune: ["Sunhat Fennec", "Tilts both ears to shade its eyes from the glass roof.", "fx_fennec"],
    bamboo: ["Bamboo Basket Tanuki", "Rolls dropped bamboo sleeves together in one corner.", "fx_tanuki"],
  },
  turtles: {
    lily: ["Paintbox Slider", "Climbs up the log where its red cheek catches the light.", "tu_slider"],
    bask: ["Biscuit Rim Tortoise", "Nibbles the ragged edges of leaves from the outside in.", "tu_hermann"],
    reed: ["Reed Snout Turtle", "Pokes its nose between reeds before it comes up to breathe.", "tu_pignose"],
    bog: ["Mud Buckle Snapping Turtle", "Kicks mud over the top of its shell and sits very still.", "tu_snapper"],
  },
  cephalopods: {
    tide: ["Clay Jar Octopus", "Pulls a bit of gravel inside to wedge the door shut.", "ce_common"],
    reef: ["Gilt Speck Cuttlefish", "Matches the changing shadows beneath a small coral ledge.", "ce_pharaoh"],
    deep: ["Sundial Nautilus", "Circles the sunken stone as slowly as its moving shadow.", "ce_nautilus"],
    glow: ["Milk Veil Moon Jelly", "Drifts along the glass until the water turns it back.", "ce_moonjelly"],
  },
  pouch: {
    cushions: ["Chestnut Hedgehog", "Piles soft scraps at the front of its sleeping box.", "po_hedgehog"],
    eucalyptus: ["Paper Sail Glider", "Launches from the highest branch and lands softly on a cushion.", "po_glider"],
    springs: ["Bath Mat Capybara", "Drips dry in the exact place where everyone wants to sit.", "po_capybara"],
    dust: ["Pewter Dust Chinchilla", "Checks that its bath is empty before it rolls over.", "po_chinchilla"],
  },
  crabs: {
    shells: ["Pencil Tip Hermit Crab", "Turns its newest shell over and over before trying it on.", "cr_hermit"],
    kelp: ["Ribbon Tail Seahorse", "Switches its grip each time the kelp brushes its snout.", "cr_seahorse"],
    coral: ["Quarry Chip Sea Star", "Hugs the flat side of a rock when the water runs fast.", "cr_seastar"],
    ancient: ["Silt Bean Sea Pig", "Leaves tiny dimples in the soft sand along the glass.", "cr_seapig"],
  },
  mythic: {
    hearth: ["Chimney Ash Drake", "Sneezes one spark into the hearth after every nap.", "my_drake"],
    moss: ["Roasted Rice Tea Tanuki", "Collects stray rice grains in a chipped saucer.", "my_teatanuki"],
    dream: ["Half Moon Baku", "Finishes other pets' dreams when they wake too early.", "my_baku"],
    star: ["Compass Light Kirin", "Turns toward the roof whenever a new star comes out.", "my_kirin"],
  },
  primates: {
    lemur: ["Rope Loop Ringtail", "Winds its tail around its feet while it watches the others climb.", "pr_ringtail"],
    tamarin: ["Cinnamon Thumb Marmoset", "Clings to the underside of a rail to inspect its cracks.", "pr_pygmy"],
    night: ["Button Eye Tarsier", "Watches a moving light without moving anything but its head.", "pr_tarsier"],
    tropics: ["Dropped Key Capuchin", "Collects small metal things and taps them on a branch.", "pr_capuchin"],
  },
  penguins: {
    floe: ["Apricot Bib Emperor Penguin", "Keeps its toes tucked under the next penguin in line.", "pg_emperor"],
    surf: ["Bootlace Rockhopper", "Trips over seaweed and jumps the rest of the way to shore.", "pg_rockhopper"],
    kelp: ["Rain Barrel Little Penguin", "Waits beneath the dock for the last drops to fall.", "pg_littleblue"],
    aurora: ["Snowcap Beluga Calf", "Blows bubbles under the ice and follows them to the edge.", "pg_beluga"],
  },
  bats: {
    tent: ["Quilt Fold Woolly Bat", "Sleeps inside a folded leaf with two feet sticking out.", "bt_woolly"],
    orchard: ["Damson Flying Fox", "Walks upside down along the branch to reach the softest fruit.", "bt_flyingfox"],
    moss: ["Boot Brush Kiwi", "Checks beneath wet leaves with the very tip of its bill.", "bt_kiwi"],
    belfry: ["Tin Bell Ghost Bat", "Waits until the old bell stops vibrating before it leaves.", "bt_ghost"],
  },
  unicorns: {
    meadow: ["Clover Stitch Unicorn", "Stops to untangle clover flowers from its mane.", "un_blossom"],
    sky: ["Sundog Comet Foal", "Runs beside a patch of light that floats over the clouds.", "un_comet"],
    moon: ["Night Ink Moon Mare", "Leaves dark hoofprints that brighten when mist rolls in.", "un_moonmare"],
    sun: ["Gilt Window Unicorn", "Stands in a square of sunlight until it moves off the floor.", "un_solaris"],
  },
  deer: {
    meadow: ["Freckle Coat Sika Fawn", "Stays in the meadow until flies settle on its nose.", "dr_sika"],
    mini: ["Almond Tip Dik-Dik", "Runs under the low gate and waits on the far side.", "dr_dikdik"],
    mist: ["Smoke Brow Roe Deer", "Steps to the crest when fog fills the lower path.", "dr_roe"],
    grove: ["Candle Wax White Hart", "Lingers under a branch where melted wax has dried.", "dr_whitehart"],
  },
  bears: {
    bamboo: ["Hazelnut Qinling Cub", "Licks bamboo juice off the back of each paw.", "br_qinling"],
    honey: ["Honey Ring Spectacled Bear", "Inspects the rim of an empty honey pot before leaving it.", "br_spectacled"],
    river: ["Clay Paw Brown Bear", "Dips one foot in the water and shakes it into the grass.", "br_brown"],
    snow: ["Sleet Coat Grolar Cub", "Digs a shallow trench and lies down with its nose on the edge.", "br_grolar"],
  },
  sloths: {
    hammock: ["Frayed Rope Sloth", "Hangs by the neat end of the rope and picks at the loose threads.", "sl_threetoed"],
    scales: ["Tin Roof Armadillo", "Ducks under the lowest board when rain hits the porch.", "sl_nineband"],
    ants: ["Long Lunch Anteater", "Checks every crack around the yard before it heads home.", "sl_anteater"],
    spring: ["Pebble Rest Manatee", "Settles beside a rounded stone just above the warmest vent.", "sl_manatee"],
  },
  raptors: {
    cliff: ["Chalk Ledge Peregrine", "Launches from a pale ledge as soon as its shadow reaches the wall.", "rp_peregrine"],
    marsh: ["Russet Cap Crane", "Steps around floating leaves without disturbing them.", "rp_redcrown"],
    savanna: ["Dry Wind Albatross", "Walks into the breeze until its wings lift on their own.", "rp_albatross"],
    cloud: ["Spool Tail Bird of Paradise", "Clears a patch on the branch before it starts to dance.", "rp_paradise"],
  },
  peafowl: {
    lawn: ["Brocade Lawn Peafowl", "Paces the lawn until its train is dry enough to lift.", "pf_indian"],
    coop: ["Powder Puff Polish Hen", "Comes out of the coop with straw stuck in its crest.", "pf_polish"],
    pond: ["Jet Bead Black Swan", "Paddles past the windows to see its reflection in each one.", "pf_blackswan"],
    pergola: ["Apricot Collar Pheasant", "Rests at the far end of the pergola when the lamps come on.", "pf_golden"],
  },
  sharks: {
    sand: ["Sand Sifter Cownose Ray", "Wiggles down into the sand and leaves its eyes in the open.", "sh_cownose"],
    coral: ["Bamboo Slat Shark", "Sleeps between two long narrow stones on the reef floor.", "sh_bamboo"],
    kelp: ["Pepper Belt Leopard Shark", "Glides into the kelp shadows as soon as the surface brightens.", "sh_leopard"],
    blue: ["Dotted Chart Whale Shark", "Follows an invisible line between the two big viewing windows.", "sh_whaleshark"],
  },
  otters: {
    kelp: ["Sea Glass Otter", "Spins a cloudy bit of glass between its paws before every nap.", "ot_moon"],
    creek: ["Millrace Mink", "Takes the narrow route beside the mill wheel as soon as it stops.", "ot_mink"],
    pine: ["Soot Cuff Fisher", "Hides its supper high in a branch and then forgets which branch.", "ot_fisher"],
    ridge: ["Prairie Sock Ferret", "Rushes out of a burrow with one dark foot held in the air.", "ot_ferret"],
  },
  camelids: {
    meadow: ["Fern Basket Llama", "Carries a fern sprig in its fleece until someone notices.", "cm_llama"],
    peaks: ["Corkscrew Horn Markhor", "Scratches its shoulder with the tip of a curling horn.", "cm_markhor"],
    dunes: ["Fig Basket Dromedary", "Reaches over the gate for the figs that fall on the far side.", "cm_dromedary"],
    frost: ["Chalkstep Goral", "Plants both front feet on a tiny ledge and watches the snow drift past.", "cm_goral"],
  },
  sealions: {
    cove: ["Sandpocket Monk Seal", "Shoves its muzzle into a dry hollow to get out of the wind.", "sl_monk"],
    ice: ["Licorice Ribbon Seal", "Slides belly first across the floe and looks back at the trail.", "sl_ribbon"],
    kelp: ["Harbormaster Steller Sea Lion", "Claims the outermost rock before the tide comes in.", "sl_steller"],
    deep: ["Tea Stain Walrus Calf", "Blows bubbles around a shell until it tips upright.", "sl_walrus"],
  },
  redpandas: {
    bamboo: ["Bamboo Peel Red Panda", "Tucks the strips it peeled off its lunch under a flat stone.", "rp_bamboo"],
    lantern: ["Maple Tassel Red Panda", "Drops the same leaf off the veranda to watch it spin.", "rp_maple"],
    canopy: ["Spindle Tail Cacomistle", "Uses its tail as a counterweight while it reaches for a blossom.", "rp_cacomistle"],
    shrine: ["Incense Ash Panda", "Leaves a single print on the step where the incense ash gathers.", "rp_celestial"],
  },
  seahorses: {
    seafan: ["Seam Ripper Thorny Seahorse", "Turns sideways to slip through a narrow fork in the sea fan.", "shs_thorny"],
    kelp: ["Persimmon Ruby Seadragon", "Pauses wherever pale kelp catches the light along its fins.", "shs_ruby"],
    grass: ["Paper Straw Pipefish", "Stays level with the bent stalks after the current changes.", "shs_banded"],
    moon: ["Afterglow Astral Seadragon", "Leaves the reef arch just as the night lamps come on.", "shs_astral"],
  },
  songbirds: {
    nectar: ["Hibiscus Sip Sunbird", "Checks every blossom on the same stem before moving to the next.", "sb_sunbird"],
    brook: ["Porch Rail Bluebird", "Hops along the rail and waits for the crumbs to fall.", "sb_bluebird"],
    orchard: ["Apron Stain Tanager", "Gets a little purple berry juice on its breast every morning.", "sb_tanager"],
    twilight: ["Prism Throat Hummingbird", "Turns in place until a stripe of light crosses its throat.", "sb_aurora"],
  },
  cetaceans: {
    arctic: ["Spiral Chalk Narwhal", "Swims below the ice until it finds a gap wide enough for its tusk.", "ct_narwhal"],
    lagoon: ["Inkblot Commerson Dolphin", "Darts across the sand and disappears into the shadow of the next wave.", "ct_commerson"],
    river: ["Pencil Ring Vaquita", "Breathes once in the quiet strip between the channels.", "ct_vaquita"],
    star: ["Chalk Mark Risso Calf", "Glides past the window at the same depth on every lap.", "ct_risso"],
  },
  savanna: {
    acacia: ["Clothespin Giraffe Calf", "Picks a leaf by its stem and shakes it before taking a bite.", "sv_giraffe"],
    plains: ["Half Ink Quagga Foal", "Rubs its neck against a post where the bark has worn smooth.", "sv_quagga"],
    waterhole: ["Pond Pudding Hippo Calf", "Opens both eyes when the water covers its ears.", "sv_hippo"],
    sunset: ["Copper Shingle Pangolin", "Unrolls slowly when the heat has left the stones.", "sv_pangolin"],
  },
  owls: {
    belfry: ["Bell Shadow Great Horned Owl", "Tilts its ear tufts forward when the bell rope brushes the floor.", "ow_greathorned"],
    pines: ["Bark Seam Long-Eared Owl", "Squeezes beside the trunk and keeps its tufts level with the bark.", "ow_longeared"],
    desert: ["Dry Echo Boobook", "Calls twice from a gully and waits for the second echo to come back.", "ow_boobook"],
    tundra: ["Milk Glass Snowy Owl", "Sits above the frost line with both feet buried in its feathers.", "ow_snowy"],
  },
  axolotls: {
    lotus: ["Apricot Petal Axolotl", "Nudges a fallen petal under the shade of a lily pad.", "ax_sakura"],
    moss: ["Copper Dot Kaiser Newt", "Steps between two stones with its bright stripe just above the moss.", "ax_kaiser"],
    cave: ["Limestone Thread Olm", "Follows the trickle from the ceiling all the way around the pool.", "ax_olm"],
    glow: ["Blue Spark Axolotl", "A scatter of pale specks lights up as it turns toward the glass.", "ax_starlight"],
  },
};

const houseChaseArrivals = {
  cats: ["loft", "Afterimage Siamese", "Follows the thin stripe of light beneath a closed door.", "cats_siamese", 0],
  pups: ["snooze", "Last Train Greyhound", "Wakes at a distant whistle and is asleep again before it fades.", "pups_greyhound", 1],
  burrow: ["wood", "Silver Shavings Chinchilla", "Leaves a dust outline on the shelf where it slept.", "burrow_chinchilla", 2],
  barn: ["paddock", "Blue Ribbon Fjord Pony", "Knows which gate opens by the sound of its hinges.", "barn_fjord", 3],
  reef: ["river", "Stained Glass Halfmoon Betta", "Folds its tail like a fan as it slips behind the reeds.", "reef_halfmoon", 0],
  grotto: ["hollow", "Coal Vein Fire Salamander", "Paces the inside of a log where the bark still holds the day's heat.", "grotto_firesal", 1],
  glow: ["orchid", "Black Velvet Peacock Spider", "Raises its fan only when the orchid lamps go down.", "glow_peacock_spider", 2],
  amber: ["fern", "Slate Plate Stegosaur", "Keeps its back plates in the last patch of sun.", "amber_stegosaurus", 3],
  foxes: ["dune", "Quiet Hour Bat-Eared Fox", "Hears the keeper put the latch down without making a sound.", "fx_bateared", 0],
  turtles: ["reed", "Broken Mirror Terrapin", "Waits just below the surface where the ripples split its reflection.", "tu_diamond", 1],
  cephalopods: ["tide", "Porcelain Mask Coconut Octopus", "Closes its shells over a collection of tiny white stones.", "ce_coconut", 2],
  pouch: ["dust", "Snowline Pika", "Keeps a single silver stem at the top of its hay pile.", "po_pika", 3],
  crabs: ["ancient", "Old Coin Horseshoe Crab", "Settles into the sand with the edge of its shell showing.", "cr_horseshoe", 0],
  mythic: ["moss", "Hollow Bell Kodama", "Rings when no one is standing close enough to touch it.", "my_kodama", 1],
  primates: ["lemur", "Ember Mantle Ruffed Lemur", "Sits where the last sunset light catches its shoulders.", "pr_redruffed", 2],
  penguins: ["kelp", "Harbor Ink Little Penguin", "Swims beneath the dark side of the harbor wall.", "pg_littleblue", 3],
  bats: ["tent", "Ivory Fold Tent Bat", "Pulls a dry leaf across the opening before it goes to sleep.", "bt_honduran", 0],
  unicorns: ["sun", "Black Sun Unicorn", "Casts a round shadow even in the afternoon.", "un_solaris", 1],
  deer: ["mini", "Pinprick Pudu", "Steps through the thicket without shaking a single leaf.", "dr_pudu", 2],
  bears: ["river", "Riverglass Brown Bear", "Waits for the pool to clear before putting a paw in.", "br_brown", 3],
  sloths: ["ants", "Copper Vest Tamandua", "Leaves a neat line of claw marks up one side of its favorite tree.", "sl_tamandua", 0],
  raptors: ["cloud", "Afterrain Quetzal", "Shakes one drop from its tail and sends the whole branch bouncing.", "rp_quetzal", 1],
  peafowl: ["pond", "Black Pearl Swan", "Makes a broad circle around the shadow of the footbridge.", "pf_blackswan", 2],
  sharks: ["kelp", "Night Print Zebra Shark", "Glides along the stripes of light left between the kelp fronds.", "sh_zebra", 3],
  otters: ["creek", "Deepbank Giant Otter", "Leaves a stone on the bank before every swim.", "ot_giant", 0],
  camelids: ["dunes", "Last Light Bactrian Calf", "Waits until its two shadows become one before walking home.", "cm_bactrian", 1],
  sealions: ["ice", "Ink Ring Ice Seal", "Peeks from a breathing hole and vanishes behind its reflection.", "sl_ringed", 2],
  redpandas: ["canopy", "Mothlight Olinguito", "Climbs down the trunk only after the orchard lamps attract moths.", "rp_olinguito", 3],
  seahorses: ["grass", "Ghost Stitch Pipefish", "Hangs between two blades of grass without touching either one.", "shs_ghost", 0],
  songbirds: ["orchard", "Brocade Gouldian Finch", "Drops one bright seed hull beside the feeder every morning.", "sb_gouldian", 1],
  cetaceans: ["lagoon", "Whitecap Spinner Dolphin", "Makes one last turn under the crest of a breaking wave.", "ct_spinner", 2],
  savanna: ["waterhole", "Storm Dust Rhino Calf", "Follows the edge of a rain cloud across the waterhole.", "sv_rhino", 3],
};
const habitatChaseArrivals = {
  cats: ["wild", "Sundown Sand Cat", "Appears on the warmest stone after its shadow has stretched into the dunes.", "cats_sand", 0],
  pups: ["splash", "Harbor Fog Newfoundland", "Brings the floating rope back through fog without making a splash.", "pups_newf", 1],
  burrow: ["meadow", "After Rain Dutch Rabbit", "Hops between patches of clover without touching the muddy paths.", "burrow_dutch", 2],
  barn: ["wallow", "Peat Smoke Highland Calf", "Stands in the shallow mud until its reflection vanishes at dusk.", "barn_highland", 3],
  reef: ["moon", "Last Light Moon Jelly", "Rises through the dark water just after the final lamp goes off.", "reef_moonjelly", 0],
  grotto: ["canopy", "Ink Spot Dart Frog", "Shows a flash of blue from a fold in the leaves before hopping out of sight.", "grotto_azureus", 1],
  glow: ["logs", "Coal Button Rhinoceros Beetle", "Pushes a chip of bark uphill and rides it back down.", "glow_rhino_beetle", 2],
  amber: ["shallows", "Frost Wake Plesiosaur", "Draws two white ribbons on the water as it passes.", "amber_plesiosaurus", 3],
  foxes: ["bamboo", "Temple Smoke Tanuki", "Waits between bamboo stems until the last incense curl has gone.", "fx_tanuki", 0],
  turtles: ["lily", "Inkstroke Painted Turtle", "Keeps to the strip of dark water between two lines of lily pads.", "tu_painted", 1],
  cephalopods: ["glow", "Lighthouse Firefly Squid", "Flashes once from the bottom and again beside the surface.", "ce_firefly", 2],
  pouch: ["springs", "Steam Veil Capybara", "Settles where the warmest spring sends steam across the path.", "po_capybara", 3],
  crabs: ["kelp", "Ribbon Ghost Seadragon", "Turns with the kelp without ever touching the leaves.", "cr_leafydragon", 0],
  mythic: ["hearth", "Stove Door Drake", "Watches from inside the hearth until the iron door cools.", "my_drake", 1],
  primates: ["tropics", "Night Rope Gibbon", "Swings through the canopy just as the ropes stop moving.", "pr_gibbon", 2],
  penguins: ["floe", "Blue Ice Emperor Penguin", "Stands beside the lake until the fresh ice reflects its chest.", "pg_emperor", 3],
  bats: ["moss", "Fern Lantern Kakapo", "Parts the ferns with its chest and leaves them standing behind it.", "bt_kakapo", 0],
  unicorns: ["sky", "High Wind Pegasus", "Glides between two clouds and lands without folding its wings.", "un_pegasus", 1],
  deer: ["mist", "Smoke Path Roe Deer", "Steps onto the path only when both ends vanish into fog.", "dr_roe", 2],
  bears: ["bamboo", "Cinder Bib Qinling Bear", "Emerges from the bamboo with a charred stick carried sideways in its mouth.", "br_qinling", 3],
  sloths: ["spring", "Spring Glass Dugong", "Turns toward the one spot where ripples never reach the bank.", "sl_dugong", 0],
  raptors: ["marsh", "Red Lantern Crane", "Looks down into the pool as the last red reflection passes.", "rp_redcrown", 1],
  peafowl: ["lawn", "Frost Brocade Peacock", "Opens its train just as the grass starts to sparkle.", "pf_white", 2],
  sharks: ["sand", "Midnight Speck Eagle Ray", "Sweeps a neat path through the sand beneath the tank lights.", "sh_eagleray", 3],
  otters: ["kelp", "Moon Shell Sea Otter", "Floats out of the kelp with a shell open on its chest.", "ot_moon", 0],
  camelids: ["peaks", "Shale Edge Guanaco", "Follows the thin ledge where the morning shadow ends.", "cm_guanaco", 1],
  sealions: ["kelp", "Tide Rope Sea Lion", "Circles the loose end of an old mooring rope when the current slackens.", "sl_galapagos", 2],
  redpandas: ["bamboo", "Rain Ink Red Panda", "Climbs along the bamboo that bends closest to the roof.", "rp_styans", 3],
  seahorses: ["kelp", "Velvet Kelp Weedy Seadragon", "Slides into the space left by a kelp ribbon turning in the current.", "shs_weedy", 0],
  songbirds: ["brook", "Kingfisher After Dark", "Dips its bill in the brook after the last reflection fades.", "sb_kingfisher", 1],
  cetaceans: ["river", "Mulberry Dusk River Dolphin", "Breaks the surface among the last petals drifting downstream.", "ct_pink", 2],
  savanna: ["acacia", "Acacia Shade Okapi", "Stands with its striped legs hidden in shadows cast by low branches.", "sv_okapi", 3],
  owls: ["pines", "Hushglass Great Grey Owl", "Crosses between two pines without stirring the fog beneath them.", "ow_greatgrey", 2],
  axolotls: ["cave", "Ink Pearl Chimera Axolotl", "Pokes its pale side into the moonlight while its dark side stays in the cave.", "ax_chimera", 1],
};

const chasePalettes = [
  ["#353248", "#f3e9d8", "#e9ad54"],
  ["#34475d", "#dbeaf0", "#a5ddda"],
  ["#684053", "#edceb8", "#e6a872"],
  ["#465b52", "#e7edcd", "#b4a2e7"],
];

// One more collectible for each main house: habitat, tier, art, name, note, palette.
const houseSpotlights = {
  cats: ["sill", "c", "cats_tuxedo", "Postmark Tuxedo Kitten", "Waits until the mail slot shuts to investigate what came through.", 0],
  pups: ["trail", "r", "pups_dachsmooth", "Lost Glove Dachshund", "Returns from every walk with something soft that belonged to someone.", 1],
  burrow: ["wood", "e", "burrow_gerbil", "Sawdust Pocket Gerbil", "Moves the shavings out of its tunnel a pinch at a time.", 2],
  barn: ["hayloft", "l", "barn_babydoll", "Shepherd's Lantern Lamb", "Gets up whenever the lantern swings across its stall.", 3],
  reef: ["moon", "e", "reef_moonjelly", "Tracing Paper Moon Jelly", "Looks almost transparent until it drifts across the tank lamp.", 4],
  grotto: ["canopy", "c", "grotto_redeye", "Raindrop Tree Frog", "Moves to the leaf with the biggest drop and sits underneath it.", 5],
  glow: ["logs", "r", "glow_pill_woodlouse", "Pebble Button Woodlouse", "Rolls away from the light and uncurls under the same strip of bark.", 0],
  amber: ["ridge", "l", "amber_velociraptor", "Geode Claw Raptor", "Taps the hollow stones on the ridge and walks past the solid ones.", 1],
  foxes: ["snow", "e", "fx_arctic", "Snow Fence Arctic Fox", "Walks a perfect line along the tops of the fence drifts.", 2],
  turtles: ["bask", "c", "tu_hermann", "Crumb Trail Tortoise", "Follows the loose crumbs that fall from its own lunch.", 3],
  cephalopods: ["deep", "r", "ce_dumbo", "Velvet Drift Dumbo Octopus", "Hovers beneath a ledge until the current twists its fins.", 4],
  pouch: ["springs", "l", "po_capybara", "Hot Springs Capybara", "Sinks into a warm pool until its whiskers rest on the water.", 5],
  crabs: ["shells", "c", "cr_hermit", "Clay Bead Hermit Crab", "Drags its shell to the edge of the wet sand and digs in for the night.", 0],
  mythic: ["star", "l", "my_foopup", "Rooftop Guardian Pup", "Sits beside the ridge tiles whenever the street lanterns go out.", 1],
  primates: ["tamarin", "r", "pr_goldenlion", "Papaya Bib Tamarin", "Steps through the branches with fruit juice still drying on its chest.", 2],
  penguins: ["surf", "e", "pg_rockhopper", "Breakwater Rockhopper", "Jumps onto the rocks as the last wave drains away.", 3],
  bats: ["belfry", "l", "bt_sawwhet", "Little Bell Saw-Whet Owl", "Takes the perch beside the bell rope after the tower closes.", 4],
  unicorns: ["meadow", "c", "un_teacup", "Daisy Chain Teacup Unicorn", "Comes home with tufted grass looped around one hoof.", 5],
  deer: ["mist", "r", "dr_muntjac", "Soft Rain Muntjac", "Stands in a patch of drizzle until its ears are soaked.", 0],
  bears: ["honey", "e", "br_sun", "Wax Comb Sun Bear", "Brings an empty honeycomb to the keeper and waits for a refill.", 1],
  sloths: ["scales", "r", "sl_nineband", "Copper Latch Armadillo", "Inspects the latch on the low gate from underneath.", 2],
  raptors: ["marsh", "c", "rp_redcrown", "Marsh Thread Crane", "Walks through reeds without bending the ones it passes.", 3],
  peafowl: ["pergola", "e", "pf_monal", "Verdigris Monal", "Turns slowly under the pergola until its head flashes blue.", 4],
  sharks: ["sand", "l", "sh_eagleray", "Marble Fringe Eagle Ray", "Skims so close to the sand that both fin tips leave tracks.", 5],
  otters: ["pine", "c", "ot_marten", "Pinecone Pocket Marten", "Leaves dry cone scales in the crook of its favorite branch.", 0],
  camelids: ["peaks", "r", "cm_vicuna", "Felt Ridge Vicuña", "Stops on the ridge to shake the grit out of its wool.", 1],
  sealions: ["cove", "e", "sl_spotted", "Pebble Dot Spotted Seal", "Rolls across the same patch of pale pebbles every afternoon.", 2],
  redpandas: ["lantern", "l", "rp_tanuki", "Lantern Sweep Tanuki", "Brushes the veranda steps with its tail before closing time.", 3],
  seahorses: ["grass", "c", "shs_dwarf", "Needle Thread Dwarf Seahorse", "Changes grass stems when a snail gets too close.", 4],
  songbirds: ["brook", "r", "sb_kingfisher", "Rain Gauge Kingfisher", "Drops off its perch and glides just above the brook.", 5],
  cetaceans: ["arctic", "e", "ct_beluga", "Ice Bubble Beluga", "Blows a ring under the ice and chases it until it breaks.", 0],
  savanna: ["plains", "l", "sv_serval", "Bramble Ear Serval Kit", "Freezes with both ears pointed at the grass where it heard a rustle.", 1],
};

const additionalHouseSpotlights = {
  cats: [
    ["loft", "l", "cats_sphynx", "Patchwork Sphynx", "Sleeps across the seam between two warm quilts.", 0],
    ["parlour", "r", "cats_mainecoon", "Velvet Curtain Maine Coon", "Catches the curtain tie and holds it until the room goes quiet.", 0],
    ["wild", "e", "cats_sand", "Dune Post Sand Cat", "Watches lizards from the lee of a low marker stone.", 1],
  ],
  pups: [
    ["snooze", "c", "pups_chow", "Footstool Chow", "Naps beside the footstool until someone puts a blanket over it.", 1],
    ["lawn", "c", "pups_bordercollie", "Stray Ball Border Collie", "Rounds up every ball and leaves the oldest one by the gate.", 2],
    ["splash", "e", "pups_newf", "Float Rope Newfoundland", "Brings the floating rope back with all the leaves still tangled in it.", 3],
  ],
  burrow: [
    ["meadow", "r", "burrow_dutch", "Clover Cuff Dutch Rabbit", "Washes its front paws every time it comes in from the meadow.", 2],
    ["dunes", "c", "burrow_gerbil", "Sand Ladder Gerbil", "Climbs a rough strip of bark and jumps down the other side.", 4],
    ["night", "l", "burrow_bfferret", "Nocturne Prairie Ferret", "Emerges after dusk and inspects each burrow entrance in turn.", 5],
  ],
  barn: [
    ["fell", "c", "barn_reindeer", "Snow Gate Reindeer Calf", "Scrapes the snow from the gate so the smaller calves can pass.", 3],
    ["paddock", "r", "barn_fjord", "Harness Bell Fjord Pony", "Trots up when it hears the harness lifted from its peg.", 0],
    ["wallow", "e", "barn_highland", "Bog Cotton Highland Calf", "Wades through the soft part of the field with seed fluff on its nose.", 1],
  ],
  reef: [
    ["river", "r", "reef_halfmoon", "Blue Glaze Halfmoon Betta", "Opens its tail only when the light comes through the reeds.", 4],
    ["lily", "c", "reef_oranda", "Spoonful Oranda", "Hovers below the feeder and tastes the bubbles.", 2],
    ["coral", "l", "reef_bluetang", "Cobalt Reef Tang", "Turns just far enough to flash blue between two coral fans.", 3],
  ],
  grotto: [
    ["burrow", "l", "grotto_rainfrog", "Thunder Pocket Rain Frog", "Hears the first rumble and buries itself up to its eyes.", 5],
    ["lagoon", "e", "grotto_axolotl_wild", "Rain Barrel Axolotl", "Appears from a drainpipe when the water level rises.", 4],
    ["hollow", "r", "grotto_mossy", "Stump Shade Mossy Frog", "Slips into a crack when the keeper moves its stump.", 5],
  ],
  glow: [
    ["orchid", "e", "glow_orchid_mantis", "Porcelain Orchid Mantis", "Unfolds one foreleg whenever a petal brushes its perch.", 0],
    ["nectar", "c", "glow_bumblebee", "Thistle Basket Bumblebee", "Makes one last trip back to the tallest thistle.", 0],
    ["moonwalk", "l", "glow_luna", "Silver Hem Luna Moth", "Settles so its wing tails follow the seam in the glass.", 1],
  ],
  amber: [
    ["shallows", "c", "amber_dactylioceras", "Spiral Chalk Ammonite", "Drifts above the sand without leaving a shadow for long.", 1],
    ["fern", "r", "amber_stegosaurus", "Fern Shade Stegosaur", "Walks with only its back plates showing above the ferns.", 2],
    ["camp", "e", "amber_smilodon", "Briar Tooth Sabercat", "Lies beside the briars and swats at loose leaves.", 3],
  ],
  foxes: [
    ["dune", "r", "fx_fennec", "Sandshade Fennec", "Sleeps in the cool strip beneath a folded awning.", 2],
    ["timber", "c", "fx_red", "Sapwood Red Fox", "Checks the end of a fallen log for anything the rain washed out.", 4],
    ["bamboo", "l", "fx_tanuki", "Temple Step Tanuki", "Sets a leaf on each step before settling on the lowest one.", 5],
  ],
  turtles: [
    ["reed", "l", "tu_diamond", "Rain Check Terrapin", "Climbs up to bask the moment the rain stops.", 3],
    ["lily", "r", "tu_painted", "Reed Paint Turtle", "Basks beside the old brush the keeper uses to clean the rocks.", 0],
    ["bog", "e", "tu_matamata", "Bog Bark Mata Mata", "Rests with its snout between two strips of sunken bark.", 1],
  ],
  cephalopods: [
    ["reef", "e", "ce_flamboyant", "Plum Ink Cuttlefish", "Turns plum as it passes a dark patch of coral.", 4],
    ["tide", "c", "ce_coconut", "Clamshell Stitch Octopus", "Closes two empty shells over its head when the lights get too bright.", 2],
    ["glow", "l", "ce_firefly", "Phosphor Wick Firefly Squid", "Sends one flash along the edge of the tank before drifting down.", 3],
  ],
  pouch: [
    ["eucalyptus", "c", "po_koala", "Leaf Fold Koala", "Holds a leaf in its paw even after it falls asleep.", 5],
    ["cushions", "r", "po_longear", "Linen Pocket Hedgehog", "Pulls loose linen into a corner and sleeps beneath the pile.", 4],
    ["dust", "e", "po_pika", "Broom Straw Pika", "Adds a tall stem to its haypile and keeps pushing it back upright.", 5],
  ],
  crabs: [
    ["kelp", "e", "cr_leafydragon", "Pale Frill Leafy Seadragon", "Barely moves until the kelp around it changes direction.", 0],
    ["coral", "c", "cr_cleaner", "Fan Coral Cleaner Shrimp", "Inspects the underside of each fan, one branch at a time.", 0],
    ["ancient", "l", "cr_seapig", "Deep Silt Sea Pig", "Churns up a tiny cloud whenever it turns toward the glass.", 1],
  ],
  mythic: [
    ["moss", "c", "my_kodama", "Dew Bell Kodama", "Rings softly when drops fall into the hollow of its head.", 1],
    ["hearth", "r", "my_drake", "Stove Ash Drake", "Curls around a cold iron poker until it glows again.", 2],
    ["dream", "e", "my_baku", "Folded Map Baku", "Walks in circles while it dreams about finding a shortcut.", 3],
  ],
  primates: [
    ["lemur", "c", "pr_ringtail", "Ash Stripe Ringtail", "Stretches out along a branch with its tail dangling below.", 2],
    ["night", "r", "pr_slowloris", "Lantern Oil Loris", "Edges along the branch that stays warm after the lamp goes out.", 4],
    ["tropics", "l", "pr_gibbon", "Swing Bell Gibbon", "Times its longest swing so it lands as a bell rings.", 5],
  ],
  penguins: [
    ["aurora", "l", "pg_narwhal", "Green Arc Narwhal", "Follows a thin stripe of green light along the underside of the ice.", 3],
    ["floe", "c", "pg_king", "Snow Boot King Penguin", "Scrapes the snow off one foot with the other.", 0],
    ["kelp", "e", "pg_littleblue", "Dock Shadow Little Penguin", "Waits underneath the dock while the others cross into the light.", 1],
  ],
  bats: [
    ["tent", "e", "bt_woolly", "Flannel Fold Woolly Bat", "Tucks both wings into a leaf already folded by the wind.", 4],
    ["orchard", "c", "bt_flyingfox", "Plum Kernel Flying Fox", "Carries the pit back to its branch after it finishes a plum.", 2],
    ["moss", "l", "bt_kakapo", "Moss Quilt Kakapo", "Pushes into a low fern bed until only its face shows.", 3],
  ],
  unicorns: [
    ["sun", "e", "un_crystalkirin", "Sun Dial Crystal Kirin", "Stands over a stone dial and follows its own shadow home.", 5],
    ["sky", "r", "un_pegasus", "Gale Ribbon Pegasus", "Bends one wing into the wind to slow down before it lands.", 4],
    ["moon", "l", "un_starmane", "Star Loom Mare", "Snags a filament of moonlight in its mane at the stable door.", 5],
  ],
  deer: [
    ["mini", "l", "dr_pudu", "Teacup Thicket Pudu", "Fits through the smallest gap in the hedge without shaking a leaf.", 0],
    ["meadow", "c", "dr_sika", "New Grass Sika Fawn", "Wakes where the path meets the first lush patch of grass.", 0],
    ["grove", "e", "dr_whitehart", "Wax Seal White Hart", "Listens beside a gate that nobody opens anymore.", 1],
  ],
  bears: [
    ["river", "c", "br_raccoon", "River Sieve Raccoon", "Rinses an empty shell until every grain of sand comes loose.", 1],
    ["bamboo", "r", "br_panda", "Bamboo Basket Panda Cub", "Pulls the basket close and sorts its lunch by the length of each stem.", 2],
    ["snow", "l", "br_polar", "Hail Coat Polar Cub", "Shakes itself every time ice starts collecting on its ears.", 3],
  ],
  sloths: [
    ["ants", "r", "sl_tamandua", "Pale Apron Tamandua", "Rests against a warm wall before sniffing along the baseboards.", 2],
    ["hammock", "c", "sl_twotoed", "Soft Knot Two-Toed Sloth", "Chooses the hammock with a knot it can use as a pillow.", 4],
    ["spring", "e", "sl_dugong", "Warm Eddy Dugong", "Stays inside the little swirl where warm water meets the bank.", 5],
  ],
  raptors: [
    ["savanna", "e", "rp_secretary", "Dust Hem Secretarybird", "Steps high through dry grass and shakes the seeds out of its feathers.", 3],
    ["cliff", "r", "rp_kestrel", "Chalk Draft Kestrel", "Hovers above a notch in the cliff where the wind pushes upward.", 0],
    ["cloud", "l", "rp_quetzal", "Glass Thread Quetzal", "Threads its long tail between branches each time it turns.", 1],
  ],
  peafowl: [
    ["pond", "r", "pf_callduck", "Button Wake Call Duck", "Quacks when the ripples from the dock reach its feet.", 4],
    ["lawn", "c", "pf_indian", "Dew Button Peafowl", "Waits on the walk until the rain has dried off the lawn.", 2],
    ["coop", "e", "pf_silkie", "Thimble Puff Silkie", "Sits in the feed scoop until someone tries to pick it up.", 3],
  ],
  sharks: [
    ["kelp", "c", "sh_leopard", "Kelp Brush Leopard Shark", "Flicks its tail against the fringe of the kelp as it swims by.", 5],
    ["coral", "r", "sh_epaulette", "Tide Stitch Epaulette Shark", "Walks its fins over the uneven reef when the water runs low.", 4],
    ["blue", "l", "sh_whaleshark", "Silver Chart Whale Shark", "Follows the pale edge of the viewing lights on every lap.", 5],
  ],
  otters: [
    ["kelp", "r", "ot_sea", "Tidepan Sea Otter", "Floats with an upside down shell on its stomach.", 0],
    ["creek", "e", "ot_north", "Millstone River Otter", "Slides down the wet side of the old millstone.", 1],
    ["ridge", "l", "ot_badger", "Slate Mask Badger", "Drops a smooth stone outside its den before settling inside.", 2],
  ],
  camelids: [
    ["meadow", "c", "cm_suri", "Spindle Lock Suri Alpaca", "Hooks a loose strand of wool over a fence rail.", 3],
    ["dunes", "e", "cm_bactrian", "Dune Saddle Bactrian Calf", "Sits where the wind draws a line between its humps.", 4],
    ["frost", "l", "cm_yak", "Ice Fringe Yak Calf", "Brings a fringe full of frost into the warm hayloft.", 5],
  ],
  sealions: [
    ["ice", "c", "sl_harp", "Snow Drift Harp Seal", "Blends into a drift until it opens its eyes.", 0],
    ["kelp", "r", "sl_california", "Buoy Bell Sea Lion", "Barks every time the little buoy taps the rocks.", 1],
    ["deep", "l", "sl_baikal", "Pale Stone Nerpa", "Turns upright beside a stone almost the same color as its back.", 2],
  ],
  redpandas: [
    ["bamboo", "c", "rp_himalayan", "Cinnamon Cane Red Panda", "Splits the last bamboo shoot before settling into the fork.", 3],
    ["canopy", "r", "rp_kinkajou", "Palm Honey Kinkajou", "Hangs by its tail to reach the lowest blossoms.", 4],
    ["shrine", "e", "rp_albino", "Paper Ash Red Panda", "Checks the shrine stairs for ash after the lamps go out.", 5],
  ],
  seahorses: [
    ["seafan", "r", "shs_pygmy", "Rose Pin Pygmy Seahorse", "Hooks its tail into the fan where two branches cross.", 0],
    ["kelp", "e", "shs_weedy", "Silk Rack Weedy Seadragon", "Holds still beside kelp with its frills spread.", 1],
    ["moon", "l", "shs_pearl", "Pewter Pearl Seahorse", "Waits for moonlight to shine through the arch before swimming out.", 2],
  ],
  songbirds: [
    ["nectar", "c", "sb_ruby", "Ruby Dip Hummingbird", "Visits the blossom that hangs just outside the greenhouse door.", 3],
    ["orchard", "e", "sb_tanager", "Mulberry Bib Tanager", "Dabs its breast on a clean leaf after eating mulberries.", 4],
    ["twilight", "l", "sb_nightingale", "Lantern Latch Nightingale", "Sings one soft phrase when the keeper turns the latch.", 5],
  ],
  cetaceans: [
    ["lagoon", "c", "ct_bottlenose", "Ring Toss Bottlenose Dolphin", "Pushes a bubble ring ahead of its nose until the ring pops.", 0],
    ["river", "r", "ct_pink", "Petal Wake River Dolphin", "Circles back to watch the flowers spin in its wake.", 1],
    ["star", "l", "ct_humpback", "Deep Echo Humpback Calf", "Holds the last note until another whale answers.", 2],
  ],
  savanna: [
    ["acacia", "c", "sv_okapi", "Ivory Cuff Okapi", "Picks a careful way through fallen acacia branches.", 3],
    ["waterhole", "r", "sv_elephant", "Reed Bucket Elephant Calf", "Fills its trunk and waters the same patch of reeds each day.", 4],
    ["sunset", "e", "sv_meerkat", "Sun Stripe Meerkat", "Stands in the last narrow strip of sunlight beside its burrow.", 5],
  ],
  owls: [
    ["belfry", "c", "ow_barn", "Rafter Linen Barn Owl", "Spreads its pale wings in the draft that comes through the shutters.", 1],
    ["pines", "r", "ow_greatgrey", "Fog Ring Great Grey Owl", "Sits in a low fork and listens for rustling beneath the pine litter.", 2],
    ["desert", "e", "ow_burrowing", "Dune Foot Burrowing Owl", "Dashes across the sand when the shadow of the cactus reaches its tunnel.", 3],
    ["tundra", "l", "ow_snowy", "Silver Drift Snowy Owl", "Leaves a pair of neat circles in the snow when it lifts off.", 4],
  ],
  axolotls: [
    ["lotus", "c", "ax_lavender", "Lavender Paper Axolotl", "Sleeps under a folded leaf with only its gill tips in the sunlight.", 1],
    ["moss", "r", "ax_firebelly", "Ember Bib Fire-Bellied Newt", "Turns its bright belly toward the window as it climbs a stone.", 2],
    ["cave", "e", "ax_chimera", "Checkered Chalk Axolotl", "Its pale and dark halves take turns catching the pool light.", 3],
    ["glow", "l", "ax_celestial", "Jade Ripple Axolotl", "Follows one ring of light after another across the midnight tank.", 4],
  ],
};

const aquaticArrivals = {
  axolotls: [
    ["lotus", "r", "ax_gold", "Lemon Reed Axolotl", "Sits sideways in the shade of a single reed.", 0],
    ["moss", "c", "ax_kaiser", "White Pebble Kaiser Newt", "Pauses between white pebbles and flicks its orange tail once.", 1],
    ["cave", "l", "ax_chimera", "Marble Split Axolotl", "Turns in place where white limestone meets dark slate.", 2],
    ["glow", "e", "ax_starlight", "Comet Fleck Axolotl", "Slips away from the glass in a trail of pale specks.", 3],
  ],
  reef: [
    ["river", "c", "reef_archer", "Rain Spout Archerfish", "Watches for drops to fall from the edge of the tank lid.", 0],
    ["coral", "r", "reef_mandarin", "Glazed Mandarin Dragonet", "Threads between coral branches with its fins drawn close.", 1],
    ["moon", "l", "reef_lionfish", "Lantern Rib Lionfish", "Fans its fins against the dark side of the tank where every pale stripe shows.", 2],
  ],
  turtles: [
    ["lily", "c", "tu_spotted", "Dew Spot Turtle", "Pulls itself onto a floating leaf just before the morning dew runs off.", 3],
    ["reed", "r", "tu_softshell", "River Silt Softshell", "Settles into the creek bed and leaves a clean outline when it swims away.", 4],
    ["bask", "e", "tu_pancake", "Slate Stack Pancake Tortoise", "Finds the thinnest gap in the rocks and backs all the way into it.", 5],
  ],
  cephalopods: [
    ["tide", "c", "ce_bobtail", "Sand Fleck Bobtail Squid", "Flicks sand over its head in little bursts until only its eyes show.", 0],
    ["reef", "e", "ce_mimic", "Shadow Puppet Mimic Octopus", "Changes shape as it passes from a patch of sand into the reef shade.", 1],
    ["deep", "l", "ce_bigfin", "Longline Bigfin Squid", "Holds its fins still while its long arms drift beneath the ledge.", 2],
  ],
  crabs: [
    ["shells", "c", "cr_fiddler", "Small Bell Fiddler Crab", "Waves its big claw from the entrance to a freshly dug burrow.", 3],
    ["coral", "r", "cr_featherstar", "Sea Lace Feather Star", "Unfurls one arm at a time when the current picks up.", 4],
    ["ancient", "e", "cr_yeticrab", "Cloud Cuff Yeti Crab", "Pushes its pale claws out of a crevice before the rest of it emerges.", 5],
  ],
  sharks: [
    ["sand", "c", "sh_guitar", "Pearl Fret Guitarfish", "Skims the sand until its tail just touches the bottom.", 0],
    ["coral", "r", "sh_wobbegong", "Rag Rug Wobbegong", "Lies beside a ripple in the reef floor with its beard spread flat.", 1],
    ["blue", "l", "sh_hammerhead", "Blue Compass Hammerhead", "Returns along the same course whenever it reaches the blue tank window.", 2],
  ],
  seahorses: [
    ["seafan", "c", "shs_lined", "Linen Stripe Seahorse", "Hitches its tail to a sea fan while the tide washes over it.", 3],
    ["grass", "r", "shs_banded", "Green Ribbon Banded Pipefish", "Keeps pace with the bent seagrass as it straightens in the current.", 4],
    ["kelp", "l", "shs_ruby", "Redglass Ruby Seadragon", "Drifts along the gap between the kelp and its shadow.", 5],
  ],
  cetaceans: [
    ["arctic", "r", "ct_narwhal", "Rim Ice Narwhal Calf", "Circles beneath the ice edge until a clean gap opens.", 0],
    ["lagoon", "e", "ct_hourglass", "Hourglass Wake Dolphin", "Cuts a tight figure eight beside the jetty before joining its pod.", 1],
    ["star", "l", "ct_orca", "Ink Wake Orca Calf", "Surfaces along the darkest part of the breakwater when the tank lamps dim.", 2],
  ],
  sealions: [
    ["cove", "c", "sl_harbor", "Beach Glass Harbor Seal", "Nudges the same smooth pebble out of the reach of each wave.", 3],
    ["ice", "e", "sl_weddell", "Pale Bracket Weddell Seal", "Blows bubbles into the thin gap between two pieces of ice.", 4],
    ["deep", "l", "sl_walrus", "Seafoam Tusk Walrus Calf", "Wakes after the tide turns and leaves a neat print in the wet sand.", 5],
  ],
};
const aquaticPalettes = [
  ["#53918b", "#cde8d3", "#315b63"],
  ["#9a746b", "#edd3b7", "#5d5168"],
  ["#526d9a", "#d2e4f0", "#ddad72"],
  ["#726682", "#e5d4de", "#354952"],
  ["#809589", "#e6edcc", "#59685f"],
  ["#a25c66", "#f5d4b9", "#6d475e"],
];

const woodlandArrivals = {
  owls: [
    ["belfry", "r", "ow_spectacled", "Gilt Rim Spectacled Owl", "Leans past a beam just far enough for both pale eye rings to show.", 0],
    ["pines", "c", "ow_tawny", "Hazel Hollow Tawny Owl", "Pokes out of an empty knot in the hazel when rain stops.", 1],
    ["desert", "l", "ow_gold", "Dune Glass Owl", "Flies close to the sand while the gold light lasts.", 2],
    ["tundra", "e", "ow_ural", "Birch Line Ural Owl", "Lands with its tail hanging along a white stripe in the birch bark.", 3],
  ],
  foxes: [
    ["timber", "c", "fx_marten", "Fir Needle Marten", "Shakes needles from each paw after racing down an evergreen trunk.", 0],
    ["snow", "r", "fx_silver", "Sleet Brush Silver Fox", "Uses its tail to sweep the snow off a fallen branch.", 1],
    ["dune", "e", "fx_corsac", "Wind Furrow Corsac", "Follows the shallow grooves the wind leaves across the sand.", 2],
  ],
  deer: [
    ["meadow", "c", "dr_whitetail", "Clover Hem Whitetail Fawn", "Ducks its white tail low while it grazes beside the gate.", 3],
    ["mini", "r", "dr_chevrotain", "Leaf Cup Mouse Deer", "Drinks from leaves curled into little cups on the ground.", 4],
    ["mist", "l", "dr_musk", "Fog Lantern Musk Deer", "Steps out of the fog just long enough to shake rain from its coat.", 5],
  ],
  bears: [
    ["bamboo", "c", "br_panda", "Split Stalk Panda Cub", "Opens a bamboo stalk lengthwise and eats the soft middle first.", 0],
    ["honey", "e", "br_binturong", "Toasted Kernel Binturong", "Straddles the branch above the keeper's picnic table.", 1],
    ["river", "l", "br_kermode", "Pale Alder Spirit Bear", "Stands under the alder branches while silver ripples split around its paws.", 2],
  ],
  otters: [
    ["creek", "c", "ot_smallclaw", "Creek Pebble Otter Pup", "Rolls a flat pebble between both front paws and drops it on the same rock.", 3],
    ["pine", "r", "ot_fisher", "Hemlock Needle Fisher", "Circles a hemlock trunk before climbing to its favorite fork.", 4],
    ["ridge", "e", "ot_honey", "Ochre Bank Honey Badger", "Digs out a dusty hollow under the warm side of a rock.", 5],
  ],
  redpandas: [
    ["bamboo", "c", "rp_cinnamon", "Cinnamon Husk Red Panda", "Peels the bamboo at one end and leaves the husks in a neat bundle.", 0],
    ["canopy", "r", "rp_coati", "Bark Ladder Coati", "Climbs the rough side of the trunk in case it hides beetles.", 1],
    ["shrine", "l", "rp_sakura", "Incense Petal Red Panda", "Curls its tail around a fallen petal until the shrine bell rings.", 2],
  ],
  primates: [
    ["lemur", "r", "pr_ayeaye", "Hollow Tap Aye-Aye", "Taps the branch near each knot and pauses when the sound changes.", 3],
    ["tamarin", "e", "pr_cottontop", "Tuft of Cotton Tamarin", "Shakes the morning mist from its white crest before leaving the perch.", 4],
    ["tropics", "l", "pr_spider", "Canopy Thread Spider Monkey", "Crosses a length of loose rope without making the far end sway.", 5],
  ],
  sloths: [
    ["hammock", "c", "sl_pygmy", "Mangrove Knot Pygmy Sloth", "Clings to a bend in the branch where the salt spray cannot reach.", 0],
    ["scales", "e", "sl_treepangolin", "Pinecone Tree Pangolin", "Lifts one scale at a time to shake out bits of bark.", 1],
    ["ants", "r", "sl_aardvark", "Root Cellar Aardvark", "Sniffs the air from the lowest step before going out.", 2],
  ],
  pouch: [
    ["cushions", "c", "po_wombat", "Cushion Seam Wombat", "Presses its forehead into the seam between two cushions and falls asleep.", 3],
    ["eucalyptus", "r", "po_treekanga", "High Fork Tree Kangaroo", "Jumps between the two branches that split right above the gate.", 4],
    ["dust", "e", "po_bilby", "Dust Pocket Bilby", "Sweeps loose sand halfway across its den and starts again at the edge.", 5],
  ],
};
const woodlandPalettes = [
  ["#986d57", "#f0d9ba", "#59413e"],
  ["#707e5b", "#e3e8c3", "#495849"],
  ["#75596f", "#e9d8da", "#ae815b"],
  ["#b4774e", "#f3d0a6", "#634756"],
  ["#687580", "#e0e5dd", "#6f5747"],
  ["#8c775e", "#f0dfc7", "#a35147"],
];

const pastureArrivals = {
  cats: [
    ["sill", "c", "cats_calico", "Window Quilt Calico", "Waits for the window to open before inspecting every patch of sun on the floor.", 0],
    ["parlour", "r", "cats_ragdoll", "Velour Cushion Ragdoll", "Slides off the armchair without opening its eyes.", 1],
    ["loft", "l", "cats_norwegian", "Rafter Brush Forest Cat", "Crosses the narrowest beam with its tail brushing the ceiling.", 2],
  ],
  pups: [
    ["lawn", "c", "pups_dalmatian", "Chalk Dot Dalmatian", "Runs one lap around each wicket before bringing the ball back.", 3],
    ["splash", "r", "pups_labyellow", "Sponge Dock Labrador", "Brings a soaked sponge up the steps and shakes water over every shoe.", 4],
    ["trail", "e", "pups_samoyed", "Snow Marker Samoyed", "Stops at every trail marker to check whether the keeper is still following.", 5],
  ],
  burrow: [
    ["dunes", "c", "burrow_robo", "Thistle Seed Dwarf Hamster", "Carries a seed across the sand and buries it under a flat chip of bark.", 0],
    ["meadow", "r", "burrow_lionhead", "Dandelion Collar Lionhead Rabbit", "Comes back from grazing with seed fluff caught in its mane.", 1],
    ["night", "e", "burrow_winterwhite", "Sugar Crust Winter White Hamster", "Comes out after dark to move the bedding one strand at a time.", 2],
  ],
  barn: [
    ["paddock", "c", "barn_donkey", "Hay Rake Donkey Foal", "Stands beside the rake until someone takes it down and starts work.", 3],
    ["hayloft", "r", "barn_jacob", "Patch Tuck Jacob Lamb", "Sleeps in the hay with one ear folded under its cheek.", 4],
    ["wallow", "l", "barn_beltie", "Cream Belt Galloway Calf", "Wades across the mud with a clean band of fur still showing around its middle.", 5],
  ],
  amber: [
    ["fern", "c", "amber_psittacosaurus", "Fern Tick Psittacosaur", "Shakes off a fern frond, then ducks under the next one.", 0],
    ["ridge", "e", "amber_pteranodon", "Updraft Pteranodon", "Waits at the rim until a loose leaf rises past its beak.", 1],
    ["camp", "l", "amber_woollyrhino", "Burr Coat Woolly Rhino", "Carries a burr on its forehead until it rubs against the camp gate.", 2],
  ],
  unicorns: [
    ["meadow", "c", "un_dewdrop", "Clover Dew Unicorn", "Lowers its horn to roll a drop of dew along the grass.", 3],
    ["sky", "r", "un_hippogriff", "Cloud Latch Hippogriff", "Lands beside the highest gate and works the latch with its beak.", 4],
    ["sun", "l", "un_prismalicorn", "Sun Through Glass Alicorn", "Waits for morning light to split across the stable floor before stepping out.", 5],
  ],
  camelids: [
    ["meadow", "c", "cm_huacaya", "Apricot Fleece Alpaca", "Carries a warm patch of sunlight around in the folds of its fleece.", 0],
    ["peaks", "e", "cm_chamois", "Loose Slate Chamois", "Tests a loose stone with one hoof and springs past it.", 1],
    ["dunes", "l", "cm_bactrian", "Red Weave Bactrian Calf", "Kneels on the woven mat with one hump still in the sun.", 2],
  ],
  savanna: [
    ["plains", "c", "sv_zebra", "Grass Ink Zebra Foal", "Starts a gallop whenever dry grass brushes its knees.", 3],
    ["waterhole", "r", "sv_hippo", "Mud Shelf Hippo Calf", "Rests its chin on a ledge where the mud stays cool.", 4],
    ["sunset", "e", "sv_aardwolf", "Cinder Ruff Aardwolf", "Lifts its ruff whenever the last warm gust rattles the grass.", 5],
  ],
};
const pasturePalettes = [
  ["#ad775a", "#f7ddba", "#68483e"],
  ["#7c8881", "#e5e6c9", "#54455f"],
  ["#917274", "#eed4c3", "#6b5341"],
  ["#9a884c", "#f1e3b2", "#645843"],
  ["#70677e", "#ded2dd", "#9b6658"],
  ["#c17f59", "#f4d9aa", "#706755"],
];

const gardenArrivals = {
  owls: [
    ["belfry", "c", "ow_barn", "Cotton Wick Barn Owl", "Flies past the lanterns close enough to stir their flames.", 0],
    ["pines", "r", "ow_sawwhet", "Pine Cap Saw-Whet", "Hooks one foot around a branch tip while watching the ground.", 1],
    ["desert", "e", "ow_elf", "Cactus Needle Elf Owl", "Darts straight from the saguaro to the shade of a rock.", 2],
    ["tundra", "l", "ow_aurora", "Northern Ribbon Snowy Owl", "Turns into the wind when a faint band of light crosses the snow.", 3],
  ],
  axolotls: [
    ["lotus", "c", "ax_leucistic", "Rosewater Axolotl", "Holds its mouth just below the circle made by a falling drop.", 4],
    ["moss", "r", "ax_marbled", "Bark Chip Marbled Newt", "Rests on the creek bottom where the drowned bark collects.", 5],
    ["cave", "e", "ax_pearl", "Limestone Glaze Axolotl", "Follows a pale stripe in the stone to the back of the pool.", 0],
    ["glow", "l", "ax_firefly", "Chartreuse Wick Axolotl", "Tucks its glowing tail under a leaf until the pool goes dark.", 1],
  ],
  grotto: [
    ["lagoon", "c", "grotto_mudpuppy", "Silt Ribbon Mudpuppy", "Creeps along the bottom until its gills brush a floating root.", 0],
    ["hollow", "r", "grotto_eft", "Cedar Cuff Red Eft", "Walks around every wet knot in a fallen cedar branch.", 1],
    ["canopy", "l", "grotto_glass", "Windowpane Glass Frog", "Sits under a leaf with its toes outlined by the light above.", 2],
  ],
  glow: [
    ["nectar", "c", "glow_honeybee", "Pollen Apron Honeybee", "Stops on the rim of a flower to comb pollen into its leg baskets.", 3],
    ["moonwalk", "r", "glow_rosy_maple", "Rose Chalk Maple Moth", "Closes its wings against a pink chalk mark on the window frame.", 4],
    ["orchid", "e", "glow_jewel_beetle", "Orchid Glaze Jewel Beetle", "Looks gray in the shade and flashes green as it crosses a petal.", 5],
  ],
  mythic: [
    ["hearth", "c", "my_salamander", "Ember Tong Salamander", "Dozes next to the hearth tongs after the last ember goes out.", 0],
    ["dream", "e", "my_wolpertinger", "Moon Button Wolpertinger", "Takes three short hops before leaping over a sleeping companion.", 1],
    ["star", "l", "my_phoenix", "Candlewick Phoenix", "Leaves one glowing feather where the keeper lights the evening lamps.", 2],
  ],
  penguins: [
    ["floe", "c", "pg_adelie", "Snow Shovel Adélie", "Pushes a little bank of snow ahead of its chest on the way to the nest.", 3],
    ["surf", "r", "pg_puffin", "Salt Cheek Puffin", "Shakes sea spray off its beak before climbing to its perch.", 4],
    ["aurora", "l", "pg_aurora_puffin", "Aurora Stitch Puffin", "Waits for a green streak to appear in the ice before diving.", 5],
  ],
  bats: [
    ["tent", "c", "bt_bumblebee", "Pollen Dot Bumblebee Bat", "Fits snugly behind the flap of a folded leaf.", 0],
    ["orchard", "r", "bt_straw", "Pear Skin Fruit Bat", "Hangs upside down from a branch and peels the pear with its teeth.", 1],
    ["belfry", "e", "bt_longeared", "Bell Rope Long-Eared Bat", "Turns both ears toward the rope whenever it creaks.", 2],
  ],
  raptors: [
    ["cliff", "r", "rp_osprey", "River Hook Osprey", "Drops low enough to leave a ripple behind and then climbs back to the loft.", 3],
    ["marsh", "e", "rp_shoebill", "Mud Last Shoebill", "Stands still while the mud dries around each foot.", 4],
    ["cloud", "l", "rp_harpy", "Cloudbreak Harpy Eagle", "Lands on the upper branch while the lower branches are still lost in fog.", 5],
  ],
  peafowl: [
    ["coop", "c", "pf_sebright", "Seed Lace Sebright Hen", "Scratches a little circle around each seed before she pecks it up.", 0],
    ["pond", "r", "pf_trumpeter", "Reed Organ Trumpeter Swan", "Calls once into the reeds and waits for an answer from the far bank.", 1],
    ["pergola", "l", "pf_amherst", "Silver Sash Amherst Pheasant", "Carries its tail along the rail without brushing the hanging vines.", 2],
  ],
  songbirds: [
    ["nectar", "c", "sb_anna", "Apricot Cup Hummingbird", "Bobs beside the window box while it waits for the nectar cups.", 3],
    ["orchard", "e", "sb_starling", "Orchard Glint Starling", "Gleams blue as it steps from a shaded branch into the open.", 4],
    ["twilight", "l", "sb_moon", "Night Bloom Fairywren", "Flits between pale flowers that only open after the lamps dim.", 5],
  ],
};
const gardenPalettes = [
  ["#8f9270", "#ede5bb", "#594e68"],
  ["#a57685", "#f4d7c4", "#714b6a"],
  ["#676e98", "#e0dbee", "#d2a66c"],
  ["#c58f65", "#f5e0c2", "#6b475b"],
  ["#688988", "#e1ede0", "#98625c"],
  ["#55506f", "#e3cfe1", "#a6b9ce"],
];

const palettes = [
  ["#db8c47", "#ffdfab", "#913b2b"], ["#a576ad", "#efcfea", "#58375d"],
  ["#80ab97", "#d8f2cc", "#3a6a56"], ["#7496ca", "#d4e8ff", "#414872"],
  ["#b96e6b", "#f4c9ad", "#68344b"], ["#c19c57", "#f8e6a9", "#724926"],
];

const houseChaseId = (slug) => `${slug}_pr_chase_resident`;
const habitatChaseId = (slug) => `${slug}_pr_chase_habitat`;

export function expandPetRowPack(pack) {
  const entries = arrivals[pack.slug] || {};
  const residents = habitatArrivals[pack.slug] || {};
  const companions = habitatCompanions[pack.slug] || {};
  const bonus = bonusArrivals[pack.slug];
  const chase = chases[pack.slug];
  const extraChase = houseChaseArrivals[pack.slug];
  const habitatChase = habitatChaseArrivals[pack.slug];
  const spotlight = houseSpotlights[pack.slug];
  const extraSpotlights = additionalHouseSpotlights[pack.slug] || [];
  const catalogBatches = [
    ["aquatic", aquaticArrivals[pack.slug], aquaticPalettes],
    ["woodland", woodlandArrivals[pack.slug], woodlandPalettes],
    ["pasture", pastureArrivals[pack.slug], pasturePalettes],
    ["garden", gardenArrivals[pack.slug], gardenPalettes],
  ];
  if (!Object.keys(entries).length && !Object.keys(residents).length &&
    !Object.keys(companions).length && !bonus && !chase && !extraChase &&
    !habitatChase && !spotlight && !extraSpotlights.length &&
    !catalogBatches.some(([, batch]) => batch?.length)) return pack;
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
      habitats[habitats.indexOf(habitat)] = { ...habitat, showcase: [id, ...habitat.showcase] };
    }
  }
  if (chase) {
    const [zone, name, personality, artModel] = chase;
    const chaseId = `${pack.slug}_pr_chase`;
    const chaseHabitat = pack.habitats.find((habitat) => habitat.id === zone);
    if (chaseHabitat) {
      newPets.push([chaseId, name, "chase", zone, "#4a385e", "#d8c2eb", "#f3c875", "Kitsune World original", chaseHabitat.name, personality]);
      artModels[chaseId] = artModel || chaseHabitat.showcase[0];
    }
  }
  const expandedHabitats = habitats.map((habitat, index) => {
    const resident = residents[habitat.id];
    if (!resident) return habitat;
    const [name, personality, artModel] = resident;
    const id = `${pack.slug}_pr_resident_${habitat.id}`;
    const tier = ["c", "e", "r", "l"][index];
    const palette = palettes[(pack.slug.charCodeAt(0) + index + 2) % palettes.length];
    newPets.push([id, name, tier, habitat.id, ...palette, "Kitsune World original", habitat.name, personality]);
    artModels[id] = artModel;
    return { ...habitat, showcase: [id, ...habitat.showcase] };
  });
  if (extraChase) {
    const [zone, name, personality, artModel, paletteIndex] = extraChase;
    const habitat = expandedHabitats.find((entry) => entry.id === zone);
    if (habitat) {
      const id = houseChaseId(pack.slug);
      newPets.push([id, name, "chase", zone, ...chasePalettes[paletteIndex], "Kitsune World original", habitat.name, personality]);
      artModels[id] = artModel;
    }
  }
  const finalHabitats = expandedHabitats.map((habitat, index) => {
    const companion = companions[habitat.id];
    if (!companion) return habitat;
    const [name, personality, artModel] = companion;
    const id = `${pack.slug}_pr_companion_${habitat.id}`;
    const tier = ["r", "c", "l", "e"][index];
    const palette = palettes[(pack.slug.charCodeAt(0) + index + 4) % palettes.length];
    newPets.push([id, name, tier, habitat.id, ...palette, "Kitsune World original", habitat.name, personality]);
    artModels[id] = artModel;
    const [lead, ...otherPets] = habitat.showcase;
    return { ...habitat, showcase: [lead, id, ...otherPets] };
  });
  const spotlights = extraSpotlights.map((entry) => [`${pack.slug}_pr_spotlight_${entry[0]}`, entry]);
  if (spotlight) spotlights.unshift([`${pack.slug}_pr_spotlight`, spotlight]);
  for (const [id, [zone, tier, artModel, name, personality, paletteIndex]] of spotlights) {
    const index = finalHabitats.findIndex(({ id }) => id === zone);
    if (index !== -1) {
      const habitat = finalHabitats[index];
      newPets.push([id, name, tier, zone, ...palettes[paletteIndex], "Kitsune World original", habitat.name, personality]);
      artModels[id] = artModel;
      const showcase = [...habitat.showcase];
      showcase.splice(2, 0, id);
      finalHabitats[index] = { ...habitat, showcase };
    }
  }
  if (habitatChase) {
    const [zone, name, personality, artModel, paletteIndex] = habitatChase;
    const habitat = finalHabitats.find((entry) => entry.id === zone);
    if (habitat) {
      const id = habitatChaseId(pack.slug);
      newPets.push([id, name, "chase", zone, ...chasePalettes[paletteIndex], "Kitsune World original", habitat.name, personality]);
      artModels[id] = artModel;
    }
  }
  for (const [group, batch, colors] of catalogBatches) {
    for (const [zone, tier, artModel, name, personality, paletteIndex] of batch || []) {
      const habitat = finalHabitats.find(({ id }) => id === zone);
      if (!habitat) continue;
      const id = `${pack.slug}_pr_${group}_${zone}`;
      newPets.push([id, name, tier, zone, ...colors[paletteIndex], "Kitsune World original", habitat.name, personality]);
      artModels[id] = artModel;
    }
  }
  return { ...pack, habitats: finalHabitats, pets: [...pack.pets, ...newPets], artModels };
}

export const AVIARY_ARRIVALS = [
  { zone: "song", row: ["pr_aviary_birch_catkin_siskin", "Birch Catkin Siskin", "c", "#7d935e", "#ebdfad", "#515755", "bsmall", "short", "Hangs from the catkin until the last seed comes loose."] },
  { zone: "song", row: ["pr_aviary_wax_seal_robin", "Wax Seal Robin", "e", "#785b62", "#f1dbc1", "#d26b52", "bsmall", "long", "Checks the red seal on any parcel left beside the feeder."] },
  { zone: "raptor", row: ["pr_aviary_ash_wedge_kite", "Ash Wedge Kite", "r", "#7e7970", "#e2d2b6", "#554665", "braptor", "long", "Folds its wings just before it slides under the loft rail."] },
  { zone: "raptor", row: ["pr_aviary_needle_wind_falcon", "Needle Wind Falcon", "l", "#52687b", "#eddfcc", "#ab8c68", "braptor", "long", "Turns sharply in the narrow draft at the attic window."] },
  { zone: "water", row: ["pr_aviary_drizzle_teal", "Drizzle Teal", "c", "#63857d", "#f3d4b1", "#91685d", "bduck", "short", "Paddles into the rings that raindrops leave in the pond."] },
  { zone: "water", row: ["pr_aviary_saltpan_stilt", "Saltpan Stilt", "e", "#746f88", "#f2e9da", "#c78681", "blong", "short", "Takes two careful steps between the pale stones at the pool edge."] },
  { zone: "tropic", row: ["pr_aviary_peel_hush_lovebird", "Peach Hush Lovebird", "r", "#7a9267", "#fad597", "#c46e59", "bparrot", "short", "Holds a strip of peach skin under one foot while it calls."] },
  { zone: "tropic", tier: "chase", row: ["pr_aviary_blue_hour_macaw", "Blue Hour Macaw", "l", "#473b69", "#b8bfdf", "#edb86f", "bparrot", "long", "Leaves its perch only when the canopy lamps turn the room blue."] },
  { zone: "song", row: ["pr_aviary_porch_slate_junco", "Porch Slate Junco", "c", "#686b78", "#e3d8c7", "#ba8f86", "bsmall", "short", "Gathers spilled seed wherever the porch boards meet."] },
  { zone: "song", row: ["pr_aviary_crabapple_grosbeak", "Crabapple Grosbeak", "r", "#89664e", "#f1cfb4", "#dc805f", "bsmall", "long", "Carries one crabapple at a time to the bare end of its perch."] },
  { zone: "song", row: ["pr_aviary_satin_coal_oriole", "Satin Coal Oriole", "e", "#4e485c", "#f4bd5b", "#c57549", "bsmall", "long", "Teases threads out of an old rope and hangs them from a branch."] },
  { zone: "song", tier: "chase", row: ["pr_aviary_first_snow_bunting", "First Snow Bunting", "l", "#c4c4d8", "#fff6e2", "#696983", "bsmall", "short", "Lands beside the feeder when the first flakes stick to the window."] },
  { zone: "raptor", row: ["pr_aviary_hearth_dust_owlet", "Hearth Dust Owlet", "c", "#947f70", "#efe0c0", "#b98b52", "bowl", "short", "Dozes near the warm vent with its toes tucked into the feathers."] },
  { zone: "raptor", row: ["pr_aviary_bramble_rail_merlin", "Bramble Rail Merlin", "r", "#6d7285", "#f1ddc0", "#6c5a5f", "braptor", "long", "Cuts between two loft rails without brushing either one."] },
  { zone: "raptor", row: ["pr_aviary_brass_eyed_buzzard", "Brass Eyed Buzzard", "e", "#a78b63", "#dfc3a3", "#d7ac70", "braptor", "long", "Makes one lazy turn over the loft before landing."] },
  { zone: "raptor", row: ["pr_aviary_frost_ledge_gyrfalcon", "Frost Ledge Gyrfalcon", "l", "#d3d8dd", "#f9ead4", "#5f6275", "braptor", "long", "Settles on the rail that stays cold all afternoon."] },
  { zone: "water", row: ["pr_aviary_mud_pocket_pochard", "Mud Pocket Pochard", "c", "#926755", "#d9c7af", "#6c6271", "bduck", "short", "Dives at the muddy end of the pool and surfaces beside the reeds."] },
  { zone: "water", row: ["pr_aviary_silver_pin_snipe", "Silver Pin Snipe", "r", "#8a7d79", "#ebd8a9", "#544c61", "blong", "long", "Probes a line of holes beside the keeper's bootprints."] },
  { zone: "water", row: ["pr_aviary_tide_table_curlew", "Tide Table Curlew", "e", "#a18c70", "#f3e2c8", "#605466", "blong", "short", "Takes shorter steps as the water creeps up the bank."] },
  { zone: "water", row: ["pr_aviary_pearl_basin_merganser", "Pearl Basin Merganser", "l", "#616e75", "#f7eddf", "#bd7559", "bduck", "short", "Slides through its own wake with its crest pressed flat."] },
  { zone: "tropic", row: ["pr_aviary_ginger_seed_parakeet", "Ginger Seed Parakeet", "c", "#82a188", "#f5ce90", "#b3664f", "bparrot", "short", "Wedges a seed between the twists in a hanging rope."] },
  { zone: "tropic", row: ["pr_aviary_guava_collar_barbet", "Guava Collar Barbet", "r", "#67826d", "#ead49d", "#c66c74", "bbill", "short", "Finds the softest bit of guava before settling on the feeder rim."] },
  { zone: "tropic", row: ["pr_aviary_blue_velvet_motmot", "Blue Velvet Motmot", "e", "#5c848b", "#b9cfa8", "#755c80", "blong", "long", "Swings its tail while it waits for insects near the mist line."] },
  { zone: "tropic", tier: "chase", row: ["pr_aviary_last_lantern_lorikeet", "Last Lantern Lorikeet", "l", "#554a78", "#f4c5a1", "#7dbfc0", "bparrot", "long", "Arrives at the nectar cup just as the last garden lantern goes dark."] },
  { zone: "song", row: ["pr_aviary_crumb_hedge_dunnock", "Crumb Hedge Dunnock", "c", "#837065", "#d7c8b4", "#4f5362", "bsmall", "short", "Checks the paving cracks before it visits the feeder."] },
  { zone: "song", row: ["pr_aviary_pepper_mask_shrike", "Pepper Mask Shrike", "r", "#788087", "#e9dfc9", "#363344", "bsmall", "long", "Uses the same fork in the hedge as a pantry."] },
  { zone: "song", row: ["pr_aviary_porch_canary", "Porch Marigold Canary", "e", "#c9944a", "#fce4a0", "#8d6453", "bsmall", "short", "Sings a few notes whenever the keeper closes the gate."] },
  { zone: "song", row: ["pr_aviary_night_ink_starling", "Night Ink Starling", "l", "#413b61", "#b9a5c4", "#71a69b", "bsmall", "long", "Looks plain until it turns through a shaft of sun."] },
  { zone: "song", row: ["pr_aviary_brown_sugar_bunting", "Brown Sugar Bunting", "c", "#967552", "#ead2a2", "#87624d", "bsmall", "short", "Leaves the sunflower kernels until it has finished every oat."] },
  { zone: "raptor", row: ["pr_aviary_hemp_belfry_owl", "Hemp Braid Belfry Owl", "c", "#80705f", "#e5d7ba", "#aa8a5d", "bowl", "short", "Perches beside the bell rope with its toes tucked into the braid."] },
  { zone: "raptor", row: ["pr_aviary_rainswept_hobby", "Rainswept Hobby", "r", "#596c86", "#ede1c7", "#a66a5a", "braptor", "long", "Flies a tight lap as soon as the rain starts tapping the roof."] },
  { zone: "raptor", row: ["pr_aviary_shale_eyebrow_goshawk", "Shale Brow Goshawk", "e", "#616c67", "#d4d8c2", "#d3a358", "braptor", "long", "Crouches on the rail before it slips between the rafters."] },
  { zone: "raptor", row: ["pr_aviary_sunbleach_kite", "Sunbleach Swallowtail Kite", "l", "#9d97a3", "#fff0ce", "#565372", "braptor", "long", "Steers around the loft chimney with a flick of its split tail."] },
  { zone: "raptor", tier: "chase", row: ["pr_aviary_veiled_moon_owl", "Veiled Moon Owl", "l", "#504e72", "#efdeed", "#b3bbdf", "bowl", "short", "Glides through the loft just as the moon clears the roofline."] },
  { zone: "water", row: ["pr_aviary_kettle_pond_teal", "Kettle Pond Teal", "c", "#657d70", "#d7cba8", "#99645e", "bduck", "short", "Leaves a shallow wake beside the pond steps."] },
  { zone: "water", row: ["pr_aviary_soft_rust_bittern", "Soft Rust Bittern", "r", "#916348", "#edcda2", "#62544a", "blong", "short", "Holds its bill straight up to blend into the reeds."] },
  { zone: "water", row: ["pr_aviary_white_chalk_avocet", "White Chalk Avocet", "e", "#625567", "#f4eae1", "#b8a78f", "blong", "short", "Sweeps its curved bill through a narrow strip of shallows."] },
  { zone: "water", row: ["pr_aviary_snow_wake_eider", "Snow Wake Eider", "l", "#5d6c77", "#f0e9dd", "#a4c7a6", "bduck", "short", "Rides the little waves the larger birds leave behind."] },
  { zone: "water", tier: "chase", row: ["pr_aviary_inkwash_night_heron", "Inkwash Night Heron", "l", "#453b56", "#cfc8d7", "#ae8270", "blong", "short", "Waits until the pond goes still before lowering its head to fish."] },
  { zone: "tropic", row: ["pr_aviary_peach_peel_budgie", "Peach Peel Budgie", "c", "#a0ad6b", "#ffdfac", "#cf7a5f", "bparrot", "short", "Checks the empty fruit cups before trying the full ones."] },
  { zone: "tropic", row: ["pr_aviary_green_glaze_hornbill", "Green Glaze Hornbill", "r", "#5e7066", "#efdeaf", "#d6a45b", "bbill", "long", "Knocks on its hollow perch before hopping inside."] },
  { zone: "tropic", row: ["pr_aviary_rubber_stamp_eclectus", "Rubber Stamp Eclectus", "e", "#60965f", "#e2c976", "#a85366", "bparrot", "long", "Turns loose bark over like pages in a book."] },
  { zone: "tropic", row: ["pr_aviary_coral_lantern_cockatoo", "Coral Lantern Cockatoo", "l", "#cf8d89", "#f9e4ce", "#905f74", "bparrot", "long", "Raises its crest as it hops between the hanging ropes."] },
  { zone: "tropic", row: ["pr_aviary_saffron_crest_hoopoe", "Saffron Crest Hoopoe", "e", "#bc8552", "#f3d6a7", "#675065", "blong", "long", "Opens its crest when it finds a beetle under a leaf."] },
  { zone: "song", row: ["pr_aviary_cracked_millet_sparrow", "Cracked Millet Sparrow", "c", "#957454", "#f1dfbb", "#4d414a", "bsmall", "short", "Picks through the feeder for the grains that have already split."] },
  { zone: "song", row: ["pr_aviary_blackthorn_longtail", "Blackthorn Long-Tailed Tit", "r", "#716579", "#f5dcdc", "#433747", "bsmall", "long", "Perches sideways on the hedge to eat around the thorns."] },
  { zone: "song", row: ["pr_aviary_brick_crossbill", "Brick Dust Crossbill", "e", "#ad6053", "#efcdb1", "#65504e", "bsmall", "long", "Works a cone loose and carries it to the same notch in the rail."] },
  { zone: "song", tier: "chase", row: ["pr_aviary_silver_reprise", "Silver Reprise Mockingbird", "l", "#55536f", "#f5eef4", "#b6d5de", "bsmall", "long", "Repeats the last call it heard after the hall goes quiet."] },
  { zone: "raptor", row: ["pr_aviary_dry_leaf_owlet", "Dry Leaf Owlet", "c", "#9c805e", "#e9d0a3", "#59554e", "bowl", "short", "Peers over the rim of its nest without moving the dry leaves around it."] },
  { zone: "raptor", row: ["pr_aviary_rail_sparrowhawk", "Rail Shadow Sparrowhawk", "r", "#647080", "#e3c8a9", "#cd9f5e", "braptor", "long", "Traces the line of the loft rail in one quick pass."] },
  { zone: "raptor", row: ["pr_aviary_weathered_copper_eagle", "Weathered Copper Eagle", "e", "#9a664e", "#e8d4b4", "#577b77", "braptor", "long", "Faces into the draft with both wings a little open."] },
  { zone: "raptor", row: ["pr_aviary_patchwork_fish_owl", "Patchwork Fish Owl", "l", "#665645", "#efe2c6", "#d09d73", "bowl", "short", "Listens to the pond from a beam above the gate."] },
  { zone: "water", row: ["pr_aviary_silt_moorhen", "Silt Foot Moorhen", "c", "#60545c", "#d2c2ae", "#cb684d", "bduck", "short", "Steps across the broadest lily pads even when the bank is closer."] },
  { zone: "water", row: ["pr_aviary_spun_gold_wigeon", "Spun Gold Wigeon", "r", "#a9875a", "#f3e0b7", "#726671", "bduck", "long", "Turns its head sideways to skim seed husks off the water."] },
  { zone: "water", row: ["pr_aviary_salt_stitch_egret", "Salt Stitch Egret", "e", "#d6ded9", "#fcf1dd", "#a08647", "blong", "short", "Straightens its neck every time a fish breaks the surface."] },
  { zone: "water", row: ["pr_aviary_tideglass_scoter", "Tideglass Scoter", "l", "#41475d", "#c7dbe1", "#df9762", "bduck", "short", "Brings a small shell to the surface and immediately drops it again."] },
  { zone: "tropic", row: ["pr_aviary_persimmon_parrotlet", "Persimmon Parrotlet", "c", "#a9a552", "#f8d68e", "#cf7954", "bparrot", "short", "Nibbles through a fruit skin from the inside out."] },
  { zone: "tropic", row: ["pr_aviary_gilt_edge_aracari", "Gilt Edge Aracari", "r", "#5b5659", "#efca78", "#b75655", "bbill", "long", "Reaches over its perch for the fruit on the next rope."] },
  { zone: "tropic", row: ["pr_aviary_violet_fan_turaco", "Violet Fan Turaco", "e", "#765994", "#dfc5e7", "#83aa77", "bfan", "long", "Hides its bright crest in the leaves until the canopy misters turn on."] },
  { zone: "tropic", tier: "chase", row: ["pr_aviary_orchard_eclipse_macaw", "Orchard Eclipse Macaw", "l", "#443855", "#d5a6bf", "#dba65f", "bparrot", "long", "Flies to the highest roost just before the canopy lights go dark."] },
  { zone: "song", row: ["pr_aviary_parchment_nuthatch", "Parchment Nuthatch", "c", "#737f92", "#f1e0bd", "#594442", "bsmall", "short", "Walks down its favorite branch headfirst to collect the seeds it hid."] },
  { zone: "song", row: ["pr_aviary_sloe_blackbird", "Sloe Ink Blackbird", "r", "#38394c", "#806881", "#e3a33e", "bsmall", "long", "Lands on the edge of the water dish to test how full it is."] },
  { zone: "raptor", row: ["pr_aviary_shingle_owl", "Shingle Roof Owl", "e", "#695d55", "#ded1b7", "#a4a765", "bowl", "short", "Waits beneath a loose roof tile for the evening draft."] },
  { zone: "raptor", row: ["pr_aviary_barley_harrier", "Barley Field Harrier", "l", "#a88661", "#eee1bc", "#6b584f", "braptor", "long", "Flies low enough to stir the tops of the grasses."] },
  { zone: "water", row: ["pr_aviary_dock_coot", "Dock Post Coot", "c", "#4d526a", "#e4d9ce", "#9e6261", "bduck", "short", "Nudges fallen twigs toward the root of the dock post."] },
  { zone: "water", row: ["pr_aviary_clay_spoonbill", "Rose Clay Spoonbill", "e", "#c7838c", "#f5cac2", "#774a61", "blong", "short", "Sweeps its bill through the shallowest part of the pond."] },
  { zone: "tropic", row: ["pr_aviary_sugar_conure", "Sugar Peel Conure", "r", "#77a465", "#eccc7e", "#b96760", "bparrot", "long", "Holds a strip of peel in one foot while it climbs."] },
  { zone: "tropic", row: ["pr_aviary_indigo_lory", "Indigo Apron Lory", "l", "#574988", "#e8bad5", "#e39e58", "bparrot", "long", "Comes back from feeding time with nectar in its throat feathers."] },
  { zone: "song", row: ["pr_aviary_seam_finch", "Seamstress Finch", "c", "#86604d", "#efdac0", "#d47a5e", "bsmall", "short", "Tucks loose threads under the lip of its nest."] },
  { zone: "song", row: ["pr_aviary_hush_thrush", "Pewter Thrush", "e", "#6d7489", "#e7d8cd", "#b18b56", "bsmall", "long", "Sings from behind the seed bin where nobody can watch."] },
  { zone: "raptor", row: ["pr_aviary_shale_falcon", "Shale Ridge Falcon", "r", "#56616e", "#e0dcd1", "#c59d58", "braptor", "long", "Cuts across the eaves when the wind is at its back."] },
  { zone: "raptor", row: ["pr_aviary_lamplight_owl", "Lamplight Barn Owl", "l", "#ba8a60", "#fff0d3", "#8c674c", "bowl", "short", "Inspects the loft window after the keepers switch off the lights."] },
  { zone: "water", row: ["pr_aviary_linen_pintail", "Linen Pintail Duck", "c", "#7f776e", "#f5e4ce", "#5f697e", "bduck", "long", "Paddles along the seam between two ripples."] },
  { zone: "water", row: ["pr_aviary_thimble_heron", "Thimble Reed Heron", "e", "#617b8f", "#d9e4e0", "#e6ad61", "blong", "short", "Waits by the reeds with one foot tucked away."] },
  { zone: "tropic", row: ["pr_aviary_lime_barbet", "Lime Peel Barbet", "r", "#6a925e", "#e8dc8a", "#bf6652", "bbill", "short", "Picks the smallest fig and carries it to the highest branch."] },
  { zone: "tropic", row: ["pr_aviary_plum_parakeet", "Plum Ink Parakeet", "l", "#6d5087", "#dac8ed", "#83ae87", "bparrot", "long", "Leaves a chewed sprig in every feeder it visits."] },
  { zone: "song", row: ["pr_aviary_thimble_robin", "Thimble Robin", "c", "#705544", "#cd6545", "#d8a652", "bsmall", "short", "Waits beside the seed tin until someone puts the lid back on."] },
  { zone: "song", row: ["pr_aviary_chalk_chickadee", "Chalk Bib Chickadee", "r", "#546372", "#e9e4d5", "#252a3e", "bsmall", "short", "Hides seeds in the holes left by old nails."] },
  { zone: "song", row: ["pr_aviary_copper_waxwing", "Copper Button Waxwing", "e", "#9d665c", "#e7c49e", "#d9a83d", "bsmall", "long", "Carries berries two branches over before deciding which one to eat."] },
  { zone: "raptor", row: ["pr_aviary_alder_screech", "Alder Bark Screech Owl", "c", "#7a665a", "#e6d4bb", "#d1ab58", "bowl", "short", "Practises looking like part of the tree until supper."] },
  { zone: "raptor", row: ["pr_aviary_bell_kite", "Brass Bell Kite", "r", "#aa7953", "#e9cbab", "#5b414d", "braptor", "long", "Banks over the courtyard whenever the bell rope moves."] },
  { zone: "raptor", row: ["pr_aviary_quartz_osprey", "Quartz Patch Osprey", "l", "#55526e", "#f5eee4", "#c6a275", "braptor", "long", "Tilts its head to follow a fish beneath the ripples."] },
  { zone: "water", row: ["pr_aviary_reed_grebe", "Reed Pocket Grebe", "c", "#716e8b", "#e1d0af", "#a85d57", "bduck", "short", "Disappears under the water and comes back with a reed balanced on its head."] },
  { zone: "water", row: ["pr_aviary_cobbler_duck", "Cobbler Mallard", "r", "#497c6e", "#bd9068", "#e4a946", "bduck", "short", "Takes a piece of bread from one end of the pond to the other."] },
  { zone: "water", row: ["pr_aviary_brocade_ibis", "Brocade Ibis", "e", "#ac525d", "#f4c0aa", "#704061", "blong", "short", "Leaves a neat row of bill marks in the mud."] },
  { zone: "tropic", row: ["pr_aviary_lime_lovebird", "Lime Peel Lovebird", "c", "#77a34a", "#ead595", "#e4876e", "bparrot", "short", "Sleeps with a strip of palm leaf tucked under its wing."] },
  { zone: "tropic", row: ["pr_aviary_paintbox_toucan", "Paintbox Toucan", "r", "#444664", "#eae0bb", "#e49b45", "bbill", "long", "Tosses each piece of fruit before it eats it."] },
  { zone: "tropic", row: ["pr_aviary_satin_macaw", "Satin Hem Macaw", "l", "#5268a9", "#cbd6fb", "#f3a84b", "bparrot", "long", "Finds every loose knot in the rope ladder."] },
  { zone: "raptor", tier: "chase", row: ["pr_chase_eclipse_owl", "Eclipse Lantern Owl", "l", "#49365e", "#f1d5cd", "#ecc567", "bowl", "short", "Swivels toward the candles just before the loft falls dark."] },
  { zone: "song", row: ["pr_russet_wren", "Russet Lantern Wren", "c", "#c47c55", "#f7d2ab", "#522f31", "bsmall", "short", "Sings from inside the seed hopper when the hall goes quiet."] },
  { zone: "raptor", row: ["pr_dusk_kestrel", "Duskband Kestrel", "e", "#876585", "#e8c9c4", "#ffbf65", "braptor", "long", "Hovers beside the loft window while waiting for it to open."] },
  { zone: "water", row: ["pr_copper_teal", "Copper Reed Teal", "r", "#aa704d", "#eadcc1", "#438a78", "bduck", "short", "Tows a reed down the pool before choosing where to nap."] },
  { zone: "tropic", row: ["pr_mango_lorikeet", "Mango Lantern Lorikeet", "l", "#88ad57", "#ffe1a3", "#e58c46", "bparrot", "long", "Checks each rope bridge for mango before settling near the mist."] },
  { zone: "song", row: ["pr_aviary_rain_pebble_chaffinch", "Rain Pebble Chaffinch", "c", "#8c715d", "#e6d5bf", "#b87161", "bsmall", "short", "Shakes rainwater from its wings beside the seed tray."] },
  { zone: "song", row: ["pr_aviary_thimble_goldcrest", "Thimble Goldcrest", "e", "#758066", "#f0d898", "#bd795b", "bsmall", "short", "Dips its tiny crest whenever the feeder lid clicks."] },
  { zone: "raptor", row: ["pr_aviary_cinder_wing_harrier", "Cinder Wing Harrier", "r", "#77717c", "#e4d2b6", "#a76851", "braptor", "long", "Skims low across the loft before rising to its favorite beam."] },
  { zone: "water", row: ["pr_aviary_moonstone_shoveler", "Moonstone Shoveler", "e", "#697487", "#eee4d2", "#b47768", "bduck", "short", "Sifts the shallows for seeds washed in by the rain."] },
  { zone: "tropic", row: ["pr_aviary_coral_comet_swift", "Coral Comet Swift", "r", "#697f83", "#f0c5aa", "#e18c70", "bsmall", "long", "Loops through the warm mist before returning to the highest rope."] },
  { zone: "tropic", tier: "chase", row: ["pr_aviary_sunrise_opal_toucan", "Sunrise Opal Toucan", "l", "#465a64", "#f5d7a2", "#e77d69", "bbill", "long", "Its bill catches every color in the glasshouse dawn."] },
  { zone: "song", row: ["pr_aviary_clover_button_quail", "Clover Button Quail", "c", "#887158", "#e9d5aa", "#a76d59", "bsmall", "short", "Ducks beneath the feeder tray whenever the sparrows arrive."] },
  { zone: "song", row: ["pr_aviary_russet_bramble_finch", "Russet Bramble Finch", "r", "#a16e54", "#f0d5b4", "#5d4850", "bsmall", "short", "Collects loose fibers from the hedge for its nest."] },
  { zone: "raptor", row: ["pr_aviary_silver_thimble_kestrel", "Silver Thimble Kestrel", "e", "#778293", "#f1e2c9", "#bd8e62", "braptor", "long", "Hovers above a single bright stone before gliding back to the beam."] },
  { zone: "raptor", row: ["pr_aviary_bramble_crown_hawk", "Bramble Crown Hawk", "r", "#766354", "#e7d2b4", "#9d7650", "braptor", "long", "Threads through the upper branches without stirring a leaf."] },
  { zone: "water", row: ["pr_aviary_blue_kettle_moorhen", "Blue Kettle Moorhen", "c", "#4f696b", "#d9d3b7", "#b7735b", "bduck", "short", "Follows the warm water trail around the pond's edge."] },
  { zone: "water", row: ["pr_aviary_saffron_drift_dunlin", "Saffron Drift Dunlin", "r", "#a27e62", "#eadcc4", "#6a5a64", "blong", "short", "Runs between the shallow pools as the water recedes."] },
  { zone: "water", tier: "chase", row: ["pr_aviary_mirror_tide_swan", "Mirror Tide Swan", "l", "#7d8794", "#fff7e8", "#bf9a72", "bduck", "long", "Appears on the pond only when the water is perfectly still."] },
  { zone: "tropic", row: ["pr_aviary_papaya_ribbon_parakeet", "Papaya Ribbon Parakeet", "c", "#81a266", "#f5cb8d", "#cf6d61", "bparrot", "short", "Tucks a papaya seed into the knot at the end of its perch."] },
  { zone: "tropic", row: ["pr_aviary_mint_canopy_toucanet", "Mint Canopy Toucanet", "e", "#5d8b76", "#e5d29e", "#d47c53", "bbill", "long", "Leans over the feeder to inspect every slice of fruit."] },
];

export const REPTILE_ARRIVALS = [
  { zone: "mesa", row: ["pr_reptile_sand_braid_gecko", "Sand Braid Gecko", "c", "#aa896b", "#efd4a7", "#805d57", "gecko", "fat", "Lies at the mouth of the hide where the sand starts to warm."] },
  { zone: "mesa", morph: true, row: ["pr_reptile_copper_seed_cornsnake", "Copper Seed Corn Snake", "e", "#b26852", "#f7d2a2", "#764d58", "snake", "coiled", "Small copper marks sit inside each dark saddle."] },
  { zone: "canopy", row: ["pr_reptile_wet_bark_gecko", "Wet Bark Gecko", "r", "#767c70", "#dfcba7", "#4e6156", "gecko", "thin", "Finds a foothold where the mist has darkened the bark."] },
  { zone: "canopy", morph: true, row: ["pr_reptile_raspberry_fog_panther", "Raspberry Fog Panther Chameleon", "l", "#a8798a", "#e8d5cd", "#628c79", "chameleon", "curl", "Muted raspberry bands cross pale green flanks."] },
  { zone: "lagoon", row: ["pr_reptile_floating_post_slider", "Floating Post Slider", "c", "#7a8262", "#ebd6a5", "#a2735c", "chelonian", "pond", "Settles on the rough side of a post half under water."] },
  { zone: "lagoon", morph: true, row: ["pr_reptile_amber_mist_cobra", "Amber Mist False Water Cobra", "e", "#b48265", "#f6dca9", "#8c6c72", "fwc", "hypo", "Faint amber saddles fade almost to cream at the sides."] },
  { zone: "outback", row: ["pr_reptile_eucalyptus_shelf_monitor", "Eucalyptus Shelf Monitor", "r", "#7c7964", "#e8c6a0", "#b39558", "monitor", "whip", "Returns to the same shelf above the gum wood pile at dusk."] },
  { zone: "outback", morph: true, row: ["pr_reptile_twilight_bib_skink", "Twilight Bib Blue-Tongue", "l", "#756c7f", "#e8d2ab", "#5f83a2", "skink", "flat", "A blue gray bib sits below a stripe of pale scales."] },
  { zone: "mesa", row: ["pr_reptile_tea_skink", "Tea Biscuit Skink", "c", "#b08258", "#edc99f", "#774c42", "skink", "flat", "Likes the narrow gap where the warm stone meets the wall."] },
  { zone: "mesa", row: ["pr_reptile_clay_hognose", "Brick Clay Hognose", "e", "#a96852", "#ead5a9", "#6d4648", "snake", "coiled", "Pushes a small ridge of sand ahead of its nose."] },
  { zone: "canopy", row: ["pr_reptile_lichen_cham", "Lichen Shelf Chameleon", "r", "#789466", "#e2dbb7", "#695d70", "chameleon", "curl", "Wraps its tail around the branch before it reaches for the next one."] },
  { zone: "canopy", row: ["pr_reptile_satin_gecko", "Satin Edge Day Gecko", "l", "#6aaa7c", "#d2edbd", "#b55b5a", "gecko", "spot", "Waits near the edge of a leaf where the mist cools its feet."] },
  { zone: "lagoon", row: ["pr_reptile_reed_turtle", "Reed Knot Terrapin", "c", "#7d815f", "#dfcc9d", "#a46258", "chelonian", "pond", "Steadies itself against the same knot in the floating log."] },
  { zone: "lagoon", row: ["pr_reptile_pewter_caiman", "Hammered Pewter Caiman", "e", "#666f7e", "#d7c5a7", "#50465f", "croc", "scute", "Floats under the boardwalk while shoes rattle overhead."] },
  { zone: "outback", row: ["pr_reptile_umber_monitor", "Umber Shale Monitor", "r", "#795c50", "#e3c2a5", "#b78354", "monitor", "whip", "Takes the longer route over the shale before it goes back inside."] },
  { zone: "outback", row: ["pr_reptile_copper_fan", "Copper Lace Frilled Lizard", "l", "#986651", "#f4d49e", "#a85150", "agamid", "frill", "Opens its frill beside the railing when the afternoon wind picks up."] },
  { zone: "mesa", row: ["pr_reptile_fig_gecko", "Fig Seed Leopard Gecko", "c", "#c39a73", "#fae7c8", "#583e4f", "gecko", "fat", "Lies flat against the sand until the meal dish rattles."] },
  { zone: "mesa", row: ["pr_reptile_clay_beardie", "Clay Ridge Bearded Dragon", "e", "#a75e50", "#edc48e", "#804848", "agamid", "spiny", "Chooses the tile that still feels warm after sunset."] },
  { zone: "canopy", row: ["pr_reptile_raincrest_gecko", "Raincrest Gecko", "c", "#9a765f", "#e6c9a7", "#596b57", "gecko", "curl", "Stays just beneath the drip line when the branches are watered."] },
  { zone: "canopy", row: ["pr_reptile_pistachio_anole", "Pistachio Fold Anole", "r", "#859c58", "#e4dfa4", "#c58364", "agamid", "whip", "Switches to a higher leaf every time the lid opens."] },
  { zone: "lagoon", row: ["pr_reptile_slate_caiman", "Slate Pocket Caiman", "r", "#636d68", "#d1c3a0", "#4d4b54", "croc", "scute", "Turns slowly in the water so it can keep one eye on the float."] },
  { zone: "lagoon", row: ["pr_reptile_plum_cobra", "Plum Ribbon False Water Cobra", "l", "#734e71", "#e6c0ca", "#493e5b", "fwc", "normal", "Coils against the pool wall where falling leaves collect."] },
  { zone: "outback", row: ["pr_reptile_quartz_skink", "Quartz Bib Blue-Tongue", "e", "#978f8b", "#f2e3b9", "#6f83a2", "skink", "flat", "Rests its jaw on a flat stone between trips to the water dish."] },
  { zone: "outback", row: ["pr_reptile_sundial_monitor", "Sundial Ridge Monitor", "l", "#aa7854", "#f3daaa", "#704b58", "monitor", "spiny", "Moves around the basking rock as the shadow changes shape."] },
  { zone: "mesa", row: ["pr_reptile_silt_gecko", "Silt Freckle Gecko", "c", "#ac8161", "#f3d6b2", "#74564d", "gecko", "fat", "Peers over the lip of its warm hide when the lights come on."] },
  { zone: "mesa", row: ["pr_reptile_pumice_tortoise", "Pumice Star Tortoise", "r", "#87776d", "#efd6a6", "#573d37", "chelonian", "dome", "Picks a different warm stone for each afternoon nap."] },
  { zone: "mesa", row: ["pr_reptile_saffron_beardie", "Saffron Bib Bearded Dragon", "e", "#c3854c", "#ffe2b1", "#98554d", "agamid", "spiny", "Closes one eye whenever the sun hits its favorite perch."] },
  { zone: "canopy", row: ["pr_reptile_bark_gecko", "Bark Fold Crested Gecko", "c", "#8e7358", "#e6c6a1", "#554245", "gecko", "curl", "Waits on the underside of a branch with its toes spread wide."] },
  { zone: "canopy", row: ["pr_reptile_moss_anole", "Moss Hem Anole", "r", "#5f9d66", "#dbedbc", "#bd6b40", "agamid", "whip", "Puffs out its throat at the smallest leaf that moves."] },
  { zone: "canopy", row: ["pr_reptile_opal_chameleon", "Opal Lintel Chameleon", "l", "#8cb4a1", "#eadbed", "#706595", "chameleon", "curl", "Moves both eyes toward a raindrop just before it falls."] },
  { zone: "lagoon", row: ["pr_reptile_reed_croc", "Reed Stitch Crocodile", "c", "#75855f", "#dec498", "#4c5940", "croc", "scute", "Rests beside the reeds with just its nostrils showing."] },
  { zone: "lagoon", row: ["pr_reptile_slate_slider", "Slate Rim Slider", "r", "#667b82", "#ded39c", "#ac6355", "chelonian", "pond", "Slips underwater the moment another turtle climbs onto its log."] },
  { zone: "lagoon", row: ["pr_reptile_damson_cobra", "Damson Saddled False Water Cobra", "e", "#866475", "#e7c5aa", "#564455", "fwc", "normal", "Keeps half its coils in the water while it listens to the rain."] },
  { zone: "outback", row: ["pr_reptile_brick_skink", "Brick Dust Blue-Tongue", "c", "#a07064", "#dfc1a0", "#5d759a", "skink", "flat", "Sticks its nose out of the shade but leaves the rest of itself inside."] },
  { zone: "outback", row: ["pr_reptile_copper_monitor", "Copper Rivet Monitor", "r", "#90634d", "#ecd2a7", "#c28a58", "monitor", "spiny", "Counts out a slow lap beneath every heat lamp."] },
  { zone: "outback", row: ["pr_reptile_tin_frill", "Tin Fan Frilled Lizard", "l", "#7c9096", "#e4c6aa", "#a65c54", "agamid", "frill", "Opens its collar when the wind shifts the leaves above it."] },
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
  { zone: "mesa", row: ["pr_reptile_oat_stone_gecko", "Oat Stone Gecko", "c", "#bc9c7d", "#f1d7ac", "#786254", "gecko", "fat", "Slides backward into its hide until only its eyes show."] },
  { zone: "mesa", row: ["pr_reptile_cracked_clay_cornsnake", "Cracked Clay Corn Snake", "r", "#bd7256", "#f0cda5", "#864f4b", "snake", "coiled", "Coils around the edge of a clay dish after the lamp goes down."] },
  { zone: "mesa", morph: true, row: ["pr_reptile_poppyseed_gecko", "Poppyseed Leopard Gecko", "e", "#b49b83", "#f5e4d0", "#4d424f", "gecko", "fat", "Dark speckles cluster on its back and thin out toward the tail."] },
  { zone: "mesa", morph: true, row: ["pr_reptile_cinnamon_cream_dragon", "Cinnamon Cream Bearded Dragon", "l", "#c98860", "#f5dfab", "#a65e48", "agamid", "spiny", "Cream scales run along its jaw beneath deep cinnamon markings."] },
  { zone: "canopy", row: ["pr_reptile_leaf_cuff_anole", "Leaf Cuff Anole", "c", "#749a69", "#dae8ad", "#c48b68", "agamid", "whip", "Lies almost flat against a leaf until it starts to drip."] },
  { zone: "canopy", row: ["pr_reptile_tendril_green_snake", "Tendril Green Snake", "r", "#66946c", "#e5e6a9", "#4d766a", "snake", "coiled", "Threads its way through the thinnest vines in the canopy."] },
  { zone: "canopy", morph: true, row: ["pr_reptile_marbled_cream_crestie", "Marbled Cream Crested Gecko", "e", "#a8896f", "#f9e4b9", "#775763", "gecko", "curl", "Uneven cream bands break up the brown along its crest."] },
  { zone: "canopy", morph: true, row: ["pr_reptile_verdigris_panther", "Verdigris Panther Chameleon", "l", "#63978c", "#d5ebc2", "#886353", "chameleon", "curl", "Copper bars show through a cool green wash on both flanks."] },
  { zone: "lagoon", row: ["pr_reptile_cypress_bank_slider", "Cypress Bank Slider", "c", "#667653", "#e7d5a2", "#925956", "chelonian", "pond", "Trades its log for a cypress root as the shadows move."] },
  { zone: "lagoon", row: ["pr_reptile_ink_reed_caiman", "Ink Reed Caiman", "r", "#536662", "#c8bd96", "#3f4d57", "croc", "scute", "Drifts along the darkest strip at the edge of the reeds."] },
  { zone: "lagoon", morph: true, row: ["pr_reptile_maple_saddle_cobra", "Maple Saddle False Water Cobra", "e", "#ae7659", "#f5dab0", "#855756", "fwc", "hypo", "Soft maple saddles fade into a cream belly."] },
  { zone: "lagoon", morph: true, row: ["pr_reptile_fogglass_cobra", "Fogglass False Water Cobra", "l", "#a4a0b2", "#ede3d3", "#766e8c", "fwc", "patternless", "An even mist gray coat catches lavender light near the hood."] },
  { zone: "outback", row: ["pr_reptile_hollow_log_skink", "Hollow Log Skink", "c", "#91735f", "#e4cca4", "#5f7088", "skink", "flat", "Basks with its chin at the opening of a hollow log."] },
  { zone: "outback", row: ["pr_reptile_cliff_rail_monitor", "Cliff Rail Monitor", "r", "#876b50", "#ecd2a5", "#bc944e", "monitor", "whip", "Runs along a ledge before turning down the far side of the terrace."] },
  { zone: "outback", morph: true, row: ["pr_reptile_bronze_heel_skink", "Bronze Heel Blue-Tongue", "e", "#956b5d", "#e3c5a5", "#58739b", "skink", "flat", "Bronze flecks collect around its feet and along the tail."] },
  { zone: "outback", morph: true, row: ["pr_reptile_silver_lace_ackie", "Silver Lace Ackie Monitor", "l", "#777787", "#e7d7b9", "#a98c6b", "monitor", "spiny", "Pale loops mark its back and break into dots down the spiny tail."] },
  { zone: "mesa", row: ["pr_reptile_biscuit_stone_gecko", "Biscuit Stone Gecko", "c", "#ad8768", "#f3d7ac", "#74574d", "gecko", "fat", "Likes the lip of a flat stone where the shadow starts."] },
  { zone: "mesa", row: ["pr_reptile_dry_creek_kingsnake", "Dry Creek Kingsnake", "r", "#544759", "#eadaac", "#a1665d", "snake", "coiled", "Crosses the warm sand to curl inside an empty creek bed."] },
  { zone: "mesa", morph: true, row: ["pr_reptile_peppermint_fleck_gecko", "Peppermint Fleck Leopard Gecko", "r", "#938f7b", "#f0e7bf", "#5e7266", "gecko", "fat", "Green-gray flecks dot an ivory back and a broad tail."] },
  { zone: "mesa", morph: true, row: ["pr_reptile_toasted_oat_beardie", "Toasted Oat Bearded Dragon", "e", "#c19a67", "#f5d8a0", "#956247", "agamid", "spiny", "Toast brown stripes alternate with cream along the back."] },
  { zone: "mesa", morph: true, row: ["pr_reptile_starclay_tortoise", "Starclay Tortoise", "l", "#8d6758", "#ebc9a0", "#5f474d", "chelonian", "dome", "Sand colored spokes fan out across reddish shell plates."] },
  { zone: "canopy", row: ["pr_reptile_wax_leaf_anole", "Wax Leaf Anole", "c", "#73985c", "#d5e5ad", "#c6965d", "agamid", "whip", "Rests against a glossy leaf with its toes hooked over the edge."] },
  { zone: "canopy", row: ["pr_reptile_mist_run_gecko", "Mist Run Gecko", "r", "#79908a", "#ead9b1", "#655565", "gecko", "thin", "Makes a quick trip along the railing when the mist starts."] },
  { zone: "canopy", morph: true, row: ["pr_reptile_breadfruit_crestie", "Breadfruit Crested Gecko", "r", "#a49268", "#f0ddb2", "#785e5a", "gecko", "curl", "A grainy tan stripe follows its crest to the tail base."] },
  { zone: "canopy", morph: true, row: ["pr_reptile_smoke_plum_panther", "Smoke Plum Panther Chameleon", "e", "#8d778f", "#e8cedb", "#607b70", "chameleon", "curl", "Muted plum bars cross a smoky gray back."] },
  { zone: "canopy", morph: true, row: ["pr_reptile_ribbonleaf_tree_snake", "Ribbonleaf Tree Snake", "l", "#639b82", "#d9e8b5", "#497165", "snake", "coil", "Alternating ivory spots trace both sides of its green body."] },
  { zone: "lagoon", row: ["pr_reptile_bankroot_slider", "Bankroot Slider", "c", "#6e7d61", "#e5cf9f", "#95614d", "chelonian", "pond", "Waits until the current moves a root close enough to climb onto."] },
  { zone: "lagoon", row: ["pr_reptile_river_mud_caiman", "River Mud Caiman", "r", "#667468", "#d0c2a2", "#4e5550", "croc", "scute", "Creeps out of the water when the mud is warmest."] },
  { zone: "lagoon", morph: true, row: ["pr_reptile_red_clay_slider", "Red Clay Slider", "r", "#906958", "#ead3a6", "#884e57", "chelonian", "pond", "Red brown shell plates pick up light around the edges."] },
  { zone: "lagoon", morph: true, row: ["pr_reptile_dusky_honey_cobra", "Dusky Honey False Water Cobra", "e", "#9f7a68", "#f1d6a8", "#695860", "fwc", "normal", "Broad honey saddles darken toward the tip of its tail."] },
  { zone: "lagoon", morph: true, row: ["pr_reptile_saltpearl_cobra", "Saltpearl False Water Cobra", "l", "#d1bdac", "#fff0d8", "#9d8b9f", "fwc", "patternless", "Its pale coat is even from its hood to the end of its tail."] },
  { zone: "outback", row: ["pr_reptile_sun_ledge_ackie", "Sun Ledge Ackie Monitor", "c", "#a27b55", "#efd8a3", "#66534c", "monitor", "spiny", "Follows the edge of the sun as it creeps over a terrace stone."] },
  { zone: "outback", row: ["pr_reptile_pale_gum_frill", "Pale Gum Frilled Lizard", "r", "#a39879", "#e8d4a7", "#83918d", "agamid", "frill", "Climbs the same gum trunk to watch the keeper sweep."] },
  { zone: "outback", morph: true, row: ["pr_reptile_sandstone_zip_skink", "Sandstone Zip Blue-Tongue", "r", "#9d7e65", "#ead0a3", "#63748c", "skink", "flat", "A run of slate marks breaks up its sandy back."] },
  { zone: "outback", morph: true, row: ["pr_reptile_brass_mesh_monitor", "Brass Mesh Ridge Monitor", "e", "#8f755a", "#e7d1a5", "#b79b59", "monitor", "whip", "Pale gold spots form a loose mesh along its shoulders."] },
  { zone: "outback", morph: true, row: ["pr_reptile_charcoal_loop_ackie", "Charcoal Loop Ackie Monitor", "l", "#575366", "#d3c4b0", "#aa8a77", "monitor", "spiny", "Charcoal rings run down the tail and pick up a bronze edge."] },
  { zone: "mesa", row: ["pr_reptile_terracotta_sand_boa", "Terracotta Sand Boa", "c", "#bf8868", "#f8d3a3", "#815a51", "snake", "coiled", "Burrows until the sand hides everything except its eyes."] },
  { zone: "mesa", row: ["pr_reptile_dry_river_skink", "Dry River Skink", "r", "#a99277", "#ecd8ac", "#68686d", "skink", "flat", "Crosses a worn channel in the sand every evening."] },
  { zone: "mesa", morph: true, row: ["pr_reptile_ink_speck_apricot_gecko", "Ink Speck Apricot Gecko", "e", "#e4a570", "#f8dfc1", "#604652", "gecko", "fat", "A cluster of dark freckles breaks across its apricot shoulders."] },
  { zone: "mesa", morph: true, row: ["pr_reptile_burnt_sugar_dragon", "Burnt Sugar Bearded Dragon", "l", "#a95944", "#f5c989", "#6f4452", "agamid", "spiny", "A dark amber crest contrasts with a pale stripe under its jaw."] },
  { zone: "canopy", row: ["pr_reptile_new_bark_anole", "New Bark Anole", "c", "#82996c", "#dce7a7", "#c17c64", "agamid", "whip", "Turns sideways against a green stem to let the mist roll past."] },
  { zone: "canopy", row: ["pr_reptile_moss_rung_tree_snake", "Moss Rung Tree Snake", "r", "#749579", "#d2dbad", "#496962", "snake", "coil", "Loops over the lowest vine before it climbs into the rafters."] },
  { zone: "canopy", morph: true, row: ["pr_reptile_anise_cream_crestie", "Anise Cream Crested Gecko", "e", "#a28d86", "#f0daba", "#5f626c", "gecko", "curl", "Peppery marks show through the cream along its crest."] },
  { zone: "canopy", morph: true, row: ["pr_reptile_frost_orchid_panther", "Frost Orchid Panther Chameleon", "l", "#a09db0", "#ead9e0", "#6f9588", "chameleon", "curl", "Soft orchid bands fade to pale green around its eyes."] },
  { zone: "lagoon", row: ["pr_reptile_drift_root_terrapin", "Drift Root Terrapin", "c", "#7b8064", "#e1cda2", "#a06856", "chelonian", "pond", "Climbs onto whichever floating root passes closest to the bank."] },
  { zone: "lagoon", row: ["pr_reptile_silt_bank_caiman", "Silt Bank Caiman", "r", "#727d6e", "#cfcda7", "#585757", "croc", "scute", "Rests just far enough up the bank for its feet to dry."] },
  { zone: "lagoon", morph: true, row: ["pr_reptile_smoke_ring_slider", "Smoke Ring Slider", "e", "#786577", "#e2ccb2", "#975552", "chelonian", "pond", "Dusky rings outline the reddish plates near its shell rim."] },
  { zone: "lagoon", morph: true, row: ["pr_reptile_ivory_veil_cobra", "Ivory Veil False Water Cobra", "l", "#cbb8a9", "#fdf0d6", "#9190a3", "fwc", "patternless", "An unbroken ivory wash runs down its back and tail."] },
  { zone: "outback", row: ["pr_reptile_red_gum_skink", "Red Gum Skink", "c", "#a57861", "#ecd4ac", "#607a87", "skink", "flat", "Waits under the roughest gum bark until the sun reaches the log."] },
  { zone: "outback", row: ["pr_reptile_ridge_foot_monitor", "Ridge Foot Monitor", "r", "#85745e", "#e6cca0", "#b38c54", "monitor", "whip", "Makes a slow circuit where the terrace meets the wall."] },
  { zone: "outback", morph: true, row: ["pr_reptile_pumice_fan_frill", "Pumice Fan Frilled Lizard", "e", "#909185", "#e4d1aa", "#b27260", "agamid", "frill", "Its pale frill has a thin rust edge when it opens."] },
  { zone: "outback", morph: true, row: ["pr_reptile_copper_chain_ackie", "Copper Chain Ackie Monitor", "l", "#9c6b58", "#e6c59d", "#6a5460", "monitor", "spiny", "Linked copper markings run down its back before splitting along the tail."] },
  { zone: "mesa", row: ["pr_reptile_sage_window_tortoise", "Sage Window Tortoise", "c", "#80785d", "#e4d2a5", "#ae765b", "chelonian", "dome", "Parks beneath the narrow strip of afternoon shade."] },
  { zone: "mesa", morph: true, row: ["pr_reptile_cinnamon_sunspot_gecko", "Cinnamon Sunspot Gecko", "e", "#b27858", "#f0d0a7", "#654c52", "gecko", "fat", "Round cinnamon marks gather along its warm cream back."] },
  { zone: "canopy", row: ["pr_reptile_lantern_vine_anole", "Lantern Vine Anole", "c", "#71936c", "#d7e5ad", "#ca8b62", "agamid", "whip", "Climbs toward the lantern whenever the greenhouse lights glow."] },
  { zone: "canopy", morph: true, row: ["pr_reptile_blue_mist_crestie", "Blue Mist Crested Gecko", "r", "#748b9c", "#e6d8c9", "#6a5e70", "gecko", "curl", "Cool blue markings soften into gray along its crest."] },
  { zone: "lagoon", row: ["pr_reptile_willow_current_terrapin", "Willow Current Terrapin", "c", "#7d8463", "#e4d1a6", "#9b6658", "chelonian", "pond", "Follows a willow leaf around the edge of the pool."] },
  { zone: "lagoon", morph: true, row: ["pr_reptile_pearlwash_caiman", "Pearlwash Caiman", "e", "#7c8179", "#d8d2bd", "#5d5961", "croc", "scute", "Pale flecks along its back shine when it surfaces."] },
  { zone: "outback", row: ["pr_reptile_red_dune_beardie", "Red Dune Bearded Dragon", "c", "#ad7659", "#f0d19a", "#705356", "agamid", "spiny", "Warms its chin on a smooth stone at the edge of the enclosure."] },
  { zone: "outback", morph: true, row: ["pr_reptile_starlit_ridge_monitor", "Starlit Ridge Monitor", "l", "#655c70", "#dfcba9", "#b4865d", "monitor", "whip", "Fine pale spots brighten as it crosses the evening ledge."] },
  { zone: "mesa", row: ["pr_reptile_canyon_button_skink", "Canyon Button Skink", "c", "#9a795e", "#e9d3a7", "#5c6470", "skink", "flat", "Tucks beneath a flat stone whenever its shadow moves."] },
  { zone: "mesa", morph: true, row: ["pr_reptile_melon_band_kingsnake", "Melon Band Kingsnake", "r", "#a9705c", "#f2d7a4", "#71536a", "snake", "coiled", "Soft orange bands brighten along its back in the basking light."] },
  { zone: "mesa", morph: true, row: ["pr_reptile_slate_sugar_gecko", "Slate Sugar Leopard Gecko", "e", "#85827d", "#e6d7bb", "#65505a", "gecko", "fat", "Tiny pale flecks gather around its broad tail."] },
  { zone: "canopy", row: ["pr_reptile_rainbow_bark_anole", "Rainbow Bark Anole", "c", "#78936d", "#d7e5b4", "#bb8064", "agamid", "whip", "Turns bright green after climbing out from under the wet bark."] },
  { zone: "canopy", morph: true, row: ["pr_reptile_cream_ladder_tree_snake", "Cream Ladder Tree Snake", "r", "#789176", "#f1e5c8", "#556478", "snake", "coil", "A fine cream ladder runs from its neck to the start of its tail."] },
  { zone: "canopy", morph: true, row: ["pr_reptile_moonmilk_leaf_gecko", "Moonmilk Leaf Gecko", "l", "#a7a39e", "#f3e8d6", "#879081", "gecko", "curl", "Pale green edges appear along its toes under the evening lamps."] },
  { zone: "lagoon", row: ["pr_reptile_cobbleback_terrapin", "Cobbleback Terrapin", "c", "#797b66", "#dfcba0", "#a87559", "chelonian", "pond", "Climbs onto the roundest stone before the keeper fills the pool."] },
  { zone: "lagoon", morph: true, row: ["pr_reptile_mossy_porthole_caiman", "Mossy Porthole Caiman", "r", "#69766a", "#d3cba7", "#56545b", "croc", "scute", "Round pale marks peek through the mossy color along its back."] },
  { zone: "lagoon", morph: true, row: ["pr_reptile_riverglass_slider", "Riverglass Slider", "e", "#77887a", "#e6d8bb", "#9e6b5c", "chelonian", "pond", "A clear green sheen crosses each shell plate when it swims."] },
  { zone: "outback", row: ["pr_reptile_sunset_rivet_skink", "Sunset Rivet Skink", "c", "#a27b62", "#efd4a5", "#677285", "skink", "flat", "Runs around the basking tile before settling in its warm corner."] },
  { zone: "outback", morph: true, row: ["pr_reptile_cream_spear_frill", "Cream Spear Frilled Lizard", "e", "#9b8a70", "#f0dfbb", "#b56a5c", "agamid", "frill", "A cream line runs down the back of its rust-edged frill."] },
];

export const PET_ROW_CHASE_IDS = [
  "ow_astral", "ow_aurora", "ax_starlight", "ax_celestial",
  ...Object.keys(chases).map((slug) => `${slug}_pr_chase`),
  ...Object.keys(houseChaseArrivals).map(houseChaseId),
  ...Object.keys(habitatChaseArrivals).map(habitatChaseId),
  ...[...AVIARY_ARRIVALS, ...REPTILE_ARRIVALS].filter(({ tier }) => tier === "chase").map(({ row }) => row[0]),
];
