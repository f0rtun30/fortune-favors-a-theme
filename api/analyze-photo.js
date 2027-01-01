import { callGeminiJson } from "./_gemini.js";

const VALID_CATEGORIES = [
  "Tops",
  "Bottoms",
  "Dresses",
  "Jumpsuits",
  "Outerwear",
  "Shoes",
  "Bags",
  "Glasses",
  "Earrings",
  "Jewelry",
  "Miscellaneous",
];

const VALID_COLOR_FAMILIES = [
  "White",
  "Beige",
  "Pink",
  "Red",
  "Orange",
  "Yellow",
  "Green",
  "Blue",
  "Purple",
  "Brown",
  "Gray",
  "Black",
  "Metallic",
];

const NON_AESTHETIC_TAGS = new Set(
  [
    "Casual",
    "Dressy",
    "Night out",
    "Office",
    "Vacation",
    "Errands",
    "Comfy",
    "All day",
    "All-day walk",
    "Layer-friendly",
    "Travel-friendly",
    "Compact-carry",
    "Formal",
    "Everyday",
    "Workwear",
  ].map((t) => t.toLowerCase())
);

const SINGLE_ITEM_PROMPT = `Analyze this fashion/clothing piece image and return ONLY a JSON object with these exact keys:
- "name": concise, descriptive piece name in sentence case (e.g., "Silver metallic pleated mini skirt")
- "category": MUST be one of: ["Tops", "Bottoms", "Dresses", "Jumpsuits", "Outerwear", "Shoes", "Bags", "Glasses", "Earrings", "Jewelry", "Miscellaneous"]
- "color_family": MUST be one of: ["White", "Beige", "Pink", "Red", "Orange", "Yellow", "Green", "Blue", "Purple", "Brown", "Gray", "Black", "Metallic"] (map cream, ivory, ecru, oatmeal, sand to "Beige"; map silver, gold, bronze, chrome to "Metallic")
- "secondary_colors": array of 0 to 2 distinct additional color families from that exact same list (do NOT repeat "color_family" here; use for multi-color prints, trims, or accents)
- "color_name": accurate, specific shade name ONLY (do NOT include pattern words like "plaid" or "leopard" here—put those in "pattern"!) in sentence case linked to "color_family" and matching the visible "undertone" (do NOT repeat just the bare family name like "Orange", "Blue", or "Brown" unless truly plain, and avoid overly ornate gemstone names).
  * Pick the shade based on BOTH lightness AND warm/cool undertone across EVERY color family:
    - Browns: do NOT default every dark brown to "Espresso". Warm: "Chocolate", "Cocoa", "Mahogany", "Chestnut", "Cognac", "Cinnamon", "Caramel", "Toffee", "Walnut", "Pecan", "Hazelnut", "Saddle brown", "Burnt sienna", "Bronze brown". Cool/Neutral: "Espresso", "Dark roast", "Bittersweet", "Umber", "Sable", "Bark", "Taupe", "Mushroom", "Driftwood", "Ash brown", "Mocha", "Stone brown".
    - Reds: Warm: "Brick", "Tomato red", "Scarlet", "Rust red", "Coral red", "Vermilion". Cool/Neutral: "Cherry", "Crimson", "Ruby red", "Raspberry", "Garnet", "Burgundy", "Oxblood", "Wine", "Merlot".
    - Oranges: Warm: "Tangerine", "Amber", "Apricot", "Marigold", "Burnt orange", "Terracotta", "Copper orange". Cool/Neutral: "Soft coral", "Muted peach", "Dusty terracotta", "Cantaloupe".
    - Yellows: Warm: "Mustard", "Ochre", "Saffron", "Goldenrod", "Honey yellow", "Amber yellow". Cool/Neutral: "Lemon", "Canary", "Butter", "Pale yellow", "Chartreuse yellow".
    - Greens: Warm: "Olive", "Moss", "Avocado", "Chartreuse", "Army green", "Fern", "Khaki green". Cool/Neutral: "Pine", "Forest", "Emerald", "Jade", "Hunter green", "Sage", "Eucalyptus", "Seafoam", "Mint".
    - Blues: Warm: "Teal", "Peacock", "Turquoise", "Cerulean", "Petrol". Cool/Neutral: "Navy", "Midnight blue", "Cobalt", "Royal blue", "Slate blue", "Steel blue", "Powder blue", "Ice blue", "Chambray", "Denim blue", "Periwinkle".
    - Purples: Warm: "Orchid", "Magenta plum", "Mulberry", "Boysenberry", "Heather plum". Cool/Neutral: "Lavender", "Lilac", "Violet", "Iris", "Amethyst", "Aubergine", "Eggplant", "Mauve", "Dusty plum".
    - Pinks: Warm: "Coral pink", "Salmon", "Peach pink", "Flamingo", "Watermelon". Cool/Neutral: "Blush", "Baby pink", "Bubblegum", "Dusty rose", "Mauve pink", "Fuchsia", "Hot pink", "Berry pink", "Rose".
    - Beiges: Warm: "Camel", "Sand", "Honey", "Biscuit", "Champagne", "Buff", "Caramel cream". Cool/Neutral: "Ivory", "Cream", "Ecru", "Oatmeal", "Bone", "Stone", "Putty", "Greige".
    - Grays: Warm: "Warm gray", "Greige", "Pewter", "Mushroom gray", "Taupe gray". Cool/Neutral: "Charcoal", "Graphite", "Slate gray", "Ash", "Dove gray", "Heather gray", "Steel gray".
    - Blacks: Warm: "Soft black", "Warm black", "Faded black", "Espresso black". Cool/Neutral: "Jet black", "Matte black", "Onyx", "Ink black", "Blue-black", "Charcoal black".
    - Whites: Warm: "Warm white", "Ivory white", "Cream white", "Vanilla". Cool/Neutral: "Crisp white", "Bright white", "Snow", "Chalk", "Optic white", "Cool white".
    - Metallics: Warm: "Gold", "Rose gold", "Bronze", "Copper", "Antique brass", "Champagne gold". Cool/Neutral: "Silver", "Chrome", "Pewter", "Platinum", "Gunmetal", "Brushed nickel".
  * You are NOT limited to those examples—choose the most visually accurate everyday fashion shade name for this exact photo.
- "pattern": concise pattern/print name in sentence case (e.g., "Plaid", "Tartan", "Houndstooth", "Herringbone", "Checkered", "Gingham", "Argyle", "Striped", "Pinstripe", "Leopard", "Cheetah", "Jaguar", "Tiger", "Cow", "Dalmatian", "Giraffe", "Fawn/Deer", "Zebra", "Snakeskin", "Croc", "Ostrich", "Tortoiseshell", "Animal print", "Polka dot", "Floral", "Toile", "Paisley", "Patchwork", "Camo", "Tie-dye", "Colorblock", "Geometric", "Marble", "Abstract"). Return "" (empty string) if plain/unpatterned. Do NOT return "Solid".
- "undertone": MUST be one of: ["Cool", "Warm", "Neutral"]
- "aesthetics": array of 1 to 3 specific, accurate fashion aesthetics, subcultures, styles, vibes, or era tags (preferring 1-2 word labels, INCLUDING accurate style-focused compound tags like "Edgy minimalist", "Dark romantic", "Soft grunge", "Western boho", "Retro sporty", "Vintage preppy", "Modern vintage", "Preppy heritage", "Boho chic", "Coastal cowgirl", "Downtown girl", "Office siren", "Quiet luxury", "French girl", "Old Hollywood", "Mob wife", "Corpcore", "Dark feminine", "Subversive basics", "Cyber Y2K", "Soft romantic", "Soft girl", "Tomato girl"). Do NOT use color-temperature compound tags like "Warm minimalist" or "Cool minimalist". ONLY return ["Basics"] or [] for truly plain, unadorned staples like sheer tights, plain socks, basic camisoles, or underpieces with no distinctive silhouette, print, hardware, or era cue:
  * "Antique" = pre-1900 / earliest historical styles (only if clearly visible).
  * "Vintage" = pre-mid-century eras (before 1950s, e.g., "1910s", "Edwardian", "1920s", "1930s", "1940s", "WWII").
  * "Retro" = mid-century eras (1950s, 1960s, 1970s—pair with the decade when clear).
  * Decades (when visually distinct): "1910s", "1920s", "1930s", "1940s", "1950s", "1960s", "1970s", "1980s", "1990s", "2000s".
  * Broader vocabulary (pick from these OR use another accurate fashion aesthetic/compound tag when it fits better): "Ancient Egypt", "Heritage", "Paperboy", "Mod", "Indie", "Indie sleaze", "Whimsigoth", "Y2K", "Cyber Y2K", "Moto", "Balletcore", "Utility", "Utilitarian", "Gorpcore", "Granola", "Victorian", "Edwardian", "Steampunk", "Boho", "Boho chic", "Coastal", "Coastal cowgirl", "Coquette", "Cottagecore", "Fairycore", "Dark academia", "Light academia", "Librarian", "Ivy league", "Preppy", "Classic", "Tailored", "Menswear", "Quiet luxury", "Old money", "Old Hollywood", "Corpcore", "Office siren", "French girl", "Parisian", "Mediterranean", "Tomato girl", "Nautical", "Resort", "Eclectic", "Maximalist", "Artsy", "Playful", "Editorial", "Glam", "Clubwear", "Rave", "Mob wife", "Minimalist", "Edgy minimalist", "Normcore", "Clean girl", "Modest", "Tomboy", "Grunge", "Soft grunge", "Punk", "Rocker", "Rockabilly", "Pin-up", "Goth", "Dark romantic", "Dark feminine", "Romantic", "Soft romantic", "Soft girl", "Downtown girl", "Subversive basics", "Sporty", "Retro sporty", "Streetwear", "Western", "Western boho", "Equestrian", "Avant-garde", "Basics".
  STRICT NEGATIVE RULES:
  * NEVER put occasion or practicality tags in "aesthetics" ("Casual", "Dressy", "Night out", "Office", "Vacation", "Errands", "Comfy", "All day", "Layer-friendly", "Travel-friendly", "Compact-carry").
  * Do NOT use "Y2K" for 1950s–1970s/Retro silhouettes or "Whimsigoth" for crisp white/light pieces unless dark, celestial, or gothic cues are actually present.
  * Do NOT default berets, cloches, or pillbox hats to "Paperboy" when "1960s", "Mod", or "Retro" fits better.
  * Avoid empty single-word filler adjectives like "Statement", "Baddie", "Trendy", "Chic", "Edgy", "Bold", or "Cute" on their own (specific style-focused compound aesthetic labels like "Edgy minimalist" or "Rocker chic" ARE allowed when genuinely descriptive).
  * Do NOT use "Indie sleaze" as a generic catch-all for textured, rumpled, distressed, or casual pieces—reserve it only for unmistakably late-2000s/early-2010s party-grunge cues (e.g., shutter shades, slouchy skinny silhouettes, heavy flash/grunge styling).
  * Do NOT default dark, plaid, leather, suede, oversized, or distressed-looking pieces to "Grunge"—reserve "Grunge" strictly for unmistakable 90s flannel, heavily ripped/frayed, raw-hem, or layered alt-rock cues.
  * Do NOT use "Streetwear" as a default for casual, oversized, zippered, black, or boxy basics (including leather jackets, plain tees, or simple skirts)—reserve "Streetwear" strictly for unmistakable urban/skate/hip-hop cues (e.g., hoodies, graphic tees, cargo/track silhouettes, varsity/puffer styling, bold logos, or sneakerhead staples).
- "occasions": array of 0 to 4 matching tags chosen strictly from: ["Casual", "Dressy", "Night out", "Office", "Vacation", "Errands", "Comfy", "All day", "Layer-friendly", "Travel-friendly", "Compact-carry"]`;

