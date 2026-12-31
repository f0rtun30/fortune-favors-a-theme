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
- "color_name": specific shade name in sentence case (e.g., "Bright orange", "Coral", "Peach", "Tangerine", "Rust", "Lilac", "Espresso", "Pewter", "Burgundy"). MUST be more specific than "color_family"—do NOT just repeat the bare family name like "Orange", "Blue", or "Purple" unless truly plain. Avoid overly ornate gemstone names.
- "undertone": MUST be one of: ["Cool", "Warm", "Neutral"]
- "aesthetics": array of 1 to 3 recognized fashion subcultures, styles, vibes, or era tags using this exact scale REGARDLESS of whether the item is a modern recreation (ONLY return ["Basics"] or [] for truly plain, unadorned staples like sheer tights, plain socks, basic camisoles, or underpieces with no distinctive silhouette, print, hardware, or era cue):
  * "Antique" = pre-1900 / earliest historical styles (only if clearly visible).
  * "Vintage" = pre-mid-century eras (before 1950s, e.g., "1910s", "Edwardian", "1920s", "1930s", "1940s", "WWII").
  * "Retro" = mid-century eras (1950s, 1960s, 1970s—pair with the decade when clear).
  * Decades (when visually distinct): "1910s", "1920s", "1930s", "1940s", "1950s", "1960s", "1970s", "1980s", "1990s", "2000s".
  * Subcultures/styles: "Heritage", "Paperboy", "Mod", "Indie sleaze", "Whimsigoth", "Y2K", "Moto", "Balletcore", "Utility", "Victorian", "Edwardian", "Boho", "Coastal", "Coquette", "Cottagecore", "Dark academia", "Light academia", "Eclectic", "Grunge", "Minimalist", "Old money", "Preppy", "Punk", "Resort", "Romantic", "Sporty", "Streetwear", "Western", "Avant-garde", "Basics".
  STRICT NEGATIVE RULES:
  * NEVER put occasion or practicality tags in "aesthetics" ("Casual", "Dressy", "Night out", "Office", "Vacation", "Errands", "Comfy", "All day", "Layer-friendly", "Travel-friendly", "Compact-carry").
  * Do NOT use "Y2K" for 1950s–1970s/Retro silhouettes or "Whimsigoth" for crisp white/light pieces unless dark, celestial, or gothic cues are actually present.
  * Do NOT default berets, cloches, or pillbox hats to "Paperboy" when "1960s", "Mod", or "Retro" fits better.
  * Avoid vague adjectives like "Statement", "Baddie", "Trendy", "Chic", "Edgy", "Bold", or "Cute".
  * Do NOT use "Indie sleaze" as a generic catch-all for textured, rumpled, distressed, or casual pieces—reserve it only for unmistakably late-2000s/early-2010s party-grunge cues (e.g., shutter shades, slouchy skinny silhouettes, heavy flash/grunge styling).
