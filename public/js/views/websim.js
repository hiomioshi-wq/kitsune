// __merge_entry_websim.js
import { $, $$, esc, icon, toast, today } from "../util.js";
import { setCrumbs } from "../main.js";
import { earnCurrency, earnGoldKoban } from "../currency.js";

// websim-creators.js
var ARCHETYPES = [
  { tier: "Epic", rarity: 4, icon: "\u{1F579}\uFE0F", tag: "Retro Engine", desc: "Builds playable browser ports, retro pixel engines, and 60 FPS arcade tributes." },
  { tier: "Epic", rarity: 4, icon: "\u{1F5A5}\uFE0F", tag: "Custom OS & AI", desc: "Crafts atmospheric simulated operating systems, terminals, and AI-powered workspaces." },
  { tier: "Rare", rarity: 3, icon: "\u{1F465}", tag: "Multiplayer Hub", desc: "Ships real-time WebRTC & PeerJS lobbies, co-op mini-games, and live chatrooms." },
  { tier: "Rare", rarity: 3, icon: "\u{1F30C}", tag: "3D & Shaders", desc: "Creates WebGL raymarchers, Three.js worlds, and procedural shader playgrounds." },
  { tier: "Rare", rarity: 3, icon: "\u{1F3B5}", tag: "Music & Visuals", desc: "Produces audio-reactive visualizers, synth pads, and Contest music-video entries." },
  { tier: "Common", rarity: 2, icon: "\u{1F3C6}", tag: "Jam Contender", desc: "Active 72-hour Game Jam & Websim Awards builder shipping inventive web experiments." }
];
var HANDLES = [
  ["@pixel_fox", "Foxfire CRT OS"],
  ["@vibe_architect", "Prompt-to-App Studio"],
  ["@neon_runner", "Synthwave Runner 99"],
  ["@kitsu_dev", "Kitsune Desktop '98"],
  ["@byte_wizard", "Terminal Roguelike"],
  ["@aurora_ui", "Glassmorphic Synth"],
  ["@retro_sonic", "Green Hill JS Port"],
  ["@glitch_artist", "VHS Shader Lab"],
  ["@starlight_3d", "Orbital Planet Sim"],
  ["@lo_fi_cat", "Rainy Cafe Radio"],
  ["@cube_master", "Voxel Island Builder"],
  ["@ai_alchemist", "Multi-Model Arena"],
  ["@turbo_pong", "Hyper Peer Pong"],
  ["@manga_forge", "Panel Studio AI"],
  ["@sand_guru", "Falling Sand 2.0"],
  ["@clockwork_dev", "Steampunk Timer OS"],
  ["@prism_ray", "Raytraced Mirror Room"],
  ["@chime_maker", "Koto Step Sequencer"],
  ["@quest_weaver", "Text RPG Engine"],
  ["@data_oracle", "Live Tier-List Maker"],
  ["@cyber_shiba", "ShibaOS Desktop"],
  ["@moon_coder", "Moonwake Harbor Sim"],
  ["@delta_fan", "Deltarune Battle Sim"],
  ["@linux_wiz", "WebBash Terminal"],
  ["@aura_roller", "Cosmic Aura RNG"],
  ["@berry_jam", "72h Jam Speedrunner"],
  ["@comet_js", "Space Shooter 60FPS"],
  ["@sakura_os", "Hanami Window Manager"],
  ["@ink_scribe", "Calligraphy Canvas"],
  ["@voxel_knight", "Block Dungeon 3D"],
  ["@echo_chamber", "Peer Chat Lounge"],
  ["@spark_forge", "Idea Remixer Pro"],
  ["@crt_dreamer", "90s Webring Portal"],
  ["@tarot_ai", "Simulated Fortune Deck"],
  ["@poly_craft", "Low-Poly Racer"],
  ["@bass_drop", "500K MV Visualizer"],
  ["@zen_garden", "Koi Pond Physics"],
  ["@maze_runner", "Infinite Labyrinth"],
  ["@glyph_hunter", "Kanji Flashcard Game"],
  ["@sky_isles", "Cloudship Explorer"],
  ["@deep_diver", "Abyssal Sonar Sim"],
  ["@arcade_king", "High-Score Cabinet"],
  ["@story_branch", "CYOA Novel Engine"],
  ["@paint_box", "Pixel Art Studio"],
  ["@chip_tuner", "8-Bit Chiptune DAW"],
  ["@bot_arena", "LLM Debate Stage"],
  ["@card_shuffler", "TCG Deck Builder"],
  ["@weather_sim", "Procedural Storm Lab"],
  ["@train_spotter", "Midnight Express Sim"],
  ["@tea_master", "Matcha Shop Tycoon"],
  ["@ghost_tab", "Haunted Browser 95"],
  ["@math_jammer", "Fractal Explorer"],
  ["@holo_deck", "VR Tab Prototype"],
  ["@map_maker", "Fantasy Atlas Gen"],
  ["@dice_lord", "3D Physics Dice"],
  ["@code_poet", "CSS Art Gallery"],
  ["@vinyl_spin", "WebAudio Turntable"],
  ["@neon_koi", "Cyber Pond Sim"],
  ["@frost_byte", "Winterfest Snowglobe"],
  ["@lantern_keeper", "Shrine Bell Rhythm"],
  ["@mech_pilot", "Wireframe Mech Sim"],
  ["@alchemy_lab", "Element Merger 500"],
  ["@cloud_surfer", "Skyward Glider"],
  ["@pixel_witch", "Potion Shop Idle"],
  ["@drift_king", "Top-Down Drift JS"],
  ["@star_chart", "Constellation Mapper"],
  ["@type_racer", "WPM Cyber Duel"],
  ["@chess_bot", "3D Glass Chess"],
  ["@drum_kit", "WebMIDI Beatpad"],
  ["@mirror_os", "glassOS Workspace"],
  ["@news_bot", "Alternate 1999 News"],
  ["@pet_sitter", "Virtual Fox Care"],
  ["@logic_gate", "Circuit Sandbox"],
  ["@orbit_sim", "N-Body Gravity"],
  ["@wave_rider", "Audio FFT Surf"],
  ["@book_worm", "Infinite Library"],
  ["@puzzle_box", "Sliding Tile 3D"],
  ["@coin_flip", "Probability Lab"],
  ["@laser_grid", "Tron Lightcycle"],
  ["@bloom_fx", "Post-FX Playground"],
  ["@font_foundry", "Variable Type Toy"],
  ["@color_wheel", "Palette Extractor"],
  ["@ascii_cam", "ASCII Matrix Toy"],
  ["@sound_scape", "Ambient Forest"],
  ["@quiz_host", "Live Trivia Room"],
  ["@trivia_bot", "WebSim Lore Quiz"],
  ["@speed_dial", "Retro Dial-Up Sim"],
  ["@file_explorer", "95 Explorer Sim"],
  ["@clippy_ai", "Helpful Paperclip"],
  ["@paint_98", "MS Paint Tribute"],
  ["@minesweep", "Hex Minesweeper"],
  ["@solitaire_pro", "Neon Solitaire"],
  ["@pinball_99", "Space Cadet JS"],
  ["@tetris_fx", "Particle Block Drop"],
  ["@snake_3d", "Voxel Snake Arena"],
  ["@breakout_hd", "Shader Brick Breaker"],
  ["@pac_maze", "Neon Ghost Maze"],
  ["@asteroids_x", "Vector Space Rock"],
  ["@invaders_99", "CRT Alien Wave"],
  ["@frogger_js", "Cyber Highway Hop"],
  ["@galaga_pro", "Starfighter Swarm"],
  ["@rogue_ascii", "ANSI Dungeon Crawl"],
  ["@mud_host", "Multiplayer Text MUD"],
  ["@wiki_sim", "Infinite Encyclopedia"],
  ["@shop_sim", "90s Mall Directory"],
  ["@radio_95", "FM Tuner Simulator"],
  ["@tv_static", "99-Channel Cable Sim"],
  ["@cam_corder", "2004 Camcorder FX"],
  ["@polaroid_ai", "Instant Photo Booth"],
  ["@sticker_book", "Drag-Drop Zine"],
  ["@zine_press", "Indie Zine Maker"],
  ["@comic_gen", "4-Panel Manga Maker"],
  ["@sprite_ed", "16x16 Sprite Forge"],
  ["@tile_map", "RPG Map Painter"],
  ["@shader_toy", "GLSL Live Editor"],
  ["@ray_march", "SDF Sphere World"],
  ["@fluid_sim", "Navier-Stokes Ink"],
  ["@cloth_sim", "Verlet Curtain Physics"],
  ["@boids_flock", "Firefly Swarm Sim"],
  ["@life_conway", "Hex Game of Life"],
  ["@mandelbrot", "Deep Zoom Fractal"],
  ["@lorenz_attr", "Chaos Attractor 3D"],
  ["@solar_sys", "Orrery Planetarium"],
  ["@moon_phase", "Lunar Calendar Toy"],
  ["@tide_chart", "Coastal Wave Sim"],
  ["@wind_tunnel", "Aero Foil Tester"],
  ["@bridge_sim", "Truss Physics Game"],
  ["@tower_def", "Neon Tower Defense"],
  ["@auto_battler", "Emoji Auto-Chess"],
  ["@idle_fox", "Koban Clicker"],
  ["@fish_pond", "Cozy Fishing Sim"],
  ["@farm_sim", "Pocket Harvest"],
  ["@bakery_os", "Croissant Timer"],
  ["@coffee_bar", "Latte Art Sim"],
  ["@ramen_shop", "Midnight Ramen Stand"],
  ["@sushi_belt", "Kaiten Sushi Game"],
  ["@boba_maker", "Bubble Tea Mixer"],
  ["@music_box", "Wind-Up Chime"],
  ["@kalimba_js", "Thumb Piano Toy"],
  ["@theremin", "Mouse Theremin"],
  ["@vocoder", "Robot Voice Synth"],
  ["@drum_808", "TR-808 Web Clone"],
  ["@acid_303", "TB-303 Bassline"],
  ["@piano_roll", "MIDI Melody Pad"],
  ["@chord_gen", "Jazz Chord Wheel"],
  ["@metronome", "Visual Polyrhythm"],
  ["@tuner_pro", "Guitar Pitch Meter"],
  ["@kanban_os", "Retro Task Board"],
  ["@pomodoro", "Zen Focus Clock"],
  ["@sticky_pad", "Corkboard Notes"],
  ["@mind_map", "Node Graph Brain"],
  ["@calc_95", "Scientific Calc Sim"],
  ["@hex_edit", "Binary Inspector"],
  ["@regex_lab", "Live Pattern Tester"],
  ["@json_tree", "API Explorer Toy"],
  ["@diff_view", "Code Compare Pad"],
  ["@git_graph", "Branch Visualizer"],
  ["@sql_play", "In-Browser SQLite"],
  ["@py_repl", "Pyodide Mini Lab"],
  ["@wasm_boy", "Retro Handheld Emu"],
  ["@chip8_emu", "CHIP-8 Interpreter"],
  ["@forth_os", "Stack Lang REPL"],
  ["@logo_turtle", "Turtle Graphics"],
  ["@spiro_graph", "Geometric Gear Toy"],
  ["@kaleido", "Mirror Mandala"],
  ["@origami_3d", "Paper Fold Sim"],
  ["@pottery_js", "Clay Wheel 3D"],
  ["@neon_sign", "Tube Glow Designer"],
  ["@flag_maker", "Heraldry Studio"],
  ["@planet_gen", "Procedural Globe"],
  ["@dungeon_gen", "BSP Room Carver"],
  ["@name_gen", "Fantasy Lexicon"],
  ["@lore_bible", "Worldbuilder Wiki"],
  ["@tarot_3d", "Foil Card Flip"],
  ["@horoscope", "Star Sign Oracle"],
  ["@mood_ring", "Thermal Color Pad"],
  ["@lava_lamp", "Metaball Wax Lamp"],
  ["@fire_place", "Cozy Hearth Sim"],
  ["@rain_win", "Raindrop Glass"],
  ["@snow_globe", "Shaking Winter Orb"],
  ["@aquarium", "Tropical Reef Tank"],
  ["@terrarium", "Moss Jar Ecosystem"],
  ["@bonsai_sim", "Tiny Tree Pruner"],
  ["@fireworks", "Night Sky Pyrotechnics"],
  ["@aurora_sky", "Solar Wind Ribbons"],
  ["@eclipse_sim", "Corona Alignment"],
  ["@star_wars_txt", "ASCII Crawl Gen"],
  ["@matrix_rain", "Katakana Code Fall"],
  ["@dos_prompt", "MS-DOS 6.22 Shell"],
  ["@amiga_wb", "Workbench 1.3 Sim"],
  ["@mac_classic", "System 7 Desktop"],
  ["@next_step", "NeXTSTEP Cube UI"],
  ["@beos_desk", "BeOS Tracker Sim"],
  ["@palm_pilot", "Graffiti PDA 99"],
  ["@gameboy_cam", "2-Bit Dither Cam"],
  ["@walkman_ui", "Cassette Deck Sim"],
  ["@ipod_wheel", "Click-Wheel Player"],
  ["@winamp_skin", "MP3 Vis Llama"],
  ["@aim_buddy", "2002 Chat Buddy"],
  ["@myspace_99", "Top 8 Profile Sim"],
  ["@geocities", "Under Construction"],
  ["@flash_portal", "2005 Flash Arcade"],
  ["@newgrounds_t", "Stick Figure Brawl"],
  ["@kong_badge", "Achievement Hunter"],
  ["@itch_jam", "72h Prototype"],
  ["@ludum_dare", "48h Compo Entry"],
  ["@js13k_dev", "13KB Size-Coder"],
  ["@demoscene", "64KB Intro Demo"],
  ["@bbs_ansi", "Dial-Up ANSI Art"],
  ["@teletext", "Ceefax Page 100"]
];
var EXTRA_CREATORS = HANDLES.map(([creator, title], idx) => {
  const arch = ARCHETYPES[idx % ARCHETYPES.length];
  return {
    id: `c200-${idx + 1}`,
    rarity: arch.rarity,
    tier: arch.tier,
    creator,
    title,
    icon: arch.icon,
    desc: `${arch.tag} creator known for ${title}. ${arch.desc}`
  };
});