const OUTFIT_REFERENCE_PROMPT = `You are a fashion editor decomposing a reference outfit or collage photo for closet matching.
Return ONLY valid JSON with this exact shape:
{
  "styleSummary": "One concise sentence describing the overall vibe, era, and styling.",
  "aesthetics": ["1 to 3 specific aesthetic, vibe, or era tags, e.g. Paperboy, 1930s, Vintage, Edgy minimalist, Dark romantic"],
  "seasons": ["Inferred seasons from Fall, Winter, Spring, Summer"],
  "pieces": [
    {
      "category": "Tops | Bottoms | Dresses | Jumpsuits | Outerwear | Shoes | Bags | Glasses | Earrings | Jewelry | Miscellaneous",
      "colorFamily": "Black | White | Gray | Beige | Brown | Red | Pink | Orange | Yellow | Green | Blue | Purple | Metallic",
      "secondaryColors": ["0 to 2 additional color families from the same list"],
      "colorName": "accurate undertone-aware shade description (e.g. Chocolate vs Espresso)",
      "query": "concise garment description"
    }
  ]
}
Rules:
- List every distinct garment or accessory visible in the photo as its own entry in "pieces".
- Do NOT collapse the whole look into one jacket or item.
- Apply era tags REGARDLESS of whether the pieces are modern recreations: use "Vintage" for pre-1950s eras (1910s–1940s, Edwardian, WWII), "Retro" for mid-century/1950s–1970s vibes, and "Antique" only for pre-1900 cues.
- Accurate style-focused compound aesthetic tags (e.g. "Edgy minimalist", "Western boho", "Dark romantic") are encouraged when they fit better than broad tags.
- Never put occasion or practicality tags (such as Casual, Dressy, Comfy, Layer-friendly, Compact-carry) in "aesthetics", and do not force "Y2K" or "Whimsigoth" onto retro/mid-century looks.
- Never invent items or categories that are not visible in the photo.
- Do NOT default to "Indie sleaze", "Grunge", or "Streetwear" unless unmistakable cues are present; prefer specific era, silhouette, or compound tags when those fit better.`;

