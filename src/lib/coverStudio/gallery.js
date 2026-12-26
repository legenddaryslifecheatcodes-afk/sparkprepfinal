import { panelsOf, spotRect, spineSize, spineWords } from "./specs";

// The Cover Studio's template gallery. Every design is a real picture (museum art, free-to-use photos, or art
// drawn for SparkPrep; sources and licences in scripts/cover-art/sources.json) with its own lettering, laid out
// in inches on the book's real panels. `tier` "free" is for everybody, "member" is for members.
//
// Everything here carries an `at` (which part of the cover it belongs to), so a new trim size or page count lays
// the whole design out again instead of stretching it.

export const GALLERY_GENRES = [
  ["all", "All"], ["thriller", "Thriller"], ["romance", "Romance"], ["fantasy", "Fantasy"], ["scifi", "Sci-Fi"],
  ["horror", "Horror"], ["literary", "Literary"], ["historical", "Historical"], ["urban", "Urban"], ["memoir", "Memoir"],
  ["business", "Business"], ["nonfiction", "Nonfiction"], ["selfhelp", "Self-Help"], ["faith", "Faith"],
  ["children", "Children's"], ["poetry", "Poetry"], ["western", "Western"],
];

const foil = (a, b, c, d) => ({ stops: [[0, a], [0.42, b], [0.56, c], [1, d]] });
const GOLD = foil("#FCEBB6", "#D9AC50", "#F8E2A0", "#B98832");
const SILVER = foil("#FFFFFF", "#B9BEC6", "#F1F3F6", "#8E949E");
const ROSE = foil("#FBE0D3", "#D99A82", "#F7D3C2", "#B87460");
const COPPER = foil("#FBD9B0", "#D07F42", "#F4BE85", "#A95A26");
const ICE = foil("#FFFFFF", "#9CC9E6", "#E4F4FD", "#6FA3C8");

const hex = (h) => [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16));
const rgba = (h, a) => `rgba(${hex(h).join(",")},${a})`;
const isDark = (h) => { const [r, g, b] = hex(h); return r * 0.3 + g * 0.59 + b * 0.11 < 128; };
const flat = (ink) => (typeof ink === "string" ? ink : ink.stops[2][1]);
const SCRIPT = new Set(["Great Vibes", "Parisienne", "Allura", "Pinyon Script", "Dancing Script", "Sacramento", "Alex Brush", "Caveat"]);

// key | name | tier | genres | layout | look | sample title, subtitle
// Look: a = picture, m = "wrap" (round the whole book) or "front", fx/fy = the part of the picture that matters,
// bg = base colour, ink = lettering, f = [title font, second font], up = capitals, sp = letter spacing,
// k = biggest title size, vt / vb / va = shading at the top / bottom / all over.
const L = [];
const D = (key, name, tier, genres, lay, look, sample) => L.push({ key: `g-${key}`, name, tier, genres: genres.split(" "), lay, look, sample });

