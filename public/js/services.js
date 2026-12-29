// Subscriptions, library cards and stores you use, plus optional API keys.
// Most services have no public API, so "linking" means Kitsune remembers you use them
// and builds search links straight into each one. Where an account can really be read
// (AniList, Open Library reading lists, your OPDS server) it's linked properly.
import { kvGet, kvSet } from "./store.js";

// kind: manga | books | audio · access: sub (subscription) | free | library | store
export const SERVICES = [
  { id: "viz", name: "VIZ Shonen Jump", kind: "manga", access: "sub", search: "https://www.viz.com/search?search={q}" },
  { id: "mangaplus", name: "MANGA Plus", kind: "manga", access: "free", search: "https://mangaplus.shueisha.co.jp/search_result?keyword={q}" },
  { id: "kmanga", name: "K MANGA", kind: "manga", access: "sub", search: "https://kmanga.kodansha.com/search?keyword={q}" },
  { id: "azuki", name: "Azuki", kind: "manga", access: "sub", search: "https://www.azuki.co/series?q={q}" },
  { id: "comikey", name: "Comikey", kind: "manga", access: "sub", search: "https://comikey.com/comics/?q={q}" },
  { id: "webtoon", name: "WEBTOON", kind: "manga", access: "free", search: "https://www.webtoons.com/en/search?keyword={q}" },
  { id: "tapas", name: "Tapas", kind: "manga", access: "free", search: "https://tapas.io/search?q={q}" },
  { id: "bookwalker", name: "BOOK☆WALKER", kind: "manga", access: "store", search: "https://global.bookwalker.jp/search/?word={q}" },
  { id: "kindle", name: "Kindle", kind: "books", access: "store", search: "https://www.amazon.com/s?k={q}&i=digital-text" },
  { id: "kindleunlimited", name: "Kindle Unlimited", kind: "books", access: "sub", search: "https://www.amazon.com/s?k={q}+kindle+unlimited&i=digital-text" },
  { id: "kobo", name: "Kobo", kind: "books", access: "store", search: "https://www.kobo.com/us/en/search?query={q}" },
  { id: "playbooks", name: "Google Play Books", kind: "books", access: "store", search: "https://play.google.com/store/search?q={q}&c=books" },
  { id: "everand", name: "Everand", kind: "books", access: "sub", search: "https://www.everand.com/search?query={q}" },
  { id: "libby", name: "Libby (your library)", kind: "books", access: "library", search: "https://libbyapp.com/search/{libby}/search/query-{q}/page-1", needs: "libby" },
  { id: "hoopla", name: "Hoopla (your library)", kind: "books", access: "library", search: "https://www.hoopladigital.com/search?q={q}" },
  { id: "audible", name: "Audible", kind: "audio", access: "sub", search: "https://www.audible.com/search?keywords={q}" },
  { id: "spotify", name: "Spotify audiobooks", kind: "audio", access: "sub", search: "https://open.spotify.com/search/{q}/audiobooks" },
  { id: "librofm", name: "Libro.fm", kind: "audio", access: "store", search: "https://libro.fm/search?q={q}" },
  { id: "chirp", name: "Chirp", kind: "audio", access: "store", search: "https://www.chirpbooks.com/search?q={q}" },
  { id: "mangadex", name: "MangaDex", kind: "manga", access: "free", search: "https://mangadex.org/search?q={q}" },
  { id: "globalcomix", name: "GlobalComix", kind: "manga", access: "sub", search: "https://globalcomix.com/search?q={q}" },
  { id: "lezhin", name: "Lezhin", kind: "manga", access: "store", search: "https://www.lezhinus.com/en/search?q={q}" },
  { id: "tappytoon", name: "Tappytoon", kind: "manga", access: "store", search: "https://www.tappytoon.com/en/search?q={q}" },
  { id: "manta", name: "Manta", kind: "manga", access: "sub", search: "https://manta.net/en/search?query={q}" },
  { id: "mangaup", name: "Manga UP!", kind: "manga", access: "free", search: "https://global.manga-up.com/en/search?keyword={q}" },
  { id: "mangaplaza", name: "MangaPlaza", kind: "manga", access: "sub", search: "https://mangaplaza.com/search/?keyword={q}" },
  { id: "mangaplanet", name: "Manga Planet", kind: "manga", access: "sub", search: "https://mangaplanet.com/search?q={q}" },
  { id: "mangamo", name: "Mangamo", kind: "manga", access: "sub", search: "https://www.mangamo.com/search?q={q}" },
  { id: "inkr", name: "INKR Comics", kind: "manga", access: "sub", search: "https://inkr.com/search?q={q}" },
  { id: "namicomi", name: "NamiComi", kind: "manga", access: "free", search: "https://namicomi.com/en/search?q={q}" },
  { id: "comicwalker", name: "KadoComi (ComicWalker)", kind: "manga", access: "free", search: "https://comic-walker.com/search/?keyword={q}" },
  { id: "pixivcomic", name: "pixiv Comic", kind: "manga", access: "free", search: "https://comic.pixiv.net/search?q={q}" },
  { id: "comicfuz", name: "COMIC FUZ", kind: "manga", access: "free", search: "https://comic-fuz.com/search?word={q}" },
  { id: "alphapolis", name: "AlphaPolis", kind: "manga", access: "free", search: "https://www.alphapolis.co.jp/search?query={q}" },
  { id: "pocketcomics", name: "Pocket Comics", kind: "manga", access: "store", search: "https://www.pocketcomics.com/search?keyword={q}" },
  { id: "yenpress", name: "Yen Press", kind: "manga", access: "store", search: "https://yenpress.com/search?q={q}" },
  { id: "sevenseas", name: "Seven Seas", kind: "manga", access: "store", search: "https://sevenseasentertainment.com/?s={q}" },
  { id: "jnovel", name: "J-Novel Club", kind: "manga", access: "sub", search: "https://j-novel.club/series?search={q}" },
  { id: "comicsplus", name: "Comics Plus (library)", kind: "manga", access: "library", search: "https://comicsplusapp.com/search?q={q}" },
  { id: "comicbookplus", name: "Comic Book Plus", kind: "manga", access: "free", search: "https://comicbookplus.com/?cid=&search={q}" },
  { id: "dcm", name: "Digital Comic Museum", kind: "manga", access: "free", search: "https://digitalcomicmuseum.com/index.php?dlsearch={q}" },
  { id: "itchcomics", name: "itch.io Comics", kind: "manga", access: "store", search: "https://itch.io/comics?q={q}" },
  { id: "mangaupdates", name: "MangaUpdates", kind: "manga", access: "free", search: "https://www.mangaupdates.com/series.html?search={q}" },
  { id: "myanimelist", name: "MyAnimeList Manga", kind: "manga", access: "free", search: "https://myanimelist.net/manga.php?q={q}" },
  { id: "anilist", name: "AniList Manga", kind: "manga", access: "free", search: "https://anilist.co/search/manga?search={q}" },
  { id: "kitsu_svc", name: "Kitsu Manga", kind: "manga", access: "free", search: "https://kitsu.app/manga?text={q}" },
  { id: "openlibrary", name: "Open Library", kind: "books", access: "library", search: "https://openlibrary.org/search?q={q}" },
  { id: "bookshop", name: "Bookshop.org", kind: "books", access: "store", search: "https://bookshop.org/books?keywords={q}" },
  { id: "doab", name: "DOAB (Open Books)", kind: "books", access: "free", search: "https://directory.doabooks.org/discover?query={q}" },
  { id: "arxiv_svc", name: "arXiv", kind: "books", access: "free", search: "https://arxiv.org/search/?query={q}&searchtype=all" },
  { id: "storygraph", name: "The StoryGraph", kind: "books", access: "free", search: "https://app.thestorygraph.com/browse?search_term={q}" },
  { id: "archiveorg", name: "Internet Archive", kind: "books", access: "free", search: "https://archive.org/search?query={q}" },
  { id: "standardebooks", name: "Standard Ebooks", kind: "books", access: "free", search: "https://standardebooks.org/ebooks?query={q}" },
  { id: "gutenberg_svc", name: "Project Gutenberg", kind: "books", access: "free", search: "https://www.gutenberg.org/ebooks/search/?query={q}" },
  { id: "librivox_svc", name: "LibriVox", kind: "audio", access: "free", search: "https://librivox.org/search?q={q}&search_form=advanced" },
  { id: "goodreads", name: "Goodreads", kind: "books", access: "free", search: "https://www.goodreads.com/search?q={q}" },
  { id: "hardcover", name: "Hardcover", kind: "books", access: "free", search: "https://hardcover.app/search?q={q}" },
  { id: "vizmanga", name: "VIZ Manga", kind: "manga", access: "sub", search: "https://www.viz.com/search?search={q}" },
  { id: "toomics", name: "Toomics", kind: "manga", access: "sub", search: "https://toomics.com/en/webtoon/search?keyword={q}" },
  { id: "webnovel", name: "Webnovel Comics", kind: "manga", access: "free", search: "https://www.webnovel.com/search?keywords={q}&type=comic" },
  { id: "crunchyroll", name: "Crunchyroll Manga", kind: "manga", access: "sub", search: "https://www.crunchyroll.com/search?q={q}" },
  { id: "irodori", name: "Irodori Comics", kind: "manga", access: "store", search: "https://irodoricomics.com/search?q={q}" },
  { id: "animeplanet", name: "Anime-Planet", kind: "manga", access: "free", search: "https://www.anime-planet.com/manga/all?name={q}" },
  { id: "fable", name: "Fable", kind: "books", access: "free", search: "https://fable.co/search?q={q}" },
  { id: "applebooks", name: "Apple Books", kind: "books", access: "store", search: "https://books.apple.com/us/search?term={q}" },
  { id: "bn_nook", name: "Barnes & Noble", kind: "books", access: "store", search: "https://www.barnesandnoble.com/s/{q}" },
  { id: "bookbub", name: "BookBub", kind: "books", access: "free", search: "https://www.bookbub.com/search?search={q}" },
  { id: "royalroad", name: "Royal Road", kind: "books", access: "free", search: "https://www.royalroad.com/fictions/search?title={q}" },
  { id: "inkitt", name: "Inkitt", kind: "books", access: "free", search: "https://www.inkitt.com/search?q={q}" },
  { id: "smashwords", name: "Smashwords", kind: "books", access: "store", search: "https://www.smashwords.com/books/search?query={q}" },
  { id: "darkhorse", name: "Dark Horse Digital", kind: "manga", access: "store", search: "https://digital.darkhorse.com/search/?q={q}" },
  { id: "kodansha", name: "Kodansha Comics", kind: "manga", access: "store", search: "https://kodansha.us/series/?q={q}" },
  { id: "hathitrust", name: "HathiTrust", kind: "books", access: "library", search: "https://catalog.hathitrust.org/Search/Home?lookfor={q}" },
  { id: "ndl_svc", name: "National Diet Library", kind: "books", access: "free", search: "https://ndlsearch.ndl.go.jp/search?cs=bib&display=panel&from=0&size=20&keyword={q}" },
  { id: "anilist_svc", name: "AniList", kind: "manga", access: "free", search: "https://anilist.co/search/manga?search={q}" },
  { id: "voyceme", name: "VoyceMe", kind: "manga", access: "free", search: "https://www.voyce.me/search?q={q}" },
  { id: "hiveworks", name: "Hiveworks Comics", kind: "manga", access: "free", search: "https://hiveworkscomics.com/?s={q}" },
  { id: "bilibilicomics", name: "Bilibili Comics", kind: "manga", access: "free", search: "https://www.bilibilicomics.com/search?keyword={q}" },
  { id: "kakaopage", name: "KakaoPage", kind: "manga", access: "free", search: "https://page.kakao.com/search/result?keyword={q}" },
  { id: "naverwebtoon", name: "Naver Webtoon (KR)", kind: "manga", access: "free", search: "https://comic.naver.com/search?keyword={q}" },
  { id: "piccoma", name: "piccoma (JP)", kind: "manga", access: "free", search: "https://piccoma.com/web/search/result?word={q}" },
  { id: "shonenjumpplus", name: "Shonen Jump+ (JP)", kind: "manga", access: "free", search: "https://shonenjumpplus.com/search?q={q}" },
  { id: "tonarinoyj", name: "Tonari no Young Jump", kind: "manga", access: "free", search: "https://tonarinoyj.jp/search?q={q}" },
  { id: "comicdays", name: "Comic DAYS (JP)", kind: "manga", access: "free", search: "https://comic-days.com/search?q={q}" },
  { id: "sundaywebry", name: "Sunday Webry (JP)", kind: "manga", access: "free", search: "https://www.sunday-webry.com/search?q={q}" },
  { id: "fantagraphics", name: "Fantagraphics", kind: "manga", access: "store", search: "https://www.fantagraphics.com/search?q={q}" },
  { id: "drawnandquarterly", name: "Drawn & Quarterly", kind: "manga", access: "store", search: "https://drawnandquarterly.com/?s={q}" },
  { id: "firstsecond", name: "First Second Books", kind: "manga", access: "store", search: "https://us.macmillan.com/search/?q={q}" },
  { id: "imagecomics", name: "Image Comics", kind: "manga", access: "store", search: "https://imagecomics.com/search?q={q}" },
  { id: "boomstudios", name: "BOOM! Studios", kind: "manga", access: "store", search: "https://www.boom-studios.com/?s={q}" },
  { id: "idwpublishing", name: "IDW Publishing", kind: "manga", access: "store", search: "https://idwpublishing.com/search?q={q}" },
  { id: "marvelunlimited", name: "Marvel Unlimited", kind: "manga", access: "sub", search: "https://www.marvel.com/search?limit=20&query={q}&offset=0" },
  { id: "dcuniverse", name: "DC Universe Infinite", kind: "manga", access: "sub", search: "https://www.dcuniverseinfinite.com/search/{q}" },
  { id: "denpa", name: "DENPA", kind: "manga", access: "store", search: "https://denpa.pub/search?q={q}" },
  { id: "vertical", name: "Vertical / Kodansha", kind: "manga", access: "store", search: "https://kodansha.us/series/?q={q}" },
  { id: "ghostship", name: "Square Enix Manga", kind: "manga", access: "store", search: "https://squareenixmangaandbooks.square-enix-games.com/en-us/search?q={q}" },
  { id: "ablaze", name: "Ablaze Publishing", kind: "manga", access: "store", search: "https://www.ablazepublishing.com/search?q={q}" },
  { id: "glacierbay", name: "Glacier Bay Books", kind: "manga", access: "store", search: "https://glacierbaybooks.com/?s={q}" },
  { id: "kuma", name: "KUMA Manga", kind: "manga", access: "store", search: "https://www.kuma-manga.com/search?q={q}" },
  { id: "shikimori_svc", name: "Shikimori", kind: "manga", access: "free", search: "https://shikimori.one/mangas?search={q}" },
  { id: "bangumi_svc", name: "Bangumi (bgm.tv)", kind: "manga", access: "free", search: "https://bgm.tv/subject_search/{q}?cat=1" },
  { id: "comicvine", name: "Comic Vine", kind: "manga", access: "free", search: "https://comicvine.gamespot.com/search/?q={q}" },
  { id: "leaguecomics", name: "League of Comic Geeks", kind: "manga", access: "free", search: "https://leagueofcomicgeeks.com/search?keyword={q}" },
  { id: "ao3_svc", name: "Archive of Our Own (AO3)", kind: "books", access: "free", search: "https://archiveofourown.org/works/search?work_search%5Bquery%5D={q}" },
  { id: "scribblehub", name: "Scribble Hub", kind: "books", access: "free", search: "https://www.scribblehub.com/?s={q}&post_type=fictionposts" },
  { id: "wattpad", name: "Wattpad", kind: "books", access: "free", search: "https://www.wattpad.com/search/{q}" },
  { id: "novelsupdates", name: "Novel Updates", kind: "books", access: "free", search: "https://www.novelupdates.com/series-finder/?sf=1&sh={q}" },
  { id: "wuxiaworld", name: "Wuxiaworld", kind: "books", access: "sub", search: "https://www.wuxiaworld.com/search?q={q}" },
  { id: "bookwyrm_svc", name: "BookWyrm", kind: "books", access: "free", search: "https://bookwyrm.social/search?q={q}" },
  { id: "literal_svc", name: "Literal.club", kind: "books", access: "free", search: "https://literal.club/search?q={q}" },
  { id: "librarything_svc", name: "LibraryThing", kind: "books", access: "free", search: "https://www.librarything.com/search.php?search={q}" },
  { id: "worldcat", name: "WorldCat (libraries)", kind: "books", access: "library", search: "https://search.worldcat.org/search?q={q}" },
  { id: "gallica", name: "Gallica (BnF)", kind: "books", access: "free", search: "https://gallica.bnf.fr/services/engine/search/sru?query={q}" },
  { id: "europeana_svc", name: "Europeana", kind: "books", access: "free", search: "https://www.europeana.eu/en/search?query={q}" },
  { id: "dpla_svc", name: "DPLA", kind: "books", access: "free", search: "https://dp.la/search?q={q}" },
  { id: "loc_svc", name: "Library of Congress", kind: "books", access: "free", search: "https://www.loc.gov/search/?q={q}&fa=original-format:book/printed+material" },
  { id: "wikisource_svc", name: "Wikisource", kind: "books", access: "free", search: "https://en.wikisource.org/w/index.php?search={q}" },
  { id: "wikibooks_svc", name: "Wikibooks", kind: "books", access: "free", search: "https://en.wikibooks.org/w/index.php?search={q}" },
  { id: "manybooks", name: "ManyBooks", kind: "books", access: "free", search: "https://manybooks.net/search-book?search={q}" },
  { id: "feedbooks", name: "Feedbooks", kind: "books", access: "store", search: "https://www.feedbooks.com/search?query={q}" },
  { id: "globalgrey", name: "Global Grey Ebooks", kind: "books", access: "free", search: "https://www.globalgreyebooks.com/index.html#search={q}" },
  { id: "openstax", name: "OpenStax Textbooks", kind: "books", access: "free", search: "https://openstax.org/subjects" },
  { id: "oapen", name: "OAPEN Library", kind: "books", access: "free", search: "https://library.oapen.org/discover?query={q}" },
  { id: "semantic_svc", name: "Semantic Scholar", kind: "books", access: "free", search: "https://www.semanticscholar.org/search?q={q}" },
  { id: "openalex_svc", name: "OpenAlex", kind: "books", access: "free", search: "https://openalex.org/works?page=1&filter=default.search:{q}" },
  { id: "crossref", name: "Crossref Metadata", kind: "books", access: "free", search: "https://search.crossref.org/?q={q}" },
  { id: "annas_archive_note", name: "Project MUSE Open", kind: "books", access: "free", search: "https://muse.jhu.edu/search?action=search&query=content:{q}:and&min=1&max=10&t=header" },
  { id: "isbnsearch", name: "ISBN Search", kind: "books", access: "free", search: "https://isbnsearch.org/search?s={q}" },
  { id: "thriftbooks", name: "ThriftBooks", kind: "books", access: "store", search: "https://www.thriftbooks.com/browse/?b.search={q}" },
  { id: "betterworldbooks", name: "Better World Books", kind: "books", access: "store", search: "https://www.betterworldbooks.com/search/results?q={q}" },
  { id: "powells", name: "Powell's Books", kind: "books", access: "store", search: "https://www.powells.com/searchresults?keyword={q}" },
  { id: "bookdepository_alt", name: "Blackwell's Books", kind: "books", access: "store", search: "https://blackwells.co.uk/bookshop/search/?keyword={q}" },
  { id: "audiobookscom", name: "Audiobooks.com", kind: "audio", access: "sub", search: "https://www.audiobooks.com/search/book/{q}" },
  { id: "downpour", name: "Downpour", kind: "audio", access: "store", search: "https://www.downpour.com/catalogsearch/result/?q={q}" },
  { id: "kobo_audio", name: "Kobo Audiobooks", kind: "audio", access: "store", search: "https://www.kobo.com/us/en/search?query={q}&fcmedia=AudioBook" },
  { id: "google_audio", name: "Google Play Audiobooks", kind: "audio", access: "store", search: "https://play.google.com/store/search?q={q}&c=audiobooks" },
  { id: "apple_audio", name: "Apple Books Audio", kind: "audio", access: "store", search: "https://books.apple.com/us/search?term={q}" },
  { id: "hoopla_audio", name: "Hoopla Audiobooks", kind: "audio", access: "library", search: "https://www.hoopladigital.com/search?q={q}&kindId=8" },
  { id: "storytel", name: "Storytel", kind: "audio", access: "sub", search: "https://www.storytel.com/search?q={q}" },
  { id: "nextory", name: "Nextory", kind: "audio", access: "sub", search: "https://nextory.com/search/{q}" },
  { id: "loyalbooks", name: "Loyal Books", kind: "audio", access: "free", search: "https://www.loyalbooks.com/search?q={q}" },
  { id: "pocketcasts", name: "Pocket Casts", kind: "audio", access: "free", search: "https://pocketcasts.com/search?q={q}" },
  { id: "podcastindex", name: "Podcast Index", kind: "audio", access: "free", search: "https://podcastindex.org/search?q={q}" },
  { id: "archive_audio", name: "Internet Archive Audio", kind: "audio", access: "free", search: "https://archive.org/search?query={q}+AND+mediatype:audio" },
  { id: "booklive", name: "BookLive", kind: "manga", access: "store", search: "https://booklive.jp/search/keyword?keyword={q}" },
  { id: "cmoa", name: "Comic Seymour (cmoa)", kind: "manga", access: "store", search: "https://www.cmoa.jp/search/result/?header_word={q}" },
  { id: "ebookjapan", name: "eBookJapan", kind: "manga", access: "store", search: "https://ebookjapan.yahoo.co.jp/search/?keyword={q}" },
  { id: "magapoke", name: "Magazine Pocket", kind: "manga", access: "free", search: "https://pocket.shonenmagazine.com/search?q={q}" },
  { id: "naverseries", name: "Naver Series", kind: "manga", access: "store", search: "https://series.naver.com/search/search.series?t=comic&q={q}" },
  { id: "fanfiction_net", name: "FanFiction.net", kind: "books", access: "free", search: "https://www.fanfiction.net/search/?keywords={q}&ready=1&type=story" },
  { id: "spacebattles", name: "SpaceBattles", kind: "books", access: "free", search: "https://forums.spacebattles.com/search/?q={q}&t=post" },
  { id: "kakuyomu", name: "Kakuyomu", kind: "books", access: "free", search: "https://kakuyomu.jp/search?q={q}" },
  { id: "syosetu", name: "Shosetsuka ni Naro", kind: "books", access: "free", search: "https://yomou.syosetu.com/search.php?word={q}" },
  { id: "trove", name: "Trove (Australia)", kind: "books", access: "library", search: "https://trove.nla.gov.au/search/category/books?keyword={q}" },
  { id: "abebooks", name: "AbeBooks", kind: "books", access: "store", search: "https://www.abebooks.com/servlet/SearchResults?kn={q}" },
  { id: "kobo_plus", name: "Kobo Plus", kind: "books", access: "sub", search: "https://www.kobo.com/us/en/search?query={q}&fcsearchfield=KoboPlus" },
  { id: "scribd", name: "Scribd", kind: "books", access: "sub", search: "https://www.scribd.com/search?query={q}" },
  { id: "google_scholar", name: "Google Scholar", kind: "books", access: "free", search: "https://scholar.google.com/scholar?q={q}" },
  { id: "pubmed_svc", name: "PubMed", kind: "books", access: "free", search: "https://pubmed.ncbi.nlm.nih.gov/?term={q}" },
  { id: "wikipedia_svc", name: "Wikipedia", kind: "books", access: "free", search: "https://en.wikipedia.org/w/index.php?search={q}" },
  { id: "apple_podcasts_svc", name: "Apple Podcasts", kind: "audio", access: "free", search: "https://podcasts.apple.com/us/search?term={q}" },
  { id: "bookbeat", name: "BookBeat", kind: "audio", access: "sub", search: "https://www.bookbeat.com/search?q={q}" },
  { id: "bbc_sounds", name: "BBC Sounds", kind: "audio", access: "free", search: "https://www.bbc.co.uk/sounds/search?q={q}" },
  { id: "listennotes", name: "Listen Notes", kind: "audio", access: "free", search: "https://www.listennotes.com/search/?q={q}" },
  { id: "audiobookstore", name: "AudiobookSTORE", kind: "audio", access: "store", search: "https://audiobookstore.com/search/?q={q}" },
];
export const ACCESS_LABEL = { sub: "Subscription", free: "Free app", library: "Library card", store: "Store" };

