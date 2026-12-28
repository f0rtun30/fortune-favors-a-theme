export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "Missing GEMINI_API_KEY in Vercel environment variables" });
  }

  const { imageUrl } = req.body || {};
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

    // 2. Ask Gemini to analyze the piece and return strict JSON
    const prompt = `Analyze this fashion/clothing piece image and return ONLY a JSON object with these exact keys:
- "name": concise, descriptive piece name in sentence case (e.g., "Silver metallic pleated mini skirt")
- "category": MUST be one of: ["Tops", "Bottoms", "Dresses", "Jumpsuits", "Outerwear", "Shoes", "Bags", "Glasses", "Accessories"]
- "color_family": MUST be one of: ["White", "Beige", "Pink", "Red", "Orange", "Yellow", "Green", "Blue", "Purple", "Brown", "Gray", "Black", "Metallic"] (map cream, ivory, ecru, oatmeal, sand to "Beige"; map silver, gold, bronze, chrome to "Metallic")
- "color_name": specific, familiar fashion color name in sentence case (e.g., "Violet", "Espresso", "Pewter", "Plum", "Cream", "Burgundy"). Avoid overly ornate gemstone names.
- "undertone": MUST be one of: ["Cool", "Warm", "Neutral"]
- "aesthetics": array of 1 to 3 recognized, Pinterest-searchable fashion subcultures or style eras (e.g., ["Y2K", "Mob Wife", "Indie Sleaze", "Western", "Cybergrime", "Preppy", "Mod", "Whimsigoth", "Moto", "Grunge", "Coquette", "Bohemian"]). Do NOT use generic adjectives or vague labels like "Statement", "Baddie", "Trendy", "Chic", "Edgy", "Bold", or "Cute".
- "occasions": array of 0 to 3 matching tags chosen strictly from: ["Casual", "Dressy", "All-day standing", "Small bag", "Closed-toe", "Comfy"] (only include "Closed-toe" for closed-toe shoes; only include "All-day standing" for comfortable shoes/flats/sneakers/boots; only include "Small bag" for compact bags/clutches/crossbodies; use "Casual", "Dressy", and/or "Comfy" for clothing as appropriate)`;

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