- "occasions": array of 0 to 4 matching tags chosen strictly from: ["Casual", "Dressy", "Night out", "Office", "Vacation", "Errands", "Comfy", "All day", "Layer-friendly", "Travel-friendly", "Compact-carry"]`;

const OUTFIT_REFERENCE_PROMPT = `You are a fashion editor decomposing a reference outfit or collage photo for closet matching.
Return ONLY valid JSON with this exact shape:
{
  "styleSummary": "One concise sentence describing the overall vibe, era, and styling.",
  "aesthetics": ["1 to 3 specific aesthetic, vibe, or era tags, e.g. Paperboy, 1930s, Vintage, Indie sleaze, Whimsigoth"],
  "seasons": ["Inferred seasons from Fall, Winter, Spring, Summer"],
  "pieces": [
    {
      "category": "Tops | Bottoms | Dresses | Jumpsuits | Outerwear | Shoes | Bags | Glasses | Earrings | Jewelry | Miscellaneous",
      "colorFamily": "Black | White | Gray | Beige | Brown | Red | Pink | Orange | Yellow | Green | Blue | Purple | Metallic",
      "secondaryColors": ["0 to 2 additional color families from the same list"],
      "colorName": "short shade description",
      "query": "concise garment description"
    }
  ]
}
Rules:
- List every distinct garment or accessory visible in the photo as its own entry in "pieces".
- Do NOT collapse the whole look into one jacket or item.
- Apply era tags REGARDLESS of whether the pieces are modern recreations: use "Vintage" for pre-1950s eras (1910s–1940s, Edwardian, WWII), "Retro" for mid-century/1950s–1970s vibes, and "Antique" only for pre-1900 cues.
- Never put occasion or practicality tags (such as Casual, Dressy, Comfy, Layer-friendly, Compact-carry) in "aesthetics", and do not force "Y2K" or "Whimsigoth" onto retro/mid-century looks.
- Never invent items or categories that are not visible in the photo.
- Do NOT default to "Indie sleaze" unless clear late-2000s/early-2010s party-grunge cues are present; prefer era/decade tags ("Vintage", "Retro", "1950s", "1960s", etc.) when those fit better.`;

const SUGGEST_AESTHETICS_PROMPT = `Suggest 4 to 6 distinct, relevant fashion aesthetic, subculture, style, or era tags for this piece image.
Return ONLY a JSON object with this exact shape:
{ "aesthetics": ["Tag 1", "Tag 2", "Tag 3", "Tag 4"] }
Rules:
- Use concise, recognizable fashion aesthetic, subculture, or era names in sentence case (preferring canonical terms like "Antique", "Vintage", "Retro", "1910s"–"2000s", "Victorian", "Edwardian", "Heritage", "Paperboy", "Mod", "Indie sleaze", "Whimsigoth", "Y2K", "Moto", "Balletcore", "Utility", "Boho", "Coastal", "Coquette", "Cottagecore", "Dark academia", "Light academia", "Eclectic", "Grunge", "Minimalist", "Old money", "Preppy", "Punk", "Resort", "Romantic", "Sporty", "Streetwear", "Western", "Avant-garde", "Basics" — and you may include other accurate fashion aesthetics/micro-trends when visually supported).
- Apply era tags REGARDLESS of whether the item is a modern recreation: "Antique" = pre-1900, "Vintage" = pre-1950s, "Retro" = 1950s–1970s.
- Order from strongest visual match to more playful/adjacent styling fit.
- NEVER put occasion or practicality tags ("Casual", "Dressy", "Night out", "Office", "Vacation", "Errands", "Comfy", "All day", "Layer-friendly", "Travel-friendly", "Compact-carry", "Formal", "Everyday", "Workwear").
- Avoid vague filler adjectives ("Statement", "Baddie", "Trendy", "Chic", "Edgy", "Bold", "Cute").
- Do NOT repeat any tags already assigned to this item.`;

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
    const clean = String(entry || "").trim();
    if (!clean) continue;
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
  } = req.body || {};
  if (!imageUrl) {
    return res.status(400).json({ error: "Missing imageUrl" });
  }

  try {
    const imgRes = await fetch(imageUrl);
    if (!imgRes.ok) {
      return res.status(400).json({ error: "Could not read image from URL" });
    }
    const contentType = (imgRes.headers.get("content-type") || "image/jpeg").split(";")[0];
    const buffer = await imgRes.arrayBuffer();
    const base64Data = Buffer.from(buffer).toString("base64");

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

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-3.5-flash-lite:generateContent?key=${apiKey}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          contents: [
            {
              parts: [
                { text: prompt },
                {
                  inlineData: {
                    mimeType: contentType,
                    data: base64Data,
                  },
                },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: "application/json",
            temperature: isSuggestAesthetics ? 0.45 : 0.2,
          },
        }),
      }
    );

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      return res.status(502).json({
        error: `Gemini error (${geminiRes.status})`,
        details: errText,
      });
    }

    const result = await geminiRes.json();
    let rawText = result?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
    rawText = rawText.replace(/```json\s*/gi, "").replace(/```/g, "").trim();
    const parsed = JSON.parse(rawText);

    return res.status(200).json(normalizeAnalysisPayload(parsed, mode, cleanExisting));
  } catch (err) {
    return res.status(500).json({ error: err.message || "Unexpected server error" });
  }
}