// websim-avatars.js
var WEBSIM_AVATARS = {
  "kat": "https://avatars.websim.com/b4fd2356-c300-46af-b395-b0f8fbc7b3bd/mDT5glWm30YvlUCHH.webp",
  "synth": "https://lh3.googleusercontent.com/a/ACg8ocJ-kpSGF3zSLq1xvFSYMhqrhwP6JH16YNlNkSQ2YYqoPaPzQD2E=s96-c",
  "rob": "https://avatars.websim.com/40ba3ab3-4bac-42b2-84f0-bc30d5553a69/s2zbcV65wKUXC4fCE.webp",
  "maxbittker": "https://avatars.websim.ai/a79dcb0f-e394-43fb-ab39-fc05ef036e54/uYEbK4UPm5mjKHnhH.webp",
  "websim": "https://avatars.websim.ai/f31facc8-6bc4-476a-8b69-85a6722f4398/ogyEGBKjQzAf37fPw.webp",
  "slay": "https://avatars.websim.ai/d9412488-c1e1-4fb8-b293-8dcd5bbd591c/3to6OfRlmGnqUrfj2.webp",
  "fox": "/default_avatar.png",
  "milo": "https://lh3.googleusercontent.com/a/ACg8ocLzzxxGwzOam4AxDSsXfOGBcsNbMrDH1O4PdI9bHKGaZBNAFw=s96-c",
  "nova": "https://avatars.websim.ai/1bd17596-8bca-4350-9c89-c6fd3714774c/MzFq1EiCrWngxIujz.webp",
  "roberthaisfield": "https://avatars.websim.com/6584ce68-3bc3-43d9-ae8c-06a3bb99c66a/tXyfYG6GYKgwgv5Nj.webp",
  "sean": "https://avatars.websim.com/6d8404da-e40b-466c-a4b6-9077ef3d35d1/0katPrJ6RQL3B5i01.webp",
  "trey6383": "https://avatars.websim.com/ef730d8b-2cfb-4066-810f-63ac38264049/IJgmCYiez3I8XlEXS.webp",
  "bean": "https://avatars.websim.ai/d54fdfe6-8ede-4d8f-857c-6ab221a8f33d/MkUgDTDyK6rTpmOBm.webp",
  "pixel": "https://avatars.websim.ai/bf634026-988e-426a-af46-6db198a1599c/YIIab7g6R8K5NMEqo.webp",
  "vocoder": "https://lh3.googleusercontent.com/a/ACg8ocJ0DROjdvuUQM8oWWUAzC2lckM3xbgC-G14a-j74a4U8FcVEQ=s96-c",
  "fireworks": "https://lh3.googleusercontent.com/a/ACg8ocKWSKKxMrjITwPEKBXQtAPW6GUhwoj_c_udoC6UsZgoQ_ozGA=s96-c",
  "heyitsmeitsverity": "https://avatars.websim.com/af72807b-ab78-410c-a9bb-56b0687fd7e9/i7xAYtFhKiDsmlFIm.webp",
  "api": "https://avatars.websim.ai/e5f7159c-b2c5-4dbe-9bd2-e8ef049458c0/1NfGDKVmyhO4rgKg7.webp",
  "realdan": "https://avatars.websim.com/d13580b2-d7b7-44eb-9d0b-483d9c59a377/zkLvGKvlGGVOjeLWF.webp",
  "kotsoft": "https://lh3.googleusercontent.com/a/ACg8ocIj-BKkGRGrjndT3HDHwpvy0sYW1WsqB9DFgwUBIy5Q_UiHBKM3=s96-c",
  "bookwormkevin": "https://avatars.websim.ai/a4e91f9d-711b-4bed-af4f-13a45bc9f85e/um9vbKFiGe6YF7aMc.webp",
  "segual": "https://avatars.websim.com/b5aae66f-85d5-4386-a213-0056bff44329/76CiIg1JAve2ckqEh.webp",
  "coponstackos": "https://avatars.websim.ai/c505ef9a-767e-492c-bdfd-e356d7a32189/WWc4gEYsjMOgUqDYp.webp",
  "raine": "https://avatars.websim.com/06761d57-0ff6-4ab1-b977-9c3e46784abb/6kUVBW3YMj3drCMZP.webp",
  "triplex": "https://avatars.websim.com/9434dbfb-4fcf-43b0-a429-a3660315f674/bRXIULkGUNezlytiY.webp",
  "johnskele": "https://avatars.websim.com/651ef386-2bc6-4136-82a3-702e2e634777/UaGwHLrmhfttRak2Z.gif",
  "dll": "https://avatars.websim.com/53814220-b1c0-413d-9f01-c5fb0c8b1f7a/L6jZKb7WWXiUccc7x.webp",
  "stackingbooks": "https://avatars.websim.ai/93395d3f-5406-4fe7-8cc2-5177d7c0a435/EcV78qNNaduxYep4r.webp",
  "scraps": "https://avatars.websim.com/e990dee5-8895-4755-ba24-556fe30e4f62/0fFrsdwqhlMZqJlr0.webp",
  "bye": "https://avatars.websim.com/b7da609a-93ec-4035-ad12-613b6a618119/OxA4J50RFRJlL44mO.webp",
  "awe": "https://avatars.websim.com/fcf4a089-9749-494b-b982-07843be5aef9/saPQLPWZz0yE44Kmd.webp",
  "faultyarrow": "https://avatars.websim.com/0baa0161-41b9-408a-9fa8-09766f2d5858/qwxJgveGYS9jdk1JO.webp",
  "pan_in_panama": "https://avatars.websim.com/31a29305-95a2-4ca3-81af-82624c9a5fbe/COIxrpdKEUPySrQW0.webp",
  "breene_the_pirate": "https://avatars.websim.com/b926e068-c925-449e-a866-8369ed790dd5/Fo7BXO9TCLX3vZKKO.png",
  "kickingkeys": "https://avatars.websim.com/ee4256c8-a7da-4eb8-8837-efecc7cdc90b/I8YkqP7NQ4vLrd2PU.webp",
  "prayingmantis": "https://avatars.websim.ai/09f63606-2774-4de3-bd4c-cb5b171039dc/CnbFwT4hcQf2DqDKE.webp",
  "epic_noobie56": "https://avatars.websim.com/8b102b50-4c89-4dcd-84e7-29a36dd1e2dd/owG0HnPkIxKWGjxHe.webp",
  "rendor": "https://avatars.websim.com/ddaf1999-2a3e-4e86-aa18-00690de7d060/y7rXSG2c8K7Cgj3NP.png",
  "stearly": "https://avatars.websim.com/0a34f1cb-b059-4f16-8c03-854b4f10e0cf/oEFPyPNQlf4apnU0f.webp",
  "stolas": "https://avatars.websim.com/f9391cbb-a8dc-4957-90cd-c95072ebf5bf/R6d94ZJ1M9BuIce9z.webp",
  "datboodiebreadham": "https://avatars.websim.com/78907073-2aaf-400a-b0a3-ba8ae6d9be0a/DLBoI5pQATCUEeJlB.webp",
  "2710ec": "https://avatars.websim.com/51153138-e163-4fad-bff0-3710b491cb07/lPkMasK6ShyliDoFw.webp",
  "enchantedecho2": "https://avatars.websim.ai/39e7e96c-3c8a-4cd0-8fee-6273fb8f743a/HMhzmGGroaHoJ1ZQA.webp",
  "electr1cbacon": "https://avatars.websim.com/05ff175b-e8a1-4c77-8a29-61439fb20265/VvQEUn7Nr6YB3UdIl.webp",
  "louis": "https://avatars.websim.ai/47085852-a3b9-4326-88a0-d06f5f891aba/ZpBlww9llTeskJj94.webp",
  "kirbipoyo": "https://lh3.googleusercontent.com/a/ACg8ocIuPYvNJq7vze2SFKH23rzmcVCh0i4f53LNP3RYUnZiFF0YVk0=s96-c",
  "kainzyt": "https://avatars.websim.com/3c497bc4-1bc0-4fd0-b0b5-154a33bb67fb/M7pojjpL07saxAJFx.webp",
  "mr_chair": "https://avatars.websim.com/3a982b02-b1b2-497f-ad4a-05d553387894/neLF2LrQ2rtTViBFv.webp",
  "sonc_websim": "https://avatars.websim.com/4936f6fe-aea7-45d3-9601-4282de5cd556/DduMfuPaJw2mGYvR9.webp",
  "speedymule6858": "https://avatars.websim.com/8d4ca2de-9a2e-4a24-bf58-47a749e10531/x64X1A2mqS91AeTCP.webp",
  "jonasgokdhx": "https://lh3.googleusercontent.com/a/ACg8ocIHZm2r3UGjvrQNTjf9iiVQFsw0yRj4kPMARrI2nOe0Lyk7kFyl=s96-c",
  "greenland": "https://avatars.websim.com/b7d05119-3bb1-407b-a707-1dde839b41ac/jojyWxDNRYpJS12wl.webp",
  "yereyy": "https://avatars.websim.ai/3a35dc5f-46ed-4ec0-a4f1-9636255ed26a/0syqSbkOZcF5eB4Pr.webp",
  "ronaldo": "https://avatars.websim.ai/fd13ff3e-6b0f-46ab-9cd6-87ca277cb061/0tdjaIfdPmjcNg1iP.webp",
  "equalgate905929": "https://lh3.googleusercontent.com/a/ACg8ocL66-IeSKIimSIYUz3775485y9LrwdViAwaNrztHbT5KhfZ8w=s96-c",
  "vmshare": "https://avatars.websim.com/abd8cd1e-1623-4aae-937b-94bab10c906c/pQLaieiCO8DGsNQWC.webp",
  "dex": "https://avatars.websim.ai/a2df19b4-66dd-462b-bb21-4dcdf344b557/TGB72gcUWqib9yqXt.webp",
  "funniestguyever": "https://avatars.websim.com/bff9b2aa-60b7-4841-a37f-30e68ed1e35b/raszs4eIKF4yDXqe8.webp",
  "abandonedmuse": "https://avatars.websim.ai/424cdf5b-6204-4a94-94ca-96fd6dc8109a/RuZXEWgBNfAGG6w5v.webp",
  "idkthisisausername": "https://avatars.websim.com/c542af8a-2c27-45ab-9fc7-12251003b004/hszhaNLvD23DusU7m.webp",
  "lowtaperfadeninja": "https://avatars.websim.com/01fcc60d-b8f9-49a0-902f-1629239851a4/IiCaErPX0XZFFXI6o.webp",
  "autum": "https://avatars.websim.com/996758f6-ff82-487e-b74e-2a23f520a742/zqykQZzfJUhyZvO14.png",
  "windowsthing88": "https://lh3.googleusercontent.com/a/ACg8ocIn4NAgOLA2Y5B912_RXGznUf5Z0l-yyW-OmwBrkeQj7HfXdlc=s96-c",
  "hardcore": "https://avatars.websim.com/eaa3617b-64de-4a97-ad53-973b0767f342/juxNYxBTziPl4lxpB.webp",
  "eathenerror": "https://cdn.discordapp.com/embed/avatars/0.png",
  "noamplay1233": "https://lh3.googleusercontent.com/a/ACg8ocIa8cnBBZ6thZGqnViDAfbl0sw6dGrzFsvRFAdE-TOQp46j0b7h=s96-c",
  "tv10thecool": "https://lh3.googleusercontent.com/a/ACg8ocJPc0uwNY9RYYfqYESikjg3hISv8WxZx6EarC2TH9WI0zG2DX9k=s96-c",
  "friskthehumanreal": "https://lh3.googleusercontent.com/a/ACg8ocJhK9juqmAfZN5qcqbpv6L2FyvPwM30sDD6UueqXHsd_6j7fE4W=s96-c",
  "or9": "https://avatars.websim.ai/bb7ee118-cffe-4671-b39f-fc5bdc08da0e/TTitVPunAZtTWEQKN.webp",
  "the_sloth": "https://avatars.websim.com/ee57d141-9eb0-49c1-9422-68f8cd611dd2/0cPqLaaOL80ucebKe.webp",
  "anegg": "https://avatars.websim.com/c8d8e58a-2cc5-4d38-b9f6-54026be160d0/cothwx5ZioZlqFVvV.webp",
  "geometrydash____777": "https://avatars.websim.ai/dc85f37e-7c31-4f61-98fb-54e7838e945d/KYd0uqJF8JYtR0amI.webp",
  "itzvenusofficial": "https://avatars.websim.com/f8a9fdc4-b8f1-419a-ae77-964e92cba99c/cHE7Yiqp1rBlqzSi2.webp",
  "websimfan2026": "https://avatars.websim.com/27fa11fb-570d-4a22-bffa-6edb69fa9aba/x2bmscmwkIK6hkKEK.webp",
  "miiso": "https://avatars.websim.com/db6c17a0-b626-42f0-80e6-3487b3036eb8/kWJmjni4LBilY7MBD.webp",
  "sirdingus": "https://avatars.websim.com/c4a69ad4-cc3d-40a2-b4d1-823fbf82eec1/X1brCT6S8kEpWR0Np.webp",
  "xoliwierx": "https://avatars.websim.com/713f0819-df3d-4161-9350-359be950b574/pjWcHEoIpxgco9Dnn.webp",
  "ai_guy": "https://avatars.websim.ai/e11b5fc7-057a-4200-b6a4-78aeceebe92a/EgbscrnHPz1SX8EAj.webp",
  "quhope": "https://avatars.websim.com/2e865a6b-ed93-4f21-83f8-e3c9d3888aa4/TaSHSE6W0APOKe4mH.webp",
  "derpyguy": "https://avatars.websim.com/16cc4634-681b-4ebe-9d27-0e8d61db2ed7/XENb3nxpifEHnITvB.webp",
  "xdgamer5065": "https://avatars.websim.ai/9608333e-30e8-4298-8804-2cada41f288f/K5xwjtuRjwLQyWNlu.webp",
  "pleiterdude": "https://cdn.discordapp.com/avatars/727938054425280573/9464fac25edea56bae909cf5ff381645.png",
  "anathewheatcube": "https://avatars.websim.com/ada746a0-cce2-413d-be55-41a6212a7b39/emPyx5hl5eYHVjgex.png",
  "numberblockboy97104": "https://avatars.websim.com/e95af174-3ded-4efc-8e7c-3970617166f4/AuVhL5hCyE94rGYWj.webp",
  "larpsolete_gaming": "https://avatars.websim.com/5a3ed1ba-47e6-49df-ae3e-8c61fe48e6c6/GO1YuPLsKW8CkYAMo.webp",
  "kittythekitty": "https://avatars.websim.com/aee3c024-8618-464a-9456-16da22e5c119/wLyC8trrXHVzFedaK.webp",
  "thereal534": "https://avatars.websim.com/188c98da-6f90-444f-9089-b80b169cb2f4/O0X50lafzQL1HZL93.png",
  "oldenbutt": "https://avatars.websim.com/2823e111-8f71-488b-b961-f96bf6ccb6e2/4BMfskGC81aCBy5Ds.webp",
  "beautiscr": "https://avatars.websim.com/5bc809f9-730d-45a4-a5e9-406126e767f8/HGKiinbvqUJ6ADwqj.webp",
  "sqrt2": "https://avatars.websim.com/7b4279f4-0bb2-49ee-b850-b2ff0896de55/Si8SUdQPRXjw6hRoN.jpg",
  "cosiwi": "https://avatars.websim.com/73db899f-df25-408f-830f-8b12e6554a23/9EwKQicjrILX8lmD3.webp",
  "winterwaterfall": "https://avatars.websim.com/c8cb37b1-7455-45fb-a2da-ab577d8a6ec3/QIcmTJWEouJ8fdQqS.webp",
  "towayas": "https://avatars.websim.com/1c596cc8-8381-4792-a637-65bd2416ab1a/QaSCQ3fRBRRdwStqB.webp",
  "theultimateidiotle": "https://avatars.websim.ai/9ed2c7f1-f9ca-4e07-b7da-134b91af92b5/pLSf4TS9A65vKffpM.webp",
  "sufficientebb": "https://avatars.websim.com/9665d9c5-1f99-4ecc-9583-1e181347aa9f/f265APqhQFpp8oeHG.webp",
  "warrensp2": "https://avatars.websim.com/9b466971-c297-430b-8667-9980cd58f10d/WAO6TNeBtzb7sn3Pk.png",
  "project": "https://avatars.websim.ai/1b03bb27-e67d-4eb5-bbc8-97eafa81f192/kjUW7PjZ0zpGxvge3.webp",
  "johnnumberblock37": "https://avatars.websim.com/f1dc6fc4-e78d-4b7f-b067-cb160b6488ce/0WnrmsZUszPF2Denq.webp",
  "cutiemewmewpink": "https://avatars.websim.com/db314f6d-10bf-474a-acdd-68798bf011b0/USk0eT7iSrQpE7bbZ.webp",
  "websimsantilogos": "https://lh3.googleusercontent.com/a/ACg8ocL5i86vlb3YVbQ7M4N1QSp_BMr9TW1xISx7UES2f6MsCq1Ajg=s96-c",
  "explainedbyduckssim": "https://avatars.websim.com/3e5abdd4-bd23-4ef1-b8a4-fc730fedb81d/ecuVU6d7mJzJscvxn.webp",
  "cooldudeindude1": "https://avatars.websim.com/40c378ed-6b38-4fdf-8b25-c7e0f66ac46f/zT3YlxdpDBOvk9Ulb.webp",
  "droider": "https://avatars.websim.com/b031f726-1ffd-4586-8758-6327442121f7/pIWbKOgorD9qQnBex.webp",
  "ahmadsun": "https://avatars.websim.com/990c0d69-d220-4bf5-9865-41fac3ce94c6/kgMSA5phO8ZZXqwTM.webp",
  "cinder": "https://avatars.websim.com/3e5c28a6-862a-4dbb-95bf-a6061749423f/E8bc8kTR6oMwB3cFl.webp",
  "dreamsussy_41": "https://avatars.websim.com/018338d7-cb4f-456b-9bf9-98991ee7863b/60LJFU8WvzalZ3pON.webp",
  "delet777websim": "https://avatars.websim.com/07e1fd39-f21a-4d4f-aa24-bbf6192c207c/5gYUbE2b2EzSPbtKF.webp",
  "oogle": "https://lh3.googleusercontent.com/a/ACg8ocJeEz4hhLljJ6CEXrL8J5XGgKISitg8xQGPBcVFrcP2MD7KDHdAXA=s96-c",
  "parisonwebsim": "https://avatars.websim.com/2bdb7087-d7e3-4979-ba32-fd1a53d7aa3f/KGez9PnF2c3IuBWfe.webp",
  "win7": "https://lh3.googleusercontent.com/a/ACg8ocIfKSqW4ZVm_2U5RTSpy3BjAuWVLkJAJn3rAhyC7XgxRKOKaJ6z=s96-c",
  "gripz": "https://avatars.websim.com/6e15b1f1-9dff-4599-86c5-8a0037c5309f/pt96RO4gFHQGUyIrD.webp",
  "trapperball": "https://avatars.websim.com/7f7860df-1a10-4f41-8d35-594698a1fd13/on2F3bk9vRxlwUirO.webp",
  "popcatchanny": "https://avatars.websim.com/fe3f687f-50f7-495d-b508-3c0dbfaebd90/viEwGLjvgnWQDZuhK.webp",
  "random_creato": "https://avatars.websim.ai/351dc484-cf56-4761-9a63-775c54176f97/0Nn2QO05OfYDVQrvt.webp",
  "ketchupdev": "https://avatars.websim.com/653cc726-c868-4a66-a36f-802e5cfb4cde/hNuAd6kOgsVLSJ8iH.webp",
  "tec64": "https://avatars.websim.com/b54f0c76-cfe8-4afe-b758-3bbdd6911e86/CKzS1hq4J42HRqA1B.webp",
  "bacon_hair": "https://avatars.websim.com/71562ce3-ef82-45b6-89ee-637e2f97b575/X7ZdXGowTRLm86v3p.webp",
  "btginwebsim": "https://avatars.websim.com/2d33f8c3-7702-46ef-a450-eb52ece80e0c/Nb6z7JtOMhYeFS7bW.webp",
  "mikosoca": "https://lh3.googleusercontent.com/a/ACg8ocI1dfOeJoMyuxr-ev3X9CbIKX2nyRbAuzY_29Tr0VNz05e40K8=s96-c",
  "t4ctica1": "https://lh3.googleusercontent.com/a/ACg8ocJqdqF-IE7Uv3VFJZq0763D27wQ5kCEcjvr8QEPlEHlyksul8Fp=s96-c",
  "waxwell_99lover": "https://avatars.websim.com/f15a37e2-55ce-4046-8883-79ad57dcc408/EVKpCnoJBV5pON1gn.jpg",
  "yasinekber": "https://avatars.websim.com/39cb20d1-64d6-46ff-872b-ee4473956434/7tA8UjCRyLCdE3FWp.png",
  "nonemonkd": "https://avatars.websim.com/a9da7422-1fd6-4157-a4d6-2568a1bcfb67/LOusXi0OltczujF9h.webp",
  "slizzylolz": "https://avatars.websim.ai/12dd4a67-75d7-485d-9957-c5624dca4076/YLTs7XXhGrKdu5i6M.webp",
  "c00l": "https://avatars.websim.ai/93cdb266-9a70-4c88-8332-0f96dcc0cf3b/7xOJSCzIEz0syLryZ.webp",
  "missingkenny": "https://avatars.websim.ai/4e6960fd-8863-4cd4-a452-560e1e681c85/CZ3fkoIPBsbDeU0A9.webp",
  "vexxelstudios": "https://avatars.websim.com/7858473e-478a-476d-997d-e12ca32281d2/7XHYwSwAICFbrXNkM.webp",
  "tommy_flesh": "https://avatars.websim.com/33d873ee-c5cf-4931-8d8a-2e62cfeeca05/mHGyzzHf35M9POEJq.webp",
  "starrparklore": "https://lh3.googleusercontent.com/a/ACg8ocKCyzpPRo6sV-Oj8bK0QrKQ8ONOklzoUKyy8NVHRqscMqj2xw=s96-c",
  "goop": "https://avatars.websim.ai/1776dfa1-e7c4-471b-b207-eab983aff18c/D6gcl3dUhz9K54Hlq.webp",
  "xta_14006": "https://avatars.websim.com/eb88abe0-43c5-491f-8f7f-0cbcf9291999/mTvW45by1d5TA4r6i.webp",
  "maxswebsites": "https://avatars.websim.com/1a2c58dd-550e-46f9-be42-21b5ec6cb0fa/QEFn8wukzVYdcUWTJ.webp",
  "deathtostatic": "https://avatars.websim.com/831b7ea8-7647-46c2-a6bd-8d84ad0c4eb3/H8ojWlx7bASXj3lHw.webp",
  "melon221": "https://avatars.websim.com/ec657bf5-75a8-47c5-9fcb-4d18b89e142d/WT6UjoQNrAuVbpJDM.png",
  "romaball476": "https://avatars.websim.com/545bb3f0-9e01-4697-8ad9-eb664d7678f0/03BfNwzbYIOWZWHDB.webp",
  "thesponge77": "https://avatars.websim.com/1351ae02-990c-48ce-b337-f5af00456c3a/1B4tFhNLHsQyJrX1E.webp",
  "hazardious902": "https://avatars.websim.com/7209a895-1bdc-427c-9ba0-4dde554ef20c/hPenXRMZT4pYM8P4O.webp",
  "pbgames413": "https://lh3.googleusercontent.com/a/ACg8ocLOQxdkEomQeCk3kr2xDDJRv3s3fVApFPpGr2RB5wob6OrTbSY=s96-c",
  "memetemple": "https://cdn.discordapp.com/avatars/771179433158508575/5e499df1138477d13b897bdee3834b6a.png",
  "awesomesackboyakadroid": "https://avatars.websim.com/6a9fe63c-8946-46da-87d8-b57ebf81f144/n1p0dL87y8feZmvYx.webp",
  "carbusterrs": "https://lh3.googleusercontent.com/a/ACg8ocLwfeQ2Rw0earESNu_Y4ItfTIkHBRygn7MDTK_6LOGqmVlbSxo=s96-c",
  "cubeycreator": "https://avatars.websim.com/142b3703-9559-44cb-9dca-dba53e30e50e/RNk3rmG4hPDIRzj80.webp",
  "yappering": "https://lh3.googleusercontent.com/a/ACg8ocKAGRpDJuPuk_qeZFr9TF9JUJesS6iJnQKyyYwcwDzAmb2YRIo=s96-c",
  "fis": "https://avatars.websim.com/ebcb31ba-d91b-4554-9d64-70f750004213/hx1NTZ8M0QT28JNCm.webp",
  "nuiautri": "https://avatars.websim.com/f83ae078-b84e-40a4-8313-5a535ddcd6a4/QitxATb8TKjAzJcXU.webp",
  "b40thetelevised": "https://avatars.websim.com/8c104835-e4ae-4ef5-ac87-ff1c82538967/d5RYB5kCnWEB7DCuM.webp",
  "orgeyt": "https://avatars.websim.com/288b3b00-43ae-4ebb-88b5-d1bcf3b379b7/iWPaxOXP5Ojcmf3MY.jpg",
  "wyfixp": "https://avatars.websim.com/87a5cb5e-defc-4750-88cd-afe19fd58875/zsfS64YbVekvGorcU.webp",
  "wispyflower77038911": "https://avatars.websim.com/4f6ad705-8369-42fc-b8ac-ee02255d5fc5/tpm1AlttCkHPqHIyo.webp",
  "nathankiplinger": "https://avatars.websim.ai/144e7ede-1309-416f-a5c0-bb720f370a32/2UacCvQY2XtzXLE6b.webp",
  "xxtra": "https://avatars.websim.com/ea98c2dd-66f8-41e4-be98-45ebd6ba0787/P2uh0bYGALwYhPFgv.webp",
  "coolblockstudios": "https://avatars.websim.com/736a77b8-beaa-42f6-8dcd-85b612d98cba/aqW9WU7Lgti3FqLbM.webp",
  "phantomforest769": "https://avatars.websim.com/e1432091-1035-422e-86cc-e448e7e45a95/MVwlwRhXLpgPuG4pC.webp",
  "ellernate": "https://lh3.googleusercontent.com/a/ACg8ocIKX0emS1OREePd8Op65YDHi45fNRwYPxLkHaBNNCE61Z8m_jM=s96-c",
  "real_kris_ihate_mysoul": "https://avatars.websim.com/1032d634-7b51-44b5-9b0d-d5f0867e340a/VOPqeRdfDbILGBc78.webp",
  "boldlamp984121": "https://avatars.websim.com/a8cd5875-ed57-4490-8500-9cb265024d9c/SHtLr2oPAyS6M9gFx.webp",
  "hilenmarch": "https://avatars.websim.ai/e400e810-7ceb-4850-949a-2089269b1782/2K7QOiSAqkAuRXlCO.webp",
  "facewithtearsndpartypopperemoji": "https://avatars.websim.com/fb67fc03-19bf-4f79-b132-2ece007e5ff4/IEDRrTQpFXGmF56Jh.webp",
  "bluepieguy": "https://lh3.googleusercontent.com/a/ACg8ocLnYF1ZqGAt1UUwxGeumFnr6S8yuIsdhuG9zLiwipraItC3P7E5=s96-c",
  "gamerzezeucreator": "https://lh3.googleusercontent.com/a/ACg8ocKicH9PXD98H9_VrHIB6xWytP_JZ3kyAuLBZIFksWSutobz8lob=s96-c",
  "quacky": "https://avatars.websim.ai/43b5e68a-72a4-4d9c-a3d8-1f5988bec867/2fLgKtwdUta8N7qHC.webp",
  "legobren2026": "https://avatars.websim.com/b44809a6-6e02-4447-a358-835b323c1ba5/QHAAmYuacCw8ALqX0.webp",
  "zoxels": "https://avatars.websim.com/a4dbb280-0162-4688-a9b3-e7ec8d7e0795/DgVIbDTh7yDZbSvT7.jpg",
  "vilmeh": "https://avatars.websim.com/9e2892f0-f055-492c-afa9-5fac1578a638/bkTaxUb15FqeNpaR7.webp",
  "cutebluefluffy": "https://avatars.websim.com/16b7fd4e-21a0-415c-a63f-972fdbf2a78c/Fe16zwe5exOWfPMIM.webp",
  "lalebmations": "https://avatars.websim.ai/9f4b9496-c60e-43ba-a2fe-c054eabe53cb/We066dlYs3P8AdhAI.webp",
  "crosdev": "https://avatars.websim.ai/501ac1b0-0fb2-41e9-b9aa-c94f74ec8781/znEmyfbi2aMd70of9.webp",
  "cosmic__": "https://avatars.websim.com/6955c58d-b0ad-4e34-b838-ff598ca680b7/1EHnP7H9IYw1CWjvT.png",
  "peeper": "https://avatars.websim.com/69efbd35-5dfd-4c7d-acef-608a392fad98/mBDh0rmtCLKoF2v9v.webp",
  "lumpy_the_moose": "https://avatars.websim.com/0f373d1f-852c-46bc-9f8b-42027e7df8c5/RCFrvVIDAao8WgRk6.webp",
  "2048thenumberfan": "https://avatars.websim.com/353e2c65-da01-4127-bd96-a31613e7cb70/n97FLTFPhnf7UMao1.webp",
  "rushofplush": "https://lh3.googleusercontent.com/a/ACg8ocLGYQ6C8XXgaX5rQBDME3coES42P8PnbZEdI3ebEky1hb3Bu4M=s96-c",
  "r3d_b0t": "https://avatars.websim.com/4d6ea162-2e1a-4e08-afbc-db847170ca9f/9puO96LkeQXBUduqF.webp",
  "spenceman667": "https://avatars.websim.ai/2caf1b23-9888-4334-a69a-435701791ad3/IIGJdRr14cexYB3mj.webp",
  "eliiphant1": "https://cdn.discordapp.com/avatars/1073767023173189691/ae5dd649f07e8a93ea2513b1ffc7ed17.png",
  "bogg": "https://avatars.websim.com/8780d3f0-f909-4182-b524-690a937a0db3/X0NlTVgo1M1io8x2C.jpg",
  "bytexrushed": "https://avatars.websim.com/df2376ae-180f-4309-a093-5638ff7920eb/ALCvhIfGJiMLyw3eo.png",
  "jr18eninewalt": "https://avatars.websim.com/564bc729-7218-4b82-b424-213147b10bef/2uvTqQqIK54hWsclC.webp",
  "janix": "https://avatars.websim.com/ed0c6b71-4cf5-4f89-a40b-3fccef6cb5cf/ZgJXmc0IUa5nZoQPD.webp",
  "somerandomahhhperson": "https://avatars.websim.com/834feae1-dfe7-41a6-8951-8baad5a04d6b/1X40zfizZ0EcZ14aR.webp",
  "simpsoner": "https://avatars.websim.com/e4ae00e7-9cdd-40e1-834a-1af8ad8e66c8/0HcLdp22436UbQ17Z.webp",
  "warriors_fly": "https://avatars.websim.com/5854bd06-e77d-47a3-8345-0a47c0972b18/Jk0YYGR0oqpiDArv9.webp",
  "blueblox": "https://avatars.websim.com/b329d916-dcbc-4254-a45b-39d97ad89c83/bq3r3pVc5mDIhtluP.gif",
  "mudkip": "https://lh3.googleusercontent.com/a/ACg8ocLqvkpYCpYP7z6-zKqD4T3X55ULRdXC7zty5Zf62ZaSPp3jWbs=s96-c",
  "jechuu": "https://avatars.websim.ai/abb939a6-ce09-4c6a-8de5-ab7702060476/4Mdu5bNhQwkhslG57.webp",
  "fallenflower54": "https://avatars.websim.com/8422c2e2-594d-427e-b28e-3f7f39ca70aa/EHSoq57ziwVNydupw.webp",
  "weirdahhguy": "https://avatars.websim.com/87886d3a-d370-4bbf-bdf2-038ae7c08c81/1YHDvJk1AiwiOSCWk.webp",
  "autumn": "https://avatars.websim.com/1df0ab98-163c-4469-972d-650ae888f6d4/rDrMVpOut7XQWEfz4.png",
  "notfound": "https://avatars.websim.com/bfb44150-208b-4011-9c41-4414961828c0/X6lSSAl0RnthY40Qe.webp",
  "vf60_reloaded": "https://avatars.websim.com/e8aaf000-f1f7-4e65-8468-31b52c2d04a1/cajZkgGtfMbTNLehj.webp",
  "xxeleovenxx7": "https://avatars.websim.com/dcaf21d9-1aa4-4655-9b47-f87f75b2e574/7U3cJLrRzdkvP19yu.webp",
  "blackywebs": "https://lh3.googleusercontent.com/a/ACg8ocI9wCHWa37-6GGFp0mBVaz3bNKMYutYejgyV_L13YSC3ZTnLw=s96-c",
  "spiritnonono": "https://avatars.websim.com/8585f763-3807-453f-abac-4bd1d3632229/fwOGoQ1l6kcVKXZz7.gif",
  "sasa": "https://avatars.websim.com/557de84b-6734-43c4-b72f-01222ac05bfe/BNVsNdy4j6jfRJvFc.jpg",
  "pieter": "https://lh3.googleusercontent.com/a/ACg8ocKuXDvCVSg_vbC9c-PVChGuJYnhy_uZWcGCMQJeJFl-OV0H9A=s96-c",
  "pinoflash": "https://avatars.websim.com/48a8637c-dd56-459d-8100-81afd7a265db/8XCE1440HrzsqUnrN.webp",
  "simulation": "https://avatars.websim.com/95c8e79d-a4be-401a-9b4c-99f4a56cc4dc/T1jV9AxuQjiXqDGXb.webp",
  "levon161": "https://lh3.googleusercontent.com/a/ACg8ocJpJ7B-JOVxWb0BETF7VX8Nrf85owmIva2SHg27oZlBzYMhRR0=s96-c",
  "determination": "https://avatars.websim.com/b3c6fe02-c1e0-46d2-bc07-ca8241613199/XIotZiGwbij9nLB2U.webp",
  "craylengd": "https://lh3.googleusercontent.com/a/ACg8ocLEDCgUGsOLiceo_IhBJ4cTbVbNJaUwAfGP8bp9KCtdWQTETrk=s96-c",
  "oofy": "https://avatars.websim.ai/fa7db295-2d2a-4159-a2b4-0d51e525a22a/IdUNJ2AzV6vvyyvOt.webp",
  "noname_isaidnoname": "https://lh3.googleusercontent.com/a/ACg8ocINdcZGwqGkx6C2dvzsLn1C2eXMWdsyvo3CMLk4y9V5qHhmCg=s96-c",
  "yugoslavia_the_contient": "https://avatars.websim.com/287a42da-4ecf-4846-be70-586bbd980edf/MdqTg9EvkXmaETUcJ.webp",
  "cookie9834": "https://avatars.websim.com/4cb3b3e8-dd2f-4060-a592-1c62c28659f3/VVxqkMdf87XaCrtcs.webp",
  "artrose": "https://lh3.googleusercontent.com/a/ACg8ocJqOW6HhMUPquBmKk2Um9GNCyodd_5KGLEkByIsUdjefQh-qw=s96-c",
  "iamburrito": "https://avatars.websim.ai/70e0b64b-31bf-46f6-8076-a5c3676e229d/no0rOdcgohDKzp86h.webp",
  "tatg_2026": "https://avatars.websim.com/1faa5c8b-636a-44c0-9eec-54ba42d65976/WTvnCoywQ95OfWF8U.png"
};
var REAL_WEBSIM_CREATORS = [
  {
    "username": "Trey6383",
    "avatar": "https://avatars.websim.com/ef730d8b-2cfb-4066-810f-63ac38264049/IJgmCYiez3I8XlEXS.webp",
    "title": "AI will add whatever you comment Multiplayer"
  },
  {
    "username": "heyitsmeitsverity",
    "avatar": "https://avatars.websim.com/af72807b-ab78-410c-a9bb-56b0687fd7e9/i7xAYtFhKiDsmlFIm.webp",
    "title": "Ai Adds your comments to the game! [REMIX VE"
  },
  {
    "username": "websim",
    "avatar": "https://avatars.websim.ai/f31facc8-6bc4-476a-8b69-85a6722f4398/ogyEGBKjQzAf37fPw.webp",
    "title": "Numberblocks Playground"
  },
  {
    "username": "api",
    "avatar": "https://avatars.websim.ai/e5f7159c-b2c5-4dbe-9bd2-e8ef049458c0/1NfGDKVmyhO4rgKg7.webp",
    "title": "Comment = Graffiti"
  },
  {
    "username": "RealDan",
    "avatar": "https://avatars.websim.com/d13580b2-d7b7-44eb-9d0b-483d9c59a377/zkLvGKvlGGVOjeLWF.webp",
    "title": "YouTuber Simulator [UPDATE]"
  },
  {
    "username": "kotsoft",
    "avatar": "https://lh3.googleusercontent.com/a/ACg8ocIj-BKkGRGrjndT3HDHwpvy0sYW1WsqB9DFgwUBIy5Q_UiHBKM3=s96-c",
    "title": "Gorilla Build Comment (og @Rendor)"
  },
  {
    "username": "BookwormKevin",
    "avatar": "https://avatars.websim.ai/a4e91f9d-711b-4bed-af4f-13a45bc9f85e/um9vbKFiGe6YF7aMc.webp",
    "title": "Windows XP Simulator"
  },
  {
    "username": "Segual",
    "avatar": "https://avatars.websim.com/b5aae66f-85d5-4386-a213-0056bff44329/76CiIg1JAve2ckqEh.webp",
    "title": "explained by ducks"
  },
  {
    "username": "CoponStackos",
    "avatar": "https://avatars.websim.ai/c505ef9a-767e-492c-bdfd-e356d7a32189/WWc4gEYsjMOgUqDYp.webp",
    "title": "old vibesim (closing soon)"
  },
  {
    "username": "raine",
    "avatar": "https://avatars.websim.com/06761d57-0ff6-4ab1-b977-9c3e46784abb/6kUVBW3YMj3drCMZP.webp",
    "title": "WebsimTalk"
  },
  {
    "username": "triplex",
    "avatar": "https://avatars.websim.com/9434dbfb-4fcf-43b0-a429-a3660315f674/bRXIULkGUNezlytiY.webp",
    "title": "If You Die, You Improve"
  },
  {
    "username": "JOHNSKELE",
    "avatar": "https://avatars.websim.com/651ef386-2bc6-4136-82a3-702e2e634777/UaGwHLrmhfttRak2Z.gif",
    "title": "Make-a-WISH!"
  },
  {
    "username": "dll",
    "avatar": "https://avatars.websim.com/53814220-b1c0-413d-9f01-c5fb0c8b1f7a/L6jZKb7WWXiUccc7x.webp",
    "title": "SCP Article Generator V7.2 UPDATE"
  },
  {
    "username": "stackingbooks",
    "avatar": "https://avatars.websim.ai/93395d3f-5406-4fe7-8cc2-5177d7c0a435/EcV78qNNaduxYep4r.webp",
    "title": "StreamSim"
  },
  {
    "username": "scraps",
    "avatar": "https://avatars.websim.com/e990dee5-8895-4755-ba24-556fe30e4f62/0fFrsdwqhlMZqJlr0.webp",
    "title": "AI Dandy (Dandy's world dialogue)"
  },
  {
    "username": "bye",
    "avatar": "https://avatars.websim.com/b7da609a-93ec-4035-ad12-613b6a618119/OxA4J50RFRJlL44mO.webp",
    "title": "Charsim 2 | AI Chatbots AGAIN!"
  },
  {
    "username": "Awe",
    "avatar": "https://avatars.websim.com/fcf4a089-9749-494b-b982-07843be5aef9/saPQLPWZz0yE44Kmd.webp",
    "title": "RNGdle+"
  },
  {
    "username": "faultyarrow",
    "avatar": "https://avatars.websim.com/0baa0161-41b9-408a-9fa8-09766f2d5858/qwxJgveGYS9jdk1JO.webp",
    "title": "Stickman VS. Cursor (Old)"
  },
  {
    "username": "Pan_In_Panama",
    "avatar": "https://avatars.websim.com/31a29305-95a2-4ca3-81af-82624c9a5fbe/COIxrpdKEUPySrQW0.webp",
    "title": "Stretch and Distort Mario's Head"
  },
  {
    "username": "Breene_the_pirate",
    "avatar": "https://avatars.websim.com/b926e068-c925-449e-a866-8369ed790dd5/Fo7BXO9TCLX3vZKKO.png",
    "title": "Logo Maker Ultimate [Discontinued]"
  },
  {
    "username": "kickingkeys",
    "avatar": "https://avatars.websim.com/ee4256c8-a7da-4eb8-8837-efecc7cdc90b/I8YkqP7NQ4vLrd2PU.webp",
    "title": "Websim City 2.0"
  },
  {
    "username": "prayingmantis",
    "avatar": "https://avatars.websim.ai/09f63606-2774-4de3-bd4c-cb5b171039dc/CnbFwT4hcQf2DqDKE.webp",
    "title": "Life Simulator AI"
  },
  {
    "username": "Epic_Noobie56",
    "avatar": "https://avatars.websim.com/8b102b50-4c89-4dcd-84e7-29a36dd1e2dd/owG0HnPkIxKWGjxHe.webp",
    "title": "YouTuber Simulator - Lunafied"
  },
  {
    "username": "Rendor",
    "avatar": "https://avatars.websim.com/ddaf1999-2a3e-4e86-aa18-00690de7d060/y7rXSG2c8K7Cgj3NP.png",
    "title": "ai builds your comment"
  },
  {
    "username": "stearly",
    "avatar": "https://avatars.websim.com/0a34f1cb-b059-4f16-8c03-854b4f10e0cf/oEFPyPNQlf4apnU0f.webp",
    "title": "LARPBLOX - Play With Friends"
  },
  {
    "username": "stolas",
    "avatar": "https://avatars.websim.com/f9391cbb-a8dc-4957-90cd-c95072ebf5bf/R6d94ZJ1M9BuIce9z.webp",
    "title": "Image \u2192 Collectibles Generator"
  },
  {
    "username": "datboodiebreadham",
    "avatar": "https://avatars.websim.com/78907073-2aaf-400a-b0a3-ba8ae6d9be0a/DLBoI5pQATCUEeJlB.webp",
    "title": "long boys"
  },
  {
    "username": "2710ec",
    "avatar": "https://avatars.websim.com/51153138-e163-4fad-bff0-3710b491cb07/lPkMasK6ShyliDoFw.webp",
    "title": "Notsobot IHTX-er but is better"
  },
  {
    "username": "EnchantedEcho2",
    "avatar": "https://avatars.websim.ai/39e7e96c-3c8a-4cd0-8fee-6273fb8f743a/HMhzmGGroaHoJ1ZQA.webp",
    "title": "AI STUDIO - FREE SORA 2 VIDS"
  },
  {
    "username": "Electr1cBacon",
    "avatar": "https://avatars.websim.com/05ff175b-e8a1-4c77-8a29-61439fb20265/VvQEUn7Nr6YB3UdIl.webp",
    "title": "Tower defense but YOU make the towers"
  },
  {
    "username": "Louis",
    "avatar": "https://avatars.websim.ai/47085852-a3b9-4326-88a0-d06f5f891aba/ZpBlww9llTeskJj94.webp",
    "title": "Websim Wrapped 2026"
  },
  {
    "username": "kirbipoyo",
    "avatar": "https://lh3.googleusercontent.com/a/ACg8ocIuPYvNJq7vze2SFKH23rzmcVCh0i4f53LNP3RYUnZiFF0YVk0=s96-c",
    "title": "forsaken character:plus(upd mb?)"
  },
  {
    "username": "KainzYT",
    "avatar": "https://avatars.websim.com/3c497bc4-1bc0-4fd0-b0b5-154a33bb67fb/M7pojjpL07saxAJFx.webp",
    "title": "This Game Doesnt Exist"
  },
  {
    "username": "Mr_Chair",
    "avatar": "https://avatars.websim.com/3a982b02-b1b2-497f-ad4a-05d553387894/neLF2LrQ2rtTViBFv.webp",
    "title": "Forsaken Episode Generator [\u{1F4BC}\u{1F3E0}]"
  },
  {
    "username": "Sonc_Websim",
    "avatar": "https://avatars.websim.com/4936f6fe-aea7-45d3-9601-4282de5cd556/DduMfuPaJw2mGYvR9.webp",
    "title": "Characters Play Russian Roulette [2.9.0]"
  },
  {
    "username": "Speedymule6858",
    "avatar": "https://avatars.websim.com/8d4ca2de-9a2e-4a24-bf58-47a749e10531/x64X1A2mqS91AeTCP.webp",
    "title": "AI World Maker"
  },
  {
    "username": "Jonasgokdhx",
    "avatar": "https://lh3.googleusercontent.com/a/ACg8ocIHZm2r3UGjvrQNTjf9iiVQFsw0yRj4kPMARrI2nOe0Lyk7kFyl=s96-c",
    "title": "RPG but you can do Anything"
  },
  {
    "username": "Greenland",
    "avatar": "https://avatars.websim.com/b7d05119-3bb1-407b-a707-1dde839b41ac/jojyWxDNRYpJS12wl.webp",
    "title": "AI parody maker 9"
  },
  {
    "username": "yereyy",
    "avatar": "https://avatars.websim.ai/3a35dc5f-46ed-4ec0-a4f1-9636255ed26a/0syqSbkOZcF5eB4Pr.webp",
    "title": "This Movie Does Not Exist"
  },
  {
    "username": "Ronaldo",
    "avatar": "https://avatars.websim.ai/fd13ff3e-6b0f-46ab-9cd6-87ca277cb061/0tdjaIfdPmjcNg1iP.webp",
    "title": "Credit Graveyard"
  },
  {
    "username": "Equalgate905929",
    "avatar": "https://lh3.googleusercontent.com/a/ACg8ocL66-IeSKIimSIYUz3775485y9LrwdViAwaNrztHbT5KhfZ8w=s96-c",
    "title": "Draw & Sell 1.4"
  },
  {
    "username": "VMsHARE",
    "avatar": "https://avatars.websim.com/abd8cd1e-1623-4aae-937b-94bab10c906c/pQLaieiCO8DGsNQWC.webp",
    "title": "VMsHARE"
  },
  {
    "username": "Dex",
    "avatar": "https://avatars.websim.ai/a2df19b4-66dd-462b-bb21-4dcdf344b557/TGB72gcUWqib9yqXt.webp",
    "title": "Silly Stories?!/1/"
  },
  {
    "username": "funniestguyever",
    "avatar": "https://avatars.websim.com/bff9b2aa-60b7-4841-a37f-30e68ed1e35b/raszs4eIKF4yDXqe8.webp",
    "title": "change the world with YOUR COMMENTS"
  },
  {
    "username": "abandonedmuse",
    "avatar": "https://avatars.websim.ai/424cdf5b-6204-4a94-94ca-96fd6dc8109a/RuZXEWgBNfAGG6w5v.webp",
    "title": "AI ICEBERG GENERATOR v1.0"
  },
  {
    "username": "idkthisisausername",
    "avatar": "https://avatars.websim.com/c542af8a-2c27-45ab-9fc7-12251003b004/hszhaNLvD23DusU7m.webp",
    "title": "(LEGACY) Vibin: a character fighting simulat"
  },
  {
    "username": "LowTaperFadeNinja",
    "avatar": "https://avatars.websim.com/01fcc60d-b8f9-49a0-902f-1629239851a4/IiCaErPX0XZFFXI6o.webp",
    "title": "AI adds what you comment! (Oringinal!)"
  },
  {
    "username": "autum",
    "avatar": "https://avatars.websim.com/996758f6-ff82-487e-b74e-2a23f520a742/zqykQZzfJUhyZvO14.png",
    "title": "This project is coderotted: autum's take"
  },
  {
    "username": "WindowsThing88",
    "avatar": "https://lh3.googleusercontent.com/a/ACg8ocIn4NAgOLA2Y5B912_RXGznUf5Z0l-yyW-OmwBrkeQj7HfXdlc=s96-c",
    "title": "Google but AI adds your comments"
  },
  {
    "username": "hardcore",
    "avatar": "https://avatars.websim.com/eaa3617b-64de-4a97-ad53-973b0767f342/juxNYxBTziPl4lxpB.webp",
    "title": "Literally Roblox (WEBBLOX: Revived)"
  },
  {
    "username": "EathenERROR",
    "avatar": "https://cdn.discordapp.com/embed/avatars/0.png",
    "title": "(Discontinued) StreamSim but there is more f"
  },
  {
    "username": "NoamPlay1233",
    "avatar": "https://lh3.googleusercontent.com/a/ACg8ocIa8cnBBZ6thZGqnViDAfbl0sw6dGrzFsvRFAdE-TOQp46j0b7h=s96-c",
    "title": "Numberblocks Playground(I REACHED 1000 SUBS "
  },
  {
    "username": "TV10TheCool",
    "avatar": "https://lh3.googleusercontent.com/a/ACg8ocJPc0uwNY9RYYfqYESikjg3hISv8WxZx6EarC2TH9WI0zG2DX9k=s96-c",
    "title": "Blocks Universe Playground"
  },
  {
    "username": "FriskTheHumanREAL",
    "avatar": "https://lh3.googleusercontent.com/a/ACg8ocJhK9juqmAfZN5qcqbpv6L2FyvPwM30sDD6UueqXHsd_6j7fE4W=s96-c",
    "title": "Cookie Run Kingdom Character Generator"
  },
  {
    "username": "Or9",
    "avatar": "https://avatars.websim.ai/bb7ee118-cffe-4671-b39f-fc5bdc08da0e/TTitVPunAZtTWEQKN.webp",
    "title": "VAPOR - AI Adventure System"
  },
  {
    "username": "the_sloth",
    "avatar": "https://avatars.websim.com/ee57d141-9eb0-49c1-9422-68f8cd611dd2/0cPqLaaOL80ucebKe.webp",
    "title": "Low Quality Video Creator"
  },
  {
    "username": "Anegg",
    "avatar": "https://avatars.websim.com/c8d8e58a-2cc5-4d38-b9f6-54026be160d0/cothwx5ZioZlqFVvV.webp",
    "title": "\u{1D4D2}\u{1D4F5}\u{1D4F2}\u{1D4EC}\u{1D4F4} \u2666 \u{1D4EF}\u{1D4F8}\u{1D4FB} \u2666! (\u{1D4E6}\u{1D4D4} \u{1D4D0}\u{1D4E1}\u{1D4D4} \u{1D4D1}\u{1D4D0}\u{1D4D2}\u{1D4DA}"
  },
  {
    "username": "GeometryDash____777",
    "avatar": "https://avatars.websim.ai/dc85f37e-7c31-4f61-98fb-54e7838e945d/KYd0uqJF8JYtR0amI.webp",
    "title": "NES corrupter 2"
  },
  {
    "username": "ItzVenusOfficial",
    "avatar": "https://avatars.websim.com/f8a9fdc4-b8f1-419a-ae77-964e92cba99c/cHE7Yiqp1rBlqzSi2.webp",
    "title": "Mess with Talking Tom\u2122"
  },
  {
    "username": "WebsimFan2026",
    "avatar": "https://avatars.websim.com/27fa11fb-570d-4a22-bffa-6edb69fa9aba/x2bmscmwkIK6hkKEK.webp",
    "title": "WF2026's IHTX-er (30K Plays Update)"
  },
  {
    "username": "Miiso",
    "avatar": "https://avatars.websim.com/db6c17a0-b626-42f0-80e6-3487b3036eb8/kWJmjni4LBilY7MBD.webp",
    "title": "SLIME RNG [ \u{1F310} UPDATE 2 ]"
  },
  {
    "username": "SirDingus",
    "avatar": "https://avatars.websim.com/c4a69ad4-cc3d-40a2-b4d1-823fbf82eec1/X1brCT6S8kEpWR0Np.webp",
    "title": "Literally just Minecraft"
  },
  {
    "username": "XoliwierX",
    "avatar": "https://avatars.websim.com/713f0819-df3d-4161-9350-359be950b574/pjWcHEoIpxgco9Dnn.webp",
    "title": "[\u{1F195}] Google AI Overview Creator"
  },
  {
    "username": "Ai_guy",
    "avatar": "https://avatars.websim.ai/e11b5fc7-057a-4200-b6a4-78aeceebe92a/EgbscrnHPz1SX8EAj.webp",
    "title": "Limality (UPDATE!)"
  },
  {
    "username": "Quhope",
    "avatar": "https://avatars.websim.com/2e865a6b-ed93-4f21-83f8-e3c9d3888aa4/TaSHSE6W0APOKe4mH.webp",
    "title": "Draw A Country!"
  },
  {
    "username": "derpyguy",
    "avatar": "https://avatars.websim.com/16cc4634-681b-4ebe-9d27-0e8d61db2ed7/XENb3nxpifEHnITvB.webp",
    "title": "ending game"
  },
  {
    "username": "XDGamer5065",
    "avatar": "https://avatars.websim.ai/9608333e-30e8-4298-8804-2cada41f288f/K5xwjtuRjwLQyWNlu.webp",
    "title": "Super Lost Media Generator"
  },
  {
    "username": "Pleiterdude",
    "avatar": "https://cdn.discordapp.com/avatars/727938054425280573/9464fac25edea56bae909cf5ff381645.png",
    "title": "Untitled Ragdoll Game"
  },
  {
    "username": "AnaTheWheatCube",
    "avatar": "https://avatars.websim.com/ada746a0-cce2-413d-be55-41a6212a7b39/emPyx5hl5eYHVjgex.png",
    "title": "Maps +"
  },
  {
    "username": "rob",
    "avatar": "https://avatars.websim.com/40ba3ab3-4bac-42b2-84f0-bc30d5553a69/s2zbcV65wKUXC4fCE.webp",
    "title": "BFDI Episode Simulator"
  },
  {
    "username": "NumberblockBoy97104",
    "avatar": "https://avatars.websim.com/e95af174-3ded-4efc-8e7c-3970617166f4/AuVhL5hCyE94rGYWj.webp",
    "title": "I'll add your 2048 tile!"
  },
  {
    "username": "Larpsolete_gaming",
    "avatar": "https://avatars.websim.com/5a3ed1ba-47e6-49df-ae3e-8c61fe48e6c6/GO1YuPLsKW8CkYAMo.webp",
    "title": "evil game with evil stuff"
  },
  {
    "username": "KittyTheKitty",
    "avatar": "https://avatars.websim.com/aee3c024-8618-464a-9456-16da22e5c119/wLyC8trrXHVzFedaK.webp",
    "title": "Curse anything"
  },
  {
    "username": "TheReal534",
    "avatar": "https://avatars.websim.com/188c98da-6f90-444f-9089-b80b169cb2f4/O0X50lafzQL1HZL93.png",
    "title": "something preview maker"
  },
  {
    "username": "Oldenbutt",
    "avatar": "https://avatars.websim.com/2823e111-8f71-488b-b961-f96bf6ccb6e2/4BMfskGC81aCBy5Ds.webp",
    "title": "Matter and Antimatter"
  },
  {
    "username": "BeautiSCR",
    "avatar": "https://avatars.websim.com/5bc809f9-730d-45a4-a5e9-406126e767f8/HGKiinbvqUJ6ADwqj.webp",
    "title": "Blake's Reaction Time [Remastered!]"
  },
  {
    "username": "Sqrt2",
    "avatar": "https://avatars.websim.com/7b4279f4-0bb2-49ee-b850-b2ff0896de55/Si8SUdQPRXjw6hRoN.jpg",
    "title": "Numberblocks Playground but I added too much"
  },
  {
    "username": "Cosiwi",
    "avatar": "https://avatars.websim.com/73db899f-df25-408f-830f-8b12e6554a23/9EwKQicjrILX8lmD3.webp",
    "title": "Club Cosiwi (Discontinued)"
  },
  {
    "username": "WinterWaterfall",
    "avatar": "https://avatars.websim.com/c8cb37b1-7455-45fb-a2da-ab577d8a6ec3/QIcmTJWEouJ8fdQqS.webp",
    "title": "AIs Decides Which AI to Vote [Make Profiles]"
  },
  {
    "username": "Towayas",
    "avatar": "https://avatars.websim.com/1c596cc8-8381-4792-a637-65bd2416ab1a/QaSCQ3fRBRRdwStqB.webp",
    "title": "(we are back!) Ending game but i extended it"
  },
  {
    "username": "theultimateidiotle",
    "avatar": "https://avatars.websim.ai/9ed2c7f1-f9ca-4e07-b7da-134b91af92b5/pLSf4TS9A65vKffpM.webp",
    "title": "BURGER MAKER 9000"
  },
  {
    "username": "sufficientebb",
    "avatar": "https://avatars.websim.com/9665d9c5-1f99-4ecc-9583-1e181347aa9f/f265APqhQFpp8oeHG.webp",
    "title": "Lost Media Generator Z"
  },
  {
    "username": "Warrensp2",
    "avatar": "https://avatars.websim.com/9b466971-c297-430b-8667-9980cd58f10d/WAO6TNeBtzb7sn3Pk.png",
    "title": "Homer Ritual (BACK)"
  },
  {
    "username": "project",
    "avatar": "https://avatars.websim.ai/1b03bb27-e67d-4eb5-bbc8-97eafa81f192/kjUW7PjZ0zpGxvge3.webp",
    "title": "YouTube Studio Simulator"
  },
  {
    "username": "JohnNumberblock37",
    "avatar": "https://avatars.websim.com/f1dc6fc4-e78d-4b7f-b067-cb160b6488ce/0WnrmsZUszPF2Denq.webp",
    "title": "The Renderforest Show"
  },
  {
    "username": "CutieMewMewPink",
    "avatar": "https://avatars.websim.com/db314f6d-10bf-474a-acdd-68798bf011b0/USk0eT7iSrQpE7bbZ.webp",
    "title": "PVZ Custom! [DEPRIVED PART 2 + MORE!]"
  },
  {
    "username": "WebsimSantilogos",
    "avatar": "https://lh3.googleusercontent.com/a/ACg8ocL5i86vlb3YVbQ7M4N1QSp_BMr9TW1xISx7UES2f6MsCq1Ajg=s96-c",
    "title": "Every Comments Santi Change the Map (1.51 Be"
  },
  {
    "username": "ExplainedByDucksSim",
    "avatar": "https://avatars.websim.com/3e5abdd4-bd23-4ef1-b8a4-fc730fedb81d/ecuVU6d7mJzJscvxn.webp",
    "title": "Explained by Ducks Sim"
  },
  {
    "username": "Cooldudeindude1",
    "avatar": "https://avatars.websim.com/40c378ed-6b38-4fdf-8b25-c7e0f66ac46f/zT3YlxdpDBOvk9Ulb.webp",
    "title": "Websim Assets RNG"
  },
  {
    "username": "Droider",
    "avatar": "https://avatars.websim.com/b031f726-1ffd-4586-8758-6327442121f7/pIWbKOgorD9qQnBex.webp",
    "title": "[WORLD 10] +1 Speed every second"
  },
  {
    "username": "AhmadSun",
    "avatar": "https://avatars.websim.com/990c0d69-d220-4bf5-9865-41fac3ce94c6/kgMSA5phO8ZZXqwTM.webp",
    "title": "Word Tree fps 2"
  },
  {
    "username": "Cinder",
    "avatar": "https://avatars.websim.com/3e5c28a6-862a-4dbb-95bf-a6061749423f/E8bc8kTR6oMwB3cFl.webp",
    "title": "Go Literally Anywhere"
  },
  {
    "username": "DreamSussy_41",
    "avatar": "https://avatars.websim.com/018338d7-cb4f-456b-9bf9-98991ee7863b/60LJFU8WvzalZ3pON.webp",
    "title": "Discord Message Generator 2 REBORN"
  },
  {
    "username": "delet777websim",
    "avatar": "https://avatars.websim.com/07e1fd39-f21a-4d4f-aa24-bbf6192c207c/5gYUbE2b2EzSPbtKF.webp",
    "title": "The Ultimate Numberblocks Playground"
  },
  {
    "username": "Oogle",
    "avatar": "https://lh3.googleusercontent.com/a/ACg8ocJeEz4hhLljJ6CEXrL8J5XGgKISitg8xQGPBcVFrcP2MD7KDHdAXA=s96-c",
    "title": "Video to Gameboy Game Converter"
  },
  {
    "username": "ParisOnWebsim",
    "avatar": "https://avatars.websim.com/2bdb7087-d7e3-4979-ba32-fd1a53d7aa3f/KGez9PnF2c3IuBWfe.webp",
    "title": "Not-Tendo Wii"
  },
  {
    "username": "Win7",
    "avatar": "https://lh3.googleusercontent.com/a/ACg8ocIfKSqW4ZVm_2U5RTSpy3BjAuWVLkJAJn3rAhyC7XgxRKOKaJ6z=s96-c",
    "title": "WF2026's IHTX-er Deluxe"
  },
  {
    "username": "Gripz",
    "avatar": "https://avatars.websim.com/6e15b1f1-9dff-4599-86c5-8a0037c5309f/pt96RO4gFHQGUyIrD.webp",
    "title": "BFDI Series Sim (NEW UPDATE)"
  },
  {
    "username": "TrapperBall",
    "avatar": "https://avatars.websim.com/7f7860df-1a10-4f41-8d35-594698a1fd13/on2F3bk9vRxlwUirO.webp",
    "title": "Earclacks Weapon Ball Battles"
  },
  {
    "username": "Popcatchanny",
    "avatar": "https://avatars.websim.com/fe3f687f-50f7-495d-b508-3c0dbfaebd90/viEwGLjvgnWQDZuhK.webp",
    "title": "This LostMedia Does Not Exist"
  },
  {
    "username": "Random_Creato",
    "avatar": "https://avatars.websim.ai/351dc484-cf56-4761-9a63-775c54176f97/0Nn2QO05OfYDVQrvt.webp",
    "title": "Creature evolution [More biology]"
  },
  {
    "username": "ketchupdev",
    "avatar": "https://avatars.websim.com/653cc726-c868-4a66-a36f-802e5cfb4cde/hNuAd6kOgsVLSJ8iH.webp",
    "title": "DELTACHAT"
  },
  {
    "username": "Tec64",
    "avatar": "https://avatars.websim.com/b54f0c76-cfe8-4afe-b758-3bbdd6911e86/CKzS1hq4J42HRqA1B.webp",
    "title": "Verity + Voice and Actual AI [POPULAR]"
  },
  {
    "username": "Bacon_hair",
    "avatar": "https://avatars.websim.com/71562ce3-ef82-45b6-89ee-637e2f97b575/X7ZdXGowTRLm86v3p.webp",
    "title": "Custom character reacts"
  },
  {
    "username": "BTGInWebsim",
    "avatar": "https://avatars.websim.com/2d33f8c3-7702-46ef-a450-eb52ece80e0c/Nb6z7JtOMhYeFS7bW.webp",
    "title": "Flipnote voice changer"
  },
  {
    "username": "mikosoca",
    "avatar": "https://lh3.googleusercontent.com/a/ACg8ocI1dfOeJoMyuxr-ev3X9CbIKX2nyRbAuzY_29Tr0VNz05e40K8=s96-c",
    "title": "Geometry Dash"
  },
  {
    "username": "T4ctica1",
    "avatar": "https://lh3.googleusercontent.com/a/ACg8ocJqdqF-IE7Uv3VFJZq0763D27wQ5kCEcjvr8QEPlEHlyksul8Fp=s96-c",
    "title": "Geometry Dash (Websim Edition, Update 1)"
  },
  {
    "username": "Waxwell_99Lover",
    "avatar": "https://avatars.websim.com/f15a37e2-55ce-4046-8883-79ad57dcc408/EVKpCnoJBV5pON1gn.jpg",
    "title": "(IM ADDING EVERYTHING) Dandys World Episode "
  },
  {
    "username": "yasinekber",
    "avatar": "https://avatars.websim.com/39cb20d1-64d6-46ff-872b-ee4473956434/7tA8UjCRyLCdE3FWp.png",
    "title": "Mario/Wario Sandbox"
  },
  {
    "username": "NoneMonkD",
    "avatar": "https://avatars.websim.com/a9da7422-1fd6-4157-a4d6-2568a1bcfb67/LOusXi0OltczujF9h.webp",
    "title": "A Roblox Story but YOU'RE in it"
  },
  {
    "username": "SlizzyLolz",
    "avatar": "https://avatars.websim.ai/12dd4a67-75d7-485d-9957-c5624dca4076/YLTs7XXhGrKdu5i6M.webp",
    "title": "Hearts Of Steel 1 - The Ultimate Country Sim"
  },
  {
    "username": "C00L",
    "avatar": "https://avatars.websim.ai/93cdb266-9a70-4c88-8332-0f96dcc0cf3b/7xOJSCzIEz0syLryZ.webp",
    "title": "Infinite Wikipedia"
  },
  {
    "username": "missingkenny",
    "avatar": "https://avatars.websim.ai/4e6960fd-8863-4cd4-a452-560e1e681c85/CZ3fkoIPBsbDeU0A9.webp",
    "title": "Kill the Numberblocks [UPD]"
  },
  {
    "username": "VexxelStudios",
    "avatar": "https://avatars.websim.com/7858473e-478a-476d-997d-e12ca32281d2/7XHYwSwAICFbrXNkM.webp",
    "title": "Pixel Art Converter (BETA) early access"
  },
  {
    "username": "tommy_flesh",
    "avatar": "https://avatars.websim.com/33d873ee-c5cf-4931-8d8a-2e62cfeeca05/mHGyzzHf35M9POEJq.webp",
    "title": "The AI Everything Store"
  },
  {
    "username": "StarrParkLore",
    "avatar": "https://lh3.googleusercontent.com/a/ACg8ocKCyzpPRo6sV-Oj8bK0QrKQ8ONOklzoUKyy8NVHRqscMqj2xw=s96-c",
    "title": "AI Parody Maker"
  },
  {
    "username": "goop",
    "avatar": "https://avatars.websim.ai/1776dfa1-e7c4-471b-b207-eab983aff18c/D6gcl3dUhz9K54Hlq.webp",
    "title": "Free Credits Giveaway \u{1F381}"
  },
  {
    "username": "xta_14006",
    "avatar": "https://avatars.websim.com/eb88abe0-43c5-491f-8f7f-0cbcf9291999/mTvW45by1d5TA4r6i.webp",
    "title": "Donation Game"
  },
  {
    "username": "MaxsWebsites",
    "avatar": "https://avatars.websim.com/1a2c58dd-550e-46f9-be42-21b5ec6cb0fa/QEFn8wukzVYdcUWTJ.webp",
    "title": "Cube Battle Maker"
  },
  {
    "username": "Deathtostatic",
    "avatar": "https://avatars.websim.com/831b7ea8-7647-46c2-a6bd-8d84ad0c4eb3/H8ojWlx7bASXj3lHw.webp",
    "title": 'RevOBLOX "roblox "2009" simulation"'
  }
];

