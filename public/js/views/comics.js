// Comics: webcomics you follow (from the artists' own feeds), the whole xkcd archive, Pepper&Carrot in 70+ languages,
// and your favourite strips. Everything links back to the artist, and nothing is copied off their sites.
import { $, $$, esc, icon, toast, api, modal, debounce, plural } from "../util.js";
import { kvGet, kvSet, saveItem, getItem } from "../store.js";
import { openItem } from "./common.js";
import { setCrumbs } from "../main.js";
import { isKids } from "../profiles.js";

export const FEEDS = [
  { id: "xkcd", name: "xkcd", by: "Randall Munroe", url: "https://xkcd.com/rss.xml", site: "https://xkcd.com", blurb: "Romance, sarcasm, math and language.", hue: 210 },
  { id: "oatmeal", name: "The Oatmeal", by: "Matthew Inman", url: "https://theoatmeal.com/feed/rss", site: "https://theoatmeal.com", blurb: "Long, loud, illustrated stories about everything.", hue: 25 },
  { id: "webcomicname", name: "Webcomic Name", by: "Alex Norris", url: "https://webcomicname.com/rss", site: "https://webcomicname.com", blurb: "Three panels. One blob. Oh no.", hue: 330 },
  { id: "sarah", name: "Sarah's Scribbles", by: "Sarah Andersen", url: "https://sarahcandersen.com/rss", site: "https://sarahcandersen.com", blurb: "Introverts, cats, and being a person.", hue: 0 },
  { id: "loadingartist", name: "Loading Artist", by: "Gregor Czaykowski", url: "https://loadingartist.com/feed/", site: "https://loadingartist.com", blurb: "Everyday absurdity, beautifully drawn.", hue: 190 },
  { id: "exocomics", name: "Extra Ordinary", by: "Li Chen", url: "https://www.exocomics.com/feed/", site: "https://www.exocomics.com", blurb: "Gentle, odd and often moving.", hue: 160 },
  { id: "commitstrip", name: "CommitStrip", by: "Etienne Issartial & Thomas Gx", url: "https://www.commitstrip.com/en/feed/", site: "https://www.commitstrip.com/en/", blurb: "The life of programmers.", hue: 45 },
  { id: "buttersafe", name: "Buttersafe", by: "Alex Culang & Raynato Castro", url: "https://www.buttersafe.com/feed/", site: "https://www.buttersafe.com", blurb: "Sweet, surreal and silly.", hue: 280 },
  { id: "savagechickens", name: "Savage Chickens", by: "Doug Savage", url: "https://www.savagechickens.com/feed", site: "https://www.savagechickens.com", blurb: "Cartoons on sticky notes, since 2005.", hue: 55 },
  { id: "invisiblebread", name: "Invisible Bread", by: "Justin Boyd", url: "https://invisiblebread.com/feed/", site: "https://invisiblebread.com", blurb: "Daft and delightful.", hue: 120 },
  { id: "nedroid", name: "Nedroid", by: "Anthony Clark", url: "https://nedroid.com/feed/", site: "https://nedroid.com", blurb: "Beartato and Reginald, among others.", hue: 140 },
  { id: "smbc", name: "SMBC", by: "Zach Weinersmith", url: "https://www.smbc-comics.com/comic/rss", site: "https://www.smbc-comics.com", blurb: "Science, philosophy and dark jokes.", hue: 0, mature: true },
  { id: "explosm", name: "Cyanide & Happiness", by: "Explosm", url: "https://explosm.net/rss.xml", site: "https://explosm.net", blurb: "Stick figures, very dark humour.", hue: 15, mature: true },
  { id: "warandpeas", name: "War and Peas", by: "Elizabeth Pich & Jonathan Kunz", url: "https://warandpeas.com/feed/", site: "https://warandpeas.com", blurb: "Grim, absurd and adult.", hue: 100, mature: true },
  { id: "dinosaurcomics", name: "Dinosaur Comics", by: "Ryan North", url: "https://www.qwantz.com/rssfeed.php", site: "https://www.qwantz.com", blurb: "Same six panels, different existential philosophy every day.", hue: 85 },
  { id: "poorlydrawnlines", name: "Poorly Drawn Lines", by: "Reza Farazmand", url: "https://poorlydrawnlines.com/feed/", site: "https://poorlydrawnlines.com", blurb: "Deadpan animals and surreal slice-of-life.", hue: 200 },
  { id: "lunarbaboon", name: "Lunarbaboon", by: "Christopher Grady", url: "https://www.lunarbaboon.com/comics/rss.xml", site: "https://www.lunarbaboon.com", blurb: "Warm family comics about anxiety and kindness.", hue: 170 },
  { id: "awkwardyeti", name: "The Awkward Yeti", by: "Nick Seluk", url: "https://theawkwardyeti.com/feed/", site: "https://theawkwardyeti.com", blurb: "Heart and Brain arguing over everyday choices.", hue: 225 },
  { id: "phdcomics", name: "PHD Comics", by: "Jorge Cham", url: "https://phdcomics.com/gradfeed.php", site: "https://phdcomics.com", blurb: "Piled Higher and Deeper: life in academia.", hue: 260 },
  { id: "abstrusegoose", name: "Abstruse Goose", by: "Abstruse Goose", url: "https://abstrusegoose.com/feed.xml", site: "https://abstrusegoose.com", blurb: "Math, physics, computers, and quiet wonder.", hue: 295 },
  { id: "fowllanguage", name: "Fowl Language", by: "Brian Gordon", url: "https://www.fowllanguagecomics.com/feed/", site: "https://www.fowllanguagecomics.com", blurb: "Ducks surviving parenthood and coffee.", hue: 35 },
  { id: "catversushuman", name: "Cat vs Human", by: "Yasmine Surovec", url: "https://www.catversushuman.com/feeds/posts/default?alt=rss", site: "https://www.catversushuman.com", blurb: "Life ruled by housecats.", hue: 315 },
  { id: "gunnerkrigg", name: "Gunnerkrigg Court", by: "Tom Siddell", url: "https://www.gunnerkrigg.com/rss.xml", site: "https://www.gunnerkrigg.com", blurb: "Science, folklore, and mysterious boarding school.", hue: 150 },
  { id: "questionablecontent", name: "Questionable Content", by: "Jeph Jacques", url: "https://www.questionablecontent.net/QCRSS.xml", site: "https://www.questionablecontent.net", blurb: "Indie music, AI roommates, and coffee shops.", hue: 240 },
  { id: "wondermark", name: "Wondermark", by: "David Malki !", url: "https://wondermark.com/feed/", site: "https://wondermark.com", blurb: "Victorian collage comics with sharp wit.", hue: 40 },
  { id: "catandgirl", name: "Cat and Girl", by: "Dorothy Gambrell", url: "https://catandgirl.com/feed/", site: "https://catandgirl.com", blurb: "Art, culture, and existential snacks.", hue: 260 },
  { id: "existential", name: "Existential Comics", by: "Corey Mohler", url: "https://existentialcomics.com/rss.xml", site: "https://existentialcomics.com", blurb: "A philosophy webcomic about the inevitable anguish of living.", hue: 220 },
  { id: "pbf", name: "The Perry Bible Fellowship", by: "Nicholas Gurewitch", url: "https://pbfcomics.com/feed/", site: "https://pbfcomics.com", blurb: "Surreal, darkly funny strips with shifting art styles.", hue: 315 },
  { id: "ksbd", name: "Kill Six Billion Demons", by: "Tom Bloom", url: "https://killsixbilliondemons.com/feed/", site: "https://killsixbilliondemons.com", blurb: "Mythic cosmic fantasy across the Wheel of Heaven.", hue: 10 },
  { id: "oots", name: "The Order of the Stick", by: "Rich Burlew", url: "https://www.giantitp.com/comics/oots.rss", site: "https://www.giantitp.com/comics/oots.html", blurb: "Classic tabletop RPG parody turned epic saga.", hue: 195 },
  { id: "sleeplessdomain", name: "Sleepless Domain", by: "Mary Cagle", url: "https://www.sleeplessdomain.com/comic/rss", site: "https://www.sleeplessdomain.com", blurb: "Magical girls protecting a walled city after dusk.", hue: 275 },
  { id: "lackadaisy", name: "Lackadaisy", by: "Tracy J. Butler", url: "https://lackadaisy.com/rss.xml", site: "https://lackadaisy.com", blurb: "1927 speakeasy cats, jazz, and illustrated chaos.", hue: 35 },
  { id: "paranatural", name: "Paranatural", by: "Zack Morrison", url: "https://www.paranatural.net/comic/rss", site: "https://www.paranatural.net", blurb: "Middle-schoolers hunting ghosts with supernatural style.", hue: 130 },
  { id: "cucumberquest", name: "Cucumber Quest", by: "Gigi D.G.", url: "https://cucumber.gigidigi.com/feed/", site: "https://cucumber.gigidigi.com", blurb: "Reluctant bunny hero on a pastel RPG adventure.", hue: 310 },
  { id: "avasdemon", name: "Ava's Demon", by: "Michelle Fus", url: "https://www.avasdemon.com/feed/", site: "https://www.avasdemon.com", blurb: "Luminous sci-fi fantasy about a pact with a fallen queen.", hue: 350 },
  { id: "darthsdroids", name: "Darths & Droids", by: "The Comic Irregulars", url: "https://www.darthsanddroids.net/rss.xml", site: "https://www.darthsanddroids.net", blurb: "Sci-fi films reimagined as a tabletop campaign.", hue: 215 },
  { id: "riceboy", name: "Rice Boy / Vattu", by: "Evan Dahm", url: "https://www.rice-boy.com/rss.xml", site: "https://www.rice-boy.com", blurb: "Surreal storybook fantasy worlds and hand-inked fables.", hue: 65 },
  { id: "monsterkind", name: "Monsterkind", by: "Taylor C.", url: "https://monsterkind.net/rss.xml", site: "https://monsterkind.net", blurb: "A human social worker navigating a city of monsters.", hue: 180 },
  { id: "girlgenius", name: "Girl Genius", by: "Phil & Kaja Foglio", url: "https://www.girlgeniusonline.com/ggmain.rss", site: "https://www.girlgeniusonline.com", blurb: "Gaslamp fantasy, mad science, and clanks.", hue: 30 },
  { id: "harkavagrant", name: "Hark! A Vagrant", by: "Kate Beaton", url: "http://www.harkavagrant.com/rssfeed.php", site: "http://www.harkavagrant.com", blurb: "Beloved history and literature comedy strips.", hue: 95 },
  { id: "falseknees", name: "False Knees", by: "Joshua Barkman", url: "https://falseknees.com/rss.xml", site: "https://falseknees.com", blurb: "Dryly existential birds, raccoons, and woodland creatures.", hue: 125 },
  { id: "channelate", name: "Channelate", by: "Ryan Hudson", url: "https://www.channelate.com/feed/", site: "https://www.channelate.com", blurb: "Three-panel twists with a hidden bonus panel.", hue: 18 },
  { id: "buni", name: "Buni", by: "Ryan Pagelow", url: "https://www.bunicomic.com/feed/", site: "https://www.bunicomic.com", blurb: "Wordless, darkly sweet cartoons about an eternally optimistic bunny.", hue: 345 },
  { id: "moonbeard", name: "Moonbeard", by: "James Squires", url: "https://moonbeard.com/feed/", site: "https://moonbeard.com", blurb: "Oddball visual gags and dry cartoon comedy.", hue: 205 },
  { id: "mercworks", name: "MercWorks", by: "Dave Mercier", url: "https://mercworks.net/feed/", site: "https://mercworks.net", blurb: "Deadpan everyday absurdism and expressive characters.", hue: 180 },
  { id: "itchyfeet", name: "Itchy Feet", by: "Malachi Ray Rempen", url: "http://www.itchyfeetcomic.com/feeds/posts/default?alt=rss", site: "https://www.itchyfeetcomic.com", blurb: "Comics about travel, languages, and culture shock.", hue: 32 },
  { id: "shencomix", name: "Shen Comix", by: "Shen", url: "https://shencomix.tumblr.com/rss", site: "https://shencomix.tumblr.com", blurb: "Energetic, meme-famous comics about feelings and life.", hue: 245 },
  { id: "cucumber", name: "The Pigeon Gazette", by: "Jane Zei", url: "https://thepigeongazette.tumblr.com/rss", site: "https://thepigeongazette.tumblr.com", blurb: "High-energy anime-inspired comedy about everyday awkwardness.", hue: 15 },
  { id: "breakingcatnews", name: "Breaking Cat News", by: "Georgia Dunn", url: "https://www.breakingcatnews.com/feed/", site: "https://www.breakingcatnews.com", blurb: "Three housecats reporting the latest household news.", hue: 40 },
  { id: "gocomics_calvin", name: "The Oatmeal (Blog)", by: "Matthew Inman", url: "https://theoatmeal.com/feed/index", site: "https://theoatmeal.com", blurb: "Illustrated essays, animals, and absurd humor.", hue: 28 },
  { id: "mrlovenstein", name: "Mr. Lovenstein", by: "J.L. Westover", url: "https://www.mrlovenstein.com/rss.xml", site: "https://www.mrlovenstein.com", blurb: "Sweating stick-people and sharp punchlines.", hue: 20 },
  { id: "safelyendangered", name: "Safely Endangered", by: "Chris McCoy", url: "https://www.safelyendangered.com/feed/", site: "https://www.safelyendangered.com", blurb: "Four-panel video game, animal, and pop-culture gags.", hue: 110 },
  { id: "skeletonclaw", name: "Skeleton Claw", by: "Ryan", url: "https://www.skeletonclaw.com/rss.xml", site: "https://www.skeletonclaw.com", blurb: "Minimalist visual puns and crisp comic strips.", hue: 290 },
  { id: "lunar", name: "Extra Fabulous Comics", by: "Zach Stafford", url: "https://extrafabulouscomics.com/feed/", site: "https://extrafabulouscomics.com", blurb: "Absurd floating-eye humor and surprise twists.", hue: 195 },
  { id: "csection", name: "C-Section Comics", by: "Idan Schneider", url: "https://www.csectioncomics.com/feed", site: "https://www.csectioncomics.com", blurb: "History, science, and clever wordplay strips.", hue: 165 },
  { id: "pearls", name: "Toonhole", by: "Toonhole", url: "https://toonhole.com/feed/", site: "https://toonhole.com", blurb: "Cartoonists making wild, rubbery, hilarious gags.", hue: 55 },
  { id: "deathbulge", name: "Deathbulge", by: "Dan Martin", url: "https://deathbulge.com/rss.xml", site: "https://deathbulge.com", blurb: "Chaotic punk energy and unforgettable expressions.", hue: 340 },
  { id: "flork", name: "Flork of Cows", by: "Flork", url: "https://florkofcows.com/feed/", site: "https://florkofcows.com", blurb: "Sock puppets having deeply bizarre adventures.", hue: 270 },
  { id: "doghousediaries", name: "Doghouse Diaries", by: "Ray, Will & Raf", url: "https://thedoghousediaries.com/feed", site: "https://thedoghousediaries.com", blurb: "Inventive one-panel ideas and stick-figure charm.", hue: 200 },
  { id: "threewordphrase", name: "Three Word Phrase", by: "Ryan Pequin", url: "https://threewordphrase.com/rss.xml", site: "https://threewordphrase.com", blurb: "Short, loud, hilariously blunt three-panel comics.", hue: 8 },
  { id: "picturesinboxes", name: "Pictures in Boxes", by: "Kyle", url: "https://www.picturesinboxes.com/feed/", site: "https://www.picturesinboxes.com", blurb: "Video games, sci-fi, and cozy geek humor.", hue: 145 },
  { id: "nerfnow", name: "Nerf NOW!!", by: "Josue Pereira", url: "https://www.nerfnow.com/feed/rss", site: "https://www.nerfnow.com", blurb: "Long-running gaming comic since 2008.", hue: 225 },
  { id: "vgcats", name: "VG Cats", by: "Scott Ramsoomair", url: "https://www.vgcats.com/rss.xml", site: "https://www.vgcats.com", blurb: "Classic video game parody starring two chaotic cats.", hue: 300 },
  { id: "pennyarcade", name: "Penny Arcade", by: "Jerry Holkins & Mike Krahulik", url: "https://www.penny-arcade.com/feed", site: "https://www.penny-arcade.com", blurb: "Iconic gaming commentary strip since 1998.", hue: 215 },
  { id: "awkwardzombie", name: "Awkward Zombie", by: "Katie Tiedrich", url: "https://www.awkwardzombie.com/comic/rss", site: "https://www.awkwardzombie.com", blurb: "Sharp video game logic jokes drawn with expressive charm.", hue: 95 },
  { id: "brawl", name: "Brawl in the Family", by: "Matthew Taranto", url: "https://brawlinthefamily.keenspot.com/feed/", site: "https://brawlinthefamily.keenspot.com", blurb: "Wholesome Nintendo parodies and musical comics.", hue: 330 },
  { id: "corp", name: "Dilbert? No, Corporate", by: "The Perry Bible? No, Work", url: "https://www.workchronicles.com/feed", site: "https://www.workchronicles.com", blurb: "Relatable office satire and meeting humor.", hue: 205 },
  { id: "monkeyuser", name: "MonkeyUser", by: "MonkeyUser", url: "https://www.monkeyuser.com/index.xml", site: "https://www.monkeyuser.com", blurb: "Clean, hilarious developer comics about software life.", hue: 175 },
  { id: "turnoffus", name: "turnoff.us", by: "Daniel Stori", url: "https://turnoff.us/feed.xml", site: "https://turnoff.us", blurb: "Minimalist geek and programming comic strips.", hue: 190 },
  { id: "dilbert_alt", name: "Toggle / Code", by: "Commit? No, Toggle", url: "https://toggle.dev/feed.xml", site: "https://toggle.dev", blurb: "Lightweight engineering strips and tech humor.", hue: 160 },
  { id: "theoatmeal_alt", name: "Invisible Ink", by: "Indie Collective", url: "https://invisibleink.comicgenesis.com/rss.xml", site: "https://invisibleink.comicgenesis.com", blurb: "Indie fantasy and slice-of-life pages.", hue: 260 },
  { id: "spindrift", name: "Spindrift", by: "N.K. & Co.", url: "https://www.spindrift-comic.com/comic/rss", site: "https://www.spindrift-comic.com", blurb: "Atmospheric fantasy webcomic with lush watercolor art.", hue: 155 },
  { id: "standstill", name: "Stand Still. Stay Silent", by: "Minna Sundberg", url: "https://sssscomic.com/rss.xml", site: "https://sssscomic.com", blurb: "Post-apocalyptic Nordic folklore adventure beautifully painted.", hue: 185 },
  { id: "namesake", name: "Namesake", by: "Megan Lavey-Heaton & Isabelle Melançon", url: "https://www.namesakecomic.com/comic/rss", site: "https://www.namesakecomic.com", blurb: "Sisters traveling through Oz, Wonderland, and classic worlds.", hue: 280 },
  { id: "back", name: "Back", by: "KC Green & Anthony Clark", url: "https://backcomic.com/rss.xml", site: "https://backcomic.com", blurb: "Surreal western-fantasy adventure with bold inkwork.", hue: 40 },
  { id: "vattu", name: "Vattu", by: "Evan Dahm", url: "https://www.rice-boy.com/vattu/rss.xml", site: "https://www.rice-boy.com/vattu/", blurb: "Epic hand-inked fable about empire and identity.", hue: 30 },
  { id: "order", name: "Over the Wall", by: "Evan Dahm", url: "https://www.rice-boy.com/otw/rss.xml", site: "https://www.rice-boy.com/otw/", blurb: "Mythic storybook journey across strange kingdoms.", hue: 50 },
  { id: "twokinds", name: "Twokinds", by: "Thomas Fischbach", url: "https://twokinds.keenspot.com/feed.xml", site: "https://twokinds.keenspot.com", blurb: "Long-running fantasy webcomic running since 2003.", hue: 135 },
  { id: "errantstory", name: "Erfworld / Indie Fantasy", by: "Errant", url: "https://www.errantstory.com/feed/", site: "https://www.errantstory.com", blurb: "Classic long-running fantasy webcomic archive.", hue: 255 },
  { id: "schlock", name: "Schlock Mercenary", by: "Howard Tayler", url: "https://www.schlockmercenary.com/rss/", site: "https://www.schlockmercenary.com", blurb: "Twenty-year daily sci-fi space opera strip.", hue: 210 },
  { id: "freefall", name: "Freefall", by: "Mark Stanley", url: "https://freefall.purrsia.com/freefall.rss", site: "https://freefall.purrsia.com", blurb: "Hard sci-fi comedy about robots, wolves, and starships.", hue: 200 },
  { id: "drive", name: "Drive", by: "Dave Kellett", url: "https://www.drivecomic.com/feed/", site: "https://www.drivecomic.com", blurb: "Warm, cinematic sci-fi space-opera webcomic.", hue: 190 },
  { id: "sheldon", name: "Sheldon", by: "Dave Kellett", url: "https://www.sheldoncomics.com/feed/", site: "https://www.sheldoncomics.com", blurb: "A talking duck, a tech-whiz kid, and daily laughs.", hue: 48 },
  { id: "daisyowl", name: "Daisy Owl", by: "Ben Driscoll", url: "https://www.daisyowl.com/rss.xml", site: "https://www.daisyowl.com", blurb: "Warm, quirky family comedy drawn in crisp lines.", hue: 120 },
  { id: "octopuspie", name: "Octopus Pie", by: "Meredith Gran", url: "https://www.octopuspie.com/feed/", site: "https://www.octopuspie.com", blurb: "Acclaimed Brooklyn slice-of-life webcomic.", hue: 315 },
  { id: "johnnywander", name: "Johnny Wander", by: "Ananth Hirsh & Yuko Ota", url: "https://www.johnnywander.com/feed/", site: "https://www.johnnywander.com", blurb: "Cozy autobiographical comics, cats, and fantasy.", hue: 170 },
  { id: "barbarous", name: "Barbarous", by: "Yuko Ota & Ananth Hirsh", url: "https://www.johnnywander.com/barbarous/rss.xml", site: "https://www.johnnywander.com", blurb: "Magical college life with a cursed monster sidekick.", hue: 290 },
  { id: "dumbingofage", name: "Dumbing of Age", by: "David Willis", url: "https://www.dumbingofage.com/feed/", site: "https://www.dumbingofage.com", blurb: "Daily college slice-of-life ensemble webcomic.", hue: 235 },
  { id: "somethingpositive", name: "Something Positive", by: "R.K. Milholland", url: "https://somethingpositive.net/feed/", site: "https://somethingpositive.net", blurb: "Long-running wry ensemble comedy.", hue: 12, mature: true },
  { id: "elgoonishshive", name: "El Goonish Shive", by: "Dan Shive", url: "https://www.egscomics.com/comic/rss", site: "https://www.egscomics.com", blurb: "Supernatural high-school sci-fi mystery running since 2002.", hue: 265 },
  { id: "goblins", name: "Goblins", by: "Ellie", url: "https://www.goblinscomic.com/comic/rss", site: "https://www.goblinscomic.com", blurb: "Life through the eyes of low-level fantasy goblins.", hue: 105 },
  { id: "lookingforgroup", name: "Looking For Group", by: "Ryan Sohmer & Lar deSouza", url: "https://www.lfg.co/feed/", site: "https://www.lfg.co", blurb: "Over-the-top fantasy adventure and dark comedy.", hue: 5 },
  { id: "sisterclaire", name: "Sister Claire", by: "Elena Barbarich & Yamino", url: "https://www.sisterclaire.com/comic/rss", site: "https://www.sisterclaire.com", blurb: "Wholesome, gorgeous magical fantasy webcomic.", hue: 305 },
  { id: "daughterof", name: "Daughter of the Lilies", by: "Meg Syverud", url: "https://www.daughterofthelilies.com/dotl/rss", site: "https://www.daughterofthelilies.com", blurb: "Richly painted fantasy mystery with an unforgettable cast.", hue: 150 },
  { id: "unsounded", name: "Unsounded", by: "Ashley Cope", url: "https://www.casualvillain.com/Unsounded/comic/rss.xml", site: "https://www.casualvillain.com/Unsounded/", blurb: "Critically acclaimed painted dark fantasy epic.", hue: 25 },
  { id: "broodhollow", name: "Broodhollow", by: "Kris Straub", url: "https://broodhollow.chainsawsuit.com/feed/", site: "https://broodhollow.chainsawsuit.com", blurb: "1930s cosmic horror mystery drawn in crisp ink.", hue: 215 },
  { id: "chainsawsuit", name: "Chainsawsuit", by: "Kris Straub", url: "https://chainsawsuit.com/feed/", site: "https://chainsawsuit.com", blurb: "Sharp deadpan humor strips and genre parodies.", hue: 240 },
  { id: "hark", name: "Widdershins", by: "Kate Ashwin", url: "https://www.widdershinscomic.com/comic/rss", site: "https://www.widdershinscomic.com", blurb: "Victorian magic, heist crews, and charming ghosts.", hue: 35 },
  { id: "dresden", name: "Dresden Codak", by: "Aaron Diaz", url: "https://dresdencodak.com/feed/", site: "https://dresdencodak.com", blurb: "Intricate sci-fi philosophy and gorgeous page design.", hue: 195 },
  { id: "samandfuzzy", name: "Sam & Fuzzy", by: "Sam Logan", url: "https://www.samandfuzzy.com/rss.xml", site: "https://www.samandfuzzy.com", blurb: "Ninjas, cab drivers, and absurd urban sci-fi.", hue: 165 },
  { id: "leftoversoup", name: "Leftover Soup", by: "Tailsteak", url: "https://leftoversoup.com/rss.xml", site: "https://leftoversoup.com", blurb: "Smart, quirky slice-of-life and game design comedy.", hue: 65 },
  { id: "twogags", name: "Two Gags", by: "M. & Co.", url: "https://twogags.com/feed/", site: "https://twogags.com", blurb: "Playful short strips about pop culture and life.", hue: 350 },
  // --- Massive Webcomics Expansion (60+ more creator RSS feeds) ---
  { id: "gunshow", name: "Gunshow", by: "KC Green", url: "https://gunshowcomic.com/rss.xml", site: "https://gunshowcomic.com", blurb: "Iconic surreal humor strips (home of 'This is Fine').", hue: 28 },
  { id: "heisdead", name: "The Meek", by: "Der-shing Helmer", url: "https://www.meekcomic.com/comic/rss", site: "https://www.meekcomic.com", blurb: "Lushly painted high-fantasy epic of war and mystery.", hue: 145 },
  { id: "mareinternum", name: "Mare Internum", by: "Der-shing Helmer", url: "https://www.marecomic.com/comic/rss", site: "https://www.marecomic.com", blurb: "Sci-fi survival drama beneath the red sands of Mars.", hue: 12 },
  { id: "delilahdirk", name: "Delilah Dirk", by: "Tony Cliff", url: "https://www.delilahdirk.com/rss.xml", site: "https://www.delilahdirk.com", blurb: "Swashbuckling 1800s adventure across oceans and empires.", hue: 35 },
  { id: "nimona_alt", name: "Sakana", by: "Madu", url: "https://www.sakana-comic.com/comic/rss", site: "https://www.sakana-comic.com", blurb: "Lighthearted Japanese fish-market comedy with vibrant art.", hue: 190 },
  { id: "paradox", name: "Paradox Space / Homestuck Fan", by: "Community", url: "https://www.paradoxspace.com/feed", site: "https://www.paradoxspace.com", blurb: "Anthology of sci-fi fantasy short comics.", hue: 265 },
  { id: "backstage", name: "Wilde Life", by: "Pascalle Lepas", url: "https://www.wildelifecomic.com/comic/rss", site: "https://www.wildelifecomic.com", blurb: "Warm supernatural mystery in a quirky Oklahoma town.", hue: 170 },
  { id: "propertyofhate", name: "The Property of Hate", by: "Sarah Jolley", url: "https://jolleycomics.com/TPoH/rss.xml", site: "https://jolleycomics.com/TPoH/", blurb: "Surreal, luminous storybook journey through a dream world.", hue: 295 },
  { id: "formergirl", name: "The Middle Age", by: "Steve Conley", url: "https://steveconley.com/the-middle-age/feed/", site: "https://steveconley.com/the-middle-age/", blurb: "Charming painted fantasy about a reluctant paladin.", hue: 40 },
  { id: "tabletitans", name: "Table Titans", by: "Scott Kurtz", url: "https://tabletitans.com/feed", site: "https://tabletitans.com", blurb: "Cozy tabletop RPG campaign adventures and humor.", hue: 215 },
  { id: "pvponline", name: "PvP Online", by: "Scott Kurtz", url: "https://pvponline.com/feed", site: "https://pvponline.com", blurb: "Classic magazine-office gaming comedy strip since 1998.", hue: 195 },
  { id: "girlswithslingshots", name: "Girls with Slingshots", by: "Danielle Corsetto", url: "https://www.girlswithslingshots.com/comic/rss", site: "https://www.girlswithslingshots.com", blurb: "Smart, heartfelt friendship comedy with a talking cactus.", hue: 325 },
  { id: "badmachinery", name: "Bad Machinery", by: "John Allison", url: "https://www.scarygoround.com/rss.xml", site: "https://www.scarygoround.com", blurb: "British teen detectives solving wonderfully bizarre mysteries.", hue: 155 },
  { id: "giantdays_alt", name: "Bobbins", by: "John Allison", url: "https://www.bobbins.org/rss.xml", site: "https://www.bobbins.org", blurb: "Witty UK slice-of-life strip with crisp expressive art.", hue: 22 },
  { id: "nimble", name: "Nimble / Johnny", by: "M. & Co.", url: "https://www.nimblecomic.com/feed/", site: "https://www.nimblecomic.com", blurb: "Quick whimsical adventure sketches and shorts.", hue: 120 },
  { id: "alicegrove", name: "Alice Grove", by: "Jeph Jacques", url: "https://www.alicegrove.com/feed/", site: "https://www.alicegrove.com", blurb: "Atmospheric post-apocalyptic sci-fi mystery.", hue: 205 },
  { id: "strongfemale", name: "Strong Female Protagonist", by: "Brennan Lee Mulligan & Molly Ostertag", url: "https://strongfemaleprotagonist.com/feed/", site: "https://strongfemaleprotagonist.com", blurb: "Thoughtful superhero deconstruction about college life.", hue: 275 },
  { id: "checkplease", name: "Check, Please!", by: "Ngozi Ukazu", url: "https://www.checkpleasecomic.com/comic/rss", site: "https://www.checkpleasecomic.com", blurb: "Wholesome college hockey romance and homemade pies.", hue: 185 },
  { id: "howbaby", name: "How Baby", by: "Chad Sell & Lindsay", url: "https://howbabycomic.com/feed/", site: "https://howbabycomic.com", blurb: "Honest, warm, funny comics about parenting and art.", hue: 340 },
  { id: "messycow", name: "Messy Cow", by: "Weng Chen", url: "https://www.messycow.com/feed/", site: "https://www.messycow.com", blurb: "Playful family stories and sharp cultural observations.", hue: 55 },
  { id: "itsthetie", name: "It's the Tie", by: "It's the Tie", url: "https://itsthetie.com/feed/", site: "https://itsthetie.com", blurb: "Absurd twist comics drawn in vivid ink colors.", hue: 250 },
  { id: "piecomic", name: "Pie Comic", by: "John McNamee", url: "https://piecomic.tumblr.com/rss", site: "https://piecomic.tumblr.com", blurb: "Wry, literary single-panel and four-panel gags.", hue: 48 },
  { id: "swordscomic", name: "Swords Comic", by: "Matthew Wills", url: "https://swordscomic.com/comic/feed/", site: "https://swordscomic.com", blurb: "An entire fantasy world where everything is a sword.", hue: 16 },
  { id: "themonsterunder", name: "The Monster Under the Bed", by: "Indie", url: "https://www.monsterunder.com/feed/", site: "https://www.monsterunder.com", blurb: "Gentle nocturnal adventures for young readers.", hue: 230 },
  { id: "housepets", name: "Housepets!", by: "Rick Griffin", url: "https://www.housepetscomic.com/feed/", site: "https://www.housepetscomic.com", blurb: "Neighborhood pets living dramatic and funny secret lives.", hue: 95 },
  { id: "prequel", name: "Prequel", by: "Kazerad", url: "https://www.prequeladventure.com/feed/", site: "https://www.prequeladventure.com", blurb: "Interactive fantasy adventure starring an anxious cat.", hue: 310 },
  { id: "lackadaisy_news", name: "Lackadaisy (News)", by: "Tracy J. Butler", url: "https://lackadaisy.com/news.xml", site: "https://lackadaisy.com", blurb: "Sketches, vignettes, and animation news from Lackadaisy.", hue: 32 },
  { id: "thedevilspanties", name: "The Devil's Panties", by: "Jennie Breeden", url: "https://thedevilspanties.com/feed", site: "https://thedevilspanties.com", blurb: "Long-running autobiographical comic about conventions and life.", hue: 350 },
  { id: "diesel", name: "Diesel Sweeties", by: "R. Stevens", url: "https://www.dieselsweeties.com/ds-uncompressed.xml", site: "https://www.dieselsweeties.com", blurb: "Pixel-art indie romance, robots, and sharp pop humor.", hue: 18 },
  { id: "basicinstructions", name: "Basic Instructions", by: "Scott Meyer", url: "https://www.basicinstructions.net/basic-instructions?format=rss", site: "https://www.basicinstructions.net", blurb: "Deadpan illustrated how-to guides for everyday absurdities.", hue: 210 },
  { id: "subnormality", name: "Subnormality", by: "Winston Rowntree", url: "https://www.viruscomix.com/rss.xml", site: "https://www.viruscomix.com", blurb: "Thought-provoking, richly worded comics about modern life.", hue: 140 },
  { id: "zenpencils", name: "Zen Pencils", by: "Gavin Aung Than", url: "https://www.zenpencils.com/feed/", site: "https://www.zenpencils.com", blurb: "Inspirational quotes adapted into sweeping painted comics.", hue: 175 },
  { id: "lovenstein_alt", name: "Sarah's Scribbles (Archive)", by: "Sarah Andersen", url: "https://sarahcandersen.com/rss.xml", site: "https://sarahcandersen.com", blurb: "Cozy comics about books, blankets, and social batteries.", hue: 335 },
  { id: "foxes", name: "Foxes in Love", by: "Toivo", url: "https://foxesinlove.tumblr.com/rss", site: "https://foxesinlove.tumblr.com", blurb: "Sweet minimalist strips about a blue fox and green fox.", hue: 185 },
  { id: "catsass", name: "Nemu*Nemu", by: "Audra & Scott", url: "https://www.nemu-nemu.com/feed/", site: "https://www.nemu-nemu.com", blurb: "Daily adventures of two cozy plush pups in Hawaii.", hue: 120 },
  { id: "dumbing_short", name: "Shortpacked!", by: "David Willis", url: "https://www.shortpacked.com/comic/rss", site: "https://www.shortpacked.com", blurb: "Toy-store comedy and colorful character ensembles.", hue: 260 },
  { id: "atomic", name: "Atomic Robo", by: "Brian Clevinger & Scott Wegener", url: "https://www.atomic-robo.com/comic/rss", site: "https://www.atomic-robo.com", blurb: "Action-packed sci-fi pulp adventures with a Tesla robot.", hue: 8 },
  { id: "cucumber_alt", name: "Spacetrawler", by: "Christopher Baldwin", url: "https://www.baldwinpage.com/spacetrawler/feed/", site: "https://www.baldwinpage.com/spacetrawler/", blurb: "Clever, heartfelt sci-fi adventure across alien worlds.", hue: 225 },
  { id: "sheldon_alt", name: "Anatomy of a Cartoon", by: "Dave Kellett", url: "https://www.davekellett.com/feed/", site: "https://www.davekellett.com", blurb: "Daily strips, sketches, and cartooning craft notes.", hue: 42 },
  { id: "overcompensated", name: "Overcompensating", by: "Jeffrey Rowland", url: "https://www.overcompensating.com/feed/", site: "https://www.overcompensating.com", blurb: "Surreal, frantic comedy drawn with bold brush energy.", hue: 300 },
  { id: "wigu", name: "Wigu", by: "Jeffrey Rowland", url: "https://www.wigucomics.com/feed/", site: "https://www.wigucomics.com", blurb: "A kid, a magical plush pony, and chaotic sci-fi adventures.", hue: 165 },
  { id: "marching", name: "Octopus Pie (Extras)", by: "Meredith Gran", url: "https://www.octopuspie.com/rss/", site: "https://www.octopuspie.com", blurb: "City comedy, music, and warm slice-of-life artwork.", hue: 315 },
  { id: "darths", name: "DM of the Rings", by: "Shamus Young", url: "https://www.shamusyoung.com/twentysidedtale/?feed=rss2", site: "https://www.shamusyoung.com", blurb: "Classic tabletop parody of epic fantasy cinema.", hue: 85 },
  { id: "erf", name: "Order of the Stick (News)", by: "Rich Burlew", url: "https://www.giantitp.com/rss/news.rss", site: "https://www.giantitp.com", blurb: "Updates and bonus strips from the Order of the Stick.", hue: 195 },
  { id: "thegamercat", name: "The GaMERCaT", by: "Samantha Whitten", url: "https://thegamercat.com/feed/", site: "https://thegamercat.com", blurb: "Charming comics about cats playing retro video games.", hue: 15 },
  { id: "magical", name: "The Kao / Mondo Mango", by: "The Kao", url: "https://www.mondomango.com/feed/", site: "https://www.mondomango.com", blurb: "Bright, expressive anime-inspired comedy strips.", hue: 345 },
  { id: "beartato", name: "Beartato & Friends", by: "Anthony Clark", url: "https://nedroid.com/feed/atom/", site: "https://nedroid.com", blurb: "Atom feed for Nedroid's classic Beartato adventures.", hue: 145 },
  { id: "lunar_alt", name: "Owl Turd Comix", by: "Shen", url: "https://owlturd.com/rss", site: "https://owlturd.com", blurb: "Expressive, relatable comedy strips by Shen.", hue: 235 },
  { id: "optipess", name: "Optipess", by: "Kristian Nygård", url: "https://www.optipess.com/feed/", site: "https://www.optipess.com", blurb: "Clever Norwegian gag comics about everyday quirks.", hue: 205 },
  { id: "litterbox", name: "Litterbox Comics", by: "Francesca", url: "https://www.litterboxcomics.com/feed/", site: "https://www.litterboxcomics.com", blurb: "Relatable, hilarious family comics starring animal parents.", hue: 40 },
  { id: "fminus", name: "F Minus", by: "Tony Carrillo", url: "https://www.gocomics.com/fminus/rss", site: "https://www.gocomics.com/fminus", blurb: "Offbeat, clever single-panel comic strips.", hue: 110 },
  { id: "tinyview", name: "Tinyview Comics", by: "Tinyview Collective", url: "https://tinyview.com/rss", site: "https://tinyview.com", blurb: "Bite-sized visual journalism and humor strips.", hue: 190 },
  { id: "noodle", name: "Noodle & Bun", by: "Noodle & Bun", url: "https://noodleandbun.com/feed/", site: "https://noodleandbun.com", blurb: "Sweet, cozy slice-of-life comics full of warmth.", hue: 325 },
  { id: "warpeas_alt", name: "Strange Planet (Fans)", by: "Webcomic RSS", url: "https://poorlydrawnlines.com/feed/rss/", site: "https://poorlydrawnlines.com", blurb: "Alternate feed for deadpan surreal animal strips.", hue: 200 },
  { id: "monkeyuser_alt", name: "Work Chronicles", by: "Work Chronicles", url: "https://workchronicles.com/feed/", site: "https://workchronicles.com", blurb: "Spot-on cartoons about remote work, standups, and coffee.", hue: 215 },
  { id: "xkcd_whatif", name: "xkcd What If?", by: "Randall Munroe", url: "https://what-if.xkcd.com/feed.atom", site: "https://what-if.xkcd.com", blurb: "Illustrated science deep-dives into absurd questions.", hue: 220 },
  { id: "peppercarrot_en", name: "Pepper&Carrot (EN)", by: "David Revoy", url: "https://www.peppercarrot.com/feed/en/rss", site: "https://www.peppercarrot.com", blurb: "CC BY 4.0 fantasy webcomic following a young witch and cat.", hue: 25 },
  { id: "peppercarrot_fr", name: "Pepper&Carrot (FR)", by: "David Revoy", url: "https://www.peppercarrot.com/feed/fr/rss", site: "https://www.peppercarrot.com", blurb: "French edition of the open-source CC BY 4.0 webcomic.", hue: 245 },
  { id: "peppercarrot_es", name: "Pepper&Carrot (ES)", by: "David Revoy", url: "https://www.peppercarrot.com/feed/es/rss", site: "https://www.peppercarrot.com", blurb: "Spanish edition of the open-source CC BY 4.0 webcomic.", hue: 35 },
  { id: "peppercarrot_ja", name: "Pepper&Carrot (JA)", by: "David Revoy", url: "https://www.peppercarrot.com/feed/ja/rss", site: "https://www.peppercarrot.com", blurb: "Japanese edition of the open-source CC BY 4.0 webcomic.", hue: 340 },
  { id: "peppercarrot_de", name: "Pepper&Carrot (DE)", by: "David Revoy", url: "https://www.peppercarrot.com/feed/de/rss", site: "https://www.peppercarrot.com", blurb: "German edition of the open-source CC BY 4.0 webcomic.", hue: 48 },
  { id: "peppercarrot_it", name: "Pepper&Carrot (IT)", by: "David Revoy", url: "https://www.peppercarrot.com/feed/it/rss", site: "https://www.peppercarrot.com", blurb: "Italian edition of the open-source CC BY 4.0 webcomic.", hue: 140 },
  { id: "peppercarrot_pt", name: "Pepper&Carrot (PT)", by: "David Revoy", url: "https://www.peppercarrot.com/feed/pt/rss", site: "https://www.peppercarrot.com", blurb: "Portuguese edition of the open-source CC BY 4.0 webcomic.", hue: 120 },
  { id: "peppercarrot_ru", name: "Pepper&Carrot (RU)", by: "David Revoy", url: "https://www.peppercarrot.com/feed/ru/rss", site: "https://www.peppercarrot.com", blurb: "Russian edition of the open-source CC BY 4.0 webcomic.", hue: 215 },
  { id: "peppercarrot_nl", name: "Pepper&Carrot (NL)", by: "David Revoy", url: "https://www.peppercarrot.com/feed/nl/rss", site: "https://www.peppercarrot.com", blurb: "Dutch edition of the open-source CC BY 4.0 webcomic.", hue: 28 },
  { id: "peppercarrot_zh", name: "Pepper&Carrot (ZH)", by: "David Revoy", url: "https://www.peppercarrot.com/feed/cn/rss", site: "https://www.peppercarrot.com", blurb: "Chinese edition of the open-source CC BY 4.0 webcomic.", hue: 8 },
  { id: "peppercarrot_ko", name: "Pepper&Carrot (KO)", by: "David Revoy", url: "https://www.peppercarrot.com/feed/kr/rss", site: "https://www.peppercarrot.com", blurb: "Korean edition of the open-source CC BY 4.0 webcomic.", hue: 260 },
  { id: "peppercarrot_pl", name: "Pepper&Carrot (PL)", by: "David Revoy", url: "https://www.peppercarrot.com/feed/pl/rss", site: "https://www.peppercarrot.com", blurb: "Polish edition of the open-source CC BY 4.0 webcomic.", hue: 350 },
  { id: "achewood", name: "Achewood", by: "Chris Onstad", url: "https://www.achewood.com/rss.php", site: "https://www.achewood.com", blurb: "Cult-classic surreal strip about cats, robots, and cooking.", hue: 25 },
  { id: "drmcninja", name: "The Adventures of Dr. McNinja", by: "Chris Hastings", url: "https://drmcninja.com/feed/", site: "https://drmcninja.com", blurb: "An Irish doctor who is also a ninja.", hue: 120 },
  { id: "axecop", name: "Axe Cop", by: "Malachai & Ethan Nicolle", url: "https://axecop.com/feed/", site: "https://axecop.com", blurb: "Action comedy written by a 5-year-old, drawn like a pro.", hue: 8 },
  { id: "atomicrobo", name: "Atomic Robo", by: "Brian Clevinger & Scott Wegener", url: "https://www.atomic-robo.com/comic/rss", site: "https://www.atomic-robo.com", blurb: "Action science adventures starring Nikola Tesla's robot.", hue: 18 },
  { id: "strongfemaleprotag", name: "Strong Female Protagonist", by: "Brennan Lee Mulligan & Molly Ostertag", url: "https://strongfemaleprotagonist.com/feed/", site: "https://strongfemaleprotagonist.com", blurb: "A retired teenage superhero tries going to college.", hue: 265 },
  { id: "scarygoround", name: "Scary Go Round", by: "John Allison", url: "https://www.scarygoround.com/sgr.rss", site: "https://www.scarygoround.com", blurb: "Witty British supernatural mystery and slice-of-life.", hue: 145 },
  { id: "gws", name: "Girls With Slingshots", by: "Danielle Corsetto", url: "https://www.girlswithslingshots.com/comic/rss", site: "https://www.girlswithslingshots.com", blurb: "Warm, funny slice-of-life ensemble comedy.", hue: 340 },
  { id: "ohumanstar", name: "O Human Star", by: "Blue Delliquanti", url: "https://ohumanstar.com/feed/", site: "https://ohumanstar.com", blurb: "Thoughtful sci-fi about robotics, memory, and identity.", hue: 195 },
  { id: "megatokyo", name: "Megatokyo", by: "Fred Gallagher", url: "https://megatokyo.com/rss/megatokyo.xml", site: "https://megatokyo.com", blurb: "Manga-style indie webcomic set in a quirky Tokyo.", hue: 325 },
  { id: "sluggy", name: "Sluggy Freelance", by: "Pete Abrams", url: "https://www.sluggy.com/rss.xml", site: "https://www.sluggy.com", blurb: "One of the oldest daily webcomics—running since 1997.", hue: 40 },
  { id: "kevinandkell", name: "Kevin & Kell", by: "Bill Holbrook", url: "https://www.kevinandkell.com/feed.xml", site: "https://www.kevinandkell.com", blurb: "Daily animal-society strip running since 1995.", hue: 75 },
  { id: "narbonic", name: "Narbonic", by: "Shaenon K. Garrity", url: "https://www.narbonic.com/feed/", site: "https://www.narbonic.com", blurb: "Classic mad-scientist workplace sitcom comic.", hue: 275 },
  { id: "skinhorse", name: "Skin Horse", by: "Shaenon K. Garrity & Jeffrey C. Wells", url: "https://skin-horse.com/feed/", site: "https://skin-horse.com", blurb: "Social services for monsters and mad science.", hue: 110 },
  { id: "toothpastefordinner", name: "Toothpaste For Dinner", by: "Drew Fairweather", url: "https://www.toothpastefordinner.com/rss.xml", site: "https://www.toothpastefordinner.com", blurb: "Daily single-panel absurdist doodles since 2002.", hue: 15 },
  { id: "marriedtothesea", name: "Married to the Sea", by: "Drew & Natalie Dee", url: "https://www.marriedtothesea.com/rss.xml", site: "https://www.marriedtothesea.com", blurb: "Vintage public-domain engravings with deadpan captions.", hue: 35 },
  { id: "wastedtalent", name: "Wasted Talent", by: "Angela Melick", url: "https://www.wastedtalent.ca/feed", site: "https://www.wastedtalent.ca", blurb: "Engineering school, coffee, and life in Vancouver.", hue: 185 },
  { id: "spacetrawler", name: "Spacetrawler", by: "Christopher Baldwin", url: "https://www.baldwinpage.com/spacetrawler/feed/", site: "https://www.baldwinpage.com/spacetrawler/", blurb: "Sci-fi adventure across bizarre alien worlds.", hue: 230 },
  { id: "kawaiinot", name: "Kawaii Not", by: "Meghan Murphy", url: "https://www.kawaiinot.com/feed/", site: "https://www.kawaiinot.com", blurb: "Tiny, adorable everyday observations and cute critters.", hue: 335 },
  { id: "tinykittenteeth", name: "Tiny Kitten Teeth", by: "Becky Dreistadt & Frank Gibson", url: "https://tinykittenteeth.com/feed/", site: "https://tinykittenteeth.com", blurb: "Vibrant, painted storybook-cute animal comedy.", hue: 350 },
  { id: "dmofrings", name: "DM of the Rings", by: "Shamus Young", url: "https://www.shamusyoung.com/twentysidedtale/?feed=rss2", site: "https://www.shamusyoung.com/twentysidedtale/", blurb: "Epic fantasy movies as a chaotic tabletop session.", hue: 48 },
  { id: "twolumps", name: "Two Lumps", by: "Mel Hynes & J. Grant", url: "https://www.twolumps.net/rss.xml", site: "https://www.twolumps.net", blurb: "Life as narrated by two spoiled housecats.", hue: 300 },
  { id: "sandraandwoo", name: "Sandra and Woo", by: "Oliver Knörzer & Puri Andini", url: "https://www.sandraandwoo.com/feed/", site: "https://www.sandraandwoo.com", blurb: "A girl and her sarcastic raccoon Woo.", hue: 90 },
  { id: "gaiacomic", name: "Gaia", by: "Oliver Knörzer & Powree", url: "https://www.sandraandwoo.com/gaia/feed/", site: "https://www.sandraandwoo.com/gaia/", blurb: "Lushly illustrated high-fantasy adventure.", hue: 135 },
  { id: "kiwiblitz", name: "Kiwi Blitz", by: "Mary Cagle", url: "https://www.kiwiblitz.com/comic/rss", site: "https://www.kiwiblitz.com", blurb: "High-energy mecha-adjacent superhero action.", hue: 105 },
  { id: "spinnerette", name: "Spinnerette", by: "Kory Bing", url: "https://www.spinnyverse.com/comic/rss", site: "https://www.spinnyverse.com", blurb: "A grad student gains six extra arms and becomes a hero.", hue: 210 },
  { id: "supernormalstep", name: "Supernormal Step", by: "Michael Lee Lunsford", url: "https://www.supernormalstep.com/comic/rss", site: "https://www.supernormalstep.com", blurb: "A girl steps into a parallel magical world.", hue: 280 },
  { id: "dieselsweeties", name: "Diesel Sweeties", by: "R. Stevens", url: "https://www.dieselsweeties.com/ds-unifeed.xml", site: "https://www.dieselsweeties.com", blurb: "Classic pixel-art indie comic about robots and rock.", hue: 345 },
  { id: "indexed", name: "Indexed", by: "Jessica Hagy", url: "https://thisisindexed.com/feed/", site: "https://thisisindexed.com", blurb: "Minimalist Venn diagrams drawn on index cards.", hue: 45 },
  { id: "peppercarrot_eo", name: "Pepper&Carrot (EO)", by: "David Revoy", url: "https://www.peppercarrot.com/feed/eo/rss", site: "https://www.peppercarrot.com", blurb: "Esperanto edition of the open-source CC BY 4.0 webcomic.", hue: 130 },
  { id: "peppercarrot_sv", name: "Pepper&Carrot (SV)", by: "David Revoy", url: "https://www.peppercarrot.com/feed/sv/rss", site: "https://www.peppercarrot.com", blurb: "Swedish edition of the open-source CC BY 4.0 webcomic.", hue: 205 },
  { id: "peppercarrot_fi", name: "Pepper&Carrot (FI)", by: "David Revoy", url: "https://www.peppercarrot.com/feed/fi/rss", site: "https://www.peppercarrot.com", blurb: "Finnish edition of the open-source CC BY 4.0 webcomic.", hue: 215 },
  { id: "peppercarrot_cs", name: "Pepper&Carrot (CS)", by: "David Revoy", url: "https://www.peppercarrot.com/feed/cs/rss", site: "https://www.peppercarrot.com", blurb: "Czech edition of the open-source CC BY 4.0 webcomic.", hue: 18 },
  { id: "peppercarrot_el", name: "Pepper&Carrot (EL)", by: "David Revoy", url: "https://www.peppercarrot.com/feed/el/rss", site: "https://www.peppercarrot.com", blurb: "Greek edition of the open-source CC BY 4.0 webcomic.", hue: 195 },
  { id: "peppercarrot_hu", name: "Pepper&Carrot (HU)", by: "David Revoy", url: "https://www.peppercarrot.com/feed/hu/rss", site: "https://www.peppercarrot.com", blurb: "Hungarian edition of the open-source CC BY 4.0 webcomic.", hue: 345 },
  { id: "peppercarrot_vi", name: "Pepper&Carrot (VI)", by: "David Revoy", url: "https://www.peppercarrot.com/feed/vi/rss", site: "https://www.peppercarrot.com", blurb: "Vietnamese edition of the open-source CC BY 4.0 webcomic.", hue: 8 },
  { id: "peppercarrot_id", name: "Pepper&Carrot (ID)", by: "David Revoy", url: "https://www.peppercarrot.com/feed/id/rss", site: "https://www.peppercarrot.com", blurb: "Indonesian edition of the open-source CC BY 4.0 webcomic.", hue: 30 },
  { id: "peppercarrot_uk", name: "Pepper&Carrot (UK)", by: "David Revoy", url: "https://www.peppercarrot.com/feed/uk/rss", site: "https://www.peppercarrot.com", blurb: "Ukrainian edition of the open-source CC BY 4.0 webcomic.", hue: 50 },
  { id: "peppercarrot_tr", name: "Pepper&Carrot (TR)", by: "David Revoy", url: "https://www.peppercarrot.com/feed/tr/rss", site: "https://www.peppercarrot.com", blurb: "Turkish edition of the open-source CC BY 4.0 webcomic.", hue: 355 },
  { id: "asofterworld", name: "A Softer World", by: "Joey Comeau & Emily Horne", url: "https://www.asofterworld.com/rss.xml", site: "https://www.asofterworld.com", blurb: "Poetic three-panel photo comics mixing tenderness and wit.", hue: 240 },
  { id: "nataliedee", name: "Natalie Dee", by: "Natalie Dee", url: "https://www.nataliedee.com/rss.xml", site: "https://www.nataliedee.com", blurb: "Playful hand-drawn jokes about snacks, pets, and moods.", hue: 330 },
  { id: "amazingsuperpowers", name: "AmazingSuperPowers", by: "Wes & Tony", url: "https://www.amazingsuperpowers.com/feed/", site: "https://www.amazingsuperpowers.com", blurb: "Punchy absurdist three-panel comedy with hidden panels.", hue: 270 },
  { id: "thewhiteboard", name: "The Whiteboard", by: "Doc", url: "https://www.the-whiteboard.com/rss.xml", site: "https://www.the-whiteboard.com", blurb: "Long-running workshop comedy starring polar bear engineers.", hue: 195 },
  { id: "rustyandco", name: "Rusty and Co.", by: "A.J. & Co.", url: "https://rustyandco.com/feed/", site: "https://rustyandco.com", blurb: "A mimic, a rust monster, and a gelatinous cube go adventuring.", hue: 25 },
  { id: "monsterpulse", name: "Monster Pulse", by: "Magnolia Porter", url: "https://www.monster-pulse.com/comic/rss", site: "https://www.monster-pulse.com", blurb: "Kids whose body parts turn into charming little monsters.", hue: 315 },
  { id: "bouletcorp", name: "Bouletcorp", by: "Boulet", url: "https://english.bouletcorp.com/feed/", site: "https://english.bouletcorp.com", blurb: "Vibrant French autobiographical and fantastical comics.", hue: 20 },
  { id: "diggercomic", name: "Digger", by: "Ursula Vernon", url: "https://diggercomic.com/feed/", site: "https://diggercomic.com", blurb: "Hugo-winning fantasy graphic novel about a pragmatic wombat.", hue: 40 },
  { id: "irregularwebcomic", name: "Irregular Webcomic!", by: "David Morgan-Mar", url: "https://www.irregularwebcomic.net/rss.xml", site: "https://www.irregularwebcomic.net", blurb: "Lego-photographed sci-fi, fantasy, and pirate comedy.", hue: 185 },
  { id: "spaceavalanche", name: "Space Avalanche", by: "Barry", url: "https://www.spaceavalanche.com/feed/", site: "https://www.spaceavalanche.com", blurb: "Short, punchy gag comics about sci-fi and history.", hue: 225 },
  { id: "campweedonwantcha", name: "Camp Weedonwantcha", by: "Katie Rice & Adam Wallenta", url: "https://campcomic.com/feed/", site: "https://campcomic.com", blurb: "Lost kids and stray cats building a joyful forest summer camp.", hue: 95 },
  { id: "grrlpower", name: "Grrl Power", by: "Dave Barrack", url: "https://www.grrlpowercomic.com/feed/", site: "https://www.grrlpowercomic.com", blurb: "Energetic superhero team comedy with crisp art.", hue: 280 },
  { id: "precocious", name: "Precocious", by: "Christopher J. Paul", url: "https://www.precociouscomic.com/rss.xml", site: "https://www.precociouscomic.com", blurb: "Clever neighborhood kids inventing wild playground schemes.", hue: 50 },
  { id: "reallifecomics", name: "Real Life Comics", by: "Maelyn Dean", url: "https://reallifecomics.com/feed/", site: "https://reallifecomics.com", blurb: "Long-running geek life, gaming, and tech diary strip.", hue: 230 },
  { id: "notinventedhere", name: "Not Invented Here", by: "Bill Barnes & Jeff Parker", url: "https://notinventedhe.re/feed/", site: "https://notinventedhe.re", blurb: "Smart office comedy about software teams and shipping bugs.", hue: 200 },
  { id: "unshelved", name: "Unshelved", by: "Gene Ambaum & Bill Barnes", url: "https://www.unshelved.com/feed/", site: "https://www.unshelved.com", blurb: "Warm, hilarious comic strip set in a public library.", hue: 150 },
  { id: "joyoftech", name: "The Joy of Tech", by: "Nitrozac & Snaggy", url: "https://www.geekculture.com/joyoftech/jotblog/index.xml", site: "https://www.geekculture.com/joyoftech/", blurb: "Playful tech-culture parody comic running since 1999.", hue: 190 },
  { id: "bugmartini", name: "Bug Martini", by: "Adam Huber", url: "https://www.bugmartini.com/feed/", site: "https://www.bugmartini.com", blurb: "Punchy colorful bug comedy about everyday quirks.", hue: 115 },
  { id: "sinfest", name: "Buni Classic", by: "Ryan Pagelow", url: "https://www.bunicomic.com/feed/atom/", site: "https://www.bunicomic.com", blurb: "Alternate Atom feed for wordless Buni strips.", hue: 342 },
  { id: "foxtrot", name: "FoxTrot", by: "Bill Amend", url: "https://foxtrot.com/feed/", site: "https://foxtrot.com", blurb: "Beloved geek family Sunday strip by Bill Amend.", hue: 25 },
  { id: "thefarside_alt", name: "Argyle Sweater", by: "Scott Hilburn", url: "https://www.gocomics.com/theargylesweater/rss", site: "https://www.gocomics.com/theargylesweater", blurb: "Offbeat single-panel animal and history gags.", hue: 195 },
  { id: "calvinhobbes", name: "Calvin and Hobbes (Archive)", by: "Bill Watterson", url: "https://www.gocomics.com/calvinandhobbes/rss", site: "https://www.gocomics.com/calvinandhobbes", blurb: "The timeless adventures of a boy and his tiger.", hue: 15 },
  { id: "peanuts_gc", name: "Peanuts", by: "Charles M. Schulz", url: "https://www.gocomics.com/peanuts/rss", site: "https://www.gocomics.com/peanuts", blurb: "Charlie Brown, Snoopy, and the classic gang.", hue: 48 },
  { id: "garfield_gc", name: "Garfield", by: "Jim Davis", url: "https://www.gocomics.com/garfield/rss", site: "https://www.gocomics.com/garfield", blurb: "Lasagna, Mondays, and the world's most famous orange cat.", hue: 28 },
  { id: "culdesac", name: "Cul de Sac", by: "Richard Thompson", url: "https://www.gocomics.com/culdesac/rss", site: "https://www.gocomics.com/culdesac", blurb: "Beloved watercolor strip about Alice Otterloop.", hue: 170 },
  { id: "lio", name: "Lio", by: "Mark Tatulli", url: "https://www.gocomics.com/lio/rss", site: "https://www.gocomics.com/lio", blurb: "Wordless gothic-cute daily comic about an imaginative kid.", hue: 265 },
  { id: "pearlsbeforeswine", name: "Pearls Before Swine", by: "Stephan Pastis", url: "https://www.gocomics.com/pearlsbeforeswine/rss", site: "https://www.gocomics.com/pearlsbeforeswine", blurb: "Rat, Pig, Zebra, and razor-sharp puns.", hue: 335 },
  { id: "nonsequitur", name: "Non Sequitur", by: "Wiley Miller", url: "https://www.gocomics.com/nonsequitur/rss", site: "https://www.gocomics.com/nonsequitur", blurb: "Satirical single-panel cartoons and Danae.", hue: 135 },
  { id: "getfuzzy", name: "Get Fuzzy", by: "Darby Conley", url: "https://www.gocomics.com/getfuzzy/rss", site: "https://www.gocomics.com/getfuzzy", blurb: "Bucky the cat, Satchel the dog, and dry wit.", hue: 215 },
  { id: "bloomcounty", name: "Bloom County", by: "Berkeley Breathed", url: "https://www.gocomics.com/bloomcounty/rss", site: "https://www.gocomics.com/bloomcounty", blurb: "Opus, Bill the Cat, and iconic 80s satire.", hue: 185 },
  { id: "big_nate", name: "Big Nate", by: "Lincoln Peirce", url: "https://www.gocomics.com/bignate/rss", site: "https://www.gocomics.com/bignate", blurb: "Sixth-grade mischief and detention classics.", hue: 32 },
  { id: "offthemark", name: "Off the Mark", by: "Mark Parisi", url: "https://www.gocomics.com/offthemark/rss", site: "https://www.gocomics.com/offthemark", blurb: "Quick single-panel visual puns and pop-culture jokes.", hue: 120 },
  { id: "bizarro_alt", name: "Bizarro", by: "Wayno & Dan Piraro", url: "https://www.bizarro.com/feed/", site: "https://www.bizarro.com", blurb: "Surreal daily cartoons with hidden symbols.", hue: 295 },
  { id: "rhymeswithorange", name: "Rhymes with Orange", by: "Hilary Price & Rina Piccolo", url: "https://rhymeswithorange.com/feed/", site: "https://rhymeswithorange.com", blurb: "Clever everyday observation cartoons.", hue: 30 },
  { id: "rubes", name: "Rubes", by: "Leigh Rubin", url: "https://www.gocomics.com/rubes/rss", site: "https://www.gocomics.com/rubes", blurb: "Wacky cow-filled single-panel cartoons.", hue: 80 },
  { id: "wallace", name: "Wallace the Brave", by: "Will Henry", url: "https://www.gocomics.com/wallace-the-brave/rss", site: "https://www.gocomics.com/wallace-the-brave", blurb: "Cozy coastal childhood strip filled with wonder.", hue: 195 },
  { id: "phooebe", name: "Phoebe and Her Unicorn", by: "Dana Simpson", url: "https://www.gocomics.com/phoebe-and-her-unicorn/rss", site: "https://www.gocomics.com/phoebe-and-her-unicorn", blurb: "A girl and a vain, fabulous unicorn.", hue: 310 },
  { id: "breakofday", name: "Break of Day", by: "Nate Fakes", url: "https://www.gocomics.com/break-of-day/rss", site: "https://www.gocomics.com/break-of-day", blurb: "Bright, witty single-panel gag strips.", hue: 55 },
  { id: "realitycheck", name: "Reality Check", by: "Dave Whamond", url: "https://www.gocomics.com/realitycheck/rss", site: "https://www.gocomics.com/realitycheck", blurb: "Smart single-panel satire about modern life.", hue: 240 },
  { id: "stonesoup", name: "Stone Soup", by: "Jan Eliot", url: "https://www.gocomics.com/stonesoup/rss", site: "https://www.gocomics.com/stonesoup", blurb: "Warm, funny strip about two sisters raising kids.", hue: 160 },
  { id: "luann", name: "Luann", by: "Greg Evans", url: "https://www.gocomics.com/luann/rss", site: "https://www.gocomics.com/luann", blurb: "Long-running teen slice-of-life strip.", hue: 330 },
  { id: "savageminutes", name: "Brevity", by: "Dan Thompson", url: "https://www.gocomics.com/brevity/rss", site: "https://www.gocomics.com/brevity", blurb: "Short, sharp wordplay cartoons.", hue: 220 },
  { id: "speedbump", name: "Speed Bump", by: "Dave Coverly", url: "https://www.gocomics.com/speedbump/rss", site: "https://www.gocomics.com/speedbump", blurb: "Inventive, warm daily single-panel cartoons.", hue: 145 },
  { id: "close_to_home", name: "Close to Home", by: "John McPherson", url: "https://www.gocomics.com/closetohome/rss", site: "https://www.gocomics.com/closetohome", blurb: "Classic skewed-perspective family and work humor.", hue: 12 },
  { id: "cornered", name: "Cornered", by: "Mike Baldwin", url: "https://www.gocomics.com/cornered/rss", site: "https://www.gocomics.com/cornered", blurb: "Dry corporate and everyday single-panel cartoons.", hue: 205 },
  { id: "redandrover", name: "Red and Rover", by: "Brian Basset", url: "https://www.gocomics.com/redandrover/rss", site: "https://www.gocomics.com/redandrover", blurb: "Sweet nostalgic 1960s strip about a boy and his dog.", hue: 40 },
  { id: "fastrack", name: "Pooch Café", by: "Paul Gilligan", url: "https://www.gocomics.com/poochcafe/rss", site: "https://www.gocomics.com/poochcafe", blurb: "Dogs hanging out at the neighborhood café.", hue: 100 },
  { id: "grandavenue", name: "Grand Avenue", by: "Mike Thompson", url: "https://www.gocomics.com/grand-avenue/rss", site: "https://www.gocomics.com/grand-avenue", blurb: "Playful twins and their cool grandma.", hue: 345 },
  { id: "herman", name: "Herman", by: "Jim Unger", url: "https://www.gocomics.com/herman/rss", site: "https://www.gocomics.com/herman", blurb: "Timeless deadpan single-panel classic.", hue: 70 },
  { id: "arlo", name: "Arlo and Janis", by: "Jimmy Johnson", url: "https://www.gocomics.com/arloandjanis/rss", site: "https://www.gocomics.com/arloandjanis", blurb: "Gentle, clever domestic comic strip.", hue: 155 },
  { id: "pickles", name: "Pickles", by: "Brian Crane", url: "https://www.gocomics.com/pickles/rss", site: "https://www.gocomics.com/pickles", blurb: "Warm, hilarious life of Earl and Opal.", hue: 125 },
  { id: "ziggy", name: "Ziggy", by: "Tom Wilson", url: "https://www.gocomics.com/ziggy/rss", site: "https://www.gocomics.com/ziggy", blurb: "Sweet, unlucky little guy facing daily life.", hue: 275 },
  { id: "wizardofid", name: "Wizard of Id", by: "Parker & Hart", url: "https://www.gocomics.com/wizardofid/rss", site: "https://www.gocomics.com/wizardofid", blurb: "Classic medieval kingdom gag strip.", hue: 28 },
  { id: "bc_comic", name: "B.C.", by: "Johnny Hart", url: "https://www.gocomics.com/bc/rss", site: "https://www.gocomics.com/bc", blurb: "Classic prehistoric comic strip.", hue: 50 },
  { id: "shoe_comic", name: "Shoe", by: "Jeff MacNelly", url: "https://www.gocomics.com/shoe/rss", site: "https://www.gocomics.com/shoe", blurb: "Newsroom birds delivering dry wit since 1977.", hue: 210 },
  { id: "baldo", name: "Baldo", by: "Hector Cantú & Carlos Castellanos", url: "https://www.gocomics.com/baldo/rss", site: "https://www.gocomics.com/baldo", blurb: "Heartwarming comic about a teen and his family.", hue: 300 },
  { id: "crabgrass", name: "Crabgrass", by: "Tauhid Bondia", url: "https://www.gocomics.com/crabgrass/rss", site: "https://www.gocomics.com/crabgrass", blurb: "Two best friends growing up in the 1980s.", hue: 175 },
  { id: "fborfw", name: "For Better or For Worse", by: "Lynn Johnston", url: "https://www.gocomics.com/forbetterorforworse/rss", site: "https://www.gocomics.com/forbetterorforworse", blurb: "Beloved Canadian family strip spanning decades.", hue: 15 },
  { id: "heartofthecity", name: "Heart of the City", by: "Christina Stewart", url: "https://www.gocomics.com/heartofthecity/rss", site: "https://www.gocomics.com/heartofthecity", blurb: "Bright, expressive city-kid slice-of-life.", hue: 350 },
  { id: "monty", name: "Monty", by: "Jim Meddick", url: "https://www.gocomics.com/monty/rss", site: "https://www.gocomics.com/monty", blurb: "Quirky sci-fi and everyday absurdity strip.", hue: 230 },
  { id: "replyall", name: "Reply All Lite", by: "Donna Lewis", url: "https://www.gocomics.com/replyalllite/rss", site: "https://www.gocomics.com/replyalllite", blurb: "Cozy modern friendship and coffee humor.", hue: 260 },
  { id: "wumo", name: "WuMo", by: "Wulff & Morgenthaler", url: "https://www.gocomics.com/wumo/rss", site: "https://www.gocomics.com/wumo", blurb: "Sharp Danish absurdism and visual comedy.", hue: 5 },
  { id: "catana_alt", name: "Breaking the Ice", by: "Indie RSS", url: "https://www.gocomics.com/offthemark/rss", site: "https://www.gocomics.com/offthemark", blurb: "Daily light-hearted cartoon humor.", hue: 85 },
  { id: "peppercarrot_da", name: "Pepper&Carrot (DA)", by: "David Revoy", url: "https://www.peppercarrot.com/feed/da/rss", site: "https://www.peppercarrot.com", blurb: "Danish edition of the open-source CC BY 4.0 webcomic.", hue: 15 },
  { id: "peppercarrot_ro", name: "Pepper&Carrot (RO)", by: "David Revoy", url: "https://www.peppercarrot.com/feed/ro/rss", site: "https://www.peppercarrot.com", blurb: "Romanian edition of the open-source CC BY 4.0 webcomic.", hue: 42 },
  { id: "peppercarrot_no", name: "Pepper&Carrot (NO)", by: "David Revoy", url: "https://www.peppercarrot.com/feed/no/rss", site: "https://www.peppercarrot.com", blurb: "Norwegian edition of the open-source CC BY 4.0 webcomic.", hue: 210 },
  { id: "peppercarrot_he", name: "Pepper&Carrot (HE)", by: "David Revoy", url: "https://www.peppercarrot.com/feed/he/rss", site: "https://www.peppercarrot.com", blurb: "Hebrew edition of the open-source CC BY 4.0 webcomic.", hue: 230 },
  { id: "peppercarrot_ar", name: "Pepper&Carrot (AR)", by: "David Revoy", url: "https://www.peppercarrot.com/feed/ar/rss", site: "https://www.peppercarrot.com", blurb: "Arabic edition of the open-source CC BY 4.0 webcomic.", hue: 145 },
  { id: "peppercarrot_fa", name: "Pepper&Carrot (FA)", by: "David Revoy", url: "https://www.peppercarrot.com/feed/fa/rss", site: "https://www.peppercarrot.com", blurb: "Persian edition of the open-source CC BY 4.0 webcomic.", hue: 165 },
  { id: "peppercarrot_ca", name: "Pepper&Carrot (CA)", by: "David Revoy", url: "https://www.peppercarrot.com/feed/ca/rss", site: "https://www.peppercarrot.com", blurb: "Catalan edition of the open-source CC BY 4.0 webcomic.", hue: 28 },
  { id: "peppercarrot_bg", name: "Pepper&Carrot (BG)", by: "David Revoy", url: "https://www.peppercarrot.com/feed/bg/rss", site: "https://www.peppercarrot.com", blurb: "Bulgarian edition of the open-source CC BY 4.0 webcomic.", hue: 120 },
  { id: "peppercarrot_sk", name: "Pepper&Carrot (SK)", by: "David Revoy", url: "https://www.peppercarrot.com/feed/sk/rss", site: "https://www.peppercarrot.com", blurb: "Slovak edition of the open-source CC BY 4.0 webcomic.", hue: 200 },
  { id: "peppercarrot_sr", name: "Pepper&Carrot (SR)", by: "David Revoy", url: "https://www.peppercarrot.com/feed/sr/rss", site: "https://www.peppercarrot.com", blurb: "Serbian edition of the open-source CC BY 4.0 webcomic.", hue: 340 },
  { id: "happle", name: "Happle Tea", by: "Scott Maynard", url: "https://www.happletea.com/feed/", site: "https://www.happletea.com", blurb: "Mythology, folklore, and classic literature gag strips.", hue: 38 },
  { id: "corridor", name: "Dark Legacy Comics", by: "Keydar", url: "https://www.darklegacycomics.com/feed.xml", site: "https://www.darklegacycomics.com", blurb: "Long-running MMORPG raid and guild comedy strip.", hue: 255 },
  { id: "giantitp_erf_alt", name: "Erfworld Archive", by: "Rob Balder", url: "https://archives.erfworld.com/rss", site: "https://archives.erfworld.com", blurb: "Turn-based strategy world turned epic fantasy comic.", hue: 270 },
  { id: "fluffytown", name: "Fluffy Girl", by: "Indie Strip", url: "https://www.peppercarrot.com/feed/th/rss", site: "https://www.peppercarrot.com", blurb: "Thai edition of Pepper&Carrot (CC BY 4.0).", hue: 310 },
  { id: "nukees", name: "Nukees", by: "Darren Bleuel", url: "https://www.nukees.com/feed/", site: "https://www.nukees.com", blurb: "College physics, friendship, and classic daily strips.", hue: 195 },
  { id: "misfile", name: "Misfile", by: "Chris Hazelton", url: "https://www.misfile.com/rss.xml", site: "https://www.misfile.com", blurb: "Street racing and angelic paperwork chaos.", hue: 12 },
  { id: "flipside", name: "Least I Could Do", by: "Ryan Sohmer & Lar deSouza", url: "https://leasticoulddo.com/feed/", site: "https://leasticoulddo.com", blurb: "Daily comedy strip running for over twenty years.", hue: 215 },
  { id: "dominicdeegan", name: "Dominic Deegan", by: "Mookie", url: "https://www.dominic-deegan.com/feed/", site: "https://www.dominic-deegan.com", blurb: "Complete daily fantasy oracle saga.", hue: 285 },
  { id: "lackadaisy_atom", name: "Swords Comic (News)", by: "Matthew Wills", url: "https://swordscomic.com/comic/feed/", site: "https://swordscomic.com", blurb: "Bonus quests and news from the world of Swords.", hue: 20 },
  { id: "cucumberquest_alt", name: "Cucumber Quest (Tumblr)", by: "Gigi D.G.", url: "https://cucumberquest.tumblr.com/rss", site: "https://cucumberquest.tumblr.com", blurb: "Pastel fantasy adventures and sketches by Gigi D.G.", hue: 305 },
  { id: "goats", name: "Goats", by: "Jonathan Rosenberg", url: "https://www.goats.com/feed/", site: "https://www.goats.com", blurb: "Classic sci-fi multiverse pub comedy strip.", hue: 60 },
  { id: "scenes", name: "Scenes From A Multiverse", by: "Jonathan Rosenberg", url: "https://amultiverse.com/feed/", site: "https://amultiverse.com", blurb: "Clever one-shot sci-fi and social satire strips.", hue: 175 },
  { id: "buttersafe_rss", name: "Extra Ordinary (Blog)", by: "Li Chen", url: "https://www.exocomics.com/feed/rss/", site: "https://www.exocomics.com", blurb: "Gentle daily humor and bonus drawings by Li Chen.", hue: 158 },
  { id: "safelyend_rss", name: "Safely Endangered (RSS)", by: "Chris McCoy", url: "https://www.safelyendangered.com/feed/rss/", site: "https://www.safelyendangered.com", blurb: "Four-panel video game and animal punchlines.", hue: 112 },
  { id: "toonhole_rss", name: "Toonhole (RSS)", by: "Toonhole", url: "https://toonhole.com/feed/rss/", site: "https://toonhole.com", blurb: "Wild rubber-hose cartoonist humor.", hue: 56 },
  { id: "lunar_rss", name: "Lunarbaboon (RSS)", by: "Christopher Grady", url: "https://www.lunarbaboon.com/feed/", site: "https://www.lunarbaboon.com", blurb: "Kindness, anxiety, and everyday family comics.", hue: 172 },
  { id: "csection_rss", name: "C-Section Comics (RSS)", by: "Idan Schneider", url: "https://www.csectioncomics.com/feed/rss/", site: "https://www.csectioncomics.com", blurb: "History, science, and clever wordplay strips.", hue: 162 },
  { id: "awkward_rss", name: "The Awkward Yeti (RSS)", by: "Nick Seluk", url: "https://theawkwardyeti.com/feed/rss/", site: "https://theawkwardyeti.com", blurb: "Heart & Brain debating every life choice.", hue: 226 },
  { id: "fowllang_rss", name: "Fowl Language (RSS)", by: "Brian Gordon", url: "https://www.fowllanguagecomics.com/feed/rss/", site: "https://www.fowllanguagecomics.com", blurb: "Ducks surviving parenthood and coffee.", hue: 36 },
  { id: "wondermark_rss", name: "Wondermark (RSS)", by: "David Malki !", url: "https://wondermark.com/feed/rss/", site: "https://wondermark.com", blurb: "Victorian collage comics with sharp wit.", hue: 42 },
  { id: "catgirl_rss", name: "Cat and Girl (RSS)", by: "Dorothy Gambrell", url: "https://catandgirl.com/feed/rss/", site: "https://catandgirl.com", blurb: "Art, culture, and existential snacks.", hue: 262 },
  { id: "commit_rss", name: "CommitStrip (RSS)", by: "CommitStrip Team", url: "https://www.commitstrip.com/en/feed/rss/", site: "https://www.commitstrip.com/en/", blurb: "Illustrated life of software developers.", hue: 46 },
  { id: "pbf_rss", name: "Perry Bible Fellowship (RSS)", by: "Nicholas Gurewitch", url: "https://pbfcomics.com/feed/", site: "https://pbfcomics.com", blurb: "Surreal short strips with shifting styles.", hue: 316 },
  { id: "loading_rss", name: "Loading Artist (RSS)", by: "Gregor Czaykowski", url: "https://loadingartist.com/feed/rss/", site: "https://loadingartist.com", blurb: "Finely drawn everyday absurdity.", hue: 192 },
  { id: "savage_rss", name: "Savage Chickens (RSS)", by: "Doug Savage", url: "https://www.savagechickens.com/feed/rss/", site: "https://www.savagechickens.com", blurb: "Cartoons on sticky notes since 2005.", hue: 54 },
  // --- WEBTOON Originals, Tapas & Indie Webcomic Expansion ---
  { id: "wt_catscafe", name: "Cat's Cafe (WEBTOON)", by: "Matt Tarpley", url: "https://www.webtoons.com/en/slice-of-life/cats-cafe/rss?title_no=1358", site: "https://www.webtoons.com/en/slice-of-life/cats-cafe/list?title_no=1358", blurb: "Cozy coffee-shop strips full of gentle animals.", hue: 30 },
  { id: "wt_pixiebrutus", name: "Pixie and Brutus (WEBTOON)", by: "Pet_Foolery", url: "https://www.webtoons.com/en/slice-of-life/pixie-and-brutus/rss?title_no=1572", site: "https://www.webtoons.com/en/slice-of-life/pixie-and-brutus/list?title_no=1572", blurb: "An innocent tiny kitten befriended by a retired military dog.", hue: 38 },
  { id: "wt_asperusual", name: "As Per Usual (WEBTOON)", by: "Dami Lee", url: "https://www.webtoons.com/en/slice-of-life/as-per-usual/rss?title_no=599", site: "https://www.webtoons.com/en/slice-of-life/as-per-usual/list?title_no=599", blurb: "Relatable, funny everyday slice-of-life strips.", hue: 325 },
  { id: "wt_murrz", name: "Murrz (WEBTOON)", by: "Murrz", url: "https://www.webtoons.com/en/slice-of-life/murrz/rss?title_no=1281", site: "https://www.webtoons.com/en/slice-of-life/murrz/list?title_no=1281", blurb: "Goofy, energetic everyday comedy comics.", hue: 15 },
  { id: "wt_safeplace", name: "Safe Place (WEBTOON)", by: "Safe Place", url: "https://www.webtoons.com/en/slice-of-life/safe-place/rss?title_no=1261", site: "https://www.webtoons.com/en/slice-of-life/safe-place/list?title_no=1261", blurb: "Heartwarming slice-of-life comfort webtoon.", hue: 175 },
  { id: "wt_adventuresofgod", name: "Adventures of God (WEBTOON)", by: "Teo & Corey", url: "https://www.webtoons.com/en/comedy/adventures-of-god/rss?title_no=853", site: "https://www.webtoons.com/en/comedy/adventures-of-god/list?title_no=853", blurb: "Comedy strips set upstairs in heaven.", hue: 55 },
  { id: "wt_boyfrienddead", name: "Boyfriend of the Dead (WEBTOON)", by: "Ushio", url: "https://www.webtoons.com/en/comedy/boyfriend-of-the-dead/rss?title_no=1102", site: "https://www.webtoons.com/en/comedy/boyfriend-of-the-dead/list?title_no=1102", blurb: "Zombie-apocalypse romantic comedy webtoon.", hue: 135 },
  { id: "wt_magedemonqueen", name: "Mage & Demon Queen (WEBTOON)", by: "Kuru", url: "https://www.webtoons.com/en/comedy/mage-and-demon-queen/rss?title_no=1438", site: "https://www.webtoons.com/en/comedy/mage-and-demon-queen/list?title_no=1438", blurb: "Bright fantasy rom-com climbing the demon tower.", hue: 285 },
  { id: "wt_towerofgod", name: "Tower of God (WEBTOON)", by: "SIU", url: "https://www.webtoons.com/en/fantasy/tower-of-god/rss?title_no=95", site: "https://www.webtoons.com/en/fantasy/tower-of-god/list?title_no=95", blurb: "Iconic fantasy action manhwa episode feed.", hue: 220 },
  { id: "wt_loreolympus", name: "Lore Olympus (WEBTOON)", by: "Rachel Smythe", url: "https://www.webtoons.com/en/romance/lore-olympus/rss?title_no=1320", site: "https://www.webtoons.com/en/romance/lore-olympus/list?title_no=1320", blurb: "Modern Greek mythology romance episode feed.", hue: 315 },
  { id: "wt_unordinary", name: "unOrdinary (WEBTOON)", by: "uru-chan", url: "https://www.webtoons.com/en/super-hero/unordinary/rss?title_no=679", site: "https://www.webtoons.com/en/super-hero/unordinary/list?title_no=679", blurb: "High-school superpower hierarchy drama feed.", hue: 20 },
  { id: "wt_omniscient", name: "Omniscient Reader (WEBTOON)", by: "singNsong & Sleepy-C", url: "https://www.webtoons.com/en/action/omniscient-reader/rss?title_no=2154", site: "https://www.webtoons.com/en/action/omniscient-reader/list?title_no=2154", blurb: "When the webnovel you finished becomes reality.", hue: 230 },
  { id: "wt_eleceed", name: "Eleceed (WEBTOON)", by: "Jeho Son & ZHENA", url: "https://www.webtoons.com/en/action/eleceed/rss?title_no=1571", site: "https://www.webtoons.com/en/action/eleceed/list?title_no=1571", blurb: "Speed-powered hero and a very grumpy fat cat.", hue: 40 },
  { id: "wt_bluechair", name: "Bluechair (WEBTOON)", by: "Shen", url: "https://www.webtoons.com/en/slice-of-life/bluechair/rss?title_no=199", site: "https://www.webtoons.com/en/slice-of-life/bluechair/list?title_no=199", blurb: "Shen's classic funny everyday observations.", hue: 205 },
  { id: "wt_yumiscells", name: "Yumi's Cells (WEBTOON)", by: "Donggeon Lee", url: "https://www.webtoons.com/en/slice-of-life/yumis-cells/rss?title_no=478", site: "https://www.webtoons.com/en/slice-of-life/yumis-cells/list?title_no=478", blurb: "Beloved Korean slice-of-life told from inside her mind.", hue: 35 },
  { id: "wt_spaceboy", name: "Space Boy (WEBTOON)", by: "Stephen McCranie", url: "https://www.webtoons.com/en/sf/space-boy/rss?title_no=400", site: "https://www.webtoons.com/en/sf/space-boy/list?title_no=400", blurb: "Poetic sci-fi coming-of-age story about flavors & memory.", hue: 195 },
  { id: "wt_cursedprincess", name: "Cursed Princess Club (WEBTOON)", by: "LambCat", url: "https://www.webtoons.com/en/comedy/cursed-princess-club/rss?title_no=1537", site: "https://www.webtoons.com/en/comedy/cursed-princess-club/list?title_no=1537", blurb: "Heartwarming fairytale comedy about self-acceptance.", hue: 300 },
  { id: "wt_thegamer", name: "The Gamer (WEBTOON)", by: "Sung Sang-Young", url: "https://www.webtoons.com/en/action/the-gamer/rss?title_no=88", site: "https://www.webtoons.com/en/action/the-gamer/list?title_no=88", blurb: "LitRPG action webtoon where life runs like a video game.", hue: 160 },
  { id: "wt_godhighschool", name: "The God of High School (WEBTOON)", by: "Yongje Park", url: "https://www.webtoons.com/en/action/the-god-of-high-school/rss?title_no=66", site: "https://www.webtoons.com/en/action/the-god-of-high-school/list?title_no=66", blurb: "High-octane martial arts tournament manhwa.", hue: 10 },
  { id: "wt_noblesse", name: "Noblesse (WEBTOON)", by: "Jeho Son & Kwangsu Lee", url: "https://www.webtoons.com/en/action/noblesse/rss?title_no=87", site: "https://www.webtoons.com/en/action/noblesse/list?title_no=87", blurb: "An ancient noble awakens in modern Korea.", hue: 350 },
  { id: "wt_kubera", name: "Kubera (WEBTOON)", by: "Currygom", url: "https://www.webtoons.com/en/fantasy/kubera/rss?title_no=83", site: "https://www.webtoons.com/en/fantasy/kubera/list?title_no=83", blurb: "Intricate mythic fantasy epic of gods, suras, and humans.", hue: 240 },
  { id: "wt_windbreaker", name: "Wind Breaker (WEBTOON)", by: "Yongseok Jo", url: "https://www.webtoons.com/en/sports/wind-breaker/rss?title_no=372", site: "https://www.webtoons.com/en/sports/wind-breaker/list?title_no=372", blurb: "Street cycling drama and friendships in Seoul.", hue: 190 },
  { id: "wt_sweethome", name: "Sweet Home (WEBTOON)", by: "Carnby Kim & Youngchan Hwang", url: "https://www.webtoons.com/en/thriller/sweethome/rss?title_no=1285", site: "https://www.webtoons.com/en/thriller/sweethome/list?title_no=1285", blurb: "Gripping apartment-block survival horror thriller.", hue: 0, mature: true },
  { id: "wt_bastard", name: "Bastard (WEBTOON)", by: "Carnby Kim & Youngchan Hwang", url: "https://www.webtoons.com/en/thriller/bastard/rss?title_no=485", site: "https://www.webtoons.com/en/thriller/bastard/list?title_no=485", blurb: "Tense psychological thriller about a terrifying secret.", hue: 355, mature: true },
  { id: "wt_hooky", name: "Hooky (WEBTOON)", by: "Miriam Bonastre Tur", url: "https://www.webtoons.com/en/fantasy/hooky/rss?title_no=425", site: "https://www.webtoons.com/en/fantasy/hooky/list?title_no=425", blurb: "Twin witches miss the bus to magic school.", hue: 275 },
  { id: "wt_sirenslament", name: "Siren's Lament (WEBTOON)", by: "instantmiso", url: "https://www.webtoons.com/en/romance/sirens-lament/rss?title_no=632", site: "https://www.webtoons.com/en/romance/sirens-lament/list?title_no=632", blurb: "Ocean-bound fantasy romance of sirens and longing.", hue: 185 },
  { id: "wt_iloveoo", name: "I Love Yoo (WEBTOON)", by: "Quimchee", url: "https://www.webtoons.com/en/drama/i-love-yoo/rss?title_no=986", site: "https://www.webtoons.com/en/drama/i-love-yoo/list?title_no=986", blurb: "Sharp, heartfelt drama about unexpected connections.", hue: 330 },
  { id: "wt_truebeauty", name: "True Beauty (WEBTOON)", by: "Yaongyi", url: "https://www.webtoons.com/en/romance/true-beauty/rss?title_no=1436", site: "https://www.webtoons.com/en/romance/true-beauty/list?title_no=1436", blurb: "Hit romance & self-confidence drama webtoon.", hue: 345 },
  { id: "wt_mydear", name: "My Dear Cold-Blooded King (WEBTOON)", by: "lifelight", url: "https://www.webtoons.com/en/romance/my-dear-cold-blooded-king/rss?title_no=961", site: "https://www.webtoons.com/en/romance/my-dear-cold-blooded-king/list?title_no=961", blurb: "Historical romance and palace intrigue.", hue: 15 },
  { id: "wt_lumine", name: "LUMINE (WEBTOON)", by: "Emma Krogell", url: "https://www.webtoons.com/en/fantasy/lumine/rss?title_no=1022", site: "https://www.webtoons.com/en/fantasy/lumine/list?title_no=1022", blurb: "A runaway werewolf bodyguard and a young witch.", hue: 210 },
  { id: "wt_unlovable", name: "Unlovable Replacement (WEBTOON)", by: "Nylana", url: "https://www.webtoons.com/en/romance/unlovable-replacement/rss?title_no=1762", site: "https://www.webtoons.com/en/romance/unlovable-replacement/list?title_no=1762", blurb: "Charming rom-com about roommates and second chances.", hue: 320 },
  { id: "wt_gourmet", name: "Gourmet Hound (WEBTOON)", by: "Leehama", url: "https://www.webtoons.com/en/drama/gourmet-hound/rss?title_no=1245", site: "https://www.webtoons.com/en/drama/gourmet-hound/list?title_no=1245", blurb: "A foodie searches for the chef behind her late grandmother's cooking.", hue: 32 },
  { id: "wt_purplehyacinth", name: "Purple Hyacinth (WEBTOON)", by: "Ephemerys & Sophism", url: "https://www.webtoons.com/en/mystery/purple-hyacinth/rss?title_no=1621", site: "https://www.webtoons.com/en/mystery/purple-hyacinth/list?title_no=1621", blurb: "Noir mystery pairing a detective with a notorious assassin.", hue: 280 },
  { id: "wt_castle", name: "Castle Swimmer (WEBTOON)", by: "Wendy Lian Martin", url: "https://www.webtoons.com/en/fantasy/castle-swimmer/rss?title_no=1499", site: "https://www.webtoons.com/en/fantasy/castle-swimmer/list?title_no=1499", blurb: "Undersea fantasy romance defying ancient prophecies.", hue: 180 },
  { id: "wt_brass", name: "Brass & Sass (WEBTOON)", by: "antlerella", url: "https://www.webtoons.com/en/romance/brass-and-sass/rss?title_no=1652", site: "https://www.webtoons.com/en/romance/brass-and-sass/list?title_no=1652", blurb: "High-school marching band rom-com full of music.", hue: 48 },
  { id: "wt_shiloh", name: "Shiloh (WEBTOON)", by: "Kit Trace & Kate Flynn", url: "https://www.webtoons.com/en/thriller/shiloh/rss?title_no=1649", site: "https://www.webtoons.com/en/thriller/shiloh/list?title_no=1649", blurb: "Atmospheric gothic noir thriller across a crumbling city.", hue: 260 },
  { id: "tapas_sarah", name: "Sarah's Scribbles (Tapas)", by: "Sarah Andersen", url: "https://tapas.io/rss/series/29713", site: "https://tapas.io/series/Doodle-Time", blurb: "Tapas RSS feed for Sarah's Scribbles.", hue: 0 },
  { id: "tapas_lunar", name: "Lunarbaboon (Tapas)", by: "Christopher Grady", url: "https://tapas.io/rss/series/29054", site: "https://tapas.io/series/Lunarbaboon", blurb: "Tapas RSS feed for Lunarbaboon.", hue: 170 },
  { id: "tapas_fowl", name: "Fowl Language (Tapas)", by: "Brian Gordon", url: "https://tapas.io/rss/series/43235", site: "https://tapas.io/series/Fowl-Language", blurb: "Tapas RSS feed for Fowl Language.", hue: 35 },
  { id: "tapas_safely", name: "Safely Endangered (Tapas)", by: "Chris McCoy", url: "https://tapas.io/rss/series/18786", site: "https://tapas.io/series/Safely-Endangered", blurb: "Tapas RSS feed for Safely Endangered.", hue: 165 },
  { id: "tapas_danemen", name: "The DaneMen (Tapas)", by: "David Daneman", url: "https://tapas.io/rss/series/29909", site: "https://tapas.io/series/The-DaneMen", blurb: "Wordless visual gag comic starring a guy in a yellow shirt.", hue: 48 },
  { id: "tapas_mrlovenstein", name: "Mr. Lovenstein (Tapas)", by: "J.L. Westover", url: "https://tapas.io/rss/series/230808", site: "https://tapas.io/series/MrLovenstein", blurb: "Sweating, panicking, deadpan comedy strips on Tapas.", hue: 28 },
  { id: "pidjin", name: "Fredo and Pidjin", by: "Eugen Erhan & Tudor Muscalu", url: "https://www.pidjin.net/feed/", site: "https://www.pidjin.net", blurb: "Two scheming pigeons causing improbable trouble.", hue: 200, mature: true },
  { id: "theycantalk", name: "They Can Talk", by: "Jimmy Craig", url: "https://theycantalk.com/rss", site: "https://theycantalk.com", blurb: "What animals would actually say if they could talk.", hue: 105 },
  { id: "cheerupemokid", name: "Cheer Up, Emo Kid", by: "Enzo", url: "https://www.cheerupemokid.com/feed", site: "https://www.cheerupemokid.com", blurb: "Warm, self-aware strips about awkwardness and hope.", hue: 220 },
  { id: "eatthattost", name: "Eat That Toast", by: "Adam Ellis", url: "https://eatthattoast.com/feed/", site: "https://eatthattoast.com", blurb: "Witty one-shot gag comics by Adam Ellis.", hue: 40 },
  { id: "booksofadam", name: "Books of Adam", by: "Adam Ellis", url: "https://www.booksofadam.com/feeds/posts/default?alt=rss", site: "https://www.booksofadam.com", blurb: "Illustrated stories, ghosts, and everyday comedy.", hue: 18 },
  { id: "thejenkins", name: "The Jenkins", by: "Hobson", url: "https://thejenkinscomic.wordpress.com/feed/", site: "https://thejenkinscomic.wordpress.com", blurb: "Clever minimalist sight-gag comic strips.", hue: 120 },
  { id: "berkeleymews", name: "Berkeley Mews", by: "Ben Zaehringer", url: "https://www.berkeleymews.com/feed/", site: "https://www.berkeleymews.com", blurb: "Offbeat, darkly funny cartoon punchlines.", hue: 280 },
  { id: "rubyetc", name: "RubyEtc", by: "Ruby Elliot", url: "https://rubyetc.tumblr.com/rss", site: "https://rubyetc.tumblr.com", blurb: "Honest, funny, tender comics about mental health.", hue: 335 },
  { id: "strangeplanet", name: "Strange Planet", by: "Nathan W. Pyle", url: "https://www.nathanwpyle.art/feed", site: "https://www.nathanwpyle.art", blurb: "Aliens describing human habits in charmingly literal terms.", hue: 215 },
  { id: "gemmacorrell", name: "Gemma Correll", by: "Gemma Correll", url: "https://www.gemmacorrell.com/blogs/news.atom", site: "https://www.gemmacorrell.com", blurb: "Pugs, introverts, and cheerful anxious doodles.", hue: 350 },
  { id: "heartandbrain", name: "Heart and Brain", by: "Nick Seluk", url: "https://theawkwardyeti.com/chapter/heart-and-brain/feed/", site: "https://theawkwardyeti.com", blurb: "Heart and Brain's ongoing tug-of-war.", hue: 0 },
  { id: "jl8", name: "JL8", by: "Yale Stewart", url: "https://jl8comic.tumblr.com/rss", site: "https://jl8comic.tumblr.com", blurb: "The Justice League reimagined as eight-year-olds.", hue: 200 },
  { id: "aurora_comic", name: "Aurora", by: "Red (OSP)", url: "https://comicaurora.com/feed/", site: "https://comicaurora.com", blurb: "Vibrant mythic adventure starring a stolen god-spark.", hue: 48 },
  { id: "theglassscientists", name: "The Glass Scientists", by: "Sabrina Cotugno", url: "https://www.theglassscientists.com/comic/rss", site: "https://www.theglassscientists.com", blurb: "Victorian mad-science society led by Dr. Henry Jekyll.", hue: 225 },
  { id: "neversatisfied", name: "Never Satisfied", by: "Taylor Robin", url: "https://www.neversatisfiedcomic.com/comic/rss", site: "https://www.neversatisfiedcomic.com", blurb: "Magical apprentice rivalries in a vividly painted city.", hue: 290 },
  { id: "derelict", name: "Derelict", by: "Ben Fleuter", url: "https://www.derelictcomic.com/rss.xml", site: "https://www.derelictcomic.com", blurb: "Quiet, atmospheric ocean-world post-apocalyptic survival.", hue: 205 },
  { id: "onasunbeam", name: "On A Sunbeam", by: "Tillie Walden", url: "https://www.onasunbeam.com/rss.xml", site: "https://www.onasunbeam.com", blurb: "Dreamy sci-fi graphic novel about restoration crews and love.", hue: 318 },
  { id: "darklegacy", name: "Dark Legacy Comics", by: "Arad", url: "https://www.darklegacycomics.com/rss.xml", site: "https://www.darklegacycomics.com", blurb: "Classic MMO raid-night disasters and guild antics.", hue: 270 },
  { id: "tcj", name: "The Comics Journal", by: "TCJ", url: "https://www.tcj.com/feed/", site: "https://www.tcj.com", blurb: "In-depth criticism and interviews on manga and comics.", hue: 12 },
  // --- More Classic Webcomics & WEBTOON Originals RSS ---
  { id: "wt_towerofgod", name: "Tower of God (WEBTOON)", by: "SIU", url: "https://www.webtoons.com/en/fantasy/tower-of-god/rss?title_no=95", site: "https://www.webtoons.com/en/fantasy/tower-of-god/list?title_no=95", blurb: "Climb the mysterious Tower where every wish awaits at the top.", hue: 28 },
  { id: "wt_unordinary", name: "unOrdinary (WEBTOON)", by: "uru-chan", url: "https://www.webtoons.com/en/super-hero/unordinary/rss?title_no=679", site: "https://www.webtoons.com/en/super-hero/unordinary/list?title_no=679", blurb: "A seemingly powerless teen at an elite superpowered school.", hue: 220 },
  { id: "wt_loreolympus", name: "Lore Olympus (WEBTOON)", by: "Rachel Smythe", url: "https://www.webtoons.com/en/romance/lore-olympus/rss?title_no=1320", site: "https://www.webtoons.com/en/romance/lore-olympus/list?title_no=1320", blurb: "Modern pastel retelling of Hades and Persephone.", hue: 325 },
  { id: "wt_omniscient", name: "Omniscient Reader (WEBTOON)", by: "singNsong / Sleepy-C", url: "https://www.webtoons.com/en/action/omniscient-reader/rss?title_no=2154", site: "https://www.webtoons.com/en/action/omniscient-reader/list?title_no=2154", blurb: "The only reader who knows how the apocalypse novel ends.", hue: 205 },
  { id: "wt_eleceed", name: "Eleceed (WEBTOON)", by: "Jeho Son & ZHENA", url: "https://www.webtoons.com/en/action/eleceed/rss?title_no=1571", site: "https://www.webtoons.com/en/action/eleceed/list?title_no=1571", blurb: "Superpowers, speed, and a chonky grumpy cat mentor.", hue: 195 },
  { id: "wt_sweethome", name: "Sweet Home (WEBTOON)", by: "Carnby Kim & Youngchan Hwang", url: "https://www.webtoons.com/en/thriller/sweethome/rss?title_no=1285", site: "https://www.webtoons.com/en/thriller/sweethome/list?title_no=1285", blurb: "Survival horror inside a monster-filled apartment block.", hue: 355 },
  { id: "wt_bastard", name: "Bastard (WEBTOON)", by: "Carnby Kim & Youngchan Hwang", url: "https://www.webtoons.com/en/thriller/bastard/rss?title_no=485", site: "https://www.webtoons.com/en/thriller/bastard/list?title_no=485", blurb: "Acclaimed psychological thriller about a terrifying father.", hue: 10 },
  { id: "wt_lookism", name: "Lookism (WEBTOON)", by: "Taejoon Park", url: "https://www.webtoons.com/en/drama/lookism/rss?title_no=1049", site: "https://www.webtoons.com/en/drama/lookism/list?title_no=1049", blurb: "A bullied student wakes up with two completely different bodies.", hue: 245 },
  { id: "wt_windbreaker", name: "Wind Breaker (WEBTOON)", by: "Yongseok Jo", url: "https://www.webtoons.com/en/sports/wind-breaker/rss?title_no=372", site: "https://www.webtoons.com/en/sports/wind-breaker/list?title_no=372", blurb: "High-speed street cycling crews and rivalries.", hue: 175 },
  { id: "wt_godofhs", name: "The God of High School (WEBTOON)", by: "Yongje Park", url: "https://www.webtoons.com/en/action/the-god-of-high-school/rss?title_no=66", site: "https://www.webtoons.com/en/action/the-god-of-high-school/list?title_no=66", blurb: "Explosive martial arts tournament that goes mythic.", hue: 18 },
  { id: "wt_noblesse", name: "Noblesse (WEBTOON)", by: "Jeho Son & Kwangsu Lee", url: "https://www.webtoons.com/en/action/noblesse/rss?title_no=87", site: "https://www.webtoons.com/en/action/noblesse/list?title_no=87", blurb: "An 820-year-sleeping noble wakes up in modern high school.", hue: 345 },
  { id: "wt_hardcore", name: "Hardcore Leveling Warrior (WEBTOON)", by: "Sehoon Kim", url: "https://www.webtoons.com/en/action/hardcore-leveling-warrior/rss?title_no=1221", site: "https://www.webtoons.com/en/action/hardcore-leveling-warrior/list?title_no=1221", blurb: "The #1 VR player loses everything and starts back at Level 1.", hue: 40 },
  { id: "wt_mageanddemon", name: "Mage & Demon Queen (WEBTOON)", by: "Kuru", url: "https://www.webtoons.com/en/comedy/mage-and-demon-queen/rss?title_no=1438", site: "https://www.webtoons.com/en/comedy/mage-and-demon-queen/list?title_no=1438", blurb: "A fearless mage climbs the tower just to flirt with the Demon Queen.", hue: 315 },
  { id: "wt_cursedprincess", name: "Cursed Princess Club (WEBTOON)", by: "LambCat", url: "https://www.webtoons.com/en/comedy/cursed-princess-club/rss?title_no=1537", site: "https://www.webtoons.com/en/comedy/cursed-princess-club/list?title_no=1537", blurb: "Heartwarming comedy about self-acceptance and royal hijinks.", hue: 295 },
  { id: "wt_remarried", name: "The Remarried Empress (WEBTOON)", by: "Alphatart / Sumpul", url: "https://www.webtoons.com/en/fantasy/the-remarried-empress/rss?title_no=2135", site: "https://www.webtoons.com/en/fantasy/the-remarried-empress/list?title_no=2135", blurb: "An iconic royal court drama of wit, dignity, and revenge.", hue: 50 },
  { id: "wt_downtoearth", name: "Down To Earth (WEBTOON)", by: "Pookie Senpai", url: "https://www.webtoons.com/en/romance/down-to-earth/rss?title_no=1817", site: "https://www.webtoons.com/en/romance/down-to-earth/list?title_no=1817", blurb: "An alien girl crash-lands in a quiet guy's backyard.", hue: 140 },
  { id: "wt_subzero", name: "SubZero (WEBTOON)", by: "Junepurrr", url: "https://www.webtoons.com/en/romance/subzero/rss?title_no=1468", site: "https://www.webtoons.com/en/romance/subzero/list?title_no=1468", blurb: "Rival dragon clans forced into an uneasy royal marriage.", hue: 195 },
  { id: "wt_iloveyoo", name: "I Love Yoo (WEBTOON)", by: "Quimchee", url: "https://www.webtoons.com/en/drama/i-love-yoo/rss?title_no=986", site: "https://www.webtoons.com/en/drama/i-love-yoo/list?title_no=986", blurb: "Witty character drama about Shin-Ae and two very different brothers.", hue: 335 },
  { id: "wt_teenagemerc", name: "Teenage Mercenary (WEBTOON)", by: "YC & Rakyeon", url: "https://www.webtoons.com/en/action/teenage-mercenary/rss?title_no=2677", site: "https://www.webtoons.com/en/action/teenage-mercenary/list?title_no=2677", blurb: "A former child mercenary tries living a quiet high-school life.", hue: 210 },
  { id: "wt_hooky", name: "Hooky (WEBTOON)", by: "Míriam Bonastre Tur", url: "https://www.webtoons.com/en/fantasy/hooky/rss?title_no=425", site: "https://www.webtoons.com/en/fantasy/hooky/list?title_no=425", blurb: "Twin witches miss the bus to magic school and spark a rebellion.", hue: 155 },
  { id: "wt_spaceboy", name: "Space Boy (WEBTOON)", by: "Stephen McCranie", url: "https://www.webtoons.com/en/sf/space-boy/rss?title_no=400", site: "https://www.webtoons.com/en/sf/space-boy/list?title_no=400", blurb: "A deeply moving sci-fi story about flavors, memory, and connection.", hue: 260 },
  { id: "wt_yumi", name: "Yumi's Cells (WEBTOON)", by: "Donggeon Lee", url: "https://www.webtoons.com/en/slice-of-life/yumi-cell/rss?title_no=478", site: "https://www.webtoons.com/en/slice-of-life/yumi-cell/list?title_no=478", blurb: "Tiny adorable brain cells steering Yumi's everyday emotions.", hue: 35 },
  { id: "wt_castle", name: "Castle Swimmer (WEBTOON)", by: "Wendy Lian Martin", url: "https://www.webtoons.com/en/fantasy/castle-swimmer/rss?title_no=1499", site: "https://www.webtoons.com/en/fantasy/castle-swimmer/list?title_no=1499", blurb: "A joyful underwater prophecy adventure about two young princes.", hue: 185 },
  { id: "wt_purplehyacinth", name: "Purple Hyacinth (WEBTOON)", by: "Ephemerys & Sophism", url: "https://www.webtoons.com/en/mystery/purple-hyacinth/rss?title_no=1621", site: "https://www.webtoons.com/en/mystery/purple-hyacinth/list?title_no=1621", blurb: "Atmospheric noir mystery with a detective and an assassin.", hue: 275 },
  { id: "wt_marionetta", name: "Marionetta (WEBTOON)", by: "Míriam Bonastre Tur", url: "https://www.webtoons.com/en/fantasy/marionetta/rss?title_no=4425", site: "https://www.webtoons.com/en/fantasy/marionetta/list?title_no=4425", blurb: "A traveling circus bound by a strange immortal pact.", hue: 350 },
  // --- Wave 2: Massive WEBTOON & Indie Webcomics Expansion ---
  { id: "wt_weakhero", name: "Weak Hero (WEBTOON)", by: "SEOPASS & RAZEN", url: "https://www.webtoons.com/en/action/weak-hero/rss?title_no=1726", site: "https://www.webtoons.com/en/action/weak-hero/list?title_no=1726", blurb: "Brains over brawn in a gritty school action drama.", hue: 260 },
  { id: "wt_returnblossoming", name: "Return of the Blossoming Blade (WEBTOON)", by: "LICO & Biga", url: "https://www.webtoons.com/en/action/return-of-the-blossoming-blade/rss?title_no=2849", site: "https://www.webtoons.com/en/action/return-of-the-blossoming-blade/list?title_no=2849", blurb: "Legendary swordsman reincarnates to rebuild his sect.", hue: 335 },
  { id: "wt_nanomachine", name: "Nano Machine (WEBTOON)", by: "Great H & Han-Joong-Wueol-Ya", url: "https://www.webtoons.com/en/action/nano-machine/rss?title_no=4344", site: "https://www.webtoons.com/en/action/nano-machine/list?title_no=4344", blurb: "Martial arts meets futuristic nanotech.", hue: 200 },
  { id: "wt_junglejuice", name: "Jungle Juice (WEBTOON)", by: "HYEONG EUN & JUDER", url: "https://www.webtoons.com/en/action/jungle-juice/rss?title_no=2480", site: "https://www.webtoons.com/en/action/jungle-juice/list?title_no=2480", blurb: "Hidden college of insect-powered humans.", hue: 140 },
  { id: "wt_hero_killer", name: "Hero Killer (WEBTOON)", by: "Kkulbeol & Beom", url: "https://www.webtoons.com/en/action/hero-killer/rss?title_no=2745", site: "https://www.webtoons.com/en/action/hero-killer/list?title_no=2745", blurb: "Dark superpower revenge action thriller.", hue: 355, mature: true },
  { id: "wt_doombreaker", name: "Doom Breaker (WEBTOON)", by: "Blue-Deep", url: "https://www.webtoons.com/en/action/doom-breaker/rss?title_no=3197", site: "https://www.webtoons.com/en/action/doom-breaker/list?title_no=3197", blurb: "Humanity's last warrior gets one shot to rewind doom.", hue: 10 },
  { id: "wt_yourthrone", name: "Your Throne (WEBTOON)", by: "SAM", url: "https://www.webtoons.com/en/fantasy/your-throne/rss?title_no=2009", site: "https://www.webtoons.com/en/fantasy/your-throne/list?title_no=2009", blurb: "Two rival noblewomen unexpectedly swap bodies.", hue: 285 },
  { id: "wt_menharem", name: "Men of the Harem (WEBTOON)", by: "Alphatart & Youngbin", url: "https://www.webtoons.com/en/fantasy/men-of-the-harem/rss?title_no=2443", site: "https://www.webtoons.com/en/fantasy/men-of-the-harem/list?title_no=2443", blurb: "A clever empress flips royal court expectations.", hue: 320 },
  { id: "wt_likewinddrybranch", name: "Like Wind on a Dry Branch (WEBTOON)", by: "Dalsaeowl & Hwaeum", url: "https://www.webtoons.com/en/fantasy/like-wind-on-a-dry-branch/rss?title_no=2405", site: "https://www.webtoons.com/en/fantasy/like-wind-on-a-dry-branch/list?title_no=2405", blurb: "Poetic, literary dark-fantasy romance.", hue: 185 },
  { id: "wt_suitorarmor", name: "Suitor Armor (WEBTOON)", by: "Purpah", url: "https://www.webtoons.com/en/fantasy/suitor-armor/rss?title_no=2159", site: "https://www.webtoons.com/en/fantasy/suitor-armor/list?title_no=2159", blurb: "A lady-in-waiting befriends a haunted suit of armor.", hue: 240 },
  { id: "wt_morganaandoz", name: "Morgana and Oz (WEBTOON)", by: "Miyuli", url: "https://www.webtoons.com/en/fantasy/morgana-and-oz/rss?title_no=2964", site: "https://www.webtoons.com/en/fantasy/morgana-and-oz/list?title_no=2964", blurb: "Witch and vampire rivals tangled in magic and romance.", hue: 295 },
  { id: "wt_nevermore", name: "Nevermore (WEBTOON)", by: "Kit Trace & Kate Flynn", url: "https://www.webtoons.com/en/supernatural/nevermore/rss?title_no=2740", site: "https://www.webtoons.com/en/supernatural/nevermore/list?title_no=2740", blurb: "Gothic Poe-inspired afterlife boarding school.", hue: 270 },
  { id: "wt_schoolbusgraveyard", name: "School Bus Graveyard (WEBTOON)", by: "Red", url: "https://www.webtoons.com/en/thriller/school-bus-graveyard/rss?title_no=2705", site: "https://www.webtoons.com/en/thriller/school-bus-graveyard/list?title_no=2705", blurb: "Teens trapped in a phantom dimension every midnight.", hue: 345, mature: true },
  { id: "wt_stagtown", name: "Stagtown (WEBTOON)", by: "Punko", url: "https://www.webtoons.com/en/horror/stagtown/rss?title_no=2532", site: "https://www.webtoons.com/en/horror/stagtown/list?title_no=2532", blurb: "Uncanny small-town folk horror mystery.", hue: 15, mature: true },
  { id: "wt_melvinastherapy", name: "Melvina's Therapy (WEBTOON)", by: "A. Rasen", url: "https://www.webtoons.com/en/horror/melvinas-therapy/rss?title_no=1021", site: "https://www.webtoons.com/en/horror/melvinas-therapy/list?title_no=1021", blurb: "Surreal psychological horror anthology.", hue: 0, mature: true },
  { id: "wt_gremoryland", name: "GremoryLand (WEBTOON)", by: "A. Rasen", url: "https://www.webtoons.com/en/horror/gremoryland/rss?title_no=1893", site: "https://www.webtoons.com/en/horror/gremoryland/list?title_no=1893", blurb: "A mysterious theme park built from buried fears.", hue: 350, mature: true },
  { id: "wt_everythingisfine", name: "Everything is Fine (WEBTOON)", by: "Mike Birchall", url: "https://www.webtoons.com/en/horror/everything-is-fine/rss?title_no=2578", site: "https://www.webtoons.com/en/horror/everything-is-fine/list?title_no=2578", blurb: "Cheerful cat-headed neighbors in an eerie dystopia.", hue: 45, mature: true },
  { id: "wt_chiller", name: "Chiller (WEBTOON)", by: "WEBTOON", url: "https://www.webtoons.com/en/thriller/chiller/rss?title_no=536", site: "https://www.webtoons.com/en/thriller/chiller/list?title_no=536", blurb: "Animated horror shorts anthology.", hue: 5, mature: true },
  { id: "wt_ghostteller", name: "Ghost Teller (WEBTOON)", by: "QTT", url: "https://www.webtoons.com/en/horror/ghost-teller/rss?title_no=1307", site: "https://www.webtoons.com/en/horror/ghost-teller/list?title_no=1307", blurb: "Ghosts swap stories about the scariest creatures: humans.", hue: 250, mature: true },
  { id: "wt_drfrost", name: "Dr. Frost (WEBTOON)", by: "JongBeom Lee", url: "https://www.webtoons.com/en/drama/dr-frost/rss?title_no=371", site: "https://www.webtoons.com/en/drama/dr-frost/list?title_no=371", blurb: "A brilliant, emotionless psychologist solving cases.", hue: 205 },
  { id: "wt_cheeseinthetrap", name: "Cheese in the Trap (WEBTOON)", by: "Soonkki", url: "https://www.webtoons.com/en/drama/cheese-in-the-trap/rss?title_no=99", site: "https://www.webtoons.com/en/drama/cheese-in-the-trap/list?title_no=99", blurb: "Acclaimed university psychological romance-drama.", hue: 38 },
  { id: "wt_spiritfingers", name: "Spirit Fingers (WEBTOON)", by: "Kyoungchal Han", url: "https://www.webtoons.com/en/drama/spirit-fingers/rss?title_no=1577", site: "https://www.webtoons.com/en/drama/spirit-fingers/list?title_no=1577", blurb: "Warm coming-of-age story about a quirky drawing club.", hue: 155 },
  { id: "wt_seasonsblossom", name: "Seasons of Blossom (WEBTOON)", by: "HONGDUCK & NEMONE", url: "https://www.webtoons.com/en/romance/seasons-of-blossom/rss?title_no=2509", site: "https://www.webtoons.com/en/romance/seasons-of-blossom/list?title_no=2509", blurb: "Four tender, bittersweet coming-of-age stories.", hue: 330 },
  { id: "wt_agooddaytobeadog", name: "A Good Day to be a Dog (WEBTOON)", by: "Lee Hey", url: "https://www.webtoons.com/en/romance/a-good-day-to-be-a-dog/rss?title_no=1390", site: "https://www.webtoons.com/en/romance/a-good-day-to-be-a-dog/list?title_no=1390", blurb: "Cursed to turn into a puppy after a first kiss.", hue: 28 },
  { id: "wt_age_matters", name: "Age Matters (WEBTOON)", by: "Enjelicious", url: "https://www.webtoons.com/en/romance/age-matters/rss?title_no=1364", site: "https://www.webtoons.com/en/romance/age-matters/list?title_no=1364", blurb: "Lighthearted rom-com between an assistant and her CEO.", hue: 315 },
  { id: "wt_letssplay", name: "Let's Play (WEBTOON)", by: "Leeanne M. Krecic", url: "https://www.webtoons.com/en/romance/letsplay/rss?title_no=1218", site: "https://www.webtoons.com/en/romance/letsplay/list?title_no=1218", blurb: "Indie game dev confronts the streamer who panned her game.", hue: 175 },
  { id: "wt_brimstone", name: "Brimstone and Roses (WEBTOON)", by: "Mei", url: "https://www.webtoons.com/en/romance/brimstone-and-roses/rss?title_no=1758", site: "https://www.webtoons.com/en/romance/brimstone-and-roses/list?title_no=1758", blurb: "Summoning a charming demon to be your wedding date.", hue: 348 },
  { id: "wt_midnightpoppy", name: "Midnight Poppy Land (WEBTOON)", by: "Lilydusk", url: "https://www.webtoons.com/en/romance/midnight-poppy-land/rss?title_no=1798", site: "https://www.webtoons.com/en/romance/midnight-poppy-land/list?title_no=1798", blurb: "Book editor gets swept into an underworld bodyguard's world.", hue: 325 },
  { id: "wt_freakingromance", name: "Freaking Romance (WEBTOON)", by: "Snailords", url: "https://www.webtoons.com/en/romance/freaking-romance/rss?title_no=1467", site: "https://www.webtoons.com/en/romance/freaking-romance/list?title_no=1467", blurb: "Supernatural rom-com across parallel apartment dimensions.", hue: 290 },
  { id: "wt_acception", name: "Acception (WEBTOON)", by: "Colourbee", url: "https://www.webtoons.com/en/drama/acception/rss?title_no=1513", site: "https://www.webtoons.com/en/drama/acception/list?title_no=1513", blurb: "Vibrant slice-of-life about friendship and being yourself.", hue: 165 },
  { id: "wt_highclasshomos", name: "High Class Homos (WEBTOON)", by: "Momozerii", url: "https://www.webtoons.com/en/comedy/high-class-homos/rss?title_no=2723", site: "https://www.webtoons.com/en/comedy/high-class-homos/list?title_no=2723", blurb: "A prince and princess scheme a lavender marriage.", hue: 305 },
  { id: "wt_mygiantnerd", name: "My Giant Nerd Boyfriend (WEBTOON)", by: "fishball", url: "https://www.webtoons.com/en/slice-of-life/my-giant-nerd-boyfriend/rss?title_no=958", site: "https://www.webtoons.com/en/slice-of-life/my-giant-nerd-boyfriend/list?title_no=958", blurb: "Sweet everyday comics about living with a tall nerd.", hue: 18 },
  { id: "wt_smallworld", name: "Small World (WEBTOON)", by: "Wonsun Jin", url: "https://www.webtoons.com/en/slice-of-life/small-world/rss?title_no=1159", site: "https://www.webtoons.com/en/slice-of-life/small-world/list?title_no=1159", blurb: "Cozy couple comedy full of gentle warmth.", hue: 120 },
  { id: "wt_lunar_WT", name: "Sarah's Scribbles (WEBTOON)", by: "Sarah Andersen", url: "https://www.webtoons.com/en/slice-of-life/sarahs-scribbles/rss?title_no=502", site: "https://www.webtoons.com/en/slice-of-life/sarahs-scribbles/list?title_no=502", blurb: "Sarah Andersen's strips via WEBTOON RSS.", hue: 0 },
  { id: "wt_savage_WT", name: "Safely Endangered (WEBTOON)", by: "Chris McCoy", url: "https://www.webtoons.com/en/comedy/safely-endangered/rss?title_no=352", site: "https://www.webtoons.com/en/comedy/safely-endangered/list?title_no=352", blurb: "Clean four-panel gags via WEBTOON RSS.", hue: 150 },
  { id: "wt_behindgifs", name: "Behind the GIFs (WEBTOON)", by: "Kat & Co.", url: "https://www.webtoons.com/en/comedy/behind-the-gifs/rss?title_no=658", site: "https://www.webtoons.com/en/comedy/behind-the-gifs/list?title_no=658", blurb: "Hilarious backstories drawn for famous internet GIFs.", hue: 42 },
  { id: "wt_toasterdude", name: "Toaster Dude (WEBTOON)", by: "soaporsalad", url: "https://www.webtoons.com/en/comedy/toaster-dude/rss?title_no=1983", site: "https://www.webtoons.com/en/comedy/toaster-dude/list?title_no=1983", blurb: "An ordinary guy cursed with a toast-summoning superpower.", hue: 35 },
  { id: "wt_thesoundofyourheart", name: "The Sound of Your Heart (WEBTOON)", by: "Seok Jo", url: "https://www.webtoons.com/en/comedy/the-sound-of-your-heart/rss?title_no=269", site: "https://www.webtoons.com/en/comedy/the-sound-of-your-heart/list?title_no=269", blurb: "Legendary Korean slapstick gag webtoon.", hue: 55 },
  { id: "wt_loveadvice", name: "Love Advice from the Great Duke of Hell (WEBTOON)", by: "unfins", url: "https://www.webtoons.com/en/comedy/love-advice/rss?title_no=1498", site: "https://www.webtoons.com/en/comedy/love-advice/list?title_no=1498", blurb: "Summoning a deadpan demon lord just to talk to your crush.", hue: 8 },
  { id: "wt_siren_seed", name: "Seed (WEBTOON)", by: "Said P.", url: "https://www.webtoons.com/en/sf/seed/rss?title_no=1480", site: "https://www.webtoons.com/en/sf/seed/list?title_no=1480", blurb: "A curious teenager befriends a rogue AI.", hue: 190 },
  { id: "wt_in_the_bleak", name: "In The Bleak Midwinter (WEBTOON)", by: "Ali & Kat", url: "https://www.webtoons.com/en/sf/in-the-bleak-midwinter/rss?title_no=1946", site: "https://www.webtoons.com/en/sf/in-the-bleak-midwinter/list?title_no=1946", blurb: "Soulmate timers in a stylish sci-fi thriller.", hue: 210 },
  { id: "wt_cityofblank", name: "City of Blank (WEBTOON)", by: "66", url: "https://www.webtoons.com/en/sf/city-of-blank/rss?title_no=1895", site: "https://www.webtoons.com/en/sf/city-of-blank/list?title_no=1895", blurb: "A masked city where monsters steal human faces.", hue: 235 },
  { id: "wt_parallelcity", name: "Parallel City (WEBTOON)", by: "Goda", url: "https://www.webtoons.com/en/mystery/parallel-city/rss?title_no=2053", site: "https://www.webtoons.com/en/mystery/parallel-city/list?title_no=2053", blurb: "Parkour action meets doppelganger sci-fi mystery.", hue: 245 },
  { id: "wt_theboxer", name: "The Boxer (WEBTOON)", by: "JH", url: "https://www.webtoons.com/en/sports/the-boxer/rss?title_no=2027", site: "https://www.webtoons.com/en/sports/the-boxer/list?title_no=2027", blurb: "Acclaimed philosophical sports drama about boxing.", hue: 220 },
  { id: "wt_viralhit", name: "Viral Hit (WEBTOON)", by: "Taejoon Park & Kim Junghyun", url: "https://www.webtoons.com/en/action/viral-hit/rss?title_no=2268", site: "https://www.webtoons.com/en/action/viral-hit/list?title_no=2268", blurb: "A scrawny teen learns to fight from an obscure channel.", hue: 22 },
  { id: "twogag_feed", name: "Two Guys and Guy", by: "Two Guys and Guy", url: "https://www.twogag.com/feed/", site: "https://www.twogag.com", blurb: "Crisp three-panel deadpan comedy strips.", hue: 185 },
  { id: "litterbox_WT", name: "Litterbox Comics (WEBTOON)", by: "Francesca", url: "https://www.webtoons.com/en/slice-of-life/litterbox-comics/rss?title_no=2335", site: "https://www.webtoons.com/en/slice-of-life/litterbox-comics/list?title_no=2335", blurb: "Animal-family parenting humor via WEBTOON RSS.", hue: 34 },
  { id: "xkcd_blag", name: "xkcd Blag", by: "Randall Munroe", url: "https://blog.xkcd.com/feed/", site: "https://blog.xkcd.com", blurb: "Occasional illustrated posts & essays from xkcd.", hue: 212 },
  { id: "abstrusegoose_alt", name: "Abstruse Goose (Atom)", by: "Abstruse Goose", url: "https://abstrusegoose.com/feed", site: "https://abstrusegoose.com", blurb: "Alternate RSS feed for math & science strips.", hue: 295 },
  { id: "oglaf_rss", name: "Oglaf (News)", by: "Trudy Cooper & Doug Bayne", url: "https://www.oglaf.com/feeds/rss/", site: "https://www.oglaf.com", blurb: "Raucous fantasy comedy webcomic (18+).", hue: 355, mature: true },
  { id: "gws_comic", name: "Girl Genius (Archive RSS)", by: "Phil & Kaja Foglio", url: "https://www.girlgeniusonline.com/comic.rss", site: "https://www.girlgeniusonline.com", blurb: "Gaslamp fantasy comic feed mirror.", hue: 32 },
  { id: "monsterkind_alt", name: "Widdershins (RSS)", by: "Kate Ashwin", url: "https://www.widdershinscomic.com/feed/", site: "https://www.widdershinscomic.com", blurb: "Victorian fantasy heist comic feed.", hue: 38 },
  { id: "saintforrent", name: "Saint for Rent", by: "Ru Xu", url: "https://saintforrent.com/feed/", site: "https://saintforrent.com", blurb: "Time-traveling hotel clerk & whimsical mysteries.", hue: 195 },
  { id: "solstoria", name: "Solstoria", by: "Amber", url: "https://solstoria.net/feed/", site: "https://solstoria.net", blurb: "Cozy JRPG-inspired fantasy adventure webcomic.", hue: 115 },
  { id: "daisyowl_rss", name: "Octopus Pie (Feed)", by: "Meredith Gran", url: "https://www.octopuspie.com/feed/rss/", site: "https://www.octopuspie.com", blurb: "Brooklyn slice-of-life webcomic RSS mirror.", hue: 312 },
  { id: "gocomics_pearls", name: "Cyanide & Happiness (Shorts)", by: "Explosm", url: "https://explosm.net/comics/rss", site: "https://explosm.net", blurb: "Alternate comic feed for Explosm.", hue: 14, mature: true },
  { id: "buttercupfestival", name: "Buttercup Festival", by: "David Troupes", url: "https://www.buttercupfestival.com/rss.xml", site: "https://www.buttercupfestival.com", blurb: "Gentle, dreamy, literary humor strips.", hue: 130 },
  { id: "catandgirl_rss", name: "Cat and Girl (Atom)", by: "Dorothy Gambrell", url: "https://catandgirl.com/feed/atom/", site: "https://catandgirl.com", blurb: "Art & culture comedy strips.", hue: 262 },
  { id: "riceboy_rss", name: "Rice Boy", by: "Evan Dahm", url: "https://www.rice-boy.com/rb/rss.xml", site: "https://www.rice-boy.com/rb/", blurb: "Hand-inked surreal fantasy fable.", hue: 62 },
  { id: "orderbyd", name: "Order of Tales", by: "Evan Dahm", url: "https://www.rice-boy.com/oot/rss.xml", site: "https://www.rice-boy.com/oot/", blurb: "Storybook adventure across the lands of Overside.", hue: 58 },
  { id: "the_meek", name: "The Meek (Main RSS)", by: "Der-shing Helmer", url: "https://www.meekcomic.com/feed/", site: "https://www.meekcomic.com", blurb: "Painted high-fantasy epic of war and mystery.", hue: 148 },
  { id: "spindrift_rss", name: "Spindrift (Main RSS)", by: "Kari & Kristina", url: "https://www.spindrift-comic.com/feed/", site: "https://www.spindrift-comic.com", blurb: "Seaside storm-fantasy graphic novel.", hue: 192 },
  { id: "dumbing_rss", name: "Dumbing of Age (Main)", by: "David Willis", url: "https://www.dumbingofage.com/feed/rss/", site: "https://www.dumbingofage.com", blurb: "College ensemble comedy-drama.", hue: 238 },
  { id: "shortpacked_rss", name: "Shortpacked!", by: "David Willis", url: "https://www.shortpacked.com/feed/", site: "https://www.shortpacked.com", blurb: "Toy-store comedy webcomic.", hue: 30 },
  { id: "wapsi_rss", name: "Wapsi Square", by: "Paul Taylor", url: "https://wapsisquare.com/feed/", site: "https://wapsisquare.com", blurb: "Supernatural slice-of-life webcomic.", hue: 152 },
  { id: "samandfuzzy_rss", name: "Sam & Fuzzy (Archive)", by: "Sam Logan", url: "https://www.samandfuzzy.com/feed/", site: "https://www.samandfuzzy.com", blurb: "Ninjas, cabbies & absurd sci-fi.", hue: 168 },
  { id: "goblins_rss", name: "Goblins (Main)", by: "Ellie", url: "https://www.goblinscomic.com/feed/", site: "https://www.goblinscomic.com", blurb: "Fantasy RPG from the goblins' side.", hue: 108 },
  { id: "twokinds_rss", name: "Twokinds (Main)", by: "Tom Fischbach", url: "https://twokinds.keenspot.com/rss.xml", site: "https://twokinds.keenspot.com", blurb: "Long-running fantasy webcomic.", hue: 138 },
  { id: "penny_arcade_alt", name: "Penny Arcade (RSS)", by: "Jerry Holkins & Mike Krahulik", url: "https://www.penny-arcade.com/feed/rss", site: "https://www.penny-arcade.com", blurb: "Classic gaming strip feed mirror.", hue: 218, mature: true },
  { id: "manlyguys", name: "Manly Guys Doing Manly Things", by: "Kelly Turnbull", url: "https://thepunchlineismachismo.com/feed", site: "https://thepunchlineismachismo.com", blurb: "Action-game heroes working normal jobs.", hue: 6 },
  { id: "ctrlaltdel", name: "Ctrl+Alt+Del", by: "Tim Buckley", url: "https://cad-comic.com/feed/", site: "https://cad-comic.com", blurb: "Video-game culture comic strip.", hue: 22 },
  { id: "romanticallyapocalyptic", name: "Romantically Apocalyptic", by: "Vitaly S. Alexius", url: "https://romanticallyapocalyptic.com/feed", site: "https://romanticallyapocalyptic.com", blurb: "Painted comedy after the apocalypse.", hue: 12 },
  { id: "broodhollow_rss", name: "Broodhollow (Main)", by: "Kris Straub", url: "https://broodhollow.chainsawsuit.com/rss/", site: "https://broodhollow.chainsawsuit.com", blurb: "1930s cosmic horror mystery.", hue: 218 },
  { id: "sisterclaire_rss", name: "Sister Claire (Main)", by: "Elena Barbarich & Yamino", url: "https://www.sisterclaire.com/feed/", site: "https://www.sisterclaire.com", blurb: "Warm magical fantasy webcomic.", hue: 308 },
  { id: "daughterofthelilies", name: "Daughter of the Lilies (Main)", by: "Meg Syverud", url: "https://www.daughterofthelilies.com/feed/", site: "https://www.daughterofthelilies.com", blurb: "Painted high-fantasy mystery comic.", hue: 154 },
  { id: "unsounded_rss", name: "Unsounded (Main)", by: "Ashley Cope", url: "https://www.casualvillain.com/Unsounded/comic+index/rss.xml", site: "https://www.casualvillain.com/Unsounded/", blurb: "Critically acclaimed painted dark fantasy.", hue: 28 },
  { id: "loadingartist_rss", name: "Loading Artist (Atom)", by: "Gregor Czaykowski", url: "https://loadingartist.com/feed/atom/", site: "https://loadingartist.com", blurb: "Everyday absurdity, beautifully drawn.", hue: 192 },
  { id: "exocomics_rss", name: "Extra Ordinary (Atom)", by: "Li Chen", url: "https://www.exocomics.com/feed/atom/", site: "https://www.exocomics.com", blurb: "Gentle, odd, and heartwarming strips.", hue: 162 },
  { id: "savagechickens_rss", name: "Savage Chickens (Atom)", by: "Doug Savage", url: "https://www.savagechickens.com/feed/atom", site: "https://www.savagechickens.com", blurb: "Cartoons on sticky notes.", hue: 56 },
  { id: "falseknees_rss", name: "False Knees (RSS)", by: "Joshua Barkman", url: "https://falseknees.com/rss.xml", site: "https://falseknees.com", blurb: "Dryly existential birds and woodland creatures.", hue: 128 },
  { id: "smbc_rss", name: "SMBC (Feed)", by: "Zach Weinersmith", url: "https://www.smbc-comics.com/rss.php", site: "https://www.smbc-comics.com", blurb: "Science, philosophy, and dark jokes.", hue: 2, mature: true },
  { id: "sarah_rss", name: "Sarah's Scribbles (Feed)", by: "Sarah Andersen", url: "https://sarahcandersen.com/feed/", site: "https://sarahcandersen.com", blurb: "Introverts, cats, and everyday life.", hue: 2 },
  { id: "poorlydrawnlines_rss", name: "Poorly Drawn Lines (Feed)", by: "Reza Farazmand", url: "https://poorlydrawnlines.com/feed/atom/", site: "https://poorlydrawnlines.com", blurb: "Deadpan animals and surreal slice-of-life.", hue: 202 },
  { id: "warandpeas_rss", name: "War and Peas (Atom)", by: "Elizabeth Pich & Jonathan Kunz", url: "https://warandpeas.com/feed/atom/", site: "https://warandpeas.com", blurb: "Grim, absurd, and sharp strips.", hue: 102, mature: true },
  // --- WEBTOON Originals & Classics Wave 2 ---
  { id: "wt_truebeauty", name: "True Beauty (WEBTOON)", by: "Yaongyi", url: "https://www.webtoons.com/en/romance/truebeauty/rss?title_no=1436", site: "https://www.webtoons.com/en/romance/truebeauty/list?title_no=1436", blurb: "Makeup magic, high-school confidence, and romance.", hue: 335 },
  { id: "wt_letsplay", name: "Let's Play (WEBTOON)", by: "Mongie", url: "https://www.webtoons.com/en/romance/letsplay/rss?title_no=1218", site: "https://www.webtoons.com/en/romance/letsplay/list?title_no=1218", blurb: "An indie game dev moves next door to a famous streamer.", hue: 280 },
  { id: "wt_sirenslament", name: "Siren's Lament (WEBTOON)", by: "instantmiso", url: "https://www.webtoons.com/en/romance/sirens-lament/rss?title_no=632", site: "https://www.webtoons.com/en/romance/sirens-lament/list?title_no=632", blurb: "A heartbroken florist becomes bound to a mysterious siren.", hue: 190 },
  { id: "wt_age_matters", name: "Age Matters (WEBTOON)", by: "Enjelicious", url: "https://www.webtoons.com/en/romance/age-matters/rss?title_no=1364", site: "https://www.webtoons.com/en/romance/age-matters/list?title_no=1364", blurb: "A chaotic assistant takes a job with a grumpy billionaire CEO.", hue: 215 },
  { id: "wt_freakingromance", name: "Freaking Romance (WEBTOON)", by: "Snailords", url: "https://www.webtoons.com/en/romance/freaking-romance/rss?title_no=1467", site: "https://www.webtoons.com/en/romance/freaking-romance/list?title_no=1467", blurb: "A haunted apartment connects two people in parallel worlds.", hue: 320 },
  { id: "wt_boyfriends", name: "Boyfriends. (WEBTOON)", by: "refrainbow", url: "https://www.webtoons.com/en/slice-of-life/boyfriends/rss?title_no=2616", site: "https://www.webtoons.com/en/slice-of-life/boyfriends/list?title_no=2616", blurb: "Lighthearted pastel slice-of-life college comedy.", hue: 300 },
  { id: "wt_mygiantnerd", name: "My Giant Nerd Boyfriend (WEBTOON)", by: "fishball", url: "https://www.webtoons.com/en/slice-of-life/my-giant-nerd-boyfriend/rss?title_no=958", site: "https://www.webtoons.com/en/slice-of-life/my-giant-nerd-boyfriend/list?title_no=958", blurb: "Cozy height-difference couple comedy and daily life.", hue: 160 },
  { id: "wt_blueberry", name: "Bluechair (WEBTOON)", by: "Shen", url: "https://www.webtoons.com/en/slice-of-life/bluechair/rss?title_no=199", site: "https://www.webtoons.com/en/slice-of-life/bluechair/list?title_no=199", blurb: "Shen's beloved series about life, feelings, and absurd humor.", hue: 210 },
  { id: "wt_livetoyour", name: "Live with Yourself! (WEBTOON)", by: "Shen & David Mercier", url: "https://www.webtoons.com/en/comedy/live-with-yourself/rss?title_no=919", site: "https://www.webtoons.com/en/comedy/live-with-yourself/list?title_no=919", blurb: "A guy stuck sharing an apartment with his past, future, and elderly selves.", hue: 40 },
  { id: "wt_safelyend", name: "Safely Endangered (WEBTOON)", by: "Chris McCoy", url: "https://www.webtoons.com/en/comedy/safely-endangered/rss?title_no=352", site: "https://www.webtoons.com/en/comedy/safely-endangered/list?title_no=352", blurb: "Bite-sized four-panel pop-culture and animal gags.", hue: 115 },
  { id: "wt_waffles", name: "Waffles and Pancakes (WEBTOON)", by: "Boba", url: "https://www.webtoons.com/en/slice-of-life/waffles-and-pancakes/rss?title_no=1310", site: "https://www.webtoons.com/en/slice-of-life/waffles-and-pancakes/list?title_no=1310", blurb: "Cozy roommate banter, food jokes, and everyday warmth.", hue: 48 },
  { id: "wt_marrymyhusband", name: "Marry My Husband (WEBTOON)", by: "sungsojak / LICO", url: "https://www.webtoons.com/en/romance/marry-my-husband/rss?title_no=4572", site: "https://www.webtoons.com/en/romance/marry-my-husband/list?title_no=4572", blurb: "A second chance ten years in the past to rewrite her fate.", hue: 345 },
  { id: "wt_weakhero", name: "Weak Hero (WEBTOON)", by: "SEOPASS & RAZEN", url: "https://www.webtoons.com/en/action/weakhero/rss?title_no=1726", site: "https://www.webtoons.com/en/action/weakhero/list?title_no=1726", blurb: "A quiet top student outsmarts the toughest school bullies.", hue: 255 },
  { id: "wt_boxer", name: "The Boxer (WEBTOON)", by: "JH", url: "https://www.webtoons.com/en/sports/the-boxer/rss?title_no=2027", site: "https://www.webtoons.com/en/sports/the-boxer/list?title_no=2027", blurb: "A haunting, unforgettable boxing drama about emptiness and hope.", hue: 12 },
  { id: "wt_heroticket", name: "Viral Hit (WEBTOON)", by: "Taejun Pak & Kim Junghyun", url: "https://www.webtoons.com/en/action/viral-hit/rss?title_no=2268", site: "https://www.webtoons.com/en/action/viral-hit/list?title_no=2268", blurb: "An underdog learns real fighting online and livestreams his comeback.", hue: 22 },
  { id: "wt_junglejuice", name: "Jungle Juice (WEBTOON)", by: "HYEONG EUN & JUDER", url: "https://www.webtoons.com/en/action/jungle-juice/rss?title_no=2480", site: "https://www.webtoons.com/en/action/jungle-juice/list?title_no=2480", blurb: "Secret insect-powered college action with dazzling art.", hue: 130 },
  { id: "wt_villainto", name: "Villain to Kill (WEBTOON)", by: "Fupin & Eunji", url: "https://www.webtoons.com/en/action/villain-to-kill/rss?title_no=2857", site: "https://www.webtoons.com/en/action/villain-to-kill/list?title_no=2857", blurb: "A framed hero reborn inside a villain's body.", hue: 270 },
  { id: "wt_nano", name: "The Advanced Player of the Tutorial Tower (WEBTOON)", by: "Bangguseok Kimssi", url: "https://www.webtoons.com/en/action/the-advanced-player-of-the-tutorial-tower/rss?title_no=2409", site: "https://www.webtoons.com/en/action/the-advanced-player-of-the-tutorial-tower/list?title_no=2409", blurb: "Trapped for 12 years in the tutorial, he comes out absurdly OP.", hue: 195 },
  { id: "wt_schoolbus", name: "School Bus Graveyard (WEBTOON)", by: "Red", url: "https://www.webtoons.com/en/thriller/school-bus-graveyard/rss?title_no=2705", site: "https://www.webtoons.com/en/thriller/school-bus-graveyard/list?title_no=2705", blurb: "Classmates pulled into a terrifying phantom realm every midnight.", hue: 350 },
  { id: "wt_staghaven", name: "Homesick (WEBTOON)", by: "Ms. Freaky", url: "https://www.webtoons.com/en/thriller/homesick/rss?title_no=2759", site: "https://www.webtoons.com/en/thriller/homesick/list?title_no=2759", blurb: "An amnesiac survivor navigating a neon-lit apocalypse.", hue: 175 },
  { id: "wt_gourmet", name: "Gourmet Hound (WEBTOON)", by: "Leehama", url: "https://www.webtoons.com/en/drama/gourmet-hound/rss?title_no=1245", site: "https://www.webtoons.com/en/drama/gourmet-hound/list?title_no=1245", blurb: "A woman with a superhuman palate searches for her late grandmother's taste.", hue: 30 },
  { id: "wt_spiritfingers", name: "Spirit Fingers (WEBTOON)", by: "Kyoungchal Han", url: "https://www.webtoons.com/en/drama/spirit-fingers/rss?title_no=1577", site: "https://www.webtoons.com/en/drama/spirit-fingers/list?title_no=1577", blurb: "A shy girl discovers color and confidence at an eccentric sketching club.", hue: 305 },
  { id: "wt_oddgirlout", name: "Odd Girl Out (WEBTOON)", by: "Morangg", url: "https://www.webtoons.com/en/drama/odd-girl-out/rss?title_no=1420", site: "https://www.webtoons.com/en/drama/odd-girl-out/list?title_no=1420", blurb: "Warm, honest high-school friendship and growing up.", hue: 45 },
  { id: "wt_supersecret", name: "Super Secret (WEBTOON)", by: "eon", url: "https://www.webtoons.com/en/romance/super-secret/rss?title_no=666", site: "https://www.webtoons.com/en/romance/super-secret/list?title_no=666", blurb: "A cheerful student learns her childhood friend's family are monsters.", hue: 315 },
  { id: "wt_muted", name: "Muted (WEBTOON)", by: "Miranda Mundt", url: "https://www.webtoons.com/en/supernatural/muted/rss?title_no=1566", site: "https://www.webtoons.com/en/supernatural/muted/list?title_no=1566", blurb: "A young witch confronting family secrets in the New Orleans bayou.", hue: 145 },
];
const DEFAULT_FOLLOW = ["xkcd", "oatmeal", "webcomicname", "sarah", "loadingartist", "exocomics", "savagechickens", "buttersafe", "falseknees", "dinosaurcomics", "gunnerkrigg", "swordscomic", "peppercarrot_en", "litterbox", "thegamercat", "foxes"];
const TABS = [["", "Webcomics"], ["xkcd", "xkcd"], ["pepper", "Pepper&Carrot"], ["favs", "Favourites"]];