const SUGGEST_AESTHETICS_PROMPT = `Suggest 4 to 6 distinct, specific, and accurate fashion aesthetic, subculture, style, or era tags for this piece image.
Return ONLY a JSON object with this exact shape:
{ "aesthetics": ["Tag 1", "Tag 2", "Tag 3", "Tag 4"] }
Rules:
- Use concise, recognizable fashion aesthetic, subculture, compound style, or era names in sentence case. You have a broad vocabulary—feel free to use specific style-focused compound labels (e.g. "Edgy minimalist", "Dark romantic", "Soft grunge", "Western boho", "Retro sporty", "Vintage preppy", "Modern vintage", "Preppy heritage", "Boho chic", "Coastal cowgirl", "Downtown girl", "Office siren", "Quiet luxury", "French girl", "Old Hollywood", "Mob wife", "Corpcore", "Dark feminine", "Subversive basics", "Soft romantic", "Tomato girl") as well as canonical terms ("Antique", "Vintage", "Retro", "1910s"–"2000s", "Victorian", "Edwardian", "Heritage", "Paperboy", "Mod", "Indie", "Indie sleaze", "Whimsigoth", "Y2K", "Cyber Y2K", "Moto", "Balletcore", "Utility", "Utilitarian", "Gorpcore", "Granola", "Boho", "Coastal", "Coquette", "Cottagecore", "Fairycore", "Dark academia", "Light academia", "Librarian", "Ivy league", "Classic", "Tailored", "Menswear", "Old money", "Parisian", "Mediterranean", "Nautical", "Eclectic", "Maximalist", "Artsy", "Playful", "Editorial", "Glam", "Clubwear", "Rave", "Grunge", "Minimalist", "Normcore", "Clean girl", "Modest", "Tomboy", "Preppy", "Punk", "Rocker", "Rockabilly", "Pin-up", "Goth", "Resort", "Romantic", "Soft girl", "Sporty", "Streetwear", "Western", "Equestrian", "Avant-garde", "Basics") or any other accurate fashion aesthetic.
- Apply era tags REGARDLESS of whether the item is a modern recreation: "Antique" = pre-1900, "Vintage" = pre-1950s, "Retro" = 1950s–1970s.
- Order from strongest visual match to more playful/adjacent styling fit.
- NEVER put occasion or practicality tags ("Casual", "Dressy", "Night out", "Office", "Vacation", "Errands", "Comfy", "All day", "Layer-friendly", "Travel-friendly", "Compact-carry", "Formal", "Everyday", "Workwear").
- Avoid empty single-word filler adjectives ("Statement", "Baddie", "Trendy", "Chic", "Edgy", "Bold", "Cute") on their own and avoid color-temperature compounds like "Warm minimalist". Style-focused compound aesthetic tags like "Edgy minimalist" or "Rocker chic" ARE encouraged when visually supported.
- Do NOT default dark, leather, plaid, oversized, or textured pieces to "Grunge" unless unmistakable 90s flannel, ripped/frayed, or raw-hem cues are present.
- Do NOT default casual, boxy, zippered, or neutral pieces to "Streetwear" unless unmistakable urban/skate/graphic/hoodie/track/cargo cues are present.
- Do NOT repeat any tags already assigned to this item.`;

