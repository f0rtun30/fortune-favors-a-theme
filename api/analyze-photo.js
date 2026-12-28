export default async function handler(req, res) {
  if (req.method !== "POST") {
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "Missing GEMINI_API_KEY in Vercel" });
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
    const contentType = imgRes.headers.get("content-type") || "image/jpeg";
    const buffer = await imgRes.arrayBuffer();
    const base64Data = Buffer.from(buffer).toString("base64");

    // 2. Ask Gemini to analyze the clothing item and return strict JSON
    const prompt = `Analyze this fashion/clothing item image and return ONLY a JSON object with these exact keys:
- "name": concise, descriptive item name in sentence case (e.g., "Silver metallic pleated mini skirt")
- "category": MUST be one of: ["Tops", "Bottoms", "Dresses", "Jumpsuits", "Outerwear", "Shoes", "Bags", "Glasses", "Accessories"]
- "color_name": specific color name in sentence case (e.g., "Pewter", "Plum", "Cognac")
- "undertone": MUST be one of: ["Cool", "Warm", "Neutral"]
- "aesthetics": array of 1 to 3 short aesthetic tags (e.g., ["Y2K", "Western", "Cybergrime", "Preppy", "Mod", "Whimsigoth", "Moto"])`;

    const geminiRes = await fetch(
      `https://generativelanguage.googleapis.com/v1beta/models/gemini-2.5-flash:generateContent?key=${apiKey}`,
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
                    mimeType: contentType.split(";")[0],
                    data: base64Data,
                  },
                },
              ],
            },
          ],
          generationConfig: {
            responseMimeType: "application/json",
          },
        }),
      }
    );

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      return res.status(502).json({ error: "Analysis failed", details: errText });
    }

    const result = await geminiRes.json();
    const rawText = result?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
    const parsed = JSON.parse(rawText);

    return res.status(200).json(parsed);
  } catch (err) {
    return res.status(500).json({ error: err.message || "Unexpected server error" });
  }
}