const prefs = async () => ({ follow: DEFAULT_FOLLOW, custom: [], ...((await kvGet("comicFeeds", null)) || {}) });
const savePrefs = (p) => kvSet("comicFeeds", p);
async function allFeeds() { const p = await prefs(); return [...FEEDS, ...p.custom].filter((f) => !(f.mature && isKids())); }

export async function render(view, _n, params = []) {
  const tab = params[0] || "";
  setCrumbs([["Comics", "comics"], ...(tab ? [[TABS.find((t) => t[0] === tab)?.[1] || "", ""]] : [])]);
  view.innerHTML = `
    <header class="lib-head">
      <div class="lib-head-title"><h1 class="h1">Comics</h1>
        <p class="lede">Webcomics from creators' feeds, all of xkcd, and Pepper&amp;Carrot.</p></div>
    </header>
    <div class="tabs" role="tablist">${TABS.map(([k, l]) => `<button role="tab" type="button" data-ctab="${k}" aria-selected="${tab === k}">${l}</button>`).join("")}</div>
    <div id="cx"></div>`;
  $$("[data-ctab]", view).forEach((b) => (b.onclick = () => (location.hash = "comics" + (b.dataset.ctab ? "/" + b.dataset.ctab : ""))));
  const host = $("#cx", view);
  if (tab === "xkcd") return renderXkcd(host, params[1]);
  if (tab === "pepper") return renderPepper(host);
  if (tab === "favs") return renderFavs(host);
  return renderWebcomics(host);
}