// ---------------------------------------------------------------- free: anybody can use these
D("first-light", "First Light", "free", "selfhelp memoir business", "crown", { a: "peaks-dawn", bg: "#171C3B", ink: "#FFF4DF", ac: "#FFD49A", sub: "#FFF1DC", f: ["DM Serif Display", "Montserrat"], vt: 0.35, vb: 0.5 }, ["The Climb Back", "How to rise after everything falls"]);
D("after-hours", "After Hours", "free", "thriller business urban horror", "bestseller", { a: "windows-night", bg: "#0A0D16", ink: "#FFC65E", au: "#FFFFFF", f: ["League Gothic", "Barlow Condensed"], up: 1, k: 0.62, vt: 0.7, vb: 0.92 }, ["The Ninth Floor", "Someone stayed late"]);
D("totality", "Totality", "free", "scifi thriller fantasy horror", "base", { a: "eclipse", bg: "#04060C", ink: "#FFF3DC", ac: "#E8C78A", f: ["Jost", "Jost"], up: 1, sp: 220, k: 0.17, vt: 0, vb: 0.7 }, ["The Long Dark", "A novel"]);
D("clearing", "The Clearing", "free", "literary faith memoir fantasy", "base", { a: "forest-stream", m: "front", bg: "#141C0E", ink: "#FBF3DC", ac: "#DCCB95", f: ["Cormorant Garamond", "Cormorant Garamond"], k: 0.27, vt: 0, vb: 0.93 }, ["Still Water", "A novel"]);
D("orchard", "Orchard", "free", "romance poetry memoir", "crown", { sub: "#FFE9E4", a: "apple-blossom", m: "front", bg: "#3A3B2C", ink: "#FBEFE6", ac: "#F0B9B4", f: ["Cormorant Garamond", "Montserrat"], it: 1, k: 0.26, fy: 0.75, vt: 0.7, vb: 0.6, h: 0.27 }, ["The Apple Year", "A novel"]);
D("high-country", "High Country", "free", "western literary memoir historical", "crown", { sub: "#FFF3DC", a: "storm-firs", bg: "#141B26", ink: "#F7F0DF", ac: "#D9C08C", f: ["Marcellus", "Marcellus"], up: 1, sp: 60, fx: 0.25, vt: 0.3, vb: 0.85 }, ["Weather Coming", "A novel of the high country"]);
D("harvest-road", "Harvest Road", "free", "memoir literary faith", "plate", { low: 1, a: "autumn-day", bg: "#22301F", plate: "#F7EFDC", ink: "#3A2417", ac: "#B4502B", f: ["Playfair Display", "Montserrat"], fx: 0.9 }, ["What the Field Remembers", "A memoir"]);
D("old-roses", "Old Roses", "free", "romance historical", "split", { a: "roses", m: "front", fx: 0.5, bg: "#2A130F", ink: "#FFEDE0", ac: "#F0A58F", f: ["Great Vibes", "Cormorant Garamond"], k: 0.3, vt: 0, vb: 0.95 }, ["Always, Rosalie", "A love story"]);
D("garden-table", "Garden Table", "free", "romance poetry", "plate", { a: "spring-flowers", m: "front", bg: "#1D1512", plate: "#1D1512", ink: "#FBE9E4", ac: "#E7A9B0", f: ["Bodoni Moda", "Montserrat"], it: 1 }, ["Peonies in Winter", "Poems"]);
D("clay-vase", "Clay Vase", "free", "poetry memoir selfhelp", "crown", { a: "redon", m: "front", bg: "#7A3A20", ink: "#FFF6E4", ac: "#FFE0A3", f: ["Young Serif", "Jost"], fy: 0.7, vt: 0.5, vb: 0.55, h: 0.3 }, ["Small Bright Things", "Essays"]);
D("calm-water", "Calm Water", "free", "selfhelp memoir poetry", "crown", { a: "calm-sea", bg: "#1D5C85", ink: "#FFFFFF", ac: "#FFE2B8", f: ["Italiana", "Montserrat"], k: 0.3, fx: 0.95, vt: 0.3, vb: 0.6 }, ["Slow Tide", "Finding quiet in a loud life"]);
D("sleepy-moon", "Sleepy Moon", "free", "children", "crown", { low: 1, a: "kid-moon", bg: "#231C5E", ink: "#FFE27A", au: "#FFFFFF", f: ["Baloo 2", "Baloo 2"], k: 0.27, lh: 0.86, vt: 0, vb: 0.92, out: "#231C5E", h: 0.29 }, ["Goodnight, Little Town", "A bedtime story"]);
D("up-and-away", "Up and Away", "free", "children", "crown", { low: 1, a: "kid-balloon", bg: "#1F7F55", ink: "#FFFFFF", bk: "#1B6B47", f: ["Chewy", "Baloo 2"], k: 0.27, lh: 0.95, vt: 0, vb: 0.7, va: 0, out: "#1B4F8A", h: 0.28, back: "clear" }, ["Up, Up and Over", "Oliver's big balloon day"]);
D("paper-hills", "Paper Hills", "free", "selfhelp nonfiction business", "crown", { a: "paper-sunset", bg: "#331A4B", ink: "#4A1F55", au: "#FFF1DC", ac: "#EE6A5B", f: ["League Spartan", "Jost"], wt: 1, k: 0.24, lh: 0.9, vt: 0, vb: 0, h: 0.27 }, ["Better Every Morning", "Small habits, big life"]);
D("paper-sea", "Paper Sea", "free", "poetry selfhelp memoir", "crown", { sub: "#12405C", a: "paper-sea", bg: "#0A3350", ink: "#0F4460", au: "#EAF6F4", ac: "#247C90", f: ["Fraunces", "Jost"], k: 0.24, vt: 0, vb: 0, h: 0.27 }, ["Learning to Float", "Notes on letting go"]);
D("red-mesa", "Red Mesa", "free", "western historical", "crown", { a: "mesa", bg: "#1D0B1A", ink: "#FFE6BE", ac: "#FBB25A", f: ["Rye", "Oswald"], k: 0.24, vt: 0.25, vb: 0.3, h: 0.27}, ["Dead Man's Mesa", "A western"]);
D("caravan", "Caravan", "free", "historical memoir fantasy", "crown", { sub: "#4A2A14", a: "caravan", m: "front", fx: 0.42, bg: "#4B321D", ink: "#4A2A14", au: "#FBEFD8", ac: "#A8552A", f: ["Forum", "Forum"], up: 1, sp: 40, vt: 0, vb: 0.75, h: 0.3 }, ["The Salt Road", "A novel of the desert"]);
D("snow-valley", "Snow Valley", "free", "literary poetry historical", "poster", { a: "kiso-snow", m: "front", bg: "#F1E9D6", ink: "#1E3247", au: "#1E3247", ac: "#C24B32", f: ["Cormorant Garamond", "Jost"], k: 0.25 }, ["Where the River Sleeps", "Stories"]);
D("scholar", "The Scholar", "free", "faith historical literary", "crown", { a: "jerome", m: "front", bg: "#1A110A", ink: GOLD, au: "#F2E3C4", f: ["Cinzel", "Cormorant Garamond"], up: 1, k: 0.2, vt: 0.55, vb: 0.85, h: 0.26 }, ["Letters from the Desert", "Wisdom for a weary soul"]);
D("broken-sky", "Broken Sky", "free", "fantasy thriller", "base", { a: "clove", m: "front", bg: "#140B0C", ink: "#FFEBD8", ac: "#E2A08A", f: ["Cinzel", "Cormorant Garamond"], up: 1, k: 0.22, vt: 0.15, vb: 0.95 }, ["The Hollow Falls", "The Wildwood Trilogy, Book One"]);
D("informant", "The Informant", "free", "thriller urban", "bestseller", { a: "blinds", m: "front", fx: 0.6, bg: "#07080A", ink: "#FFC76B", au: "#FFFFFF", f: ["Anton", "Barlow Condensed"], up: 1, k: 0.4, vt: 0.55, vb: 0.95 }, ["Nobody's Witness", "He saw everything. He said nothing."]);
D("blood-moon", "Blood Moon", "free", "horror thriller fantasy", "crown", { sub: "#FFE8DC", a: "blood-pines", bg: "#0A0204", ink: "#FFE8DC", ac: "#FF6A4D", f: ["Special Elite", "Special Elite"], up: 1, k: 0.24, vt: 0.5, vb: 0.5, h: 0.28 }, ["They Came at Dusk", "A novel"]);
D("three-crosses", "Sunrise Hill", "free", "faith selfhelp", "crown", { a: "hill-crosses", bg: "#16162E", ink: "#FFF7E4", ac: "#FFD08A", f: ["Cinzel", "Montserrat"], up: 1, k: 0.21, vt: 0.35, vb: 0.3, h: 0.3 }, ["Grace on the Hill", "Forty days of hope"]);
D("clean-desk", "Clean Desk", "free", "business nonfiction selfhelp", "poster", { a: "office-clean", m: "front", fx: 0.75, bg: "#EEF1F1", ink: "#15181C", ac: "#D8412F", f: ["League Spartan", "Jost"], wt: 1, k: 0.23, lh: 0.9, left: 1 }, ["Work Less, Earn More", "The one-desk business"]);
D("coffee-first", "Coffee First", "free", "business nonfiction selfhelp", "poster", { a: "coffee-desk", m: "front", fx: 0.5, fy: 0.5, bg: "#F6C445", ink: "#1D2B4F", ac: "#1D2B4F", au: "#1D2B4F", bk: "#1D2B4F", f: ["Archivo Black", "Jost"], k: 0.2, lh: 0.95, left: 1 }, ["The Side Hustle Playbook", "Start tonight. Quit by summer."]);
D("hilltop", "Hilltop at Dawn", "free", "selfhelp faith memoir", "crown", { a: "hilltop-dawn", m: "front", fx: 0.45, bg: "#0A0D14", ink: "#FFFFFF", ac: "#F2C879", f: ["Montserrat", "Montserrat"], up: 1, wt: 1, k: 0.2, lh: 0.95, vt: 0.3, vb: 0.4, h: 0.3 }, ["Stand Up Again", "When life knocks you flat"]);
D("map-lines", "Map Lines", "free", "nonfiction memoir business", "plate", { a: "contour", bg: "#12332B", plate: "#F3EBD6", ink: "#12332B", ac: "#B98832", f: ["Gloock", "Jost"] }, ["The Long Way Home", "Six states on foot"]);
D("neon-exit", "Neon Exit", "free", "scifi urban", "crown", { sub: "#2B0B45", a: "synth", bg: "#0B0626", ink: "#FFFFFF", ac: "#25E6F5", f: ["Righteous", "Jost"], up: 1, k: 0.27, vt: 0.3, vb: 0.35, h: 0.3, glow: "#FF2E88" }, ["Midnight Arcade", "A novel"]);
D("hazy-peak", "Hazy Peak", "free", "poetry selfhelp memoir", "crown", { a: "hazy-peak", m: "front", fx: 0.6, bg: "#CBD9DB", ink: "#1F3A42", ac: "#1F3A42", f: ["Cormorant Garamond", "Jost"], k: 0.24, vt: 0.2, vb: 0.75}, ["Above the Noise", "Poems"]);
D("in-the-mist", "In the Mist", "free", "business nonfiction", "crown", { a: "tower-mist", m: "front", bg: "#F6F7F8", ink: "#101418", ac: "#1C6DD0", f: ["Bebas Neue", "Jost"], k: 0.42, lh: 0.88, fy: 0.9, vt: 0.3, vb: 0.5, left: 1, h: 0.4 }, ["Built From Nothing", "How small companies become giants"]);

