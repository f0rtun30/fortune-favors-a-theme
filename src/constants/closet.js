export const SOFT_DELETE_MS = 7 * 24 * 60 * 60 * 1000;
export const WEEKLY_TREND_MS = 7 * 24 * 60 * 60 * 1000;
export const BULK_MAX_FILES = 30;
export const INFINITE_SCROLL_STEP = 48;
export const MAX_SECONDARY_COLORS = 2;
export const ROLLING_ANALYSIS_WINDOW = 3;
export const MAX_CORRECTION_EVENTS = 40;

export const BRAND_COLORS = {
  owned: "#00bf3b",
  purchased: "#ffd632",
  wishlist: "#8c52ff",
  warmAlert: "#e31919",
};

export const ITEM_STATUS_HEX = {
  Owned: BRAND_COLORS.owned,
  Purchased: BRAND_COLORS.purchased,
  Wishlist: BRAND_COLORS.wishlist,
};

export const STARTER_TREND_SOURCES = [
  { label: "Pinterest Trends", url: "http://trends.pinterest.com/" },
  { label: "Google Trends", url: "https://trends.google.com/home?hl=en-US" },
  { label: "Vogue", url: "https://www.vogue.com/fashion/trends" },
  { label: "WWD", url: "https://wwd.com/fashion-news/fashion-trends/" },
  { label: "InStyle", url: "https://www.instyle.com/fashion-5341673" },
  { label: "Who What Wear", url: "https://www.whowhatwear.com/fashion/trends" },
];

export const STARTER_TREND_CARDS = [
  {
    id: "trend-utility",
    keyword: "Utility and Workwear",
    sourceLabel: "WWD",
    sourceUrl: "https://wwd.com/fashion-news/fashion-trends/",
    imageUrl:
      "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "trend-textures",
    keyword: "Satin and Tactile Mix",
    sourceLabel: "Vogue",
    sourceUrl: "https://www.vogue.com/fashion/trends",
    imageUrl:
      "https://images.unsplash.com/photo-1515886657613-9f3515b0c78f?auto=format&fit=crop&w=800&q=80",
  },
  {
    id: "trend-street",
    keyword: "Relaxed Street Edit",
    sourceLabel: "Pinterest Trends",
    sourceUrl: "http://trends.pinterest.com/",
    imageUrl:
      "https://images.unsplash.com/photo-1509631179647-0177331693ae?auto=format&fit=crop&w=800&q=80",
  },
];