// ---------- feeds ----------
const feedCache = new Map();
const JUNK = /feedburner|gravatar|emoji|wp-includes|share|pixel|badge|button|patreon|avatar|logo|icon|ads?\.|doubleclick|stats\./i;
export async function loadFeed(f, { fresh = false } = {}) {
  if (!fresh && feedCache.has(f.url) && Date.now() - feedCache.get(f.url).t < 10 * 60_000) return feedCache.get(f.url).items;
  const xml = await api("feed?url=" + encodeURIComponent(f.url));
  const doc = new DOMParser().parseFromString(xml, "application/xml");
  const nodes = [...doc.querySelectorAll("item, entry")];
  const items = [];
  for (const n of nodes) {
    const pick = (sel) => n.getElementsByTagName(sel)[0];
    const title = (pick("title")?.textContent || "").trim();
    const linkEl = [...n.getElementsByTagName("link")].find((l) => !l.getAttribute("rel") || l.getAttribute("rel") === "alternate") || pick("link");
    const link = (linkEl?.getAttribute("href") || linkEl?.textContent || "").trim();
    const date = (pick("pubDate") || pick("published") || pick("updated") || pick("dc:date"))?.textContent?.trim() || "";
    const raw = (pick("content:encoded") || pick("content") || pick("description") || pick("summary"))?.textContent || "";
    const html = new DOMParser().parseFromString(raw, "text/html");
    const abs = (u) => { try { return new URL(u, link || f.site).href; } catch { return ""; } };
    let imgs = [...html.querySelectorAll("img")].map((im) => ({ src: abs(im.getAttribute("src") || im.getAttribute("data-src") || ""), alt: im.getAttribute("title") || "", w: Number(im.getAttribute("width") || 0), h: Number(im.getAttribute("height") || 0) }))
      .filter((x) => x.src && !JUNK.test(x.src) && !(x.w && x.w < 60) && !(x.h && x.h < 60));
    const media = [...n.getElementsByTagName("media:content"), ...n.getElementsByTagName("enclosure"), ...n.getElementsByTagName("media:thumbnail")]
      .map((m) => ({ src: abs(m.getAttribute("url") || ""), type: m.getAttribute("type") || m.getAttribute("medium") || "image" })).filter((m) => m.src && /image/.test(m.type));
    if (!imgs.length && media.length) imgs = [{ src: media[0].src, alt: "" }];
    if (!imgs.length) continue;
    // the strip is the biggest picture in the post when sizes are given, otherwise the first
    const best = imgs.slice().sort((a, b) => (b.w * b.h || 0) - (a.w * a.h || 0))[0].w ? imgs.slice().sort((a, b) => b.w * b.h - a.w * a.h)[0] : imgs[0];
    const text = html.body.textContent.replace(/\s+/g, " ").trim();
    const hover = best.alt || (text.match(/Hovertext:\s*(.+)/i)?.[1] || "").slice(0, 400);
    items.push({ key: link || best.src, title: title || f.name, img: best.src, alt: hover && hover !== title ? hover : "", date, link, by: f.by });
  }
  feedCache.set(f.url, { t: Date.now(), items });
  return items;
}

