import crypto from "node:crypto";
import { formatGeminiError } from "./_gemini.js";

const VARIATION_DIRECTIONS = [
  "wide establishing editorial shot, moody practical lighting, subtle depth of field",
  "angled architectural perspective, warm rim light, rich environmental textures",
  "cinematic stage/location view with atmospheric haze, soft lens grain, natural shadows",
  "overhead/three-quarter set view, candid film photography, distinct background props",
];

function buildScenePrompt({ prompt, variation = 1 }) {
  const idx = Math.max(0, (Number(variation) || 1) - 1) % VARIATION_DIRECTIONS.length;
  const direction = VARIATION_DIRECTIONS[idx];
  const base = (prompt || "").trim() || "Editorial fashion photography location backdrop";

  return [
    base,
    "STRICT RULES: Generate an empty physical setting or location scene only.",
    "NO people, NO models, NO mannequins, NO clothing racks, NO floating garments, NO solid color fills, NO plain gradients, NO text or logos.",
    `Composition & variation #${Number(variation) || 1}: ${direction}.`,
  ].join(" ");
}

async function uploadDataUrlToImageKit(base64Data, mimeType, variation) {
  const privateKey = process.env.IMAGEKIT_PRIVATE_KEY;
  if (!privateKey) return null;

  const ext = mimeType?.includes("jpeg") || mimeType?.includes("jpg") ? "jpg" : "png";
  const fileName = `backdrop-v${variation}-${Date.now()}.${ext}`;
  const authHeader = `Basic ${Buffer.from(`${privateKey}:`).toString("base64")}`;

  const form = new FormData();
  form.append("file", `data:${mimeType || "image/png"};base64,${base64Data}`);
  form.append("fileName", fileName);
  form.append("folder", "/backdrops");

  const res = await fetch("https://upload.imagekit.io/api/v1/files/upload", {
    method: "POST",
    headers: { Authorization: authHeader },
    body: form,
  });

  if (!res.ok) return null;
  const json = await res.json();
  return json.url || null;
}

export default async function handler(req, res) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ error: "Method not allowed" });
  }

  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) {
    return res.status(500).json({ error: "GEMINI_API_KEY is not configured on the server" });
  }

  const body = typeof req.body === "string" ? JSON.parse(req.body || "{}") : req.body || {};
  const variation = Number(body.variation) || 1;
  const finalPrompt = buildScenePrompt({ prompt: body.prompt, variation });
  const model = process.env.GEMINI_IMAGE_MODEL || "gemini-3.1-flash-image";

  const endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
    model
  )}:generateContent`;

  try {
    const geminiRes = await fetch(endpoint, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-goog-api-key": apiKey,
      },
      body: JSON.stringify({
        contents: [
          {
            role: "user",
            parts: [{ text: finalPrompt }],
          },
        ],
        generationConfig: {
          responseModalities: ["IMAGE"],
          imageConfig: {
            aspectRatio: "4:5",
          },
        },
      }),
    });

    if (!geminiRes.ok) {
      const errText = await geminiRes.text();
      return res.status(geminiRes.status === 429 ? 429 : 502).json({
        error: formatGeminiError(geminiRes.status, errText, "Backdrop generation failed"),
      });
    }

    const payload = await geminiRes.json();
    const parts = payload?.candidates?.[0]?.content?.parts || [];
    const imagePart = parts.find((p) => p.inlineData?.data || p.inline_data?.data);
    const inline = imagePart?.inlineData || imagePart?.inline_data;

    if (!inline?.data) {
      return res.status(502).json({
        error: "No image returned by Gemini",
        requestId: crypto.randomUUID(),
      });
    }

    const mimeType = inline.mimeType || inline.mime_type || "image/png";
    const hostedUrl = await uploadDataUrlToImageKit(inline.data, mimeType, variation);
    const imageUrl = hostedUrl || `data:${mimeType};base64,${inline.data}`;

    return res.status(200).json({
      imageUrl,
      hosted: Boolean(hostedUrl),
      model,
      variation,
    });
  } catch (err) {
    return res.status(500).json({
      error: (err?.message || "Unexpected error generating backdrop").split("\n")[0].slice(0, 120),
    });
  }
}