export async function getSubs() { return { services: [], libby: "", olUser: "", ...(await kvGet("subscriptions", {})) }; }
export async function setSubs(s) { kvSet("subscriptions", s); }
export async function getKeys() { return { google: "", europeana: "", dpla: "", ...(await kvGet("apiKeys", {})) }; }
export async function setKeys(k) { kvSet("apiKeys", k); }

export function serviceLink(svc, q, subs) {
  if (svc.needs === "libby" && !subs.libby) return null;
  return svc.search.replace("{q}", encodeURIComponent(q)).replace("{libby}", encodeURIComponent(subs.libby || ""));
}

// ---------- Google Books (works without a key, but the shared free quota runs out) ----------
export async function googleBooks(q, { free = false, start = 0, max = 20 } = {}) {
  const keys = await getKeys();
  const p = new URLSearchParams({ q, maxResults: String(max), startIndex: String(start), printType: "books" });
  if (free) p.set("filter", "free-ebooks");
  if (keys.google) p.set("key", keys.google);
  let r;
  try { r = await fetch("https://www.googleapis.com/books/v1/volumes?" + p, { signal: AbortSignal.timeout(15_000) }); }
  catch { throw new Error("Google Books didn't answer."); }
  const d = await r.json().catch(() => ({}));
  if (r.status === 429 || d.error?.code === 429) throw Object.assign(new Error(keys.google ? "Your Google Books key has used today's quota." : "Google Books' shared free quota is used up for now. Add your own free API key in Accounts & keys to keep searching."), { quota: true });
  if (d.error) throw new Error(d.error.message || "Google Books returned an error.");
  return {
    total: d.totalItems || 0,
    results: (d.items || []).map((v) => {
      const i = v.volumeInfo || {}, a = v.accessInfo || {}, s = v.saleInfo || {};
      return {
        id: v.id, title: i.title + (i.subtitle ? `: ${i.subtitle}` : ""), authors: i.authors || [], year: (i.publishedDate || "").slice(0, 4),
        cover: (i.imageLinks?.thumbnail || i.imageLinks?.smallThumbnail || "").replace(/^http:/, "https:").replace("&edge=curl", "") || null,
        description: (i.description || "").replace(/<[^>]+>/g, ""), pages: i.pageCount, lang: i.language, isbn: (i.industryIdentifiers || []).find((x) => /ISBN/.test(x.type))?.identifier,
        view: a.viewability, publicDomain: !!a.publicDomain, readLink: a.webReaderLink || i.previewLink, preview: i.previewLink,
        epub: a.epub?.downloadLink || null, pdf: a.pdf?.downloadLink || null, saleability: s.saleability, price: s.retailPrice ? `${s.retailPrice.amount} ${s.retailPrice.currencyCode}` : null, buy: s.buyLink || null,
      };
    }),
  };
}