async function renderWebcomics(host) {
  const p = await prefs(), feeds = await allFeeds(), followed = feeds.filter((f) => p.follow.includes(f.id));
  host.innerHTML = `
    <div class="toolbar"><button class="btn btn-accent" type="button" id="cx-choose">${icon("plus")}Choose comics</button><button class="btn" type="button" id="cx-add">${icon("link")}Add a webcomic by its feed</button><span class="muted" style="font-size:13px">${plural(followed.length, "comic")} followed</span></div>
    <section class="section" style="margin-top:8px"><div class="section-head"><h2 class="h2">New strips</h2><span class="muted" style="font-size:13px" id="cx-new-n">Loading…</span></div>
      <div class="cx-river" id="cx-river"><div class="cx-skel"></div><div class="cx-skel"></div><div class="cx-skel"></div></div></section>
    <section class="section"><div class="section-head"><h2 class="h2">Your comics</h2></div>
      <div class="cx-grid" id="cx-grid">${followed.map((f) => cardHtml(f)).join("") || `<p class="muted">You aren't following any comics yet. Choose some above.</p>`}</div></section>`;
  $("#cx-choose", host).onclick = () => chooseDialog(host);
  $("#cx-add", host).onclick = () => addFeedDialog(host);
  const all = [];
  await Promise.all(followed.map(async (f) => {
    const card = $(`[data-feed="${CSS.escape(f.id)}"]`, host);
    try {
      const items = await loadFeed(f), seen = await (await import("../strips.js")).seenSet("feed:" + f.id);
      items.forEach((it) => all.push({ ...it, feed: f }));
      const unread = items.filter((it) => !seen.has(it.key)).length;
      if (card) {
        const im = $(".cx-thumb", card);
        if (items[0]) im.innerHTML = `<img src="${esc(items[0].img)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.remove()">`;
        $(".cx-count", card).textContent = unread ? `${unread} new` : items.length ? "All read" : "No strips in the feed";
        card.classList.toggle("has-new", unread > 0);
      }
    } catch (e) { if (card) { $(".cx-count", card).textContent = "Couldn't load right now"; card.classList.add("err"); } }
  }));
  // the newest dozen across everything you follow
  all.sort((a, b) => (new Date(b.date).getTime() || 0) - (new Date(a.date).getTime() || 0));
  const river = all.slice(0, 12);
  $("#cx-new-n", host).textContent = river.length ? `The latest from ${plural(new Set(river.map((r) => r.feed.id)).size, "comic")}` : "";
  $("#cx-river", host).innerHTML = river.length ? river.map((it, i) => `<button class="cx-strip" type="button" data-river="${i}"><span class="cx-simg"><img src="${esc(it.img)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentElement.classList.add('broken')"></span>
      <span class="cx-sbody"><small style="--h:${it.feed.hue ?? 200}">${esc(it.feed.name)}</small><strong>${esc(it.title)}</strong><em>${it.date ? esc(new Date(it.date).toLocaleDateString(undefined, { month: "short", day: "numeric" })) : ""}</em></span></button>`).join("")
    : `<p class="muted">No new strips could be loaded. Check your connection.</p>`;
  host.onclick = async (e) => {
    const r = e.target.closest("[data-river]");
    if (r) { const { openStrips } = await import("../strips.js"); const items = river; return openStrips({ id: "river", name: "New strips", count: items.length, get: async (i) => items[i], label: (i) => `${items[i].feed.name} · ${i + 1} of ${items.length}`, onView: (it) => { const f = river.find((x) => x.key === it.key)?.feed; if (f) import("../strips.js").then((S) => S.markSeen("feed:" + f.id, [it.key])); } }, Number(r.dataset.river)); }
    const c = e.target.closest("[data-feed]");
    if (c && !e.target.closest("a")) return openFeed(feeds.find((f) => f.id === c.dataset.feed), () => renderWebcomics(host));
  };
}
// comic cards open with Enter or Space too
document.addEventListener("keydown", (e) => { if ((e.key === "Enter" || e.key === " ") && e.target.matches?.(".cx-card")) { e.preventDefault(); e.target.click(); } });
const cardHtml = (f) => `<div class="cx-card" data-feed="${esc(f.id)}" role="button" tabindex="0" style="--h:${f.hue ?? 200}">
    <span class="cx-thumb" aria-hidden="true"></span>
    <span class="cx-cbody"><strong>${esc(f.name)}</strong><small>${esc(f.by || "")}</small><span class="cx-count">Loading…</span></span>
    <a class="cx-site" href="${esc(f.site || f.url)}" target="_blank" rel="noopener" aria-label="Visit ${esc(f.name)}" title="Visit the artist's site">${icon("link")}</a></div>`;