const COMPARE_SET_MATCH_PROMPT = `You are a fashion archivist checking whether a target garment/accessory and one or more candidate pieces visually belong to the SAME matching coordinated set (e.g., same fabric, dye lot, print, weave, sheen, trim, hardware, or matching co-ord styling).
Inspect every image carefully—do NOT rely only on color family name.
Return ONLY valid JSON with this exact shape:
{
  "matches": [
    {
      "id": "exact candidate id from the prompt",
      "isMatch": true,
      "confidence": 0.0,
      "reason": "very short 3-7 word visual reason (e.g. 'Matching burgundy tweed and gold buttons')"
    }
  ]
}
Rules:
- Compare fabric texture/weave, print/pattern scale and colors, exact dye shade, sheen/finish, lace/trim/piping, buttons/zippers/hardware, and silhouette pairing.
- Only set "isMatch": true when the pieces genuinely look like they could be sold together as a matching set or clearly coordinate as a deliberate pair (confidence >= 0.65).
- Two plain black basics or unrelated items in the same broad color family are NOT a matching set—set "isMatch": false.
- Include an entry for EVERY candidate id listed.`;

function sanitizeColorFamily(raw) {
  if (!raw || typeof raw !== "string") return "";
  const hit = VALID_COLOR_FAMILIES.find((c) => c.toLowerCase() === raw.trim().toLowerCase());
  return hit || "";
}

