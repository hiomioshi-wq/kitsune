// Winterfest Village: the event as a real place in Kitsune World. Only laid over the map during the season,
// so saved foxfire, presents and positions from the normal map all stay valid.
import { W, T, TILE, regionAt } from "./data.js";

export const VILLAGE = { x0: 73, y0: 7, x1: 89, y1: 58, cx: 82, cy: 41 };
export const inVillage = (x, y) => x >= VILLAGE.x0 && x <= VILLAGE.x1 && y >= VILLAGE.y0 && y <= VILLAGE.y1;
export const BRACKEN = { x: 82.5, y: 40.5 };
export const SPOTS = [
  { id: "shop", tab: "shop", x: 74, y: 37, w: 4, h: 3, name: "Snowbell Shop", label: "Enter the Snowbell Shop", wall: "#fff1d8", roof: "#c8283a" },
  { id: "well", tab: "well", x: 79, y: 38, w: 3, h: 2, name: "Wishing Well", label: "Make a wish at the well" },
  { id: "advent", tab: "advent", x: 84, y: 37, w: 4, h: 3, name: "Advent House", label: "Open the Advent House", wall: "#e8f0f8", roof: "#256b44" },
  { id: "lodge", tab: "pets", x: 74, y: 42, w: 4, h: 3, name: "Pet Lodge", label: "Enter the Pet Lodge", wall: "#b98a5c", roof: "#eef4fa" },
  { id: "board", tab: "quests", x: 80, y: 43, w: 2, h: 1, name: "Quest Board", label: "Read the Quest Board" },
  { id: "rink", tab: "catch", x: 84, y: 42, w: 4, h: 3, name: "Snow Catch Rink", label: "Play Snow Catch" },
  { id: "frost", tab: "frostbound", x: 78, y: 43, w: 2, h: 1, name: "Frostbound", label: "Set out on Frostbound" },
  { id: "g-sled", tab: "game/sled", booth: "#3f8fe0", x: 74, y: 25, w: 2, h: 1, name: "Sled Run", label: "Play Sled Run" },
  { id: "g-snowball", tab: "game/snowball", booth: "#6cc8ff", x: 77, y: 25, w: 2, h: 1, name: "Snowball Showdown", label: "Play Snowball Showdown" },
  { id: "g-carol", tab: "game/carol", booth: "#9a5be0", x: 80, y: 25, w: 2, h: 1, name: "Carol Hero", label: "Play Carol Hero" },
  { id: "g-chimney", tab: "game/chimney", booth: "#e0343e", x: 83, y: 25, w: 2, h: 1, name: "Chimney Drop", label: "Play Chimney Drop" },
  { id: "g-skate", tab: "game/skate", booth: "#35b8c8", x: 86, y: 25, w: 2, h: 1, name: "Frozen Lake Skate", label: "Play Frozen Lake Skate" },
  { id: "g-stack", tab: "game/stack", booth: "#3fae6a", x: 74, y: 28, w: 2, h: 1, name: "Tree Stacker", label: "Play Tree Stacker" },
  { id: "g-wrap", tab: "game/wrap", booth: "#f2a33a", x: 77, y: 28, w: 2, h: 1, name: "Wrapping Rush", label: "Play Wrapping Rush" },
  { id: "g-memory", tab: "game/memory", booth: "#d3478a", x: 80, y: 28, w: 2, h: 1, name: "Ornament Match", label: "Play Ornament Match" },
  { id: "g-cookie", tab: "game/cookie", booth: "#c98f4e", x: 83, y: 28, w: 2, h: 1, name: "Cookie Copy", label: "Play Cookie Copy" },
  { id: "g-scramble", tab: "game/scramble", booth: "#5a6ae0", x: 86, y: 28, w: 2, h: 1, name: "Carol Scramble", label: "Play Carol Scramble" },
  { id: "g-reindeer", tab: "game/reindeer", booth: "#ffd84d", x: 74, y: 22, w: 2, h: 1, name: "Reindeer Dash", label: "Play Reindeer Dash" },
  { id: "g-icicles", tab: "game/icicles", booth: "#7fe8ff", x: 77, y: 22, w: 2, h: 1, name: "Icicle Dodge", label: "Play Icicle Dodge" },
  { id: "g-bells", tab: "game/bells", booth: "#e05a7a", x: 80, y: 22, w: 2, h: 1, name: "Bell Chorus", label: "Play Sleigh Bell Chorus" },
  { id: "g-snowfort", tab: "game/snowfort", booth: "#3fae6a", x: 83, y: 22, w: 2, h: 1, name: "Snowfort Defense", label: "Play Snowfort Defense" },
  { id: "g-cocoa", tab: "game/cocoa", booth: "#a85a32", x: 74, y: 19, w: 2, h: 1, name: "Cocoa Rush", label: "Play Cocoa Rush" },
  { id: "g-snowplow", tab: "game/snowplow", booth: "#e0343e", x: 77, y: 19, w: 2, h: 1, name: "Snowplow Sweep", label: "Play Snowplow Sweep" },
  { id: "g-ornament", tab: "game/ornament", booth: "#3fae6a", x: 80, y: 19, w: 2, h: 1, name: "Tree Tosser", label: "Play Tree Tosser" },
  { id: "g-lanterns", tab: "game/lanterns", booth: "#ff9a3a", x: 83, y: 19, w: 2, h: 1, name: "Sky Lanterns", label: "Play Sky Lanterns" },
  { id: "g-icicleclimb", tab: "game/icicleclimb", booth: "#7fe8ff", x: 74, y: 16, w: 2, h: 1, name: "Icicle Climb", label: "Play Icicle Climb" },
  { id: "g-giftdrop", tab: "game/giftdrop", booth: "#e0343e", x: 77, y: 16, w: 2, h: 1, name: "Sleigh Drop", label: "Play Sleigh Drop" },
  { id: "g-snowmaze", tab: "game/snowmaze", booth: "#5cf0c0", x: 80, y: 16, w: 2, h: 1, name: "Frost Dash", label: "Play Frost Dash" },
  { id: "g-carolbell", tab: "game/carolbell", booth: "#b58cff", x: 83, y: 16, w: 2, h: 1, name: "Starlight Chime", label: "Play Starlight Chime" },
  { id: "northspire", tab: "frostbound", x: 86, y: 16, w: 3, h: 2, name: "North Pole Spire", label: "Enter North Pole Spire", wall: "#1f3868", roof: "#7fe8ff" },
  { id: "g-sleighrace", tab: "game/sleighrace", booth: "#ff7282", x: 74, y: 13, w: 2, h: 1, name: "Starlight Sleigh", label: "Play Starlight Sleigh" },
  { id: "g-snowglobe", tab: "game/snowglobe", booth: "#7fe8ff", x: 77, y: 13, w: 2, h: 1, name: "Globe Shakers", label: "Play Globe Shakers" },
  { id: "g-presentpile", tab: "game/presentpile", booth: "#ffb54a", x: 80, y: 13, w: 2, h: 1, name: "Present Pile", label: "Play Present Pile" },
  { id: "g-icehockey", tab: "game/icehockey", booth: "#5ef2b6", x: 83, y: 13, w: 2, h: 1, name: "Rink Slapshot", label: "Play Rink Slapshot" },
  { id: "eternalhall", tab: "frostbound", x: 86, y: 13, w: 3, h: 2, name: "Hall of Midwinter", label: "Enter Hall of Midwinter", wall: "#2b2054", roof: "#ffd76a" },
  { id: "g-icecastles", tab: "game/icecastles", booth: "#7fe8ff", x: 74, y: 10, w: 2, h: 1, name: "Glacier Bastion", label: "Play Glacier Bastion" },
  { id: "g-starfetch", tab: "game/starfetch", booth: "#b58cff", x: 77, y: 10, w: 2, h: 1, name: "Comet Fetch", label: "Play Comet Fetch" },
  { id: "g-bellsprint", tab: "game/bellsprint", booth: "#ffd84d", x: 80, y: 10, w: 2, h: 1, name: "Bell Sprint", label: "Play Bell Sprint" },
  { id: "g-frostslide", tab: "game/frostslide", booth: "#5cf0c0", x: 83, y: 10, w: 2, h: 1, name: "Frost Slide", label: "Play Frost Slide" },
  { id: "chroniclevault", tab: "frostbound", x: 86, y: 10, w: 3, h: 2, name: "Chronicle Vault", label: "Enter Chronicle Vault", wall: "#1a2444", roof: "#ff9a3a" },
  { id: "yulehall", tab: "pass", x: 86, y: 19, w: 3, h: 2, name: "Yule Feast Hall", label: "Enter Yule Feast Hall", wall: "#8a2f2c", roof: "#ffd84d" },
  { id: "solstice", tab: "tree", x: 86, y: 22, w: 3, h: 2, name: "Grand Yule Tree", label: "Decorate the Grand Yule Tree", wall: "#2f7a4e", roof: "#ffd84d" },
  { id: "arcade", tab: "arcade", x: 74, y: 31, w: 5, h: 3, name: "Winterfest Arcade", label: "Enter the Arcade", wall: "#3a2a6a", roof: "#e0343e" },
  { id: "workshop", tab: "workshop", x: 80, y: 31, w: 4, h: 3, name: "Santa's Workshop", label: "Enter the Workshop", wall: "#a5703a", roof: "#2f6b48" },
  { id: "pass", tab: "pass", x: 85, y: 31, w: 4, h: 3, name: "Winter Pass Lodge", label: "Check your Winter Pass", wall: "#d8e6f2", roof: "#3f6fb8" },
  { id: "g-snowballroll", tab: "game/snowballroll", booth: "#8fd8f2", x: 74, y: 45, w: 2, h: 1, name: "Giant Snowball Roll", label: "Play Giant Snowball Roll" },
  { id: "g-icesculpt", tab: "game/icesculpt", booth: "#9fe8ff", x: 77, y: 45, w: 2, h: 1, name: "Ice Sculptor", label: "Play Ice Sculptor" },
  { id: "g-auroraexpress", tab: "game/auroraexpress", booth: "#e0343e", x: 80, y: 45, w: 2, h: 1, name: "Aurora Express", label: "Play Aurora Express" },
  { id: "g-auroraweaver", tab: "game/auroraweaver", booth: "#5cf0c0", x: 84, y: 45, w: 2, h: 1, name: "Aurora Weaver", label: "Play Aurora Weaver" },
  { id: "g-gingerbreadrun", tab: "game/gingerbreadrun", booth: "#b8743a", x: 75, y: 7, w: 2, h: 1, name: "Gingerbread Dash", label: "Play Gingerbread Dash" },
  { id: "g-starlightcatch", tab: "game/starlightcatch", booth: "#b58cff", x: 81, y: 7, w: 2, h: 1, name: "Starlight Choir", label: "Play Starlight Choir" },
  { id: "g-snowangel", tab: "game/snowangel", booth: "#7fe8ff", x: 84, y: 7, w: 2, h: 1, name: "Snowdrift Hopper", label: "Play Snowdrift Hopper" },
  { id: "g-candysort", tab: "game/candysort", booth: "#e0343e", x: 87, y: 7, w: 2, h: 1, name: "Candy Cane Sort", label: "Play Candy Cane Sort" },
  { id: "g-reindeerherd", tab: "game/reindeerherd", booth: "#9a6a42", x: 78, y: 7, w: 2, h: 1, name: "Reindeer Round-Up", label: "Play Reindeer Round-Up" },
  { id: "g-icefishing", tab: "game/icefishing", booth: "#7fe8ff", x: 86, y: 45, w: 2, h: 1, name: "Solstice Ice Fishing", label: "Play Solstice Ice Fishing" },
  { id: "g-snowfortsiege", tab: "game/snowfortsiege", booth: "#6a4528", x: 75, y: 47, w: 2, h: 1, name: "Snowball Catapult", label: "Play Snowball Catapult" },
  { id: "g-giftwrap2", tab: "game/giftwrap2", booth: "#3f8fe0", x: 78, y: 47, w: 2, h: 1, name: "Parcel Express", label: "Play Parcel Express" },
  { id: "g-auroraflight", tab: "game/auroraflight", booth: "#3fae6a", x: 81, y: 47, w: 2, h: 1, name: "Owl Night Flight", label: "Play Owl Night Flight" },
  { id: "g-snowspark", tab: "game/snowspark", booth: "#5cf0c0", x: 84, y: 47, w: 2, h: 1, name: "Aurora Catch", label: "Play Aurora Catch" },
  { id: "g-snowballdodge", tab: "game/snowballdodge", booth: "#7fe8ff", x: 87, y: 47, w: 2, h: 1, name: "Avalanche Dodge", label: "Play Avalanche Dodge" },
  { id: "g-wreathmake", tab: "game/wreathmake", booth: "#3fae6a", x: 75, y: 49, w: 2, h: 1, name: "Wreath Weaver", label: "Play Wreath Weaver" },
  { id: "g-belltower", tab: "game/belltower", booth: "#ffd84d", x: 78, y: 49, w: 2, h: 1, name: "Belltower Chime", label: "Play Belltower Chime" },
  { id: "g-snowglider", tab: "game/snowglider", booth: "#5cf0c0", x: 81, y: 49, w: 2, h: 1, name: "Glacier Glider", label: "Play Glacier Glider" },
  { id: "g-yulelanterns", tab: "game/yulelanterns", booth: "#ff9a3a", x: 84, y: 49, w: 2, h: 1, name: "Lantern Release", label: "Play Lantern Release" },
  { id: "g-snowcrystals", tab: "game/snowcrystals", booth: "#9fe8ff", x: 87, y: 49, w: 2, h: 1, name: "Crystal Catch", label: "Play Crystal Catch" },
  { id: "g-snowballtarget", tab: "game/snowballtarget", booth: "#e0343e", x: 75, y: 51, w: 2, h: 1, name: "Frosty Target Range", label: "Play Frosty Target Range" },
  { id: "g-icebreaker", tab: "game/icebreaker", booth: "#5cf0c0", x: 78, y: 51, w: 2, h: 1, name: "Icebreaker Paddle", label: "Play Icebreaker Paddle" },
  { id: "g-sleddelivery", tab: "game/sleddelivery", booth: "#b5432a", x: 81, y: 51, w: 2, h: 1, name: "Rooftop Sleigh", label: "Play Rooftop Sleigh" },
  { id: "g-snowballspin", tab: "game/snowballspin", booth: "#b58cff", x: 84, y: 51, w: 2, h: 1, name: "Snowbell Roulette", label: "Play Snowbell Roulette" },
  { id: "g-snowmaze2", tab: "game/snowmaze2", booth: "#ff9a3a", x: 87, y: 51, w: 2, h: 1, name: "Blizzard Labyrinth", label: "Play Blizzard Labyrinth" },
  { id: "g-giftcatch2", tab: "game/giftcatch2", booth: "#d3312f", x: 75, y: 53, w: 2, h: 1, name: "Chimney Catch", label: "Play Chimney Catch" },
  { id: "g-snowfallcatch", tab: "game/snowfallcatch", booth: "#ffd84d", x: 78, y: 53, w: 2, h: 1, name: "Starfall Basket", label: "Play Starfall Basket" },
  { id: "g-frosthop", tab: "game/frosthop", booth: "#5cf0c0", x: 84, y: 53, w: 2, h: 1, name: "Glacier Leap", label: "Play Glacier Leap" },
  { id: "g-snowballdash", tab: "game/snowballdash", booth: "#8a5a32", x: 87, y: 53, w: 2, h: 1, name: "Reindeer Sprint", label: "Play Reindeer Sprint" },
  { id: "g-yulechimes", tab: "game/yulechimes", booth: "#ffd84d", x: 75, y: 55, w: 2, h: 1, name: "Solstice Chimes", label: "Play Solstice Chimes" },
  { id: "g-snowballvolley", tab: "game/snowballvolley", booth: "#9be7ff", x: 78, y: 55, w: 2, h: 1, name: "Snowball Volley", label: "Play Snowball Volley" },
  { id: "g-icicledrop", tab: "game/icicledrop", booth: "#84f2ff", x: 81, y: 55, w: 2, h: 1, name: "Icicle Harvest", label: "Play Icicle Harvest" },
  { id: "g-giftcannon", tab: "game/giftcannon", booth: "#ff8ca8", x: 84, y: 55, w: 2, h: 1, name: "Gift Cannon", label: "Play Gift Cannon" },
  { id: "g-aurorarace", tab: "game/aurorarace", booth: "#7dffd0", x: 87, y: 55, w: 2, h: 1, name: "Aurora Sprint", label: "Play Aurora Sprint" },
  { id: "g-bellbounce", tab: "game/bellbounce", booth: "#ffd84d", x: 75, y: 57, w: 2, h: 1, name: "Bell Bounce", label: "Play Bell Bounce" },
  { id: "g-frostglide", tab: "game/frostglide", booth: "#84d8ff", x: 78, y: 57, w: 2, h: 1, name: "Frost Glide", label: "Play Frost Glide" },
  { id: "g-embercatch", tab: "game/embercatch", booth: "#ff8c42", x: 81, y: 57, w: 2, h: 1, name: "Hearth Spark Catch", label: "Play Hearth Spark Catch" },
  { id: "g-starweaver", tab: "game/starweaver", booth: "#5cf0c0", x: 84, y: 57, w: 2, h: 1, name: "Star Weaver", label: "Play Star Weaver" },
  { id: "g-lanternlift", tab: "game/lanternlift", booth: "#ffb54a", x: 87, y: 57, w: 2, h: 1, name: "Lantern Lift", label: "Play Lantern Lift" },
  { id: "g-icestacker", tab: "game/icestacker", booth: "#84e8ff", x: 75, y: 59, w: 2, h: 1, name: "Ice Block Stacker", label: "Play Ice Block Stacker" },
  { id: "g-sledsprint", tab: "game/sledsprint", booth: "#e0343e", x: 78, y: 59, w: 2, h: 1, name: "Sled Sprint", label: "Play Sled Sprint" },
  { id: "g-cocoaexpress", tab: "game/cocoaexpress", booth: "#ff9a3a", x: 81, y: 59, w: 2, h: 1, name: "Cocoa Express", label: "Play Cocoa Express" },
  { id: "g-bellchoir", tab: "game/bellchoir", booth: "#ffd84d", x: 84, y: 59, w: 2, h: 1, name: "Bell Choir Hero", label: "Play Bell Choir Hero" },
  { id: "g-snowdriftdash", tab: "game/snowdriftdash", booth: "#e0343e", x: 87, y: 59, w: 2, h: 1, name: "Snowdrift Dash", label: "Play Snowdrift Dash" },
  { id: "g-frosttarget", tab: "game/frosttarget", booth: "#84f2ff", x: 75, y: 61, w: 2, h: 1, name: "Frost Target", label: "Play Frost Target" },
  { id: "g-chimneysweep", tab: "game/chimneysweep", booth: "#ffb54a", x: 78, y: 61, w: 2, h: 1, name: "Chimney Spark", label: "Play Chimney Spark" },
  { id: "g-wreathspin", tab: "game/wreathspin", booth: "#3fae6a", x: 81, y: 61, w: 2, h: 1, name: "Wreath Spin", label: "Play Wreath Spin" },
  { id: "g-icecarver", tab: "game/icecarver", booth: "#84f2ff", x: 84, y: 61, w: 2, h: 1, name: "Ice Carver", label: "Play Ice Carver" },
  { id: "g-starshower", tab: "game/starshower", booth: "#5cf0c0", x: 87, y: 61, w: 2, h: 1, name: "Star Shower", label: "Play Star Shower" },
  { id: "g-cocoaflip", tab: "game/cocoaflip", booth: "#d97a28", x: 75, y: 63, w: 2, h: 1, name: "Marshmallow Flip", label: "Play Marshmallow Flip" },
  { id: "g-glacierhop", tab: "game/glacierhop", booth: "#84f2ff", x: 78, y: 63, w: 2, h: 1, name: "Glacier Hop", label: "Play Glacier Hop" },
  { id: "g-sleighcannon", tab: "game/sleighcannon", booth: "#ffd84d", x: 81, y: 63, w: 2, h: 1, name: "Gift Toss", label: "Play Gift Toss" },
  { id: "g-gingerstack", tab: "game/gingerstack", booth: "#ff8fb8", x: 84, y: 63, w: 2, h: 1, name: "Gingerbread Stack", label: "Play Gingerbread Stack" },
  { id: "g-snowowlglide", tab: "game/snowowlglide", booth: "#ffffff", x: 87, y: 63, w: 2, h: 1, name: "Snow Owl Glide", label: "Play Snow Owl Glide" },
  { id: "g-bellcatch2", tab: "game/bellcatch2", booth: "#ffd84d", x: 75, y: 65, w: 2, h: 1, name: "Golden Bell Catch", label: "Play Golden Bell Catch" },
  { id: "g-auroradash2", tab: "game/auroradash2", booth: "#5cf0c0", x: 78, y: 65, w: 2, h: 1, name: "Aurora Dash", label: "Play Aurora Dash" },
  { id: "g-cocoafloat", tab: "game/cocoafloat", booth: "#b5432a", x: 78, y: 55, w: 2, h: 1, name: "Cocoa Marshmallows", label: "Play Cocoa Marshmallows" },
  { id: "auroraobs", tab: "aurora", booth: "#183e5e", x: 80, y: 55, w: 2, h: 1, name: "Aurora Observatory", label: "Visit Aurora Observatory" },
  { id: "g-starbell", tab: "game/starbell", booth: "#ffb54a", x: 84, y: 55, w: 2, h: 1, name: "Twelve-Bell Foundry", label: "Play Twelve-Bell Foundry" },
  { id: "g-tinselwrap", tab: "game/tinselwrap", booth: "#3fae6a", x: 87, y: 55, w: 2, h: 1, name: "Tinsel Garland", label: "Play Tinsel Garland" },
  { id: "g-reindeerglide", tab: "game/reindeerglide", booth: "#7fe8ff", x: 75, y: 57, w: 2, h: 1, name: "Glacier Wind Glide", label: "Play Glacier Wind Glide" },
  { id: "g-gingerhouse", tab: "game/gingerhouse", booth: "#ff7eb6", x: 78, y: 57, w: 2, h: 1, name: "Sugarplum Express", label: "Play Sugarplum Express" },
  { id: "g-auroraweave", tab: "game/auroraweave", booth: "#5cf0c0", x: 84, y: 57, w: 2, h: 1, name: "Midnight Crown Catch", label: "Play Midnight Crown Catch" },
  { id: "cookiekitchen", tab: "bakery", booth: "#d49a5a", x: 87, y: 57, w: 2, h: 1, name: "Cookie Kitchen", label: "Visit Cookie Kitchen" },
];
export const spotDoor = (p) => [(p.x + p.w / 2) * T, (p.y + p.h + .45) * T];