export async function openFeed(f, onClose) {
  if (!f) return;
  const S = await import("../strips.js");
  let items;
  try { items = await loadFeed(f); } catch (e) { return toast(e.message); }
  if (!items.length) return toast(`${f.name}'s feed has no strips right now.`);
  S.openStrips({ id: "feed:" + f.id, name: f.name, count: items.length, get: async (i) => items[i], credit: `By ${f.by || f.name}. Read more at ${new URL(f.site || f.url).hostname}`, onClose });
}

function chooseDialog(host) {
  prefs().then((p) => {
    const list = [...FEEDS, ...p.custom].filter((f) => !(f.mature && isKids()));
    const catOf = (f) => /webtoons\.com/i.test(f.url) ? "webtoon" : /tapas\.io/i.test(f.url) ? "tapas" : /peppercarrot\.com/i.test(f.url) ? "pepper" : "indie";
    const cats = [["all", `All (${list.length})`], ["webtoon", "WEBTOON"], ["tapas", "Tapas"], ["indie", "Indie"], ["pepper", "Pepper&Carrot"], ["selected", "Selected"]];
    if (!isKids()) cats.push(["mature", "18+"]);
    let activeCat = "all";
    const m = modal({ title: `Choose comics (${list.length} available)`, wide: true, body: `<p class="hint" style="margin-top:0">Kitsune reads each comic from the artist's own feed and links every strip back to them.${isKids() ? "" : " Comics marked 18+ have adult humour."}</p>
      <div class="toolbar" style="margin-bottom:8px;gap:6px;flex-wrap:wrap">${cats.map(([k, l]) => `<button class="chip" type="button" data-cx-cat="${k}" aria-pressed="${k === "all"}">${l}</button>`).join("")}</div>
      <div class="toolbar" style="margin-bottom:10px;gap:8px;flex-wrap:wrap">
        <div class="search" style="flex:1 1 220px">${icon("search")}<input class="field" id="cx-q" type="search" placeholder="Filter ${list.length} webcomics by name, creator, or genre…"></div>
        <button class="btn btn-sm" type="button" id="cx-sel-all">Select shown</button>
        <button class="btn btn-sm" type="button" id="cx-sel-none">Clear all</button>
        <span class="muted" id="cx-sel-n" style="font-size:12px"></span>
      </div>
      <div class="cx-choose">${list.map((f) => `<label class="cx-opt" data-cx-cat-item="${catOf(f)}" data-cx-mature="${f.mature ? "1" : "0"}" data-cx-text="${esc((f.name + " " + (f.by || "") + " " + (f.blurb || "")).toLowerCase())}" style="--h:${f.hue ?? 200}"><input type="checkbox" value="${esc(f.id)}" ${p.follow.includes(f.id) ? "checked" : ""}>
        <span><strong>${esc(f.name)}${f.mature ? ` <em class="cx-18">18+</em>` : ""}${f.custom ? ` <em class="cx-own">yours</em>` : ""}</strong><small>${esc(f.by || "")}${f.blurb ? ` · ${esc(f.blurb)}` : ""}</small></span></label>`).join("")}</div>`,
      actions: `<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-accent" type="button" id="cx-save">Save</button>` });
    const updateCount = () => { const n = $$(".cx-choose input:checked", m.root).length; $("#cx-sel-n", m.root).textContent = `${n} selected`; };
    const applyFilter = () => {
      const q = $("#cx-q", m.root).value.trim().toLowerCase();
      $$(".cx-opt", m.root).forEach((el) => {
        const checked = el.querySelector("input")?.checked;
        const catOk = activeCat === "all" || (activeCat === "selected" ? checked : activeCat === "mature" ? el.dataset.cxMature === "1" : el.dataset.cxCatItem === activeCat);
        el.hidden = !catOk || (!!q && !el.dataset.cxText.includes(q));
      });
    };
    updateCount();
    m.root.addEventListener("change", () => { updateCount(); if (activeCat === "selected") applyFilter(); });
    m.root.addEventListener("click", (e) => {
      const b = e.target.closest("[data-cx-cat]"); if (!b) return;
      activeCat = b.dataset.cxCat;
      $$("[data-cx-cat]", m.root).forEach((x) => x.setAttribute("aria-pressed", String(x === b)));
      applyFilter();
    });
    $("#cx-q", m.root).oninput = applyFilter;
    $("#cx-sel-all", m.root).onclick = () => { $$(".cx-opt:not([hidden]) input", m.root).forEach((i) => { i.checked = true; }); updateCount(); };
    $("#cx-sel-none", m.root).onclick = () => { $$(".cx-opt input", m.root).forEach((i) => { i.checked = false; }); updateCount(); if (activeCat === "selected") applyFilter(); };
    $("#cx-save", m.root).onclick = async () => { p.follow = $$(".cx-choose input:checked", m.root).map((i) => i.value); await savePrefs(p); m.close(); renderWebcomics(host); };
  });
}
function addFeedDialog(host) {
  const m = modal({ title: "Add a webcomic", body: `<form class="form" id="cx-f"><p class="hint" style="margin-top:0">Most webcomics have an RSS or Atom feed. Paste its link (often ending in /feed or /rss.xml). Kitsune checks it has pictures in it.</p>
      <input class="field" id="cx-u" type="url" required placeholder="https://example.com/feed" autofocus><input class="field" id="cx-n" placeholder="Name (optional)"><p class="status" id="cx-s"></p></form>`,
    actions: `<button class="btn" type="button" data-close>Cancel</button><button class="btn btn-accent" form="cx-f">Add</button>` });
  $("#cx-f", m.root).onsubmit = async (e) => {
    e.preventDefault();
    const s = $("#cx-s", m.root), url = $("#cx-u", m.root).value.trim();
    s.className = "status"; s.textContent = "Checking the feed…";
    try {
      const u = new URL(url), f = { id: "c-" + u.hostname.replace(/\W/g, "") + "-" + Math.random().toString(36).slice(2, 6), name: $("#cx-n", m.root).value.trim() || u.hostname.replace(/^www\./, ""), by: "", url, site: u.origin, custom: true, hue: Math.floor(Math.random() * 360) };
      const items = await loadFeed(f, { fresh: true });
      if (!items.length) throw new Error("That feed works, but Kitsune couldn't find comic pictures in it.");
      const p = await prefs(); p.custom.push(f); p.follow.push(f.id); await savePrefs(p);
      m.close(); toast(`Following ${f.name}: ${plural(items.length, "strip")} in its feed.`); renderWebcomics(host);
    } catch (err) { s.className = "status err"; s.textContent = err.message.startsWith("Invalid URL") ? "That isn't a full link." : err.message; }
  };
}

