import { $, $$, esc, icon, toast, fmtBytes, confirmBox, getJSZip, plural, modal } from "../util.js";
import { mountTabs } from "./settingtabs.js";
import { settings, saveSettings, ACCENTS, DEFAULT_SETTINGS, lib, idb, kvFlush, loadLibrary, kvGet, kvSet } from "../store.js";
import { setCrumbs, showShortcuts } from "../main.js";
import { WALLPAPER_PRESETS, applyWallpaper } from "../wallpapers.js";

const imageChoices = WALLPAPER_PRESETS;
const iconChoices = ["default","fox","moon","sakura","star","book","cat","torii","tea","crystal","lantern","koi","kitsune","cloud","mushroom","bell","wave","plum","tanuki","leaf","foxmask","crane","sun","planet","mask","potion","scroll","mountain","panda","gem","sword","key","lanternfish","fan","orb","cherry","pine","bunny","comet","turtle","flower","inkstone","acorn","lanterns","whale","peony","firefly","bellflower","starfish","origami-fox","crescent","teapot","ribbon","pinecone","tengu","lanterncat","maneki","shrinebell","firewheel","swan","catbus","moonrabbit","sakura-crest","bookfox","lucky-koi","moth","fox-tail","maneki-paw","bluejay","moon-cake","brush","tidepool","windchime","tsubaki","foxbell","paperboat","firework","acornfox","red-panda","lantern-moth","fox-knot","moon-shell","hummingbird","taiko","tanuki-mask","fox-lantern","sakura-rain","crane-fan","koi-wave","paper-star","foxglove","paper-crane","copper-kettle","rain-cloud","moss-bell","moon-moth","plum-branch","star-compass","coral-shell","tea-whisk","snow-owl","lantern-boat","tea-moon","silver-koi","foxglove-bud","rainy-window","tiny-torii","plum-star","blue-crane","lantern-berry","moon-petal","river-otter","tea-cup","paper-lantern","violet-comet","pearl-crane","tiny-mushroom","cloud-koi","mossy-fox","starlight-orbit","sakura-teapot","crane-cloud","coral-lantern","jade-turtle","moonlit-bell","berry-moth","teal-kingfisher","maple-acorn","moonlit-shrine","soda-star","wisteria-wing","red-camellia","paper-kitsune","cloudberry-bell","rain-lily","emberglass","blue-heron","persimmon","moonwell","wisteria-river","citrus-tea","rooftop-star","koi-morning","cedar-lantern","foxglove-book","tidal-moon","maple-steam","seafoam-house","saffron-tram","mist-harbor","plum-bridge","origami-sea","snowbell","copper-koi","moon-pavilion","jade-rain","velvet-rose","cloudberry-hill","obsidian-falls","sakura-ferry","amber-clock","mint-studio","starling-scope","coral-globe","rainbow-koi","midnight-apoth","sakura-snow","copper-canal","lavender-radio","moss-library","blue-planet","peach-market","fern-frost","kintsugi-night"];
const studioPresets = [
  { id: "sakura-evening", name: "Sakura evening", wallpaper: "sakura", favicon: "sakura" },
  { id: "lantern-market", name: "Lantern market", wallpaper: "nightmarket", favicon: "lantern" },
  { id: "moon-garden", name: "Moon garden", wallpaper: "moonflowers", favicon: "moon" },
  { id: "deep-orbit", name: "Deep orbit", wallpaper: "deep-space", favicon: "star-compass" },
  { id: "matcha-pond", name: "Matcha pond", wallpaper: "matcha", favicon: "koi" },
  { id: "quiet-snow", name: "Quiet snowfall", wallpaper: "quiet-snow", favicon: "blue-crane" },
  { id: "copper-dusk", name: "Copper dusk", wallpaper: "copper", favicon: "moonlit-bell" },
  { id: "wisteria-night", name: "Wisteria night", wallpaper: "wisteria", favicon: "tengu" },
];
function mountImageChoices(root) {
  if (!root) return;
  const current = () => settings.wallpaper || "";
  const currentWallPreview = () => { const preset=imageChoices.find(([id])=>id===current()); if (preset) return preset[2]; if (current().startsWith("saved:")) { const saved=(settings.savedWallpapers||[]).find((item)=>item.id===current().slice(6)); if (saved) return `center/cover url("${saved.data}")`; } if (current().startsWith("custom:")) return `center/cover url("${current().slice(7)}")`; return "var(--surface)"; };
  const fav = () => settings.faviconChoice || "default";
  const favoriteIcons = () => new Set(settings.favoriteIcons || []);
  const favoriteBackgrounds = () => new Set(settings.favoriteBackgrounds || []);
  let wallSearch = "", wallCategory = "all", wallSort = "gallery", wallLimit = 60;
  let iconSearch = "", iconCategory = "all", iconSort = "gallery";
  const wallGroup = (name) => { const n=name.toLowerCase(); if (/coast|cove|bay|sea|marina|tide|reef|ocean|beach|shore|harbor|ferry|lighthouse|waterfront|driftwood|canal|riverbank|waterfall|salt.flat/.test(n)) return "coast"; if (/city|street|station|rooftop|alley|arcade|market|train|tram|cafe|café|bookshop|terminal|observatory|bazaar|depot|courier/.test(n)) return "urban"; if (/forest|garden|grove|river|bamboo|moss|jade|orchid|maple|meadow|pond|greenhouse|orchard|cottage|fern|glen|marsh|cedar|wildflower|lily.pad/.test(n)) return "nature"; if (/night|moon|star|dusk|midnight|aurora|firefly|lantern|space|velvet|blue.hour|planetarium|starlight/.test(n)) return "night"; if (/paper|washi|ink|manga|comic|origami|tatami|library|tea|candle|scroll|postcard|stationery|almanac|book|porcelain/.test(n)) return "paper"; if (/rose|sakura|plum|peach|strawberry|candy|marshmallow|lilac|lavender|pearl|opal|cloud|flower|hydrangea|berry/.test(n)) return "soft"; return "color"; };
  const wallChoices = () => { const q=wallSearch.trim().toLowerCase(), favorites=favoriteBackgrounds(); return [...imageChoices].filter(([id,name])=>(!q||name.toLowerCase().includes(q))&&(wallCategory==="favorites"?favorites.has(id):wallCategory==="all"||wallGroup(name)===wallCategory)).sort((a,b)=>wallSort==="favorites"?Number(favorites.has(b[0]))-Number(favorites.has(a[0])):wallSort==="recent"?((settings.recentWallpapers||[]).indexOf(a[0])<0?999:(settings.recentWallpapers||[]).indexOf(a[0]))-((settings.recentWallpapers||[]).indexOf(b[0])<0?999:(settings.recentWallpapers||[]).indexOf(b[0])):0); };
  const filterWallcards = () => { const q=wallSearch.trim().toLowerCase(), favorites=favoriteBackgrounds(); root.querySelectorAll("[data-wall-item]").forEach((el) => { el.hidden=(!el.dataset.wallItem.includes(q)) || (wallCategory==="favorites" ? !favorites.has(el.dataset.wall) : wallCategory!=="all" && el.dataset.wallGroup!==wallCategory); }); };
  const iconGroup = (id) => /fox|cat|koi|tanuki|crane|panda|bunny|whale|turtle|swan|fish|jay|moth/.test(id) ? "creatures" : /sakura|plum|leaf|flower|peony|pine|acorn|bellflower|firefly|cherry|pinecone/.test(id) ? "nature" : /moon|star|sun|planet|comet|crescent|orb/.test(id) ? "sky" : "symbols";
  const filterIconcards = () => { const q=iconSearch.trim().toLowerCase(), favorites=favoriteIcons(); root.querySelectorAll("[data-icon-item]").forEach((el) => { el.hidden=(!el.dataset.iconItem.includes(q)) || (iconCategory==="favorites" ? !favorites.has(el.dataset.iconItem) : iconCategory!=="all" && el.dataset.iconGroup!==iconCategory); }); };
  const render = (restoreFocus = false) => {
    const active=restoreFocus?document.activeElement:null; const focusSelector=active?.matches?.("[data-wall-search]")?"[data-wall-search]":active?.matches?.("[data-wall-category]")?"[data-wall-category]":active?.matches?.("[data-wall-sort]")?"[data-wall-sort]":active?.matches?.("[data-icon-search]")?"[data-icon-search]":active?.matches?.("[data-icon-category]")?"[data-icon-category]":active?.matches?.("[data-icon-sort]")?"[data-icon-sort]":null; const selectionStart=active?.selectionStart, selectionEnd=active?.selectionEnd;
    root.innerHTML = `<div class="muted" style="font-size:12px;margin:0 0 7px">Background gallery · ${imageChoices.length} designs${current()?` · Selected: ${imageChoices.find(([id])=>id===current())?.[1]||((settings.savedWallpapers||[]).find((item)=>`saved:${item.id}`===current())?.name)||"Custom background"}`:""}</div><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(118px,1fr));gap:8px">${wallChoices().slice(0,wallLimit).map(([id,name,bg]) => `<div data-wall-item="${name.toLowerCase()}" data-wall-group="${wallGroup(name)}" data-wall="${id}" style="position:relative;border:2px solid ${current() === id ? "var(--accent)" : "var(--line)"};border-radius:10px;overflow:hidden"><button type="button" data-wall-select="${id}" aria-pressed="${current() === id}" style="display:block;width:100%;min-width:0;padding:0;border:0;background:var(--surface);color:var(--ink);text-align:left"><span style="display:block;height:58px;background:${bg}"></span><span style="display:block;padding:6px 8px;font-size:12px">${name}</span></button><button type="button" data-wall-fav="${id}" aria-pressed="${favoriteBackgrounds().has(id)}" aria-label="${favoriteBackgrounds().has(id) ? "Remove" : "Add"} ${name} ${favoriteBackgrounds().has(id) ? "from" : "to"} favorites" title="${favoriteBackgrounds().has(id) ? "Remove from" : "Add to"} favorites" style="position:absolute;top:4px;right:4px;width:28px;height:28px;border:0;border-radius:50%;background:var(--surface);color:${favoriteBackgrounds().has(id) ? "#d58a18" : "var(--ink)"};box-shadow:var(--shadow-1)">${favoriteBackgrounds().has(id) ? "★" : "☆"}</button></div>`).join("")}</div>${wallChoices().length>wallLimit?`<div style="text-align:center;margin:10px 0"><button class="btn btn-sm" type="button" data-wall-more>Load more backgrounds (${wallChoices().length-wallLimit} remaining)</button></div>`:""}<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px"><button class="btn btn-sm" type="button" data-wall="">Clear background</button><button class="btn btn-sm" type="button" data-wall-step="-1" aria-label="Previous background" aria-keyshortcuts="ArrowLeft">Previous</button><button class="btn btn-sm" type="button" data-wall-step="1" aria-label="Next background" aria-keyshortcuts="ArrowRight">Next</button><button class="btn btn-sm" type="button" data-wall-random>Surprise me</button><button class="btn btn-sm" type="button" data-wall-favorite-random>Shuffle favorites</button><button class="btn btn-sm" type="button" data-wall-daily>Today’s background</button><span aria-label="Current background preview" title="${imageChoices.find(([id])=>id===current())?.[1]||"Custom or uploaded background"}" style="display:inline-flex;align-items:center;gap:6px;padding:3px 8px;border:1px solid var(--line);border-radius:8px;font-size:12px"><span aria-hidden="true" style="width:30px;height:22px;border-radius:5px;background:${currentWallPreview()}"></span>${imageChoices.find(([id])=>id===current())?.[1]||"Custom background"}</span><label class="btn btn-sm" style="position:relative;overflow:hidden">Upload background<input type="file" data-upload="wall" accept="image/*" multiple style="position:absolute;inset:0;opacity:0;cursor:pointer"></label><label class="muted" style="font-size:12px;display:flex;align-items:center;gap:5px">Image fit<select class="field" data-wall-fit style="width:auto;padding:5px"><option value="cover" ${settings.wallpaperFit !== "contain" ? "selected" : ""}>Fill screen</option><option value="contain" ${settings.wallpaperFit === "contain" ? "selected" : ""}>Show full image</option></select></label><label class="muted" style="font-size:12px;display:flex;align-items:center;gap:5px">Position<select class="field" data-wall-pos style="width:auto;padding:5px"><option value="center" ${!settings.wallpaperPosition || settings.wallpaperPosition === "center" ? "selected" : ""}>Center</option><option value="top" ${settings.wallpaperPosition === "top" ? "selected" : ""}>Top</option><option value="bottom" ${settings.wallpaperPosition === "bottom" ? "selected" : ""}>Bottom</option><option value="left" ${settings.wallpaperPosition === "left" ? "selected" : ""}>Left</option><option value="right" ${settings.wallpaperPosition === "right" ? "selected" : ""}>Right</option></select></label><label class="muted" style="font-size:12px;display:flex;align-items:center;gap:5px">Zoom <input data-wall-zoom type="range" min="50" max="180" step="5" value="${settings.wallpaperZoom || 100}" style="width:90px"><span>${settings.wallpaperZoom || 100}%</span></label><label class="muted" style="font-size:12px;display:flex;align-items:center;gap:5px">Dim <input data-wall-dim type="range" min="0" max="70" step="5" value="${settings.wallpaperDim || 0}" style="width:90px"><span>${settings.wallpaperDim || 0}%</span></label></div><div class="muted" style="font-size:12px;margin:16px 0 7px">Favicon gallery · ${iconChoices.length-1} icon designs · Selected: ${fav()==="default"?"Default":fav()==="custom"?"Custom upload":fav()}</div><div style="display:flex;gap:8px;flex-wrap:wrap;margin:0 0 8px"><input class="field" type="search" data-icon-search placeholder="Search icons" value="${iconSearch}" style="max-width:220px"><select class="field" data-icon-category style="width:auto"><option value="all" ${iconCategory === "all" ? "selected" : ""}>All icons</option><option value="favorites" ${iconCategory === "favorites" ? "selected" : ""}>Favorites</option><option value="creatures" ${iconCategory === "creatures" ? "selected" : ""}>Creatures</option><option value="nature" ${iconCategory === "nature" ? "selected" : ""}>Nature</option><option value="sky" ${iconCategory === "sky" ? "selected" : ""}>Sky &amp; space</option><option value="symbols" ${iconCategory === "symbols" ? "selected" : ""}>Objects &amp; symbols</option></select><button class="btn btn-sm" type="button" data-icon-step="-1" aria-label="Previous favicon" aria-keyshortcuts="ArrowLeft">Previous icon</button><button class="btn btn-sm" type="button" data-icon-step="1" aria-label="Next favicon" aria-keyshortcuts="ArrowRight">Next icon</button><button class="btn btn-sm" type="button" data-icon-random>Surprise me</button><select class="field" data-icon-sort aria-label="Icon order" style="width:auto"><option value="gallery" ${iconSort === "gallery" ? "selected" : ""}>Gallery order</option><option value="favorites" ${iconSort === "favorites" ? "selected" : ""}>Favorites first</option><option value="recent" ${iconSort === "recent" ? "selected" : ""}>Recently used</option></select></div><div style="display:flex;gap:8px;flex-wrap:wrap">${[...iconChoices].sort((a,b)=>iconSort === "favorites" ? Number(favoriteIcons().has(b))-Number(favoriteIcons().has(a)) : iconSort === "recent" ? ((settings.recentFavicons||[]).indexOf(a)<0?999:(settings.recentFavicons||[]).indexOf(a))-((settings.recentFavicons||[]).indexOf(b)<0?999:(settings.recentFavicons||[]).indexOf(b)) : 0).map((id) => `<div data-icon-item="${id}" data-icon-group="${iconGroup(id)}" style="display:inline-flex;gap:2px"><button class="btn btn-sm" type="button" data-icon="${id}" aria-pressed="${fav() === id}" title="Use ${id}">${iconPreview(id)} ${id[0].toUpperCase()+id.slice(1)}${fav()===id?" ✓":""}</button><button class="btn btn-sm" type="button" data-icon-fav="${id}" aria-pressed="${favoriteIcons().has(id)}" aria-label="${favoriteIcons().has(id) ? "Remove" : "Add"} ${id} ${favoriteIcons().has(id) ? "from" : "to"} favorites" title="${favoriteIcons().has(id) ? "Remove from" : "Add to"} favorites">${favoriteIcons().has(id) ? "★" : "☆"}</button></div>`).join("")}</div><div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><label class="btn btn-sm" style="position:relative;overflow:hidden">Upload favicon<input type="file" data-upload="icon" accept="image/png,image/jpeg,image/webp,image/svg+xml,image/x-icon" multiple style="position:absolute;inset:0;opacity:0;cursor:pointer"></label><button class="btn btn-sm" type="button" data-icon="default">Reset icon</button></div>`;
    root.insertAdjacentHTML("afterbegin", `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-bottom:8px"><input class="field" type="search" data-wall-search placeholder="Search backgrounds" value="${wallSearch}" style="max-width:220px"><select class="field" data-wall-category style="width:auto"><option value="all" ${wallCategory === "all" ? "selected" : ""}>All styles</option><option value="favorites" ${wallCategory === "favorites" ? "selected" : ""}>Favorites</option><option value="nature" ${wallCategory === "nature" ? "selected" : ""}>Nature</option><option value="coast" ${wallCategory === "coast" ? "selected" : ""}>Coastal</option><option value="urban" ${wallCategory === "urban" ? "selected" : ""}>City &amp; town</option><option value="night" ${wallCategory === "night" ? "selected" : ""}>Night</option><option value="paper" ${wallCategory === "paper" ? "selected" : ""}>Paper &amp; ink</option><option value="soft" ${wallCategory === "soft" ? "selected" : ""}>Soft colors</option><option value="color" ${wallCategory === "color" ? "selected" : ""}>Other palettes</option></select><select class="field" data-wall-sort aria-label="Background order" style="width:auto"><option value="gallery" ${wallSort === "gallery" ? "selected" : ""}>Gallery order</option><option value="favorites" ${wallSort === "favorites" ? "selected" : ""}>Favorites first</option><option value="recent" ${wallSort === "recent" ? "selected" : ""}>Recently used</option></select></div>`);
    filterWallcards(); filterIconcards();
    const looks = settings.savedLooks || [];
  root.insertAdjacentHTML("afterbegin", `<section style="margin:0 0 14px;padding:12px;border:1px solid var(--line);border-radius:12px"><strong>Quick looks</strong><div class="muted" style="font-size:12px;margin:3px 0 9px">Apply a coordinated background and favicon, then save it to your collection.</div><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px">${studioPresets.map((preset)=>{const bg=imageChoices.find(([id])=>id===preset.wallpaper)?.[2]||"var(--surface)";return `<div style="display:flex;align-items:center;gap:6px;padding:7px;border:1px solid var(--line);border-radius:9px"><span aria-hidden="true" style="width:30px;height:30px;flex:0 0 30px;border-radius:7px;background:${bg}"></span><span style="font-size:12px;flex:1">${preset.name}</span><button class="btn btn-sm" type="button" data-studio-apply="${preset.id}" aria-label="Apply ${preset.name}">Apply</button><button class="btn btn-sm" type="button" data-studio-save="${preset.id}" aria-label="Save ${preset.name}">Save</button></div>`}).join("")}</div></section>`);
    root.insertAdjacentHTML("beforeend", `<section style="margin:14px 0;padding:12px;border:1px solid var(--line);border-radius:12px"><div style="display:flex;align-items:center;justify-content:space-between;gap:8px;flex-wrap:wrap"><div><strong>Saved looks</strong><div class="muted" style="font-size:12px">Pair a background with a favicon for quick switching.</div></div><div style="display:flex;gap:6px"><button class="btn btn-sm" type="button" data-look-save ${looks.length >= 12 ? "disabled" : ""}>Save current look</button><button class="btn btn-sm" type="button" data-look-export>Export looks</button><label class="btn btn-sm" style="position:relative;overflow:hidden">Import looks<input type="file" data-look-import accept="application/json,.json" style="position:absolute;inset:0;opacity:0;cursor:pointer"></label></div></div>${looks.length ? `<div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:10px">${looks.map((look) => `<div style="display:flex;align-items:center;gap:6px;padding:6px 8px;border:1px solid var(--line);border-radius:9px"><span aria-hidden="true" style="display:inline-block;width:26px;height:26px;border-radius:6px;background:${imageChoices.find(([id])=>id===look.wallpaper)?.[2] || (look.wallpaper?.startsWith("saved:") ? `center/cover url('${(settings.savedWallpapers||[]).find((w)=>w.id===look.wallpaper.slice(6))?.data||""}')` : "var(--surface)")}"></span><span style="font-size:12px;max-width:140px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(look.name)}</span><button type="button" class="btn btn-sm" data-look-apply="${look.id}">Apply</button><button type="button" class="btn btn-sm" data-look-rename="${look.id}">Rename</button><button type="button" class="btn btn-sm" data-look-duplicate="${look.id}">Duplicate</button><button type="button" class="btn btn-sm" data-look-delete="${look.id}" aria-label="Delete ${esc(look.name)}">×</button></div>`).join("")}</div>` : ""}</section><div style="display:flex;gap:8px;flex-wrap:wrap;margin:14px 0 4px"><button class="btn btn-sm" type="button" data-wall-library-export>Export saved image collection</button><label class="btn btn-sm" style="position:relative;overflow:hidden">Import saved image collection<input type="file" data-wall-import accept="application/json,.json" style="position:absolute;inset:0;opacity:0;cursor:pointer"></label></div>`);
    const saved = settings.savedWallpapers || [];
    if (saved.length) root.insertAdjacentHTML("beforeend", `<h4 class="h3" style="margin:18px 0 8px">My uploaded backgrounds · ${saved.length}/20 · ${(saved.reduce((sum,w)=>sum+Math.floor((w.data?.length||0)*0.75),0)/1048576).toFixed(1)} MB</h4><div style="display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:8px">${saved.map((w) => `<div style="border:1px solid var(--line);border-radius:10px;overflow:hidden"><button type="button" data-wall="saved:${w.id}" aria-pressed="${current() === `saved:${w.id}`}" style="width:100%;padding:0;border:0;background:var(--surface);color:var(--ink);text-align:left"><span style="display:block;height:66px;background:center/cover url('${w.data}')"></span><span style="display:block;padding:6px 8px;font-size:12px">${esc(w.name)}</span></button><div style="display:flex;gap:5px;padding:0 6px 6px"><button class="btn btn-sm" type="button" data-wall-export="${w.id}">Export</button><button class="btn btn-sm" type="button" data-wall-rename="${w.id}">Rename</button><button class="btn btn-sm" type="button" data-wall-duplicate="${w.id}">Duplicate</button><button class="btn btn-sm" type="button" data-wall-remove="${w.id}">Remove</button></div></div>`).join("")}</div>`);
    const savedFavicons=settings.savedFavicons||[];
    if (savedFavicons.length) root.insertAdjacentHTML("beforeend", `<h4 class="h3" style="margin:18px 0 8px">My uploaded favicons · ${savedFavicons.length}/12</h4><div style="display:flex;gap:8px;flex-wrap:wrap">${savedFavicons.map((item)=>`<div style="display:flex;align-items:center;gap:6px;padding:6px;border:1px solid var(--line);border-radius:9px"><img src="${item.data}" alt="" width="32" height="32" style="object-fit:contain;border-radius:6px"><span style="font-size:12px;max-width:120px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${esc(item.name)}</span><button class="btn btn-sm" type="button" data-custom-favicon="${item.id}">Use</button><button class="btn btn-sm" type="button" data-custom-favicon-remove="${item.id}" aria-label="Remove ${esc(item.name)}">×</button></div>`).join("")}</div>`);
    root.insertAdjacentHTML("beforeend", `<div style="display:flex;gap:10px;align-items:center;flex-wrap:wrap;margin-top:8px"><label class="muted" style="font-size:12px;display:flex;align-items:center;gap:6px">Auto rotate<select class="field" data-wall-rotation style="width:auto;padding:5px"><option value="off" ${!settings.wallpaperRotation || settings.wallpaperRotation === "off" ? "selected" : ""}>Off</option><option value="quarterHour" ${settings.wallpaperRotation === "quarterHour" ? "selected" : ""}>Every 15 minutes</option><option value="hourly" ${settings.wallpaperRotation === "hourly" ? "selected" : ""}>Hourly</option><option value="daily" ${settings.wallpaperRotation === "daily" ? "selected" : ""}>Daily</option></select></label><label class="muted" style="font-size:12px;display:flex;align-items:center;gap:5px"><input type="checkbox" data-wall-rotation-favorites ${settings.wallpaperRotationFavorites ? "checked" : ""}> Rotate favorites only</label></div>`);
    root.insertAdjacentHTML("beforeend", `<label class="muted" style="font-size:12px;display:flex;align-items:center;gap:6px;margin-top:8px">Background scroll behavior<select class="field" data-wall-attachment style="width:auto;padding:5px"><option value="fixed" ${settings.wallpaperAttachment !== "scroll" ? "selected" : ""}>Stay in place</option><option value="scroll" ${settings.wallpaperAttachment === "scroll" ? "selected" : ""}>Move with page</option></select></label><label class="muted" style="font-size:12px;display:flex;align-items:center;gap:6px;margin-top:8px">Color wash<select class="field" data-wall-tint style="width:auto;padding:5px"><option value="none" ${!settings.wallpaperTint || settings.wallpaperTint === "none" ? "selected" : ""}>None</option><option value="warm" ${settings.wallpaperTint === "warm" ? "selected" : ""}>Warm glow</option><option value="rose" ${settings.wallpaperTint === "rose" ? "selected" : ""}>Rose haze</option><option value="ocean" ${settings.wallpaperTint === "ocean" ? "selected" : ""}>Ocean glass</option><option value="moss" ${settings.wallpaperTint === "moss" ? "selected" : ""}>Moss light</option><option value="custom" ${settings.wallpaperTint === "custom" ? "selected" : ""}>Custom color</option></select></label><label class="muted" style="font-size:12px;display:flex;align-items:center;gap:6px;margin-top:8px">Wash color <input type="color" data-wall-tint-color value="${/^#[0-9a-f]{6}$/i.test(settings.wallpaperTintColor||"")?settings.wallpaperTintColor:"#7da466"}" aria-label="Custom background wash color"></label><label class="muted" style="font-size:12px;display:flex;align-items:center;gap:6px;margin-top:8px">Wash strength <input type="range" data-wall-tint-strength min="5" max="40" step="1" value="${Math.min(40,Math.max(5,Number(settings.wallpaperTintStrength)||17))}" aria-label="Background wash strength"><output data-wall-tint-value>${Math.min(40,Math.max(5,Number(settings.wallpaperTintStrength)||17))}%</output></label>`);
    if (focusSelector) { const next=root.querySelector(focusSelector); next?.focus(); if (next?.setSelectionRange && selectionStart!=null) next.setSelectionRange(selectionStart,selectionEnd); }
  };
  const iconPreview = (id) => `<span aria-hidden="true" style="display:inline-grid;place-items:center;width:20px;height:20px;border-radius:5px;background:linear-gradient(135deg,#f6b24c,#9d3b2e);color:white;font-size:14px">${({default:"狐",fox:"🦊",moon:"☾",sakura:"✿",star:"✦",book:"▤",cat:"🐈",torii:"⛩",tea:"茶",crystal:"◇",lantern:"提",koi:"鯉",kitsune:"狐",cloud:"☁",mushroom:"🍄",bell:"🔔",wave:"〰",plum:"梅",tanuki:"狸",leaf:"葉",foxmask:"面",crane:"鶴",sun:"☼",planet:"🪐",mask:"🎭",potion:"⚗",scroll:"巻",mountain:"山",panda:"🐼",gem:"💎",sword:"⚔",key:"🗝",lanternfish:"🐟",fan:"扇",orb:"◉",cherry:"🍒",pine:"松",bunny:"🐇",comet:"☄",turtle:"🐢",flower:"❀",inkstone:"墨",acorn:"🌰",lanterns:"提",whale:"🐋",peony:"牡",firefly:"蛍",bellflower:"桔",starfish:"⭐","origami-fox":"狐",crescent:"☾",teapot:"急須",ribbon:"🎀",pinecone:"松果",tengu:"天",lanterncat:"猫",maneki:"招",shrinebell:"鈴",firewheel:"輪",swan:"🦢",catbus:"🚍",moonrabbit:"🐇","sakura-crest":"桜",bookfox:"狐", "lucky-koi":"鯉",moth:"蛾", "fox-tail":"尾", "maneki-paw":"福", bluejay:"🐦", "moon-cake":"月", brush:"筆", tidepool:"潮",windchime:"風",tsubaki:"椿",foxbell:"鈴",paperboat:"舟",firework:"花",acornfox:"狐", "red-panda":"🦝", "lantern-moth":"蛾", "fox-knot":"結", "moon-shell":"貝", hummingbird:"🐦", taiko:"鼓", "tanuki-mask":"狸", "fox-lantern":"狐", "sakura-rain":"雨", "crane-fan":"鶴", "koi-wave":"波", "paper-star":"✦","foxglove":"✿","paper-crane":"鶴","copper-kettle":"釜","rain-cloud":"☂","moss-bell":"鈴","moon-moth":"蛾","plum-branch":"梅","star-compass":"✧","coral-shell":"貝","tea-whisk":"茶","snow-owl":"梟","lantern-boat":"舟","tea-moon":"茶","silver-koi":"鯉","foxglove-bud":"✿","rainy-window":"雨","tiny-torii":"⛩","plum-star":"梅","blue-crane":"鶴","lantern-berry":"提","moon-petal":"✿","river-otter":"獺","tea-cup":"茶","paper-lantern":"灯","violet-comet":"☄","pearl-crane":"鶴","tiny-mushroom":"茸","cloud-koi":"鯉","mossy-fox":"狐","starlight-orbit":"✦","sakura-teapot":"茶","crane-cloud":"鶴","coral-lantern":"提","jade-turtle":"亀","moonlit-bell":"鈴","berry-moth":"蛾","teal-kingfisher":"翡翠","maple-acorn":"🍁","moonlit-shrine":"⛩","soda-star":"✦","wisteria-wing":"蝶","red-camellia":"椿","paper-kitsune":"狐","cloudberry-bell":"鈴","rain-lily":"✿","emberglass":"✦","blue-heron":"♧","persimmon":"◉","moonwell":"☾","wisteria-river":"❀","citrus-tea":"🍋","rooftop-star":"✧","koi-morning":"◉","cedar-lantern":"🏮","moon-pavilion":"☾","jade-rain":"雨","velvet-rose":"🌹","cloudberry-hill":"🍓","obsidian-falls":"瀑","sakura-ferry":"⛴","amber-clock":"⚙","mint-studio":"茶","starling-scope":"✦","coral-globe":"珊","rainbow-koi":"鯉","midnight-apoth":"⚗","sakura-snow":"桜","copper-canal":"銅","lavender-radio":"紫","moss-library":"📚","blue-planet":"🪐","peach-market":"🍑","fern-frost":"❄","kintsugi-night":"金","foxglove-book":"📚","tidal-moon":"☾","maple-steam":"🍁","seafoam-house":"❀","saffron-tram":"🚋","mist-harbor":"🏮","plum-bridge":"🌸","origami-sea":"◇","snowbell":"❄","copper-koi":"鯉"})[id]}</span>`;
  const setIcon = (data) => {
    let link = document.querySelector('link[rel="icon"]');
    if (!link) { link = document.createElement("link"); link.rel = "icon"; document.head.append(link); }
    link.href = data || "/icon.svg"; link.type = data?.startsWith("/") ? "image/svg+xml" : data ? (data.match(/^data:(image\/[^;,]+)/)?.[1] || "image/png") : "image/svg+xml";
    const apple = document.querySelector('link[rel="apple-touch-icon"]'); if (apple) apple.href = link.href;
  };
  const applyWall = () => applyWallpaper(settings);
  const iconHref = (choice) => choice === "default" ? "" : `/icons/${({kitsune:"fox"})[choice] || choice}.svg`;
  const rememberChoice = (key,id) => { settings[key]=[id,...(settings[key]||[]).filter((value)=>value!==id)].slice(0,30); };
  const saveCurrentLook = (name) => {
    const looks=settings.savedLooks||[];
    if (looks.length>=12) { toast("You can save up to 12 looks."); return false; }
    settings.savedLooks=[...looks,{id:crypto.randomUUID?.()||`${Date.now()}-${Math.random().toString(36).slice(2)}`,name:name.slice(0,40),wallpaper:settings.wallpaper||"",favicon:settings.faviconChoice||"default",faviconId:settings.faviconChoice==="custom"?(settings.savedFavicons||[]).find((item)=>item.data===settings.customFavicon)?.id||"":"",wallpaperFit:settings.wallpaperFit||"cover",wallpaperPosition:settings.wallpaperPosition||"center",wallpaperZoom:settings.wallpaperZoom||100,wallpaperDim:settings.wallpaperDim||0,wallpaperAttachment:settings.wallpaperAttachment||"fixed",wallpaperTint:settings.wallpaperTint||"none",wallpaperTintColor:settings.wallpaperTintColor||"#7da466",wallpaperTintStrength:settings.wallpaperTintStrength||17,wallpaperRotation:settings.wallpaperRotation||"off",wallpaperRotationFavorites:!!settings.wallpaperRotationFavorites}];
    return true;
  };
  root.onclick = (e) => {
    const quickApply=e.target.closest("[data-studio-apply]");
    const quickSave=e.target.closest("[data-studio-save]");
    const quickButton=quickApply||quickSave;
    if (quickButton) {
      const preset=studioPresets.find((item)=>item.id===quickButton.dataset.studioApply||item.id===quickButton.dataset.studioSave);
      if (!preset) return;
      if (quickSave && (settings.savedLooks||[]).length>=12) { toast("You can save up to 12 looks."); return; }
      settings.wallpaper=preset.wallpaper; settings.faviconChoice=preset.favicon;
      rememberChoice("recentWallpapers",preset.wallpaper); rememberChoice("recentFavicons",preset.favicon);
      applyWall(); setIcon(iconHref(preset.favicon));
      if (quickSave && !saveCurrentLook(preset.name)) return;
      saveSettings(); render(); toast(quickSave?`${preset.name} saved to your looks.`:`${preset.name} applied.`); return;
    }
    const lookSave=e.target.closest("[data-look-save]");
    if (lookSave) { const name=prompt("Name this look", "My look"); if (name?.trim()) { const looks=settings.savedLooks || []; if (looks.length>=12) { toast("You can save up to 12 looks."); return; } if (!saveCurrentLook(name.trim())) return; saveSettings(); render(); toast("Look saved."); } return; }
    const lookApply=e.target.closest("[data-look-apply]");
    if (lookApply) { const look=(settings.savedLooks||[]).find((item)=>item.id===lookApply.dataset.lookApply); if (look) { settings.wallpaper=look.wallpaper||""; settings.faviconChoice=look.favicon||"default"; if (settings.faviconChoice==="custom" && look.faviconId) settings.customFavicon=(settings.savedFavicons||[]).find((item)=>item.id===look.faviconId)?.data||settings.customFavicon; settings.wallpaperFit=look.wallpaperFit||"cover"; settings.wallpaperPosition=look.wallpaperPosition||"center"; settings.wallpaperZoom=look.wallpaperZoom||100; settings.wallpaperDim=look.wallpaperDim||0; settings.wallpaperAttachment=look.wallpaperAttachment||"fixed"; settings.wallpaperTint=look.wallpaperTint||"none"; settings.wallpaperTintColor=look.wallpaperTintColor||"#7da466"; settings.wallpaperTintStrength=look.wallpaperTintStrength||17; settings.wallpaperRotation=look.wallpaperRotation||"off"; settings.wallpaperRotationFavorites=!!look.wallpaperRotationFavorites; saveSettings(); applyWall(); setIcon(settings.faviconChoice==="custom" ? settings.customFavicon || "" : iconHref(settings.faviconChoice)); render(); toast(`${look.name} applied.`); } return; }
    if (e.target.closest("[data-look-export]")) { const looks=settings.savedLooks||[]; const wallIds=new Set(looks.map((look)=>look.wallpaper?.startsWith("saved:")?look.wallpaper.slice(6):"")); const faviconIds=new Set(looks.map((look)=>look.faviconId).filter(Boolean)); const payload={format:"kitsune-looks",version:1,looks,backgrounds:(settings.savedWallpapers||[]).filter((item)=>wallIds.has(item.id)),favicons:(settings.savedFavicons||[]).filter((item)=>faviconIds.has(item.id))}; const blob=new Blob([JSON.stringify(payload,null,2)],{type:"application/json"}); const url=URL.createObjectURL(blob); const a=document.createElement("a"); a.href=url; a.download="kitsune-looks.json"; a.click(); setTimeout(()=>URL.revokeObjectURL(url),1000); toast("Saved looks exported."); return; }
    const lookRename=e.target.closest("[data-look-rename]");
    if (lookRename) { const look=(settings.savedLooks||[]).find((item)=>item.id===lookRename.dataset.lookRename); if (look) { const name=prompt("Rename this look",look.name); if (name?.trim()) { look.name=name.trim().slice(0,40); saveSettings(); render(); } } return; }
    const lookDuplicate=e.target.closest("[data-look-duplicate]");
    if (lookDuplicate) { const look=(settings.savedLooks||[]).find((item)=>item.id===lookDuplicate.dataset.lookDuplicate); const looks=settings.savedLooks||[]; if (!look) return; if (looks.length>=12) { toast("You can save up to 12 looks."); return; } settings.savedLooks=[...looks,{...look,id:crypto.randomUUID?.()||`${Date.now()}-${Math.random().toString(36).slice(2)}`,name:`${look.name} copy`.slice(0,40)}]; saveSettings(); render(); toast("Look duplicated."); return; }
    const lookDelete=e.target.closest("[data-look-delete]");
    if (lookDelete) { settings.savedLooks=(settings.savedLooks||[]).filter((item)=>item.id!==lookDelete.dataset.lookDelete); saveSettings(); render(); return; }
    const customFav=e.target.closest("[data-custom-favicon]");
    if (customFav) { const item=(settings.savedFavicons||[]).find((x)=>x.id===customFav.dataset.customFavicon); if (item) { settings.customFavicon=item.data; settings.faviconChoice="custom"; rememberChoice("recentFavicons","custom"); saveSettings(); setIcon(item.data); render(); } return; }
    const customFavRemove=e.target.closest("[data-custom-favicon-remove]");
    if (customFavRemove) { const id=customFavRemove.dataset.customFaviconRemove; settings.savedFavicons=(settings.savedFavicons||[]).filter((x)=>x.id!==id); settings.savedLooks=(settings.savedLooks||[]).map((look)=>look.faviconId===id?{...look,favicon:"default",faviconId:""}:look); saveSettings(); render(); return; }
    if (e.target.closest("[data-wall-more]")) { wallLimit+=60; render(); return; }
    const wallFavorite=e.target.closest("[data-wall-fav]");
    if (wallFavorite) { const id=wallFavorite.dataset.wallFav, favorites=new Set(settings.favoriteBackgrounds || []); favorites.has(id) ? favorites.delete(id) : favorites.add(id); settings.favoriteBackgrounds=[...favorites]; saveSettings(); render(); return; }
    const wallStep=e.target.closest("[data-wall-step]");
    if (wallStep) { const index=imageChoices.findIndex(([id])=>id===current()); const direction=Number(wallStep.dataset.wallStep); const next=index<0?(direction<0?imageChoices.length-1:0):(index+direction+imageChoices.length)%imageChoices.length; const [id,name]=imageChoices[next]; settings.wallpaper=id; rememberChoice("recentWallpapers",id); saveSettings(); applyWall(); toast(`Background selected: ${name}`); render(); return; }
    if (e.target.closest("[data-wall-random]")) { const choices=imageChoices.filter(([id])=>id!==current()); const pick=choices[Math.floor(Math.random()*choices.length)]; if (pick) { settings.wallpaper=pick[0]; rememberChoice("recentWallpapers",pick[0]); saveSettings(); applyWall(); toast(`Background selected: ${pick[1]}`); render(); } return; }
    if (e.target.closest("[data-wall-favorite-random]")) { const ids=[...favoriteBackgrounds()].filter((id)=>id!==current()); const pick=imageChoices.find(([id])=>id===ids[Math.floor(Math.random()*ids.length)]); if (!pick) { toast("Favorite a few backgrounds first."); return; } settings.wallpaper=pick[0]; rememberChoice("recentWallpapers",pick[0]); saveSettings(); applyWall(); toast(`Favorite background selected: ${pick[1]}`); render(); return; }
    if (e.target.closest("[data-wall-daily]")) { const day=Math.floor(Date.now()/86400000); const pick=imageChoices[((day%imageChoices.length)+imageChoices.length)%imageChoices.length]; settings.wallpaper=pick[0]; rememberChoice("recentWallpapers",pick[0]); saveSettings(); applyWall(); toast(`Today’s background: ${pick[1]}`); render(); return; }
    const wallSelect=e.target.closest("[data-wall-select]"); if (wallSelect) { settings.wallpaper=wallSelect.dataset.wallSelect; rememberChoice("recentWallpapers",settings.wallpaper); saveSettings(); applyWall(); toast(`Background selected: ${imageChoices.find(([id])=>id===settings.wallpaper)?.[1]||"None"}`); render(); return; }
    const iconStep=e.target.closest("[data-icon-step]");
    if (iconStep) { const choices=iconChoices.filter((id)=>id!=="default"); const index=choices.indexOf(fav()); const direction=Number(iconStep.dataset.iconStep); const next=index<0?(direction<0?choices.length-1:0):(index+direction+choices.length)%choices.length; const id=choices[next]; settings.faviconChoice=id; rememberChoice("recentFavicons",id); saveSettings(); setIcon(`/icons/${({kitsune:"fox"})[id]||id}.svg`); toast(`Favicon selected: ${id}`); render(); return; }
    if (e.target.closest("[data-icon-random]")) { const choices=iconChoices.filter((id)=>id!=="default"&&id!==fav()); const id=choices[Math.floor(Math.random()*choices.length)]; if (id) { settings.faviconChoice=id; saveSettings(); setIcon(`/icons/${({kitsune:"fox"})[id]||id}.svg`); toast(`Favicon selected: ${id}`); render(); } return; }
    const favoriteButton=e.target.closest("[data-icon-fav]");
    if (favoriteButton) { const id=favoriteButton.dataset.iconFav, favorites=new Set(settings.favoriteIcons || []); favorites.has(id) ? favorites.delete(id) : favorites.add(id); settings.favoriteIcons=[...favorites]; saveSettings(); render(); return; }
    if (e.target.closest("[data-wall-library-export]")) { const payload={format:"kitsune-backgrounds",version:1,backgrounds:settings.savedWallpapers || []}; const blob=new Blob([JSON.stringify(payload)],{type:"application/json"}); const url=URL.createObjectURL(blob); const a=document.createElement("a"); a.href=url; a.download="kitsune-backgrounds.json"; a.click(); setTimeout(()=>URL.revokeObjectURL(url),1000); toast("Background collection exported."); return; }
    const renameButton = e.target.closest("[data-wall-rename]");
    if (renameButton) { const w=(settings.savedWallpapers || []).find((x)=>x.id===renameButton.dataset.wallRename); if (w) { const name=prompt("Rename this background",w.name); if (name?.trim()) { w.name=name.trim().slice(0,48); saveSettings(); render(); } } return; }
    const duplicateButton = e.target.closest("[data-wall-duplicate]");
    if (duplicateButton) { const w=(settings.savedWallpapers || []).find((x)=>x.id===duplicateButton.dataset.wallDuplicate); if (!w) return; const list=settings.savedWallpapers || []; const bytes=list.reduce((sum,x)=>sum+Math.floor((x.data?.length||0)*0.75),0)+Math.floor((w.data?.length||0)*0.75); if (list.length>=20 || bytes>24*1024*1024) { toast("There is not enough room in your saved background shelf."); return; } const copy={...w,id:crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`,name:`${w.name} copy`.slice(0,48)}; settings.savedWallpapers=[...list,copy]; saveSettings(); render(); toast("Background duplicated."); return; }
    const exportButton = e.target.closest("[data-wall-export]");
    if (exportButton) { const w=(settings.savedWallpapers || []).find((x)=>x.id===exportButton.dataset.wallExport); if (w) { const mime=w.data.match(/^data:(image\/[^;,]+)/)?.[1] || "image/png"; const ext=({"image/jpeg":"jpg","image/svg+xml":"svg","image/webp":"webp"})[mime] || "png"; const a=document.createElement("a"); a.href=w.data; a.download=`${w.name.replace(/[^a-z0-9_-]+/gi,"-") || "kitsune-background"}.${ext}`; a.click(); toast("Background exported."); } return; }
    const remove = e.target.closest("[data-wall-remove]");
    if (remove) { const id = remove.dataset.wallRemove; settings.savedWallpapers = (settings.savedWallpapers || []).filter((w) => w.id !== id); if (current() === `saved:${id}`) settings.wallpaper = ""; settings.savedLooks=(settings.savedLooks||[]).map((look)=>look.wallpaper===`saved:${id}`?{...look,wallpaper:""}:look); saveSettings(); applyWall(); render(); return; }
    const wall = e.target.closest("[data-wall]");
    if (wall) { settings.wallpaper = wall.dataset.wall; rememberChoice("recentWallpapers",settings.wallpaper); saveSettings(); applyWall(); render(); return; }
    const ic = e.target.closest("[data-icon]");
    if (ic) { settings.faviconChoice = ic.dataset.icon; rememberChoice("recentFavicons",settings.faviconChoice); saveSettings(); setIcon(ic.dataset.icon === "default" ? "" : `/icons/${({kitsune:"fox"})[ic.dataset.icon] || ic.dataset.icon}.svg`); toast(`Favicon selected: ${ic.dataset.icon}`); render(); }
  };
  root.onkeydown = (e) => { if (e.altKey||e.ctrlKey||e.metaKey) return; const left=e.key==="ArrowLeft", right=e.key==="ArrowRight"; if (!left&&!right) return; const wall=e.target.closest?.("[data-wall-step]"); const icon=e.target.closest?.("[data-icon-step]"); if (wall||icon) { e.preventDefault(); root.querySelector(`[${wall?"data-wall-step":"data-icon-step"}="${left?"-1":"1"}"]`)?.click(); } };
  root.oninput = (e) => { if (e.target.matches("[data-wall-tint-color]")) { settings.wallpaperTint="custom"; settings.wallpaperTintColor=e.target.value; saveSettings(); applyWall(); const picker=root.querySelector("[data-wall-tint]"); if (picker) picker.value="custom"; } if (e.target.matches("[data-wall-tint-strength]")) { settings.wallpaperTintStrength=Number(e.target.value); const output=root.querySelector("[data-wall-tint-value]"); if (output) output.value=`${e.target.value}%`; saveSettings(); applyWall(); } if (e.target.matches("[data-wall-search]")) { wallSearch=e.target.value; wallLimit=60; render(true); } if (e.target.matches("[data-icon-search]")) { iconSearch=e.target.value; filterIconcards(); } };
  root.onchange = (e) => {
    if (e.target.matches("[data-look-import]")) {
      const file=e.target.files?.[0]; if (!file) return;
      if (file.size>12*1024*1024) { toast("That looks file is too large."); return; }
      const reader=new FileReader(); reader.onload=()=>{ try { const doc=JSON.parse(String(reader.result)); if (doc.format!=="kitsune-looks" || doc.version!==1 || !Array.isArray(doc.looks)) throw new Error("format"); const existing=settings.savedLooks||[]; const ids=new Set(existing.map((look)=>look.name.toLowerCase())); const incomingWalls=Array.isArray(doc.backgrounds)?doc.backgrounds:[]; const incomingFavicons=Array.isArray(doc.favicons)?doc.favicons:[]; const savedWalls=settings.savedWallpapers||[]; const savedFavs=settings.savedFavicons||[]; const wallMap=new Map(); const favMap=new Map(); for(const item of incomingWalls){if(!item||typeof item.id!=="string"||typeof item.name!=="string"||typeof item.data!=="string"||!/^data:image\/(png|jpeg|webp);base64,/i.test(item.data)||item.data.length>7*1024*1024) continue; if(savedWalls.length>=20) break; const id=crypto.randomUUID?.()||`${Date.now()}-${Math.random().toString(36).slice(2)}`; savedWalls.push({id,name:item.name.slice(0,48),data:item.data}); wallMap.set(item.id,id);} for(const item of incomingFavicons){if(!item||typeof item.id!=="string"||typeof item.name!=="string"||typeof item.data!=="string"||!/^data:image\/(png|jpeg|webp);base64,/i.test(item.data)||item.data.length>1400000) continue; if(savedFavs.length>=12) break; const id=crypto.randomUUID?.()||`${Date.now()}-${Math.random().toString(36).slice(2)}`; savedFavs.push({id,name:item.name.slice(0,40),data:item.data}); favMap.set(item.id,id);} const validWalls=new Set(["",...imageChoices.map(([id])=>id),...savedWalls.map((item)=>`saved:${item.id}`)]); const validIcons=new Set([...iconChoices,"custom"]); const incoming=doc.looks.filter((look)=>look&&typeof look.name==="string"&&typeof look.wallpaper==="string"&&(validWalls.has(look.wallpaper)||look.wallpaper.startsWith("saved:")&&wallMap.has(look.wallpaper.slice(6)))&&typeof look.favicon==="string"&&validIcons.has(look.favicon)&&!ids.has(look.name.toLowerCase())).slice(0,Math.max(0,12-existing.length)).map((look)=>({...look,id:crypto.randomUUID?.()||`${Date.now()}-${Math.random().toString(36).slice(2)}`,name:look.name.slice(0,40),wallpaper:look.wallpaper.startsWith("saved:")?`saved:${wallMap.get(look.wallpaper.slice(6))||look.wallpaper.slice(6)}`:look.wallpaper,faviconId:look.faviconId?(favMap.get(look.faviconId)||look.faviconId):""})); settings.savedWallpapers=savedWalls; settings.savedFavicons=savedFavs; settings.savedLooks=[...existing,...incoming]; saveSettings(); render(); toast(`${incoming.length} look${incoming.length===1?"":"s"} imported.`); } catch { toast("That file is not a valid Kitsune looks collection."); } }; reader.readAsText(file); return;
    }
    if (e.target.matches("[data-wall-import]")) {
      const file=e.target.files?.[0]; if (!file) return;
      if (file.size > 34 * 1024 * 1024) { toast("That background collection is larger than 34 MB."); return; }
      const reader=new FileReader(); reader.onload=()=>{
        try {
          const doc=JSON.parse(String(reader.result));
          if (doc.format!=="kitsune-backgrounds" || doc.version!==1 || !Array.isArray(doc.backgrounds)) throw new Error("format");
          const existing=settings.savedWallpapers || []; const seen=new Set(existing.map((w)=>w.data));
          const incoming=[]; for (const w of doc.backgrounds) if (w && typeof w.name==="string" && typeof w.data==="string" && /^data:image\/[a-z0-9.+-]+;base64,/i.test(w.data) && w.data.length<=7*1024*1024 && !seen.has(w.data)) { seen.add(w.data); incoming.push({id:crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`,name:w.name.trim().slice(0,48) || "Imported background",data:w.data}); }
          const total=existing.reduce((n,w)=>n+Math.floor((w.data?.length||0)*0.75),0)+incoming.reduce((n,w)=>n+Math.floor(w.data.length*0.75),0);
          if (existing.length+incoming.length>20 || total>24*1024*1024) throw new Error("capacity");
          settings.savedWallpapers=[...existing,...incoming]; saveSettings(); render(); toast(`${incoming.length} background${incoming.length===1?"":"s"} imported.`);
        } catch (err) { toast(err.message==="capacity" ? "That collection exceeds the 20 image or 24 MB shelf limit." : "That file is not a valid Kitsune background collection."); }
      }; reader.onerror=()=>toast("Could not read that collection file."); reader.readAsText(file); return;
    }
    if (e.target.matches("[data-wall-category]")) { wallCategory=e.target.value; wallLimit=60; render(true); return; }
    if (e.target.matches("[data-wall-sort]")) { wallSort=e.target.value; wallLimit=60; render(true); return; }
    if (e.target.matches("[data-icon-category]")) { iconCategory=e.target.value; filterIconcards(); return; }
    if (e.target.matches("[data-icon-sort]")) { iconSort=e.target.value; render(); return; }
    if (e.target.matches("[data-wall-fit]")) { settings.wallpaperFit = e.target.value; saveSettings(); applyWall(); return; }
    if (e.target.matches("[data-wall-pos]")) { settings.wallpaperPosition = e.target.value; saveSettings(); applyWall(); return; }
    if (e.target.matches("[data-wall-attachment]")) { settings.wallpaperAttachment = e.target.value; saveSettings(); applyWall(); return; }
    if (e.target.matches("[data-wall-rotation]")) { settings.wallpaperRotation = e.target.value; saveSettings(); toast(settings.wallpaperRotation === "off" ? "Background rotation off." : "Automatic background rotation enabled."); return; }
    if (e.target.matches("[data-wall-rotation-favorites]")) { settings.wallpaperRotationFavorites = e.target.checked; saveSettings(); return; }
    if (e.target.matches("[data-wall-tint]")) { settings.wallpaperTint = e.target.value; saveSettings(); applyWall(); return; }
    if (e.target.matches("[data-wall-dim]")) { settings.wallpaperDim = Number(e.target.value); saveSettings(); applyWall(); render(); return; }
    if (e.target.matches("[data-wall-zoom]")) { settings.wallpaperZoom = Number(e.target.value); saveSettings(); applyWall(); render(); return; }
    const input = e.target.closest("[data-upload]"); const files = [...(input?.files || [])]; if (!files.length) return;
    if (files.some((f) => f.size > 5 * 1024 * 1024)) { toast("Choose images under 5 MB each."); return; }
    if (input.dataset.upload === "wall") {
      const existing = settings.savedWallpapers || [];
      if (existing.length + files.length > 20) { toast("Your saved background shelf holds up to 20 images."); return; }
      const storedBytes = existing.reduce((sum, w) => sum + Math.floor((w.data?.length || 0) * 0.75), 0);
      if (storedBytes + files.reduce((sum, f) => sum + f.size, 0) > 24 * 1024 * 1024) { toast("The saved background shelf is limited to 24 MB total."); return; }
      Promise.all(files.map((file) => new Promise((resolve, reject) => { const reader = new FileReader(); reader.onload = () => resolve({ id: crypto.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`, name: file.name.replace(/\.[^.]+$/, "").slice(0, 48) || "Uploaded background", data: String(reader.result) }); reader.onerror = reject; reader.readAsDataURL(file); }))).then((images) => { settings.savedWallpapers = [...existing, ...images]; settings.wallpaper = `saved:${images.at(-1).id}`; saveSettings(); applyWall(); render(); toast(`${images.length} background${images.length === 1 ? "" : "s"} saved.`); }).catch(() => toast("Could not read those image files."));
      return;
    }
    if (input.dataset.upload === "icon") {
      const prior=settings.savedFavicons||[]; if (prior.length+files.length>12) { toast("Your favicon shelf holds up to 12 images."); return; }
      if (files.some((file)=>file.size>1024*1024)) { toast("Choose favicon images under 1 MB each."); return; }
      Promise.all(files.map((file)=>new Promise((resolve,reject)=>{ const reader=new FileReader(); reader.onload=()=>resolve({id:crypto.randomUUID?.()||`${Date.now()}-${Math.random().toString(36).slice(2)}`,name:file.name.replace(/\.[^.]+$/,"").slice(0,40)||"Uploaded favicon",data:String(reader.result)}); reader.onerror=reject; reader.readAsDataURL(file); }))).then((items)=>{ settings.savedFavicons=[...prior,...items]; const active=items.at(-1); settings.customFavicon=active.data; settings.faviconChoice="custom"; saveSettings(); setIcon(active.data); render(); toast(`${items.length} favicon${items.length===1?"":"s"} saved.`); }).catch(()=>toast("Could not read those favicon files.")); return;
    }
    const file = files[0]; const reader = new FileReader(); reader.onload = () => { const data = String(reader.result); settings.customFavicon = data; settings.faviconChoice = "custom"; saveSettings(); setIcon(data); render(); toast("Favicon saved."); }; reader.readAsDataURL(file);
  };
  applyWall();
  if (fav() === "custom" && settings.customFavicon) setIcon(settings.customFavicon);
    else if (fav() !== "default") setIcon(`/icons/${({kitsune:"fox"})[fav()] || fav()}.svg`);
  render();
}

export async function render(view, _name, params) {
  setCrumbs([["Settings", "settings"]]);
  const est = await navigator.storage?.estimate?.().catch(() => null);
  const persisted = await navigator.storage?.persisted?.().catch(() => false);
  const m = settings.manga, b = settings.book;
  const userFontName = (await kvGet("userFont", null))?.name || "";
  const P = await import("../profiles.js");
  const profs = P.getProfiles(), curId = P.currentId();
  const seg = (key, sub, opts) => `<div class="seg" data-set="${key}" data-sub="${sub}"${sub === "a11y" ? ` role="group" aria-labelledby="s-a11y-${key}"` : ""}>${opts.map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${String(settings[sub][key]) === String(v)}">${l}</button>`).join("")}</div>`;

  view.innerHTML = `
    <div class="page-head"><div><p class="eyebrow">Make it yours</p><h1 class="h1">Settings</h1></div></div>
    <div class="settings">
      <div class="panel"><h3 class="h3">Content Safety &amp; Trigger Filter</h3>
        <div class="setting"><div><strong>Content-warning confirmation</strong><p>Ask before opening titles that carry a Content Warning, Mature, or Rated R label.</p></div>
          <label class="check" style="margin:0"><input type="checkbox" id="s-cw-gate" ${localStorage.getItem("kitsune.cwGate") !== "0" ? "checked" : ""}> On</label></div>
        <div class="setting"><div><strong>Muted trigger keywords</strong><p>Comma-separated topics to flag or hide (e.g. <code>self-harm, gore, suicide</code>).</p></div>
          <input class="field" id="s-cw-muted" type="text" value="${esc(localStorage.getItem("kitsune.mutedCW") || "")}" placeholder="e.g. self-harm, gore" style="max-width:260px"></div>
        <div class="setting"><div><strong>Hide muted titles from shelves</strong><p>Hide cards whose content warning matches your muted keywords.</p></div>
          <label class="check" style="margin:0"><input type="checkbox" id="s-cw-hide" ${localStorage.getItem("kitsune.hideMutedCW") === "1" ? "checked" : ""}> Hide</label></div>
      </div>
      <div class="panel"><h3 class="h3">Appearance</h3>
        <div class="setting"><div><strong>Theme studio</strong><p>${/:/.test(settings.theme) ? "You're using a custom theme. " : ""}Presets like Washi paper and Akihabara neon, your own colours and fonts, cursors, and shareable theme codes.</p></div>
          <a class="btn btn-accent" href="#studio">${icon("sliders")}Open theme studio</a></div>
        <div class="setting" id="s-cursors" style="display:block"></div>
        <div class="setting" id="s-decor" style="display:block"></div>
        <div class="setting" style="display:block"><div><strong>Background and app icon</strong><p>Choose from the Kitsune image gallery or upload your own. Backgrounds are shown behind the app; icons update the browser tab and home screen icon.</p></div>
          <div id="s-images" style="margin-top:12px"></div></div>
        <div class="setting"><div><strong>Theme</strong><p>System follows your device.</p></div>
          <div class="seg" id="s-theme">${[["system", "System"], ["light", "Light"], ["dark", "Dark"]].map(([v, l]) => `<button type="button" data-v="${v}" aria-pressed="${settings.theme === v}">${l}</button>`).join("")}</div></div>
        <div class="setting"><div><strong>Dark at night</strong><p>Switches to the dark theme between these times, and back to light in the day.</p></div>
          <div style="display:flex;gap:8px;align-items:center;flex-wrap:wrap"><label class="check" style="margin:0"><input type="checkbox" id="s-night" ${settings.nightSchedule?.on ? "checked" : ""}> On</label><input class="field" type="time" id="s-night-from" value="${settings.nightSchedule?.from || "20:00"}" style="width:auto" aria-label="Dark from"><span class="muted">to</span><input class="field" type="time" id="s-night-to" value="${settings.nightSchedule?.to || "07:00"}" style="width:auto" aria-label="Dark until"></div></div>
        <div class="setting"><div><strong>Accent color</strong><p>Used for buttons, progress and highlights.</p></div>
          <div class="swatches" id="s-accent">${Object.entries(ACCENTS).map(([k, [l, d, name]]) => `<button class="swatch" type="button" data-v="${k}" aria-pressed="${settings.accent === k}" title="${name}" aria-label="${name}" style="background:linear-gradient(135deg, ${l} 50%, ${d} 50%)"></button>`).join("")}
            <label class="swatch" title="Pick your own colour" aria-label="Pick your own colour" aria-pressed="${settings.accent === "custom"}" style="position:relative;background:conic-gradient(#e44,#ea4,#4c4,#4ae,#a4e,#e44);overflow:hidden"><input type="color" id="s-custom" value="${esc(settings.customAccent || "#c9661a")}" style="position:absolute;inset:0;opacity:0;cursor:pointer"></label></div></div>
        <div class="setting"><div><strong>Your own reading font</strong><p>${userFontName ? `Using <strong>${esc(userFontName)}</strong>. Pick it as “Yours” in the book reader's Aa menu.` : "Upload a .ttf, .otf or .woff2 font you have the rights to use. It appears as “Yours” in the book reader."}</p></div>
          <div style="display:flex;gap:8px;flex-wrap:wrap">${userFontName ? `<button class="btn" type="button" id="s-font-rm">Remove</button>` : ""}<label class="btn" style="position:relative">${icon("upload")}${userFontName ? "Replace" : "Upload font"}<input type="file" id="s-font" accept=".ttf,.otf,.woff,.woff2,font/*" style="position:absolute;inset:0;opacity:0;cursor:pointer"></label></div></div>
        <div class="setting"><div><strong>Daily goal</strong><p>Pages per day for your streak and progress ring.</p></div>
          <div style="display:flex;align-items:center;gap:10px"><input type="range" id="s-goal" min="5" max="200" step="5" value="${settings.goal}" style="accent-color:var(--accent)"><span class="mono tnum" id="s-goal-v" style="min-width:3ch">${settings.goal}</span></div></div>
        <div class="setting"><div><strong>Yearly challenge</strong><p>Volumes and books to finish this year.</p></div>
          <div style="display:flex;align-items:center;gap:10px"><input type="range" id="s-ygoal" min="1" max="200" step="1" value="${settings.yearGoal}" style="accent-color:var(--accent)"><span class="mono tnum" id="s-ygoal-v" style="min-width:3ch">${settings.yearGoal}</span></div></div>
      </div>

      ${(await import("../reminders.js")).reminderPanelHtml()}

      ${(await import("../privacy.js")).privacyPanelHtml()}

      <div class="panel" id="a11y"><h3 class="h3">Accessibility</h3>
        <p id="a11y-status" class="visually-hidden" role="status" aria-live="polite" aria-atomic="true"></p>
        <div class="setting"><div><strong id="s-a11y-motion">Motion</strong><p>Reduce turns off page turns, the 3D cover flow, page transitions, Wrapped animations and moving backgrounds. "Follow device" uses your system setting.</p></div>${seg("motion", "a11y", [["system", "Follow device"], ["reduce", "Reduce motion"]])}</div>
        <div class="setting"><div><strong id="s-a11y-font">Interface font</strong><p>Atkinson Hyperlegible is designed for low vision. OpenDyslexic has weighted letter bottoms some dyslexic readers find easier. Both are also in the book reader's Aa menu.</p></div>${seg("font", "a11y", [["default", "Default"], ["hyperlegible", "Hyperlegible"], ["dyslexic", "OpenDyslexic"]])}</div>
        <div class="setting"><div><strong id="s-a11y-scale">Text size</strong><p>Scales the whole interface. Readers have their own size controls.</p></div>${seg("scale", "a11y", [["100", "100%"], ["112", "112%"], ["125", "125%"], ["140", "140%"]])}</div>
        ${[
          ["underline", "Underline links", "Make links easier to distinguish from surrounding text."],
          ["focus", "Strong focus outlines", "Show a thicker outline around the focused control."],
          ["contrast", "Higher contrast", "Increase contrast for text, borders and controls in the app shell."],
          ["targets", "Larger controls", "Increase the tap area for navigation and common controls."],
          ["shortcuts", "Single-key shortcuts", "Use letter, number and punctuation shortcuts in navigation, the readers and the main World map. Ctrl or Command plus K still opens Search."],
          ["worldAnnouncements", "World location announcements", "Announce region changes and nearby actions on the main map while it has focus."],
          ["worldStepControls", "World step buttons", "Move north, south, east or west one tile at a time with a click, tap or keyboard activation."],
          ["untimedFishing", "Untimed World fishing", "Wait for a bite, then reel in whenever you are ready. Applies to fishing on the main World map."],
          ["instantDialogue", "Instant visual novel text", "Show each line in full as soon as it appears."],
          ["explicitDialogueControls", "Deliberate visual novel advance", "Use Continue, choices, or the keyboard. Clicking the scene or scrolling will leave the current line in place."],
        ].map(([key, label, help]) => `<div class="setting"><div><label for="a11y-${key}"><strong>${label}</strong></label><p id="a11y-${key}-help">${help}</p></div><input type="checkbox" id="a11y-${key}" data-a11y="${key}" aria-describedby="a11y-${key}-help" ${settings.a11y[key] ? "checked" : ""}></div>`).join("")}
        <div class="setting"><a href="#world">Open Kitsune World</a><a href="#vn">Open visual novels</a></div>
      </div>

      <div class="panel" id="sync"><h3 class="h3">Sync between devices</h3>
        <p class="muted" style="margin:0 0 6px;font-size:13px">No account needed. Sync carries reading positions, bookmarks, highlights, stats (and with them your Den level), vocabulary, Up next, the wishlist, and the free and linked titles in your library. Files you added stay on their device. Nothing is overwritten: the newest position wins and everything else is combined.</p>
        <div class="setting"><div><strong>Sync file</strong><p id="sy-file-p">${"showSaveFilePicker" in window ? "Save a sync file in a folder your cloud drive already syncs (iCloud Drive, Dropbox, OneDrive, Google Drive). Choose the same file on your other computers and Kitsune keeps them in step while it's open." : "Sync files work in Chrome and Edge on a computer. On this device, use a sync code below."}</p></div>
          <div style="display:flex;gap:8px;flex-wrap:wrap" id="sy-file-btns"></div></div>
        <div class="setting"><div><strong>Sync code</strong><p>Copy a code here, paste it on your phone or another browser, and the two merge. Works anywhere.</p></div>
          <div style="display:flex;gap:8px;flex-wrap:wrap"><button class="btn btn-accent" type="button" id="sy-copy">${icon("upload")}Copy sync code</button><button class="btn" type="button" id="sy-paste">${icon("download")}Paste a code</button></div></div>
        <p class="status" id="sy-status" role="status"></p>
      </div>

      <div class="panel"><h3 class="h3">Manga reader defaults</h3>
        <div class="setting"><div><strong>Layout</strong><p>Spread shows two pages side by side.</p></div>${seg("mode", "manga", [["single", "Single"], ["double", "Spread"], ["scroll", "Long strip / webtoon"]])}</div>
        <div class="setting"><div><strong>Direction</strong><p>Each series remembers its own direction and layout once you change it in the reader.</p></div>${seg("dir", "manga", [["rtl", "Right to left"], ["ltr", "Left to right"]])}</div>
        <div class="setting"><div><strong>Fit</strong></div>${seg("fit", "manga", [["height", "Screen"], ["tall", "Height"], ["width", "Width"], ["original", "Original"]])}</div>
        <div class="setting"><div><strong>Go to the next volume automatically</strong><p>At the end of a volume, offer the next one in the series.</p></div><input type="checkbox" data-bool="autoNext" ${m.autoNext ? "checked" : ""} style="accent-color:var(--accent);width:20px;height:20px"></div>
        <div class="setting"><div><strong>High-quality scans</strong><p>Archive.org pages at 1400px. Turn off to save data.</p></div><input type="checkbox" data-bool="hq" ${m.hq ? "checked" : ""} style="accent-color:var(--accent);width:20px;height:20px"></div>
      </div>

      <div class="panel"><h3 class="h3">Book reader defaults</h3>
        <div class="setting"><div><strong>Theme</strong></div>${seg("theme", "book", [["paper", "Paper"], ["sepia", "Sepia"], ["matcha", "Matcha"], ["night", "Night"], ["ink", "Ink"]])}</div>
        <div class="setting"><div><strong>Typeface</strong></div>${seg("font", "book", [["literata", "Literata"], ["mincho", "Mincho"], ["atkinson", "Hyperlegible"], ["sans", "Sans"]])}</div>
        <div class="setting"><div><strong>Layout</strong></div>${seg("layout", "book", [["scroll", "Scroll"], ["paged", "Pages"]])}</div>
        <p class="hint">Size, spacing and width can be changed inside the reader.</p>
      </div>

      <div class="panel" id="profiles"><h3 class="h3">Profiles</h3>
        <p class="muted" style="margin:0 0 6px;font-size:13px">Everyone sharing this device gets their own library, progress, notes and settings. Files aren't shared between profiles.</p>
        ${profs.map((p) => `<div class="setting" data-pid="${esc(p.id)}">
          <div style="display:flex;gap:12px;align-items:center;min-width:0"><span class="av" style="width:34px;height:34px;border-radius:50%;display:grid;place-items:center;color:#fff;font-weight:700;background:${esc(p.color)};flex:none">${esc([...p.name][0]?.toUpperCase() || "?")}</span>
            <div style="min-width:0"><strong>${esc(p.name)}${p.id === curId ? ` <span class="pill completed">This profile</span>` : ""}</strong><p>${p.kids ? `Kids profile${p.pin ? " · PIN to leave" : ""}` : "Full access"}</p></div></div>
          <div style="display:flex;gap:6px;flex-wrap:wrap">${p.id !== curId ? `<button class="btn btn-sm" type="button" data-psw>Switch</button>` : ""}<button class="btn btn-sm" type="button" data-pedit>Edit</button>${p.id !== "main" ? `<button class="btn btn-sm btn-ghost" type="button" data-pdel style="color:var(--bad)">Delete</button>` : ""}</div></div>`).join("")}
        <div style="margin-top:12px"><button class="btn btn-accent" type="button" id="p-add">${icon("plus")}Add a profile</button></div>
      </div>

      <div class="panel" id="world"><h3 class="h3">Kitsune World</h3>
        <div class="setting"><div><strong>AI character voices</strong><p>Let all characters speak in character using Pollinations or local AI.</p></div>${seg("aiDialogue", "world", [[true, "On"], [false, "Off"]])}</div>
        <div class="setting"><div><strong>AI character commands</strong><p>Allow characters to execute live world actions (orders, buffs, powers, teleport, compulsion).</p></div>${seg("aiCommands", "world", [[true, "On"], [false, "Off"]])}</div>
        <div class="setting"><div><strong>AI voice engine</strong><p>Use Pollinations (free cloud), on-device local AI (WebGPU / browser), or follow Ask AI.</p></div>${seg("aiProvider", "world", [["auto", "Auto"], ["pollinations", "Pollinations"], ["local", "Local AI"]])}</div>
        <div class="setting"><div><strong>Mind control &amp; compulsions</strong><p>Madison's friendship cupcakes in Blackwood and Calypso's Siren Song in Incarnate.</p></div>${seg("mindControl", "world", [[true, "On"], [false, "Off"]])}</div>
        <div class="setting"><div><strong>Blackwood student powers</strong><p>Students and staff actively cast campus hexes and powers nearby.</p></div>${seg("blackwoodPowers", "world", [[true, "On"], [false, "Off"]])}</div>
        <div class="setting"><div><strong>Realm walk speed</strong><p>Movement speed multiplier inside all Book Realms and Delves.</p></div>${seg("walkSpeed", "world", [[1, "1×"], [1.25, "1.25×"], [1.5, "1.5×"]])}</div>
        <div class="setting"><div><strong>Realm enemy pace</strong><p>Adjust how fast hounds and monsters chase you in Book Realms.</p></div>${seg("houndAggro", "world", [[0.75, "Calm"], [1, "Normal"], [1.25, "Fierce"]])}</div>
        <div class="setting"><div><strong>Atmospheric lighting &amp; weather</strong><p>Tint overlays and ambient atmosphere inside realms.</p></div>${seg("weatherEffects", "world", [[true, "On"], [false, "Off"]])}</div>
        <div class="setting"><div><strong>Gentle realm recovery</strong><p>Slowly recover 1 health every 8 seconds outside boss fights.</p></div>${seg("autoHeal", "world", [[false, "Off"], [true, "On"]])}</div>
        <div class="setting"><div><strong>Overworld pace</strong><p>Multiply walking and riding speed across the Kitsune World overworld.</p></div>${seg("overworldSpeed", "world", [[1, "1×"], [1.25, "1.25×"], [1.5, "1.5×"]])}</div>
        <div class="setting"><div><strong>Overworld weather particles</strong><p>Show rain and snow particles in the Kitsune World overworld.</p></div>${seg("worldWeather", "world", [[true, "On"], [false, "Off"]])}</div>
        <div class="setting"><div><strong>Overworld minimap</strong><p>Show or hide the corner minimap while exploring the Kitsune World.</p></div>${seg("showMinimap", "world", [[true, "On"], [false, "Off"]])}</div>
        <div class="setting"><div><strong>Night darkness</strong><p>Adjust how dark Kitsune World gets at dusk and night.</p></div>${seg("nightDarkness", "world", [["bright", "Bright"], ["auto", "Auto"], ["deep", "Deep"]])}</div>
        <div class="setting"><div><strong>Lantern glow radius</strong><p>Expand the light radius around your fox and lit lanterns at night.</p></div>${seg("lanternRadius", "world", [[1, "1×"], [1.4, "1.4×"], [1.8, "1.8×"]])}</div>
        <div class="setting"><div><strong>Book Realm mon rewards</strong><p>Multiply mon earned from Book Realm quests, relics, and delves.</p></div>${seg("realmRewards", "world", [[1, "1×"], [1.5, "1.5×"], [2, "2×"]])}</div>
        <div class="setting"><div><strong>Realm monster respawn</strong><p>Choose whether defeated monsters respawn after a delay in Book Realms.</p></div>${seg("realmRespawn", "world", [[true, "On"], [false, "Off"]])}</div>
        <div class="setting"><div><strong>Overworld camera zoom</strong><p>Adjust how close or wide the camera frames Kitsune World.</p></div>${seg("worldZoom", "world", [[0.85, "Wide"], [1, "Normal"], [1.2, "Close"]])}</div>
        <div class="setting"><div><strong>Overworld pet companion</strong><p>Show your active Winterfest pet following beside you in the overworld.</p></div>${seg("showPet", "world", [[true, "Show"], [false, "Hide"]])}</div>
        <div class="setting"><div><strong>Realm damage numbers</strong><p>Show floating hit, heal, and XP numbers during Book Realm combat.</p></div>${seg("realmDamageNumbers", "world", [[true, "On"], [false, "Off"]])}</div>
        <div class="setting"><div><strong>Realm stamina recovery</strong><p>Multiply how quickly stamina refills in Book Realms.</p></div>${seg("realmStaminaRegen", "world", [[1, "1×"], [1.5, "1.5×"], [2, "2×"]])}</div>
        <div class="setting"><div><strong>World visual effects</strong><p>Reduce particles and weather animation for a lighter map.</p></div>${seg("worldEffects", "world", [["full", "Full"], ["reduced", "Reduced"], ["off", "Off"]])}</div>
        <div class="setting"><div><strong>Realm pet companion</strong><p>Let your active Winterfest pet follow and help during realm battles.</p></div>${seg("showRealmPet", "world", [[true, "Show"], [false, "Hide"]])}</div>
        <div class="setting"><div><strong>Realm damage taken</strong><p>Adjust how much health enemy attacks remove in Book Realms.</p></div>${seg("realmDamageTaken", "world", [[0.75, "Gentle"], [1, "Normal"], [1.25, "Hard"]])}</div>
      </div>

      <div class="panel" id="limits"><h3 class="h3">Rate limits</h3>
        <div class="setting"><div><strong>AI voice requests / min</strong><p>Caps Pollinations and local AI character chat calls per minute.</p></div>${seg("aiPerMin", "limits", [[5, "5"], [10, "10"], [20, "20"], [40, "40"], [0, "Unlimited"]])}</div>
        <div class="setting"><div><strong>AI reply cooldown</strong><p>Minimum seconds between character AI voice requests.</p></div>${seg("aiCooldown", "limits", [[0, "0s"], [2, "2s"], [5, "5s"], [10, "10s"]])}</div>
        <div class="setting"><div><strong>Daily Quarry trips</strong><p>Maximum surface quarry runs allowed per day.</p></div>${seg("quarryPerDay", "limits", [[4, "4"], [8, "8"], [12, "12"], [99, "Unlimited"]])}</div>
        <div class="setting"><div><strong>Daily Arcade Snowbell cap</strong><p>Maximum Winterfest Snowbells earned per day in the Arcade.</p></div>${seg("arcadeCap", "limits", [[250, "250"], [500, "500"], [1000, "1,000"], [9999, "Unlimited"]])}</div>
        <div class="setting"><div><strong>AI rate counter</strong><p id="s-rate-status">Checking current minute usage…</p></div><button class="btn" type="button" id="s-rate-reset">Reset counter</button></div>
      </div>

      <div class="panel" id="ai"><h3 class="h3">AI (optional)</h3>
        <div class="setting"><div><strong>AI engine</strong><p>Explain passages, summarize pages, chat about books and imagine pictures. Off until you choose: Pollinations (free, cloud), Puter (free account, cloud), or private on-device models with WebGPU or your browser's built-in AI.</p></div>
          <div class="toolbar" style="margin:0"><span class="chip" id="s-ai-name"></span><button class="btn" type="button" id="s-ai">Choose…</button><a class="btn" href="#ai">Open Ask AI</a></div></div>
      </div>

      <div class="panel" id="data"><h3 class="h3">Your data</h3>
        <div class="setting"><div><strong>Storage on this device</strong><p>${est ? `${fmtBytes(est.usage)} used of about ${fmtBytes(est.quota)} available.` : "Your browser doesn't report storage use."} ${persisted ? "Protected from automatic cleanup." : "Your browser may clear it if space runs low."}</p>
          ${est ? `<div class="meter"><i style="width:${Math.max(1, (est.usage / est.quota) * 100).toFixed(1)}%"></i></div>` : ""}</div>
          ${persisted ? `<span class="pill completed">${icon("check")}Protected</span>` : `<button class="btn" type="button" id="s-persist">Protect storage</button>`}</div>
        <div class="setting"><div><strong>Back up</strong><p>Everything in one .zip: library details, progress, bookmarks, highlights, notes and stats. Include files to move your manga too.</p>
          <label class="check" style="margin-top:8px"><input type="checkbox" id="s-withfiles"> Include files I added (can be large)</label></div>
          <button class="btn btn-accent" type="button" id="s-backup">${icon("download")}Make backup</button></div>
        <div class="setting"><div><strong>Restore</strong><p>Merge a Kitsune backup into this library. Nothing here is deleted.</p></div>
          <label class="btn" style="position:relative">${icon("upload")}Choose backup<input type="file" id="s-restore" accept=".zip,.json" style="position:absolute;inset:0;opacity:0;cursor:pointer"></label></div>
        <div class="setting"><div><strong>Embed Kitsune as an iframe</strong><p>Generate an <code>&lt;iframe&gt;</code> snippet or embed URL for any Kitsune page, reader, or world.</p></div>
          <a class="btn" href="#embed">${icon("browser")}Embed builder</a></div>
        <div class="setting"><div><strong>Reset Kitsune</strong><p>Delete your library, files, progress and settings from this browser.</p></div>
          <button class="btn" type="button" id="s-reset" style="color:var(--bad)">${icon("trash")}Delete everything</button></div>
        <p class="status" id="s-status" role="status"></p>
      </div>

      <div class="panel" data-tab="a11y"><h3 class="h3">Keyboard</h3>
        <p class="mono" style="font-size:12.5px;line-height:2;margin:0;color:var(--muted)">
          ⌘K or / · search everything<br>1–5 · Home, Library, Discover, Books, Link<br>
          Manga: ← → turn · Space next · T thumbnails · B bookmark · F full screen · Z zoom · S settings · Esc close<br>
          Books: ← → page · T contents · / search in book · B bookmark · R read aloud · Esc close</p><button class="btn" type="button" id="s-shortcut-help">Show keyboard shortcuts</button></div>

      <div class="panel"><h3 class="h3">About</h3>
        <p class="muted" style="margin:0">Kitsune ${lib.features.host === "local" ? "is running on this computer" : "is hosted on Vercel"}. Book and series info comes from Project Gutenberg (Gutendex), Internet Archive, LibriVox and AniList. Your files never leave this device.</p></div>
    </div>`;

  mountTabs(view, params);
  $("#s-shortcut-help", view).onclick = showShortcuts;
  if (params?.[0] === "data") $("#data", view).scrollIntoView({ block: "start" });
  if (params?.[0] === "profiles") $("#profiles", view).scrollIntoView({ block: "start" });

  // ---------- profiles ----------
  const editProfile = (p) => {
    const isNew = !p;
    p = p || { name: "", kids: false, color: P.PROFILE_COLORS[profs.length % P.PROFILE_COLORS.length], pin: "" };
    const m = modal({
      title: isNew ? "Add a profile" : `Edit ${p.name}`,
      body: `<form class="form" id="pf">
        <div><label class="lbl" for="pf-name">Name</label><input class="field" id="pf-name" value="${esc(p.name)}" maxlength="24" required autofocus placeholder="Sam"></div>
        <div><span class="lbl">Colour</span><div class="swatches" id="pf-col">${P.PROFILE_COLORS.map((c) => `<button class="swatch" type="button" data-c="${c}" aria-pressed="${c === p.color}" style="background:${c}" aria-label="Colour ${c}"></button>`).join("")}</div></div>
        ${p.id === "main" ? "" : `<label class="check"><input type="checkbox" id="pf-kids" ${p.kids ? "checked" : ""}> Kids profile: public-domain books and classic manga, their own shelf, no AniList or trending manga</label>
        <div id="pf-pinrow" ${p.kids ? "" : "hidden"}><label class="lbl" for="pf-pin">Parent PIN to leave this profile (optional)</label><input class="field" id="pf-pin" inputmode="numeric" maxlength="8" value="${esc(p.pin || "")}" placeholder="4–8 digits" autocomplete="off" style="max-width:180px"><p class="hint">A gentle lock for younger readers, not real security: it's stored on this device.</p></div>`}
      </form>`,
      actions: `<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-accent" form="pf">${isNew ? "Create" : "Save"}</button>`,
    });
    let color = p.color;
    $("#pf-col", m.root).onclick = (e) => { const b = e.target.closest("[data-c]"); if (!b) return; color = b.dataset.c; $$("#pf-col .swatch", m.root).forEach((x) => x.setAttribute("aria-pressed", String(x === b))); };
    $("#pf-kids", m.root)?.addEventListener("change", (e) => ($("#pf-pinrow", m.root).hidden = !e.target.checked));
    $("#pf", m.root).onsubmit = (e) => {
      e.preventDefault();
      const name = $("#pf-name", m.root).value.trim();
      const kids = !!$("#pf-kids", m.root)?.checked;
      const pin = kids ? ($("#pf-pin", m.root)?.value || "").replace(/\D/g, "").slice(0, 8) : "";
      if (pin && pin.length < 4) { toast("Use at least 4 digits for the PIN, or leave it empty."); return; }
      if (isNew) { const id = P.createProfile({ name, kids, color }); if (pin) P.updateProfile(id, { pin }); toast(`Added ${name || "the profile"}.`, { action: "Switch", onAction: () => P.switchProfile(id) }); }
      else { P.updateProfile(p.id, { name: name || p.name, kids, color, pin }); }
      m.close(); render(view, _name, ["profiles"]);
      if (!isNew && p.id === curId) location.reload();
    };
  };
  $("#p-add", view).onclick = () => editProfile(null);
  import("../ai.js").then((AI) => { const n = $("#s-ai-name", view); if (n) n.textContent = AI.engineName(); $("#s-ai", view)?.addEventListener("click", async () => { await AI.setup(); if (n) n.textContent = AI.engineName(); }); });
  $("#profiles", view).addEventListener("click", async (e) => {
    const row = e.target.closest("[data-pid]"); if (!row) return;
    const p = profs.find((x) => x.id === row.dataset.pid);
    if (e.target.closest("[data-psw]")) P.switchProfile(p.id);
    if (e.target.closest("[data-pedit]")) editProfile(p);
    if (e.target.closest("[data-pdel]")) {
      if (!(await confirmBox(`Delete ${p.name}'s profile?`, "Their library, files, progress, notes and settings are removed from this device. This can't be undone.", "Delete profile"))) return;
      try {
        await P.deleteProfile(p.id, () => toast("Close other Kitsune tabs using this profile to finish deleting it."));
        toast("Profile deleted.");
        render(view, _name, ["profiles"]);
      } catch (error) {
        toast(error.message || "Couldn't delete this profile.");
      }
    }
  });

  $("#s-theme", view).onclick = (e) => { const x = e.target.closest("[data-v]"); if (!x) return; settings.theme = x.dataset.v; saveSettings(); $$("#s-theme button", view).forEach((y) => y.setAttribute("aria-pressed", String(y === x))); };
  { const night = () => { settings.nightSchedule = { on: $("#s-night", view).checked, from: $("#s-night-from", view).value || "20:00", to: $("#s-night-to", view).value || "07:00" }; saveSettings(); import("../store.js").then((S) => S.applyTheme()); };
    ["#s-night", "#s-night-from", "#s-night-to"].forEach((id) => $(id, view)?.addEventListener("change", night)); }
  $("#s-cw-gate", view)?.addEventListener("change", (e) => { try { localStorage.setItem("kitsune.cwGate", e.target.checked ? "1" : "0"); } catch {} toast("Saved."); });
  $("#s-cw-muted", view)?.addEventListener("change", (e) => { try { localStorage.setItem("kitsune.mutedCW", e.target.value); } catch {} toast("Muted keywords updated."); });
  $("#s-cw-hide", view)?.addEventListener("change", (e) => { try { localStorage.setItem("kitsune.hideMutedCW", e.target.checked ? "1" : "0"); } catch {} toast("Saved."); });
  $("#s-accent", view).onclick = (e) => { const x = e.target.closest("[data-v]"); if (!x) return; settings.accent = x.dataset.v; saveSettings(); $$("#s-accent .swatch", view).forEach((y) => y.setAttribute("aria-pressed", String(y === x))); };
  import("./cursorpicker.js").then((m) => { const b = $("#s-cursors", view); if (b) m.mountCursorPicker(b); }).catch(() => {});
  import("./decorpicker.js").then((m) => { const b = $("#s-decor", view); if (b) m.mountDecor(b); }).catch(() => {});
  mountImageChoices($("#s-images", view));
  $("#s-custom", view).oninput = (e) => { settings.accent = "custom"; settings.customAccent = e.target.value; saveSettings(); $$("#s-accent .swatch", view).forEach((y) => y.setAttribute("aria-pressed", String(y.tagName === "LABEL"))); };
  $("#s-font", view).onchange = async (e) => {
    const f = e.target.files[0]; if (!f) return;
    try {
      const face = new FontFace("KitsuneUser", await f.arrayBuffer());
      await face.load(); // checks the file is a real font
      kvSet("userFont", { name: f.name.replace(/\.[^.]+$/, ""), blob: f });
      settings.book.font = "custom"; saveSettings();
      toast(`“${f.name}” is now your reading font.`);
      render(view, _name, params);
    } catch { toast("That file isn't a font Kitsune can use. Try a .ttf, .otf or .woff2 file."); }
  };
  $("#s-font-rm", view)?.addEventListener("click", () => { kvSet("userFont", null); if (settings.book.font === "custom") { settings.book.font = "literata"; saveSettings(); } render(view, _name, params); });
  $("#s-goal", view).oninput = (e) => { settings.goal = Number(e.target.value); $("#s-goal-v", view).textContent = settings.goal; saveSettings(); };
  $("#s-ygoal", view).oninput = (e) => { settings.yearGoal = Number(e.target.value); $("#s-ygoal-v", view).textContent = settings.yearGoal; saveSettings(); };
  $$("[data-set]", view).forEach((g) => (g.onclick = (e) => {
    const x = e.target.closest("[data-v]"); if (!x) return;
    const v = x.dataset.v;
    settings[g.dataset.sub][g.dataset.set] = v === "true" ? true : v === "false" ? false : (g.dataset.sub === "limits" || (g.dataset.sub === "world" && ["walkSpeed", "overworldSpeed", "houndAggro", "lanternRadius", "worldZoom", "realmRewards", "realmStaminaRegen", "realmDamageTaken"].includes(g.dataset.set))) ? Number(v) : v;
    saveSettings();
    $$("button", g).forEach((y) => y.setAttribute("aria-pressed", String(y === x)));
    if (g.dataset.sub === "a11y") {
      const label = $("#s-a11y-" + g.dataset.set, view)?.textContent?.trim() || "Accessibility preference";
      const status = $("#a11y-status", view);
      if (status) status.textContent = `${label}: ${x.textContent.trim()} selected.`;
    }
  }));
  $$("[data-bool]", view).forEach((c) => (c.onchange = () => { settings.manga[c.dataset.bool] = c.checked; saveSettings(); }));
  $$("[data-a11y]", view).forEach((c) => (c.onchange = () => { settings.a11y[c.dataset.a11y] = c.checked; saveSettings(); }));
  wireSync(view);
  (await import("../reminders.js")).wireReminderPanel(view, () => render(view, _name, ["reminder"]));
  (await import("../privacy.js")).wirePrivacyPanel(view, () => render(view, _name, ["privacy"]));
  $("#s-persist", view)?.addEventListener("click", async () => { const ok = await navigator.storage.persist().catch(() => false); toast(ok ? "Storage is protected." : "Your browser didn't allow it. Installing Kitsune as an app usually helps."); render(view, _name, params); });
  import("../world/mindai.js").then(({ getRateStatus, resetRateLimits }) => {
    const show = () => { const r = getRateStatus(), el = $("#s-rate-status", view); if (el) el.textContent = r.max ? `${r.used}/${r.max} AI voice calls used this minute${r.wait ? ` · ${r.wait}s cooldown` : ""}` : `${r.used} AI voice calls used this minute (Unlimited)`; };
    show();
    $("#s-rate-reset", view)?.addEventListener("click", () => { resetRateLimits(); show(); toast("Rate limit counter reset."); });
  }).catch(() => {});
  $("#s-backup", view).onclick = () => backup($("#s-withfiles", view).checked, $("#s-status", view));
  $("#s-restore", view).onchange = (e) => e.target.files[0] && restore(e.target.files[0], $("#s-status", view));
  $("#s-reset", view).onclick = async () => {
    if (!(await confirmBox("Delete everything?", "Your library, added files, progress, highlights, notes, stats and settings are removed from this browser. This can't be undone.", "Delete everything"))) return;
    await idb.clear("items"); await idb.clear("kv");
    try { Object.keys(localStorage).filter((k) => k.startsWith("kitsune.")).forEach((k) => localStorage.removeItem(k)); } catch {}
    location.hash = "home"; location.reload();
  };
}

async function wireSync(view) {
  const S = await import("../sync.js");
  const status = $("#sy-status", view), say = (t, err) => { status.className = "status" + (err ? " err" : ""); status.textContent = t; };
  const fileBtns = async () => {
    const box = $("#sy-file-btns", view);
    if (!box || !S.fileSyncSupported()) return;
    const h = await S.syncFileHandle();
    const last = Number(localStorage.getItem("kitsune.lastSync") || 0);
    box.innerHTML = h ? `<button class="btn btn-accent" type="button" id="sy-now">Sync now</button><button class="btn" type="button" id="sy-stop">Stop syncing</button>` : `<button class="btn btn-accent" type="button" id="sy-choose">Choose a sync file</button>`;
    if (h) say(`Syncing with ${h.name}${last ? `, last synced ${new Date(last).toLocaleString()}` : ""}.`);
    $("#sy-choose", view)?.addEventListener("click", async () => { try { const r = await S.chooseSyncFile(); say(r?.needsPermission ? "Kitsune needs permission to use that file." : `Synced. ${r.newItems ? plural(r.newItems, "title") + " added. " : ""}`); S.startAutoSync(); fileBtns(); } catch (e) { if (e.name !== "AbortError") say(e.message, true); } });
    $("#sy-now", view)?.addEventListener("click", async () => { try { const r = await S.syncNow({ ask: true }); say(r?.needsPermission ? "Kitsune needs permission to use the sync file." : `Synced${r.newItems ? `, ${plural(r.newItems, "title")} added` : ""}.`); fileBtns(); } catch (e) { say(e.message, true); } });
    $("#sy-stop", view)?.addEventListener("click", async () => { await S.forgetSyncFile(); say("Stopped syncing. The file is still where you saved it."); fileBtns(); });
  };
  fileBtns();
  $("#sy-copy", view).onclick = async () => {
    say("Making a sync code…");
    try {
      const code = await S.makeCode();
      try { await navigator.clipboard.writeText(code); say(`Copied a sync code (${Math.ceil(code.length / 1024)} KB). Paste it on your other device in Settings → Sync between devices.`); }
      catch { modal({ title: "Your sync code", body: `<p class="muted" style="margin-top:0">Copy all of this and paste it on your other device.</p><textarea class="field" readonly rows="8" style="width:100%;font:12px var(--f-mono);word-break:break-all">${esc(code)}</textarea>` }); say("Your sync code is ready."); }
    } catch (e) { say(e.message, true); }
  };
  $("#sy-paste", view).onclick = () => {
    const m = modal({ title: "Paste a sync code", body: `<form class="form" id="sy-f"><textarea class="field" id="sy-code" rows="7" placeholder="KITSUNE1…" style="width:100%;font:12px var(--f-mono)" required></textarea><p class="status" id="sy-f-s"></p></form>`,
      actions: `<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-accent" form="sy-f">Merge</button>` });
    $("#sy-f", m.root).onsubmit = async (e) => {
      e.preventDefault();
      const st = $("#sy-f-s", m.root);
      try { const r = await S.readCode($("#sy-code", m.root).value); m.close(); say(`Merged. ${plural(r.progress, "reading position")} checked${r.newItems ? `, ${plural(r.newItems, "title")} added` : ""}.`); }
      catch (err) { st.className = "status err"; st.textContent = err.message || "That code couldn't be read. Copy it again, all of it."; }
    };
  };
}

async function backup(withFiles, status) {
  status.className = "status"; status.textContent = "Packing your backup…";
  kvFlush();
  try {
    const JSZip = await getJSZip();
    const zip = new JSZip();
    const items = await idb.all("items"), kv = await idb.all("kv");
    const meta = [];
    let files = 0;
    for (const it of items) {
      const copy = { ...it, source: { ...it.source } };
      delete copy.offline; delete copy.offlineBytes; delete copy.source.epubBlob;
      if (it.coverBlob) { if (withFiles) zip.file(`files/${it.id}/cover`, it.coverBlob); delete copy.coverBlob; copy._cover = withFiles; }
      if (it.source?.kind === "blobs") { if (withFiles) { it.source.blobs.forEach((b, i) => zip.file(`files/${it.id}/${String(i).padStart(4, "0")}`, b)); files += it.source.blobs.length; copy.source.blobs = it.source.blobs.map((b) => b.type); } else copy.source.blobs = null; }
      if (it.source?.blob) { if (withFiles) { zip.file(`files/${it.id}/doc`, it.source.blob); files++; copy.source.blob = it.source.blob.type || "application/octet-stream"; } else copy.source.blob = null; }
      if (it.source?.kind === "server") continue;
      meta.push(copy);
    }
    zip.file("kitsune.json", JSON.stringify({ app: "Kitsune", version: 2, created: new Date().toISOString(), items: meta, kv }, null, 1));
    const blob = await zip.generateAsync({ type: "blob", compression: withFiles ? "STORE" : "DEFLATE" }, (m) => (status.textContent = `Packing your backup… ${Math.round(m.percent)}%`));
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `kitsune-backup-${new Date().toISOString().slice(0, 10)}.zip`;
    document.body.append(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(a.href), 30_000);
    status.textContent = `Backup ready: ${plural(meta.length, "item")}${withFiles ? `, ${plural(files, "file")}` : ""}, ${fmtBytes(blob.size)}.`;
  } catch (e) { status.className = "status err"; status.textContent = e.message; }
}

async function restore(file, status) {
  status.className = "status"; status.textContent = "Reading backup…";
  try {
    const JSZip = await getJSZip();
    let data, zip = null;
    if (/\.json$/i.test(file.name)) data = JSON.parse(await file.text());
    else { zip = await JSZip.loadAsync(file); data = JSON.parse(await zip.file("kitsune.json").async("string")); }
    if (data.app !== "Kitsune") throw new Error("That isn't a Kitsune backup.");
    let added = 0, skipped = 0;
    for (const it of data.items) {
      const s = it.source || {};
      const get = async (p, type) => { const f = zip?.file(p); return f ? new Blob([await f.async("arraybuffer")], { type }) : null; };
      if (s.kind === "blobs") {
        if (!s.blobs) { skipped++; continue; }
        const blobs = [];
        for (const [i, type] of s.blobs.entries()) { const b = await get(`files/${it.id}/${String(i).padStart(4, "0")}`, type); if (b) blobs.push(b); }
        if (!blobs.length) { skipped++; continue; }
        s.blobs = blobs;
      }
      if (s.blob !== undefined) { if (!s.blob) { skipped++; continue; } const b = await get(`files/${it.id}/doc`, s.blob); if (!b) { skipped++; continue; } s.blob = b; }
      if (it._cover) { it.coverBlob = await get(`files/${it.id}/cover`, "image/jpeg") || undefined; }
      delete it._cover;
      await idb.put("items", it); added++;
      status.textContent = `Restoring… ${added}`;
    }
    for (const row of data.kv || []) {
      const cur = await idb.get("kv", row.k);
      if (!cur || row.k === "settings") { await idb.put("kv", row); continue; }
      if (row.k === "stats") {
        const m = cur.v; for (const [d, v] of Object.entries(row.v.days || {})) if (!m.days[d] || m.days[d].secs < v.secs) m.days[d] = v;
        m.finished = [...m.finished, ...(row.v.finished || []).filter((f) => !m.finished.some((x) => x.id === f.id))];
        await idb.put("kv", { k: "stats", v: m });
      } else if (Array.isArray(row.v)) await idb.put("kv", { k: row.k, v: [...cur.v, ...row.v.filter((x) => !cur.v.some((y) => JSON.stringify(y) === JSON.stringify(x)))] });
      else if (typeof row.v === "object" && row.v) await idb.put("kv", { k: row.k, v: { ...row.v, ...cur.v } });
    }
    status.textContent = `Restored ${plural(added, "item")}${skipped ? ` (${skipped} saved without their files were skipped)` : ""}. Reloading…`;
    setTimeout(() => location.reload(), 1200);
  } catch (e) { status.className = "status err"; status.textContent = e.message || "That backup couldn't be read."; }
}