// ---------------------------------------------------------------- members
D("crimson-sky", "Crimson Sky", "member", "fantasy western historical", "crown", { a: "crimson-sky", fx: 0.85, bg: "#10060A", ink: GOLD, au: "#FBE6C4", f: ["Cinzel", "Cormorant Garamond"], up: 1, k: 0.22, vt: 0.45, vb: 0.75 }, ["Crown of Embers", "Book One of the Ash Kings"]);
D("memento", "Memento", "member", "horror thriller historical", "crown", { m: "front", a: "memento", bg: "#0E0B08", ink: "#F2E6CC", ac: "#C9A25C", f: ["IM Fell English", "IM Fell English"], k: 0.24, vt: 0.7, vb: 0.8, h: 0.29 }, ["The Bone Library", "A gothic mystery"]);
D("the-lion", "The Lion", "member", "faith selfhelp business memoir", "base", { a: "lion", m: "front", fy: 0.3, bg: "#191309", ink: GOLD, au: "#FFFFFF", f: ["Cinzel", "Montserrat"], up: 1, k: 0.22, vt: 0, vb: 0.97 }, ["Born to Lead", "Courage for ordinary people"]);
D("lions-watch", "Lion on the Mountain", "member", "business selfhelp faith", "crown", { low: 1, a: "lion-watch", m: "front", fx: 0.6, bg: "#23303A", ink: "#1B2B3A", au: "#FFFFFF", ac: "#B98832", f: ["Bebas Neue", "Montserrat"], k: 0.3, lh: 0.88, vt: 0, vb: 0.8, h: 0.2}, ["Own the High Ground", "Leadership when it counts"]);
D("dark-bloom", "Dark Bloom", "member", "romance literary poetry", "tower", { a: "dark-bloom", m: "front", bg: "#0C0D0F", ink: ROSE, au: "#FBE6E0", f: ["Bodoni Moda", "Montserrat"], it: 1, k: 0.24, va: 0.12, vt: 0.25, vb: 0.7, left: 0, y: 0.34, h: 0.36 }, ["The Secret Garden Club", "A novel"]);
D("ruin", "Ruin by the Sea", "member", "horror fantasy historical", "base", { a: "ruin", m: "front", bg: "#120B06", ink: "#F7E4C2", ac: "#D98E4A", f: ["IM Fell English SC", "IM Fell English"], k: 0.23, vt: 0, vb: 0.95 }, ["The House at Raven Point", "A novel"]);
D("moonlit-shore", "Moonlit Shore", "member", "thriller literary horror", "base", { a: "moonlit-shore", m: "front", fx: 0.58, bg: "#07090B", ink: SILVER, au: "#FFFFFF", f: ["Cormorant Garamond", "Montserrat"], up: 1, sp: 60, k: 0.21, vt: 0.1, vb: 0.75 }, ["The Drowned Hour", "A thriller"]);
D("firelight", "Firelight", "member", "historical literary romance", "crown", { a: "firelight", bg: "#1D1710", ink: "#FFF8E8", ac: "#FFC96F", f: ["Libre Caslon Display", "Montserrat"], k: 0.27, vt: 0.45, vb: 0.75 }, ["The Night London Burned", "A novel"]);
D("autumn-path", "Autumn Path", "member", "literary thriller fantasy", "center", { a: "autumn-path", m: "front", bg: "#1F0B06", ink: "#FFEFD8", ac: "#F2A765", f: ["Playfair Display", "Montserrat"], k: 0.22, va: 0.25, vt: 0.25, vb: 0.7, y: 0.26, h: 0.34 }, ["The Path She Took", "A mystery"]);
D("jungle", "Jungle", "member", "literary children historical", "plate", { a: "jungle", m: "front", fx: 0.35, bg: "#12281B", plate: "#F4C63D", ink: "#12281B", ac: "#C8432B", f: ["Abril Fatface", "Jost"], k: 0.2 }, ["The Tiger Upstairs", "A novel"]);
D("red-mountain", "Red Mountain", "member", "business selfhelp literary", "base", { a: "red-fuji", m: "front", fx: 0.63, bg: "#1B1512", ink: "#FFF0D8", au: "#FBE8CF", ac: "#F2A27F", f: ["Bebas Neue", "Jost"], k: 0.36, lh: 0.9, vt: 0, vb: 0.4, h: 0.2 }, ["One Step Higher", "The quiet art of not quitting"]);
D("rain-bridge", "Rain on the Bridge", "member", "literary historical thriller", "crown", { a: "rain-bridge", m: "front", bg: "#15293A", ink: "#FFFFFF", ac: "#E9B25C", f: ["Gloock", "Jost"], k: 0.23, vt: 0.88, vb: 0.65, fy: 0.7 }, ["Before the Rain Ends", "A novel"]);
D("snow-bridge", "Snow Bridge", "member", "romance literary poetry", "plate", { a: "snow-bridge", m: "front", bg: "#24425A", plate: "#24425A", ink: "#FFF9EC", ac: "#E3A08B", f: ["Cormorant Garamond", "Jost"], it: 1 }, ["A Letter in December", "A love story"]);
D("moon-bay", "Moon Bay", "member", "poetry literary romance", "center", { a: "moon-bay", m: "front", bg: "#12374A", ink: "#17333F", au: "#F8ECD2", ac: "#17333F", f: ["Cormorant Garamond", "Jost"], k: 0.2, vt: 0, vb: 0.6, va: 0, y: 0.155, h: 0.15 }, ["Tidewater", "Poems"]);
D("pillars", "Pillars", "member", "scifi fantasy", "crown", { a: "pillars", m: "front", fx: 0.46, bg: "#04070F", ink: "#FFFFFF", ac: "#8CC7E8", f: ["Michroma", "Jost"], up: 1, k: 0.15, lh: 1.05, va: 0.12, vt: 0.7, vb: 0.8, h: 0.27 }, ["The Star Nursery", "A novel"]);
D("orbit", "Low Orbit", "member", "scifi thriller", "crown", { a: "orbit", fy: 0.7, bg: "#0A0611", ink: "#FFFFFF", ac: "#FFB07A", f: ["Syncopate", "Jost"], up: 1, k: 0.16, lh: 1.02, vt: 0.35, vb: 0.5 }, ["Last Light Over Earth", "A novel"]);
D("galaxy", "Galaxy", "member", "scifi nonfiction faith", "center", { a: "galaxy", m: "front", fx: 0.5, bg: "#030407", ink: "#FFFFFF", ac: "#BFD6FF", f: ["Jost", "Jost"], up: 1, sp: 260, k: 0.16, va: 0, vt: 0, vb: 0.5, y: 0.02, h: 0.26, v: "top" }, ["Infinite Quiet", "Our place among the stars"]);
D("nebula", "Nebula", "member", "scifi fantasy horror", "giant", { sub: "#FFFFFF", a: "nebula", m: "front", bg: "#04110D", ink: "#F3FFF4", ac: "#FF7A7A", f: ["Big Shoulders Display", "Jost"], up: 1, wt: 1, k: 0.5, lh: 0.86, va: 0.18, vt: 0.2, vb: 0.7 }, ["Red Giant Rising", "The Outer Worlds, Book One"]);
D("aurora", "Aurora", "member", "fantasy scifi poetry", "crown", { a: "aurora", m: "front", fx: 0.62, bg: "#0B0711", ink: ICE, au: "#FFFFFF", f: ["Cinzel Decorative", "Cormorant Garamond"], k: 0.2, vt: 0.6, vb: 0.6 }, ["Northern Queen", "The Winter Throne, Book Two"]);
D("warship", "Warship", "member", "historical thriller", "crown", { low: 1, a: "warship", fx: 0.95, bg: "#16211F", ink: "#FBF0D6", au: "#F7ECD2", ac: "#9A3B24", f: ["Playfair Display", "Cormorant Garamond"], up: 1, k: 0.21, vt: 0.55, vb: 0.8, h: 0.26 }, ["The King's Broadside", "A novel of the sea"]);
D("moon-ship", "Night Voyage", "member", "historical fantasy thriller", "crown", { sub: "#FFF3DC", a: "moon-ship", m: "front", bg: "#07101F", ink: GOLD, au: "#F1E7CF", f: ["Cinzel Decorative", "Cormorant Garamond"], k: 0.2, vt: 0.7, vb: 0.85, h: 0.25 }, ["The Captain's Ghost", "A tale of the open sea"]);
D("pale-horse", "Pale Horse", "member", "western horror", "crown", { sub: "#FFF0CF", a: "pale-horse", m: "front", fx: 0.45, bg: "#100F06", ink: "#F0E6BE", ac: "#B9A25A", f: ["Smokum", "Special Elite"], k: 0.34, vt: 0.55, vb: 0.85, h: 0.32 }, ["Ride Before Morning", "A western"]);
D("sphinx", "Sphinx", "member", "historical nonfiction", "crown", { a: "sphinx", m: "front", fx: 0.68, bg: "#2A1712", ink: "#4A2016", au: "#FFEFD6", ac: "#4A2016", f: ["Forum", "Forum"], up: 1, sp: 50, k: 0.24, vt: 0, vb: 0.85, h: 0.27 }, ["Secrets of the Sand", "Egypt's lost queens"]);
D("castle", "Castle", "member", "fantasy historical romance", "base", { a: "castle", m: "front", bg: "#141026", ink: GOLD, au: "#F4E7D2", f: ["Almendra", "Cormorant Garamond"], k: 0.25, vt: 0.2, vb: 0.95 }, ["The Glass Kingdom", "A fairy tale retold"]);
D("crow", "Crow", "member", "horror poetry thriller", "base", { sub: "#FFD9C2", a: "crow", m: "front", bg: "#17100E", ink: "#F6E4D3", ac: "#D4694A", f: ["Special Elite", "Special Elite"], k: 0.22, vt: 0, vb: 0.95 }, ["What the Crow Saw", "Dark tales"]);
D("the-eye", "The Eye", "member", "horror thriller scifi", "base", { a: "eye", m: "front", bg: "#B3151B", ink: "#FFFFFF", au: "#FFFFFF", ac: "#FFFFFF", f: ["Anton", "Barlow Condensed"], up: 1, k: 0.3, lh: 0.95, vt: 0, vb: 0, tint: "#C4161C", bk: "#B3151B" }, ["Don't Look Up", "A psychological thriller"]);
D("dark-rose", "Dark Rose", "member", "romance", "base", { a: "rose-dark", m: "front", fy: 0.1, bg: "#F3ECE7", ink: "#6B1230", ac: "#6B1230", f: ["Pinyon Script", "Cormorant Garamond"], k: 0.34, vt: 0, vb: 0.97 }, ["Velvet and Thorn", "A romance"]);
D("tea-rose", "Tea Rose", "member", "romance memoir poetry", "framed", { a: "rose-pink", m: "front", bg: "#F6E9D3", ink: "#7A2F3B", ac: "#7A2F3B", f: ["Playfair Display", "Montserrat"], it: 1, k: 0.19, va: 0.6, vt: 0, vb: 0 }, ["The Rose Keeper's Daughter", "A novel"]);
D("butterfly", "Butterfly", "member", "memoir selfhelp poetry", "poster", { a: "butterfly-green", m: "front", fx: 0.52, bg: "#F4F0E5", ink: "#1E4A3A", ac: "#1E4A3A", f: ["Gilda Display", "Jost"], k: 0.23 }, ["Becoming", "A memoir of starting over"]);
D("ember-wing", "Ember Wing", "member", "poetry children memoir", "base", { a: "butterfly-red", m: "front", fy: 0.1, bg: "#F1E9D7", ink: "#A43A1E", ac: "#2F6B4F", f: ["Fraunces", "Jost"], k: 0.2, vt: 0, vb: 0.97 }, ["The Summer of Wings", "A novel"]);
D("rose-wreath", "Rose Wreath", "member", "romance poetry faith", "inner", { vb: 0.85, a: "wreath", m: "front", bg: "#F6F1E4", ink: "#5B1A2B", ac: "#5B1A2B", f: ["Cormorant Garamond", "Cormorant Garamond"], k: 0.17}, ["Ever After", "A novel"]);
D("pink-cloud", "Pink Cloud", "member", "poetry romance literary selfhelp", "plate", { a: "pink-cloud", m: "front", fx: 0.42, bg: "#2C2A6B", plate: "#FFF7F0", ink: "#3B2A78", ac: "#E7698A", f: ["Yeseva One", "Jost"], low: 1 }, ["A Sky for Two", "A novel"]);
D("birch-wood", "Birch Wood", "member", "literary poetry memoir", "framed", { a: "birches", m: "front", bg: "#2F4A38", ink: "#FFFDF2", ac: "#FFFDF2", f: ["Cormorant Garamond", "Montserrat"], k: 0.23, va: 0.42, vt: 0.1, vb: 0.2 }, ["The Quiet Wood", "A novel"]);
D("storm-sea", "Storm at Sea", "member", "thriller literary historical", "split", { a: "storm-sea", m: "front", fx: 0.5, bg: "#10151B", ink: "#FFFFFF", ac: "#7FA8C4", f: ["League Gothic", "Barlow Condensed"], up: 1, k: 0.5, lh: 0.92 }, ["Break Water", "A thriller"]);
D("sails", "Sails", "member", "memoir literary historical", "split", { a: "sails", m: "front", fx: 0.18, bg: "#F1ECE0", ink: "#143C44", ac: "#2E7C7B", f: ["DM Serif Display", "Jost"], k: 0.23 }, ["Leaving Harbor", "A memoir"]);
D("winter-sky", "Winter Sky", "member", "literary thriller faith", "center", { a: "winter-sky", m: "front", fx: 0.5, bg: "#140C10", ink: "#FFF3DD", ac: "#FFC27D", f: ["Marcellus", "Marcellus"], up: 1, sp: 50, k: 0.19, va: 0.1, vt: 0.3, vb: 0.7, y: 0.55, h: 0.26 }, ["The Last Cold Day", "A novel"]);
D("far-mountain", "Far Mountain", "member", "memoir western faith", "crown", { sub: "#FFE9CF", a: "schroon", fx: 0.35, bg: "#160C08", ink: "#FFF1DE", ac: "#F0A46A", f: ["Abril Fatface", "Montserrat"], k: 0.24, vt: 0.5, vb: 0.75 }, ["Over the Far Mountain", "A family story"]);
D("golden-hour", "Golden Hour", "member", "faith memoir poetry", "crown", { sub: "#FFF3DC", a: "golden-hour", m: "front", fx: 0.52, bg: "#2A1712", ink: "#FFF7E1", ac: "#FFCE7A", f: ["Cormorant Garamond", "Montserrat"], it: 1, k: 0.26, vt: 0.55, vb: 0.75 }, ["Evening Prayer", "Words for the end of the day"]);
D("dreamer", "The Dreamer", "member", "fantasy poetry literary", "crown", { a: "contemplator", m: "front", fx: 0.3, bg: "#1C1508", ink: GOLD, au: "#F3E4BC", f: ["Italiana", "Cormorant Garamond"], k: 0.27, vt: 0.6, vb: 0.8 }, ["Daughter of the Moon", "A novel"]);
D("lost-city", "Lost City", "member", "historical fantasy nonfiction", "crown", { sub: "#FFF3DC", a: "old-city", m: "front", fx: 0.28, bg: "#0F0F12", ink: "#FFF4DD", ac: "#D9AC50", f: ["Cinzel", "Cormorant Garamond"], up: 1, k: 0.22, vt: 0.6, vb: 0.75 }, ["The Fall of Athens", "A novel"]);
D("lake-home", "Lake Home", "member", "western memoir literary", "poster", { a: "wilderness-home", m: "front", fx: 0.5, bg: "#F6DDB8", ink: "#6B2410", au: "#FFEFD6", ac: "#B5471F", f: ["Abril Fatface", "Montserrat"], k: 0.23, bk: "#6B2410", bi: "#FFEFD6" }, ["Smoke on the Lake", "A novel"]);
D("tulip-night", "Tulip Night", "member", "romance historical literary", "plate", { a: "bouquet", m: "front", bg: "#0C0B0D", plate: "#0C0B0D", ink: GOLD, au: "#F6E8D0", f: ["Libre Caslon Display", "Montserrat"], low: 1 }, ["The Tulip Thief", "A novel of old Holland"]);
D("shoreline", "Shoreline", "member", "memoir literary selfhelp", "corner", { a: "coast", m: "front", fx: 0.55, bg: "#0E1E1E", ink: "#FFFFFF", ac: "#D8E7D0", f: ["Instrument Serif", "Jost"], k: 0.24, vt: 0.1, vb: 0.8 }, ["Where the Road Meets Water", "A memoir"]);
D("faerie-cave", "Faerie Cave", "member", "fantasy romance", "crown", { sub: "#FFF3DC", a: "mab", m: "front", fx: 0.42, bg: "#1E120C", ink: "#FFF7DC", ac: "#F4C76B", f: ["Cinzel Decorative", "Cormorant Garamond"], k: 0.19, vt: 0.55, vb: 0.8 }, ["The Ember Court", "A fae romance"]);
D("harbor-moon", "Harbor Moon", "member", "historical literary thriller", "tower", { a: "harbor-moon", m: "front", bg: "#152A33", ink: "#FBF1DA", ac: "#E08F5E", f: ["Gloock", "Jost"], k: 0.23, vt: 0.75, vb: 0.7, h: 0.36 }, ["The Boatman's Debt", "A novel"]);
D("night-road", "Night Road", "member", "historical literary children", "poster", { a: "night-road", m: "front", fx: 0.62, bg: "#0E2A47", ink: "#FFF3DA", ac: "#F0A66B", f: ["DM Serif Display", "Jost"], k: 0.23 }, ["Lanterns on the Road", "A novel"]);
D("black-river", "Black River", "member", "thriller horror historical", "crown", { a: "medway", m: "front", fx: 0.4, bg: "#120A04", ink: GOLD, au: "#F9E2C0", f: ["Playfair Display", "Montserrat"], up: 1, k: 0.22, vt: 0.6, vb: 0.8 }, ["The River Keeps Its Dead", "A detective novel"]);
D("still-harbor", "Still Harbor", "member", "thriller literary", "corner", { a: "dieppe", m: "front", fx: 0.52, bg: "#0E191C", ink: "#E8F3F1", ac: "#8FB8B6", f: ["Bodoni Moda", "Montserrat"], k: 0.24, vt: 0.2, vb: 0.8 }, ["No Ships Tonight", "A novel"]);
D("white-tree", "White Tree", "member", "literary western historical", "crown", { a: "dead-tree", m: "front", fx: 0.5, bg: "#15191A", ink: "#FFFFFF", ac: "#DCE4E6", f: ["Libre Baskerville", "Montserrat"], k: 0.2, vt: 0.5, vb: 0.8 }, ["Inheritance of Dust", "A novel"]);
D("split-oak", "Split Oak", "member", "fantasy western thriller", "crown", { a: "mountain-storm", m: "front", bg: "#16100D", ink: "#FBE9C9", ac: "#E0A24E", f: ["Cinzel", "Cormorant Garamond"], up: 1, k: 0.22, vt: 0.65, vb: 0.8, h: 0.27 }, ["Stormborn", "The Broken Oath, Book One"]);
D("corner-office", "Corner Office", "member", "business nonfiction", "crown", { a: "office-night-desk", m: "front", fx: 0.37, bg: "#120D0B", ink: "#FFFFFF", ac: "#E7B66A", f: ["Bebas Neue", "Montserrat"], k: 0.45, lh: 0.88, vt: 0.85, vb: 0.7, left: 1, h: 0.4 }, ["Fire Your Boss", "Then become a better one"]);
D("last-one-out", "Last One Out", "member", "thriller business", "bestseller", { a: "office-loft", m: "front", fx: 0.72, bg: "#060606", ink: "#FFFFFF", au: "#E9E2D2", f: ["Oswald", "Barlow Condensed"], up: 1, wt: 1, k: 0.3, vt: 0.6, vb: 0.85 }, ["The Night Shift", "Everyone else went home"]);
D("window-seat", "Window Seat", "member", "business memoir selfhelp", "crown", { a: "office-sun", m: "front", fx: 0.45, bg: "#FBF5EA", ink: "#4A2F1D", ac: "#D07F42", f: ["DM Serif Display", "Jost"], k: 0.24, vt: 0.55, vb: 0.75 }, ["The Year I Said Yes", "Betting on yourself at forty"]);
D("look-up", "Look Up", "member", "business thriller nonfiction", "center", { a: "towers-up", m: "front", fx: 0.5, bg: "#0C0D10", ink: "#0C0D10", au: "#FFFFFF", ac: "#D8412F", f: ["Anton", "Barlow Condensed"], up: 1, k: 0.25, lh: 1.0, va: 0, vt: 0, vb: 0.5, y: 0.365, h: 0.19, x: 0.14, w: 0.72 }, ["Think Taller", "Rules for a bigger life"]);
D("violet-windows", "Violet Windows", "member", "thriller urban scifi", "tower", { sub: "#FFFFFF", a: "office-lights", m: "front", fx: 0.5, bg: "#0A0712", ink: "#FFFFFF", ac: "#FF5FA2", f: ["League Gothic", "Barlow Condensed"], up: 1, k: 0.62, lh: 0.88, va: 0.25, vt: 0.35, vb: 0.75 }, ["Every Window Lies", "A thriller"]);
D("boardroom", "Boardroom", "member", "business nonfiction", "split", { a: "boardroom", m: "front", fx: 0.5, bg: "#0F2A43", ink: "#FFFFFF", ac: "#E7B66A", f: ["Playfair Display", "Montserrat"], k: 0.22 }, ["A Seat at the Table", "How to be heard in any room"]);
D("evening-walk", "Evening Walk", "member", "romance memoir", "crown", { a: "hill-walk", m: "front", fx: 0.27, bg: "#0C1016", ink: "#FFFFFF", ac: "#FFC98B", f: ["Allura", "Montserrat"], k: 0.36, vt: 0.35, vb: 0.6 }, ["Walk Me Home", "A love story"]);
D("hill-of-trees", "Trees on the Hill", "member", "western memoir literary", "crown", { a: "hill-trees", m: "front", fx: 0.62, bg: "#160500", ink: "#1B0700", au: "#FFD9A0", ac: "#1B0700", f: ["Abril Fatface", "Montserrat"], k: 0.25, vt: 0, vb: 0.5 }, ["Burning Season", "A novel"]);
D("the-leap", "The Leap", "member", "selfhelp memoir business", "crown", { low: 1, a: "hill-leap", m: "front", fx: 0.52, bg: "#0E0708", ink: "#FFFFFF", ac: "#FFB65C", f: ["Montserrat", "Montserrat"], up: 1, wt: 1, k: 0.21, lh: 0.95, vt: 0.35, vb: 0.6, h: 0.3 }, ["Jump Anyway", "Fear is not the boss of you"]);
D("mountain-ledge", "Mountain Ledge", "member", "selfhelp faith memoir", "crown", { low: 1, w: 0.62, a: "mountain-ledge", m: "front", fx: 0.34, bg: "#0E0A08", ink: "#3A2012", au: "#FFFFFF", ac: "#B5471F", f: ["Marcellus", "Montserrat"], k: 0.2, vt: 0, vb: 0.75, h: 0.3}, ["The View From Here", "Finding God on the mountain"]);
D("ridge-sun", "Sun on the Ridge", "member", "faith selfhelp poetry", "crown", { sub: "#FFFFFF", a: "ridge-sun", m: "front", fx: 0.5, bg: "#1D0B2A", ink: "#FFF2DC", ac: "#FFC27D", f: ["Cinzel", "Montserrat"], up: 1, k: 0.2, vt: 0.45, vb: 0.7 }, ["Morning Mercies", "A year of daily hope"]);
D("fading-hills", "Fading Hills", "member", "literary memoir historical", "corner", { a: "fading-hills", m: "front", fx: 0.5, bg: "#2F2D1C", ink: "#FFF9E3", ac: "#E4D49A", f: ["Instrument Serif", "Jost"], k: 0.25, vt: 0, vb: 0.75 }, ["The Old Country", "A novel"]);
D("blue-ridges", "Blue Ridges", "member", "memoir faith western", "center", { a: "blue-ridges", m: "front", fx: 0.5, bg: "#0C1026", ink: "#FFFFFF", ac: "#F6B58A", f: ["Cormorant Garamond", "Montserrat"], up: 1, sp: 60, k: 0.21, va: 0.05, vt: 0.2, vb: 0.6, y: 0.5, h: 0.3 }, ["Carolina Blue", "A memoir"]);
D("neon-man", "Neon Man", "member", "urban thriller scifi", "base", { sub: "#FFFFFF", a: "neon-man", m: "front", fx: 0.52, bg: "#07060A", ink: "#FFFFFF", ac: "#FF4D8D", f: ["Anton", "Barlow Condensed"], up: 1, k: 0.4, lh: 1.0, vt: 0, vb: 0.95 }, ["Loyal to the Block", "An urban novel"]);
D("night-walk", "Night Walk", "member", "thriller literary urban", "bestseller", { a: "night-walk", m: "front", fx: 0.52, bg: "#0A0C10", ink: "#F6E58D", au: "#FFFFFF", f: ["Oswald", "Barlow Condensed"], up: 1, wt: 1, k: 0.28, vt: 0.5, vb: 0.92 }, ["The Girl Who Left", "She thought nobody noticed"]);
D("skyline", "Skyline", "member", "business urban romance", "crown", { low: 1, a: "city-blue", m: "front", fx: 0.55, bg: "#070B18", ink: "#FFFFFF", ac: "#7FC2FF", f: ["Bodoni Moda", "Montserrat"], up: 1, k: 0.22, vt: 0.7, vb: 0.75 }, ["City of Millions", "A novel"]);
D("gold-city", "City of Gold", "member", "urban thriller business", "giant", { a: "city-gold", m: "front", fx: 0.5, bg: "#0C0602", ink: GOLD, au: "#FFFFFF", f: ["Anton", "Barlow Condensed"], up: 1, k: 0.5, lh: 0.98, va: 0.42, vt: 0.3, vb: 0.75 }, ["King of These Streets", "Part one"]);
D("fog-towers", "Fog Towers", "member", "business thriller literary", "center", { a: "towers-fog", m: "front", fx: 0.52, bg: "#E9ECEE", ink: "#12181D", ac: "#12181D", f: ["Jost", "Jost"], up: 1, sp: 200, k: 0.15, va: 0.1, vt: 0, vb: 0.75, y: 0.3, h: 0.28 }, ["The Quiet Firm", "A novel of finance"]);
D("glass-tower", "Glass Tower", "member", "business nonfiction", "poster", { a: "glass-tower", m: "front", fx: 0.52, bg: "#FFFFFF", ink: "#0B2A4A", au: "#FFFFFF", ac: "#1C7ED6", f: ["League Spartan", "Jost"], wt: 1, k: 0.24, lh: 0.9, left: 1, bk: "#0B2A4A", bi: "#FFFFFF" }, ["Point of Growth", "Scaling without losing your mind"]);
D("street-noir", "Street Noir", "member", "thriller urban historical", "bestseller", { a: "street-night", m: "front", fx: 0.62, bg: "#050505", ink: "#E02B2B", au: "#FFFFFF", f: ["Anton", "Barlow Condensed"], up: 1, k: 0.4, vt: 0.6, vb: 0.9 }, ["Midnight on Fifth", "A crime novel"]);
D("orange-sun", "Orange Sun", "member", "selfhelp business literary", "base", { a: "peaks-teal", bg: "#0C2F38", ink: "#FFF3DC", ac: "#F2B880", f: ["League Spartan", "Jost"], wt: 1, k: 0.23, lh: 0.9, vt: 0, vb: 0.75 }, ["Climb Your Own Hill", "Get out of your own way"]);
D("winter-pines", "Winter Pines", "member", "fantasy children thriller", "base", { a: "blue-pines", bg: "#06172B", ink: ICE, au: "#FFFFFF", f: ["Almendra", "Cormorant Garamond"], k: 0.26, vt: 0.2, vb: 0.75,}, ["The Wolf Winter", "A tale of the north"]);
D("black-marble", "Black Marble", "member", "business romance poetry", "framed", { a: "marble-black", bg: "#0C0C0F", ink: GOLD, ac: "#D9AC50", au: "#F6E8C8", f: ["Cinzel", "Montserrat"], up: 1, k: 0.2, va: 0, vt: 0, vb: 0 }, ["The Quiet Rich", "Money without noise"]);
D("blush-marble", "Blush Marble", "member", "romance poetry selfhelp", "framed", { a: "marble-blush", bg: "#F6E8E4", ink: "#8A4A3C", ac: "#C98F5B", f: ["Playfair Display", "Montserrat"], it: 1, k: 0.22, va: 0, vt: 0, vb: 0 }, ["Softly, Then All at Once", "Poems"]);
D("violet-ink", "Violet Ink", "member", "fantasy romance scifi", "giant", { a: "ink-violet", bg: "#0B0716", ink: "#FFFFFF", ac: "#FF8FB6", f: ["Yeseva One", "Jost"], k: 0.34, lh: 0.98, va: 0.12, vt: 0.1, vb: 0.5 }, ["Kiss of Smoke", "A dark romance"]);
D("teal-ink", "Teal Ink", "member", "scifi fantasy thriller", "tower", { flip: 1, a: "ink-teal", bg: "#06131A", ink: "#FFF2D9", ac: "#F4B860", f: ["Syne", "Jost"], wt: 1, k: 0.24, lh: 0.95, va: 0.12, vt: 0.2, vb: 0.6 }, ["The Deep Signal", "A novel"]);
D("gilded-age", "Gilded Age", "member", "historical romance business", "plate", { a: "deco", bg: "#0C0F14", plate: "#0C0F14", ink: GOLD, au: "#F6E8C8", f: ["Limelight", "Josefin Sans"], k: 0.19 }, ["The Champagne Years", "A novel of the Twenties"]);
D("lighthouse-whale", "Lighthouse Whale", "member", "children", "crown", { low: 1, a: "kid-whale", bg: "#124B66", ink: "#1C5573", au: "#FFFFFF", ac: "#E8574F", f: ["Chewy", "Baloo 2"], k: 0.28, lh: 0.95, vt: 0, vb: 0, va: 0, h: 0.28 }, ["Walter the Lighthouse Whale", "A story about being brave"]);