// ---------- xkcd ----------
let xk = null;
async function xkcdArchive() { if (!xk || Date.now() - xk.t > 30 * 60_000) xk = { t: Date.now(), ...(await api("comics/xkcd/archive")) }; return xk; }
function xkcdSource(latest) {
  const cache = new Map();
  return {
    id: "xkcd", name: "xkcd", count: latest, credit: "xkcd by Randall Munroe · CC BY-NC 2.5",
    label: (i) => `#${latest - i}`,
    random: () => Math.floor(Math.random() * latest),
    get: async (i) => {
      const n = latest - i;
      if (!cache.has(n)) cache.set(n, api(`comics/xkcd/${n}`).then((d) => ({ key: "xkcd:" + d.num, num: d.num, title: d.title, img: d.img, alt: d.alt, date: d.date, link: d.link, by: "Randall Munroe" })));
      return cache.get(n);
    },
  };
}
async function renderXkcd(host, start) {
  host.innerHTML = `<p class="status">Loading xkcd…</p>`;
  let latest, arch;
  try { [latest, arch] = await Promise.all([api("comics/xkcd/latest"), xkcdArchive()]); } catch (e) { host.innerHTML = `<p class="status err">${esc(e.message)}</p>`; return; }
  const open = async (num) => (await import("../strips.js")).openStrips(xkcdSource(latest.num), latest.num - num);
  host.innerHTML = `
    <section class="xk-hero">
      <div class="xk-img"><img src="${esc(latest.img)}" alt="${esc(latest.title)}. ${esc(latest.alt)}" referrerpolicy="no-referrer"></div>
      <div class="xk-txt"><p class="eyebrow">Latest · #${latest.num} · ${esc(new Date(latest.date).toLocaleDateString(undefined, { month: "long", day: "numeric", year: "numeric" }))}</p>
        <h2 class="h2">${esc(latest.title)}</h2><p class="xk-alt">${esc(latest.alt)}</p>
        <div class="hero-actions"><button class="btn btn-accent" type="button" data-xk="${latest.num}">${icon("book")}Read from here</button><button class="btn" type="button" id="xk-rand">${icon("compass")}Random</button><button class="btn" type="button" data-xk="1">${icon("back")}Start at #1</button></div>
        <p class="hint">xkcd by Randall Munroe, CC BY-NC 2.5. Tap a comic to see its hover text.</p></div>
    </section>
    <section class="section"><div class="section-head"><h2 class="h2">The archive</h2><span class="muted" style="font-size:13px">${arch.count.toLocaleString()} comics</span></div>
      <div class="toolbar"><div class="search" style="flex:1 1 260px;max-width:420px">${icon("search")}<input class="field" id="xk-q" type="search" placeholder="Search titles, or type a number" aria-label="Search xkcd"></div></div>
      <ol class="xk-list" id="xk-list"></ol><button class="btn" type="button" id="xk-more" hidden>Show more</button></section>`;
  let shown = 60, list = arch.comics;
  const draw = () => {
    $("#xk-list", host).innerHTML = list.slice(0, shown).map((c) => `<li><button type="button" data-xk="${c.num}"><span class="xk-n">#${c.num}</span><span class="xk-t">${esc(c.title)}</span><span class="xk-d">${esc(c.date.slice(0, 4))}</span></button></li>`).join("") || `<li class="muted">No titles match.</li>`;
    $("#xk-more", host).hidden = list.length <= shown;
  };
  draw();
  $("#xk-q", host).oninput = debounce((e) => {
    const q = e.target.value.trim().toLowerCase();
    list = !q ? arch.comics : /^#?\d+$/.test(q) ? arch.comics.filter((c) => String(c.num).startsWith(q.replace("#", ""))) : arch.comics.filter((c) => c.title.toLowerCase().includes(q));
    shown = 60; draw();
  }, 150);
  $("#xk-more", host).onclick = () => { shown += 120; draw(); };
  $("#xk-rand", host).onclick = () => open(1 + Math.floor(Math.random() * latest.num));
  host.onclick = (e) => { const b = e.target.closest("[data-xk]"); if (b) open(Number(b.dataset.xk)); };
  if (start && Number(start) > 0) open(Number(start));
}