// ---------- Europeana (public demo key built in; your own key raises limits) ----------
export async function europeana(q, { start = 1, type = "TEXT" } = {}) {
  const keys = await getKeys();
  const p = new URLSearchParams({ wskey: keys.europeana || "api2demo", query: q, rows: "24", start: String(start), reusability: "open", media: "true", profile: "minimal" });
  if (type) p.append("qf", `TYPE:${type}`);
  const r = await fetch("https://api.europeana.eu/record/v2/search.json?" + p, { signal: AbortSignal.timeout(15_000) });
  if (!r.ok) throw new Error(`Europeana answered ${r.status}.`);
  const d = await r.json().catch(() => { throw new Error("Europeana returned invalid JSON."); });
  if (!d.success) throw new Error(d.error || "Europeana returned an error.");
  return {
    total: d.totalResults || 0,
    results: (d.items || []).map((x) => ({ id: x.id, title: (x.title || [])[0] || "Untitled", creator: (x.dcCreator || [])[0] || "", year: (x.year || [])[0] || "", cover: (x.edmPreview || [])[0] || null,
      provider: (x.dataProvider || [])[0] || "", rights: (x.rights || [])[0] || "", manifest: `https://iiif.europeana.eu/presentation${x.id}/manifest`, link: x.guid })),
  };
}

