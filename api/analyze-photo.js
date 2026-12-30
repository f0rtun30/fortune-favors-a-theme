const SINGLE_ITEM_PROMPT = `Analyze this fashion/clothing piece image and return ONLY a JSON object with these exact keys:
- "name": concise, descriptive piece name in sentence case (e.g., "Silver metallic pleated mini skirt")
- "category": MUST be one of: ["Tops", "Bottoms", "Dresses", "Jumpsuits", "Outerwear", "Shoes", "Bags", "Glasses", "Earrings", "Jewelry", "Miscellaneous"]
- "color_family": MUST be one of: ["White", "Beige", "Pink", "Red", "Orange", "Yellow", "Green", "Blue", "Purple", "Brown", "Gray", "Black", "Metallic"] (map cream, ivory, ecru, oatmeal, sand to "Beige"; map silver, gold, bronze, chrome to "Metallic")
- "color_name": specific, familiar fashion color name in sentence case (e.g., "Violet", "Espresso", "Pewter", "Plum", "Cream", "Burgundy"). Avoid overly ornate gemstone names.
- "undertone": MUST be one of: ["Cool", "Warm", "Neutral"]
- "aesthetics": array of 1 to 3 recognized fashion subcultures or style eras (e.g., ["Ancient Egypt", "1910s", "Edwardian", "1920s", "1930s", "1940s", "WWII", "Heritage", "Vintage", "Paperboy", "Indie sleaze", "Whimsigoth", "Y2K", "Moto", "Balletcore"]). Do NOT use generic adjectives or vague labels like "Statement", "Baddie", "Trendy", "Chic", "Edgy", "Bold", or "Cute".
- "occasions": array of 0 to 3 matching tags chosen strictly from: ["Casual", "Dressy", "All day", "Comfy", "Layer-friendly", "Travel-friendly", "Compact-carry"]`;

const OUTFIT_REFERENCE_PROMPT = `You are a fashion editor decomposing a reference outfit or collage photo for closet matching.
Return ONLY valid JSON with this exact shape:
{
  "styleSummary": "One concise sentence describing the overall vibe, era, and styling.",
  "aesthetics": ["1 to 3 specific aesthetic or era tags, e.g. Paperboy, 1930s, Vintage, Indie sleaze, Whimsigoth"],
  "seasons": ["Inferred seasons from Fall, Winter, Spring, Summer"],
  "pieces": [
    {
      "category": "Tops | Bottoms | Dresses | Jumpsuits | Outerwear | Shoes | Bags | Glasses | Earrings | Jewelry | Miscellaneous",
      "colorFamily": "Black | White | Gray | Beige | Brown | Red | Pink | Orange | Yellow | Green | Blue | Purple | Metallic",
      "colorName": "short shade description",
      "query": "concise garment description"
    }
  ]
}
Rules:
- List every distinct garment or accessory visible in the photo as its own entry in "pieces".
- Do NOT collapse the whole look into one jacket or item.
- Prefer era/decade and subculture tags (e.g., Ancient Egypt, 1910s, Edwardian, 1920s, 1930s, 1940s, WWII, Heritage, Vintage, Paperboy, Indie sleaze, Whimsigoth) over generic defaults when visual cues support them.
- Never invent items or categories that are not visible in the photo.`;

export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res
      .status(500)
      .json({ error: "Missing GEMINI_API_KEY in Vercel environment variables" });
  }

  const { imageUrl, mode = "single_item", tasteProfile = null } = req.body || {};
  if (!imageUrl) {
    return res.status(400).json({ error: "Missing imageUrl" });
  }

  try {
    // 1. Download the image and convert it to base64
    const imgRes = await fetch(imageUrl);
    if (!imgRes.ok) {
      return res.status(400).json({ error: "Could not read image from URL" });
    }
    const contentType = (imgRes.headers.get("content-type") || "image/jpeg").split(";")[0];
    const buffer = await imgRes.arrayBuffer();
    const base64Data = Buffer.from(buffer).toString("base64");

    // 2. Pick the prompt based on mode
    const isOutfitRef = mode === "outfit_reference";
    const tasteNote = tasteProfile?.topAesthetics?.length
      ? `\nCloset context (use only when visually supported): ${tasteProfile.topAesthetics.join(", ")}.`
      : "";
    const prompt = (isOutfitRef ? OUTFIT_REFERENCE_PROMPT : SINGLE_ITEM_PROMPT) + tasteNote;

    // 3. Ask Gemini to analyze the image and return strict JSON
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
            temperature: 0.2,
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

    return res.status(200).json(parsed);
  } catch (err) {
    return res.status(500).json({ error: err.message || "Unexpected server error" });
  }
}