// __merge_entry_websim.js
import { WEBSIM_WIKI, search as wikiSearch, random as wikiRandom, wikiStats, recentChanges, preview as wikiPreview } from "../mediawiki.js";
var STORE_KEY = "kitsune.websimEvent.v1";
var MILESTONES = [
  {
    id: "2023-hackathon",
    era: "2023 \xB7 Origin",
    title: "The 1-Day Hackathon Spark",
    summary: "WebSim began as a one-day hackathon experiment inspired by Karan Malhotra's WorldSim, built by co-founders Rob Haisfield, Max Bittker, and Sean Lee with backing from South Park Commons, True Ventures, and Abstract Ventures.",
    badge: "\u26A1 Hackathon Spark"
  },
  {
    id: "2024-imagined-web",
    era: "Mid-2024 \xB7 Viral Launch",
    title: "The Imagined Internet Simulator",
    summary: "Launching as Websim.ai, it let anyone type any fictional URL or prompt and watch AI synthesize a living web page\u2014complete with clickable hyperlinks that spun up brand-new imagined sites on the fly.",
    badge: "\u{1F310} Imagined Web"
  },
  {
    id: "2024-remix",
    era: "Late 2024 \xB7 Community Boom",
    title: "Remix Culture & Multiplayer Toys",
    summary: "Every creation became instantly remixable. Creators built retro OS simulators, 3D worlds, data visualizers, and real-time multiplayer mini-games using natural-language 'vibe coding' directly in the browser.",
    badge: "\u{1F501} Remix Culture"
  },
  {
    id: "2025-studio",
    era: "2025 \xB7 Websim 2.0",
    title: "Browser-Based Creator Studio",
    summary: "Moving beyond a simulated browser, WebSim matured into a full creation suite with multi-model AI backends (Claude, GPT, Gemini, DeepSeek), game editors, user profiles, and community hubs.",
    badge: "\u{1F3A8} Creator Studio"
  },
  {
    id: "2026-agent",
    era: "2026 \xB7 Connected Ecosystem",
    title: "Websim Agent & Connected Apps",
    summary: "Autonomous Websim Agent workflows, multiplayer/database tooling, and rapid prototyping\u2014powering rich interactive web apps like Kitsune's own embedded WebSim experience.",
    badge: "\u{1F680} Websim Agent"
  }
];
var SIM_URLS = [
  {
    url: "https://kitsune.95/den.exe",
    title: "Kitsune 95 \xB7 Retro Desktop Den",
    tag: "Simulated OS \xB7 1995",
    bg: "linear-gradient(135deg, #1b3b5a, #2c6b74)",
    body: "A cozy 16-bit desktop where Kit naps in a CRT window, sticky notes hold your reading quotes, and every double-click opens a public-domain classic.",
    cta: ["Visit your Den", "#den"]
  },
  {
    url: "https://moonwake.bay/midnight-fm",
    title: "Moonwake Bay \xB7 Midnight Lo-Fi Radio",
    tag: "Audio Stream \xB7 Simulated",
    bg: "linear-gradient(135deg, #171a38, #4d2c5e)",
    body: "Soft ocean waves, lantern chimes, and late-night book recommendations drifting across the harbor frequency.",
    cta: ["Explore Kitsune World", "#world"]
  },
  {
    url: "https://blackwood.edu/east-stairwell-archive",
    title: "Blackwood University \xB7 East Stairwell Archive",
    tag: "Lore Terminal \xB7 Unlisted",
    bg: "linear-gradient(135deg, #211829, #5a2b36)",
    body: "Scanned campus newsletters, annotated margin notes, and whispers from Kitsune Originals' flagship mystery.",
    cta: ["Open Originals Wiki", "#lore"]
  },
  {
    url: "https://akiba.neon/arcade-99",
    title: "Akiba Neon Arcade \xB7 High Score Hall",
    tag: "Multiplayer \xB7 60 FPS",
    bg: "linear-gradient(135deg, #0d102b, #1d4a6e)",
    body: "Glowing cabinet bezels, synthwave leaderboards, and instant remix buttons for every mini-game on the floor.",
    cta: ["Open Manga Hub", "#manga"]
  }
];
var TRIVIA = [
  {
    q: "What concept originally inspired WebSim's 2023 one-day hackathon prototype?",
    opts: ["WorldSim", "Netscape 99", "HyperCard Cloud", "Second Life"],
    ans: 0
  },
  {
    q: "Which trio co-founded WebSim?",
    opts: [
      "Rob Haisfield, Max Bittker, and Sean Lee",
      "Evan You, Rich Harris, and Dan Abramov",
      "Guillermo Rauch, Paul Copplestone, and Lee Robinson"
    ],
    ans: 0
  },
  {
    q: "What made WebSim's mid-2024 launch go viral?",
    opts: [
      "A desktop C++ compiler",
      "Typing any fictional URL or prompt to synthesize a live, clickable simulated website",
      "A hardware VR headset"
    ],
    ans: 1
  },
  {
    q: "What community mechanic lets WebSim users spin off anyone else's public app or game?",
    opts: ["Remixing", "Fork-locking", "Cold-booting"],
    ans: 0
  }
];
var REMIX_APPS = [
  {
    id: "tamagotchi",
    prompt: "Retro 95 Fox Tamagotchi with a feed & pat meter",
    title: "Kitsune-gotchi '95",
    model: "Claude 3.5 Sonnet \xB7 Vibe-Coded",
    renderMini: () => `<div class="ws-mini-tama"><div class="ws-mini-fox" aria-hidden="true">\u{1F98A}</div><p class="mono" style="margin:0;font-size:12px">Mood: Cozy \xB7 Hunger: 100%</p><button type="button" class="btn btn-sm btn-accent" data-ws-mini-act="Feed berry \u{1F353}">Feed berry \u{1F353}</button></div>`
  },
  {
    id: "oracle",
    prompt: "Starlight reading fortune oracle that picks my next mood",
    title: "Starlight Reading Oracle",
    model: "Gemini \xB7 Prompt-to-App",
    renderMini: () => `<div class="ws-mini-tama"><div class="ws-mini-fox" aria-hidden="true">\u{1F52E}</div><p class="mono" style="margin:0;font-size:12px" id="ws-oracle-out">Draw a card for tonight's reading vibe.</p><button type="button" class="btn btn-sm btn-accent" data-ws-mini-oracle>Draw fortune \u2728</button></div>`
  },
  {
    id: "synth",
    prompt: "Lo-fi rainy bookstore ambient chime pad",
    title: "Rainy Bookshop Synth",
    model: "Websim Agent \xB7 Audio Toy",
    renderMini: () => `<div class="ws-mini-tama"><div class="ws-mini-fox" aria-hidden="true">\u{1F3A7}</div><p class="mono" style="margin:0;font-size:12px">Soft rain + warm lantern chimes</p><div style="display:flex;gap:6px;flex-wrap:wrap"><button type="button" class="btn btn-sm" data-ws-mini-act="Rain patters softly\u2026">\u{1F327}\uFE0F Rain</button><button type="button" class="btn btn-sm" data-ws-mini-act="Wind chime rings \u266A">\u{1F390} Chime</button><button type="button" class="btn btn-sm" data-ws-mini-act="Page turns\u2026">\u{1F4D6} Page</button></div></div>`
  }
];
var SPARK_REWARDS = [
  { id: "koban-pack", name: "Spark \u2192 Koban Pack", cost: 50, repeatable: true, badge: "\u{1FA99} +75 Koban", desc: "Convert 50 Simulation Sparks into +75 Koban." },
  { id: "pioneer", name: "Imagined Web Pioneer", cost: 75, repeatable: false, badge: "\u{1F310} Pioneer", desc: "Commemorative WebSim 2024 pioneer keepsake." },
  { id: "remix-sovereign", name: "Remix Sovereign", cost: 125, repeatable: false, badge: "\u{1F501} Remix Pro", desc: "Celebrates 2024\u20132026 community remix culture." },
  { id: "gold-synth", name: "Gold Koban Synthesizer", cost: 200, repeatable: true, badge: "\u2728 +1 Gold Koban", desc: "Synthesize 200 Sparks into +1 Gold Koban." }
];
var GACHA_BANNERS = [
  { id: "founders", name: "Founders & Legends", desc: "Rate-up for @Trey6383, @SLAY, @rob, @maxbittker & @sean", boost: ["trey-legend", "slay-legend", "trey-mythic", "slay-mythic", "rob-sand", "max-sandspiel", "sean-arch", "karan-worldsim"] },
  { id: "arcade", name: "Retro Arcade & 3D", desc: "Rate-up for Sonic 1 JS, Deltarune 3D, Roblox, Win95 & Bean Arcade", boost: ["trey-mythic", "trey-roblox", "bean-arcade", "win95-sim", "peer-pong", "doom-port", "voxel-craft", "neon-runner"] },
  { id: "ai-os", name: "AI Tools & Aesthetic OS", desc: "Rate-up for KitsuneOS, AI-pedia, Linux Terminal, aura rng & Agent", boost: ["slay-mythic", "slay-legend", "trey-linux", "slay-aipedia", "slay-aura", "agent-2026", "shader-lab", "synth-mv"] },
  { id: "contests", name: "Contests, Jams & Awards", desc: "Rate-up for Websim Awards, 72h Game Jam, 500K Music Contest & Jams", boost: ["awards-legend", "jam-72h", "mv-500k", "neon-runner", "halloween-jam", "contest-1225", "math-jam", "abgj-5"] }
];
var GACHA_POOL = [
  // Legend 6★
  { id: "trey-legend", rarity: 6, tier: "Legend", creator: "@Trey6383", title: "Grandmaster Engine Architect", icon: "\u{1F451}", desc: "Creator of Multiplayer Sonic 1 JS, Deltarune 3D, Real Linux Terminal & Free AI Stuff." },
  { id: "slay-legend", rarity: 6, tier: "Legend", creator: "@SLAY", title: "KitsuneOS Sovereign", icon: "\u{1F4A0}", desc: "Visionary behind KitsuneOS, WebAI, AI-pedia, aura rng, and atmospheric web worlds." },
  { id: "founders-legend", rarity: 6, tier: "Legend", creator: "Rob, Max & Sean", title: "Genesis of the Imagined Web", icon: "\u{1F31F}", desc: "The founders who sparked WebSim from a one-day hackathon into a global creator studio." },
  { id: "awards-legend", rarity: 6, tier: "Legend", creator: "Websim Awards", title: "Grand Websim Awards Trophy", icon: "\u{1F3C6}", desc: "Annual community-voted showcase honoring WebSim's most inventive creations." },
  { id: "websaken-legend", rarity: 6, tier: "Legend", creator: "Websaken", title: "Websaken Collaborative Universe", icon: "\u{1F300}", desc: "Iconic community-driven collaborative universe chronicled on the Websim Wiki." },
  // Mythic 5★
  { id: "trey-mythic", rarity: 5, tier: "Mythic", creator: "@Trey6383", title: "Deltarune 3D & Sonic 1 JS", icon: "\u{1F3AE}", desc: "Retro engine legend behind Multiplayer Sonic 1 JS and Deltarune 3D." },
  { id: "slay-mythic", rarity: 5, tier: "Mythic", creator: "@SLAY", title: "KitsuneOS & WebAI", icon: "\u{1F98A}", desc: "Prolific creator of KitsuneOS, atmospheric custom OS workspaces, and WebAI." },
  { id: "rob-sand", rarity: 5, tier: "Mythic", creator: "@rob", title: "3D Falling Sand & BFDI Sim", icon: "\u23F3", desc: "WebSim co-founder Rob Haisfield's viral 3D falling sand sim and BFDI Episode Simulator." },
  { id: "max-sandspiel", rarity: 5, tier: "Mythic", creator: "@maxbittker", title: "Creative Web Sandbox", icon: "\u{1F30C}", desc: "Co-founder Max Bittker's playful physics, cellular automata, and web-toy craft." },
  { id: "sean-arch", rarity: 5, tier: "Mythic", creator: "@infinitefun_", title: "Sean Lee \xB7 Core Runtime", icon: "\u2699\uFE0F", desc: "Co-founder & CEO Sean Lee's real-time synthesis pipeline and browser sandbox." },
  { id: "rob-x", rarity: 5, tier: "Mythic", creator: "@RobertHaisfield", title: "Rob Haisfield \xB7 WorldSim Vision", icon: "\u{1F9ED}", desc: "Co-founder & COO Rob Haisfield's interactive web-simulation architecture." },
  { id: "mr-void", rarity: 5, tier: "Mythic", creator: "Mr void", title: "Mr void \xB7 Websim Wiki Legend", icon: "\u{1F573}\uFE0F", desc: "Prominent community creator and Websim Wiki lore figure." },
  { id: "karan-worldsim", rarity: 5, tier: "Mythic", creator: "Karan Malhotra", title: "WorldSim Inspiration", icon: "\u{1FA90}", desc: "The simulated-universe demo that directly inspired WebSim's first prototype." },
  { id: "mv-500k", rarity: 5, tier: "Mythic", creator: "Websim Contest", title: "500K Music Video Contest", icon: "\u{1F3AC}", desc: "Blockbuster community contest with 500,000-credit prize pools." },
  // Epic 4★
  { id: "trey-linux", rarity: 4, tier: "Epic", creator: "@Trey6383", title: "Real Linux Terminal", icon: "\u{1F4BB}", desc: "Simulated Linux terminal with internet running right inside the browser." },
  { id: "trey-rpg", rarity: 4, tier: "Epic", creator: "@Trey6383", title: "Earthbound & FF Concepts", icon: "\u2694\uFE0F", desc: "Tribute RPG prototypes blending classic turn-based combat with WebSim." },
  { id: "slay-aipedia", rarity: 4, tier: "Epic", creator: "@SLAY", title: "AI-pedia & AI Tier List", icon: "\u{1F4DA}", desc: "Community encyclopedia and interactive AI ranking powerhouse." },
  { id: "slay-glitch", rarity: 4, tier: "Epic", creator: "@SLAY", title: "GLITCH & Manga Readers", icon: "\u{1F4FA}", desc: "Atmospheric experimental readers and glitch-art interactive experiences." },
  { id: "founders-spark", rarity: 4, tier: "Epic", creator: "Rob, Max & Sean", title: "Mistral Hackathon Spark", icon: "\u26A1", desc: "The hackathon origin that turned WorldSim's dream into WebSim." },
  { id: "kat-studio", rarity: 4, tier: "Epic", creator: "@kat", title: "Cozy Web-Toy Atelier", icon: "\u{1F3A8}", desc: "Beloved community creator crafting tactile widgets and aesthetic sandboxes." },
  { id: "fox-archive", rarity: 4, tier: "Epic", creator: "@fox", title: "Foxfire Shrine & Readers", icon: "\u{1F3EE}", desc: "Atmospheric reading rooms, manga viewers, and nocturnal UI experiments." },
  { id: "shader-lab", rarity: 4, tier: "Epic", creator: "@pixel", title: "WebGL Shader Forge", icon: "\u{1FAA9}", desc: "Real-time raymarching, CRT filters, and procedural 3D worlds in one prompt." },
  { id: "jam-72h", rarity: 4, tier: "Epic", creator: "Websim Jam", title: "72-Hour Game Jam", icon: "\u23F1\uFE0F", desc: "High-adrenaline 72-hour sprint shipping playable browser games." },
  { id: "abgj-5", rarity: 4, tier: "Epic", creator: "AI Jam", title: "AI Browser Game Jam 5", icon: "\u{1F525}", desc: "300+ vibecoded entries built around tight light & survival loops." },
  { id: "synth-mv", rarity: 4, tier: "Epic", creator: "@synth", title: "Websim Music Challenge", icon: "\u{1F3B5}", desc: "Audio-reactive visualizers and AI music-video entries." },
  // Rare 3★
  { id: "slay-aura", rarity: 3, tier: "Rare", creator: "@SLAY", title: "aura rng", icon: "\u{1F52E}", desc: "Addictive RNG aura-rolling mini-game with glowing rarity tiers." },
  { id: "trey-roblox", rarity: 3, tier: "Rare", creator: "@Trey6383", title: "Modern Roblox Recreation", icon: "\u{1F9F1}", desc: "Blocky multiplayer sandbox ported directly into WebSim." },
  { id: "trey-freeai", rarity: 3, tier: "Rare", creator: "@gigachadtrey", title: "Free AI Stuff Hub", icon: "\u{1F916}", desc: "Playground of integrated LLM, image, and video API experiments." },
  { id: "bean-arcade", rarity: 3, tier: "Rare", creator: "@bean", title: "Retro Bean Arcade", icon: "\u{1F579}\uFE0F", desc: "Bite-sized high-score arcade games and CRT shader experiments." },
  { id: "doom-port", rarity: 3, tier: "Rare", creator: "Community", title: "Browser Raycaster 95", icon: "\u{1F9E8}", desc: "Classic 90s corridor shooter running smoothly inside a simulated tab." },
  { id: "voxel-craft", rarity: 3, tier: "Rare", creator: "Community", title: "Mini Voxel World", icon: "\u{1F5FA}\uFE0F", desc: "3D block-building sandbox generated from a single WebSim prompt." },
  { id: "remix-tree", rarity: 3, tier: "Rare", creator: "Community", title: "The Remix Tree", icon: "\u{1F501}", desc: "Every public project remixable with a single natural-language prompt." },
  { id: "mp-peer", rarity: 3, tier: "Rare", creator: "WebSim Arcade", title: "Multiplayer Peer Room", icon: "\u{1F465}", desc: "Real-time WebRTC & PeerJS mini-games and shared chatrooms." },
  { id: "win95-sim", rarity: 3, tier: "Rare", creator: "Community", title: "Windows 95 Simulator", icon: "\u{1F5A5}\uFE0F", desc: "Nostalgic 90s desktop complete with Minesweeper and dial-up chimes." },
  { id: "lofi-synth", rarity: 3, tier: "Rare", creator: "@milo", title: "WebAudio Chime Studio", icon: "\u{1F3B9}", desc: "Browser step-sequencer and synthwave drum machine." },
  { id: "neon-runner", rarity: 3, tier: "Rare", creator: "Community Jam", title: "Neon Runner Challenge", icon: "\u{1F3C3}", desc: "Fast-paced cyber-runner entries built for community speedruns." },
  { id: "halloween-jam", rarity: 3, tier: "Rare", creator: "Seasonal Jam", title: "Halloween Challenge", icon: "\u{1F383}", desc: "Spooky haunted-OS sims and nocturnal horror mini-games." },
  { id: "nova-3d", rarity: 3, tier: "Rare", creator: "@nova", title: "Three.js Starfield Lab", icon: "\u{1F320}", desc: "Interactive orbital sandboxes and procedural planet generators." },
  // Common 2★
  { id: "imagined-url", rarity: 2, tier: "Common", creator: "Websim.ai", title: "Imagined URL Bar", icon: "\u{1F310}", desc: "Type any fictional URL and watch AI synthesize a living website." },
  { id: "vibe-prompt", rarity: 2, tier: "Common", creator: "Creator Studio", title: "Vibe-Coding Prompt", icon: "\u2728", desc: "Describe an idea in plain English and ship a playable web app." },
  { id: "top-100", rarity: 2, tier: "Common", creator: "Leaderboard", title: "Top 100 Creators Feed", icon: "\u{1F3C6}", desc: "Tracking trending views, likes, followers, and remix trees." },
  { id: "peer-pong", rarity: 2, tier: "Common", creator: "WebSim Arcade", title: "Peer-to-Peer Pong", icon: "\u{1F3D3}", desc: "Classic real-time browser Pong built from a single multiplayer prompt." },
  { id: "tier-maker", rarity: 2, tier: "Common", creator: "Community", title: "Community Tier Maker", icon: "\u{1F4CA}", desc: "Meta-apps ranking favorite WebSim games, models, and creators." },
  { id: "websim-2", rarity: 2, tier: "Common", creator: "WebSim 2.0", title: "Game Editor Suite", icon: "\u{1F6E0}\uFE0F", desc: "Enhanced 2025 creator profiles, publishing, and upload tools." },
  { id: "agent-2026", rarity: 2, tier: "Common", creator: "WebSim 2026", title: "Websim Agent", icon: "\u{1F680}", desc: "Autonomous multi-step coding agent for full-stack web toys." },
  { id: "crt-shader", rarity: 2, tier: "Common", creator: "Community", title: "CRT Scanline Toy", icon: "\u{1F4E1}", desc: "Retro phosphor glow filter for any simulated web page." },
  { id: "pet-widget", rarity: 2, tier: "Common", creator: "Community", title: "Desktop Fox Widget", icon: "\u{1F43E}", desc: "Tiny virtual pet wandering across simulated browser windows." },
  { id: "fake-news", rarity: 2, tier: "Common", creator: "Websim.ai", title: "Imagined Gazette", icon: "\u{1F4F0}", desc: "Procedural fictional newspapers from alternate-timeline internets." },
  { id: "math-jam", rarity: 2, tier: "Common", creator: "Community Jam", title: "Math Jam Entry", icon: "\u{1F4D0}", desc: "Clever puzzle toys and geometric visualizers from Math Jam." },
  { id: "contest-1225", rarity: 2, tier: "Common", creator: "Seasonal", title: "Contest- 12/25", icon: "\u{1F384}", desc: "Festive holiday countdown entries and winter mini-apps." },
  { id: "retro-dev", rarity: 2, tier: "Common", creator: "@retro_dev", title: "CRT Guestbook 98", icon: "\u{1F4BE}", desc: "Classic 90s webring guestbook with animated hit counters." }
];
var baseCreators = new Set([...GACHA_POOL, ...EXTRA_CREATORS].map((c) => String(c.creator || "").replace(/^@/, "").toLowerCase()));
var REAL_CARDS = REAL_WEBSIM_CREATORS.filter((r) => r.username && !baseCreators.has(r.username.toLowerCase())).map((r, idx) => {
  const rarity = idx < 10 ? 5 : idx < 38 ? 4 : 3;
  const tier = rarity === 5 ? "Mythic" : rarity === 4 ? "Epic" : "Rare";
  return {
    id: `ws-real-${r.username.toLowerCase().replace(/[^a-z0-9_-]/g, "")}`,
    rarity,
    tier,
    creator: `@${r.username}`,
    title: r.title || "WebSim Creation",
    icon: "\u{1F310}",
    avatar: r.avatar,
    desc: `Featured WebSim creator @${r.username} \u2014 ${r.title || "community creation"}.`
  };
});
var ALL_GACHA = [...GACHA_POOL, ...EXTRA_CREATORS, ...REAL_CARDS];
function avatarUrlFor(itemOrHandle) {
  if (!itemOrHandle) return "";
  if (typeof itemOrHandle === "object" && itemOrHandle.avatar) return itemOrHandle.avatar;
  const raw = typeof itemOrHandle === "string" ? itemOrHandle : itemOrHandle.creator || itemOrHandle.handle || "";
  const clean = raw.replace(/^@/, "").replace(/\.$/, "").trim().toLowerCase();
  return WEBSIM_AVATARS[clean] || "";
}
function avatarHtml(itemOrHandle, fallbackIcon = "\u2728", cls = "ws-avatar") {
  const url = avatarUrlFor(itemOrHandle);
  if (!url) return esc(fallbackIcon);
  return `<img class="${cls}" src="${esc(url)}" alt="" loading="lazy" referrerpolicy="no-referrer" data-fb="${esc(fallbackIcon)}" onerror="this.replaceWith(Object.assign(document.createElement('span'),{textContent:this.dataset.fb||'\u2728'}))">`;
}
var CONTESTS = [
  { id: "awards", title: "Websim Awards Showcase", tag: "Annual Event", sparks: 35, koban: 25, desc: "Submit your favorite remix for the community-voted Websim Awards." },
  { id: "jam72", title: "72-Hour Game Jam", tag: "Timed Sprint", sparks: 35, koban: 25, desc: "Ship a tight, responsive browser game loop in 72 hours." },
  { id: "mv500k", title: "Music Video Contest (500K)", tag: "Music & Visuals", sparks: 40, koban: 30, desc: "Build an audio-reactive music visualizer worthy of the 500k credit pool." },
  { id: "neon", title: "Neon Runner Challenge", tag: "Speedrun", sparks: 30, koban: 20, desc: "High-speed synthwave runner challenge with instant restarts." },
  { id: "halloween", title: "Halloween Challenge", tag: "Seasonal", sparks: 30, koban: 20, desc: "Creepy CRT terminals, haunted desktops, and spooky folklore." },
  { id: "dec25", title: "Holiday Contest 12/25", tag: "Winter Event", sparks: 35, koban: 25, desc: "Festive snowglobes, advent toys, and cozy winter simulations." }
];
var SYNERGIES = [
  { id: "trey-slay", name: "Trey \xD7 SLAY Alliance", req: ["trey-mythic", "slay-mythic"], reward: 100, sparks: 40, desc: "Collect both @Trey6383 & @SLAY 5\u2605 Mythic cards." },
  { id: "founders-trio", name: "Founders' Circle", req: ["rob-sand", "max-sandspiel", "sean-arch"], reward: 150, sparks: 60, desc: "Collect @rob, @maxbittker, and @sean." },
  { id: "arcade-night", name: "Midnight Arcade", req: ["trey-roblox", "bean-arcade", "win95-sim", "peer-pong"], reward: 80, sparks: 35, desc: "Collect 4 classic arcade & OS simulator cards." }
];
function rollGachaCard(bannerId, forceFivePlus = false) {
  const banner = GACHA_BANNERS.find((b) => b.id === bannerId) || GACHA_BANNERS[0];
  const r = Math.random();
  const rarity = forceFivePlus ? r < 0.25 ? 6 : 5 : r < 0.04 ? 6 : r < 0.16 ? 5 : r < 0.4 ? 4 : r < 0.72 ? 3 : 2;
  const bucket = ALL_GACHA.filter((c) => c.rarity === rarity);
  const boosted = bucket.filter((c) => banner.boost.includes(c.id));
  if (boosted.length && Math.random() < 0.55) return boosted[Math.floor(Math.random() * boosted.length)];
  return bucket[Math.floor(Math.random() * bucket.length)] || ALL_GACHA[0];
}
var TERMINAL_CODES = {
  trey6383: { sparks: 40, koban: 30, msg: "Loaded @Trey6383's Sonic 1 JS engine! +40 \u2728, +30 \u{1FA99}" },
  slay: { sparks: 40, koban: 30, msg: "Booted @SLAY's KitsuneOS desktop! +40 \u2728, +30 \u{1FA99}" },
  worldsim: { sparks: 50, koban: 25, msg: "Accessed 2023 WorldSim archive! +50 \u2728, +25 \u{1FA99}" },
  "500k": { sparks: 45, koban: 35, msg: "500K Music Video Contest vault unlocked! +45 \u2728, +35 \u{1FA99}" },
  kitsuneos: { sparks: 40, koban: 30, msg: "KitsuneOS \xD7 Kitsune Reader bridge synced! +40 \u2728, +30 \u{1FA99}" },
  websim2026: { sparks: 60, koban: 50, msg: "Connected to 2026 Websim Agent! +60 \u2728, +50 \u{1FA99}" },
  mrvoid: { sparks: 45, koban: 35, msg: "Entered Mr void's Websim Wiki archive! +45 \u2728, +35 \u{1FA99}" },
  websaken: { sparks: 50, koban: 40, msg: "Joined the Websaken collaborative universe! +50 \u2728, +40 \u{1FA99}" },
  websimwiki: { sparks: 65, koban: 50, msg: "Live Websim Wiki MediaWiki bridge synced! +65 \u2728, +50 \u{1FA99}" },
  fandom: { sparks: 40, koban: 30, msg: "Indexed websim.fandom.com lore vaults! +40 \u2728, +30 \u{1FA99}" },
  viral2026: { sparks: 55, koban: 45, msg: "Viral Studio holographic shader unlocked! +55 \u2728, +45 \u{1FA99}" },
  kitsunev2: { sparks: 70, koban: 60, msg: "Kitsune V2 Overhaul telemetry online! +70 \u2728, +60 \u{1FA99}" }
};
var HALL_OF_FAME = [
  { handle: "@Trey6383", title: "Deltarune 3D & Sonic 1 JS", score: 1200 },
  { handle: "@SLAY", title: "KitsuneOS & AI-pedia", score: 1100 },
  { handle: "@rob", title: "3D Falling Sand & BFDI Sim", score: 900 },
  { handle: "@maxbittker", title: "Creative Web Sandbox", score: 750 },
  { handle: "@sean", title: "WebSim Core Runtime", score: 600 },
  ...REAL_CARDS.slice(0, 8).map((c, idx) => ({
    handle: c.creator,
    title: c.title,
    score: 540 - idx * 45,
    avatar: c.avatar
  }))
];
var ARENA_BOSSES = [
  { id: "502-dragon", name: "The 502 Gateway Dragon", power: 40, sparks: 35, koban: 20, icon: "\u{1F409}", desc: "Breathes upstream timeouts. Easily tamed by a couple of 3\u2605\u20134\u2605 creators." },
  { id: "css-hydra", name: "Legacy CSS Hydra", power: 110, sparks: 55, koban: 35, icon: "\u{1F40D}", desc: "Grows two !important heads for every float you clear." },
  { id: "context-kraken", name: "Infinite Context Kraken", power: 220, sparks: 85, koban: 55, icon: "\u{1F991}", desc: "Tests your 5\u2605 Mythics and ascended WebSim creator deck." },
  { id: "y2k-glitch", name: "Y2K Clockwork Sovereign", power: 400, sparks: 140, koban: 100, icon: "\u{1F47E}", desc: "Ultimate simulation boss. Requires 6\u2605 Legends or Awakened cards!" }
];
function cardPower(card, count = 1, rank = 1) {
  const base = card.rarity * 12;
  return base + (rank - 1) * (card.rarity * 8) + Math.min(5, Math.max(0, count - 1)) * 3;
}
function loadState() {
  try {
    return {
      giftClaimed: false,
      explored: {},
      triviaDone: {},
      rewardsOwned: {},
      gachaOwned: {},
      gachaRank: {},
      gachaPulls: 0,
      pity5: 0,
      synergiesClaimed: {},
      gachaMasterClaimed: false,
      arenaWins: 0,
      vibeCombo: 0,
      contestsEntered: {},
      contestChampClaimed: false,
      codesRedeemed: {},
      top1Claimed: false,
      myRemixes: [],
      checkInDay: "",
      checkInStreak: 0,
      sparks: 0,
      simCount: 0,
      remixCount: 0,
      multiplayer: true,
      ...JSON.parse(localStorage.getItem(STORE_KEY) || "{}")
    };
  } catch {
    return { giftClaimed: false, explored: {}, triviaDone: {}, rewardsOwned: {}, gachaOwned: {}, gachaRank: {}, gachaPulls: 0, pity5: 0, synergiesClaimed: {}, gachaMasterClaimed: false, arenaWins: 0, vibeCombo: 0, myRemixes: [], checkInDay: "", checkInStreak: 0, sparks: 0, simCount: 0, remixCount: 0, multiplayer: true };
  }
}
function saveState(st) {
  try {
    localStorage.setItem(STORE_KEY, JSON.stringify(st));
  } catch {
  }
}
async function render(view) {
  setCrumbs([["WebSim Celebration", "websim"]]);
  const st = loadState();
  let activeSim = SIM_URLS[0];
  let activeRemix = REMIX_APPS[0];
  let lastPulls = [];
  let codexFilter = "all";
  let codexQuery = "";
  let codexLimit = 24;
  let activeBanner = "founders";
  function playWebSimIntro(force = false) {
    const playedKey = "kitsune.wsIntroPlayed.v1";
    try {
      if (!force && sessionStorage.getItem(playedKey)) return;
      sessionStorage.setItem(playedKey, "1");
    } catch {
    }
    if (!force && matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    document.querySelector(".ws-intro-stage")?.remove();
    const featured = ALL_GACHA.filter((c) => !!avatarUrlFor(c));
    const pool = [...featured.slice(0, 42), ...GACHA_POOL.slice(0, 12)];
    const row1 = pool.slice(0, 18);
    const row2 = pool.slice(18, 36);
    const row3 = pool.slice(36, 54);
    const renderRibbon = (list) => {
      const doubled = [...list, ...list];
      return doubled.map((c) => `<div class="ws-intro-chip">
        <span class="ws-intro-chip-av">${avatarHtml(c, c.icon, "ws-avatar ws-avatar-sm")}</span>
        <span><strong>${esc(c.creator)}</strong><small>${esc(c.title)}</small></span>
      </div>`).join("");
    };
    const spotlights = [
      { year: "2023", creator: "@rob", title: "3D Falling Sand & BFDI Sim", url: "https://worldsim.ai/2023-hackathon-spark", icon: "\u23F3", log: "> booting worldsim-inspired hackathon prototype (2023)..." },
      { year: "2023", creator: "@maxbittker", title: "Sandspiel & Creative Web Sandbox", url: "https://websim.ai/@maxbittker/sandspiel", icon: "\u{1F3A8}", log: "> founders online: @rob \xB7 @maxbittker \xB7 @sean" },
      { year: "2024", creator: "@Trey6383", title: "Deltarune 3D & Sonic 1 JS Engine", url: "https://websim.ai/@Trey6383/deltarune-3d", icon: "\u2694\uFE0F", log: "> remixing 2024 viral hits: Deltarune 3D \xB7 Sonic 1 JS \xB7 Modern Roblox" },
      { year: "2024", creator: "@SLAY", title: "KitsuneOS & AI-pedia Desktop", url: "https://websim.ai/@SLAY/kitsune-os", icon: "\u{1F5A5}\uFE0F", log: "> booting KitsuneOS \xB7 Peer-to-Peer Pong \xB7 CRT Guestbook 98" },
      { year: "2025", creator: REAL_CARDS[0]?.creator || "Websim Contest", title: REAL_CARDS[0]?.title || "500K Music Video Contest", url: "https://websim.ai/500k-music-video-contest", icon: "\u{1F3AC}", avatar: REAL_CARDS[0]?.avatar, log: "> loading 500K Music Video Contest \xB7 72h Game Jam \xB7 Websim Awards" },
      { year: "2025", creator: REAL_CARDS[1]?.creator || "Websaken", title: REAL_CARDS[1]?.title || "Websaken Collaborative Universe", url: "https://websim.ai/websim-2.0-studio", icon: "\u{1F300}", avatar: REAL_CARDS[1]?.avatar, log: "> launching WebSim 2.0 Game Editors & Multiplayer Rooms..." },
      { year: "2026", creator: REAL_CARDS[2]?.creator || "Websim Agent", title: REAL_CARDS[2]?.title || "Autonomous Websim Agent", url: "https://kitsune.websim.ai/2026-agent-celebration", icon: "\u{1F680}", avatar: REAL_CARDS[2]?.avatar, log: "> activating 2026 Websim Agent & Kitsune Celebration... 200 OK" }
    ];
    const stage = document.createElement("div");
    stage.className = "ws-intro-stage";
    stage.setAttribute("role", "dialog");
    stage.setAttribute("aria-label", "WebSim Celebration opening animation");
    stage.innerHTML = `
      <canvas class="ws-intro-fx" aria-hidden="true"></canvas>
      <div class="ws-intro-grid" aria-hidden="true"></div>
      <div class="ws-intro-glow" aria-hidden="true"></div>
      <div class="ws-intro-scan" aria-hidden="true"></div>
      <button type="button" class="btn btn-sm ws-intro-skip" id="ws-intro-skip">Skip intro <kbd>Esc</kbd></button>
      <div class="ws-intro-ribbons" aria-hidden="true">
        <div class="ws-intro-ribbon is-left">${renderRibbon(row1)}</div>
        <div class="ws-intro-ribbon is-right">${renderRibbon(row2.length ? row2 : row1)}</div>
        <div class="ws-intro-ribbon is-left is-slow">${renderRibbon(row3.length ? row3 : row1)}</div>
      </div>
      <div class="ws-intro-center">
        <div class="ws-intro-eras">
          <span class="is-on" data-era-idx="0">2023 Spark</span>
          <span data-era-idx="1">2024 Viral Web</span>
          <span data-era-idx="2">2025 WebSim 2.0</span>
          <span data-era-idx="3">2026 Agent</span>
        </div>
        <div class="ws-intro-urlbar mono" id="ws-intro-urlwrap">
          <span class="ws-intro-dot"></span>
          <span id="ws-intro-url">${esc(spotlights[0].url)}</span>
        </div>
        <h2 class="ws-intro-title">2023 \u2192 2026<span>The Imagined Internet</span></h2>
        <div class="ws-intro-spotlight" id="ws-intro-spotlight"></div>
        <p class="ws-intro-sub">Honoring <strong>@rob</strong>, <strong>@maxbittker</strong>, <strong>@sean</strong>, <strong>@Trey6383</strong>, <strong>@SLAY</strong> &amp; ${featured.length}+ community creators</p>
        <div class="ws-intro-log mono" id="ws-intro-log">${esc(spotlights[0].log)}</div>
        <div class="ws-intro-bar"><i id="ws-intro-prog"></i></div>
      </div>`;
    document.body.append(stage);
    const canvas = $(".ws-intro-fx", stage);
    const ctx = canvas?.getContext("2d");
    let rafId = 0;
    const sparks = [];
    const stars = Array.from({ length: 140 }, () => ({
      x: (Math.random() - 0.5) * 2,
      y: (Math.random() - 0.5) * 2,
      z: Math.random(),
      hue: [190, 325, 48][Math.floor(Math.random() * 3)]
    }));
    const resizeFx = () => {
      if (!canvas) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.max(320, innerWidth * dpr);
      canvas.height = Math.max(240, innerHeight * dpr);
      ctx?.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resizeFx();
    window.addEventListener("resize", resizeFx);
    const emitBurst = (cx, cy, count = 28) => {
      for (let i = 0; i < count; i++) {
        const a = Math.PI * 2 * i / count + Math.random() * 0.3;
        const sp = 2 + Math.random() * 6.5;
        sparks.push({
          x: cx,
          y: cy,
          vx: Math.cos(a) * sp,
          vy: Math.sin(a) * sp,
          life: 1,
          r: 1.8 + Math.random() * 2.8,
          hue: [190, 325, 48][i % 3]
        });
      }
    };
    const onMove = (ev) => {
      if (sparks.length < 220) {
        sparks.push({
          x: ev.clientX,
          y: ev.clientY,
          vx: (Math.random() - 0.5) * 2,
          vy: (Math.random() - 0.5) * 2 - 0.5,
          life: 0.85,
          r: 2 + Math.random() * 2,
          hue: 190 + Math.random() * 140
        });
      }
    };
    stage.addEventListener("pointermove", onMove, { passive: true });
    let warpSpeed = 0.016;
    const tickFx = () => {
      if (!ctx || closed) return;
      const w = innerWidth, h = innerHeight;
      ctx.clearRect(0, 0, w, h);
      const cx = w / 2, cy = h / 2;
      for (const s of stars) {
        s.z -= warpSpeed;
        if (s.z <= 0.02) {
          s.z = 1;
          s.x = (Math.random() - 0.5) * 2;
          s.y = (Math.random() - 0.5) * 2;
        }
        const px = cx + s.x / s.z * w * 0.45;
        const py = cy + s.y / s.z * h * 0.45;
        const prevZ = Math.min(1, s.z + warpSpeed * 2.4);
        const ox = cx + s.x / prevZ * w * 0.45;
        const oy = cy + s.y / prevZ * h * 0.45;
        const alpha = Math.min(0.95, (1 - s.z) * 1.1);
        ctx.strokeStyle = `hsla(${s.hue}, 95%, 72%, ${alpha})`;
        ctx.lineWidth = Math.max(1, (1 - s.z) * 2.8);
        ctx.beginPath();
        ctx.moveTo(ox, oy);
        ctx.lineTo(px, py);
        ctx.stroke();
      }
      for (let i = sparks.length - 1; i >= 0; i--) {
        const p = sparks[i];
        p.x += p.vx;
        p.y += p.vy;
        p.vx *= 0.96;
        p.vy *= 0.96;
        p.life -= 0.022;
        if (p.life <= 0) {
          sparks.splice(i, 1);
          continue;
        }
        ctx.fillStyle = `hsla(${p.hue}, 95%, 70%, ${p.life})`;
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r * p.life, 0, Math.PI * 2);
        ctx.fill();
      }
      rafId = requestAnimationFrame(tickFx);
    };
    let closed = false;
    const timers = [];
    const closeIntro = () => {
      if (closed) return;
      closed = true;
      cancelAnimationFrame(rafId);
      timers.forEach(clearTimeout);
      window.removeEventListener("resize", resizeFx);
      document.removeEventListener("keydown", onKey);
      stage.classList.add("is-leaving");
      setTimeout(() => stage.remove(), 450);
    };
    const onKey = (ev) => {
      if (ev.key === "Escape" || ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        closeIntro();
      }
    };
    document.addEventListener("keydown", onKey);
    $("#ws-intro-skip", stage)?.addEventListener("click", closeIntro);
    stage.addEventListener("click", (ev) => {
      if (ev.target === stage) closeIntro();
    });
    rafId = requestAnimationFrame(tickFx);
    emitBurst(innerWidth / 2, innerHeight / 2, 36);
    const urlWrap = $("#ws-intro-urlwrap", stage);
    const urlEl = $("#ws-intro-url", stage);
    const logEl = $("#ws-intro-log", stage);
    const spotEl = $("#ws-intro-spotlight", stage);
    const progEl = $("#ws-intro-prog", stage);
    const eraEls = [...stage.querySelectorAll("[data-era-idx]")];
    requestAnimationFrame(() => {
      if (progEl) progEl.style.width = "100%";
    });
    const showSpotlight = (sp, idx) => {
      if (urlEl) urlEl.textContent = sp.url;
      if (logEl) logEl.textContent = sp.log;
      if (urlWrap) {
        urlWrap.classList.remove("is-flash");
        void urlWrap.offsetWidth;
        urlWrap.classList.add("is-flash");
      }
      if (spotEl) {
        spotEl.innerHTML = `<div class="ws-spot-card">
          <span class="ws-spot-av">${avatarHtml(sp, sp.icon, "ws-avatar")}</span>
          <div class="ws-spot-txt">
            <span class="ws-spot-year mono">${esc(sp.year)}</span>
            <strong>${esc(sp.creator)}</strong>
            <small>${esc(sp.title)}</small>
          </div>
        </div>`;
      }
      const eraIdx = Math.min(3, Math.floor(idx / spotlights.length * 4));
      eraEls.forEach((el, ei) => el.classList.toggle("is-on", ei <= eraIdx));
      if (idx > 0) emitBurst(innerWidth / 2 + (Math.random() - 0.5) * 180, innerHeight / 2 + (Math.random() - 0.5) * 80, 22);
      if (idx === spotlights.length - 1) warpSpeed = 0.032;
    };
    spotlights.forEach((sp, i) => {
      timers.push(setTimeout(() => showSpotlight(sp, i), i * 820));
    });
    timers.push(setTimeout(() => emitBurst(innerWidth / 2, innerHeight / 2, 48), 5500));
    timers.push(setTimeout(closeIntro, 6100));
  }
  const synthSim = (rawUrl) => {
    const clean = String(rawUrl || "").trim() || "https://kitsune.websim.ai/surprise";
    const match = SIM_URLS.find((s) => s.url.toLowerCase() === clean.toLowerCase());
    if (match) return match;
    let h = 0;
    for (const ch of clean) h = h * 31 + ch.charCodeAt(0) >>> 0;
    const host = clean.replace(/^https?:\/\//i, "").split("/")[0] || "imagined.web";
    const palettes = [
      "linear-gradient(135deg, #1b1738, #4b2b63)",
      "linear-gradient(135deg, #102a36, #1f6466)",
      "linear-gradient(135deg, #2d1b24, #70353a)",
      "linear-gradient(135deg, #17233b, #385880)"
    ];
    return {
      url: clean.startsWith("http") ? clean : `https://${clean}`,
      title: `${host} \xB7 Simulated Page`,
      tag: "Imagined Internet \xB7 Live Synthesis",
      bg: palettes[h % palettes.length],
      body: `Rendered from "${esc(clean)}" in the spirit of WebSim's 2024 imagined web browser\u2014where every typed URL became a brand-new interactive playground.`,
      cta: ["Browse Kitsune Originals", "#books/free"]
    };
  };
  const draw = () => {
    const exploredCount = MILESTONES.filter((m) => st.explored[m.id]).length;
    const triviaCount = TRIVIA.filter((_, i) => st.triviaDone[i]).length;
    const checkedInToday = st.checkInDay === today();
    const gachaCount = ALL_GACHA.filter((c) => st.gachaOwned?.[c.id]).length;
    const curBanner = GACHA_BANNERS.find((b) => b.id === activeBanner) || GACHA_BANNERS[0];
    const excessDupes = Object.values(st.gachaOwned || {}).reduce((s, n) => s + Math.max(0, n - 1), 0);
    const totalPower = ALL_GACHA.reduce((sum, c) => {
      const cnt = st.gachaOwned?.[c.id] || 0;
      if (!cnt) return sum;
      return sum + cardPower(c, cnt, st.gachaRank?.[c.id] || 1);
    }, 0);
    const myScore = totalPower + (st.arenaWins || 0) * 25 + (st.remixCount || 0) * 15 + Object.keys(st.contestsEntered || {}).length * 30;
    const board = [...HALL_OF_FAME, { handle: "You (Kitsune)", title: "Celebration Creator", score: myScore, isYou: true }].sort((a, b) => b.score - a.score);
    const myRank = board.findIndex((r) => r.isYou) + 1;
    return view.innerHTML = `
      <div class="ws-page">
        <section class="ws-hero">
          <div class="ws-hero-bg" aria-hidden="true"></div>
          <div class="ws-hero-in">
            <span class="ws-pill">\u2728 Open Event \xB7 WebSim History &amp; Celebration (All Features Open)</span>
            <h1 class="h1">From Hackathon Spark to Imagined Internet</h1>
            <p class="lede">Celebrating WebSim's journey from a 2023 hackathon prototype inspired by WorldSim to a browser-based creator studio powering remixable apps, multiplayer toys, and Kitsune itself.</p>
            <div class="ws-hero-stats">
              <div class="ws-stat"><strong class="mono">${st.sparks}</strong><span>Simulation Sparks</span></div>
              <div class="ws-stat"><strong class="mono">${totalPower}</strong><span>Creator Deck Power</span></div>
              <div class="ws-stat"><strong class="mono">${exploredCount}/${MILESTONES.length}</strong><span>Eras Explored</span></div>
              <div class="ws-stat"><strong class="mono">${triviaCount}/${TRIVIA.length}</strong><span>Trivia Solved</span></div>
            </div>
            <div class="ws-hero-actions">
              <button class="btn btn-accent btn-lg" type="button" id="ws-claim-gift" ${st.giftClaimed ? "disabled" : ""}>
                ${st.giftClaimed ? `${icon("check")} Celebration Gift Claimed` : `${icon("spark")} Claim +150 Koban &amp; +1 Gold Koban`}
              </button>
              <button class="btn btn-lg" type="button" id="ws-vibe-boost">
                \u26A1 Vibe-Code Boost (+5 \u2728 \xB7 ${st.vibeCombo || 0}/10)
              </button>
              <button class="btn btn-lg" type="button" id="ws-checkin" ${checkedInToday ? "disabled" : ""}>
                ${checkedInToday ? `${icon("check")} Checked In (${st.checkInStreak}d)` : `${icon("fire")} Daily Check-In (+25 \u2728, +15 \u{1FA99})`}
              </button>
              <button class="btn btn-lg" type="button" id="ws-open-all">
                \u{1F513} Unlock All ${ALL_GACHA.length} Cards &amp; +1,000 \u2728
              </button>
              <a class="btn btn-lg" href="#world/websim">${icon("atlas")} Enter WebSim Plaza</a>
              <a class="btn btn-lg" href="#wiki/websim-fandom-com">${icon("globe")} Websim Wiki</a>
              <button class="btn btn-lg" type="button" id="ws-replay-intro">${icon("play")} Replay Opening</button>
            </div>
          </div>
        </section>

        <section class="section">
          <div class="wsw-spotlight" id="ws-wiki-bridge">
            <div class="wsw-head">
              <div>
                <span class="eyebrow" style="color:#5ee6ff">Live Bridge \xB7 websim.fandom.com</span>
                <h2 class="h2" style="margin:2px 0 4px">Websim Wiki Explorer</h2>
                <p class="lede" style="margin:0;font-size:13.5px">Search live Websim Wiki articles, browse recent community edits, preview lore inline, or open any page in Kitsune's distraction-free wiki reader (+15 \u2728 per discovery).</p>
              </div>
              <div class="wsw-stats" id="ws-wiki-stats">
                <span class="wsw-stat">\u{1F310} Live MediaWiki API</span>
                <span class="wsw-stat mono">\u{1F4D6} ${st.wikiReads || 0} read</span>
              </div>
            </div>
            <form class="search" id="ws-wiki-form" role="search" style="margin:0">
              ${icon("search")}<input class="field" id="ws-wiki-q" type="search" placeholder="Search Websim Wiki (e.g. Websaken, Creators, Contests, Updates, Models)\u2026">
              <button class="btn btn-accent" type="submit">Search Wiki</button>
            </form>
            <div class="chips">
              ${["Websim Wiki", "Websaken", "Contests", "Updates", "Models", "Creators"].map((topic) => `<button type="button" class="chip" data-ws-wiki-topic="${esc(topic)}">${esc(topic)}</button>`).join("")}
              <button type="button" class="chip" id="ws-wiki-rand">${icon("spark")}Random Article (+15 \u2728)</button>
              <a class="chip" href="#wiki/websim-fandom-com">Open Full Wiki \u2192</a>
            </div>
            <div id="ws-wiki-preview" hidden></div>
            <div id="ws-wiki-results"><p class="muted" style="margin:0">Loading live Websim Wiki recent edits\u2026</p></div>
          </div>
        </section>

        <section class="section">
          <div class="section-head">
            <div><h2 class="h2">WebSim Timeline (2023\u20132026)</h2><p class="lede" style="margin-top:4px">Tap each milestone to explore WebSim's history and earn +25 Simulation Sparks.</p></div>
            <span class="pill">${exploredCount} / ${MILESTONES.length} explored</span>
          </div>
          <div class="ws-timeline">
            ${MILESTONES.map((m) => {
      const done = !!st.explored[m.id];
      return `<article class="panel ws-era${done ? " is-done" : ""}">
                <div class="ws-era-top">
                  <span class="eyebrow">${esc(m.era)}</span>
                  <span class="pill">${done ? "\u2713 Explored" : "+25 Sparks"}</span>
                </div>
                <h3 class="h3">${esc(m.title)}</h3>
                <p class="muted">${esc(m.summary)}</p>
                <button class="btn btn-sm ${done ? "" : "btn-accent"}" type="button" data-ws-era="${esc(m.id)}">
                  ${done ? esc(m.badge) : `Explore milestone (+25 \u2728)`}
                </button>
              </article>`;
    }).join("")}
          </div>
        </section>

        <section class="section">
          <div class="section-head">
            <div><h2 class="h2">Imagined URL Simulator</h2><p class="lede" style="margin-top:4px">A nostalgic tribute to WebSim's 2024 browser\u2014enter any fictional URL or pick a preset.</p></div>
            <span class="pill mono">${st.simCount} simulated</span>
          </div>
          <div class="panel ws-sim">
            <form class="ws-sim-bar" id="ws-sim-form">
              <span class="ws-sim-dots" aria-hidden="true"><i></i><i></i><i></i></span>
              <input class="field mono" id="ws-sim-url" type="text" value="${esc(activeSim.url)}" aria-label="Simulated URL">
              <button class="btn btn-sm btn-accent" type="submit">Simulate</button>
              <button class="btn btn-sm" type="button" id="ws-sim-rand">Surprise URL</button>
            </form>
            <div class="ws-sim-screen" style="background:${activeSim.bg}">
              ${st.multiplayer ? `<div class="ws-mp-cursors" aria-hidden="true"><span class="ws-mp-tag" style="--dx:18%;--dy:16%">@kit_95</span><span class="ws-mp-tag" style="--dx:74%;--dy:24%">@vibe_coder</span><span class="ws-mp-tag" style="--dx:58%;--dy:72%">@neon_fox</span></div>` : ""}
              <span class="ws-sim-tag">${esc(activeSim.tag)}</span>
              <h3>${activeSim.title}</h3>
              <p>${activeSim.body}</p>
              <div class="ws-sim-foot">
                <a class="btn btn-sm btn-accent" href="${esc(activeSim.cta[1])}">${esc(activeSim.cta[0])} ${icon("next")}</a>
                <button type="button" class="btn btn-sm" id="ws-mp-toggle">${st.multiplayer ? "\u{1F465} Multiplayer Pulse: On" : "\u{1F465} Multiplayer Pulse: Off"}</button>
                <div class="ws-sim-presets">
                  ${SIM_URLS.map((s, idx) => `<button type="button" class="chip" data-ws-preset="${idx}">${esc(s.url.replace("https://", ""))}</button>`).join("")}
                </div>
              </div>
            </div>
          </div>
        </section>

        <section class="section">
          <div class="section-head">
            <div><h2 class="h2">Vibe-Coding Remix Studio</h2><p class="lede" style="margin-top:4px">Pick a starter prompt or type your own to remix a live mini-app (+20 Sparks per remix).</p></div>
            <span class="pill mono">${st.remixCount || 0} remixed</span>
          </div>
          <div class="panel ws-remix-box">
            <form class="ws-sim-bar" id="ws-remix-form">
              <input class="field" id="ws-remix-prompt" type="text" value="${esc(activeRemix.prompt)}" aria-label="Vibe-coding prompt">
              <button class="btn btn-sm btn-accent" type="submit">${icon("spark")} Generate &amp; Remix (+20 \u2728)</button>
            </form>
            <div class="ws-remix-body">
              <div class="ws-remix-presets">
                ${REMIX_APPS.map((r) => `<button type="button" class="chip" data-ws-remix-pick="${esc(r.id)}" aria-pressed="${activeRemix.id === r.id}">${esc(r.title)}</button>`).join("")}
              </div>
              <div class="ws-remix-stage">
                <div class="ws-era-top"><strong style="font-size:16px">${esc(activeRemix.title)}</strong><span class="pill">${esc(activeRemix.model)}</span></div>
                ${activeRemix.renderMini()}
              </div>
              ${(st.myRemixes || []).length ? `<div class="ws-my-remixes">
                <span class="eyebrow">Your Recent Remixes</span>
                <div class="ws-remix-feed">${st.myRemixes.map((rm, idx) => `<div class="ws-remix-chip"><strong>${esc(rm.title)}</strong><div style="display:flex;gap:4px"><button type="button" class="btn btn-sm" data-ws-load-remix="${idx}">Load</button><button type="button" class="btn btn-sm btn-ghost" data-ws-del-remix="${idx}" aria-label="Remove remix">\xD7</button></div></div>`).join("")}</div>
              </div>` : ""}
            </div>
          </div>
        </section>

        <section class="section">
          <div class="section-head">
            <div><h2 class="h2">Live WebSim Code Sandbox</h2><p class="lede" style="margin-top:4px">Edit HTML, CSS &amp; JS right in the browser and run it live in a sandboxed WebSim preview (+30 \u2728 on run).</p></div>
            <span class="pill mono">Sandboxed Runtime</span>
          </div>
          <div class="ws-sandbox" id="ws-sandbox">
            <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
              <span class="eyebrow" style="margin-right:4px">Starter Toys:</span>
              <button type="button" class="chip" data-sb-tpl="orbs">\u2728 Neon Gravity Orbs</button>
              <button type="button" class="chip" data-sb-tpl="clock">\u{1F5A5}\uFE0F KitsuneOS '95 Clock</button>
              <button type="button" class="chip" data-sb-tpl="plasma">\u{1F308} Aurora Plasma</button>
              <button type="button" class="chip" data-sb-tpl="clicker">\u{1F98A} Koban Clicker</button>
              <div style="margin-inline-start:auto;display:flex;gap:8px;flex-wrap:wrap">
                <button type="button" class="btn btn-sm" id="ws-sb-export">${icon("download")}Export .html</button>
                <button type="button" class="btn btn-sm btn-accent" id="ws-sb-run">${icon("play")}Run Live (+30 \u2728)</button>
              </div>
            </div>
            <div class="ws-sb-split">
              <div class="ws-sb-code">
                <span class="eyebrow">HTML / CSS / JS Source</span>
                <textarea id="ws-sb-src" spellcheck="false" aria-label="WebSim sandbox HTML source"></textarea>
              </div>
              <div class="ws-sb-frame-wrap">
                <span class="eyebrow">Live Sandboxed Output</span>
                <iframe class="ws-sb-frame" id="ws-sb-frame" sandbox="allow-scripts" title="Live WebSim Sandbox Output"></iframe>
              </div>
            </div>
          </div>
        </section>

        <section class="section">
          <div class="section-head">
            <div><h2 class="h2">WebSim Creator Gacha</h2><p class="lede" style="margin-top:4px">Pull from ${ALL_GACHA.length} creator &amp; milestone cards featuring @Trey6383, @SLAY, @rob, @maxbittker, and 200+ WebSim community creators.</p></div>
            <span class="pill mono">${gachaCount} / ${ALL_GACHA.length} collected \xB7 ${st.gachaPulls || 0} pulls</span>
          </div>
          <div class="panel ws-gacha-banner">
            <div class="ws-banner-tabs" role="tablist" aria-label="Gacha banners">
              ${GACHA_BANNERS.map((b) => `<button type="button" role="tab" class="btn btn-sm ${activeBanner === b.id ? "btn-accent" : ""}" data-ws-banner="${b.id}" aria-selected="${activeBanner === b.id}">${esc(b.name)}</button>`).join("")}
            </div>
            <div class="ws-gacha-head">
              <div>
                <strong>${esc(curBanner.name)} \xB7 ${ALL_GACHA.length} Cards</strong>
                <p class="hint" style="margin:3px 0 0">${esc(curBanner.desc)} \xB7 Pity: <strong class="mono">${st.pity5 || 0}/15</strong> to 5\u2605+ \xB7 6\u2605 Legend (4%)</p>
              </div>
              <div style="display:flex;gap:8px;flex-wrap:wrap">
                <button type="button" class="btn btn-sm btn-accent" data-ws-pull="1">Pull 1\xD7 (${st.sparks >= 25 ? "25 \u2728" : "Open Free"})</button>
                <button type="button" class="btn btn-sm btn-accent" data-ws-pull="5">Pull 5\xD7 (${st.sparks >= 100 ? "100 \u2728" : "Open Free"})</button>
                <button type="button" class="btn btn-sm btn-accent" data-ws-pull="10">Pull 10\xD7 (${st.sparks >= 180 ? "180 \u2728" : "Open Free"})</button>
                ${excessDupes > 0 ? `<button type="button" class="btn btn-sm" id="ws-recycle-dupes">\u267B\uFE0F Recycle ${excessDupes} Dupes (+${excessDupes * 10} \u2728)</button>` : ""}
              </div>
            </div>
            ${lastPulls.length ? `<div class="ws-pull-stage">
              ${lastPulls.map((p) => `<article class="ws-gacha-card r-${p.card.rarity}${p.isNew ? " is-new" : ""}">
                <div class="ws-gc-top"><span class="ws-gc-stars">${"\u2605".repeat(p.card.rarity)}</span><span class="pill">${p.isNew ? "NEW!" : `+${p.dupeKoban} \u{1FA99}`}</span></div>
                <div class="ws-gc-ico" aria-hidden="true">${avatarHtml(p.card, p.card.icon)}</div>
                <small class="mono">${esc(p.card.creator)}</small>
                <strong>${esc(p.card.title)}</strong>
              </article>`).join("")}
            </div>` : ""}
            <div class="ws-synergies">
              ${SYNERGIES.map((syn) => {
      const ready = syn.req.every((id) => (st.gachaOwned?.[id] || 0) > 0);
      const claimed = !!st.synergiesClaimed?.[syn.id];
      return `<div class="ws-syn-card${claimed ? " is-done" : ""}">
                  <div><strong>${esc(syn.name)}</strong><p class="hint" style="margin:2px 0 0">${esc(syn.desc)}</p></div>
                  <button type="button" class="btn btn-sm ${ready && !claimed ? "btn-accent" : ""}" data-ws-syn="${syn.id}" ${!ready || claimed ? "disabled" : ""}>
                    ${claimed ? "\u2713 Claimed" : `Claim +${syn.reward} \u{1FA99} +${syn.sparks} \u2728`}
                  </button>
                </div>`;
    }).join("")}
            </div>
            <div class="px-row" role="group" aria-label="Filter creator codex" style="align-items:center">
              ${[["all", `All (${ALL_GACHA.length})`], ["real", `Real Avatars (${ALL_GACHA.filter((c) => !!avatarUrlFor(c)).length})`], ["owned", `Collected (${gachaCount})`], ["6", "6\u2605 Legend"], ["5", "5\u2605 Mythic"], ["4", "4\u2605 Epic"], ["3", "3\u2605 Rare"], ["2", "2\u2605 Common"]].map(([k, l]) => `<button type="button" class="btn btn-sm ${codexFilter === k ? "btn-accent" : ""}" data-ws-codex="${k}" aria-pressed="${codexFilter === k}">${l}</button>`).join("")}
              <input type="search" class="field" id="ws-codex-q" value="${esc(codexQuery)}" placeholder="Search ${ALL_GACHA.length} creators\u2026" aria-label="Search creator codex" style="max-width:210px;height:34px;font-size:13px;margin-inline-start:auto">
            </div>
            ${(() => {
      const q = codexQuery.trim().toLowerCase();
      const filtered = ALL_GACHA.filter((c) => {
        if (codexFilter === "real" && !avatarUrlFor(c)) return false;
        if (codexFilter === "owned" && !(st.gachaOwned?.[c.id] > 0)) return false;
        if (["2", "3", "4", "5", "6"].includes(codexFilter) && String(c.rarity) !== codexFilter) return false;
        if (q && !`${c.creator} ${c.title} ${c.desc}`.toLowerCase().includes(q)) return false;
        return true;
      });
      const shown = filtered.slice(0, codexLimit);
      return `<div class="ws-codex">
                ${shown.map((c) => {
        const count = st.gachaOwned?.[c.id] || 0;
        const rank = st.gachaRank?.[c.id] || 1;
        const canAscend = count >= 2 && rank < 5;
        return `<article class="ws-gacha-card r-${c.rarity}${count ? " is-owned" : ""}">
                    <div class="ws-gc-top"><span class="ws-gc-stars">${"\u2605".repeat(c.rarity)}</span><span class="mono">${count ? `Lv.${rank} \xB7 \xD7${count}` : "Open"}</span></div>
                    <div class="ws-gc-ico" aria-hidden="true">${avatarHtml(c, c.icon)}</div>
                    <small class="mono">${esc(c.creator)}</small>
                    <strong>${esc(c.title)}</strong>
                    <p class="hint">${esc(c.desc)}</p>
                    <div style="display:flex;gap:8px;flex-wrap:wrap;align-items:center">
                      ${c.avatar ? `<a class="link-btn" href="https://websim.com/${esc(c.creator)}" target="_blank" rel="noopener noreferrer" style="font-size:11.5px">Profile \u2197</a>` : ""}
                      <button type="button" class="link-btn" data-ws-wiki-lookup="${esc(c.creator.replace(/^@/, ""))}" style="font-size:11.5px">\u{1F4D6} Wiki</button>
                    </div>
                    ${canAscend ? `<button type="button" class="btn btn-sm btn-accent" data-ws-ascend="${esc(c.id)}">\u2B06 Ascend (1 Dupe \u2192 +25 \u{1FA99})</button>` : !count ? `<button type="button" class="btn btn-sm btn-accent" data-ws-collect="${esc(c.id)}">+ Collect Card</button>` : ""}
                  </article>`;
      }).join("")}
              </div>
              ${filtered.length > shown.length ? `<div style="text-align:center;margin-top:8px"><button type="button" class="btn btn-sm" id="ws-codex-more">Show more (${filtered.length - shown.length} remaining)</button></div>` : ""}`;
    })()}
          </div>
        </section>

        <section class="section">
          <div class="section-head">
            <div><h2 class="h2">WebSim Contests &amp; Jams Hall</h2><p class="lede" style="margin-top:4px">Enter iconic WebSim community contests and game jams to earn Sparks &amp; Koban. Enter all ${CONTESTS.length} for the Grand Jam Champion bonus!</p></div>
            <span class="pill mono">${CONTESTS.filter((c) => st.contestsEntered?.[c.id]).length} / ${CONTESTS.length} entered</span>
          </div>
          <div class="ws-timeline">
            ${CONTESTS.map((ct) => {
      const done = !!st.contestsEntered?.[ct.id];
      return `<article class="panel ws-era${done ? " is-done" : ""}">
                <div class="ws-era-top"><span class="eyebrow">${esc(ct.tag)}</span><span class="pill">${done ? "\u2713 Entered" : `+${ct.sparks} \u2728 \xB7 +${ct.koban} \u{1FA99}`}</span></div>
                <h3 class="h3">${esc(ct.title)}</h3>
                <p class="muted">${esc(ct.desc)}</p>
                <button type="button" class="btn btn-sm ${done ? "" : "btn-accent"}" data-ws-contest="${esc(ct.id)}" ${done ? "disabled" : ""}>
                  ${done ? "\u2713 Entry Submitted" : "Submit Remix Entry"}
                </button>
              </article>`;
    }).join("")}
          </div>
        </section>

        <section class="section">
          <div class="section-head">
            <div><h2 class="h2">WebSim Remix Arena</h2><p class="lede" style="margin-top:4px">Challenge simulated bosses with your Creator Deck Power (currently <strong class="mono">${totalPower}</strong>) to earn Sparks and Koban.</p></div>
            <span class="pill mono">${st.arenaWins || 0} wins</span>
          </div>
          <div class="ws-timeline">
            ${ARENA_BOSSES.map((b) => {
      const ready = totalPower >= b.power;
      return `<article class="panel ws-era">
                <div class="ws-era-top"><span style="font-size:24px">${b.icon}</span><span class="pill mono">${ready ? `Power: ${b.power} \u2713` : `Rec. Power: ${b.power}`}</span></div>
                <h3 class="h3">${esc(b.name)}</h3>
                <p class="muted">${esc(b.desc)}</p>
                <button type="button" class="btn btn-sm btn-accent" data-ws-boss="${esc(b.id)}">
                  ${ready ? `\u2694\uFE0F Battle (+${b.sparks} \u2728, +${b.koban} \u{1FA99})` : `\u2694\uFE0F Open Challenge (+${b.sparks} \u2728, +${b.koban} \u{1FA99})`}
                </button>
              </article>`;
    }).join("")}
          </div>
        </section>

        <section class="section">
          <div class="section-head">
            <div><h2 class="h2">Simulation Sparks Vault</h2><p class="lede" style="margin-top:4px">Spend the Sparks you earned from exploring WebSim history, remixing, and trivia.</p></div>
            <span class="pill mono">\u2728 ${st.sparks} Sparks</span>
          </div>
          <div class="ws-timeline">
            ${SPARK_REWARDS.map((rw) => {
      const owned = !rw.repeatable && !!st.rewardsOwned?.[rw.id];
      const canAfford = st.sparks >= rw.cost;
      return `<article class="panel ws-era${owned ? " is-done" : ""}">
                <div class="ws-era-top"><strong>${esc(rw.name)}</strong><span class="pill mono">${canAfford ? `${rw.cost} \u2728` : "Open Free"}</span></div>
                <p class="muted">${esc(rw.desc)}</p>
                <button type="button" class="btn btn-sm ${owned ? "" : "btn-accent"}" data-ws-redeem="${esc(rw.id)}" ${owned ? "disabled" : ""}>
                  ${owned ? `\u2713 ${esc(rw.badge)}` : `Redeem (${rw.badge})`}
                </button>
              </article>`;
    }).join("")}
          </div>
        </section>

        <section class="section">
          <div class="section-head">
            <div><h2 class="h2">Playable WebSim Arcade</h2><p class="lede" style="margin-top:4px">Play live tribute mini-games inspired by @rob's Falling Sand, Peer-to-Peer Pong, WebAudio Synths, Websim Wiki Lore, and Prompt-Craft to earn Sparks &amp; Koban.</p></div>
            <span class="pill mono">5 live playable games</span>
          </div>
          <div class="ws-arcade-grid">
            <article class="panel ws-arcade-card">
              <div class="ws-era-top"><strong>\u23F3 Falling Sand Sandbox</strong><span class="pill mono">@rob \xB7 @maxbittker</span></div>
              <div class="ws-sand-tools">
                <button type="button" class="btn btn-sm btn-accent" data-sand-mat="1">Sand</button>
                <button type="button" class="btn btn-sm" data-sand-mat="2">Water</button>
                <button type="button" class="btn btn-sm" data-sand-mat="3">Stone</button>
                <button type="button" class="btn btn-sm" data-sand-mat="4">Fire</button>
                <button type="button" class="btn btn-sm" data-sand-mat="5">Plant</button>
                <button type="button" class="btn btn-sm btn-ghost" id="ws-sand-clear">Clear</button>
              </div>
              <canvas class="ws-arcade-canvas" id="ws-sand-canvas" width="240" height="150" aria-label="Falling Sand physics canvas"></canvas>
              <div class="ws-arcade-foot">
                <small class="muted">Drag to paint live pixel physics</small>
                <button type="button" class="btn btn-sm btn-accent" id="ws-sand-claim">Save Creation (+25 \u2728)</button>
              </div>
            </article>

            <article class="panel ws-arcade-card">
              <div class="ws-era-top"><strong>\u{1F3D3} Neon Peer Pong</strong><span class="pill mono" id="ws-pong-score">0 \u2014 0</span></div>
              <canvas class="ws-arcade-canvas" id="ws-pong-canvas" width="280" height="150" aria-label="Neon Pong canvas"></canvas>
              <div class="ws-arcade-foot">
                <small class="muted">Move pointer over arena \xB7 First to 3 wins</small>
                <button type="button" class="btn btn-sm btn-accent" id="ws-pong-start">Start Match</button>
              </div>
            </article>

            <article class="panel ws-arcade-card">
              <div class="ws-era-top"><strong>\u26A1 Prompt-Craft Speed Typer</strong><span class="pill mono" id="ws-typer-streak">0 cleared</span></div>
              <div class="ws-typer-target mono" id="ws-typer-target">websim.ai/@Trey6383/deltarune-3d</div>
              <input type="text" class="field mono" id="ws-typer-in" placeholder="Type the prompt above\u2026" autocomplete="off" spellcheck="false">
              <div class="ws-arcade-foot">
                <small class="muted" id="ws-typer-msg">Complete a prompt for +20 \u2728 &amp; +15 \u{1FA99}</small>
                <button type="button" class="btn btn-sm" id="ws-typer-next">Skip</button>
              </div>
            </article>

            <article class="panel ws-arcade-card">
              <div class="ws-era-top"><strong>\u{1F3B9} Neon Wave-Synth</strong><span class="pill mono" id="ws-synth-combo">0 notes</span></div>
              <canvas class="ws-synth-vis" id="ws-synth-vis" width="280" height="64" aria-label="Synth waveform visualizer"></canvas>
              <div class="ws-synth-pads" id="ws-synth-pads">
                ${[
      ["C4", 261.63, "#5ee6ff"],
      ["D4", 293.66, "#7a9cff"],
      ["E4", 329.63, "#b682ff"],
      ["G4", 392, "#ff6db8"],
      ["A4", 440, "#ff8b66"],
      ["C5", 523.25, "#ffd86b"],
      ["D5", 587.33, "#6be8a8"],
      ["E5", 659.25, "#5ee6ff"]
    ].map(([note, freq, col]) => `<button type="button" class="ws-synth-pad" data-synth-freq="${freq}" style="--pad-c:${col}">${note}</button>`).join("")}
              </div>
              <div class="ws-arcade-foot">
                <small class="muted">Play 8 notes for +20 \u2728 &amp; +15 \u{1FA99}</small>
                <button type="button" class="btn btn-sm btn-accent" id="ws-synth-arp">\u2728 Auto-Arp</button>
              </div>
            </article>

            <article class="panel ws-arcade-card">
              <div class="ws-era-top"><strong>\u{1F4D6} Wiki Lore Speedrun</strong><span class="pill mono" id="ws-lore-score">${st.wikiReads || 0} explored</span></div>
              <div id="ws-lore-card" style="display:grid;gap:6px;min-height:94px">
                <strong style="font-size:14px">Draw a live Websim Wiki article</strong>
                <p class="muted" style="margin:0;font-size:12px">Pulls a real random page from <code>websim.fandom.com</code>. Read the snippet or jump into the full wiki page for +25 \u2728 &amp; +15 \u{1FA99}!</p>
              </div>
              <div class="ws-arcade-foot">
                <button type="button" class="btn btn-sm btn-accent" id="ws-lore-draw">\u{1F3B2} Draw Random Lore</button>
                <a class="btn btn-sm" id="ws-lore-open" href="#wiki/websim-fandom-com" hidden>Read Full \u2192</a>
              </div>
            </article>
          </div>
        </section>

        <section class="section">
          <div class="section-head">
            <div><h2 class="h2">Top Creators Leaderboard &amp; KitsuneOS Terminal</h2><p class="lede" style="margin-top:4px">Climb the WebSim Hall of Fame (currently <strong class="mono">#${myRank}</strong> with <strong class="mono">${myScore}</strong> pts) or enter secret creator codes in the terminal.</p></div>
            ${myRank === 1 && !st.top1Claimed ? `<button type="button" class="btn btn-sm btn-accent" id="ws-claim-top1">\u{1F451} Claim #1 Reward (+200 \u{1FA99} +1 \u2728Gold)</button>` : `<span class="pill mono">Rank #${myRank} of ${board.length}</span>`}
          </div>
          <div class="ws-two-col">
            <div class="panel ws-board">
              ${board.map((row, idx) => `<div class="ws-board-row${row.isYou ? " is-you" : ""}">
                <span class="mono ws-rank">#${idx + 1}</span>
                <span class="ws-board-av" aria-hidden="true">${avatarHtml(row, row.isYou ? "\u{1F98A}" : "\u{1F464}", "ws-avatar ws-avatar-sm")}</span>
                <div style="min-width:0;flex:1"><strong>${esc(row.handle)}</strong><small class="muted">${esc(row.title)}</small></div>
                <span class="mono pill">${row.score.toLocaleString()} pts</span>
              </div>`).join("")}
            </div>
            <div class="panel ws-term">
              <div class="ws-era-top"><strong class="mono">kitsuneos@websim:~$</strong><span class="pill mono">${Object.keys(st.codesRedeemed || {}).length}/${Object.keys(TERMINAL_CODES).length} codes</span></div>
              <p class="hint" style="margin:0">Try commands: <code class="mono">trey6383</code>, <code class="mono">slay</code>, <code class="mono">worldsim</code>, <code class="mono">500k</code>, <code class="mono">kitsuneos</code>, <code class="mono">websim2026</code></p>
              <form class="ws-sim-bar" id="ws-term-form" style="padding:0;background:none;border:0">
                <input class="field mono" id="ws-term-in" type="text" placeholder="Type a code or 'help'\u2026" aria-label="KitsuneOS terminal command">
                <button type="submit" class="btn btn-sm btn-accent">Run</button>
                <button type="button" class="btn btn-sm" id="ws-term-all">Redeem All</button>
              </form>
              <div class="ws-term-out mono" id="ws-term-out">Ready. Enter a creator code to unlock bonus Sparks &amp; Koban.</div>
            </div>
          </div>
        </section>

        <section class="section">
          <div class="section-head">
            <div><h2 class="h2">WebSim History Trivia</h2><p class="lede" style="margin-top:4px">Answer correctly to earn +30 Koban and +20 Sparks per question.</p></div>
            <span class="pill">${triviaCount} / ${TRIVIA.length} solved</span>
          </div>
          <div class="ws-trivia-grid">
            ${TRIVIA.map((item, qi) => {
      const solved = !!st.triviaDone[qi];
      return `<article class="panel ws-q${solved ? " is-done" : ""}">
                <div class="ws-era-top"><span class="eyebrow">Question ${qi + 1}</span><span class="pill">${solved ? "\u2713 +30 Koban" : "+30 Koban"}</span></div>
                <strong>${esc(item.q)}</strong>
                <div class="ws-q-opts">
                  ${item.opts.map((opt, oi) => `<button type="button" class="btn btn-sm${solved && oi === item.ans ? " btn-accent" : ""}" data-ws-q="${qi}" data-ws-o="${oi}" ${solved ? "disabled" : ""}>${esc(opt)}</button>`).join("")}
                </div>
              </article>`;
    }).join("")}
          </div>
        </section>
      </div>`;
    mountArcade();
  };
  let arcadeStop = () => {
  };
  const TYPER_PROMPTS = [
    "websim.ai/@Trey6383/deltarune-3d",
    "websim.ai/@SLAY/kitsune-os",
    "websim.ai/@rob/3d-falling-sand",
    "websim.ai/@maxbittker/sandspiel",
    "websim.ai/500k-music-video-contest",
    "websim.ai/72h-game-jam",
    "websim.ai/websaken-universe",
    "websim.ai/peer-to-peer-pong",
    "kitsune.websim.ai/2026-agent",
    "worldsim.ai/2023-hackathon"
  ];
  let typerIdx = 0;
  let typerCleared = 0;
  function mountArcade() {
    arcadeStop();
    const stops = [];
    arcadeStop = () => stops.forEach((fn) => {
      try {
        fn();
      } catch {
      }
    });
    const sandCanvas = $("#ws-sand-canvas", view);
    if (sandCanvas) {
      const ctx = sandCanvas.getContext("2d");
      const S = 3, W = 80, H = 50;
      const grid = new Uint8Array(W * H);
      const colors = { 0: "#0c0a18", 1: "#f4c85b", 2: "#42b8ff", 3: "#7c8499", 4: "#ff5a36", 5: "#46d878" };
      let mat = 1, drawing = false, sandRaf = 0;
      for (let x = 32; x < 48; x++) grid[(H - 2) * W + x] = 3;
      for (let x = 35; x < 45; x++) grid[8 * W + x] = 1;
      const paintAt = (ev) => {
        const rect = sandCanvas.getBoundingClientRect();
        const gx = Math.floor((ev.clientX - rect.left) / rect.width * W);
        const gy = Math.floor((ev.clientY - rect.top) / rect.height * H);
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            const nx = gx + dx, ny = gy + dy;
            if (nx >= 0 && nx < W && ny >= 0 && ny < H && dx * dx + dy * dy <= 5) {
              if (mat === 3 || Math.random() < 0.72) grid[ny * W + nx] = mat;
            }
          }
        }
      };
      sandCanvas.addEventListener("pointerdown", (ev) => {
        drawing = true;
        sandCanvas.setPointerCapture(ev.pointerId);
        paintAt(ev);
      });
      sandCanvas.addEventListener("pointermove", (ev) => {
        if (drawing) paintAt(ev);
      });
      sandCanvas.addEventListener("pointerup", () => {
        drawing = false;
      });
      view.querySelectorAll("[data-sand-mat]").forEach((btn) => {
        btn.onclick = () => {
          mat = Number(btn.dataset.sandMat);
          view.querySelectorAll("[data-sand-mat]").forEach((b) => b.classList.toggle("btn-accent", b === btn));
        };
      });
      const clearBtn = $("#ws-sand-clear", view);
      if (clearBtn) clearBtn.onclick = () => grid.fill(0);
      const claimBtn = $("#ws-sand-claim", view);
      if (claimBtn) claimBtn.onclick = () => {
        st.sparks += 25;
        st.remixCount = (st.remixCount || 0) + 1;
        saveState(st);
        toast("Sandbox creation saved! +25 \u2728 Simulation Sparks!");
        draw();
      };
      const stepSand = () => {
        if (!sandCanvas.isConnected) return;
        for (let y = H - 2; y >= 0; y--) {
          const dir = Math.random() < 0.5 ? 1 : -1;
          for (let i = 0; i < W; i++) {
            const x = dir === 1 ? i : W - 1 - i;
            const idx = y * W + x, v = grid[idx];
            if (v === 1) {
              const b = (y + 1) * W + x;
              if (grid[b] === 0 || grid[b] === 2) {
                const tmp = grid[b];
                grid[b] = 1;
                grid[idx] = tmp;
              } else if (x + dir >= 0 && x + dir < W && (grid[b + dir] === 0 || grid[b + dir] === 2)) {
                const tmp = grid[b + dir];
                grid[b + dir] = 1;
                grid[idx] = tmp;
              }
            } else if (v === 2) {
              const b = (y + 1) * W + x;
              if (grid[b] === 0) {
                grid[b] = 2;
                grid[idx] = 0;
              } else if (x + dir >= 0 && x + dir < W && grid[idx + dir] === 0) {
                grid[idx + dir] = 2;
                grid[idx] = 0;
              } else if (x - dir >= 0 && x - dir < W && grid[idx - dir] === 0) {
                grid[idx - dir] = 2;
                grid[idx] = 0;
              }
            } else if (v === 4) {
              if (Math.random() < 0.14) {
                grid[idx] = 0;
                continue;
              }
              if (y > 0 && grid[(y - 1) * W + x] === 0) {
                grid[(y - 1) * W + x] = 4;
                grid[idx] = 0;
              }
              for (const o of [-1, 1, -W, W]) {
                if (grid[idx + o] === 5 && Math.random() < 0.25) grid[idx + o] = 4;
              }
            } else if (v === 5) {
              for (const o of [-1, 1, -W, W]) {
                if (grid[idx + o] === 2 && Math.random() < 0.08) grid[idx + o] = 5;
              }
            }
          }
        }
        ctx.fillStyle = colors[0];
        ctx.fillRect(0, 0, W * S, H * S);
        for (let y = 0; y < H; y++) {
          for (let x = 0; x < W; x++) {
            const v = grid[y * W + x];
            if (!v) continue;
            ctx.fillStyle = v === 4 && Math.random() < 0.4 ? "#ffd84d" : colors[v];
            ctx.fillRect(x * S, y * S, S, S);
          }
        }
        sandRaf = requestAnimationFrame(stepSand);
      };
      sandRaf = requestAnimationFrame(stepSand);
      stops.push(() => cancelAnimationFrame(sandRaf));
    }
    const pongCanvas = $("#ws-pong-canvas", view);
    const pongScoreEl = $("#ws-pong-score", view);
    const pongStart = $("#ws-pong-start", view);
    if (pongCanvas) {
      const ctx = pongCanvas.getContext("2d");
      const PW = 280, PH = 150;
      let running = false, pongRaf = 0, py = 55, ay = 55, bx = 140, by = 75, vx = 2.8, vy = 2.1, ps = 0, as = 0;
      const drawPong = () => {
        ctx.fillStyle = "#080716";
        ctx.fillRect(0, 0, PW, PH);
        ctx.strokeStyle = "rgba(94,230,255,.22)";
        ctx.setLineDash([4, 6]);
        ctx.beginPath();
        ctx.moveTo(PW / 2, 0);
        ctx.lineTo(PW / 2, PH);
        ctx.stroke();
        ctx.setLineDash([]);
        ctx.fillStyle = "#5ee6ff";
        ctx.fillRect(10, py, 6, 36);
        ctx.fillStyle = "#ff9ec4";
        ctx.fillRect(PW - 16, ay, 6, 36);
        ctx.fillStyle = "#ffd84d";
        ctx.beginPath();
        ctx.arc(bx, by, 5, 0, Math.PI * 2);
        ctx.fill();
      };
      drawPong();
      pongCanvas.addEventListener("pointermove", (ev) => {
        const rect = pongCanvas.getBoundingClientRect();
        py = Math.max(4, Math.min(PH - 40, (ev.clientY - rect.top) / rect.height * PH - 18));
      });
      const stepPong = () => {
        if (!running || !pongCanvas.isConnected) return;
        bx += vx;
        by += vy;
        if (by <= 5 || by >= PH - 5) vy *= -1;
        ay += Math.sign(by - (ay + 18)) * 2.15;
        ay = Math.max(4, Math.min(PH - 40, ay));
        if (bx <= 20 && bx >= 10 && by >= py - 4 && by <= py + 40) {
          vx = Math.abs(vx) * 1.04;
          vy += (by - (py + 18)) * 0.06;
        }
        if (bx >= PW - 20 && bx <= PW - 10 && by >= ay - 4 && by <= ay + 40) {
          vx = -Math.abs(vx) * 1.03;
        }
        if (bx < 0) {
          as++;
          bx = PW / 2;
          by = PH / 2;
          vx = 2.8;
          vy = (Math.random() - 0.5) * 3.5;
        }
        if (bx > PW) {
          ps++;
          bx = PW / 2;
          by = PH / 2;
          vx = -2.8;
          vy = (Math.random() - 0.5) * 3.5;
        }
        if (pongScoreEl) pongScoreEl.textContent = `${ps} \u2014 ${as}`;
        drawPong();
        if (ps >= 3 || as >= 3) {
          running = false;
          if (ps >= 3) {
            st.sparks += 35;
            st.arenaWins = (st.arenaWins || 0) + 1;
            saveState(st);
            earnCurrency(25, "WebSim Neon Pong Victory", { silent: true }).catch(() => {
            });
            toast("\u{1F3D3} Pong Victory! +35 \u2728 Sparks & +25 \u{1FA99} Koban!");
            draw();
          } else {
            toast("AI took that round \u2014 click Start Match to rematch!");
          }
          return;
        }
        pongRaf = requestAnimationFrame(stepPong);
      };
      if (pongStart) pongStart.onclick = () => {
        ps = 0;
        as = 0;
        bx = PW / 2;
        by = PH / 2;
        vx = 2.8;
        vy = 2.1;
        running = true;
        if (pongScoreEl) pongScoreEl.textContent = "0 \u2014 0";
        cancelAnimationFrame(pongRaf);
        pongRaf = requestAnimationFrame(stepPong);
      };
      stops.push(() => {
        running = false;
        cancelAnimationFrame(pongRaf);
      });
    }
    const typerTarget = $("#ws-typer-target", view);
    const typerIn = $("#ws-typer-in", view);
    const typerStreak = $("#ws-typer-streak", view);
    const typerMsg = $("#ws-typer-msg", view);
    const typerNext = $("#ws-typer-next", view);
    if (typerTarget && typerIn) {
      const renderTarget = () => {
        typerTarget.textContent = TYPER_PROMPTS[typerIdx % TYPER_PROMPTS.length];
        if (typerStreak) typerStreak.textContent = `${typerCleared} cleared`;
      };
      renderTarget();
      if (typerNext) typerNext.onclick = () => {
        typerIdx++;
        typerIn.value = "";
        renderTarget();
        typerIn.focus();
      };
      typerIn.addEventListener("input", () => {
        const want = TYPER_PROMPTS[typerIdx % TYPER_PROMPTS.length];
        const val = typerIn.value.trim();
        if (val === want) {
          typerCleared++;
          typerIdx++;
          typerIn.value = "";
          st.sparks += 20;
          saveState(st);
          earnCurrency(15, "WebSim Prompt-Craft Typer", { silent: true }).catch(() => {
          });
          if (typerMsg) typerMsg.textContent = `200 OK! +20 \u2728 & +15 \u{1FA99} (Streak: ${typerCleared})`;
          renderTarget();
          const sparkStat = $(".ws-hero-stats .ws-stat strong", view);
          if (sparkStat) sparkStat.textContent = String(st.sparks);
        }
      });
    }
    const synthPads = $("#ws-synth-pads", view);
    const synthVis = $("#ws-synth-vis", view);
    const synthComboEl = $("#ws-synth-combo", view);
    if (synthPads && synthVis) {
      let audioCtx = null, synthNotes = 0, waveAmp = 0, waveFreq = 320, visRaf = 0;
      const vctx = synthVis.getContext("2d");
      const playTone = (freq) => {
        try {
          audioCtx ||= new (window.AudioContext || window.webkitAudioContext)();
          if (audioCtx.state === "suspended") audioCtx.resume();
          const now = audioCtx.currentTime;
          const osc = audioCtx.createOscillator();
          const gain = audioCtx.createGain();
          osc.type = "triangle";
          osc.frequency.setValueAtTime(freq, now);
          gain.gain.setValueAtTime(1e-3, now);
          gain.gain.exponentialRampToValueAtTime(0.18, now + 0.02);
          gain.gain.exponentialRampToValueAtTime(1e-4, now + 0.42);
          osc.connect(gain);
          gain.connect(audioCtx.destination);
          osc.start(now);
          osc.stop(now + 0.44);
        } catch {
        }
        waveAmp = 22;
        waveFreq = freq;
        synthNotes++;
        if (synthComboEl) synthComboEl.textContent = `${synthNotes} notes`;
        if (synthNotes > 0 && synthNotes % 8 === 0) {
          st.sparks += 20;
          saveState(st);
          earnCurrency(15, "WebSim Neon Wave-Synth Jam", { silent: true }).catch(() => {
          });
          toast("\u{1F3B9} Synth Jam Combo! +20 \u2728 Sparks & +15 \u{1FA99} Koban!");
          const sparkStat = $(".ws-hero-stats .ws-stat strong", view);
          if (sparkStat) sparkStat.textContent = String(st.sparks);
        }
      };
      synthPads.querySelectorAll("[data-synth-freq]").forEach((btn) => {
        btn.onclick = () => {
          btn.classList.add("is-hit");
          setTimeout(() => btn.classList.remove("is-hit"), 160);
          playTone(Number(btn.dataset.synthFreq));
        };
      });
      const arpBtn = $("#ws-synth-arp", view);
      let arpTimer = 0;
      if (arpBtn) {
        arpBtn.onclick = () => {
          clearInterval(arpTimer);
          const pads = [...synthPads.querySelectorAll("[data-synth-freq]")];
          let step = 0;
          arpTimer = setInterval(() => {
            if (!synthPads.isConnected || step >= pads.length) {
              clearInterval(arpTimer);
              return;
            }
            pads[step].click();
            step++;
          }, 150);
        };
      }
      let phase = 0;
      const drawWave = () => {
        if (!synthVis.isConnected) return;
        const W = synthVis.width, H = synthVis.height;
        vctx.fillStyle = "#080917";
        vctx.fillRect(0, 0, W, H);
        vctx.strokeStyle = "#5ee6ff";
        vctx.lineWidth = 2;
        vctx.beginPath();
        for (let x = 0; x < W; x += 2) {
          const y = H / 2 + Math.sin(x / W * (waveFreq / 28) + phase) * waveAmp;
          if (x === 0) vctx.moveTo(x, y);
          else vctx.lineTo(x, y);
        }
        vctx.stroke();
        waveAmp *= 0.93;
        phase += 0.18;
        visRaf = requestAnimationFrame(drawWave);
      };
      visRaf = requestAnimationFrame(drawWave);
      stops.push(() => {
        clearInterval(arpTimer);
        cancelAnimationFrame(visRaf);
        try {
          audioCtx?.close();
        } catch {
        }
      });
    }
    const wikiEnc = (s) => encodeURIComponent(s).replace(/%20/g, "_");
    const showWikiPreview = async (title, reward = false) => {
      const box = $("#ws-wiki-preview", view);
      if (!box) return;
      box.hidden = false;
      box.innerHTML = `<div class="wsw-preview"><p class="muted" style="margin:0">Loading \u201C${esc(title)}\u201D from websim.fandom.com\u2026</p></div>`;
      try {
        const p = await wikiPreview(WEBSIM_WIKI, title);
        if (!box.isConnected) return;
        if (reward) {
          st.sparks += 15;
          st.wikiReads = (st.wikiReads || 0) + 1;
          saveState(st);
          const sparkStat = $(".ws-hero-stats .ws-stat strong", view);
          if (sparkStat) sparkStat.textContent = String(st.sparks);
        }
        box.innerHTML = `<div class="wsw-preview">
          <div class="wsw-preview-in">
            ${p?.thumb ? `<img src="${esc(p.thumb)}" alt="" loading="lazy" onerror="this.remove()">` : ""}
            <div style="min-width:0;flex:1;display:grid;gap:6px">
              <div class="ws-era-top"><strong>${esc(p?.title || title)}</strong><span class="pill mono">websim.fandom.com</span></div>
              <p class="muted" style="margin:0;font-size:13px;line-height:1.5">${esc(p?.extract || "Open the full article in Kitsune's distraction-free wiki reader to explore this lore entry.")}</p>
              <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:4px">
                <a class="btn btn-sm btn-accent" href="#wiki/${esc(WEBSIM_WIKI.id)}/${esc(wikiEnc(p?.title || title))}">Read Full Article in Kitsune \u2192</a>
                <button type="button" class="btn btn-sm btn-ghost" id="ws-wiki-close-prev">Dismiss</button>
              </div>
            </div>
          </div>
        </div>`;
        $("#ws-wiki-close-prev", box)?.addEventListener("click", () => {
          box.hidden = true;
        });
      } catch (err) {
        box.innerHTML = `<div class="wsw-preview"><p class="muted" style="margin:0">${esc(err?.message || "Could not load article preview.")}</p></div>`;
      }
    };
    const runWikiSearch = async (query) => {
      const resEl = $("#ws-wiki-results", view);
      if (!resEl) return;
      resEl.innerHTML = `<p class="muted" style="margin:0">Searching Websim Wiki for \u201C${esc(query)}\u201D\u2026</p>`;
      try {
        const d = await wikiSearch(WEBSIM_WIKI, query);
        if (!resEl.isConnected) return;
        if (!d.results.length) {
          resEl.innerHTML = `<p class="muted" style="margin:0">No Websim Wiki articles matched \u201C${esc(query)}\u201D. Try another creator or topic!</p>`;
          return;
        }
        resEl.innerHTML = `<div class="eyebrow" style="margin-bottom:6px">${d.total != null ? d.total.toLocaleString() : d.results.length} live matches on websim.fandom.com</div>
          <div class="wsw-results">${d.results.slice(0, 6).map((r) => `<article class="wsw-art">
            <strong>${esc(r.title)}</strong>
            <p>${esc(r.snippet || "Websim Wiki article")}</p>
            <div class="wsw-art-acts">
              <button type="button" class="btn btn-sm" data-ws-wiki-prev="${esc(r.title)}">Preview</button>
              <a class="btn btn-sm btn-accent" href="#wiki/${esc(WEBSIM_WIKI.id)}/${esc(wikiEnc(r.title))}">Read \u2192</a>
            </div>
          </article>`).join("")}</div>`;
      } catch (err) {
        resEl.innerHTML = `<p class="muted" style="margin:0">${esc(err?.message || "Could not search Websim Wiki right now.")}</p>`;
      }
    };
    const bridge = $("#ws-wiki-bridge", view);
    if (bridge) {
      const statsEl = $("#ws-wiki-stats", bridge);
      const resEl = $("#ws-wiki-results", bridge);
      wikiStats(WEBSIM_WIKI).then((s) => {
        if (!s || !statsEl?.isConnected) return;
        statsEl.innerHTML = `<span class="wsw-stat">\u{1F4C4} ${Number(s.articles || 0).toLocaleString()} articles</span><span class="wsw-stat">\u270F\uFE0F ${Number(s.edits || 0).toLocaleString()} edits</span><span class="wsw-stat mono">\u{1F4D6} ${st.wikiReads || 0} read</span>`;
      }).catch(() => {
      });
      recentChanges(WEBSIM_WIKI, 8).then((rc) => {
        if (!rc?.length || !resEl?.isConnected || resEl.dataset.searched) return;
        const seen = /* @__PURE__ */ new Set();
        const uniq = rc.filter((c) => !seen.has(c.title) && seen.add(c.title)).slice(0, 6);
        resEl.innerHTML = `<div class="eyebrow" style="margin-bottom:6px">Live Recent Community Edits</div>
          <div class="wsw-results">${uniq.map((c) => `<article class="wsw-art">
            <strong>${esc(c.title)}</strong>
            <p>${esc(c.comment || `Edited by ${c.user || "contributor"}`)}</p>
            <div class="wsw-art-acts">
              <button type="button" class="btn btn-sm" data-ws-wiki-prev="${esc(c.title)}">Preview</button>
              <a class="btn btn-sm btn-accent" href="#wiki/${esc(WEBSIM_WIKI.id)}/${esc(wikiEnc(c.title))}">Read \u2192</a>
            </div>
          </article>`).join("")}</div>`;
      }).catch(() => {
        if (resEl?.isConnected && !resEl.dataset.searched) resEl.innerHTML = `<p class="muted" style="margin:0">Search above or click a topic pill to explore websim.fandom.com live.</p>`;
      });
      $("#ws-wiki-form", bridge)?.addEventListener("submit", (e) => {
        e.preventDefault();
        const q = $("#ws-wiki-q", bridge).value.trim();
        if (!q) return;
        resEl.dataset.searched = "1";
        runWikiSearch(q);
      });
      bridge.querySelectorAll("[data-ws-wiki-topic]").forEach((btn) => {
        btn.onclick = () => {
          const topic = btn.dataset.wsWikiTopic;
          $("#ws-wiki-q", bridge).value = topic;
          resEl.dataset.searched = "1";
          runWikiSearch(topic);
        };
      });
      $("#ws-wiki-rand", bridge)?.addEventListener("click", async (e) => {
        const b = e.currentTarget;
        b.disabled = true;
        try {
          const title = await wikiRandom(WEBSIM_WIKI);
          if (title) {
            await showWikiPreview(title, true);
            toast(`Discovered "${title}" on Websim Wiki! +15 \u2728 Sparks!`);
          }
        } catch (err) {
          toast(err?.message || "Couldn't fetch random wiki article.");
        }
        b.disabled = false;
      });
      bridge.addEventListener("click", (e) => {
        const prevBtn = e.target.closest("[data-ws-wiki-prev]");
        if (prevBtn) showWikiPreview(prevBtn.dataset.wsWikiPrev, true);
      });
    }
    const loreDraw = $("#ws-lore-draw", view);
    if (loreDraw) {
      loreDraw.onclick = async () => {
        loreDraw.disabled = true;
        const card = $("#ws-lore-card", view);
        const openA = $("#ws-lore-open", view);
        const scoreEl = $("#ws-lore-score", view);
        if (card) card.innerHTML = `<p class="muted" style="margin:0">Fetching a random page from websim.fandom.com\u2026</p>`;
        try {
          const title = await wikiRandom(WEBSIM_WIKI);
          const p = title ? await wikiPreview(WEBSIM_WIKI, title) : null;
          if (title && card?.isConnected) {
            st.sparks += 25;
            st.wikiReads = (st.wikiReads || 0) + 1;
            saveState(st);
            earnCurrency(15, "WebSim Wiki Lore Speedrun", { silent: true }).catch(() => {
            });
            card.innerHTML = `<strong style="font-size:14.5px">${esc(p?.title || title)}</strong><p class="muted" style="margin:0;font-size:12px;line-height:1.45">${esc((p?.extract || "Live community lore entry from websim.fandom.com.").slice(0, 180))}${(p?.extract || "").length > 180 ? "\u2026" : ""}</p>`;
            if (openA) {
              openA.href = `#wiki/${WEBSIM_WIKI.id}/${wikiEnc(p?.title || title)}`;
              openA.hidden = false;
            }
            if (scoreEl) scoreEl.textContent = `${st.wikiReads} explored`;
            const sparkStat = $(".ws-hero-stats .ws-stat strong", view);
            if (sparkStat) sparkStat.textContent = String(st.sparks);
            toast(`\u{1F4D6} Lore Speedrun: "${p?.title || title}" (+25 \u2728, +15 \u{1FA99})`);
          }
        } catch (err) {
          if (card) card.innerHTML = `<p class="muted" style="margin:0">${esc(err?.message || "Could not reach Websim Wiki.")}</p>`;
        }
        loreDraw.disabled = false;
      };
    }
    view.querySelectorAll("[data-ws-wiki-lookup]").forEach((btn) => {
      btn.onclick = () => {
        const name = btn.dataset.wsWikiLookup;
        const qIn = $("#ws-wiki-q", view);
        const resEl = $("#ws-wiki-results", view);
        if (qIn && resEl) {
          qIn.value = name;
          resEl.dataset.searched = "1";
          runWikiSearch(name);
          $("#ws-wiki-bridge", view)?.scrollIntoView({ behavior: "smooth", block: "start" });
          toast(`Searching Websim Wiki for ${name}\u2026`);
        } else {
          location.hash = `wiki/${WEBSIM_WIKI.id}`;
        }
      };
    });
    const SB_TPLS = {
      orbs: `<!doctype html><style>body{margin:0;overflow:hidden;background:#090b1a;color:#8df0ff;font:600 13px monospace}canvas{display:block;width:100vw;height:100vh}div{position:fixed;top:10px;left:12px;pointer-events:none}</style><div>Click anywhere to spawn neon orbs \u2728</div><canvas id="c"></canvas><script>const c=document.getElementById("c"),g=c.getContext("2d");let W,H,ps=[];const rz=()=>{W=c.width=innerWidth;H=c.height=innerHeight};rz();onresize=rz;const add=(x,y)=>{for(let i=0;i<8;i++)ps.push({x,y,vx:(Math.random()-.5)*6,vy:-Math.random()*5-1,r:4+Math.random()*6,h:Math.random()*360})};add(150,120);onpointerdown=e=>add(e.clientX,e.clientY);(function loop(){g.fillStyle="rgba(9,11,26,.22)";g.fillRect(0,0,W,H);ps.forEach(p=>{p.vy+=.18;p.x+=p.vx;p.y+=p.vy;if(p.y>H-p.r){p.y=H-p.r;p.vy*=-.82}if(p.x<p.r||p.x>W-p.r)p.vx*=-1;g.fillStyle=\`hsl(\${p.h},90%,65%)\`;g.beginPath();g.arc(p.x,p.y,p.r,0,7);g.fill()});ps=ps.slice(-120);requestAnimationFrame(loop)})()<\/script>`,
      clock: `<!doctype html><style>body{margin:0;height:100vh;display:grid;place-items:center;background:#008080;font-family:monospace}.win{width:260px;background:#c0c0c0;border:2px solid #fff;box-shadow:3px 3px 0 #000}.bar{background:#000080;color:#fff;padding:4px 8px;font-weight:700;font-size:12px}.in{padding:18px;text-align:center}.t{font-size:28px;font-weight:700;color:#111;margin-bottom:6px}</style><div class="win"><div class="bar">KitsuneOS '95 \xB7 Clock</div><div class="in"><div class="t" id="t"></div><div>WebSim Sandbox Ready \u{1F98A}</div></div></div><script>setInterval(()=>document.getElementById("t").textContent=new Date().toLocaleTimeString(),200)<\/script>`,
      plasma: `<!doctype html><style>body{margin:0;overflow:hidden;background:#000}canvas{width:100vw;height:100vh;display:block}</style><canvas id="c" width="90" height="60"></canvas><script>const c=document.getElementById("c"),g=c.getContext("2d");let t=0;(function loop(){t+=.05;for(let y=0;y<60;y++)for(let x=0;x<90;x++){const v=Math.sin(x/8+t)+Math.sin(y/6-t)+Math.sin((x+y)/10+t);g.fillStyle=\`hsl(\${(v*60+200)%360},85%,58%)\`;g.fillRect(x,y,1,1)}requestAnimationFrame(loop)})()<\/script>`,
      clicker: `<!doctype html><style>body{margin:0;height:100vh;display:grid;place-items:center;background:radial-gradient(circle at 50% 20%,#2d184d,#0b0d1b);color:#fff;font-family:system-ui;text-align:center}button{font-size:44px;padding:16px 26px;border-radius:20px;border:2px solid #ff9ec4;background:#1e1638;cursor:pointer;transition:transform .1s}button:active{transform:scale(.9)}</style><div><div id="s" style="font-size:28px;font-weight:800;margin-bottom:10px">0 Koban</div><button id="b">\u{1F98A}</button><p style="opacity:.75;font-size:12px">Tap Kit to mine simulated Koban!</p></div><script>let n=0;b.onclick=()=>{n++;s.textContent=n+" Koban"}<\/script>`
    };
    const sbSrc = $("#ws-sb-src", view);
    const sbFrame = $("#ws-sb-frame", view);
    if (sbSrc && sbFrame) {
      sbSrc.value = SB_TPLS.orbs;
      sbFrame.srcdoc = sbSrc.value;
      view.querySelectorAll("[data-sb-tpl]").forEach((btn) => {
        btn.onclick = () => {
          const tpl = SB_TPLS[btn.dataset.sbTpl];
          if (!tpl) return;
          sbSrc.value = tpl;
          sbFrame.srcdoc = tpl;
        };
      });
      $("#ws-sb-run", view)?.addEventListener("click", () => {
        sbFrame.srcdoc = sbSrc.value;
        st.sparks += 30;
        st.remixCount = (st.remixCount || 0) + 1;
        saveState(st);
        const sparkStat = $(".ws-hero-stats .ws-stat strong", view);
        if (sparkStat) sparkStat.textContent = String(st.sparks);
        toast("\u{1F680} WebSim Sandbox executed! +30 \u2728 Sparks!");
      });
      $("#ws-sb-export", view)?.addEventListener("click", () => {
        const blob = new Blob([sbSrc.value], { type: "text/html" });
        const url = URL.createObjectURL(blob);
        const a = document.createElement("a");
        a.href = url;
        a.download = "kitsune-websim-toy.html";
        a.click();
        setTimeout(() => URL.revokeObjectURL(url), 4e3);
        toast("Exported standalone .html toy!");
      });
    }
  }
  draw();
  view.addEventListener("click", async (e) => {
    const giftBtn = e.target.closest("#ws-claim-gift");
    if (giftBtn && !st.giftClaimed) {
      st.giftClaimed = true;
      st.sparks += 100;
      saveState(st);
      await earnCurrency(150, "WebSim Celebration Gift", { silent: true });
      await earnGoldKoban(1, "WebSim Celebration Gift", { silent: true });
      toast("Celebration gift claimed! +150 Koban, +1 Gold Koban & +100 Sparks!");
      return draw();
    }
    if (e.target.closest("#ws-replay-intro")) {
      playWebSimIntro(true);
      return;
    }
    if (e.target.closest("#ws-term-all")) {
      let totalSparks = 0, totalKoban = 0, redeemed = 0;
      st.codesRedeemed ||= {};
      for (const [cmd, hit] of Object.entries(TERMINAL_CODES)) {
        if (!st.codesRedeemed[cmd]) {
          st.codesRedeemed[cmd] = true;
          totalSparks += hit.sparks;
          totalKoban += hit.koban;
          redeemed++;
        }
      }
      if (!redeemed) {
        toast("All terminal codes are already redeemed!");
        return;
      }
      st.sparks += totalSparks;
      saveState(st);
      await earnCurrency(totalKoban, "WebSim All Terminal Codes", { silent: true });
      toast(`Redeemed ${redeemed} codes! +${totalSparks} \u2728 & +${totalKoban} \u{1FA99}!`);
      return draw();
    }
    if (e.target.closest("#ws-open-all")) {
      st.gachaOwned ||= {};
      for (const c of ALL_GACHA) st.gachaOwned[c.id] = Math.max(1, st.gachaOwned[c.id] || 0);
      st.sparks += 1e3;
      saveState(st);
      toast(`Open Event: All ${ALL_GACHA.length} Creator Codex cards unlocked & +1,000 Sparks added!`);
      return draw();
    }
    const collectBtn = e.target.closest("[data-ws-collect]");
    if (collectBtn) {
      const id = collectBtn.dataset.wsCollect;
      const card = ALL_GACHA.find((c) => c.id === id);
      if (card) {
        (st.gachaOwned ||= {})[id] = Math.max(1, st.gachaOwned[id] || 0);
        saveState(st);
        toast(`Collected ${card.title} (${card.creator})!`);
        return draw();
      }
    }
    if (e.target.closest("#ws-vibe-boost")) {
      st.vibeCombo = (st.vibeCombo || 0) + 1;
      let bonus = 5;
      let msg = "+5 Simulation Sparks!";
      if (st.vibeCombo >= 10) {
        st.vibeCombo = 0;
        bonus += 25;
        msg = "\u26A1 10\xD7 VIBE OVERDRIVE! +30 Simulation Sparks!";
      }
      st.sparks += bonus;
      saveState(st);
      toast(msg);
      return draw();
    }
    const ascBtn = e.target.closest("[data-ws-ascend]");
    if (ascBtn) {
      const id = ascBtn.dataset.wsAscend;
      const count = st.gachaOwned?.[id] || 0;
      const rank = st.gachaRank?.[id] || 1;
      if (count >= 2 && rank < 5) {
        st.gachaOwned[id] = count - 1;
        (st.gachaRank ||= {})[id] = rank + 1;
        saveState(st);
        await earnCurrency(25, "WebSim Card Ascension", { silent: true });
        toast(`Card ascended to Lv.${rank + 1}! +25 Koban!`);
        return draw();
      }
    }
    if (e.target.closest("#ws-claim-top1") && !st.top1Claimed) {
      st.top1Claimed = true;
      saveState(st);
      await earnCurrency(200, "WebSim Leaderboard #1", { silent: true });
      await earnGoldKoban(1, "WebSim Leaderboard #1", { silent: true });
      toast("\u{1F451} #1 on the WebSim Hall of Fame! +200 Koban & +1 Gold Koban!");
      return draw();
    }
    const ctBtn = e.target.closest("[data-ws-contest]");
    if (ctBtn) {
      const ct = CONTESTS.find((c) => c.id === ctBtn.dataset.wsContest);
      if (ct && !st.contestsEntered?.[ct.id]) {
        (st.contestsEntered ||= {})[ct.id] = true;
        st.sparks += ct.sparks;
        const allEntered = CONTESTS.every((c) => st.contestsEntered[c.id]);
        let champ = false;
        if (allEntered && !st.contestChampClaimed) {
          st.contestChampClaimed = true;
          champ = true;
        }
        saveState(st);
        await earnCurrency(ct.koban + (champ ? 150 : 0), `WebSim Contest: ${ct.title}`, { silent: true });
        if (champ) await earnGoldKoban(1, "Grand Jam Champion", { silent: true });
        toast(champ ? `\u{1F3C6} GRAND JAM CHAMPION! +${ct.sparks} \u2728, +${ct.koban + 150} \u{1FA99} & +1 Gold Koban!` : `Entered ${ct.title}! +${ct.sparks} \u2728 & +${ct.koban} \u{1FA99}!`);
        return draw();
      }
    }
    const bossBtn = e.target.closest("[data-ws-boss]");
    if (bossBtn) {
      const boss = ARENA_BOSSES.find((b) => b.id === bossBtn.dataset.wsBoss);
      if (boss) {
        st.sparks += boss.sparks;
        st.arenaWins = (st.arenaWins || 0) + 1;
        saveState(st);
        await earnCurrency(boss.koban, `WebSim Arena: ${boss.name}`, { silent: true });
        toast(`Victory over ${boss.name}! +${boss.sparks} Sparks & +${boss.koban} Koban!`);
        return draw();
      }
    }
    if (e.target.closest("#ws-checkin") && st.checkInDay !== today()) {
      const yest = new Date(Date.now() - 864e5).toISOString().slice(0, 10);
      st.checkInStreak = st.checkInDay === yest ? (st.checkInStreak || 0) + 1 : 1;
      st.checkInDay = today();
      st.sparks += 25;
      saveState(st);
      await earnCurrency(15, "WebSim Daily Check-In", { silent: true });
      toast(`Checked in! Day ${st.checkInStreak} \xB7 +25 Sparks & +15 Koban!`);
      return draw();
    }
    const eraBtn = e.target.closest("[data-ws-era]");
    if (eraBtn) {
      const id = eraBtn.dataset.wsEra;
      if (!st.explored[id]) {
        st.explored[id] = true;
        st.sparks += 25;
        const allDone = MILESTONES.every((m) => st.explored[m.id]);
        saveState(st);
        if (allDone) {
          await earnCurrency(100, "WebSim Timeline Complete", { silent: true });
          toast("All 5 WebSim eras explored! Bonus +100 Koban!");
        } else {
          toast("Milestone explored! +25 Simulation Sparks");
        }
        return draw();
      }
    }
    const presetBtn = e.target.closest("[data-ws-preset]");
    if (presetBtn) {
      activeSim = SIM_URLS[Number(presetBtn.dataset.wsPreset)] || SIM_URLS[0];
      st.simCount++;
      saveState(st);
      return draw();
    }
    const randBtn = e.target.closest("#ws-sim-rand");
    if (randBtn) {
      const next = SIM_URLS[(SIM_URLS.indexOf(activeSim) + 1) % SIM_URLS.length];
      activeSim = next;
      st.simCount++;
      saveState(st);
      return draw();
    }
    if (e.target.closest("#ws-mp-toggle")) {
      st.multiplayer = !st.multiplayer;
      saveState(st);
      return draw();
    }
    const rPick = e.target.closest("[data-ws-remix-pick]");
    if (rPick) {
      activeRemix = REMIX_APPS.find((r) => r.id === rPick.dataset.wsRemixPick) || REMIX_APPS[0];
      return draw();
    }
    const loadRm = e.target.closest("[data-ws-load-remix]");
    if (loadRm) {
      const rm = st.myRemixes?.[Number(loadRm.dataset.wsLoadRemix)];
      if (rm) {
        activeRemix = {
          id: "saved-" + Date.now(),
          prompt: rm.prompt,
          title: rm.title,
          model: "Websim Agent \xB7 Saved Remix",
          renderMini: () => `<div class="ws-mini-tama"><div class="ws-mini-fox" aria-hidden="true">\u26A1</div><p class="mono" style="margin:0;font-size:12px">Remixed from: "${esc(rm.prompt)}"</p><button type="button" class="btn btn-sm btn-accent" data-ws-mini-act="Remix sparkles! \u2728">Test remix \u2728</button></div>`
        };
        return draw();
      }
    }
    const delRm = e.target.closest("[data-ws-del-remix]");
    if (delRm) {
      st.myRemixes = (st.myRemixes || []).filter((_, i) => i !== Number(delRm.dataset.wsDelRemix));
      saveState(st);
      return draw();
    }
    const miniAct = e.target.closest("[data-ws-mini-act]");
    if (miniAct) {
      toast(miniAct.dataset.wsMiniAct);
      return;
    }
    if (e.target.closest("[data-ws-mini-oracle]")) {
      const fortunes = ["Cozy slice-of-life manga tonight.", "A forgotten public-domain mystery awaits.", "Listen to 15 minutes of an audiobook under warm light.", "Explore Moonwake Bay in Kitsune World."];
      const out = $("#ws-oracle-out", view);
      if (out) out.textContent = fortunes[Math.floor(Math.random() * fortunes.length)];
      return;
    }
    const bannerBtn = e.target.closest("[data-ws-banner]");
    if (bannerBtn) {
      activeBanner = bannerBtn.dataset.wsBanner;
      return draw();
    }
    if (e.target.closest("#ws-recycle-dupes")) {
      let recycled = 0;
      for (const k of Object.keys(st.gachaOwned || {})) {
        if (st.gachaOwned[k] > 1) {
          recycled += st.gachaOwned[k] - 1;
          st.gachaOwned[k] = 1;
        }
      }
      if (recycled > 0) {
        st.sparks += recycled * 10;
        saveState(st);
        toast(`Recycled ${recycled} duplicates into +${recycled * 10} Sparks!`);
        return draw();
      }
    }
    const synBtn = e.target.closest("[data-ws-syn]");
    if (synBtn) {
      const syn = SYNERGIES.find((s) => s.id === synBtn.dataset.wsSyn);
      if (syn && !st.synergiesClaimed?.[syn.id] && syn.req.every((id) => (st.gachaOwned?.[id] || 0) > 0)) {
        (st.synergiesClaimed ||= {})[syn.id] = true;
        st.sparks += syn.sparks;
        saveState(st);
        await earnCurrency(syn.reward, `WebSim Synergy: ${syn.name}`, { silent: true });
        toast(`Synergy unlocked: ${syn.name}! +${syn.reward} Koban & +${syn.sparks} Sparks!`);
        return draw();
      }
    }
    const codexBtn = e.target.closest("[data-ws-codex]");
    if (codexBtn) {
      codexFilter = codexBtn.dataset.wsCodex;
      codexLimit = 24;
      return draw();
    }
    if (e.target.closest("#ws-codex-more")) {
      codexLimit += 36;
      return draw();
    }
    const pullBtn = e.target.closest("[data-ws-pull]");
    if (pullBtn) {
      const count = Number(pullBtn.dataset.wsPull);
      const cost = count === 10 ? 180 : count === 5 ? 100 : 25;
      st.sparks = Math.max(0, st.sparks - cost);
      st.gachaPulls = (st.gachaPulls || 0) + count;
      st.gachaOwned ||= {};
      const pulls = [];
      let dupeKobanTotal = 0;
      let hasFourPlus = false;
      for (let i = 0; i < count; i++) {
        st.pity5 = (st.pity5 || 0) + 1;
        const pityHit = st.pity5 >= 15;
        let card = rollGachaCard(activeBanner, pityHit);
        if (count === 10 && i === 9 && !hasFourPlus && card.rarity < 4) {
          const high = ALL_GACHA.filter((c) => c.rarity >= 4);
          card = high[Math.floor(Math.random() * high.length)] || card;
        }
        if (card.rarity >= 5) st.pity5 = 0;
        if (card.rarity >= 4) hasFourPlus = true;
        const prev = st.gachaOwned[card.id] || 0;
        st.gachaOwned[card.id] = prev + 1;
        const dupeKoban = prev > 0 ? card.rarity === 6 ? 60 : card.rarity === 5 ? 40 : card.rarity === 4 ? 25 : 15 : 0;
        dupeKobanTotal += dupeKoban;
        pulls.push({ card, isNew: prev === 0, dupeKoban });
      }
      lastPulls = pulls;
      const allCollected = ALL_GACHA.every((c) => (st.gachaOwned[c.id] || 0) > 0);
      let masterBonus = false;
      if (allCollected && !st.gachaMasterClaimed) {
        st.gachaMasterClaimed = true;
        masterBonus = true;
      }
      saveState(st);
      if (dupeKobanTotal > 0) await earnCurrency(dupeKobanTotal, "WebSim Gacha Duplicates", { silent: true });
      if (masterBonus) {
        await earnCurrency(200, "WebSim Creator Codex Complete", { silent: true });
        await earnGoldKoban(2, "WebSim Creator Codex Complete", { silent: true });
        toast("Codex Complete! +200 Koban & +2 Gold Koban!");
      } else {
        const best = Math.max(...pulls.map((p) => p.card.rarity));
        toast(`Pulled ${count}\xD7!${best === 6 ? " \u{1F31F} LEGEND 6\u2605!" : best === 5 ? " \u2728 MYTHIC 5\u2605!" : ""}${dupeKobanTotal ? ` (+${dupeKobanTotal} Koban from dupes)` : ""}`);
      }
      return draw();
    }
    const redeemBtn = e.target.closest("[data-ws-redeem]");
    if (redeemBtn) {
      const rw = SPARK_REWARDS.find((r) => r.id === redeemBtn.dataset.wsRedeem);
      if (!rw) return;
      if (!rw.repeatable && st.rewardsOwned?.[rw.id]) return;
      st.sparks = Math.max(0, st.sparks - rw.cost);
      if (!rw.repeatable) (st.rewardsOwned ||= {})[rw.id] = true;
      saveState(st);
      if (rw.id === "koban-pack") await earnCurrency(75, "WebSim Sparks Exchange", { silent: true });
      if (rw.id === "gold-synth") await earnGoldKoban(1, "WebSim Gold Synthesizer", { silent: true });
      toast(`Redeemed ${rw.name}! (${rw.badge})`);
      return draw();
    }
    const qBtn = e.target.closest("[data-ws-q]");
    if (qBtn) {
      const qi = Number(qBtn.dataset.wsQ), oi = Number(qBtn.dataset.wsO);
      if (st.triviaDone[qi]) return;
      if (TRIVIA[qi].ans === oi) {
        st.triviaDone[qi] = true;
        st.sparks += 20;
        saveState(st);
        await earnCurrency(30, "WebSim Trivia", { silent: true });
        toast("Correct! +30 Koban & +20 Sparks!");
        return draw();
      } else {
        toast("Not quite\u2014check the WebSim Timeline above for a hint!");
      }
    }
  });
  view.addEventListener("input", (e) => {
    if (e.target.id === "ws-codex-q") {
      codexQuery = e.target.value;
      codexLimit = 24;
      const pos = e.target.selectionStart;
      draw();
      const next = $("#ws-codex-q", view);
      if (next) {
        next.focus();
        next.setSelectionRange(pos, pos);
      }
    }
  });
  view.addEventListener("submit", (e) => {
    const form = e.target.closest("#ws-sim-form");
    if (form) {
      e.preventDefault();
      const val = $("#ws-sim-url", view)?.value;
      activeSim = synthSim(val);
      st.simCount++;
      saveState(st);
      return draw();
    }
    const rForm = e.target.closest("#ws-remix-form");
    if (rForm) {
      e.preventDefault();
      const p = ($("#ws-remix-prompt", view)?.value || "").trim() || "Custom WebSim Remix";
      const match = REMIX_APPS.find((r) => r.prompt.toLowerCase() === p.toLowerCase());
      activeRemix = match || {
        id: "custom-" + Date.now(),
        prompt: p,
        title: p.slice(0, 34) + (p.length > 34 ? "\u2026" : ""),
        model: "Websim Agent \xB7 Custom Remix",
        renderMini: () => `<div class="ws-mini-tama"><div class="ws-mini-fox" aria-hidden="true">\u26A1</div><p class="mono" style="margin:0;font-size:12px">Remixed from: "${esc(p)}"</p><button type="button" class="btn btn-sm btn-accent" data-ws-mini-act="Remix sparkles! \u2728">Test remix \u2728</button></div>`
      };
      st.remixCount = (st.remixCount || 0) + 1;
      st.sparks += 20;
      st.myRemixes = [{ title: activeRemix.title, prompt: p }, ...st.myRemixes || []].slice(0, 6);
      saveState(st);
      toast("Remixed! +20 Simulation Sparks");
      return draw();
    }
    const tForm = e.target.closest("#ws-term-form");
    if (tForm) {
      e.preventDefault();
      const cmd = ($("#ws-term-in", view)?.value || "").trim().toLowerCase();
      const out = $("#ws-term-out", view);
      if (cmd === "help") {
        if (out) out.textContent = "Codes: trey6383, slay, worldsim, 500k, kitsuneos, websim2026";
        return;
      }
      const hit = TERMINAL_CODES[cmd];
      if (!hit) {
        if (out) out.textContent = `Unknown command "${cmd}". Type 'help' for codes.`;
        return;
      }
      if (st.codesRedeemed?.[cmd]) {
        if (out) out.textContent = `Code "${cmd}" already redeemed.`;
        return;
      }
      (st.codesRedeemed ||= {})[cmd] = true;
      st.sparks += hit.sparks;
      saveState(st);
      earnCurrency(hit.koban, `WebSim Code: ${cmd}`, { silent: true }).catch(() => {
      });
      toast(hit.msg);
      draw();
    }
  });
  playWebSimIntro(false);
}
export {
  render
};