function sanitizeAesthetics(rawList, maxCount = 3, excludeList = []) {
  if (!Array.isArray(rawList)) return [];
  const seen = new Set(
    (Array.isArray(excludeList) ? excludeList : [])
      .map((t) => String(t || "").trim().toLowerCase())
      .filter(Boolean)
  );
  const result = [];
  for (const entry of rawList) {
    let clean = String(entry || "").trim();
    if (!clean) continue;
    if (clean.toLowerCase() === "bohemian") clean = "Boho";
    if (/^(corporate\s*core|corp\s*core)$/i.test(clean)) clean = "Corpcore";
    const lower = clean.toLowerCase();
    if (NON_AESTHETIC_TAGS.has(lower) || seen.has(lower)) continue;
    seen.add(lower);
    result.push(clean);
    if (result.length >= maxCount) break;
  }
  return result;
}

function normalizeAnalysisPayload(parsed, mode, excludeAesthetics = []) {
  if (!parsed || typeof parsed !== "object") return {};

  if (mode === "suggest_aesthetics") {
    return {
      aesthetics: sanitizeAesthetics(parsed.aesthetics, 6, excludeAesthetics),
    };
  }

  if (mode === "outfit_reference") {
    const pieces = Array.isArray(parsed.pieces)
      ? parsed.pieces.map((p) => {
          const primary = sanitizeColorFamily(p?.colorFamily || p?.color_family);
          const secondaries = Array.from(
            new Set(
              (Array.isArray(p?.secondaryColors) ? p.secondaryColors : p?.secondary_colors || [])
                .map(sanitizeColorFamily)
                .filter((c) => c && c !== primary)
            )
          ).slice(0, 2);
          return {
            ...p,
            category: VALID_CATEGORIES.includes(p?.category) ? p.category : "Tops",
            colorFamily: primary,
            secondaryColors: secondaries,
          };
        })
      : [];
    return {
      ...parsed,
      aesthetics: sanitizeAesthetics(parsed.aesthetics),
      pieces,
    };
  }

  const primary = sanitizeColorFamily(parsed.color_family);
  const secondaryColors = Array.from(
    new Set(
      (Array.isArray(parsed.secondary_colors) ? parsed.secondary_colors : [])
        .map(sanitizeColorFamily)
        .filter((c) => c && c !== primary)
    )
  ).slice(0, 2);

  return {
    ...parsed,
    category: VALID_CATEGORIES.includes(parsed.category) ? parsed.category : parsed.category,
    color_family: primary || parsed.color_family,
    secondary_colors: secondaryColors,
    pattern: (() => {
      const p = typeof parsed.pattern === "string" ? parsed.pattern.trim() : "";
      if (/^(solid|plain|none)$/i.test(p)) return "";
      if (/^(fawn|deer|bambi)(\s*\/\s*(fawn|deer|bambi))?(\s+print)?$/i.test(p)) return "Fawn/Deer";
      if (/^snow\s+leopard(\s+print)?$/i.test(p)) return "Leopard";
      return p;
    })(),
    aesthetics: sanitizeAesthetics(parsed.aesthetics),
  };
}