export const DEFAULT_WEEKLY_TRENDS = [
  {
    id: "gen-1",
    tier: "general",
    name: "Royalberry and Rich Clashes",
    summary: "Deep berry, plum and statement red paired with grounded neutrals.",
    sourceLabel: "Pinterest Predicts",
    sourceUrl: "https://business.pinterest.com/pinterest-predicts/",
    keywords: ["berry", "plum", "burgundy", "wine", "red", "purple", "velvet"],
    colors: ["Red", "Purple", "Black"],
    categories: ["Tops", "Dresses", "Bags", "Shoes"],
  },
  {
    id: "gen-2",
    tier: "general",
    name: "Playful Proportions",
    summary: "Cropped or sculptural tops balanced with relaxed trousers or skirts.",
    sourceLabel: "Vogue Trends",
    sourceUrl: "https://www.vogue.com/fashion/trends",
    keywords: ["cropped", "oversized", "wide", "tailored", "blazer", "corset", "pleated"],
    colors: ["Black", "Beige", "Gray", "White"],
    categories: ["Outerwear", "Tops", "Bottoms"],
  },
  {
    id: "gen-3",
    tier: "general",
    name: "Tactile and Romantic Mix",
    summary: "Sheer mesh, lace, satin and fringe layered for contrast.",
    sourceLabel: "InStyle",
    sourceUrl: "https://www.instyle.com/fashion-5341673",
    keywords: ["mesh", "lace", "satin", "silk", "suede", "fringe", "sheer", "ruffle"],
    colors: ["Pink", "White", "Brown", "Black"],
    categories: ["Tops", "Dresses", "Jumpsuits"],
  },
  {
    id: "gen-4",
    tier: "general",
    name: "Cyber Grime and Hardware",
    summary: "Utility zips, metallic finishes and moody street textures.",
    sourceLabel: "WWD Trends",
    sourceUrl: "https://wwd.com/fashion-news/fashion-trends/",
    keywords: ["utility", "zip", "metallic", "silver", "chrome", "leather", "moto", "cargo"],
    colors: ["Black", "Metallic", "Gray"],
    categories: ["Outerwear", "Tops", "Bags", "Shoes"],
  },
  {
    id: "gen-5",
    tier: "general",
    name: "Softened Heritage Prep",
    summary: "Crisp collars, collegiate knits and relaxed loafers.",
    sourceLabel: "Who What Wear",
    sourceUrl: "https://www.whowhatwear.com/fashion/trends",
    keywords: ["preppy", "polo", "stripe", "loafers", "cardigan", "plaid", "collar"],
    colors: ["Blue", "White", "Brown", "Green"],
    categories: ["Tops", "Outerwear", "Shoes"],
  },
  {
    id: "spec-1",
    tier: "specific",
    name: "Brown Skirt + Blue Polka Dots",
    summary: "Espresso or brown bottoms paired with cobalt or sky accents.",
    sourceLabel: "Google Trends",
    sourceUrl: "https://trends.google.com/home?hl=en-US",
    keywords: ["polka", "dot", "brown", "blue", "cobalt", "skirt", "midi"],
    colors: ["Brown", "Blue"],
    categories: ["Bottoms", "Dresses", "Tops"],
  },
  {
    id: "spec-2",
    tier: "specific",
    name: "Animal Print Accents",
    summary: "Leopard, tiger, or zebra details anchoring an otherwise plain outfit.",
    sourceLabel: "Who What Wear",
    sourceUrl: "https://www.whowhatwear.com/fashion/trends",
    keywords: ["leopard", "tiger", "zebra", "cheetah", "animal", "print", "spotted"],
    colors: ["Brown", "Black", "Beige"],
    categories: ["Tops", "Bags", "Shoes", "Earrings", "Jewelry", "Miscellaneous"],
  },
  {
    id: "spec-3",
    tier: "specific",
    name: "Zip-Up Utility Corsets",
    summary: "Structured bustiers and corsets finished with exposed zippers or cargo pockets.",
    sourceLabel: "WWD Trends",
    sourceUrl: "https://wwd.com/fashion-news/fashion-trends/",
    keywords: ["corset", "bustier", "zip", "utility", "cargo"],
    colors: ["Black", "Orange", "Brown"],
    categories: ["Tops", "Jumpsuits"],
  },
  {
    id: "spec-4",
    tier: "specific",
    name: "Suede Fringe and Western Trim",
    summary: "Tactile suede movement on jackets, bags, or cropped tops.",
    sourceLabel: "Vogue Trends",
    sourceUrl: "https://www.vogue.com/fashion/trends",
    keywords: ["suede", "fringe", "western", "tassel", "cowboy"],
    colors: ["Brown", "Beige"],
    categories: ["Outerwear", "Tops", "Bags"],
  },
  {
    id: "spec-5",
    tier: "specific",
    name: "Liquid Chrome Minis and Totes",
    summary: "High-shine silver/metallic pieces balanced against everyday canvas totes.",
    sourceLabel: "Pinterest Trends",
    sourceUrl: "http://trends.pinterest.com/",
    keywords: ["metallic", "silver", "chrome", "mini", "tote"],
    colors: ["Metallic", "Gray", "White"],
    categories: ["Bottoms", "Bags", "Shoes"],
  },
];

export const AESTHETIC_SYNONYM_GROUPS = [
  ["paperboy", "newsboy", "1930s", "1940s", "wwii", "vintage", "heritage", "tailored"],
  ["edwardian", "1910s", "victorian", "heritage", "vintage", "antique"],
  ["1920s", "flapper", "art deco", "gatsby", "vintage"],
  ["ancient egypt", "egyptian", "pharaoh", "mythic", "gold", "relic"],
  ["indie sleaze", "indiesleaze", "alt", "grunge", "messy", "flash"],
  ["whimsigoth", "goth", "dark romance", "velvet", "witchy", "moon"],
  ["y2k", "cyber", "chrome", "metallic", "futuristic"],
  ["moto", "biker", "leather", "utility", "workwear"],
  ["balletcore", "barre", "pointe", "ribbon", "tulle"],
  ["preppy", "academia", "collegiate", "ivyleague"],
];

