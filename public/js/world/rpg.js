// Action RPG layer for the book realms: attacks, dodging, health, stamina, levels, perks, weapons and one unique system per realm.
// Progress is shared across realms and saved in the World save under "rpg".
import { esc } from "../util.js";
import { settings } from "../store.js";

// name, damage, reach, arc (radians), cooldown ms, realm it drops in, note
export const WEAPONS = {
  claws: ["Fox claws", 2, 48, 1.7, 300, "", "What you were born with."],
  icepick: ["Rimeback Pick", 6, 54, 1.3, 330, "delve", "Still cold. Very good at getting into things."], fan: ["War Fan", 5, 76, 2.5, 420, "delve", "Sweeps a whole arc, and looks wonderful doing it."], glaive: ["Imperial Glaive", 9, 96, 1.5, 680, "delve", "A long reach, and a long wait between swings."], twin: ["Twin Tanto", 4, 44, 1.4, 150, "delve", "Fast enough to be rude about it."],
  teaspoon: ["Velvette's teaspoon", 3, 42, 1.2, 190, "blackwood", "She can make a knife out of one. This is that one."],
  gerald: ["Gerald", 4, 54, 1.4, 280, "blackwood", "A sharpened plastic ruler. He answers to no stairwell."],
  lanyard: ["Kevin's lanyard", 5, 66, 1.9, 220, "blackwood", "Swings in a wide apologetic arc. Still has the badge."],
  clipboard: ["Rusk's clipboard", 6, 58, 2.0, 310, "blackwood", "ARREST AFTER FINALS. Hits harder than paperwork."],
  fountainpen: ["Answer-in-Pen Fountain Pen", 6, 52, 1.5, 195, "blackwood", "Permanent ink. Doesn't smudge."],
  wrench: ["Meridian Thermal Wrench", 7, 60, 1.9, 340, "blackwood", "Heavy brass radiator wrench from Sector 4. Still warm."],
  quill_becca: ["Becca's Ink-Quill", 7, 58, 1.8, 175, "blackwood", "Anything it writes on the air briefly becomes true."],
  crowbar_yuki: ["Yuki's Crowbar", 8, 64, 2.0, 290, "blackwood", "The iron bar that opened the east wall of the Cathedral."],
  gavel_quorum: ["Trustee Duck's Gavel", 9, 72, 2.2, 380, "blackwood", "QUORUM MET. Hits with the weight of 1642 accreditation."],
  tuningfork: ["Bell-Ringer's Tuning Fork", 7, 56, 1.7, 210, "blackwood", "Hums at the exact frequency of Tuesday's noon bell."],
  ash_ledger: ["Sasha's Redacted Ledger", 8, 62, 2.1, 260, "blackwood", "Bound in Second Schedule leather. Heavy enough to concuss."],
  scythe: ["The Reaper's scythe", 7, 88, 2.7, 700, "blackwood", "It hums like a fridge. Hits everything around you."],
  hatchet: ["War's hatchet", 6, 58, 1.8, 500, "incarnate", "Forged from an argument somebody swallowed."],
  ember: ["Rui's ember", 5, 68, 2.1, 400, "incarnate", "Sets what it hits on fire."],
  shardblade: ["Blue-Gold Shard", 7, 62, 1.9, 250, "incarnate", "Pulled from behind the washer. Hums in two colours."],
  saltblade: ["Salt-Line Blade", 7, 64, 1.9, 320, "incarnate", "Drawn in thick white salt around a barn floor."],
  plaque_blade: ["Red-Gold Shard", 8, 62, 1.9, 240, "incarnate", "Crystallized Corruption-027 from the Mini-Portal Lab."],
  pia_cleaver: ["Pia's Salt-Pitted Cleaver", 9, 70, 2.1, 310, "incarnate", "Forged by War from four years of swallowed arguments, tempered in Pelagia's surf."],
  wren_wrench: ["Wren's Drift-Weir Pipe Wrench", 8, 60, 1.9, 260, "incarnate", "Heavy iron wrench from the Drift-Weir catwalks. Used on things that aren't pipes."],
  ironwood_crutch: ["Eri's Ironwood Crutch", 9, 76, 2.0, 330, "incarnate", "Carved from Pelagian ironwood and braced with whalebone. Keeps you standing when the tide comes in."],
  meridian_spear: ["Meridian Tide-Spear", 10, 84, 1.5, 340, "incarnate", "Forged from Pelagian whalebone and salt-iron. Keeps the trench at bay."],
  kaina_carbine: ["Kaina's Small Shot", 11, 92, 1.3, 410, "incarnate", "One small shot from ten thousand years ago. Still warm."],
  machete: ["Mae's machete", 5, 62, 1.7, 360, "backrooms", "Rusted. Has opened a Wretch's skull in one swing."],
  broadsword: ["Firesalt broadsword", 8, 78, 2.2, 640, "backrooms", "Cools from white to orange. Sets what it hits on fire."],
  crowbar: ["M.E.G. Crowbar", 6, 66, 2.0, 420, "backrooms", "Heavy steel bar stamped BASE BETA. Breaks locks and ribs alike."],
  poker: ["Star-Coal Poker", 8, 68, 2.0, 440, "express", "Forged in the Spirit Express firebox. Sets what it hits on fire."],
  starlance: ["Starlight Lance", 9, 86, 1.4, 460, "citadel", "Meteor iron and High Post frost. Reaches across a room."],
  halberd: ["Foxfire Halberd", 10, 88, 2.1, 520, "undermarket", "Tempered in river jade and subterranean foxfire."],
  rapier: ["Clockwork Rapier", 8, 60, 1.3, 160, "clockworks", "Balanced on a Brask mainspring. Strikes faster than a blink."],
  emeraldsword: ["Emerald Greatsword", 11, 82, 2.2, 540, "emeraldvault", "Cut from living Oz crystal. Heavy, bright, and unforgiving."],
  cinderquill: ["Gold-Ink Quill", 9, 72, 1.6, 380, "cinderbell", "Writes Unwritten Pacts in moonlight ink—and severs Ash Council seals."],
  minutehand: ["Brass Minute-Hand", 8, 68, 1.5, 280, "bureau", "Lifted from Brask's Great Clock. Always strikes three seconds early."],
  doorstop: ["Brass Doorstop", 10, 74, 1.8, 420, "dreadco", "Keeps open doors open, even on the forty-first floor."],
  copperplug: ["Copper Patch-Cord", 8, 78, 1.7, 340, "midnight-switchboard", "Warm Board 4 copper that arcs across flooded cellars."],
  brass_key_blade: ["Convergence Brass Key-Blade", 10, 76, 1.9, 280, "blackwood", "Cut in Sub-Floor B to unlock the first door between Blackwood and Platform Zero."],
  choir_baton: ["Choir Loft Baton", 8, 80, 2.2, 230, "blackwood", "Hums on an unresolved fourth chord from Blackwood Auditorium."],
  red_proof_pen: ["Proofreader's Red Pen", 8, 60, 1.7, 175, "blackwood", "Strikes out typos and reality edits across South Quad."],
  armor_whistle: ["Tour Armor Whistle", 7, 74, 2.5, 290, "blackwood", "Echoes through secret societies and 1994 orientation corridors."],
  house_rules_chain: ["Velvette's House-Rules Chain", 9, 86, 2.4, 310, "blackwood", "Braided silver chain kept behind the Penthouse portrait gallery."],
  last_bell_clapper: ["Last-Bell Bronze Clapper", 9, 78, 2.1, 320, "blackwood", "Rings for every passenger boarding Classroom Train Zero."],
  infirmary_shears: ["Ward Zero Surgical Shears", 9, 64, 1.8, 220, "blackwood", "Cuts through regrowing plaster and locked infirmary charters."],
  meridian_ice_axe: ["Meridian Thermal Ice-Axe", 10, 70, 1.9, 290, "blackwood2", "Forged for Sector 0 radiator valves and frozen sixth-century ledgers."],
  thimble_needle: ["Silver Tide-Needle", 9, 76, 1.7, 250, "thimble-moon", "Spun from harbor glass in Orin's Seven-Moon Observatory kiln."],
  comet_ribbon: ["Star-Velvet Ribbon", 9, 84, 2.3, 270, "velvet-comet", "Woven beside the Comet-Tail Promenade; snaps across an entire deck."],
  moss_lantern_staff: ["Moss-Lantern Staff", 9, 88, 2.0, 310, "mosslight-station", "Lit with Station Zero glow-spores; reaches across subterranean platforms."],
  receipt_blade: ["Gift Shop Exit Blade", 9, 76, 1.8, 240, "blackwood", "Serrated register blade issued only when all exits convert into postcard racks."],
  wbrk_mic_stand: ["WBRK 13.5 Boom Mic", 9, 86, 2.1, 290, "blackwood", "Swings dead-air complaints clear back across the auditorium acoustic dish."],
  borrowed_bedpost: ["Borrowed Dorm Bedpost", 10, 78, 1.9, 300, "blackwood", "Brass poster borrowed evenly from freshmen of 1899, 1952, and next fall."],
  hoa_shear_blade: ["Hell's Peak Hedge Shears", 10, 74, 2.0, 260, "blackwood", "Calibrated strictly to two and a half inches across the cul-de-sac grass."],
  deed_stiletto: ["Signature Deed Stiletto", 10, 82, 1.6, 220, "blackwood", "Sharpened in marble parlor fire for signing covenants across three apocalypses."],
  covenant_bell_mace: ["Alderman Charter Scale-Mace", 11, 78, 2.1, 310, "blackwood", "Heavy brass balance weighted with pawned Tuesdays from Under-Quad."],
  nomad_crowbar: ["Route 99 Tire Iron", 10, 72, 1.8, 265, "blackwood2", "Kept behind the passenger seat of Dot's truck for locked rest-stop doors."],
  pulse_compass_dirk: ["Pulse Map Compass-Dirk", 10, 78, 1.7, 235, "blackwood2", "Points cleanly past County of the Unclaimed toward open sky."],
  baker_peel: ["Midnight Oven Ash-Peel", 9, 86, 2.2, 285, "midnight-bakery", "Broad cedar peel for turning 2:00 a.m. starlight sourdough."],
  origami_edge: ["Crimson Vellum Edge", 9, 80, 1.9, 250, "paper-dragon-post", "Folded sixty times at the Origami Airway sealing press."],
  joystick_scepter: ["Turbo Cabinet Scepter", 10, 76, 2.0, 245, "last-light-arcade", "Hums at 60 Hz whenever you carry an extra life into Cabinet Zero."],
  stage_key_rapier: ["Stage Key Master-Rapier", 10, 82, 1.6, 225, "every-door-at-once", "Twelve theatre master keys brazed along one theatrical blade."],
  second_hinge_blade: ["Second Hinge Edge", 10, 74, 1.5, 220, "incarnate", "Forged from an iron door pin that swings open toward both past and future."],
  errata_scalpel: ["Red-Lead Errata Scalpel", 9, 64, 1.8, 200, "incarnate", "Lifts forged footnotes cleanly off vellum before an editor finishes the sentence."],
  afterlight_glaive: ["Afterlight Wharf-Glaive", 10, 88, 1.6, 265, "incarnate", "Eri's fused aluminum-and-whistle polearm balanced for clean river crossings."],
  tim_chalk_hammer: ["Timothy's Chalk Hammer", 11, 66, 2.0, 290, "incarnate", "Breaks painted quarry circles and collar locks in one stubborn swing."],
  terms_fountain_rapier: ["Terms Clause-Rapier", 10, 82, 1.4, 215, "incarnate", "Silver notary fountain nib sharp enough to pierce nine thousand pages of fine print."],
  nine_name_trident: ["Nine-Name Flood Trident", 11, 86, 1.8, 255, "incarnate", "Pulled from the Sunken Switchboard jetty after the hurricane washed the billboard clean."],
  aurora_portal_rod: ["Aurora Grounding Rod", 10, 78, 1.7, 235, "incarnate", "Insulated rift-conductor bar that drains cold dimensional feedback into dry earth."],
  pale_bridle_whip: ["Pale Stirrup Whip", 9, 92, 1.9, 240, "incarnate", "Unbuckled linen-and-iron lash whose snap scatters phantom riders."],
  saltwind_skillet: ["Saltwind Cast-Iron Skillet", 10, 62, 2.0, 270, "saltwind-kitchen", "Seasoned by four low tides on Saltwind Quay; rings like a harbor buoy on parry."],
  moonlit_scale_blade: ["Balanced Scale-Knife", 9, 72, 1.7, 220, "moonlit-market", "Weighs borrowed shadows to the milligram along nocturnal bazaar counters."],
  rain_umbrella_pike: ["Storm-Cistern Umbrella Pike", 10, 84, 1.6, 240, "archive-of-rain", "Brass ferrule and oiled canvas ribs built to deflect indoor hailstones."],
  brassbird_whistle_saber: ["Brassbird Whistle-Saber", 10, 78, 1.7, 230, "brassbird-express", "Strikes in clean harmonic thirds whenever Platform Seven steam clears."],
  after_hours_badge_blade: ["Overtime Badge Edge", 9, 64, 1.6, 210, "backrooms", "Clipped janitor keycard honed to keep Floor 4.B fluorescent mimics back."],
  copier_paper_cleaver: ["Guillotine Paper-Trimmer", 11, 78, 1.9, 275, "backrooms", "Detached copy-room steel shear still warm from printing endless hallways."],
  pipe_steam_wrench: ["Pipe-Dreams Valve Wrench", 10, 70, 2.0, 265, "backrooms", "Insulated Level 2 wrench that breaks rusted clamps and bone-hulls cleanly."],
  bntg_almond_halberd: ["B.N.T.G. Vault Halberd", 11, 90, 1.6, 260, "backrooms", "Long brass polearm traded from Base Gamma crate stocks to ward Wretches off."],
  meg_riot_baton: ["Base Alpha Stun-Baton", 10, 74, 1.5, 220, "backrooms", "Standard M.E.G. explorer rod emitting clean arc sparks inside Level 6 dark."],
  three_moons_carbine: ["Jalakåra Reality Rod", 12, 92, 1.8, 250, "backrooms", "Three Moons field transmitter calibrated against Level 404 memory erasure."],
  almond_steam_spear: ["Bathysphere Pressure Spear", 11, 88, 1.7, 255, "backrooms", "Weighted deep-trench pike forged for ten miles down beneath Level 7."],
  promised_glass_sabre: ["Promised Sky-Glass Sabre", 12, 84, 1.5, 225, "backrooms", "Pale translucent blade carried off the top landing of the Infinite Spiral Stair."],
  foxglove_oar_pike: ["Foxglove Channel Oar-Pike", 10, 86, 1.6, 245, "foxglove-ferry", "Brass-ferruled ferry pole blooming faint lavender in river fog."],
  hollow_chime_mallet: ["Felt Ridge Tuning Mallet", 11, 68, 2.0, 270, "hollow-chime", "Heavy rawhide bellhammer silencing dissonant bronze chimes in one swing."],
  papermoon_harpoon: ["Waxed Crescent Harpoon", 10, 88, 1.6, 250, "paper-moon-divers", "Waterproof beeswax-strung pike used along the Paper Reef coral trenches."],
  nightgarden_antenna_rod: ["89.3 FM Coax Tuning Rod", 10, 80, 1.7, 230, "night-garden-radio", "Braided mint-and-copper aerial draining runaway storm static softly."],
  saltlantern_spotlight_staff: ["Salt-Stage Limelight Staff", 10, 86, 1.7, 240, "salt-lantern-theater", "Weighted brass cue-rod splitting flooded orchestra fog on center stage."],
  tealine_kettle_spear: ["Mountain Tea Kettle-Spear", 10, 88, 1.6, 235, "mountain-tea-line", "Copper-banded steam pike brewed hot beside Switchback Flag Stop Four."],
  moonrepair_needle_blade: ["Silver Moon-Needle Blade", 11, 76, 1.8, 220, "moon-repair-club", "Waxed darning stiletto cutting loose eclipse seams clean in one stroke."],
  velvette_portrait_rapier: ["Velvette's Portrait Rapier", 11, 84, 1.5, 215, "sasha-velvette", "Gilt fencing foil tipped in rose-gold oil along the Missing Hour annex."],
  twelvebell_ringer_pike: ["Twelve-Bell Foundry Pike", 11, 90, 1.6, 245, "delve", "Heavy winter harbor pike cast from thawed solstice buoy bronze."],
  sugarplum_rake_blade: ["Sugarplum Coal Rake", 11, 82, 1.9, 250, "blackwood2", "Hot firebox iron pulled straight off the Midnight Express tender."],
  polararchive_quill_sabre: ["Polar Archive Quill-Sabre", 12, 86, 1.6, 225, "incarnate", "Silver-nibbed glacier sabre annotating foes into settled margin notes."],
  solsticesov_crown_glaive: ["Midwinter Sovereign Glaive", 12, 94, 1.8, 260, "backrooms", "Nine-starred aurora polearm forged atop Solstice Summit Act XVI."],
  bw_redaction_shears: ["Sasha's Redaction Shears", 10, 74, 1.8, 200, "blackwood", "Clips self-filing library folders and stubborn Drawer IX locks cleanly in half."],
  bw_stairwell_crowbar: ["East Stairwell Bar", 11, 78, 1.9, 240, "blackwood", "Heavy iron bar stamped LANDING MINUS FOUR from Blackwood's endless repair wing."],
  bw_raven_quill_baton: ["Resigned Raven Baton", 11, 86, 2.0, 210, "blackwood", "Homecoming marshal rod tufted with a retired mascot's wing feather."],
  bw_auditor_gavel: ["Precinct Notary Gavel", 11, 76, 1.9, 250, "blackwood", "Cancels predatory bedside witnesses and closing-hour late fees in one blow."],
  bw_winter_masterkey: ["Sold-Winter Masterkey", 12, 82, 1.8, 215, "blackwood", "Cold oak-floorboard key unlocking bottled Januaries and reclaimed tenant years."],
  dbw_meridian_cutter: ["Meridian Thermal Cutter", 12, 86, 1.9, 220, "blackwood2", "Snips six-ply closure carbon feeds inside Sector Omega's Printer Abyss."],
  dbw_six_century_crozier: ["First Bell Dawn Crozier", 13, 94, 2.0, 245, "blackwood2", "Gilt 1642 bell-staff striking morning gold clear across Biscuit's open field."],
  weather_barometer_staff: ["Borrowed-Breeze Staff", 10, 88, 1.7, 235, "little-weather-office", "Brass anemometer rod calming runaway April squalls into gentle drizzle."],
  bluehour_lens_glaive: ["Twilight Lens Glaive", 11, 90, 1.6, 230, "blue-hour-observatory", "Crown-glass observatory halberd focusing stray meteor echoes cleanly."],
  smalldoors_acorn_dirk: ["Acorn-Hilt Peony Dirk", 10, 68, 1.5, 175, "garden-of-small-doors", "Carved orchard stiletto parting ancient garden vines without scratching tiny hinges."],
  postcats_bell_whip: ["Midnight Bell-Cord Whip", 11, 92, 2.2, 225, "lantern-postcats", "Braided collar-bell sash clearing chimney shadows cleanly across slate roofs."],
  cal_tuning_fork: ["Resonant Tide Tuning-Fork", 11, 78, 1.8, 210, "calypso", "Vibrates at C-sharp beneath the reef; quiets Drowned Choir echoes in two strikes."],
  cal_bell_clapper: ["Salt-Pressed Bell Clapper", 12, 86, 1.9, 230, "calypso", "Original Bellmaker bronze tongue that unlocks and seals the Door Beneath Calypso."],
  cal_choir_trident: ["Three-Shores Beacon Trident", 13, 94, 1.8, 240, "calypso", "Trio-pronged lighthouse spear aligning three islands' beams in storm spray."],
  conv_brass_seed_staff: ["Brass-Seed Convergence Staff", 12, 90, 1.9, 220, "convergence", "Sprouts glowing amber roots capable of bridging torn roads between worlds."],
  conv_afterlight_baton: ["Afterlight Resonance Baton", 13, 84, 2.0, 215, "convergence", "Blackwood's returned bell-clapper rod tuned for the shared Afterlight Refrain."],
  conv_hush_breaker: ["Shared-Refrain Ward Blade", 14, 92, 2.1, 225, "convergence", "Hums simultaneously in Blackwood's and Calypso's chords to force the Hush back."],
  kd_courier_satchel: ["Kitsu Courier Satchel-Sash", 10, 82, 2.0, 215, "kitsu-delivers", "Leather dispatch strap weighted with brass lighthouse tokens and red thread."],
  kitsu_starlight_bell: ["Moonwake Harbor Fog-Bell", 12, 86, 2.1, 235, "kitsu-delivers", "Rung by hand above high tide to guide returning paper boats home."],
  sb_buoy_clapper: ["Quiet Buoy Pearl Clapper", 11, 80, 1.8, 220, "sleeping-boats", "Warm bronze buoy tongue recovered off Quiet Buoy Reef."],
  lm_folding_compass: ["Folding Survey Compass", 11, 84, 1.7, 210, "lost-maps", "Draws crisp ink boundaries that coax escaped inland seas back onto vellum."],
  ss_wax_seal_blade: ["Wax-Seal Envelope Blade", 11, 76, 1.7, 205, "stationery-sea", "Ivory-and-cobalt letter opener parting ocean swells clean as blue stationery."],
  sl_lantern_oar: ["Brass Lantern Ferry-Oar", 11, 88, 1.8, 225, "small-lights", "Long cedar river punt pole keeping paper flames upright past dark eddies."],
  sw_master_bellkey: ["Seven-Window Master Key", 11, 82, 1.7, 225, "seven-window-hotel", "Heavy brass hotel passkey ringing open seventh-floor moon shutters cleanly."],
  co_brass_pruner: ["Clockwork Orchard Pruner", 11, 80, 1.8, 220, "clockwork-orchard", "Geared orchard shears snipping frost vines and brass chimes in one grip."],
  rt_scarlet_loupe: ["Red Thread Evidence Blade", 11, 84, 1.6, 210, "red-thread", "Slender detective letter-opener spooled in bright unbroken scarlet silk."],
  mt_tomorrow_baton: ["Museum Tomorrow Baton", 12, 86, 1.7, 220, "museum-tomorrows", "Glass-capped curatorial baton unlatching locked future display cases."],
  sg_sonar_baton: ["Under-River Sonar Rod", 12, 88, 1.7, 230, "sunken-signal", "Conductive harbour conductor's wand humming cleanly at seven silt frequencies."],
  pc_paper_shears: ["Ghostlight Tailor Shears", 12, 84, 1.8, 215, "paper-circus", "Crisp steel shears slicing folded circus canvas and night-school shadows."],
  vl_ash_poker: ["Volcano Library Poker", 12, 90, 1.9, 240, "volcano-library", "Basalt-handled hearth rod tending warm ash folios without singeing ink."],
  sg_eel_conductor_rod: ["Eel Orchestra Baton", 13, 92, 1.8, 215, "sunken-signal", "Amber-insulated symphony rod conducting forty glowing electric ribbon eels."],
  pc_ghostlight_needle: ["Sleeve-Loft Stiletto", 12, 82, 1.7, 200, "paper-circus", "Long silver darning blade sewing pocket-sized circus tents shut mid-leap."],
  vl_whalebone_quill: ["Whale-Song Bone Quill", 13, 88, 1.8, 220, "volcano-library", "Polished rib-bone pen writing deep-current songs across glowing magma ink."],
  ie_matchbook_blade: ["Matchbook Spark-Edge", 12, 84, 1.7, 210, "ink-embers", "Sulfur-tipped printshop blade lighting cold alleys and parting tarred seals."],
  ie_choir_tuning_baton: ["Choir Tuning Baton", 12, 88, 1.8, 220, "ink-embers", "Heavy E-flat escapement rod silencing out-of-key brass pistons in one beat."],
  ot_orbital_ladle: ["Orbital Samovar Ladle", 12, 86, 1.7, 215, "orbiting-teashop", "Gilt brass tea-scoop steadied against high-altitude cirrus gusts."],
  ot_stormcup_sabre: ["Storm-Teacup Stirrer Sabre", 13, 90, 1.8, 205, "orbiting-teashop", "Silver porcelain-guarded sabre keeping thunderheads inside the teacup rim."],
  bb_mailbox_key: ["Wall Mailbox Masterkey", 12, 84, 1.7, 215, "bluebell-clinic", "Indigo-tagged brass key unlatching Apartment 4B doors through clinic fog."],
  ss2_lighthouse_pike: ["Still-Tide Lighthouse Pike", 13, 92, 1.8, 230, "sleeping-sea", "Telescoping sea-glass beacon pole waking frozen ocean rollers softly."],
  rs_starling_staff: ["Starling Courier Staff", 12, 88, 1.7, 220, "riverstone-post", "Ash-wood runner's staff keeping stride even atop shifting stone miles."],
  rs_rescue_iceaxe: ["Glacier Rescue Ice-Axe", 13, 94, 1.9, 235, "riverstone-post", "Blue-steel alpine pick ringing submerged ice-buried beacons below ten feet."],
  ut_fifth_mic_rod: ["Shielded Fifth Mic Rod", 12, 86, 1.8, 210, "undertone-stage", "Balanced brass condenser wand grounding studio feedback static cleanly."],
  ut_moonrise_peel: ["Moonrise Cedar Peel", 13, 90, 1.9, 225, "undertone-stage", "Long baker's paddle drawing moon-buns evenly out of two-door midnight ovens."],
  sa_index_spear: ["Siren Index Spear", 13, 90, 1.8, 220, "calypso-siren-archive", "Sea-glass catalog lance lifting black censor ink clean off witness cards."],
  sa_encore_fork: ["Encore Tuning Fork", 12, 84, 1.7, 205, "calypso-siren-archive", "Rings clear C-natural whenever drowned crowd applause turns hypnotic."],
  ni_intake_blade: ["Night Intake Ledger-Blade", 12, 86, 1.8, 210, "night-intake", "Clips jammed emergency admission folders cleanly on the 2 a.m. shift."],
  ni_seam_bell_rod: ["Seam-Bell Clapper Rod", 13, 92, 1.9, 225, "night-intake", "Muffles trembling sub-level Seam bells into gentle porch-tea hums."],
  at_amber_rapier: ["Amber Rib-Rapier", 12, 84, 1.6, 200, "amber-teacup-club", "Polished umbrella-spoke foil opening sunny afternoon shade through gusts."],
};
// name, what one rank does, max rank
export const PERKS = {
  fur: ["Thick Fur", "+2 max health", 5], fangs: ["Sharp Fangs", "+1 damage", 5], paws: ["Quick Paws", "+6% move speed", 4], lungs: ["Big Lungs", "+20 stamina and faster recovery", 3],
  crit: ["Killer Instinct", "+8% critical hit chance", 4], leech: ["Bloodsucker", "12% chance to heal on a kill", 3], ghost: ["Ghost Step", "Longer dodge invincibility", 2], bolt: ["Foxfire Bolt", "Unlocks a ranged shot (V), then more damage", 3], scav: ["Scavenger", "+25% loot chance", 3],
  almond: ["Almond Calm", "+12 Sanity restored & 22% slower Sanity drain", 3], ward: ["Iron Ward", "+15% Skill blast & Flare potency per rank", 3],
};
export const SKILLS = {
  blackwood: { name: "Please", key: "R", text: "Say the word. Every enemy near you freezes, and frozen enemies take double damage.", cost: 35 },
  incarnate: { name: "Relapse", key: "R", text: "Kills feed your Corruption, which raises your damage. Spend it in a blast. At 100 it starts eating your health.", cost: 0 },
  delve: { name: "Foxfire Nova", key: "R", text: "Burst blue flame around you, scorching and staggering anything close.", cost: 30 },
  backrooms: { name: "Flare", key: "R", text: "Sanity drains while you're down here. Burn a flare to scorch what's close. Almond Water restores your sanity.", cost: 30 },
};
const DIRS = { up: -Math.PI / 2, down: Math.PI / 2, left: Math.PI, right: 0 };
const need = (l) => Math.round(24 * l ** 1.45);
const angDiff = (a, b) => Math.abs(Math.atan2(Math.sin(a - b), Math.cos(a - b)));