function formatCorrectionGuidance(summary) {
  if (!summary || typeof summary !== "object") return "";
  const lines = [];
  const fmtSwaps = (list) =>
    Array.isArray(list)
      ? list
          .filter((s) => s?.from && s?.to)
          .slice(0, 5)
          .map((s) => `"${s.from}" → "${s.to}"${s.count > 1 ? ` (${s.count}x)` : ""}`)
          .join(", ")
      : "";
  const fmtTags = (list) =>
    Array.isArray(list)
      ? list
          .filter((t) => t?.tag)
          .slice(0, 6)
          .map((t) => `"${t.tag}"${t.count > 1 ? ` (${t.count}x)` : ""}`)
          .join(", ")
      : "";

  const catSwaps = fmtSwaps(summary.categorySwaps);
  if (catSwaps) lines.push(`- Category fixes: ${catSwaps}`);
  const colorSwaps = fmtSwaps(summary.colorSwaps);
  if (colorSwaps) lines.push(`- Primary color fixes: ${colorSwaps}`);
  const undertoneSwaps = fmtSwaps(summary.undertoneSwaps);
  if (undertoneSwaps) lines.push(`- Undertone fixes: ${undertoneSwaps}`);
  const aesRemoved = fmtTags(summary.aestheticsRemoved);
  if (aesRemoved) lines.push(`- Aesthetics user often removes: ${aesRemoved}`);
  const aesAdded = fmtTags(summary.aestheticsAdded);
  if (aesAdded) lines.push(`- Aesthetics user often adds: ${aesAdded}`);
  const occRemoved = fmtTags(summary.occasionsRemoved);
  if (occRemoved) lines.push(`- Occasion/practicality tags user often removes: ${occRemoved}`);
  const occAdded = fmtTags(summary.occasionsAdded);
  if (occAdded) lines.push(`- Occasion/practicality tags user often adds: ${occAdded}`);

  if (!lines.length) return "";
  return `\nRecent user corrections (apply ONLY when visually supported—do not force if clearly inaccurate for this photo):\n${lines.join("\n")}`;
}

