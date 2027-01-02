import { IMAGEKIT_PUBLIC_KEY } from "../config";

export async function uploadToImageKit(file) {
  const authRes = await fetch("/api/imagekit-auth");
  if (!authRes.ok) throw new Error("Failed to get upload signature");
  const { token, expire, signature } = await authRes.json();

  const formData = new FormData();
  formData.append("file", file);
  formData.append("fileName", file.name || `closet-${Date.now()}.jpg`);
  formData.append("publicKey", IMAGEKIT_PUBLIC_KEY);
  formData.append("signature", signature);
  formData.append("expire", expire);
  formData.append("token", token);
  formData.append("folder", "/closet");

  const uploadRes = await fetch("https://upload.imagekit.io/api/v1/files/upload", {
    method: "POST",
    body: formData,
  });

  if (!uploadRes.ok) throw new Error("Photo upload failed");
  const data = await uploadRes.json();
  return data.url;
}

export async function uploadImageUrlToImageKit(imageUrl) {
  if (!imageUrl) throw new Error("Missing image URL");
  if (isImageKitUrl(imageUrl)) return imageUrl;

  const authRes = await fetch("/api/imagekit-auth");
  if (!authRes.ok) throw new Error("Failed to get upload signature");
  const { token, expire, signature } = await authRes.json();

  const formData = new FormData();
  formData.append("file", imageUrl);
  formData.append("fileName", `closet-link-${Date.now()}.png`);
  formData.append("publicKey", IMAGEKIT_PUBLIC_KEY);
  formData.append("signature", signature);
  formData.append("expire", expire);
  formData.append("token", token);
  formData.append("folder", "/closet");

  const uploadRes = await fetch("https://upload.imagekit.io/api/v1/files/upload", {
    method: "POST",
    body: formData,
  });

  if (!uploadRes.ok) {
    // Fall back to browser fetch -> File upload if ImageKit cannot fetch the URL directly
    try {
      const imgRes = await fetch(imageUrl);
      if (!imgRes.ok) throw new Error("Could not download image from link");
      const blob = await imgRes.blob();
      const ext = (blob.type.split("/")[1] || "png").replace(/[^a-z0-9]/gi, "") || "png";
      const file = new File([blob], `closet-link-${Date.now()}.${ext}`, { type: blob.type || "image/png" });
      return await uploadToImageKit(file);
    } catch {
      throw new Error("Could not import that link to remove its background. Try uploading the photo directly.");
    }
  }
  const data = await uploadRes.json();
  return data.url;
}

export function isImageKitUrl(url) {
  return Boolean(url && url.includes("ik.imagekit.io"));
}

const AI_BG_TOKENS = new Set(["e-removedotbg", "e-bgremove", "e-bg-remove"]);

function pushTransformTokens(rawSegment, tokens) {
  if (!rawSegment) return;
  rawSegment.split(":").forEach((step) => {
    step.split(",").forEach((t) => {
      const clean = t.trim();
      if (clean && !tokens.includes(clean)) tokens.push(clean);
    });
  });
}

export function parseImageKitTransforms(url) {
  if (!isImageKitUrl(url)) return { base: url || "", params: new URLSearchParams(), tokens: [] };
  try {
    const parsed = new URL(url);
    const tokens = [];
    // Normalize any path-based tr:... segment into query-based tr= tokens
    parsed.pathname = parsed.pathname.replace(/\/tr:([^/]+)\//, (_, seg) => {
      pushTransformTokens(seg, tokens);
      return "/";
    });
    const rawTr = parsed.searchParams.get("tr") || "";
    pushTransformTokens(rawTr, tokens);
    parsed.searchParams.delete("tr");
    return { base: `${parsed.origin}${parsed.pathname}`, params: parsed.searchParams, tokens };
  } catch {
    return { base: url, params: new URLSearchParams(), tokens: [] };
  }
}

export function buildImageKitUrl(url, updater) {
  if (!isImageKitUrl(url)) return url;
  const { base, params, tokens } = parseImageKitTransforms(url);
  const nextTokens = updater([...tokens]).filter(Boolean);
  if (nextTokens.length > 0) {
    // Chained AI background removal must be separated from following transforms with a colon (:)
    const bgTokens = nextTokens.filter((t) => AI_BG_TOKENS.has(t));
    const otherTokens = nextTokens.filter((t) => !AI_BG_TOKENS.has(t));
    if (bgTokens.length > 0 && otherTokens.length > 0) {
      params.set("tr", `${bgTokens[0]}:${otherTokens.join(":")}`);
    } else if (bgTokens.length > 0) {
      params.set("tr", bgTokens[0]);
    } else {
      params.set("tr", otherTokens.join(","));
    }
  }
  const qs = params
    .toString()
    .replace(/%2C/gi, ",")
    .replace(/%3A/gi, ":");
  return qs ? `${base}?${qs}` : base;
}