export const DEFAULT_PHOTO_EDIT = { zoom: 1, panX: 0, panY: 0, rotation: 0, flipH: false };

export const SET_TEXTURE_KEYWORDS = [
  "tweed", "plaid", "tartan", "check", "checkered", "gingham", "houndstooth",
  "pinstripe", "striped", "stripe", "floral", "paisley", "polka", "leopard",
  "zebra", "camo", "velvet", "velour", "satin", "silk", "lace", "crochet",
  "mesh", "sheer", "tulle", "sequin", "sequined", "sparkle", "metallic",
  "leather", "suede", "corduroy", "denim", "chambray", "linen", "ribbed",
  "knit", "quilted", "pleated", "ruched", "smocked", "embroidered", "beaded",
  "brocade", "jacquard", "boucle", "bouclé", "shearling", "flannel", "wool",
  "cashmere", "chiffon", "organza", "argyle", "herringbone", "paisley",
];

export const GENERIC_PRINT_KEYWORDS = new Set([
  "striped", "stripe", "stripes", "floral", "flower", "plaid", "tartan",
  "check", "checkered", "gingham", "houndstooth", "polka", "dot", "dots",
  "leopard", "cheetah", "zebra", "camo", "paisley", "argyle", "pinstripe",
  "print", "printed", "pattern", "patterned",
]);

export const SET_COORD_WORDS = [
  "two-piece", "2-piece", "2pc", "co-ord", "coord", "matching", "suit",
];

export const GENERIC_SHADE_NAMES = new Set([
  "black", "jet black", "true black", "pure black", "solid black", "dark black",
  "pitch black", "obsidian", "onyx", "white", "pure white", "off white",
  "off-white", "true white", "ivory", "cream", "ecru", "beige", "tan", "brown",
  "dark brown", "chocolate", "navy", "navy blue", "dark blue", "blue", "red",
  "green", "pink", "purple", "yellow", "orange", "gray", "grey", "charcoal",
  "silver", "gold", "metallic", "neutral",
]);

export const DUPLICATE_GARMENT_TERMS = new Set([
  "blazer", "jacket", "coat", "trench", "puffer", "bomber", "vest", "cardigan",
  "sweater", "pullover", "hoodie", "sweatshirt", "blouse", "shirt", "tee", "tank",
  "camisole", "cami", "corset", "bustier", "bodysuit", "skirt", "skort", "shorts",
  "pants", "trousers", "jeans", "leggings", "dress", "gown", "jumpsuit", "romper",
  "bag", "tote", "clutch", "crossbody", "satchel", "backpack", "purse", "wallet",
  "boot", "boots", "heel", "heels", "pump", "pumps", "flat", "flats", "loafer",
  "loafers", "sneaker", "sneakers", "sandal", "sandals", "mule", "mules", "clog",
  "clogs", "hat", "beret", "cap", "beanie", "scarf", "belt", "ring", "necklace",
  "bracelet", "choker", "earring", "earrings", "hoop", "hoops", "sunglasses",
]);

export const DUPLICATE_DETAIL_TERMS = new Set([
  "plaid", "striped", "stripe", "floral", "polka", "leopard", "cheetah", "zebra",
  "snake", "checkered", "gingham", "houndstooth", "argyle", "camo", "tie", "dye",
  "sequin", "sequined", "beaded", "lace", "ruffle", "ruffled", "crochet", "mesh",
  "velvet", "denim", "corduroy", "tweed", "satin", "silk", "linen", "suede",
  "quilted", "ribbed", "cable", "pleated", "fringe", "studded", "embroidered",
  "cropped", "maxi", "midi", "mini", "sleeveless", "halter", "strapless", "wrap",
  "hooded", "sheer", "knit",
]);

export const COLOR_FAMILY_LUMINANCE = {
  White: 12,
  Beige: 32,
  Yellow: 48,
  Pink: 62,
  Orange: 74,
  Gray: 84,
  Blue: 96,
  Green: 108,
  Red: 120,
  Purple: 132,
  Metallic: 140,
  Brown: 156,
  Black: 185,
};