// ---------- DPLA (needs your own free key) ----------
export async function dpla(q) {
  const keys = await getKeys();
  if (!keys.dpla) return null;
  const p = new URLSearchParams({ q, api_key: keys.dpla, page_size: "12", "sourceResource.type": "text" });
  const r = await fetch("https://api.dp.la/v2/items?" + p, { signal: AbortSignal.timeout(15_000) });
  if (!r.ok) throw new Error(`DPLA answered ${r.status}.`);
  const d = await r.json().catch(() => { throw new Error("DPLA returned invalid JSON."); });
  if (d.error) throw new Error(d.message || "DPLA returned an error.");
  return (d.docs || []).map((x) => ({ title: [].concat(x.sourceResource?.title || "Untitled")[0], creator: [].concat(x.sourceResource?.creator || "")[0], link: x.isShownAt, cover: x.object || null, provider: x.provider?.name || "", rights: [].concat(x.rights || "")[0] }));
}

// ---------- Open Library public reading lists ----------
export async function openLibraryShelves(user) {
  const shelves = { "want-to-read": "Want to read", "currently-reading": "Reading", "already-read": "Read" };
  const out = {};
  for (const [k, label] of Object.entries(shelves)) {
    const r = await fetch(`https://openlibrary.org/people/${encodeURIComponent(user)}/books/${k}.json?limit=100`, { signal: AbortSignal.timeout(20_000) });
    if (r.status === 404) throw new Error("Open Library has no public reading log for that username.");
    if (!r.ok) throw new Error(`Open Library answered ${r.status}.`);
    const d = await r.json().catch(() => { throw new Error("Open Library returned invalid JSON."); });
    out[label] = (d.reading_log_entries || []).map((e) => ({ title: e.work?.title, author: (e.work?.author_names || [])[0] || "", year: e.work?.first_publish_year, cover: e.work?.cover_id ? `https://covers.openlibrary.org/b/id/${e.work.cover_id}-M.jpg` : null, key: e.work?.key }));
  }
  return out;
}