export function withTransparentBg(url, { engine = "removedotbg" } = {}) {
  if (!isImageKitUrl(url)) return url;
  const bgToken = engine === "bgremove" ? "e-bgremove" : "e-removedotbg";
  return buildImageKitUrl(url, (tokens) => {
    const next = tokens.filter((t) => !AI_BG_TOKENS.has(t) && t !== "f-png" && !/^t-/.test(t));
    return [bgToken, "f-png", "t-true", ...next];
  });
}

export function withAutoTrim(url) {
  if (!isImageKitUrl(url)) return url;
  return buildImageKitUrl(url, (tokens) => {
    const rest = tokens.filter((t) => t !== "t-true" && !/^t-\d+$/.test(t));
    return [...rest, "t-true"];
  });
}

export function hasStrongBgRemoved(url) {
  return Boolean(url && url.includes("removedotbg"));
}

export function hasBgRemoved(url) {
  return Boolean(url && (url.includes("removedotbg") || url.includes("bgremove") || url.includes("bg-remove")));
}

export function hasImageKitAutoTrim(url) {
  if (!isImageKitUrl(url)) return false;
  return parseImageKitTransforms(url).tokens.some((t) => t === "t-true" || /^t-\d+$/.test(t));
}

export function getImageKitRotation(url) {
  if (!isImageKitUrl(url)) return 0;
  const rt = parseImageKitTransforms(url).tokens.find((t) => /^rt-\d+$/.test(t));
  if (!rt) return 0;
  const deg = Number(rt.slice(3)) % 360;
  return [0, 90, 180, 270].includes(deg) ? deg : 0;
}

export function hasImageKitFlipH(url) {
  if (!isImageKitUrl(url)) return false;
  return parseImageKitTransforms(url).tokens.includes("fl-h");
}

export function hasImageKitEdits(url) {
  return hasImageKitAutoTrim(url) || getImageKitRotation(url) !== 0 || hasImageKitFlipH(url);
}

export function loadImageWithCors(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load image for editing (the web host may block direct cropping)."));
    img.src = url;
  });
}