export function applyVillage(map) {
  const { g, solid, reach, orbs } = map, V = VILLAGE;
  for (let y = V.y0; y <= V.y1; y++) for (let x = V.x0; x <= V.x1; x++) { const i = y * W + x; if (g[i] === TILE.water) continue; g[i] = y === V.cy || y === 35 || y === 27 || y === 24 || y === 21 || y === 18 || y === 15 || y === 12 || y === 30 || x === 79 && y >= 12 && y <= 35 || x === 84 && y >= 30 && y <= 35 || (x === V.cx || x === V.cx + 1) && y >= 35 ? TILE.plaza : TILE.snow; solid[i] = 0; reach[i] = 1; }
  for (const p of SPOTS) for (let y = p.y; y < p.y + p.h; y++) for (let x = p.x; x < p.x + p.w; x++) { const i = y * W + x; solid[i] = 1; reach[i] = 0; }
  for (const o of orbs) { const p = SPOTS.find((q) => o.x >= q.x && o.x < q.x + q.w && o.y >= q.y && o.y < q.y + q.h); if (p) { o.x = p.x; o.y = p.y + p.h; } }
}

// One lost reindeer per region, on ground the player can always reach.
const DEER = ["Dasher-by-the-Door", "Mistle", "Comet's Cousin", "Old Tinsel", "Nutmeg", "Sleet", "Juniper", "Little Thursday", "Solstice Bell", "Frost-Ears", "Harbor Star", "Bramble"];
export function deerSpots(map) {
  const out = [], seen = new Set();
  map.orbs.forEach((o, i) => { if (i % 3 !== 2 || inVillage(o.x, o.y) || o.x >= 120 || o.y >= 90) return; const r = regionAt(o.x, o.y); if (seen.has(r)) return; seen.add(r); out.push({ id: r, name: DEER[out.length], x: (o.x + .5) * T, y: (o.y + .5) * T }); });
  map.orbs.forEach((o) => { if (inVillage(o.x, o.y) || o.x >= 120 || o.y >= 90) return; const r = regionAt(o.x, o.y); if (seen.has(r)) return; seen.add(r); out.push({ id: r, name: DEER[out.length], x: (o.x + .5) * T, y: (o.y + .5) * T }); });
  map.orbs.forEach((o, i) => { if (out.length >= DEER.length || i % 2 !== 0 || inVillage(o.x, o.y) || o.x >= 120 || o.y >= 90) return; const k = regionAt(o.x, o.y) + "_b"; if (seen.has(k) || out.some((d) => Math.hypot(d.x - (o.x + .5) * T, d.y - (o.y + .5) * T) < T * 10)) return; seen.add(k); out.push({ id: k, name: DEER[out.length], x: (o.x + .5) * T, y: (o.y + .5) * T }); });
  return out;
}