// ---------- Additional public account readers (through Kitsune's API) ----------
async function fetchAccountApi(path) {
  let r;
  try { r = await fetch(`/api/${path}`, { signal: AbortSignal.timeout(25_000) }); }
  catch { throw new Error("Couldn't reach Kitsune's server. Try again in a moment."); }
  const d = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(d.error || `Server answered ${r.status}.`);
  return d;
}

export async function anilistAccountShelves(user) {
  const d = await fetchAccountApi(`anilist/user/${encodeURIComponent(String(user || "").trim())}`);
  const LABEL = { CURRENT: "Reading", PLANNING: "Want to read", COMPLETED: "Read", PAUSED: "Paused", DROPPED: "Dropped", REPEATING: "Rereading" };
  const shelves = {};
  for (const e of d.entries || []) {
    const m = e.media || {};
    const label = LABEL[e.status] || "Other";
    (shelves[label] ||= []).push({
      title: m.title || "Untitled",
      author: "",
      cover: m.cover || null,
      progress: e.progress || e.progressVolumes || 0,
      rating: e.score || 0,
      url: m.url || "",
    });
  }
  return { source: "AniList", user: d.user?.name || user, avatar: d.user?.avatar || null, url: d.user?.url || "", shelves };
}

export const kitsuAccountShelves = (user) => fetchAccountApi(`kitsu/user/${encodeURIComponent(String(user || "").trim())}`);
export const malAccountShelves = (user) => fetchAccountApi(`mal/user/${encodeURIComponent(String(user || "").trim())}`);
export const mangadexListShelves = (idOrUrl) => {
  const m = String(idOrUrl || "").trim().match(/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i);
  if (!m) return Promise.reject(new Error("Paste a public MangaDex list link or UUID."));
  return fetchAccountApi(`mangadex/list/${encodeURIComponent(m[1])}`);
};
export const shikimoriAccountShelves = (user) => fetchAccountApi(`shikimori/user/${encodeURIComponent(String(user || "").trim())}`);
export const bangumiAccountShelves = (user) => fetchAccountApi(`bangumi/user/${encodeURIComponent(String(user || "").trim())}`);
export const goodreadsAccountShelves = (idOrUrl) => {
  const m = String(idOrUrl || "").trim().match(/(?:user\/show\/|^)(\d{1,12})(?:[-/]|$)/i);
  if (!m) return Promise.reject(new Error("Paste your Goodreads profile URL (or numeric user ID)."));
  return fetchAccountApi(`goodreads/user/${encodeURIComponent(m[1])}`);
};
export const bookwyrmAccountShelves = (handle) => fetchAccountApi(`bookwyrm/user?handle=${encodeURIComponent(String(handle || "").trim())}`);
export const librarythingAccountShelves = (user) => fetchAccountApi(`librarything/user/${encodeURIComponent(String(user || "").trim())}`);
export const archiveAccountShelves = (user) => fetchAccountApi(`archive/user/${encodeURIComponent(String(user || "").trim().replace(/^@/, ""))}`);
export const mangaupdatesListShelves = (idOrUrl) => {
  const m = String(idOrUrl || "").trim().match(/(?:lists\/public\/|^)(\d{1,12})(?:[/?#]|$)/i);
  if (!m) return Promise.reject(new Error("Paste a public MangaUpdates list link or numeric list ID."));
  return fetchAccountApi(`mangaupdates/list/${encodeURIComponent(m[1])}`);
};
export const literalAccountShelves = (handle) => fetchAccountApi(`literal/user/${encodeURIComponent(String(handle || "").trim().replace(/^@/, ""))}`);
export const inventaireAccountShelves = (user) => fetchAccountApi(`inventaire/user/${encodeURIComponent(String(user || "").trim().replace(/^@/, ""))}`);
export const librivoxAuthorShelves = (name) => fetchAccountApi(`librivox/author/${encodeURIComponent(String(name || "").trim())}`);
export const ao3AccountShelves = (user) => fetchAccountApi(`ao3/user/${encodeURIComponent(String(user || "").trim().replace(/^@/, ""))}`);
export const animePlanetAccountShelves = (user) => fetchAccountApi(`animeplanet/user/${encodeURIComponent(String(user || "").trim().replace(/^@/, ""))}`);
export const standardEbooksFeedShelves = (topic = "new-releases") => fetchAccountApi(`standard/feed?topic=${encodeURIComponent(String(topic || "new-releases").trim())}`);
export const arxivAuthorShelves = (name) => fetchAccountApi(`arxiv/author/${encodeURIComponent(String(name || "").trim())}`);
export const orcidAccountShelves = (idOrUrl) => {
  const m = String(idOrUrl || "").trim().match(/(\d{4}-\d{4}-\d{4}-\d{3}[\dX])/i);
  if (!m) return Promise.reject(new Error("Enter a valid ORCID iD (like 0000-0002-1825-0097)."));
  return fetchAccountApi(`orcid/user/${encodeURIComponent(m[1].toUpperCase())}`);
};
export const openalexAuthorShelves = (name) => fetchAccountApi(`openalex/author/${encodeURIComponent(String(name || "").trim())}`);
export const semanticScholarAuthorShelves = (idOrUrl) => {
  const m = String(idOrUrl || "").trim().match(/(\d{4,15})/);
  if (!m) return Promise.reject(new Error("Paste a Semantic Scholar author URL or numeric ID."));
  return fetchAccountApi(`semanticscholar/author/${encodeURIComponent(m[1])}`);
};
export const substackAccountShelves = (pub) => fetchAccountApi(`substack/user/${encodeURIComponent(String(pub || "").trim())}`);
export const mediumAccountShelves = (user) => fetchAccountApi(`medium/user/${encodeURIComponent(String(user || "").trim())}`);
export const devtoAccountShelves = (user) => fetchAccountApi(`devto/user/${encodeURIComponent(String(user || "").trim().replace(/^@/, ""))}`);
export const blueskyAccountShelves = (handle) => fetchAccountApi(`bluesky/user/${encodeURIComponent(String(handle || "").trim().replace(/^@/, ""))}`);
export const mastodonAccountShelves = (handle) => fetchAccountApi(`mastodon/user?handle=${encodeURIComponent(String(handle || "").trim())}`);
export const hnAccountShelves = (user) => fetchAccountApi(`hn/user/${encodeURIComponent(String(user || "").trim())}`);
export const pinboardAccountShelves = (user) => fetchAccountApi(`pinboard/user/${encodeURIComponent(String(user || "").trim())}`);
export const raindropCollectionShelves = (idOrUrl) => {
  const m = String(idOrUrl || "").trim().match(/(\d{5,15})/);
  if (!m) return Promise.reject(new Error("Paste a public Raindrop.io collection link or numeric ID."));
  return fetchAccountApi(`raindrop/collection/${encodeURIComponent(m[1])}`);
};
export const redditFeedShelves = (target) => fetchAccountApi(`reddit/feed?target=${encodeURIComponent(String(target || "").trim())}`);
export const genericRssFeedShelves = (url) => fetchAccountApi(`rss/feed?url=${encodeURIComponent(String(url || "").trim())}`);

// Wave 2 readable integrations
export const anilistAnimeShelves = (user) => fetchAccountApi(`anilist/anime/${encodeURIComponent(String(user || "").trim())}`);
export const anilistFavoritesShelves = (user) => fetchAccountApi(`anilist/favorites/${encodeURIComponent(String(user || "").trim())}`);
export const anilistStaffShelves = (name) => fetchAccountApi(`anilist/staff/${encodeURIComponent(String(name || "").trim())}`);
export const kitsuAnimeShelves = (user) => fetchAccountApi(`kitsu/anime/${encodeURIComponent(String(user || "").trim())}`);
export const malAnimeShelves = (user) => fetchAccountApi(`mal/anime/${encodeURIComponent(String(user || "").trim())}`);
export const mangadexAuthorShelves = (name) => fetchAccountApi(`mangadex/author/${encodeURIComponent(String(name || "").trim())}`);
export const xkcdRecentShelves = () => fetchAccountApi("xkcd/recent");
export const pepperCarrotFeedShelves = (lang = "en") => fetchAccountApi(`peppercarrot/feed?lang=${encodeURIComponent(String(lang || "en").trim())}`);
export const gutenbergAuthorShelves = (name) => fetchAccountApi(`gutenberg/author/${encodeURIComponent(String(name || "").trim())}`);
export const openLibraryAuthorShelves = (name) => fetchAccountApi(`openlibrary/author/${encodeURIComponent(String(name || "").trim())}`);
export const poetryAuthorShelves = (name) => fetchAccountApi(`poetry/author/${encodeURIComponent(String(name || "").trim())}`);
export const wikisourceAuthorShelves = (name) => fetchAccountApi(`wikisource/author/${encodeURIComponent(String(name || "").trim())}`);
export const wikipediaUserShelves = (user) => fetchAccountApi(`wikipedia/user/${encodeURIComponent(String(user || "").trim())}`);
export const archiveCreatorShelves = (name) => fetchAccountApi(`archive/creator/${encodeURIComponent(String(name || "").trim())}`);
export const locCreatorShelves = (name) => fetchAccountApi(`loc/creator/${encodeURIComponent(String(name || "").trim())}`);
export const clevelandArtistShelves = (name) => fetchAccountApi(`cleveland/artist/${encodeURIComponent(String(name || "").trim())}`);
export const applePodcastShelves = (q) => fetchAccountApi(`apple/podcast?q=${encodeURIComponent(String(q || "").trim())}`);
export const appleAudiobookShelves = (q) => fetchAccountApi(`apple/audiobooks?q=${encodeURIComponent(String(q || "").trim())}`);
export const nprBooksShelves = () => fetchAccountApi("npr/books");
export const bbcArtsShelves = () => fetchAccountApi("bbc/arts");
export const pubmedAuthorShelves = (name) => fetchAccountApi(`pubmed/author/${encodeURIComponent(String(name || "").trim())}`);
export const europePmcAuthorShelves = (name) => fetchAccountApi(`europepmc/author/${encodeURIComponent(String(name || "").trim())}`);
export const crossrefAuthorShelves = (name) => fetchAccountApi(`crossref/author/${encodeURIComponent(String(name || "").trim())}`);
export const zenodoCreatorShelves = (name) => fetchAccountApi(`zenodo/creator/${encodeURIComponent(String(name || "").trim())}`);
export const dblpAuthorShelves = (name) => fetchAccountApi(`dblp/author/${encodeURIComponent(String(name || "").trim())}`);
export const halAuthorShelves = (name) => fetchAccountApi(`hal/author/${encodeURIComponent(String(name || "").trim())}`);
export const nasaMediaShelves = (q) => fetchAccountApi(`nasa/media?q=${encodeURIComponent(String(q || "").trim())}`);
export const githubReposShelves = (user) => fetchAccountApi(`github/repos/${encodeURIComponent(String(user || "").trim().replace(/^@/, ""))}`);
export const githubStarsShelves = (user) => fetchAccountApi(`github/stars/${encodeURIComponent(String(user || "").trim().replace(/^@/, ""))}`);
export const githubGistsShelves = (user) => fetchAccountApi(`github/gists/${encodeURIComponent(String(user || "").trim().replace(/^@/, ""))}`);
export const gitlabUserShelves = (user) => fetchAccountApi(`gitlab/user/${encodeURIComponent(String(user || "").trim().replace(/^@/, ""))}`);
export const lobstersUserShelves = (user) => fetchAccountApi(`lobsters/user/${encodeURIComponent(String(user || "").trim())}`);
export const tumblrBlogShelves = (blog) => fetchAccountApi(`tumblr/blog/${encodeURIComponent(String(blog || "").trim())}`);
export const wordpressSiteShelves = (site) => fetchAccountApi(`wordpress/site?site=${encodeURIComponent(String(site || "").trim())}`);
export const hashnodeBlogShelves = (site) => fetchAccountApi(`hashnode/blog?site=${encodeURIComponent(String(site || "").trim())}`);
export const youtubeChannelShelves = (id) => fetchAccountApi(`youtube/channel/${encodeURIComponent(String(id || "").trim())}`);
export const stackOverflowUserShelves = (id) => fetchAccountApi(`stackoverflow/user/${encodeURIComponent(String(id || "").trim())}`);
export const npmAuthorShelves = (user) => fetchAccountApi(`npm/author/${encodeURIComponent(String(user || "").trim())}`);
export const huggingfaceUserShelves = (user) => fetchAccountApi(`huggingface/user/${encodeURIComponent(String(user || "").trim())}`);
export const webtoonSeriesShelves = (idOrUrl) => {
  const m = String(idOrUrl || "").trim().match(/(?:title_no=|^)(\d{2,12})(?:&|$)/i);
  if (!m) return Promise.reject(new Error("Paste a WEBTOON series URL (with title_no=...) or numeric ID."));
  return fetchAccountApi(`webtoon/series/${encodeURIComponent(m[1])}`);
};
export const tapasSeriesShelves = (idOrUrl) => {
  const m = String(idOrUrl || "").trim().match(/(?:series\/|^)(\d{2,12})(?:[/?#]|$)/i);
  if (!m) return Promise.reject(new Error("Paste a Tapas series URL or numeric series ID."));
  return fetchAccountApi(`tapas/series/${encodeURIComponent(m[1])}`);
};
export const mangadexGroupShelves = (idOrUrl) => {
  const m = String(idOrUrl || "").trim().match(/([0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12})/i);
  if (!m) return Promise.reject(new Error("Paste a public MangaDex group link or UUID."));
  return fetchAccountApi(`mangadex/group/${encodeURIComponent(m[1])}`);
};
export const royalRoadFictionShelves = (idOrUrl) => {
  const m = String(idOrUrl || "").trim().match(/(?:fiction\/(?:syndication\/)?|^)(\d{2,10})(?:[/?#]|$)/i);
  if (!m) return Promise.reject(new Error("Paste a Royal Road fiction URL or numeric fiction ID."));
  return fetchAccountApi(`royalroad/fiction/${encodeURIComponent(m[1])}`);
};
export const scribbleHubSeriesShelves = (idOrUrl) => {
  const m = String(idOrUrl || "").trim().match(/(?:series\/|sid=|^)(\d{2,10})(?:[/?#&]|$)/i);
  if (!m) return Promise.reject(new Error("Paste a Scribble Hub series URL or numeric ID."));
  return fetchAccountApi(`scribblehub/series/${encodeURIComponent(m[1])}`);
};
export const ao3BookmarksShelves = (user) => fetchAccountApi(`ao3/bookmarks/${encodeURIComponent(String(user || "").trim().replace(/^@/, ""))}`);
export const applePodcastsShelves = (term) => fetchAccountApi(`podcasts/search?q=${encodeURIComponent(String(term || "").trim())}`);
export const zenodoRecordsShelves = (q) => fetchAccountApi(`zenodo/records?q=${encodeURIComponent(String(q || "").trim())}`);
export const githubStarredShelves = (user) => fetchAccountApi(`github/starred/${encodeURIComponent(String(user || "").trim().replace(/^@/, ""))}`);
export const ghostBlogShelves = (host) => fetchAccountApi(`ghost/blog?host=${encodeURIComponent(String(host || "").trim())}`);
