export function formatGeminiError(status, rawText = "", fallbackLabel = "Analysis service error") {
  try {
    const parsed = JSON.parse(rawText);
    const errObj = parsed?.error || {};
    const msg = String(errObj.message || "").trim();
    if (status === 429 || errObj.status === "RESOURCE_EXHAUSTED") {
      const retryDetail = Array.isArray(errObj.details)
        ? errObj.details.find((d) => d?.retryDelay)?.retryDelay
        : "";
      const inlineMatch = msg.match(/retry in\s+([\d.]+)\s*s/i);
      const secs = retryDetail
        ? Math.max(1, Math.ceil(parseFloat(retryDetail)))
        : inlineMatch
        ? Math.max(1, Math.ceil(parseFloat(inlineMatch[1])))
        : null;
      return secs
        ? `Rate limit reached — please wait ~${secs}s and try again.`
        : "Rate limit reached — please wait a few seconds and try again.";
    }
    if (msg) {
      const firstLine = msg.split("\n")[0].trim();
      return firstLine.length > 120 ? `${firstLine.slice(0, 117)}...` : firstLine;
    }
  } catch {
    // Fall through to generic status message
  }
  if (status === 429) {
    return "Rate limit reached — please wait a few seconds and try again.";
  }
  return `${fallbackLabel} (${status}). Please try again.`;
}

export function extractGeminiJson(result) {
  let rawText = result?.candidates?.[0]?.content?.parts?.[0]?.text || "{}";
  rawText = rawText.replace(/```json\s*/gi, "").replace(/```/g, "").trim();
  return JSON.parse(rawText);
}

export async function callGeminiJson({
  apiKey,
  parts,
  temperature = 0.2,
  model = "gemini-3.5-flash-lite",
}) {
  const geminiRes = await fetch(
    `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent?key=${apiKey}`,
    {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        contents: [{ parts }],
        generationConfig: {
          responseMimeType: "application/json",
          temperature,
        },
      }),
    }
  );
  if (!geminiRes.ok) {
    const errText = await geminiRes.text();
    return {
      ok: false,
      status: geminiRes.status === 429 ? 429 : 502,
      error: formatGeminiError(geminiRes.status, errText),
    };
  }
  const result = await geminiRes.json();
  return { ok: true, data: extractGeminiJson(result) };
}