export const SHADE_CUE_DELTAS = [
  { terms: ["ice", "snow", "ivory", "cream", "chalk", "alabaster", "pearl", "milk"], delta: -24 },
  { terms: ["pastel", "baby", "blush", "soft", "light", "pale", "powder", "butter", "lemon", "mint", "sky", "lilac", "lavender", "champagne", "sand", "oat", "linen"], delta: -14 },
  { terms: ["dusty", "muted", "rose", "sage", "olive", "periwinkle", "mauve", "taupe", "camel", "tan", "khaki", "honey", "amber", "coral", "peach"], delta: -4 },
  { terms: ["cobalt", "royal", "emerald", "kelly", "crimson", "scarlet", "ruby", "terracotta", "rust", "sapphire", "iris", "plum"], delta: 6 },
  { terms: ["deep", "dark", "forest", "hunter", "navy", "midnight", "indigo", "wine", "burgundy", "maroon", "oxblood", "mahogany", "cocoa", "espresso", "mocha", "umber", "charcoal", "graphite", "obsidian", "onyx", "jet"], delta: 18 },
];

export const MAIN_APPAREL_CATEGORIES = new Set(["Dresses", "Jumpsuits", "Outerwear", "Tops", "Bottoms"]);

export const CITY_SUGGESTIONS = [
  "Miami, Florida", "New York, New York", "Los Angeles, California", "Chicago, Illinois",
  "London, United Kingdom", "Paris, France", "Tokyo, Japan", "Rome, Italy",
];

export const INTENTIONAL_TILTS = [-9, 7, -4, 10, -6, 5, -11, 8, -3, 9];

export const SORT_OPTIONS = [
  { key: "recent", ascLabel: "Oldest → Newest", descLabel: "Newest → Oldest", defaultDir: "desc" },
  { key: "alpha", ascLabel: "A → Z", descLabel: "Z → A", defaultDir: "asc" },
  { key: "color", ascLabel: "Lightest → Darkest", descLabel: "Darkest → Lightest", defaultDir: "asc" },
];

export const CATEGORIES = [
  { name: "Tops", emoji: "👕" },
  { name: "Bottoms", emoji: "👖" },
  { name: "Dresses", emoji: "👗" },
  { name: "Jumpsuits", emoji: "🩱" },
  { name: "Outerwear", emoji: "🧥" },
  { name: "Shoes", emoji: "👟" },
  { name: "Bags", emoji: "👜" },
  { name: "Glasses", emoji: "🕶️" },
  { name: "Earrings", emoji: "👂🏾" },
  { name: "Jewelry", emoji: "💍" },
  { name: "Miscellaneous", emoji: "🧣" },
];

export const MULTI_SUGGEST_CATEGORIES = new Set(["Jewelry", "Miscellaneous"]);
export const NO_PATTERN_AUDIT_CATEGORIES = new Set(["Jewelry"]);

export const COLOR_FAMILY_DATA = [
  { name: "White", shades: ["#ffffff", "#f5f5f4", "#e7e5e4"] },
  { name: "Beige", shades: ["#fffdf5", "#e8d8be", "#c2a87e"] },
  { name: "Pink", shades: ["#fbcfe8", "#ec4899", "#9d174d"] },
  { name: "Red", shades: ["#fca5a5", "#dc2626", "#7f1d1d"] },
  { name: "Orange", shades: ["#fdba74", "#ea580c", "#9a3412"] },
  { name: "Yellow", shades: ["#fef08a", "#eab308", "#a16207"] },
  { name: "Green", shades: ["#86efac", "#16a34a", "#14532d"] },
  { name: "Blue", shades: ["#93c5fd", "#3b82f6", "#1e3a8a"] },
  { name: "Purple", shades: ["#d8b4fe", "#9333ea", "#4c1d95"] },
  { name: "Brown", shades: ["#d6a985", "#92400e", "#3b1f14"] },
  { name: "Gray", shades: ["#e4e4e7", "#a1a1aa", "#52525b"] },
  { name: "Black", shades: ["#52525b", "#27272a", "#09090b"] },
  { name: "Metallic", shades: ["#d4d4d8", "#eab308", "#b45309"], isMetallic: true },
];

export const UNDERTONE_OPTIONS = [
  { label: "Cool", hex: "#38bdf8" },
  { label: "Warm", hex: BRAND_COLORS.warmAlert },
  { label: "Neutral", hex: "#a8a29e" },
];