export const GALLERY = L.map((d) => ({ ...d, fonts: [...new Set(d.look.f)], sample: { title: d.sample[0], subtitle: d.sample[1] } }));
export const FREE_DESIGNS = GALLERY.filter((d) => d.tier === "free");
export const MEMBER_DESIGNS = GALLERY.filter((d) => d.tier === "member");
const BY_KEY = Object.fromEntries(GALLERY.map((d) => [d.key, d]));
export const galleryDesign = (key) => BY_KEY[key];

// ---- drawing ----
const src = (a) => `/cover-art/${a}.webp`;

export function buildDesign(d, geo, t) {
  const o = d.look, fc = geo.full_cover;
  const P = Object.fromEntries(panelsOf(fc).map((p) => [p.key, p]));
  const safe = spotRect(geo, { area: "front_safe" }), W = safe.w;
  const [tf, bf] = o.f, wrap = (o.m || "wrap") === "wrap";
  const body = SCRIPT.has(bf) ? "Montserrat" : bf;
  const ink = o.ink, au = o.au || flat(ink), ac = o.ac || flat(ink);
  const bk = o.bk || o.bg, bi = o.bi || (isDark(bk) ? "#F7F1E6" : flat(ink));
  const out = [];

  const rect = (at, fill, extra = {}) => { const r = spotRect(geo, at) || { x: 0, y: 0, w: 1, h: 1, hidden: true }; out.push({ type: "rect", role: "deco", panel: "front", at, ...r, fill, locked: true, ...extra }); };
  const shade = (area, y, h, stops, panel = "front", dir = "v") => rect({ area, y, h }, { dir, stops }, { panel });
  const word = (role, spot, p, panel = "front") => {
    const e = p.out ? -p.outW / 2 - 0.02 : 0; // an outline is drawn around the letters, so the box leaves room for it
    const at = e ? { ...spot, pad: [e, e, e, e] } : spot;
    const r = spotRect(geo, { area: "front_safe", ...at }) || { x: 0, y: 0, w: 2.5, h: 8, hidden: true }; // no place for it on this book yet
    out.push({
      type: "text", role, panel, hidden: r.hidden, at: { area: "front_safe", ...at }, x: r.x, y: r.y, w: r.w, box: { h: r.h, v: p.v || "top", one: !!p.one },
      follow: p.follow, align: p.align || "center", lineHeight: p.lh || 1.05, size: p.size, font: p.font, fill: p.fill, upper: p.up, spacing: p.sp || 0, italic: p.it,
      weight: p.wt ? "bold" : "normal", shadow: p.shadow, outline: p.out, outlineW: p.outW, text: p.text,
    });
  };
  const art = (at, extra = {}) => out.push({ type: "image", src: src(o.a), panel: "front", at, fx: o.fx, fy: o.fy, flip: o.flip, ...extra });

  // ---- the ground: colour, then the picture round the whole book, or on the front with an echo of it on the back
  out.push({ type: "rect", role: "bg", panel: "full", x: 0, y: 0, w: fc.total_width, h: fc.total_height, fill: bk, locked: true });
  const full = !["split", "poster"].includes(d.lay);
  if (wrap && full) {
    art({ area: "full" }, { panel: "full" });
    for (const side of ["back_flap", "front_flap"]) rect({ area: side }, rgba(bk, 0.8), { panel: side }); // a jacket's flaps carry small print
    if (o.back !== "clear") {
      rect({ area: "backspine", pad: [0, 0, 0.02, 0] }, rgba(o.bg, 0.66), { panel: "back" });
      rect({ area: "front", w: 0, pad: [0, 0, isDark(o.bg) && isDark(flat(ink)) ? 0.12 : 0.5, 0] }, { dir: "h", stops: [[0, rgba(o.bg, 0.6)], [1, rgba(o.bg, 0)]] });
    } else {
      rect({ area: "back_safe", pad: [0.12, 0.12, 0.12, -1.35] }, rgba(bk, 0.9), { panel: "back", rx: 0.15 });
      rect({ area: "spine" }, bk, { panel: "spine" });
    }
  } else if (full) {
    if (isDark(bk) && !o.tint) art({ area: "backspine" }, { panel: "back", opacity: 0.2, flip: !o.flip, behind: true });
    art({ area: "front" });
  }
  if (o.tint) rect({ area: "front" }, o.tint, { blend: "multiply" });

  // ---- shading, so the lettering always reads
  const label = d.lay === "plate" || d.lay === "inner"; // these carry their own background for the words
  const vt = o.vt ?? (label ? 0 : 0.6), vb = o.vb ?? (label ? 0.15 : 0.7);
  if (full) {
    if (o.va) rect({ area: "front" }, rgba(o.bg, o.va));
    const deep = d.lay === "base" || d.lay === "bestseller" || d.lay === "corner";
    if (vt) shade("front", 0, 0.5, [[0, rgba(o.bg, vt)], [0.6, rgba(o.bg, vt * 0.62)], [1, rgba(o.bg, 0)]]);
    if (vb) shade("front", deep ? 0.42 : 0.7, deep ? 0.58 : 0.3, [[0, rgba(o.bg, 0)], [deep ? 0.45 : 0.6, rgba(o.bg, vb * 0.8)], [1, rgba(o.bg, vb)]]);
  }

  // ---- lettering
  const soft = isDark(o.bg) && isDark(flat(ink)) === false;
  const T = {
    text: t.title, font: tf, fill: ink, up: o.up, sp: o.sp, it: o.it, wt: o.wt, lh: o.lh || (SCRIPT.has(tf) ? 0.95 : 1.02), size: W * (o.k || 0.24),
    align: o.left || d.lay === "split" || d.lay === "corner" || (d.lay === "tower" && o.left !== 0) ? "left" : "center", out: o.out, outW: 0.07,
    shadow: o.glow ? { color: o.glow, blur: 0.22, y: 0 } : soft && full ? { color: "rgba(0,0,0,0.45)", blur: 0.14, y: 0.03 } : undefined,
  };
  const S = { text: t.subtitle, font: body, fill: o.sub || ac, size: W * 0.056, lh: 1.15, align: T.align, it: bf === "Cormorant Garamond" && !o.up, sp: 10 };
  const A = { text: t.author, font: body, fill: au, up: true, sp: 160, size: W * 0.068, one: true, v: "bottom", align: T.align, wt: ["Jost", "Montserrat", "Barlow Condensed"].includes(body) };
  const rule = (y, x = 0.42, w = 0.16, th = 0.018, col = ac) => rect({ area: "front_safe", x, y, w, h: 0, pad: [0, 0, 0, th] }, col);
  const col = { x: o.x || 0, w: o.w || 1 };

  if (d.lay === "crown") {
    const h = o.h || 0.34;
    word("title", { ...col, y: 0, h }, { ...T, v: "top" });
    if (o.low) word("subtitle", { y: 0.862, h: 0.05 }, { ...S, fill: o.sub || au, v: "bottom" });
    else word("subtitle", { y: h + 0.012, h: 0.07 }, { ...S, follow: "title" });
    word("author", { y: 0.925, h: 0.075 }, A);
  } else if (d.lay === "base") {
    word("title", { ...col, y: 0.5, h: 0.33 }, { ...T, v: "bottom" });
    word("subtitle", { y: 0.845, h: 0.055 }, { ...S, v: "middle" });
    word("author", { y: 0.925, h: 0.075 }, A);
  } else if (d.lay === "bestseller") {
    word("author", { y: 0, h: 0.115 }, { ...A, size: W * 0.17, sp: 40, v: "top" });
    rule(0.125, 0, 1, 0.014, rgba(flat(au), 0.55));
    word("title", { y: 0.56, h: 0.355 }, { ...T, v: "bottom" });
    word("subtitle", { y: 0.935, h: 0.065 }, { ...S, fill: au, v: "bottom", size: W * 0.062 });
  } else if (d.lay === "tower") {
    word("title", { ...col, y: o.y || 0, h: o.h || 0.62 }, { ...T, v: o.y ? "middle" : "top" });
    if (T.align === "left") rule(0.845, 0, 0.16, 0.045); 
    word("subtitle", { y: 0.862, h: 0.055 }, { ...S, v: "middle" });
    word("author", { y: 0.925, h: 0.075 }, A);
  } else if (d.lay === "giant") {
    word("title", { y: 0, h: 0.8 }, { ...T, v: "middle" });
    word("subtitle", { y: 0.84, h: 0.055 }, { ...S, v: "middle" });
    word("author", { y: 0.925, h: 0.075 }, A);
  } else if (d.lay === "center") {
    const y = o.y ?? 0.3, h = o.h || 0.3;
    word("title", { ...col, y, h }, { ...T, v: o.v || "middle" });
    word("subtitle", { ...col, y: y + h + 0.015, h: 0.05 }, { ...S, follow: "title" });
    word("author", { y: 0.925, h: 0.075 }, A);
  } else if (d.lay === "corner") {
    word("title", { y: 0.52, h: 0.3 }, { ...T, v: "bottom" });
    rule(0.838, 0, 0.14, 0.03);
    word("subtitle", { y: 0.857, h: 0.05 }, { ...S, v: "middle" });
    word("author", { y: 0.925, h: 0.075 }, { ...A, size: W * 0.055 });
  } else if (d.lay === "plate") {
    const y = o.low ? 0.5 : 0.13;
    rect({ area: "front_safe", x: 0.05, y, w: 0.9, h: 0.46 }, o.plate);
    rect({ area: "front_safe", x: 0.05, y, w: 0.9, h: 0.46, pad: [-0.1, -0.1, -0.1, -0.1] }, "transparent", { stroke: ac, strokeW: 0.018 });
    rect({ area: "front_safe", x: 0.05, y, w: 0.9, h: 0.46, pad: [-0.15, -0.15, -0.15, -0.15] }, "transparent", { stroke: ac, strokeW: 0.007 });
    word("title", { x: 0.125, y: y + 0.045, w: 0.75, h: 0.23 }, { ...T, size: W * (o.k || 0.17), v: "middle", shadow: undefined });
    word("subtitle", { x: 0.125, y: y + 0.29, w: 0.75, h: 0.04 }, { ...S, size: W * 0.044, v: "middle" });
    rule(y + 0.348, 0.45, 0.1);
    word("author", { x: 0.125, y: y + 0.365, w: 0.75, h: 0.042 }, { ...A, fill: o.au || flat(ink), size: W * 0.048, v: "middle" });
  } else if (d.lay === "framed") {
    const r = { area: "front_trim" };
    rect({ ...r, pad: [-0.24, -0.24, -0.24, -0.24] }, "transparent", { stroke: ac, strokeW: 0.03 });
    rect({ ...r, pad: [-0.31, -0.31, -0.31, -0.31] }, "transparent", { stroke: ac, strokeW: 0.009 });
    word("title", { x: 0.05, w: 0.9, y: 0.22, h: 0.34 }, { ...T, v: "middle" });
    rule(0.592, 0.4, 0.2, 0.018);
    word("subtitle", { x: 0.05, w: 0.9, y: 0.612, h: 0.055 }, { ...S, v: "top" });
    word("author", { x: 0.05, w: 0.9, y: 0.885, h: 0.06 }, { ...A, size: W * 0.058 });
  } else if (d.lay === "inner") {
    word("title", { x: 0.26, w: 0.48, y: 0.385, h: 0.17 }, { ...T, v: "middle" });
    word("subtitle", { x: 0.3, w: 0.4, y: 0.57, h: 0.04 }, { ...S, size: W * 0.042, follow: "title" });
    word("author", { y: 0.94, h: 0.06 }, { ...A, size: W * 0.055 });
  } else if (d.lay === "split") {
    art({ area: "front", y: 0, h: 0.56 });
    rect({ area: "front", y: 0.56, h: 0, pad: [0, 0, 0, 0.07] }, ac);
    word("title", { y: 0.6, h: 0.225 }, { ...T, v: "top" });
    word("subtitle", { y: 0.838, h: 0.055 }, { ...S, follow: "title" });
    word("author", { y: 0.93, h: 0.07 }, A);
  } else if (d.lay === "poster") {
    if (bk !== o.bg) rect({ area: "front", y: 0, h: 0.4 }, o.bg);
    art({ area: "front", y: 0.38, h: 0.62 });
    shade("front", 0.375, 0.17, [[0, rgba(o.bg, 1)], [0.12, rgba(o.bg, 1)], [1, rgba(o.bg, 0)]]);
    const lowInk = au === flat(ink);
    shade("front", 0.8, 0.2, [[0, rgba(lowInk ? o.bg : bk, 0)], [0.55, rgba(lowInk ? o.bg : bk, 0.78)], [1, rgba(lowInk ? o.bg : bk, 0.9)]]);
    word("title", { y: 0, h: 0.3 }, { ...T, v: "top" });
    word("subtitle", { y: 0.315, h: 0.055 }, { ...S, follow: "title" });
    word("author", { y: 0.93, h: 0.07 }, A);
  }

  // ---- back cover, flaps and spine
  const B = (role, at, p) => word(role, { area: "back_safe", ...at }, { font: body, fill: bi, align: "left", ...p }, "back");
  const tf2 = SCRIPT.has(tf) ? body : tf, clear = o.back === "clear";
  const capsWide = new Set(["Syncopate", "Michroma", "Cinzel", "Cinzel Decorative"]).has(tf);
  B("tagline", { y: 0.02, h: 0.1 }, { text: t.tagline || "", font: tf2, up: o.up, fill: typeof ink === "string" && isDark(bk) === isDark(ink) ? bi : flat(ink), size: capsWide ? 0.25 : 0.34, lh: 1.06, v: "middle" });
  B("blurb", { y: 0.145, h: clear ? 0.42 : 0.52 }, { text: t.blurb, size: 0.185, lh: 1.4 });
  word("bio", { area: "back_flap_safe", y: 0.45, h: 0.5, or: { area: "back_safe", y: 1, h: 0, pad: [0, 1.15, -2.2, 0] } }, { text: t.bio || "", font: body, fill: bi, align: "left", size: 0.13, lh: 1.38, v: P.back_flap ? "top" : "bottom" }, P.back_flap ? "back_flap" : "back");
  word("flap_blurb", { area: "front_flap_safe", y: 0.03, h: 0.94 }, { text: t.blurb, font: body, fill: bi, align: "left", size: 0.13, lh: 1.4 }, "front_flap");
  const sp = P.spine;
  const size = spineSize(sp.w), cx = sp.x + sp.w / 2;
  const base = { type: "text", panel: "spine", hidden: !spineWords(geo), align: "center", originX: "center", originY: "center", angle: 90, maxLines: 1, x: cx, lineHeight: 1.05 };
  out.push({ ...base, role: "spine_title", y: sp.y + sp.h * 0.36, w: sp.h * 0.56, text: t.title, font: tf2, size, fill: typeof ink === "string" && isDark(bk) === isDark(ink) ? bi : flat(ink), upper: o.up, spacing: o.up ? 60 : 0, weight: o.wt ? "bold" : "normal" });
  out.push({ ...base, role: "spine_author", y: sp.y + sp.h * 0.8, w: sp.h * 0.24, text: t.author, font: body, size: size * 0.72, fill: bi, upper: true, spacing: 120 });
  return out;
}

export function galleryFor(genre) {
  return !genre || genre === "all" ? GALLERY : GALLERY.filter((d) => d.genres.includes(genre));
}