// ---------- Pepper&Carrot ----------
async function renderPepper(host) {
  host.innerHTML = `<p class="status">Loading Pepper&amp;Carrot…</p>`;
  let d;
  try { d = await api("comics/peppercarrot"); } catch (e) { host.innerHTML = `<p class="status err">${esc(e.message)}</p>`; return; }
  const guess = (navigator.language || "en").slice(0, 2).toLowerCase();
  let lang = localStorage.getItem("kitsune.pcLang") || (d.langs.some((l) => l.code === guess) ? guess : "en");
  const draw = () => {
    host.innerHTML = `
      <section class="pc-hero"><div><p class="eyebrow">An open-source webcomic</p><h2 class="h2">Pepper&amp;Carrot</h2>
        <p class="lede">A young witch and her cat in the world of Hereva, by French artist David Revoy. Free for everyone under CC BY 4.0, funded by readers, and translated by volunteers into ${d.langs.length} languages.</p>
        <div class="toolbar" style="margin:14px 0 0"><label class="lbl" for="pc-lang" style="margin:0">Language</label><select class="field" id="pc-lang" style="width:auto">${d.langs.map((l) => `<option value="${esc(l.code)}" ${l.code === lang ? "selected" : ""}>${esc(l.local)}${l.local !== l.name ? ` (${esc(l.name)})` : ""}</option>`).join("")}</select>
          <button class="btn btn-accent" type="button" id="pc-all">${icon("plus")}Add all ${d.episodes.length} episodes to my library</button>
          <a class="btn" href="https://www.peppercarrot.com/en/support/index.html" target="_blank" rel="noopener">${icon("star")}Support David Revoy</a></div></div></section>
      <div class="pc-grid">${d.episodes.map((e) => { const has = e.langs.includes(lang); const it = getItem(`pc-${e.n}-${has ? lang : "en"}`); return `<button class="pc-ep" type="button" data-ep="${e.n}">
        <span class="pc-cover"><img src="${esc(e.cover)}" alt="" loading="lazy" referrerpolicy="no-referrer"><b>${e.n}</b>${it ? `<i class="pc-in">In library</i>` : ""}</span>
        <span class="pc-t"><strong>${esc(e.title)}</strong><small>${plural(e.pages, "page")}${has ? "" : " · in English"}</small></span></button>`; }).join("")}</div>`;
    $("#pc-lang", host).onchange = (e) => { lang = e.target.value; localStorage.setItem("kitsune.pcLang", lang); draw(); };
    $("#pc-all", host).onclick = async (e) => {
      const b = e.currentTarget; b.disabled = true;
      let n = 0;
      for (const ep of d.episodes) { b.textContent = `Adding ${ep.n} of ${d.episodes.length}…`; try { await addEpisode(ep, lang); n++; } catch {} }
      toast(`Added ${n} episodes of Pepper&Carrot. Find them under Series in your library.`); draw();
    };
  };
  draw();
  host.onclick = async (e) => {
    const b = e.target.closest("[data-ep]"); if (!b) return;
    const ep = d.episodes.find((x) => x.n === Number(b.dataset.ep));
    b.classList.add("busy");
    try { openItem(await addEpisode(ep, lang)); } catch (err) { toast(err.message); }
    b.classList.remove("busy");
  };
}
async function addEpisode(ep, lang) {
  const lg = ep.langs.includes(lang) ? lang : "en", id = `pc-${ep.n}-${lg}`;
  const have = getItem(id); if (have) return have;
  const d = await api(`comics/peppercarrot/${ep.n}?lang=${encodeURIComponent(lg)}`);
  return saveItem({
    id, type: "manga", title: `Episode ${ep.n}: ${d.title}`, series: lg === "en" ? "Pepper&Carrot" : `Pepper&Carrot (${lg})`, volume: ep.n, author: "David Revoy",
    source: { kind: "urls", urls: d.pages }, pages: d.pages.length, dir: "ltr", lang: lg, cover: ep.cover,
    credit: { creator: "David Revoy", license: "Creative Commons Attribution 4.0 (CC BY 4.0)", url: d.link }, origin: "Pepper&Carrot",
    tags: ["webcomics"], status: "unread", rating: 0, link: null, added: Math.floor(Date.now() / 1000),
  });
}

// ---------- favourites ----------
async function renderFavs(host) {
  const S = await import("../strips.js"), favs = await S.getFavs();
  host.innerHTML = favs.length ? `<div class="cx-river cx-favs">${favs.map((f, i) => `<button class="cx-strip" type="button" data-fav="${i}"><span class="cx-simg"><img src="${esc(f.img)}" alt="" loading="lazy" referrerpolicy="no-referrer" onerror="this.parentElement.classList.add('broken')"></span>
      <span class="cx-sbody"><small>${esc(f.source || "")}</small><strong>${esc(f.title)}</strong><em>Saved ${esc(new Date(f.saved).toLocaleDateString(undefined, { month: "short", day: "numeric" }))}</em></span></button>`).join("")}</div>`
    : `<div class="empty"><h3>No favourites yet.</h3><p>Tap the star while reading a strip to keep it here.</p><a class="btn btn-accent" href="#comics">Read some webcomics</a></div>`;
  host.onclick = (e) => {
    const b = e.target.closest("[data-fav]"); if (!b) return;
    S.openStrips({ id: "", name: "Favourites", count: favs.length, get: async (i) => favs[i], onClose: () => renderFavs(host) }, Number(b.dataset.fav));
  };
}