export function createRpg(store, realm, api) {
  const r = store && typeof store === "object" && !Array.isArray(store) ? store : {};
  const whole = (value, fallback, max = Number.MAX_SAFE_INTEGER) => Number.isFinite(value) ? Math.max(0, Math.min(max, Math.floor(value))) : fallback;
  r.level = Math.max(1, whole(r.level, 1, 1000000));
  r.points = whole(r.points, 0);
  r.kills = whole(r.kills, 0);
  r.flasks = whole(r.flasks, 3);
  r.perks = r.perks && typeof r.perks === "object" && !Array.isArray(r.perks) ? r.perks : {};
  for (const [key, perk] of Object.entries(PERKS)) r.perks[key] = whole(r.perks[key], 0, perk[2]);
  r.owned = Array.isArray(r.owned) ? [...new Set(r.owned.filter((key) => Object.hasOwn(WEAPONS, key)))] : [];
  if (!r.owned.includes("claws")) r.owned.unshift("claws");
  r.weapon = Object.hasOwn(WEAPONS, r.weapon) && r.owned.includes(r.weapon) ? r.weapon : "claws";
  r.forged = r.forged && typeof r.forged === "object" && !Array.isArray(r.forged) ? r.forged : {};
  for (const key of Object.keys(r.forged)) {
    if (!Object.hasOwn(WEAPONS, key)) delete r.forged[key];
    else r.forged[key] = whole(r.forged[key], 0, 5);
  }
  r.xp = whole(r.xp, 0, need(r.level) - 1);
  const bonus = { dmg: 0, spd: 0, hp: 0 }, rank = (k) => r.perks[k] || 0, maxHp = () => 8 + (r.level - 1) + rank("fur") * 2 + bonus.hp, maxSta = () => 100 + rank("lungs") * 20;
  const S = { hp: maxHp(), sta: maxSta(), corrupt: 0, sanity: 100, atkAt: 0, boltAt: 0, skillAt: 0, dashEnd: 0, dashAt: 0, dashX: 0, dashY: 0, iframes: 0, damageRemainder: 0, slash: null, bolts: [], fx: [], flare: 0, aim: Math.PI / 2 };
  const float = (x, y, t, c = "#fff") => { if (settings.world?.realmDamageNumbers !== false) S.fx.push({ x, y, t, c, life: 1 }); };
  const weapon = () => WEAPONS[r.weapon] || WEAPONS.claws;
  const damage = () => { const base = weapon()[1] + bonus.dmg + (r.forged?.[r.weapon] || 0) + rank("fangs") + Math.floor((r.level - 1) / 3); return realm === "incarnate" ? base + Math.floor(S.corrupt / 25) : realm === "backrooms" && S.sanity < 30 ? Math.max(1, base - 1) : base; };
  const speedMul = () => (1 + rank("paws") * .06 + bonus.spd) * (now() < S.dashEnd ? 3 : 1) * (realm === "backrooms" && S.sanity < 30 ? .88 : 1);
  const now = () => performance.now();
  function strike(e, base, t) {
    if (e.dead) return; const crit = Math.random() < .06 + rank("crit") * .08; let n = base * (crit ? 2 : 1); if (t < (e.stun || 0) && realm === "blackwood") n *= 2; e.hp -= n; e.hurt = t + 130; float(e.x, e.y - 30, `${n}${crit ? "!" : ""}`, crit ? "#ffd27a" : "#fff");
    const a = Math.atan2(e.y - api.py(), e.x - api.px()); e.kx = Math.cos(a) * 260; e.ky = Math.sin(a) * 260; if (["ember", "broadsword", "poker"].includes(r.weapon)) e.burn = t + 2200; if (e.kind === "charge" && e.cState !== "dash") { e.kx *= .4; e.ky *= .4; }
    if (e.hp <= 0) kill(e, t);
  }
  function kill(e, t) {
    e.dead = true; e.back = t + 24000; r.kills++; api.ping("done"); gain(5 + e.tier * 4 + r.level); api.reward(1 + e.tier); if (realm === "incarnate") S.corrupt = Math.min(120, S.corrupt + 14); if (realm === "backrooms") S.sanity = Math.min(100, S.sanity + 3);
    if (Math.random() < rank("leech") * .12) { S.hp = Math.min(maxHp(), S.hp + 1); float(api.px(), api.py() - 44, "+1", "#7dff8a"); }
    const luck = 1 + rank("scav") * .25, pool = Object.keys(WEAPONS).filter((k) => WEAPONS[k][5] === realm && !r.owned.includes(k));
    if (pool.length && Math.random() < .09 * luck) { const k = pool[Math.floor(Math.random() * pool.length)]; r.owned.push(k); float(e.x, e.y - 48, WEAPONS[k][0], "#ff9ad0"); api.toast(`New weapon: ${WEAPONS[k][0]}. Press K to equip it.`); }
    else if (Math.random() < .2 * luck) { r.flasks++; float(e.x, e.y - 48, "+1 Almond Water", "#ffe28a"); }
    api.changed();
  }
  function gain(n) { r.xp += n; let up = false; while (r.xp >= need(r.level)) { r.xp -= need(r.level); r.level++; r.points++; up = true; } if (up) { S.hp = maxHp(); S.sta = maxSta(); float(api.px(), api.py() - 58, `LEVEL ${r.level}`, "#7fe0ff"); api.toast(`Level ${r.level}! Press K to spend a perk point.`); api.ping("done"); } }
  const autoAim = (enemies, range) => { let best = null, bd = range; for (const e of enemies) { if (e.dead) continue; const d = Math.hypot(e.x - api.px(), e.y - api.py()); if (d < bd) { bd = d; best = Math.atan2(e.y - api.py(), e.x - api.px()); } } return best; };
  function attack(enemies, aim) {
    const t = now(), w = weapon(); if (t < S.atkAt || S.sta < 8) return; S.atkAt = t + w[4]; S.sta -= 8; S.aim = aim ?? autoAim(enemies, w[2] + 70) ?? DIRS[api.dir()]; S.slash = { at: t, a: S.aim, reach: w[2], arc: w[3] }; api.ping("blip");
    for (const e of enemies) { if (e.dead) continue; const dx = e.x - api.px(), dy = e.y - api.py(), d = Math.hypot(dx, dy); if (d < w[2] + 16 && angDiff(Math.atan2(dy, dx), S.aim) < w[3] / 2 + .2) strike(e, damage(), t); }
  }
  function shoot(aim, enemies = []) { const t = now(); if (!rank("bolt") || t < S.boltAt || S.sta < 14) return; S.boltAt = t + 420; S.sta -= 14; const a = aim ?? autoAim(enemies, 330) ?? DIRS[api.dir()]; S.bolts.push({ x: api.px(), y: api.py() - 6, vx: Math.cos(a) * 430, vy: Math.sin(a) * 430, life: .9, dmg: 1 + rank("bolt") * 2 }); api.ping("blip"); }
  function dash(ax, ay) { const t = now(); if (t < S.dashAt || S.sta < 22) return; S.dashAt = t + 650; S.sta -= 22; S.dashEnd = t + 150; S.iframes = Math.max(S.iframes, t + 300 + rank("ghost") * 130); const a = ax || ay ? Math.atan2(ay, ax) : DIRS[api.dir()]; S.dashX = Math.cos(a); S.dashY = Math.sin(a); }
  function skill(enemies) {
    const t = now(); if (t < S.skillAt) return; const near = enemies.filter((e) => !e.dead && Math.hypot(e.x - api.px(), e.y - api.py()) < 190);
    if (realm === "blackwood") { if (S.sta < 35) return api.toast("Not enough stamina."); S.sta -= 35; S.skillAt = t + 3500; near.forEach((e) => (e.stun = t + 2800)); float(api.px(), api.py() - 52, "PLEASE", "#ffe28a"); S.flare = t + 300; }
    else if (realm === "incarnate") { if (S.corrupt < 30) return api.toast("Not enough Corruption. Kill something."); const power = Math.ceil(S.corrupt / 10); S.corrupt = 0; S.skillAt = t + 2500; S.flare = t + 420; near.forEach((e) => strike(e, power + rank("fangs"), t)); float(api.px(), api.py() - 52, "RELAPSE", "#ff5a6a"); }
    else { if (S.sta < 30) return api.toast("Not enough stamina."); S.sta -= 30; if (realm === "backrooms") S.sanity = Math.max(0, S.sanity - 4); S.skillAt = t + 3000; S.flare = t + 380; near.forEach((e) => { e.burn = t + 2600; e.stun = t + 900; strike(e, 2 + rank("ward") + Math.floor(r.level / 2), t); }); float(api.px(), api.py() - 52, realm === "delve" ? "NOVA" : "FLARE", realm === "delve" ? "#7fd8ff" : "#ff9a3a"); }
    api.ping("done");
  }
  function drink() { if (r.flasks <= 0) return api.toast("You're out of Almond Water."); if (S.hp >= maxHp() && S.sanity >= 100) return; r.flasks--; S.hp = Math.min(maxHp(), S.hp + 5); S.sanity = Math.min(100, S.sanity + 45 + rank("almond") * 12); if (realm === "incarnate") S.corrupt = Math.max(0, S.corrupt - 25); float(api.px(), api.py() - 44, "+5", "#7dff8a"); api.ping("choice"); api.changed(); }
  function hurt(n) {
    const t = now();
    if (t < S.iframes) return false;
    if (realm === "backrooms" && S.sanity < 30) n += 1;
    const adjustedDamage = Math.max(0, n * (settings.world?.realmDamageTaken || 1) + S.damageRemainder);
    const appliedDamage = Math.floor(adjustedDamage);
    S.damageRemainder = adjustedDamage - appliedDamage;
    if (!appliedDamage) return false;
    S.iframes = t + 750;
    S.hp = Math.floor(S.hp) - appliedDamage;
    float(api.px(), api.py() - 40, `-${appliedDamage}`, "#ff6a7a");
    api.ping("blip");
    if (S.hp <= 0) {
      S.hp = maxHp();
      S.sta = maxSta();
      S.corrupt = 0;
      S.sanity = Math.max(S.sanity, 70);
      S.damageRemainder = 0;
      return true;
    }
    return false;
  }
  const stats = (kind) => { const lv = r.level, t = { hound: 1, smiler: 1, follower: 2, clump: 3, partygoer: 2, mini: 1, vendbite: 2 }[kind] || 1; return { tier: t, max: 4 + t * 4 + lv * 2, hit: t > 2 ? 3 : t > 1 ? 2 : 1, speed: { clump: 118, partygoer: 150, smiler: 140, follower: 136, mini: 165 }[kind] || 148 }; };
  function update(dt, enemies) {
    const t = now(); S.sta = Math.min(maxSta(), S.sta + (22 + rank("lungs") * 7) * (settings.world?.realmStaminaRegen || 1) * dt); if (t > S.iframes + 5000 && S.hp < maxHp()) S.hp = Math.min(maxHp(), S.hp + dt * .25);
    if (realm === "backrooms") { S.sanity = Math.max(0, S.sanity - dt * .55 * Math.max(.25, 1 - rank("almond") * .22)); if (S.sanity <= 0 && hurtTick(t)) return true; }
    if (realm === "incarnate" && S.corrupt >= 100 && hurtTick(t)) return true;
    for (const b of S.bolts) { b.x += b.vx * dt; b.y += b.vy * dt; b.life -= dt; if (b.life <= 0 || api.blocked(b.x, b.y)) { b.life = 0; continue; } for (const e of enemies) if (!e.dead && Math.hypot(e.x - b.x, e.y - b.y) < 22) { strike(e, b.dmg + Math.floor(r.level / 4), t); b.life = 0; break; } } S.bolts = S.bolts.filter((b) => b.life > 0);
    for (const e of enemies) { if (e.dead) continue; if (e.burn > t && (e.burnT || 0) < t) { e.burnT = t + 450; strike(e, 1, t); } }
    for (const f of S.fx) { f.y -= 42 * dt; f.life -= dt * 1.05; } S.fx = S.fx.filter((f) => f.life > 0); return false;
  }
  let tickAt = 0; const hurtTick = (t) => { if (t < tickAt || t < S.iframes) return false; tickAt = t + 2600; return hurt(1); };
  function draw(g, t, still) {
    if (S.slash) { const k = (t - S.slash.at) / 160; if (k >= 1) S.slash = null; else { g.save(); g.translate(api.px(), api.py() - 2); g.strokeStyle = `rgba(255,240,200,${.85 * (1 - k)})`; g.lineWidth = 7 * (1 - k) + 2; g.lineCap = "round"; const from = S.slash.a - S.slash.arc / 2, to = from + S.slash.arc * Math.min(1, k * 2.2); g.beginPath(); g.arc(0, 0, S.slash.reach, from, to); g.stroke(); g.restore(); } }
    for (const b of S.bolts) { g.fillStyle = "rgba(108,200,255,.3)"; g.beginPath(); g.arc(b.x, b.y, 11, 0, 7); g.fill(); g.fillStyle = "#dff4ff"; g.beginPath(); g.arc(b.x, b.y, 5, 0, 7); g.fill(); }
    if (t < S.flare) { const c = realm === "incarnate" ? "255,50,70" : realm === "blackwood" ? "255,226,138" : "255,150,60", k = (S.flare - t) / 420; g.strokeStyle = `rgba(${c},${k})`; g.lineWidth = 5; g.beginPath(); g.arc(api.px(), api.py(), 190 * (1 - k * .75), 0, 7); g.stroke(); }
    g.textAlign = "center"; g.font = "900 15px system-ui"; for (const f of S.fx) { g.globalAlpha = Math.max(0, Math.min(1, f.life * 1.5)); g.lineWidth = 3; g.strokeStyle = "#111"; g.strokeText(f.t, f.x, f.y); g.fillStyle = f.c; g.fillText(f.t, f.x, f.y); } g.globalAlpha = 1;
  }
  const bars = () => { const sk = SKILLS[realm] || SKILLS.delve, third = realm === "incarnate" ? ["Corruption", S.corrupt, 100, S.corrupt >= 100 ? "#ff2a3c" : "#c9304a"] : realm === "backrooms" ? ["Sanity", S.sanity, 100, S.sanity < 30 ? "#ff7a3a" : "#e8d25a"] : null; const row = (l, v, m, c) => `<label><span>${l}</span><i><b style="width:${Math.max(0, Math.min(100, v / m * 100))}%;background:${c}"></b></i><em>${Math.floor(v)}</em></label>`; return `${row("Health", S.hp, maxHp(), "#ff5a7a")}${row("Stamina", S.sta, maxSta(), "#6cd0ff")}${third ? row(...third) : ""}<div class="rm-xp"><span>Lv ${r.level}</span><i><b style="width:${r.xp / need(r.level) * 100}%"></b></i>${r.points ? `<strong>${r.points} perk</strong>` : ""}</div><small>${esc(weapon()[0])} · ${r.flasks} Almond Water · ${esc(sk.name)} ${Date.now() && now() < S.skillAt ? `${Math.ceil((S.skillAt - now()) / 1000)}s` : "ready"}</small>`; };
  const sheet = () => `<div class="rx-top"><div><strong>Level ${r.level}</strong><small>${r.xp}/${need(r.level)} XP · ${r.kills} kills</small></div><div><strong>${maxHp()}</strong><small>Health</small></div><div><strong>${damage()}</strong><small>Damage</small></div><div><strong>${r.points}</strong><small>Perk points</small></div></div><h3 class="h3">${esc((SKILLS[realm] || SKILLS.delve).name)}</h3><p class="muted">${esc((SKILLS[realm] || SKILLS.delve).text)}</p><h3 class="h3">Weapons</h3><div class="wx-grid">${Object.entries(WEAPONS).map(([k, w]) => r.owned.includes(k) ? `<article class="${r.weapon === k ? "known" : ""}"><strong>${esc(w[0])}${r.forged?.[k] ? ` +${r.forged[k]}` : ""}</strong><small>${w[1] + (r.forged?.[k] || 0)} damage · ${(1000 / w[4]).toFixed(1)} hits/s · reach ${w[2]}</small><small class="muted">${esc(w[6])}</small><button class="btn btn-sm" type="button" data-w="${k}" ${r.weapon === k ? "disabled" : ""}>${r.weapon === k ? "Equipped" : "Equip"}</button></article>` : `<article><strong>???</strong><small>${w[5] ? `Drops in ${esc({ blackwood: "Blackwood", blackwood2: "Deep Blackwood", incarnate: "the Corruption Saga", backrooms: "the Backrooms", delve: "the Delves", express: "the Spirit Express", citadel: "the Starlight Citadel", undermarket: "the Jade Undermarket", clockworks: "the Brask Clockworks", emeraldvault: "the Emerald Vault", cinderbell: "Cinderbell Academy", bureau: "the Bureau of Small Delays", dreadco: "DreadCo Tower", "midnight-switchboard": "the Midnight Switchboard", "thimble-moon": "Thimble Moon", "velvet-comet": "Velvet Comet", "mosslight-station": "Mosslight Station", "midnight-bakery": "Midnight Bakery", "paper-dragon-post": "Paper Dragon Post", "last-light-arcade": "Last Light Arcade", "every-door-at-once": "Every Door at Once", "saltwind-kitchen": "Saltwind Kitchen", "moonlit-market": "Moonlit Market", "archive-of-rain": "Archive of Rain", "brassbird-express": "Brassbird Express", "foxglove-ferry": "Foxglove Ferry", "hollow-chime": "Hollow Chime", "paper-moon-divers": "Paper Moon Divers", "night-garden-radio": "Night Garden Radio", "salt-lantern-theater": "Salt Lantern Theater", "mountain-tea-line": "Mountain Tea Line", "moon-repair-club": "Moon Repair Club", "sasha-velvette": "Sasha & Velvette's Annex", "little-weather-office": "Little Weather Office", "blue-hour-observatory": "Blue Hour Observatory", "garden-of-small-doors": "Garden of Small Doors", "lantern-postcats": "Lantern Postcats", calypso: "Calypso: The Tidal Song", convergence: "The Kitsune Convergence", "kitsu-delivers": "Kitsu Delivers", "sleeping-boats": "Harbor of Sleeping Boats", "lost-maps": "Library of Lost Maps", "stationery-sea": "Stationery Sea", "small-lights": "River of Small Lights", "seven-window-hotel": "Seven-Window Hotel", "clockwork-orchard": "The Clockwork Orchard", "red-thread": "Red Thread Detectives", "museum-tomorrows": "The Museum of Tomorrows", "sunken-signal": "The Sunken Signal", "paper-circus": "The Last Paper Circus", "volcano-library": "The Tiny Volcano Library", "ink-embers": "Ink & Embers Press", "orbiting-teashop": "The Orbiting Teashop", "bluebell-clinic": "Bluebell Clinic & Last Stop", "sleeping-sea": "The Sleeping Sea", "riverstone-post": "Riverstone Post & Rescue", "undertone-stage": "Undertone Soundstage", "calypso-siren-archive": "Calypso: The Siren Archive", "night-intake": "The Night Intake", "amber-teacup-club": "Amber Umbrella & Teacup Lane" }[w[5]] || w[5])}` : ""}</small></article>`).join("")}</div><h3 class="h3">Perks</h3><div class="wx-grid">${Object.entries(PERKS).map(([k, p]) => `<article class="${rank(k) ? "known" : ""}"><strong>${esc(p[0])} ${rank(k)}/${p[2]}</strong><small>${esc(p[1])}</small><button class="btn btn-sm${r.points && rank(k) < p[2] ? " btn-accent" : ""}" type="button" data-p="${k}" ${r.points && rank(k) < p[2] ? "" : "disabled"}>Learn</button></article>`).join("")}</div><p class="hint">F or click attack · Q dodge · R ${esc((SKILLS[realm] || SKILLS.delve).name)} · C drink · V bolt · K this page</p>`;
  const bindSheet = (el, again) => { el.querySelectorAll("[data-w]").forEach((b) => (b.onclick = () => { r.weapon = b.dataset.w; api.changed(); again(); })); el.querySelectorAll("[data-p]").forEach((b) => (b.onclick = () => { const k = b.dataset.p; if (!r.points || rank(k) >= PERKS[k][2]) return; r.points--; r.perks[k] = rank(k) + 1; if (k === "fur") S.hp += 2; api.ping("done"); api.changed(); again(); })); };
  return { bonus, strike, float, S, r, attack, shoot, dash, skill, drink, hurt, update, draw, bars, sheet, bindSheet, stats, speedMul, maxHp, gain };
}