export const ITEM_STATUS_OPTIONS = [
  { label: "Owned", emoji: "✅", hex: BRAND_COLORS.owned },
  { label: "Purchased", emoji: "🛍️", hex: BRAND_COLORS.purchased },
  { label: "Wishlist", emoji: "💜", hex: BRAND_COLORS.wishlist },
];

export const OUTFIT_STATUS_OPTIONS = [
  { label: "Completed", hex: BRAND_COLORS.owned },
  { label: "In progress", hex: BRAND_COLORS.purchased },
  { label: "On hold", hex: BRAND_COLORS.warmAlert },
];

export const SEASON_OPTIONS = [
  { label: "Spring", emoji: "🌸" },
  { label: "Summer", emoji: "☀️" },
  { label: "Fall", emoji: "🍂" },
  { label: "Winter", emoji: "❄️" },
];

export const OCCASION_OPTIONS = [
  "Casual",
  "Dressy",
  "Night out",
  "Office",
  "Vacation",
  "Errands",
];

export const PRACTICALITY_OPTIONS = [
  "Comfy",
  "All day",
  "Layer-friendly",
  "Travel-friendly",
  "Compact-carry",
];

export const ALL_OCCASION_AND_PRACTICALITY_TAGS = [...OCCASION_OPTIONS, ...PRACTICALITY_OPTIONS];

export const TAG_EMOJI_MAP = {
  Casual: "☕",
  Dressy: "🥂",
  "Night out": "🌃",
  Office: "💼",
  Vacation: "✈️",
  Errands: "🛒",
  Comfy: "☁️",
  "All day": "⏱️",
  "Layer-friendly": "🧅",
  "Travel-friendly": "🗺️",
  "Compact-carry": "🤏🏾",
};

export const EXTRA_SUGGESTION_CATEGORIES = ["Earrings", "Jewelry", "Miscellaneous", "Outerwear"];

export const WORDPLAY_TITLE_POOLS = {
  ballet: ["On Pointe", "At the Barre", "Plié State"],
  vintage: ["Off the Cuff", "In Good Company", "Past Tense"],
  evening: ["After Hours", "Golden Hour", "Velvet Rope"],
  general: ["In Good Company", "Off the Cuff", "Main Character"],
};

export const EMPTY_PIECE = {
  name: "",
  category: "",
  status: "",
  color_family: "",
  secondary_colors: [],
  color_name: "",
  pattern: "",
  undertone: "",
  source: "",
  brand: "",
  is_thrifted: false,
  is_diy: false,
  aesthetics: [],
  occasions: [],
  image_url: "",
};

export const STICKER_FILTER =
  "drop-shadow(1.5px 0 0 #fff) drop-shadow(-1.5px 0 0 #fff) drop-shadow(0 1.5px 0 #fff) drop-shadow(0 -1.5px 0 #fff) drop-shadow(0 6px 14px rgba(24,24,27,0.18))";

export const CANONICAL_AESTHETICS = [
  "Ancient Egypt",
  "1910s",
  "Edwardian",
  "Victorian",
  "1920s",
  "1930s",
  "1940s",
  "WWII",
  "1950s",
  "1960s",
  "1970s",
  "1980s",
  "1990s",
  "2000s",
  "Heritage",
  "Vintage",
  "Modern vintage",
  "Vintage preppy",
  "Retro",
  "Retro sporty",
  "Mod",
  "Utility",
  "Utilitarian",
  "Gorpcore",
  "Granola",
  "Paperboy",
  "Indie",
  "Indie sleaze",
  "Whimsigoth",
  "Y2K",
  "Cyber Y2K",
  "Moto",
  "Balletcore",
  "Boho",
  "Boho chic",
  "Coastal",
  "Coastal cowgirl",
  "Coquette",
  "Cottagecore",
  "Fairycore",
  "Dark academia",
  "Light academia",
  "Librarian",
  "Ivy league",
  "Classic",
  "Tailored",
  "Menswear",
  "Quiet luxury",
  "Old money",
  "Old Hollywood",
  "Corpcore",
  "Office siren",
  "French girl",
  "Parisian",
  "Mediterranean",
  "Tomato girl",
  "Nautical",
  "Resort",
  "Eclectic",
  "Maximalist",
  "Artsy",
  "Playful",
  "Editorial",
  "Glam",
  "Clubwear",
  "Rave",
  "Mob wife",
  "Minimalist",
  "Edgy minimalist",
  "Normcore",
  "Clean girl",
  "Modest",
  "Tomboy",
  "Grunge",
  "Soft grunge",
  "Preppy",
  "Preppy heritage",
  "Punk",
  "Rocker",
  "Rocker chic",
  "Rockabilly",
  "Pin-up",
  "Goth",
  "Dark romantic",
  "Dark feminine",
  "Romantic",
  "Soft romantic",
  "Soft girl",
  "Downtown girl",
  "Subversive basics",
  "Sporty",
  "Streetwear",
  "Western",
  "Western boho",
  "Equestrian",
  "Steampunk",
  "Avant-garde",
  "Basics",
];