const line = (g, w = 3) => { g.strokeStyle = "#1b1d33"; g.lineWidth = w; };
const sign = (g, text, x, y) => { g.font = "800 12px system-ui"; g.textAlign = "center"; const w = g.measureText(text).width + 14; g.fillStyle = "rgba(20,24,52,.88)"; g.fillRect(x - w / 2, y - 14, w, 19); g.fillStyle = "#ffe9b0"; g.fillText(text, x, y); };
function lights(g, x, y, w, now, still) { for (let i = 0; i <= 8; i++) { const a = x + w * i / 8, b = y + Math.sin(i / 8 * Math.PI * 4) * 3 + 4; g.fillStyle = (Math.floor(now / 480) + i) % 2 && !still ? "#fff4bf" : ["#e0343e", "#ffd27a", "#3fae6a", "#6cc8ff"][i % 4]; g.beginPath(); g.arc(a, b, 3, 0, 7); g.fill(); } }

export function drawSpot(g, p, now, night, still) {
  const x = p.x * T, y = p.y * T, w = p.w * T, h = p.h * T, cx = x + w / 2;
  g.fillStyle = "rgba(0,0,0,.18)"; g.fillRect(x + 4, y + h - 5, w, 10);
  if (p.booth) {
    g.fillStyle = "#6a4528"; g.fillRect(x + 4, y - 30, 5, 60); g.fillRect(x + w - 9, y - 30, 5, 60); g.fillStyle = "#7c5a38"; g.fillRect(x + 1, y + 8, w - 2, 22); line(g, 2); g.strokeRect(x + 1, y + 8, w - 2, 22); for (let i = 0; i < 4; i++) { g.fillStyle = i % 2 ? "#fff" : p.booth; g.fillRect(x - 3 + i * (w + 6) / 4, y - 36, (w + 6) / 4, 14); } line(g, 2); g.strokeRect(x - 3, y - 36, w + 6, 14); g.fillStyle = p.booth; g.beginPath(); g.arc(cx, y - 4, 8 + (still ? 0 : Math.sin(now / 300 + x) * 1.5), 0, 7); g.fill(); g.fillStyle = "#fff"; g.fillRect(cx - 2, y - 6, 4, 4); g.font = "800 10px system-ui"; g.textAlign = "center"; const bw = g.measureText(p.name).width + 10; g.fillStyle = "rgba(20,24,52,.9)"; g.fillRect(cx - bw / 2, y - 53, bw, 15); g.fillStyle = "#ffe9b0"; g.fillText(p.name, cx, y - 42); return;
  }
  if (p.id === "well") {
    g.fillStyle = "#6a4528"; g.fillRect(x + 14, y - 22, 7, 62); g.fillRect(x + w - 21, y - 22, 7, 62); g.fillStyle = "#7a3f2c"; g.beginPath(); g.moveTo(x, y - 18); g.lineTo(cx, y - 52); g.lineTo(x + w, y - 18); g.fill(); line(g); g.stroke(); g.fillStyle = "#fff"; g.fillRect(x + 8, y - 21, w - 16, 4);
    g.fillStyle = "#8f94a8"; g.beginPath(); g.ellipse(cx, y + h - 22, w / 2 - 2, 20, 0, 0, 7); g.fill(); g.fillRect(x + 2, y + h - 22, w - 4, 20); line(g); g.stroke(); g.fillStyle = "#1c4d82"; g.beginPath(); g.ellipse(cx, y + h - 25, w / 2 - 12, 11, 0, 0, 7); g.fill(); if (!still) { g.strokeStyle = "#9fdcff"; g.lineWidth = 2; g.beginPath(); g.ellipse(cx, y + h - 25, ((now / 40) % 28) + 3, ((now / 40) % 9) + 1, 0, 0, 7); g.stroke(); }
  } else if (p.id === "frost") {
    g.fillStyle = "#2a3f6a"; g.beginPath(); g.moveTo(x + 4, y + 30); g.lineTo(x + 4, y - 18); g.quadraticCurveTo(cx, y - 52, x + w - 4, y - 18); g.lineTo(x + w - 4, y + 30); g.fill(); line(g); g.stroke(); g.fillStyle = still ? "#8fd8ff" : `hsl(${195 + Math.sin(now / 500) * 18} 90% 72%)`; g.beginPath(); g.moveTo(x + 12, y + 30); g.lineTo(x + 12, y - 14); g.quadraticCurveTo(cx, y - 40, x + w - 12, y - 14); g.lineTo(x + w - 12, y + 30); g.fill();
  } else if (p.id === "board") {
    g.fillStyle = "#6a4528"; g.fillRect(x + 6, y - 6, 6, 38); g.fillRect(x + w - 12, y - 6, 6, 38); g.fillStyle = "#a97b52"; g.fillRect(x, y - 24, w, 36); line(g); g.strokeRect(x, y - 24, w, 36); [["#fff4d8", 7, -19], ["#ffd9d4", 26, -17], ["#dff0dc", 45, -20]].forEach(([c, a, b]) => { g.fillStyle = c; g.fillRect(x + a, y + b, 13, 19); }); g.fillStyle = "#fff"; g.fillRect(x - 2, y - 28, w + 4, 5);
  } else if (p.id === "rink") {
    g.fillStyle = "#bfe6f7"; g.beginPath(); g.roundRect(x, y + 4, w, h - 6, 16); g.fill(); line(g); g.stroke(); g.strokeStyle = "rgba(255,255,255,.9)"; g.lineWidth = 2; for (let i = 0; i < 3; i++) { g.beginPath(); g.arc(x + 34 + i * 30, y + 44 + (i % 2) * 14, 16, .4, 4); g.stroke(); } const t = still ? 0 : now / 800; g.fillStyle = "#e0343e"; g.fillRect(cx + Math.sin(t) * 34 - 7, y + 40 + Math.cos(t) * 16, 14, 13); g.fillStyle = "#ffd27a"; g.fillRect(cx + Math.sin(t) * 34 - 2, y + 40 + Math.cos(t) * 16, 4, 13);
  } else {
    const top = y + h * .38; g.fillStyle = p.wall; g.fillRect(x, top, w, h - h * .38); line(g); g.strokeRect(x, top, w, h - h * .38); g.fillStyle = p.roof; g.beginPath(); g.moveTo(x - 10, top + 3); g.lineTo(x + 14, y - 8); g.lineTo(x + w - 14, y - 8); g.lineTo(x + w + 10, top + 3); g.closePath(); g.fill(); g.stroke(); g.fillStyle = "#fff"; g.beginPath(); g.moveTo(x + 14, y - 8); g.lineTo(x + w - 14, y - 8); g.lineTo(x + w - 7, y + 3); g.quadraticCurveTo(cx, y + 12, x + 7, y + 3); g.fill();
    for (const a of [x + 12, x + w - 34]) { g.fillStyle = night ? "#ffd982" : "#a8d8ee"; g.fillRect(a, top + 12, 22, 20); line(g, 2); g.strokeRect(a, top + 12, 22, 20); }
    g.fillStyle = "#7a3a2a"; g.fillRect(cx - 13, y + h - 38, 26, 38); line(g, 2); g.strokeRect(cx - 13, y + h - 38, 26, 38); g.strokeStyle = "#2f7a4e"; g.lineWidth = 5; g.beginPath(); g.arc(cx, y + h - 24, 7, 0, 7); g.stroke(); g.fillStyle = "#e0343e"; g.beginPath(); g.arc(cx, y + h - 17, 3, 0, 7); g.fill(); lights(g, x, top - 2, w, now, still);
  }
  sign(g, p.name, cx, p.id === "well" ? y - 56 : p.id === "frost" ? y - 44 : p.id === "board" ? y - 34 : p.id === "rink" ? y - 4 : y - 14);
}