async function fetchImageInlineData(url) {
  const imgRes = await fetch(url);
  if (!imgRes.ok) throw new Error("Could not read image from URL");
  const mimeType = (imgRes.headers.get("content-type") || "image/jpeg").split(";")[0];
  const buffer = await imgRes.arrayBuffer();
  return {
    inlineData: {
      mimeType,
      data: Buffer.from(buffer).toString("base64"),
    },
  };
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res
      .status(500)
      .json({ error: "Missing GEMINI_API_KEY on server" });
  }

  const {
    imageUrl,
    mode = "single_item",
    tasteProfile = null,
    paletteGuidance = "",
    correctionSummary = null,
    existingTags = [],
    itemContext = null,
    targetName = "",
    candidates = [],
    missingFields = [],
  } = req.body || {};
  if (!imageUrl) {
    return res.status(400).json({ error: "Missing imageUrl" });
  }

  try {
    if (mode === "compare_set_match") {
      const validCandidates = (Array.isArray(candidates) ? candidates : [])
        .filter((c) => c?.id && c?.imageUrl)
        .slice(0, 4);
      if (!validCandidates.length) {
        return res.status(200).json({ matches: [] });
      }
      const targetPart = await fetchImageInlineData(imageUrl);
      const loadedCandidates = [];
      for (const cand of validCandidates) {
        try {
          const part = await fetchImageInlineData(cand.imageUrl);
          loadedCandidates.push({ ...cand, part });
        } catch {
          // Skip unreadable candidate image
        }
      }
      if (!loadedCandidates.length) {
        return res.status(200).json({ matches: [] });
      }
      const parts = [
        { text: COMPARE_SET_MATCH_PROMPT },
        { text: `TARGET PIECE${targetName ? ` ("${targetName}")` : ""}:` },
        targetPart,
      ];
      loadedCandidates.forEach((cand, idx) => {
        parts.push({
          text: `CANDIDATE ${idx + 1} — id: "${cand.id}"${cand.category ? ` | category: ${cand.category}` : ""}${cand.name ? ` | name: "${cand.name}"` : ""}:`,
        });
        parts.push(cand.part);
      });

      const aiRes = await callGeminiJson({ apiKey, parts, temperature: 0.2 });
      if (!aiRes.ok) {
        return res.status(aiRes.status).json({ error: aiRes.error });
      }
      const rawMatches = Array.isArray(aiRes.data?.matches) ? aiRes.data.matches : [];
      const matches = rawMatches
        .filter((m) => m && m.id)
        .map((m) => ({
          id: String(m.id),
          isMatch: Boolean(m.isMatch),
          confidence: Number.isFinite(Number(m.confidence)) ? Number(m.confidence) : 0,
          reason: String(m.reason || "").trim(),
        }));
      return res.status(200).json({ matches });
    }

    if (mode === "fill_blanks") {
      const allowed = new Set(["pattern", "undertone", "color_name"]);
      const requested = (Array.isArray(missingFields) ? missingFields : []).filter((f) => allowed.has(f));
      if (!requested.length) {
        return res.status(200).json({});
      }
      const targetPart = await fetchImageInlineData(imageUrl);
      const specLines = [];
      if (requested.includes("pattern")) {
        specLines.push(
          '- "pattern": concise pattern/print name in sentence case (e.g., "Plaid", "Tartan", "Houndstooth", "Herringbone", "Checkered", "Gingham", "Argyle", "Striped", "Pinstripe", "Leopard", "Cheetah", "Jaguar", "Tiger", "Cow", "Dalmatian", "Giraffe", "Fawn/Deer", "Zebra", "Snakeskin", "Croc", "Ostrich", "Tortoiseshell", "Animal print", "Polka dot", "Floral", "Toile", "Paisley", "Patchwork", "Camo", "Tie-dye", "Colorblock", "Geometric", "Marble", "Abstract"). Return "" (empty string) if plain/unpatterned. Do NOT return "Solid".'
        );
      }
      if (requested.includes("undertone")) {
        specLines.push('- "undertone": MUST be one of ["Cool", "Warm", "Neutral"]');
      }
      if (requested.includes("color_name")) {
        specLines.push(
          '- "color_name": accurate, undertone-aware shade name ONLY in sentence case (NO pattern words like "plaid" or "leopard"). Do NOT default every dark brown to "Espresso"—use warm shades (Chocolate, Cocoa, Mahogany, Chestnut, Cognac, Cinnamon, Caramel, Toffee, Walnut) when reddish/golden, and cool/neutral shades (Espresso, Umber, Sable, Bark, Taupe, Mushroom, Driftwood, Mocha) when ash/gray-leaning. Apply the same warm vs cool nuance to all other color families.'
        );
      }
      const ctx = itemContext && typeof itemContext === "object"
        ? [
            itemContext.name && `Name: ${itemContext.name}`,
            itemContext.category && `Category: ${itemContext.category}`,
            itemContext.color_family && `Color family: ${itemContext.color_family}`,
            itemContext.undertone && `Undertone: ${itemContext.undertone}`,
          ].filter(Boolean).join(" | ")
        : "";
      const fillPrompt = `Inspect this fashion piece photo and fill ONLY the requested missing JSON fields. Return ONLY valid JSON with these exact keys:\n${specLines.join("\n")}${ctx ? `\nKnown details: ${ctx}.` : ""}`;
      const aiRes = await callGeminiJson({
        apiKey,
        parts: [{ text: fillPrompt }, targetPart],
        temperature: 0.2,
      });
      if (!aiRes.ok) {
        return res.status(aiRes.status).json({ error: aiRes.error });
      }
      const parsed = aiRes.data || {};
      const out = {};
      if (requested.includes("pattern") && typeof parsed.pattern === "string") {
        const cleanPat = parsed.pattern.trim();
        out.pattern = /^(solid|plain|none)$/i.test(cleanPat) ? "" : cleanPat;
      }
      if (requested.includes("undertone") && ["Cool", "Warm", "Neutral"].includes(parsed.undertone)) {
        out.undertone = parsed.undertone;
      }
      if (requested.includes("color_name") && typeof parsed.color_name === "string" && parsed.color_name.trim()) {
        out.color_name = parsed.color_name.trim();
      }
      return res.status(200).json(out);
    }

    const targetInlinePart = await fetchImageInlineData(imageUrl);
    const contentType = targetInlinePart.inlineData.mimeType;
    const base64Data = targetInlinePart.inlineData.data;

    const isOutfitRef = mode === "outfit_reference";
    const isSuggestAesthetics = mode === "suggest_aesthetics";
    const tasteNote = tasteProfile?.topAesthetics?.length
      ? `\nCloset context (use only when visually supported): ${tasteProfile.topAesthetics.join(", ")}.`
      : "";
    const paletteNote = !isSuggestAesthetics && paletteGuidance ? `\nPalette guidance: ${paletteGuidance}` : "";
    const correctionNote = formatCorrectionGuidance(correctionSummary);
    const cleanExisting = Array.isArray(existingTags)
      ? existingTags.map((t) => String(t || "").trim()).filter(Boolean)
      : [];
    const existingNote =
      isSuggestAesthetics && cleanExisting.length
        ? `\nAlready assigned tags (do NOT repeat these; suggest fresh alternatives): ${cleanExisting.join(", ")}.`
        : "";
    const contextParts =
      isSuggestAesthetics && itemContext && typeof itemContext === "object"
        ? [
            itemContext.name && `Name: ${itemContext.name}`,
            itemContext.category && `Category: ${itemContext.category}`,
            itemContext.color_name && `Shade: ${itemContext.color_name}`,
            itemContext.color_family && `Color family: ${itemContext.color_family}`,
          ].filter(Boolean)
        : [];
    const contextNote = contextParts.length ? `\nKnown item details: ${contextParts.join(" | ")}.` : "";
    const basePrompt = isSuggestAesthetics
      ? SUGGEST_AESTHETICS_PROMPT
      : isOutfitRef
      ? OUTFIT_REFERENCE_PROMPT
      : SINGLE_ITEM_PROMPT;
    const prompt = basePrompt + contextNote + existingNote + tasteNote + paletteNote + correctionNote;

    const aiRes = await callGeminiJson({
      apiKey,
      parts: [
        { text: prompt },
        {
          inlineData: {
            mimeType: contentType,
            data: base64Data,
          },
        },
      ],
      temperature: isSuggestAesthetics ? 0.45 : 0.2,
    });
    if (!aiRes.ok) {
      return res.status(aiRes.status).json({ error: aiRes.error });
    }
    return res.status(200).json(normalizeAnalysisPayload(aiRes.data, mode, cleanExisting));
  } catch (err) {
    return res.status(500).json({ error: err.message || "Unexpected server error" });
  }
}