export function trimCanvasMargins(srcCanvas) {
  const { width, height } = srcCanvas;
  const ctx = srcCanvas.getContext("2d");
  const imgData = ctx.getImageData(0, 0, width, height);
  const data = imgData.data;

  // Detect whether image has meaningful transparency
  const cornerIdx = [0, (width - 1) * 4, (height - 1) * width * 4, ((height - 1) * width + (width - 1)) * 4];
  const useAlpha = cornerIdx.some((idx) => data[idx + 3] < 245);

  // Sample average corner color when opaque (for solid/white backgrounds)
  let bgR = 255, bgG = 255, bgB = 255;
  if (!useAlpha) {
    bgR = Math.round(cornerIdx.reduce((s, i) => s + data[i], 0) / 4);
    bgG = Math.round(cornerIdx.reduce((s, i) => s + data[i + 1], 0) / 4);
    bgB = Math.round(cornerIdx.reduce((s, i) => s + data[i + 2], 0) / 4);
  }

  let minX = width, minY = height, maxX = -1, maxY = -1;
  const tolerance = 18;
  for (let y = 0; y < height; y++) {
    for (let x = 0; x < width; x++) {
      const i = (y * width + x) * 4;
      const isBg = useAlpha
        ? data[i + 3] < 15
        : Math.abs(data[i] - bgR) <= tolerance &&
          Math.abs(data[i + 1] - bgG) <= tolerance &&
          Math.abs(data[i + 2] - bgB) <= tolerance;
      if (!isBg) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX <= minX || maxY <= minY) return srcCanvas;
  const boxW = maxX - minX + 1;
  const boxH = maxY - minY + 1;
  const pad = Math.max(6, Math.round(Math.max(boxW, boxH) * 0.025));
  const outW = boxW + pad * 2;
  const outH = boxH + pad * 2;

  const out = document.createElement("canvas");
  out.width = outW;
  out.height = outH;
  const octx = out.getContext("2d");
  if (!useAlpha) {
    octx.fillStyle = `rgb(${bgR}, ${bgG}, ${bgB})`;
    octx.fillRect(0, 0, outW, outH);
  }
  octx.drawImage(srcCanvas, minX, minY, boxW, boxH, pad, pad, boxW, boxH);
  return out;
}

export async function bakePhotoEditsToFile(imageUrl, { zoom = 1, panX = 0, panY = 0, rotation = 0, flipH = false, trim = false } = {}) {
  const img = await loadImageWithCors(imageUrl);
  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;
  if (!srcW || !srcH) throw new Error("Could not read image dimensions.");

  // Cap working resolution so uploads remain crisp and fast
  const maxDim = 1200;
  const baseScale = Math.min(1, maxDim / Math.max(srcW, srcH));
  const drawW = Math.max(1, Math.round(srcW * baseScale));
  const drawH = Math.max(1, Math.round(srcH * baseScale));

  const rotated90 = rotation % 180 !== 0;
  let workCanvas = document.createElement("canvas");
  workCanvas.width = rotated90 ? drawH : drawW;
  workCanvas.height = rotated90 ? drawW : drawH;
  const wctx = workCanvas.getContext("2d");
  wctx.save();
  wctx.translate(workCanvas.width / 2, workCanvas.height / 2);
  wctx.rotate((rotation * Math.PI) / 180);
  if (flipH) wctx.scale(-1, 1);
  wctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
  wctx.restore();

  if (trim) {
    workCanvas = trimCanvasMargins(workCanvas);
  }

  let finalCanvas = workCanvas;
  if (Math.abs(zoom - 1) > 0.001) {
    const fw = workCanvas.width;
    const fh = workCanvas.height;
    const out = document.createElement("canvas");
    out.width = fw;
    out.height = fh;
    const octx = out.getContext("2d");
    if (zoom > 1) {
      const cropW = fw / zoom;
      const cropH = fh / zoom;
      // panX/panY are percentage offsets relative to frame size (-0.5..0.5)
      const cx = fw / 2 - panX * fw;
      const cy = fh / 2 - panY * fh;
      const sx = Math.max(0, Math.min(fw - cropW, cx - cropW / 2));
      const sy = Math.max(0, Math.min(fh - cropH, cy - cropH / 2));
      octx.drawImage(workCanvas, sx, sy, cropW, cropH, 0, 0, fw, fh);
    } else {
      const scaledW = fw * zoom;
      const scaledH = fh * zoom;
      const dx = (fw - scaledW) / 2;
      const dy = (fh - scaledH) / 2;
      octx.drawImage(workCanvas, 0, 0, fw, fh, dx, dy, scaledW, scaledH);
    }
    finalCanvas = out;
  }

  const blob = await new Promise((resolve) => finalCanvas.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("Could not export edited image.");
  return new File([blob], `piece-edited-${Date.now()}.png`, { type: "image/png" });
}

export async function bakeCroppedPhotoToFile(
  imageUrl,
  crop,
  { rotation = 0, flipH = false, maxDim = 1600 } = {}
) {
  const img = await loadImageWithCors(imageUrl);
  const srcW = img.naturalWidth || img.width;
  const srcH = img.naturalHeight || img.height;
  if (!srcW || !srcH) throw new Error("Could not read image dimensions.");

  const rotated90 = rotation % 180 !== 0;
  const fullW = rotated90 ? srcH : srcW;
  const fullH = rotated90 ? srcW : srcH;

  const workCanvas = document.createElement("canvas");
  workCanvas.width = fullW;
  workCanvas.height = fullH;
  const wctx = workCanvas.getContext("2d");
  wctx.save();
  wctx.translate(fullW / 2, fullH / 2);
  wctx.rotate((rotation * Math.PI) / 180);
  if (flipH) wctx.scale(-1, 1);
  wctx.drawImage(img, -srcW / 2, -srcH / 2, srcW, srcH);
  wctx.restore();

  const sx = Math.max(0, Math.min(fullW - 1, Math.round((crop?.x || 0) * fullW)));
  const sy = Math.max(0, Math.min(fullH - 1, Math.round((crop?.y || 0) * fullH)));
  const sw = Math.max(1, Math.min(fullW - sx, Math.round((crop?.w || 1) * fullW)));
  const sh = Math.max(1, Math.min(fullH - sy, Math.round((crop?.h || 1) * fullH)));

  const scale = Math.min(1, maxDim / Math.max(sw, sh));
  const outW = Math.max(1, Math.round(sw * scale));
  const outH = Math.max(1, Math.round(sh * scale));

  const out = document.createElement("canvas");
  out.width = outW;
  out.height = outH;
  const octx = out.getContext("2d");
  octx.drawImage(workCanvas, sx, sy, sw, sh, 0, 0, outW, outH);

  const blob = await new Promise((resolve) => out.toBlob(resolve, "image/png"));
  if (!blob) throw new Error("Could not export cropped image.");
  return new File([blob], `piece-cropped-${Date.now()}.png`, { type: "image/png" });
}

export async function analyzeItemPhoto(imageUrl, tasteProfile = null, options = {}) {
  const res = await fetch("/api/analyze-photo", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      imageUrl,
      tasteProfile,
      mode: options.mode || "single_item",
      correctionSummary: options.correctionSummary || null,
      existingTags: options.existingTags || undefined,
      itemContext: options.itemContext || undefined,
      targetName: options.targetName || undefined,
      candidates: options.candidates || undefined,
      missingFields: options.missingFields || undefined,
      paletteGuidance:
        "Support tonal/monochrome looks and intentional color contrast equally without penalizing either. Consider both primary and up to 2 secondary colors on each piece.",
    }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const rawDetail = typeof err.details === "string" ? err.details.trim() : "";
    const shortDetail =
      rawDetail && !rawDetail.startsWith("{") && rawDetail.length <= 100 ? ` (${rawDetail})` : "";
    throw new Error((err.error || "Could not analyze photo") + shortDetail);
  }
  return res.json();
}

export async function exportOutfitCanvasPng({
  canvasItems,
  layouts,
  canvasBgUrl,
  canvasBgTone,
  stickerOutline,
  fileName = "styled-look.png",
}) {
  const width = 1200;
  const height = 1500;
  const canvas = document.createElement("canvas");
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext("2d");
  if (!ctx) return { ok: false, reason: "Canvas unavailable" };

  const toneHex =
    canvasBgTone === "white"
      ? "#ffffff"
      : canvasBgTone === "charcoal"
      ? "#292524"
      : "#f6f1ea";
  ctx.fillStyle = toneHex;
  ctx.fillRect(0, 0, width, height);

  const loadImg = (src) =>
    new Promise((resolve) => {
      if (!src) return resolve(null);
      const img = new Image();
      img.crossOrigin = "anonymous";
      img.onload = () => resolve(img);
      img.onerror = () => resolve(null);
      img.src = src;
    });

  if (canvasBgUrl) {
    const bgImg = await loadImg(canvasBgUrl);
    if (bgImg) {
      const scale = Math.max(width / bgImg.width, height / bgImg.height);
      const dw = bgImg.width * scale;
      const dh = bgImg.height * scale;
      ctx.drawImage(bgImg, (width - dw) / 2, (height - dh) / 2, dw, dh);
    }
  }

  const ordered = [...canvasItems].sort(
    (a, b) => (layouts[a.id]?.z || 20) - (layouts[b.id]?.z || 20)
  );

  for (const item of ordered) {
    if (!item.image_url) continue;
    const img = await loadImg(item.image_url);
    if (!img) continue;
    const pos = layouts[item.id] || { x: 50, y: 50, width: 28, rotation: 0 };
    const drawW = (pos.width / 100) * width;
    const drawH = drawW * (img.naturalHeight / Math.max(1, img.naturalWidth));

    ctx.save();
    ctx.translate((pos.x / 100) * width, (pos.y / 100) * height);
    ctx.rotate(((pos.rotation || 0) * Math.PI) / 180);
    if (stickerOutline) {
      ctx.shadowColor = "#ffffff";
      ctx.shadowBlur = 0;
      ctx.shadowOffsetX = 0;
      ctx.shadowOffsetY = 0;
      for (const [ox, oy] of [
        [-4, 0],
        [4, 0],
        [0, -4],
        [0, 4],
      ]) {
        ctx.drawImage(img, -drawW / 2 + ox, -drawH / 2 + oy, drawW, drawH);
      }
      ctx.shadowColor = "rgba(24,24,27,0.18)";
      ctx.shadowBlur = 24;
      ctx.shadowOffsetY = 12;
    }
    ctx.drawImage(img, -drawW / 2, -drawH / 2, drawW, drawH);
    ctx.restore();
  }

  try {
    const blob = await new Promise((resolve) => canvas.toBlob(resolve, "image/png"));
    if (!blob) return { ok: false, reason: "Could not encode PNG." };

    const isMobile =
      typeof navigator !== "undefined" &&
      (/Mobi|Android|iPhone|iPad|iPod/i.test(navigator.userAgent) ||
        (navigator.maxTouchPoints > 1 && window.innerWidth < 1024));

    const file = new File([blob], fileName, { type: "image/png" });
    if (
      isMobile &&
      typeof navigator.share === "function" &&
      typeof navigator.canShare === "function" &&
      navigator.canShare({ files: [file] })
    ) {
      try {
        await navigator.share({ files: [file], title: fileName });
        return { ok: true, destination: "Ready to save to Photos" };
      } catch (err) {
        if (err?.name === "AbortError") return { ok: true, destination: "" };
      }
    }

    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.download = fileName;
    link.href = url;
    link.click();
    setTimeout(() => URL.revokeObjectURL(url), 1500);
    return { ok: true, destination: "Saved to Downloads" };
  } catch {
    return {
      ok: false,
      reason: "Some images blocked browser export (CORS). Try Inspo check or re-uploading via ImageKit.",
    };
  }
}