export const AESTHETIC_ALIAS_MAP = {
  workwear: "Utility",
  newsboy: "Paperboy",
  biker: "Moto",
  barre: "Balletcore",
  basic: "Basics",
  egyptian: "Ancient Egypt",
  "mid-century": "Retro",
  "mid century": "Retro",
  "quiet lux": "Quiet luxury",
  "corp core": "Corpcore",
  "corporate core": "Corpcore",
  "old money aesthetic": "Old money",
  bohemian: "Boho",
};

export const PATTERN_OPTIONS = [
  "Abstract",
  "Animal print",
  "Argyle",
  "Camo",
  "Checkered",
  "Cheetah",
  "Colorblock",
  "Cow",
  "Croc",
  "Dalmatian",
  "Fawn/Deer",
  "Floral",
  "Geometric",
  "Gingham",
  "Giraffe",
  "Herringbone",
  "Houndstooth",
  "Jaguar",
  "Leopard",
  "Marble",
  "Ostrich",
  "Paisley",
  "Patchwork",
  "Pinstripe",
  "Plaid",
  "Polka dot",
  "Snakeskin",
  "Striped",
  "Tartan",
  "Tie-dye",
  "Tiger",
  "Toile",
  "Tortoiseshell",
  "Zebra",
];

export const SHADE_SUGGESTIONS_BY_FAMILY = {
  Orange: ["Apricot", "Burnt orange", "Coral", "Peach", "Rust", "Tangerine", "Terracotta"],
  Purple: ["Aubergine", "Lavender", "Lilac", "Mauve", "Mulberry", "Plum", "Violet"],
  Brown: [
    "Ash brown",
    "Bark",
    "Bittersweet",
    "Caramel",
    "Chestnut",
    "Chocolate",
    "Cinnamon",
    "Cocoa",
    "Cognac",
    "Dark roast",
    "Driftwood",
    "Espresso",
    "Hazelnut",
    "Mahogany",
    "Mocha",
    "Mushroom",
    "Pecan",
    "Sable",
    "Saddle brown",
    "Suede tan",
    "Taupe",
    "Toffee",
    "Umber",
    "Walnut",
  ],
  Red: ["Brick", "Burgundy", "Cherry", "Crimson", "Garnet", "Oxblood", "Wine"],
  Blue: ["Cerulean", "Cobalt", "Denim", "Navy", "Powder blue", "Slate blue", "Steel blue", "Teal"],
  Green: ["Avocado", "Chartreuse", "Emerald", "Eucalyptus", "Forest", "Moss", "Olive", "Pine", "Sage"],
  Pink: ["Blush", "Bubblegum", "Dusty rose", "Hot pink", "Magenta", "Rose"],
  Beige: ["Biscuit", "Camel", "Champagne", "Cream", "Ecru", "Honey", "Ivory", "Oatmeal", "Sand", "Stone"],
  Gray: ["Ash", "Charcoal", "Dove gray", "Graphite", "Greige", "Heather gray", "Pewter", "Slate gray", "Warm gray"],
  Black: ["Charcoal black", "Jet black", "Matte black", "Onyx", "Washed black"],
  White: ["Alabaster", "Chalk", "Crisp white", "Off-white", "Snow"],
  Yellow: ["Butter", "Canary", "Lemon", "Mustard", "Ochre", "Saffron"],
  Metallic: ["Antique brass", "Bronze", "Chrome", "Gold", "Pewter", "Rose gold", "Silver"],
};
