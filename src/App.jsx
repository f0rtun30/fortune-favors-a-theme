import React, { useState, useEffect, useMemo, useCallback, useRef } from "react";
import {
  Sparkles,
  Shirt,
  Plus,
  X,
  Trash2,
  Pencil,
  MapPin,
  Search,
  Upload,
  Download,
  RotateCcw,
  RotateCw,
  Undo2,
  Redo2,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowLeftRight,
  ZoomIn,
  ZoomOut,
  Image as ImageIcon,
  Luggage,
  RefreshCw,
  Heart,
  Eye,
  Archive,
  Copy,
  ChevronDown,
  AlertTriangle,
  Check,
  Link2,
  Unlink2,
  LayoutGrid,
  Columns3,
  BarChart3,
  ExternalLink,
  FlipHorizontal2,
  Crop,
} from "lucide-react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  "https://vqeurlbwblcilicdjjbz.supabase.co",
  "sb_publishable_BpFZl3cIN_hnChNomMZvEA_IgtcraqY"
);

const IMAGEKIT_PUBLIC_KEY = "public_N8tNnAIhScYO5OWXplAy1OoRkEI=";
const SOFT_DELETE_MS = 7 * 24 * 60 * 60 * 1000;
const WEEKLY_TREND_MS = 7 * 24 * 60 * 60 * 1000;
const BULK_MAX_FILES = 30;
const INFINITE_SCROLL_STEP = 48;
const MAX_SECONDARY_COLORS = 2;

const BRAND_COLORS = {
  owned: "#00bf3b",
  purchased: "#ffd632",
  wishlist: "#8c52ff",
  warmAlert: "#e31919",
};

const ITEM_STATUS_HEX = {
  Owned: BRAND_COLORS.owned,
  Purchased: BRAND_COLORS.purchased,
  Wishlist: BRAND_COLORS.wishlist,
};

const STARTER_TREND_SOURCES = [
  { label: "Pinterest Trends", url: "http://trends.pinterest.com/" },
  { label: "Google Trends", url: "https://trends.google.com/home?hl=en-US" },
  { label: "Vogue", url: "https://www.vogue.com/fashion/trends" },
  { label: "WWD", url: "https://wwd.com/fashion-news/fashion-trends/" },
  { label: "InStyle", url: "https://www.instyle.com/fashion-5341673" },
  { label: "Who What Wear", url: "https://www.whowhatwear.com/fashion/trends" },
];

const STARTER_TREND_CARDS = [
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

const DEFAULT_WEEKLY_TRENDS = [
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

const AESTHETIC_SYNONYM_GROUPS = [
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

function getItemColorFamilies(item) {
  if (!item) return [];
  const primary = item.color_family ? [item.color_family] : [];
  const secondaries = Array.isArray(item.secondary_colors)
    ? item.secondary_colors.filter(Boolean).slice(0, MAX_SECONDARY_COLORS)
    : [];
  return Array.from(new Set([...primary, ...secondaries]));
}

function getOutfitColorPalette(linkedPieces) {
  if (!Array.isArray(linkedPieces) || linkedPieces.length === 0) {
    return { primary: "", secondary: [], all: [], breakdown: [] };
  }
  const counts = {};
  linkedPieces.forEach((piece) => {
    getItemColorFamilies(piece).forEach((fam) => {
      counts[fam] = (counts[fam] || 0) + 1;
    });
  });
  const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const total = sorted.reduce((acc, [, n]) => acc + n, 0) || 1;
  const top3 = sorted.slice(0, 1 + MAX_SECONDARY_COLORS);
  return {
    primary: top3[0]?.[0] || "",
    secondary: top3.slice(1).map(([c]) => c),
    all: top3.map(([c]) => c),
    breakdown: top3.map(([color, count]) => ({
      color,
      pct: Math.round((count / total) * 100),
    })),
  };
}

function expandAestheticTokens(tags) {
  const tokens = new Set();
  (tags || []).forEach((raw) => {
    const clean = String(raw || "").toLowerCase().trim();
    if (!clean) return;
    tokens.add(clean);
    clean.split(/\s+/).forEach((w) => {
      if (w.length > 2) tokens.add(w);
    });
    AESTHETIC_SYNONYM_GROUPS.forEach((group) => {
      if (group.some((g) => clean.includes(g) || g.includes(clean))) {
        group.forEach((g) => tokens.add(g));
      }
    });
  });
  return tokens;
}

function getAestheticOverlapScore(itemTags, targetTags) {
  const a = expandAestheticTokens(itemTags);
  const b = expandAestheticTokens(targetTags);
  if (!a.size || !b.size) return 0;
  let score = 0;
  a.forEach((tok) => {
    if (b.has(tok)) score += 2;
  });
  return score;
}

function scoreItemForTrend(item, trend) {
  const hay = [
    item.name,
    item.category,
    item.color_name,
    ...getItemColorFamilies(item),
    item.source,
    ...(Array.isArray(item.aesthetics) ? item.aesthetics : []),
    ...(Array.isArray(item.occasions) ? item.occasions : []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  let score = 0;
  const itemColors = getItemColorFamilies(item);
  if ((trend.colors || []).some((c) => itemColors.includes(c))) score += 2;
  if ((trend.categories || []).includes(item.category)) score += 1;
  (trend.keywords || []).forEach((kw) => {
    if (hay.includes(kw)) score += 3;
  });
  return score;
}

function normalizeExternalUrl(raw) {
  const trimmed = (raw || "").trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

function getHostnameLabel(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "Trend link";
  }
}

async function uploadToImageKit(file) {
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

const DEFAULT_PHOTO_EDIT = { zoom: 1, panX: 0, panY: 0, rotation: 0, flipH: false };

function isImageKitUrl(url) {
  return Boolean(url && url.includes("ik.imagekit.io"));
}

function parseImageKitTransforms(url) {
  if (!isImageKitUrl(url)) return { base: url || "", params: new URLSearchParams(), tokens: [] };
  try {
    const parsed = new URL(url);
    const tokens = [];
    // Normalize any path-based tr:... segment into query-based tr= tokens
    parsed.pathname = parsed.pathname.replace(/\/tr:([^/]+)\//, (_, seg) => {
      seg.split(",").forEach((t) => {
        const clean = t.trim();
        if (clean) tokens.push(clean);
      });
      return "/";
    });
    const rawTr = parsed.searchParams.get("tr") || "";
    rawTr.split(",").forEach((t) => {
      const clean = t.trim();
      if (clean && !tokens.includes(clean)) tokens.push(clean);
    });
    parsed.searchParams.delete("tr");
    return { base: `${parsed.origin}${parsed.pathname}`, params: parsed.searchParams, tokens };
  } catch {
    return { base: url, params: new URLSearchParams(), tokens: [] };
  }
}

function buildImageKitUrl(url, updater) {
  if (!isImageKitUrl(url)) return url;
  const { base, params, tokens } = parseImageKitTransforms(url);
  const nextTokens = updater([...tokens]).filter(Boolean);
  if (nextTokens.length > 0) {
    params.set("tr", nextTokens.join(","));
  }
  const qs = params.toString().replace(/%2C/gi, ",");
  return qs ? `${base}?${qs}` : base;
}

function withTransparentBg(url) {
  if (!isImageKitUrl(url)) return url;
  return buildImageKitUrl(url, (tokens) => {
    const next = tokens.filter((t) => t !== "e-bgremove" && t !== "e-bg-remove" && t !== "f-png" && !/^t-/.test(t));
    return ["e-bgremove", "f-png", "t-true", ...next];
  });
}

function withAutoTrim(url) {
  if (!isImageKitUrl(url)) return url;
  return buildImageKitUrl(url, (tokens) => {
    const rest = tokens.filter((t) => t !== "t-true" && !/^t-\d+$/.test(t));
    return [...rest, "t-true"];
  });
}

function hasBgRemoved(url) {
  return Boolean(url && (url.includes("bgremove") || url.includes("bg-remove")));
}

function hasImageKitAutoTrim(url) {
  if (!isImageKitUrl(url)) return false;
  return parseImageKitTransforms(url).tokens.some((t) => t === "t-true" || /^t-\d+$/.test(t));
}

function getImageKitRotation(url) {
  if (!isImageKitUrl(url)) return 0;
  const rt = parseImageKitTransforms(url).tokens.find((t) => /^rt-\d+$/.test(t));
  if (!rt) return 0;
  const deg = Number(rt.slice(3)) % 360;
  return [0, 90, 180, 270].includes(deg) ? deg : 0;
}

function hasImageKitFlipH(url) {
  if (!isImageKitUrl(url)) return false;
  return parseImageKitTransforms(url).tokens.includes("fl-h");
}

function hasImageKitEdits(url) {
  return hasImageKitAutoTrim(url) || getImageKitRotation(url) !== 0 || hasImageKitFlipH(url);
}

function loadImageWithCors(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Could not load image for editing (the web host may block direct cropping)."));
    img.src = url;
  });
}

function trimCanvasMargins(srcCanvas) {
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

async function bakePhotoEditsToFile(imageUrl, { zoom = 1, panX = 0, panY = 0, rotation = 0, flipH = false, trim = false } = {}) {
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

async function analyzeItemPhoto(imageUrl, tasteProfile = null, options = {}) {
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

function normalizePracticalityTag(tag) {
  if (tag === "All-day walk") return "All day";
  return tag;
}

function formatUsDate(dateStr) {
  if (!dateStr) return "";
  const [y, m, d] = dateStr.split("-").map(Number);
  if (!y || !m || !d) return dateStr;
  const dateObj = new Date(y, m - 1, d);
  const month = dateObj.toLocaleString("en-US", { month: "long" });
  const mod100 = d % 100;
  let suffix = "th";
  if (mod100 < 11 || mod100 > 13) {
    if (d % 10 === 1) suffix = "st";
    else if (d % 10 === 2) suffix = "nd";
    else if (d % 10 === 3) suffix = "rd";
  }
  return `${month} ${d}${suffix}, ${y}`;
}

function formatInsightTimestamp(isoStr) {
  if (!isoStr) return "";
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return isoStr;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function getLocalTodayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function isTripActive(trip, todayIso) {
  if (!trip?.startDate || !trip?.endDate) return false;
  return trip.startDate <= todayIso && todayIso <= trip.endDate;
}

function isExpiredSoftDelete(deletedAt) {
  if (!deletedAt) return false;
  const ts = new Date(deletedAt).getTime();
  if (Number.isNaN(ts)) return false;
  return Date.now() - ts >= SOFT_DELETE_MS;
}

function suggestSetName(selectedItems) {
  if (!selectedItems || selectedItems.length === 0) return "Matching set";
  const countBy = (values) => {
    const map = {};
    values.filter(Boolean).forEach((v) => {
      map[v] = (map[v] || 0) + 1;
    });
    return Object.entries(map).sort((a, b) => b[1] - a[1]);
  };
  const colorCounts = countBy(selectedItems.map((i) => i.color_family));
  const aestheticCounts = countBy(
    selectedItems.flatMap((i) => (Array.isArray(i.aesthetics) ? i.aesthetics : []))
  );
  const sharedColor = colorCounts[0]?.[1] >= 2 ? colorCounts[0][0] : "";
  const sharedAes = aestheticCounts[0]?.[1] >= 2 ? aestheticCounts[0][0] : "";
  if (sharedColor && sharedAes) return `${sharedColor} ${sharedAes} set`;
  if (sharedColor) return `${sharedColor} matching set`;
  if (sharedAes) return `${sharedAes} set`;
  return `Set · ${selectedItems.length} pieces`;
}

const SET_TEXTURE_KEYWORDS = [
  "tweed", "plaid", "tartan", "check", "checkered", "gingham", "houndstooth",
  "pinstripe", "striped", "stripe", "floral", "paisley", "polka", "leopard",
  "zebra", "camo", "velvet", "velour", "satin", "silk", "lace", "crochet",
  "mesh", "sheer", "tulle", "sequin", "sequined", "sparkle", "metallic",
  "leather", "suede", "corduroy", "denim", "chambray", "linen", "ribbed",
  "knit", "quilted", "pleated", "ruched", "smocked", "embroidered", "beaded",
  "brocade", "jacquard", "boucle", "bouclé", "shearling", "flannel", "wool",
  "cashmere", "chiffon", "organza", "argyle", "herringbone", "paisley",
];

function makeSetPairKey(idA, idB) {
  return [String(idA), String(idB)].sort().join("::");
}

function extractTextureKeywords(name) {
  const words = String(name || "")
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, " ")
    .split(/\s+/)
    .filter(Boolean);
  const found = new Set();
  words.forEach((w) => {
    if (SET_TEXTURE_KEYWORDS.includes(w)) found.add(w);
  });
  return found;
}

function scoreSetMatchPair(itemA, itemB, brandMap = {}, options = {}) {
  if (!itemA || !itemB || !itemA.id || !itemB.id || itemA.id === itemB.id) return null;
  if (!itemA.image_url || !itemB.image_url) return null;

  const catA = (itemA.category || "").trim();
  const catB = (itemB.category || "").trim();
  // Avoid pairing identical categories like two tops or two shoes unless Jewelry/Miscellaneous
  if (catA && catB && catA === catB && catA !== "Jewelry" && catA !== "Miscellaneous") {
    return null;
  }

  let score = 0;
  const reasons = [];

  const kwA = extractTextureKeywords(itemA.name);
  const kwB = extractTextureKeywords(itemB.name);
  const sharedKw = Array.from(kwA).filter((k) => kwB.has(k));
  if (sharedKw.length > 0) {
    score += Math.min(6, sharedKw.length * 3);
    const label = sharedKw.slice(0, 2).map((k) => k[0].toUpperCase() + k.slice(1)).join(" & ");
    reasons.push(label);
  }

  const brandA = String(itemA.brand ?? brandMap[itemA.id] ?? "").trim().toLowerCase();
  const brandB = String(itemB.brand ?? brandMap[itemB.id] ?? "").trim().toLowerCase();
  const sharedBrand = Boolean(brandA && brandB && brandA === brandB);
  if (sharedBrand) {
    score += 3;
    reasons.push(String(itemA.brand ?? brandMap[itemA.id]).trim());
  }

  const shadeA = String(itemA.color_name || "").trim().toLowerCase();
  const shadeB = String(itemB.color_name || "").trim().toLowerCase();
  const famA = String(itemA.color_family || "").trim().toLowerCase();
  const famB = String(itemB.color_family || "").trim().toLowerCase();
  const sharedShade = Boolean(shadeA && shadeB && shadeA === shadeB && shadeA !== famA);
  const sharedColorFamily = Boolean(famA && famB && famA === famB);

  if (sharedShade) {
    score += 2;
    reasons.push(itemA.color_name.trim());
  }
  if (sharedColorFamily) {
    score += 2;
    if (!sharedShade) reasons.push(itemA.color_family.trim());
  }

  const secA = new Set((itemA.secondary_colors || []).map((c) => String(c || "").toLowerCase()));
  const secB = new Set((itemB.secondary_colors || []).map((c) => String(c || "").toLowerCase()));
  const sharedSec = Array.from(secA).filter((c) => c && secB.has(c));
  if (sharedSec.length > 0) score += Math.min(2, sharedSec.length);

  const patternMap = options.patternMap || {};
  const patA = String(itemA.pattern ?? patternMap[itemA.id] ?? "").trim();
  const patB = String(itemB.pattern ?? patternMap[itemB.id] ?? "").trim();
  const patALower = patA.toLowerCase();
  const patBLower = patB.toLowerCase();
  const sharedPattern = Boolean(
    patALower &&
      patBLower &&
      patALower === patBLower &&
      patALower !== "solid" &&
      patALower !== "plain" &&
      patALower !== "none"
  );
  if (sharedPattern) {
    score += 3;
    reasons.push(patA);
  }

  const storeA = String(itemA.source || "").trim().toLowerCase();
  const storeB = String(itemB.source || "").trim().toLowerCase();
  const sharedStore = Boolean(storeA && storeB && storeA === storeB);
  if (sharedStore) score += 1;

  const aesA = new Set((itemA.aesthetics || []).map((a) => String(a || "").trim().toLowerCase()).filter((a) => a && a !== "basics"));
  const aesB = new Set((itemB.aesthetics || []).map((a) => String(a || "").trim().toLowerCase()).filter((a) => a && a !== "basics"));
  const sharedAesCount = Array.from(aesA).filter((a) => aesB.has(a)).length;
  if (sharedAesCount > 0) score += Math.min(2, sharedAesCount);

  if (options.sameQueue && (sharedColorFamily || sharedKw.length > 0 || sharedBrand || sharedPattern)) {
    score += 1;
  }

  const hasStrongCue =
    sharedKw.length >= 1 ||
    sharedPattern ||
    sharedBrand ||
    sharedShade ||
    (sharedColorFamily && sharedAesCount >= 1 && sharedStore);

  if (score < 4 || !hasStrongCue) return null;

  return {
    score,
    reason: Array.from(new Set(reasons)).slice(0, 3).join(" · ") || "Similar palette",
  };
}

function findSuggestedSetGroups(poolItems, setByItemId, brandMap, dismissedSet, maxGroups = 12, patternMap = {}) {
  const candidates = poolItems.filter((item) => item && item.id && item.image_url && !setByItemId[item.id]);
  const edges = [];
  for (let i = 0; i < candidates.length; i++) {
    for (let j = i + 1; j < candidates.length; j++) {
      const a = candidates[i];
      const b = candidates[j];
      if (dismissedSet.has(makeSetPairKey(a.id, b.id))) continue;
      const match = scoreSetMatchPair(a, b, brandMap, { patternMap });
      if (match) {
        edges.push({ a, b, score: match.score, reason: match.reason });
      }
    }
  }
  edges.sort((x, y) => y.score - x.score);

  const used = new Set();
  const groups = [];
  for (const edge of edges) {
    if (used.has(edge.a.id) && used.has(edge.b.id)) continue;
    const members = [edge.a, edge.b];
    const memberIds = new Set([edge.a.id, edge.b.id]);
    // Optionally attach up to 1-2 extra strongly matching items (max 4 per suggestion)
    for (const cand of candidates) {
      if (members.length >= 4) break;
      if (memberIds.has(cand.id) || used.has(cand.id)) continue;
      const matchesAll = members.every((m) => {
        if (dismissedSet.has(makeSetPairKey(m.id, cand.id))) return false;
        return Boolean(scoreSetMatchPair(m, cand, brandMap, { patternMap }));
      });
      if (matchesAll) {
        members.push(cand);
        memberIds.add(cand.id);
      }
    }
    const freshMembers = members.filter((m) => !used.has(m.id));
    if (freshMembers.length < 2) continue;
    freshMembers.forEach((m) => used.add(m.id));
    const pairKeys = [];
    for (let x = 0; x < freshMembers.length; x++) {
      for (let y = x + 1; y < freshMembers.length; y++) {
        pairKeys.push(makeSetPairKey(freshMembers[x].id, freshMembers[y].id));
      }
    }
    const key = [...freshMembers.map((m) => m.id)].sort().join("|");
    groups.push({
      key,
      name: suggestSetName(freshMembers),
      reason: edge.reason,
      score: edge.score,
      items: freshMembers,
      pairKeys,
    });
    if (groups.length >= maxGroups) break;
  }
  return groups;
}

function normalizeNameForMatch(raw) {
  return (raw || "")
    .toLowerCase()
    .replace(/\(copy\)/gi, " ")
    .replace(/\b(the|a|an)\b/g, " ")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function buildBuyCue(pieceSpec) {
  const catLabel = (pieceSpec?.category || "piece").toLowerCase();
  const query = (pieceSpec?.query || "").trim();
  if (query) return `Look for a ${query}`;
  return `Look for a ${catLabel}`;
}

function matchDetectedPiecesToCloset(detectedPieces, aesthetics, closetItems) {
  const groups = (detectedPieces || []).map((spec, idx) => {
    const cat = spec.category || "Tops";
    const pool = closetItems.filter((item) => item.category === cat);

    const scored = pool
      .map((item) => {
        const aesOverlap = getAestheticOverlapScore(item.aesthetics, aesthetics);
        const queryTokens = normalizeNameForMatch(spec.query || "")
          .split(" ")
          .filter((t) => t.length > 2);
        const itemText = normalizeNameForMatch(`${item.name} ${item.color_name || ""}`);
        const tokenHits = queryTokens.filter((t) => itemText.includes(t)).length;
        const itemColors = getItemColorFamilies(item).map((c) => c.toLowerCase());
        const targetColors = [
          spec.colorFamily,
          ...(Array.isArray(spec.secondaryColors) ? spec.secondaryColors : []),
        ]
          .filter(Boolean)
          .map((c) => c.toLowerCase());
        const colorOverlap = targetColors.some((tc) => itemColors.includes(tc)) ? 1 : 0;
        const total = aesOverlap * 3 + tokenHits * 1.5 + colorOverlap;
        return { item, aesOverlap, total };
      })
      .filter((entry) => entry.aesOverlap > 0)
      .sort((a, b) => b.total - a.total)
      .slice(0, 5);

    return {
      key: `${cat}-${idx}`,
      spec,
      matches: scored.map((s) => s.item),
      cue: scored.length === 0 ? buildBuyCue(spec) : null,
    };
  });

  const precheckedIds = [];
  groups.forEach((g) => {
    if (g.matches[0]) precheckedIds.push(g.matches[0].id);
  });

  return { groups, precheckedIds };
}

const DUPLICATE_GARMENT_TERMS = new Set([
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

const DUPLICATE_DETAIL_TERMS = new Set([
  "plaid", "striped", "stripe", "floral", "polka", "leopard", "cheetah", "zebra",
  "snake", "checkered", "gingham", "houndstooth", "argyle", "camo", "tie", "dye",
  "sequin", "sequined", "beaded", "lace", "ruffle", "ruffled", "crochet", "mesh",
  "velvet", "denim", "corduroy", "tweed", "satin", "silk", "linen", "suede",
  "quilted", "ribbed", "cable", "pleated", "fringe", "studded", "embroidered",
  "cropped", "maxi", "midi", "mini", "sleeveless", "halter", "strapless", "wrap",
  "hooded", "sheer", "knit",
]);

function normalizeDuplicateToken(t) {
  if (t.length > 3 && t.endsWith("s") && !["dress", "jeans", "shorts", "pants", "trousers", "boots", "heels", "flats", "loafers", "sneakers", "sandals", "mules", "clogs", "hoops", "earrings", "sunglasses"].includes(t)) {
    return t.slice(0, -1);
  }
  return t;
}

function findDuplicateMatch(candidate, existingItems, savedQueueEntries = []) {
  const normCandidate = normalizeNameForMatch(candidate.name);
  if (!normCandidate) return null;
  const tokensA = new Set(normCandidate.split(" ").filter((t) => t.length > 1).map(normalizeDuplicateToken));

  const hasDistinguishingConflict = (setA, setB) => {
    const garmentA = [...setA].filter((t) => DUPLICATE_GARMENT_TERMS.has(t));
    const garmentB = [...setB].filter((t) => DUPLICATE_GARMENT_TERMS.has(t));
    if (garmentA.length && garmentB.length && !garmentA.some((t) => setB.has(t))) {
      return true;
    }
    const detailA = [...setA].filter((t) => DUPLICATE_DETAIL_TERMS.has(t));
    const detailB = [...setB].filter((t) => DUPLICATE_DETAIL_TERMS.has(t));
    const detailDiffA = detailA.filter((t) => !setB.has(t));
    const detailDiffB = detailB.filter((t) => !setA.has(t));
    if (detailDiffA.length > 0 || detailDiffB.length > 0) {
      return true;
    }
    return false;
  };

  const checkPool = (pool, sourceLabel) => {
    for (const entry of pool) {
      const normOther = normalizeNameForMatch(entry.name);
      if (!normOther) continue;
      const sameCategory =
        !candidate.category || !entry.category || candidate.category === entry.category;
      if (normOther === normCandidate && sameCategory) {
        return {
          id: entry.id || null,
          matchName: entry.name,
          category: entry.category || "",
          image_url: entry.image_url || "",
          source: sourceLabel,
          kind: "exact",
        };
      }
      if (!sameCategory) continue;
      const tokensB = new Set(normOther.split(" ").filter((t) => t.length > 1).map(normalizeDuplicateToken));
      if (tokensA.size >= 2 && tokensB.size >= 2) {
        if (hasDistinguishingConflict(tokensA, tokensB)) continue;
        let overlap = 0;
        tokensA.forEach((t) => {
          if (tokensB.has(t)) overlap += 1;
        });
        const unionSize = tokensA.size + tokensB.size - overlap;
        const jaccard = unionSize > 0 ? overlap / unionSize : 0;
        const sameColor =
          !candidate.color_family ||
          !entry.color_family ||
          candidate.color_family.toLowerCase() === entry.color_family.toLowerCase();
        if (jaccard >= 0.85 && sameColor) {
          return {
            id: entry.id || null,
            matchName: entry.name,
            category: entry.category || "",
            image_url: entry.image_url || "",
            source: sourceLabel,
            kind: "near",
          };
        }
      }
    }
    return null;
  };

  return (
    checkPool(savedQueueEntries, "this upload queue") ||
    checkPool(existingItems, "your closet")
  );
}

function toggleInArray(arr, value) {
  return arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value];
}

function inferSeasons(canvasItems) {
  if (!canvasItems.length) return [];
  const text = canvasItems
    .flatMap((i) => [
      i.name,
      i.category,
      ...getItemColorFamilies(i),
      i.color_name,
      ...(Array.isArray(i.aesthetics) ? i.aesthetics : []),
      ...(Array.isArray(i.occasions) ? i.occasions : []),
    ])
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  const scores = { Spring: 0, Summer: 0, Fall: 0, Winter: 0 };
  if (/(coat|jacket|puffer|sweater|knit|wool|velvet|boots|tights|layer-friendly|scarf)/.test(text)) {
    scores.Fall += 2;
    scores.Winter += 2;
  }
  if (/(burgundy|brown|espresso|rust|terracotta|olive|plaid|suede|corduroy)/.test(text)) {
    scores.Fall += 2;
  }
  if (/(pastel|floral|blush|pink|lavender|mint|butter|white|sage)/.test(text)) {
    scores.Spring += 2;
  }
  if (/(tank|mini|shorts|sandal|linen|silk|satin|vacation|halter|strapless|sheer)/.test(text)) {
    scores.Summer += 2;
    scores.Spring += 1;
  }
  const maxScore = Math.max(...Object.values(scores));
  if (maxScore === 0) return ["Spring", "Summer", "Fall"];
  return Object.entries(scores)
    .filter(([, s]) => s >= Math.max(1, maxScore - 1))
    .map(([season]) => season);
}

function buildOutfitDescription(canvasItems) {
  if (!canvasItems.length) return "";
  const colors = Array.from(
    new Set(canvasItems.flatMap((i) => [i.color_name || i.color_family, ...(i.secondary_colors || [])]).filter(Boolean))
  ).slice(0, 3);
  const categories = Array.from(
    new Set(canvasItems.map((i) => i.category).filter(Boolean))
  );

  const pieceSummary =
    categories.length <= 3
      ? categories.map((c) => c.toLowerCase()).join(", ")
      : `${canvasItems.length} layered pieces`;

  const colorPart = colors.length ? ` in ${colors.join(" and ")}` : "";
  return `${pieceSummary}${colorPart}.`.replace(/^./, (ch) => ch.toUpperCase());
}

const COLOR_FAMILY_LUMINANCE = {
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

const SHADE_CUE_DELTAS = [
  { terms: ["ice", "snow", "ivory", "cream", "chalk", "alabaster", "pearl", "milk"], delta: -24 },
  { terms: ["pastel", "baby", "blush", "soft", "light", "pale", "powder", "butter", "lemon", "mint", "sky", "lilac", "lavender", "champagne", "sand", "oat", "linen"], delta: -14 },
  { terms: ["dusty", "muted", "rose", "sage", "olive", "periwinkle", "mauve", "taupe", "camel", "tan", "khaki", "honey", "amber", "coral", "peach"], delta: -4 },
  { terms: ["cobalt", "royal", "emerald", "kelly", "crimson", "scarlet", "ruby", "terracotta", "rust", "sapphire", "iris", "plum"], delta: 6 },
  { terms: ["deep", "dark", "forest", "hunter", "navy", "midnight", "indigo", "wine", "burgundy", "maroon", "oxblood", "mahogany", "cocoa", "espresso", "mocha", "umber", "charcoal", "graphite", "obsidian", "onyx", "jet"], delta: 18 },
];

function getItemColorScore(item) {
  const family = item?.color_family || "";
  const base = COLOR_FAMILY_LUMINANCE[family] ?? 100;
  const colorName = (item?.color_name || "").toLowerCase();
  let delta = 0;
  if (colorName) {
    for (const group of SHADE_CUE_DELTAS) {
      if (group.terms.some((term) => colorName.includes(term))) {
        delta += group.delta;
      }
    }
  }
  return {
    score: base + delta,
    label: (item?.color_name || family || "").toLowerCase(),
  };
}

const MAIN_APPAREL_CATEGORIES = new Set(["Dresses", "Jumpsuits", "Outerwear", "Tops", "Bottoms"]);

function getOutfitColorMetric(linkedPieces) {
  if (!linkedPieces || linkedPieces.length === 0) return null;
  const apparelPieces = linkedPieces.filter((p) => MAIN_APPAREL_CATEGORIES.has(p.category));
  const pool = apparelPieces.length > 0 ? apparelPieces : linkedPieces;
  const bucketCounts = new Map();
  pool.forEach((piece) => {
    const metric = getItemColorScore(piece);
    const bucketKey = `${Math.round(metric.score / 12)}:${metric.label}`;
    const existing = bucketCounts.get(bucketKey);
    if (existing) existing.count += 1;
    else bucketCounts.set(bucketKey, { count: 1, ...metric });
  });
  return Array.from(bucketCounts.values()).sort((a, b) => {
    if (b.count !== a.count) return b.count - a.count;
    if (a.score !== b.score) return a.score - b.score;
    return a.label.localeCompare(b.label);
  })[0] || null;
}

const CITY_SUGGESTIONS = [
  "Miami, Florida", "New York, New York", "Los Angeles, California", "Chicago, Illinois",
  "London, United Kingdom", "Paris, France", "Tokyo, Japan", "Rome, Italy",
];

const INTENTIONAL_TILTS = [-9, 7, -4, 10, -6, 5, -11, 8, -3, 9];

function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

function getMoodboardLayout(category, index = 0, options = {}) {
  const {
    hasOuterwear = false,
    preserveWidth = null,
    tiltOffset = 0,
    itemId = "",
  } = options;
  const stagger = index * 3.5;

  const presets = hasOuterwear
    ? {
        Outerwear: { x: 28 + stagger, y: 44, width: 46, z: 16 },
        Tops: { x: 64 + stagger, y: 31, width: 32, z: 24 },
        Dresses: { x: 68 + stagger, y: 46, width: 34, z: 22 },
        Jumpsuits: { x: 68 + stagger, y: 47, width: 34, z: 22 },
        Bottoms: { x: 64 + stagger, y: 63, width: 33, z: 20 },
        Glasses: { x: 30 + stagger, y: 12, width: 22, z: 40 },
        Bags: { x: 74 + stagger, y: 66, width: 23, z: 34 },
        Shoes: { x: 56 + stagger, y: 80, width: 24, z: 28 },
        Earrings: { x: 70 + stagger, y: 14, width: 12, z: 42 },
        Jewelry: { x: 24 + stagger, y: 26, width: 14, z: 40 },
        Miscellaneous: { x: 76 + stagger, y: 36, width: 16, z: 38 },
      }
    : {
        Outerwear: { x: 48 + stagger, y: 34, width: 44, z: 18 },
        Tops: { x: 50 + stagger, y: 31, width: 34, z: 24 },
        Dresses: { x: 50 + stagger, y: 46, width: 35, z: 22 },
        Jumpsuits: { x: 50 + stagger, y: 47, width: 35, z: 22 },
        Bottoms: { x: 50 + stagger, y: 63, width: 34, z: 20 },
        Glasses: { x: 46 + stagger, y: 12, width: 22, z: 40 },
        Bags: { x: 24 + stagger, y: 64, width: 23, z: 34 },
        Shoes: { x: 66 + stagger, y: 80, width: 24, z: 28 },
        Earrings: { x: 72 + stagger, y: 16, width: 12, z: 42 },
        Jewelry: { x: 26 + stagger, y: 28, width: 14, z: 40 },
        Miscellaneous: { x: 74 + stagger, y: 38, width: 16, z: 38 },
      };

  const base = presets[category] || { x: 50, y: 50, width: 28, z: 20 };
  const idHash = itemId ? hashString(String(itemId)) % INTENTIONAL_TILTS.length : 0;
  const rawTilt =
    INTENTIONAL_TILTS[(index + idHash + tiltOffset) % INTENTIONAL_TILTS.length];
  const tilt = index % 2 === 1 ? -Math.abs(rawTilt) : Math.abs(rawTilt);

  return {
    x: Math.min(82, Math.max(18, base.x)),
    y: Math.min(85, Math.max(12, base.y)),
    width: preserveWidth ?? base.width,
    rotation: tilt,
    z: base.z + index,
  };
}

function HangerIcon({ className = "w-4 h-4" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.9"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M12 6a2 2 0 1 0-2-2" />
      <path d="M12 6v2.2L3.6 15a1.8 1.8 0 0 0 1.1 3.2h14.6a1.8 1.8 0 0 0 1.1-3.2L12 8.2" />
    </svg>
  );
}

function ColorDot({ hex, className = "w-2 h-2" }) {
  if (!hex) return null;
  return (
    <span
      className={`inline-block rounded-full shrink-0 ${className}`}
      style={{ backgroundColor: hex }}
      aria-hidden="true"
    />
  );
}

const PINKING_PATH =
  "M3,3 L6,1.5 L9,3 L12,1.5 L15,3 L18,1.5 L21,3 L22.5,6 L21,9 L22.5,12 L21,15 L22.5,18 L21,21 L18,22.5 L15,21 L12,22.5 L9,21 L6,22.5 L3,21 L1.5,18 L3,15 L1.5,12 L3,9 L1.5,6 Z";

function FabricSwatch({ shades, isMetallic = false, size = 22 }) {
  if (!shades) return null;
  const uid = isMetallic ? "metal" : "solid";
  return (
    <svg width={size + 12} height={size + 2} viewBox="0 0 38 26" className="shrink-0 overflow-visible" aria-hidden="true">
      {isMetallic && (
        <defs>
          <linearGradient id={`grad-silver-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#f4f4f5" />
            <stop offset="50%" stopColor="#a1a1aa" />
            <stop offset="100%" stopColor="#52525b" />
          </linearGradient>
          <linearGradient id={`grad-gold-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fef3c7" />
            <stop offset="50%" stopColor="#eab308" />
            <stop offset="100%" stopColor="#92400e" />
          </linearGradient>
          <linearGradient id={`grad-bronze-${uid}`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0%" stopColor="#fed7aa" />
            <stop offset="50%" stopColor="#b45309" />
            <stop offset="100%" stopColor="#451a03" />
          </linearGradient>
        </defs>
      )}
      <g transform="translate(0, 2) rotate(-7 12 12) scale(0.86)">
        <path d={PINKING_PATH} fill={isMetallic ? `url(#grad-silver-${uid})` : shades[0]} stroke="rgba(0,0,0,0.08)" strokeWidth="0.6" />
      </g>
      <g transform="translate(6.5, 1) rotate(2 12 12) scale(0.88)">
        <path d={PINKING_PATH} fill={isMetallic ? `url(#grad-gold-${uid})` : shades[1]} stroke="rgba(0,0,0,0.08)" strokeWidth="0.6" />
      </g>
      <g transform="translate(13, 2) rotate(8 12 12) scale(0.86)">
        <path d={PINKING_PATH} fill={isMetallic ? `url(#grad-bronze-${uid})` : shades[2]} stroke="rgba(0,0,0,0.12)" strokeWidth="0.6" />
      </g>
    </svg>
  );
}

function ActionIcon({
  label,
  onClick,
  disabled = false,
  tooltipPosition = "top",
  className = "",
  children,
}) {
  const posClass =
    tooltipPosition === "bottom"
      ? "top-full mt-1.5"
      : "bottom-full mb-1.5";
  return (
    <div className="relative group/tip flex items-center justify-center">
      <button
        type="button"
        disabled={disabled}
        onClick={(e) => {
          e.stopPropagation();
          onClick?.(e);
        }}
        title={label}
        aria-label={label}
        className={`p-1.5 rounded-full transition disabled:opacity-40 ${className}`}
      >
        {children}
      </button>
      <span
        className={`pointer-events-none opacity-0 group-hover/tip:opacity-100 group-focus-within/tip:opacity-100 transition-opacity absolute ${posClass} left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-stone-900 px-2 py-0.5 text-[10px] font-medium text-white shadow-sm z-50`}
      >
        {label}
      </span>
    </div>
  );
}

function GlassToolbarButton({ label, onClick, disabled = false, className = "", children }) {
  return (
    <div className="relative group/glass flex items-center justify-center">
      <button
        type="button"
        disabled={disabled}
        onClick={onClick}
        aria-label={label}
        className={`p-2 rounded-full border border-white/70 bg-white/70 text-stone-900 shadow-sm hover:bg-white hover:scale-105 disabled:opacity-40 transition ${className}`}
      >
        {children}
      </button>
      <span className="pointer-events-none opacity-0 group-hover/glass:opacity-100 transition-opacity absolute bottom-full mb-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-stone-900/95 px-2.5 py-1 text-[11px] font-medium text-white shadow-md z-50">
        {label}
      </span>
    </div>
  );
}

function CardCheckbox({ checked, onChange, label }) {
  return (
    <button
      type="button"
      role="checkbox"
      aria-checked={checked}
      aria-label={label}
      onClick={(e) => {
        e.stopPropagation();
        onChange();
      }}
      className={`h-5 w-5 rounded-md border flex items-center justify-center transition backdrop-blur-md shadow-sm ${
        checked
          ? "border-stone-900 bg-stone-900 text-white"
          : "border-stone-300/90 bg-white/85 text-transparent hover:border-stone-600"
      }`}
    >
      <Check className="w-3 h-3 stroke-[2.5]" />
    </button>
  );
}

const SORT_OPTIONS = [
  { key: "recent", ascLabel: "Oldest → Newest", descLabel: "Newest → Oldest", defaultDir: "desc" },
  { key: "alpha", ascLabel: "A → Z", descLabel: "Z → A", defaultDir: "asc" },
  { key: "color", ascLabel: "Lightest → Darkest", descLabel: "Darkest → Lightest", defaultDir: "asc" },
];

function getSortLabel(sortBy, sortDir) {
  const opt = SORT_OPTIONS.find((o) => o.key === sortBy) || SORT_OPTIONS[0];
  return sortDir === "asc" ? opt.ascLabel : opt.descLabel;
}

function SortDropdown({ sortBy, sortDir, onSelectSort }) {
  const [open, setOpen] = useState(false);
  const currentLabel = getSortLabel(sortBy, sortDir);

  return (
    <div className="relative">
      <button
        type="button"
        onClick={() => setOpen((o) => !o)}
        className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:border-stone-400 transition"
      >
        <span className="text-stone-400">Sort:</span>
        <span className="text-stone-900">{currentLabel}</span>
        <ChevronDown className="w-3.5 h-3.5 text-stone-400" />
      </button>

      {open && (
        <>
          <div className="fixed inset-0 z-20" onClick={() => setOpen(false)} />
          <div className="absolute right-0 z-30 mt-1.5 w-48 rounded-xl border border-stone-200 bg-white p-1 shadow-lg text-left">
            {SORT_OPTIONS.map((opt) => {
              const active = sortBy === opt.key;
              const menuLabel = opt.defaultDir === "asc" ? opt.ascLabel : opt.descLabel;
              return (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => {
                    onSelectSort(opt.key);
                    setOpen(false);
                  }}
                  className={`w-full flex items-center justify-between rounded-lg px-2.5 py-1.5 text-xs font-medium transition ${
                    active ? "bg-stone-900 text-white" : "text-stone-700 hover:bg-stone-100"
                  }`}
                >
                  <span>{menuLabel}</span>
                  {active &&
                    (sortDir === "asc" ? (
                      <ArrowUp className="w-3.5 h-3.5 shrink-0" />
                    ) : (
                      <ArrowDown className="w-3.5 h-3.5 shrink-0" />
                    ))}
                </button>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

const CATEGORIES = [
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

const MULTI_SUGGEST_CATEGORIES = new Set(["Jewelry", "Miscellaneous"]);

const COLOR_FAMILY_DATA = [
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

const UNDERTONE_OPTIONS = [
  { label: "Cool", hex: "#38bdf8" },
  { label: "Warm", hex: BRAND_COLORS.warmAlert },
  { label: "Neutral", hex: "#a8a29e" },
];

const ITEM_STATUS_OPTIONS = [
  { label: "Owned", emoji: "✅", hex: BRAND_COLORS.owned },
  { label: "Purchased", emoji: "🛍️", hex: BRAND_COLORS.purchased },
  { label: "Wishlist", emoji: "💜", hex: BRAND_COLORS.wishlist },
];

const OUTFIT_STATUS_OPTIONS = [
  { label: "Completed", hex: BRAND_COLORS.owned },
  { label: "In progress", hex: BRAND_COLORS.purchased },
  { label: "On hold", hex: BRAND_COLORS.warmAlert },
];

const SEASON_OPTIONS = [
  { label: "Spring", emoji: "🌸" },
  { label: "Summer", emoji: "☀️" },
  { label: "Fall", emoji: "🍂" },
  { label: "Winter", emoji: "❄️" },
];

const OCCASION_OPTIONS = [
  "Casual",
  "Dressy",
  "Night out",
  "Office",
  "Vacation",
  "Errands",
];
const PRACTICALITY_OPTIONS = [
  "Comfy",
  "All day",
  "Layer-friendly",
  "Travel-friendly",
  "Compact-carry",
];
const ALL_OCCASION_AND_PRACTICALITY_TAGS = [...OCCASION_OPTIONS, ...PRACTICALITY_OPTIONS];

const EXTRA_SUGGESTION_CATEGORIES = ["Earrings", "Jewelry", "Miscellaneous", "Outerwear"];

const WORDPLAY_TITLE_POOLS = {
  ballet: ["On Pointe", "At the Barre", "Plié State"],
  vintage: ["Off the Cuff", "In Good Company", "Past Tense"],
  evening: ["After Hours", "Golden Hour", "Velvet Rope"],
  general: ["In Good Company", "Off the Cuff", "Main Character"],
};

function pickWordplayTitles(canvasItems, aesthetics = []) {
  const hay = [...aesthetics, ...canvasItems.flatMap((i) => i.aesthetics || [])]
    .join(" ")
    .toLowerCase();
  if (/ballet|barre|pointe/.test(hay)) return WORDPLAY_TITLE_POOLS.ballet;
  if (/19|wwii|edward|vintage|heritage|paperboy|egypt/.test(hay)) return WORDPLAY_TITLE_POOLS.vintage;
  if (/evening|night|goth|sleaze/.test(hay)) return WORDPLAY_TITLE_POOLS.evening;
  return WORDPLAY_TITLE_POOLS.general;
}

const EMPTY_PIECE = {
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

const STICKER_FILTER =
  "drop-shadow(1.5px 0 0 #fff) drop-shadow(-1.5px 0 0 #fff) drop-shadow(0 1.5px 0 #fff) drop-shadow(0 -1.5px 0 #fff) drop-shadow(0 6px 14px rgba(24,24,27,0.18))";

async function exportOutfitCanvasPng({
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

function buildInsightSnapshot(activeItems, allOutfits) {
  const categoryCounts = {};
  const aestheticCounts = {};

  activeItems.forEach((item) => {
    if (item.category) categoryCounts[item.category] = (categoryCounts[item.category] || 0) + 1;
    (Array.isArray(item.aesthetics) ? item.aesthetics : []).forEach((a) => {
      aestheticCounts[a] = (aestheticCounts[a] || 0) + 1;
    });
  });

  return {
    id: `ins-${Date.now()}`,
    createdAt: new Date().toISOString(),
    pieceCount: activeItems.length,
    outfitCount: allOutfits.length,
    topCategories: Object.entries(categoryCounts).sort((a, b) => b[1] - a[1]).slice(0, 5),
    topAesthetics: Object.entries(aestheticCounts).sort((a, b) => b[1] - a[1]).slice(0, 6),
  };
}

function validateAndBuildItemPayload(form) {
  if (!form.image_url?.trim()) {
    return { error: "Please upload a photo or paste a photo URL before saving" };
  }
  if (!form.name?.trim() || !form.category || !form.status || !form.color_family) {
    return { error: "Please fill out Name, Category, Status and Primary color" };
  }

  const secondaryColors = (Array.isArray(form.secondary_colors) ? form.secondary_colors : [])
    .filter((c) => c && c !== form.color_family)
    .slice(0, MAX_SECONDARY_COLORS);

  return {
    payload: {
      name: form.name.trim(),
      category: form.category,
      status: form.status,
      color_family: form.color_family,
      secondary_colors: secondaryColors,
      color_name: form.color_name?.trim() || form.color_family,
      undertone: form.undertone || null,
      source: (form.source || "").trim() || null,
      is_thrifted: Boolean(form.is_thrifted),
      is_diy: Boolean(form.is_diy),
      aesthetics: form.aesthetics,
      occasions: (form.occasions || []).map(normalizePracticalityTag),
      image_url: form.image_url.trim(),
      metadata_version: 2,
    },
  };
}
const CANONICAL_AESTHETICS = [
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
  "Corporate core",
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

const AESTHETIC_ALIAS_MAP = {
  workwear: "Utility",
  newsboy: "Paperboy",
  biker: "Moto",
  barre: "Balletcore",
  basic: "Basics",
  egyptian: "Ancient Egypt",
  "mid-century": "Retro",
  "mid century": "Retro",
  "quiet lux": "Quiet luxury",
  corpcore: "Corporate core",
  "old money aesthetic": "Old money",
};

const PATTERN_OPTIONS = [
  "Abstract",
  "Animal print",
  "Argyle",
  "Camo",
  "Checkered",
  "Cheetah",
  "Colorblock",
  "Croc",
  "Floral",
  "Geometric",
  "Gingham",
  "Herringbone",
  "Houndstooth",
  "Leopard",
  "Marble",
  "Paisley",
  "Pinstripe",
  "Plaid",
  "Polka dot",
  "Snakeskin",
  "Solid",
  "Striped",
  "Tartan",
  "Tie-dye",
  "Tortoiseshell",
  "Zebra",
];

const SHADE_SUGGESTIONS_BY_FAMILY = {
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

function TagTypeahead({
  value,
  onChange,
  onSelect,
  options = [],
  aliases = {},
  placeholder = "",
  allowCustom = true,
  customLabel = "Use",
  inputClassName = "w-full rounded-lg border px-3 py-2 text-sm",
}) {
  const [open, setOpen] = useState(false);
  const trimmed = (value || "").trim();
  const lower = trimmed.toLowerCase();

  const aliasTarget = useMemo(() => {
    if (!lower) return "";
    if (aliases[lower]) return aliases[lower];
    const hit = Object.entries(aliases).find(([k]) => lower.includes(k));
    return hit ? hit[1] : "";
  }, [lower, aliases]);

  const filtered = useMemo(() => {
    const seen = new Set();
    const unique = [];
    options.forEach((raw) => {
      const clean = String(raw || "").trim();
      if (!clean) return;
      const key = clean.toLowerCase();
      if (seen.has(key)) return;
      seen.add(key);
      unique.push(clean);
    });
    unique.sort((a, b) => a.localeCompare(b, undefined, { sensitivity: "base" }));
    if (!lower) return unique;
    const starts = unique.filter((o) => o.toLowerCase().startsWith(lower));
    const includes = unique.filter(
      (o) => !o.toLowerCase().startsWith(lower) && o.toLowerCase().includes(lower)
    );
    return [...starts, ...includes];
  }, [options, lower]);

  const exactMatch = filtered.some((o) => o.toLowerCase() === lower);

  const commit = (val) => {
    const clean = (val || "").trim();
    if (!clean) return;
    onSelect(clean);
    setOpen(false);
  };

  return (
    <div className="relative">
      <input
        type="text"
        value={value}
        placeholder={placeholder}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 140)}
        onChange={(e) => {
          onChange(e.target.value);
          setOpen(true);
        }}
        onKeyDown={(e) => {
          if (e.key === "Enter") {
            e.preventDefault();
            commit(aliasTarget || filtered[0] || value);
          } else if (e.key === "Escape") {
            setOpen(false);
          }
        }}
        className={inputClassName}
      />

      {open && (trimmed || filtered.length > 0) && (
        <div className="absolute z-30 mt-1 w-full rounded-xl border border-stone-200 bg-white p-1 shadow-lg text-left max-h-60 overflow-y-auto">
          {aliasTarget && !exactMatch && (
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                commit(aliasTarget);
              }}
              className="w-full flex items-center justify-between rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-950 hover:bg-amber-100"
            >
              <span>
                Standardize to <strong>{aliasTarget}</strong>
              </span>
              <span className="text-[11px] text-amber-700">Suggested</span>
            </button>
          )}

          {filtered.map((opt) => (
            <button
              key={opt}
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                commit(opt);
              }}
              className="w-full text-left rounded-lg px-3 py-1.5 text-xs text-stone-800 hover:bg-stone-100"
            >
              {opt}
            </button>
          ))}

          {allowCustom && trimmed && !exactMatch && (
            <button
              type="button"
              onMouseDown={(e) => {
                e.preventDefault();
                commit(trimmed);
              }}
              className="w-full text-left rounded-lg px-3 py-1.5 text-xs font-medium text-stone-600 border-t border-stone-100 mt-1 pt-2 hover:bg-stone-50"
            >
              {customLabel} &ldquo;{trimmed}&rdquo;
            </button>
          )}
        </div>
      )}
    </div>
  );
}
const ROLLING_ANALYSIS_WINDOW = 3;
const MAX_CORRECTION_EVENTS = 40;

function extractAiSnapshot(data) {
  if (!data || typeof data !== "object") return null;
  return {
    category: data.category || "",
    color_family: data.color_family || "",
    color_name: data.color_name || "",
    undertone: data.undertone || "",
    aesthetics: Array.isArray(data.aesthetics) ? data.aesthetics.filter(Boolean) : [],
    occasions: Array.isArray(data.occasions) ? data.occasions.filter(Boolean).map(normalizePracticalityTag) : [],
  };
}

function normalizeCorrectionMemory(raw) {
  if (!raw || typeof raw !== "object" || !Array.isArray(raw.events)) return { events: [] };
  return { events: raw.events.slice(0, MAX_CORRECTION_EVENTS) };
}

function computeCorrectionEvent(aiOriginal, savedForm) {
  if (!aiOriginal || !savedForm) return null;
  const event = { ts: new Date().toISOString() };
  let changed = false;

  if (aiOriginal.category && savedForm.category && aiOriginal.category !== savedForm.category) {
    event.categorySwap = { from: aiOriginal.category, to: savedForm.category };
    changed = true;
  }
  if (aiOriginal.color_family && savedForm.color_family && aiOriginal.color_family !== savedForm.color_family) {
    event.colorSwap = { from: aiOriginal.color_family, to: savedForm.color_family };
    changed = true;
  }
  if (aiOriginal.undertone && savedForm.undertone && aiOriginal.undertone !== savedForm.undertone) {
    event.undertoneSwap = { from: aiOriginal.undertone, to: savedForm.undertone };
    changed = true;
  }

  const aiAes = new Set((aiOriginal.aesthetics || []).map((t) => String(t).trim().toLowerCase()).filter(Boolean));
  const savedAesList = (savedForm.aesthetics || []).map((t) => String(t).trim()).filter(Boolean);
  const savedAesLower = new Set(savedAesList.map((t) => t.toLowerCase()));
  const aesRemoved = (aiOriginal.aesthetics || [])
    .map((t) => String(t).trim())
    .filter((t) => t && !savedAesLower.has(t.toLowerCase()));
  const aesAdded = savedAesList.filter((t) => !aiAes.has(t.toLowerCase()));
  if (aesRemoved.length) {
    event.aestheticsRemoved = aesRemoved;
    changed = true;
  }
  if (aesAdded.length) {
    event.aestheticsAdded = aesAdded;
    changed = true;
  }

  const aiOcc = new Set((aiOriginal.occasions || []).map((t) => String(t).trim().toLowerCase()).filter(Boolean));
  const savedOccList = (savedForm.occasions || []).map((t) => String(t).trim()).filter(Boolean);
  const savedOccLower = new Set(savedOccList.map((t) => t.toLowerCase()));
  const occRemoved = (aiOriginal.occasions || [])
    .map((t) => String(t).trim())
    .filter((t) => t && !savedOccLower.has(t.toLowerCase()));
  const occAdded = savedOccList.filter((t) => !aiOcc.has(t.toLowerCase()));
  if (occRemoved.length) {
    event.occasionsRemoved = occRemoved;
    changed = true;
  }
  if (occAdded.length) {
    event.occasionsAdded = occAdded;
    changed = true;
  }

  return changed ? event : null;
}

function summarizeCorrectionMemory(memory) {
  const events = Array.isArray(memory?.events) ? memory.events : [];
  if (!events.length) return null;

  const tallySwap = (getter) => {
    const map = new Map();
    events.forEach((ev) => {
      const s = getter(ev);
      if (!s?.from || !s?.to) return;
      const key = `${s.from}|||${s.to}`;
      const existing = map.get(key);
      map.set(key, { from: s.from, to: s.to, count: (existing?.count || 0) + 1 });
    });
    return Array.from(map.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 5);
  };

  const tallyTags = (getter) => {
    const map = new Map();
    events.forEach((ev) => {
      (getter(ev) || []).forEach((raw) => {
        const tag = String(raw || "").trim();
        if (!tag) return;
        const key = tag.toLowerCase();
        const existing = map.get(key);
        map.set(key, { tag: existing?.tag || tag, count: (existing?.count || 0) + 1 });
      });
    });
    return Array.from(map.values())
      .sort((a, b) => b.count - a.count)
      .slice(0, 6);
  };

  return {
    categorySwaps: tallySwap((ev) => ev.categorySwap),
    colorSwaps: tallySwap((ev) => ev.colorSwap),
    undertoneSwaps: tallySwap((ev) => ev.undertoneSwap),
    aestheticsRemoved: tallyTags((ev) => ev.aestheticsRemoved),
    aestheticsAdded: tallyTags((ev) => ev.aestheticsAdded),
    occasionsRemoved: tallyTags((ev) => ev.occasionsRemoved),
    occasionsAdded: tallyTags((ev) => ev.occasionsAdded),
  };
}

function dedupeCaseInsensitive(list) {
  const seen = new Set();
  const out = [];
  list.forEach((raw) => {
    const clean = String(raw || "").trim();
    if (!clean) return;
    const key = clean.toLowerCase();
    if (seen.has(key)) return;
    seen.add(key);
    out.push(clean);
  });
  return out;
}

function usePersistedState(storageKey, fallbackValue, validate) {
  const [state, setState] = useState(() => {
    try {
      const raw = localStorage.getItem(storageKey);
      if (!raw) return fallbackValue;
      const parsed = JSON.parse(raw);
      return validate ? validate(parsed) : parsed;
    } catch {
      return fallbackValue;
    }
  });
  useEffect(() => {
    try {
      localStorage.setItem(storageKey, JSON.stringify(state));
    } catch {}
  }, [storageKey, state]);
  return [state, setState];
}

function buildSyncedSetFields(payload, form) {
  return {
    aesthetics: payload.aesthetics,
    occasions: payload.occasions,
    color_family: payload.color_family,
    secondary_colors: payload.secondary_colors,
    color_name: payload.color_name,
    pattern: form?.pattern || "",
    undertone: payload.undertone,
    source: payload.source,
    brand: form?.brand || "",
  };
}

export default function App() {
  const [activeTab, setActiveTab] = useState("closet");
  const [isAddingPiece, setIsAddingPiece] = useState(false);
  const [outfitView, setOutfitView] = useState("list");
  const [isPlanningTrip, setIsPlanningTrip] = useState(false);

  const [items, setItems] = useState([]);
  const [outfits, setOutfits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState("");
  const [formError, setFormError] = useState("");
  const [exportToast, setExportToast] = useState("");

  const [detailItem, setDetailItem] = useState(null);
  const [missingPopoverOutfitId, setMissingPopoverOutfitId] = useState(null);

  const [gridCols, setGridCols] = useState(5);
  const [visibleCount, setVisibleCount] = useState(INFINITE_SCROLL_STEP);
  const loadMoreSentinelRef = useRef(null);

  const closetScrollRef = useRef(null);
  const shouldRestoreScrollRef = useRef(false);

  const [insightHistory, setInsightHistory] = usePersistedState("ffat_insights_history", []);
  const [customTrendCards, setCustomTrendCards] = usePersistedState("ffat_trend_cards", []);
  const [trendKeywordDraft, setTrendKeywordDraft] = useState("");
  const [trendImageDraft, setTrendImageDraft] = useState("");
  const [trendSourceUrlDraft, setTrendSourceUrlDraft] = useState("");
  const [trendSourceLabelDraft, setTrendSourceLabelDraft] = useState("");

  const [weeklyTrends, setWeeklyTrends] = useState(DEFAULT_WEEKLY_TRENDS);
  const [weeklyTrendsUpdatedAt, setWeeklyTrendsUpdatedAt] = useState("");
  const [trendTierFilter, setTrendTierFilter] = useState("all");
  const [refreshingTrends, setRefreshingTrends] = useState(false);

  const [favoriteIds, setFavoriteIds] = usePersistedState("ffat_favorites", []);
  const [archivedIds, setArchivedIds] = usePersistedState("ffat_archived", []);
  const [deletedItemMeta, setDeletedItemMeta] = usePersistedState("ffat_deleted_items", {});
  const [deletedOutfitMeta, setDeletedOutfitMeta] = usePersistedState("ffat_deleted_outfits", {});
  const [itemSets, setItemSets] = usePersistedState("ffat_item_sets", {});
  const [itemBrands, setItemBrands] = usePersistedState("ffat_item_brands", {});
  const itemBrandsRef = useRef({});
  useEffect(() => {
    itemBrandsRef.current = itemBrands;
  }, [itemBrands]);
  const [itemPatterns, setItemPatterns] = usePersistedState("ffat_item_patterns", {});
  const itemPatternsRef = useRef({});
  useEffect(() => {
    itemPatternsRef.current = itemPatterns;
  }, [itemPatterns]);
  const itemSetsRef = useRef({});
  useEffect(() => {
    itemSetsRef.current = itemSets;
  }, [itemSets]);
  const [dismissedSetPairs, setDismissedSetPairs] = usePersistedState(
    "ffat_dismissed_set_pairs",
    [],
    (parsed) => (Array.isArray(parsed) ? parsed : [])
  );
  const dismissedSetPairsRef = useRef([]);
  useEffect(() => {
    dismissedSetPairsRef.current = dismissedSetPairs;
  }, [dismissedSetPairs]);
  const [showSetSuggestionsDrawer, setShowSetSuggestionsDrawer] = useState(false);
  const [renamingSetId, setRenamingSetId] = useState(null);
  const [renameSetDraft, setRenameSetDraft] = useState("");
  const [focusedSetId, setFocusedSetId] = useState(null);
  const [namingNewSet, setNamingNewSet] = useState(false);
  const [newSetNameDraft, setNewSetNameDraft] = useState("");
  const [showAuditDrawer, setShowAuditDrawer] = useState(false);
  const [auditFilter, setAuditFilter] = useState("all");
  const [fillingAuditItemId, setFillingAuditItemId] = useState("");
  const [auditItemErrors, setAuditItemErrors] = useState({});
  const [auditDrafts, setAuditDrafts] = useState({});
  const [setDrawerSelectionMap, setSetDrawerSelectionMap] = useState({});
  const [setDrawerAiResults, setSetDrawerAiResults] = useState({});
  const [checkingDrawerGroupKey, setCheckingDrawerGroupKey] = useState("");
  const [selectedSetMatchIds, setSelectedSetMatchIds] = useState([]);
  const [inlineSetAiResults, setInlineSetAiResults] = useState({});
  const [checkingInlineSetMatches, setCheckingInlineSetMatches] = useState(false);
  const [inlineSetAiError, setInlineSetAiError] = useState("");
  const pendingQueueSetLinksRef = useRef([]);

  useEffect(() => {
    if (!exportToast) return;
    const t = setTimeout(() => setExportToast(""), 3200);
    return () => clearTimeout(t);
  }, [exportToast]);

  const syncAppState = useCallback(async (key, value) => {
    try {
      await supabase.from("app_state").upsert({ key, value, updated_at: new Date().toISOString() });
    } catch {}
  }, []);

  const refreshWeeklyTrendsFromBackend = useCallback(
    async (force = false) => {
      const lastTs = weeklyTrendsUpdatedAt ? new Date(weeklyTrendsUpdatedAt).getTime() : 0;
      if (!force && lastTs && Date.now() - lastTs < WEEKLY_TREND_MS) return;
      setRefreshingTrends(true);
      try {
        const res = await fetch("/api/trends/refresh", { method: "POST" });
        if (!res.ok) return;
        const payload = await res.json();
        if (Array.isArray(payload?.trends) && payload.trends.length > 0) {
          const nextTrends = payload.trends.slice(0, 10);
          const updatedAt = payload.updatedAt || new Date().toISOString();
          setWeeklyTrends(nextTrends);
          setWeeklyTrendsUpdatedAt(updatedAt);
          await syncAppState("weekly_trend_feed", { updatedAt, trends: nextTrends });
        }
      } catch {} finally {
        setRefreshingTrends(false);
      }
    },
    [weeklyTrendsUpdatedAt, syncAppState]
  );

  const favoriteSet = useMemo(() => new Set(favoriteIds), [favoriteIds]);
  const archivedSet = useMemo(() => new Set(archivedIds), [archivedIds]);

  const setByItemId = useMemo(() => {
    const map = {};
    Object.values(itemSets).forEach((group) => {
      (group.itemIds || []).forEach((id) => {
        map[id] = group;
      });
    });
    return map;
  }, [itemSets]);

  const existingStoreSuggestions = useMemo(() => {
    const set = new Set();
    items.forEach((item) => {
      if (item.source && String(item.source).trim()) set.add(String(item.source).trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [items]);

  const existingBrandSuggestions = useMemo(() => {
    const set = new Set();
    Object.values(itemBrands || {}).forEach((val) => {
      if (val && String(val).trim()) set.add(String(val).trim());
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [itemBrands]);

  const [correctionMemory, setCorrectionMemory] = useState({ events: [] });
  const correctionMemoryRef = useRef({ events: [] });
  useEffect(() => {
    correctionMemoryRef.current = correctionMemory;
  }, [correctionMemory]);
  const [sessionAestheticTags, setSessionAestheticTags] = useState([]);
  const sessionAestheticTagsRef = useRef([]);
  useEffect(() => {
    sessionAestheticTagsRef.current = sessionAestheticTags;
  }, [sessionAestheticTags]);
  const [sessionStoreTags, setSessionStoreTags] = useState([]);
  const [sessionBrandTags, setSessionBrandTags] = useState([]);
  const [sessionPatternTags, setSessionPatternTags] = useState([]);
  const singleAiOriginalRef = useRef(null);

  const closetTasteProfile = useMemo(() => {
    const counts = {};
    items.forEach((item) => {
      (Array.isArray(item.aesthetics) ? item.aesthetics : []).forEach((tag) => {
        const clean = String(tag || "").trim();
        if (!clean) return;
        counts[clean] = (counts[clean] || 0) + 1;
      });
    });
    const allSavedAesthetics = Object.entries(counts)
      .sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))
      .map(([tag]) => tag);
    const topAesthetics = dedupeCaseInsensitive([...sessionAestheticTags, ...allSavedAesthetics]).slice(0, 8);
    return {
      topAesthetics,
      allSavedAesthetics,
      eraSupport: ["Ancient Egypt", "1910s", "Edwardian", "1920s", "1930s", "1940s", "WWII", "Vintage", "Heritage"],
      subcultureSupport: ["Paperboy", "Indie sleaze", "Whimsigoth", "Balletcore", "Moto"],
    };
  }, [items, sessionAestheticTags]);

  const recordCorrection = useCallback(
    (aiOriginal, savedForm) => {
      const event = computeCorrectionEvent(aiOriginal, savedForm);
      if (!event) return;
      const nextMemory = {
        events: [event, ...(correctionMemoryRef.current?.events || [])].slice(0, MAX_CORRECTION_EVENTS),
      };
      correctionMemoryRef.current = nextMemory;
      setCorrectionMemory(nextMemory);
      syncAppState("ai_correction_memory", nextMemory);
    },
    [syncAppState]
  );

  const rememberSessionStore = useCallback((raw) => {
    const clean = String(raw || "").trim();
    if (!clean) return;
    setSessionStoreTags((prev) => dedupeCaseInsensitive([clean, ...prev]).slice(0, 30));
  }, []);

  const rememberSessionBrand = useCallback((raw) => {
    const clean = String(raw || "").trim();
    if (!clean) return;
    setSessionBrandTags((prev) => dedupeCaseInsensitive([clean, ...prev]).slice(0, 30));
  }, []);

  const rememberSessionPattern = useCallback((raw) => {
    const clean = String(raw || "").trim();
    if (!clean) return;
    setSessionPatternTags((prev) => dedupeCaseInsensitive([clean, ...prev]).slice(0, 30));
  }, []);

  const saveItemMetaBatch = useCallback(
    (entries, valueKey, ref, setter, stateKey) => {
      if (!Array.isArray(entries) || entries.length === 0) return;
      const next = { ...(ref.current || {}) };
      let changed = false;
      entries.forEach((entry) => {
        const id = entry?.id;
        if (!id) return;
        const clean = String(entry[valueKey] || "").trim();
        if (clean) {
          if (next[id] !== clean) {
            next[id] = clean;
            changed = true;
          }
        } else if (Object.prototype.hasOwnProperty.call(next, id)) {
          delete next[id];
          changed = true;
        }
      });
      if (!changed) return;
      ref.current = next;
      setter(next);
      syncAppState(stateKey, next);
    },
    [syncAppState]
  );

  const saveItemBrandsBatch = useCallback(
    (entries) => saveItemMetaBatch(entries, "brand", itemBrandsRef, setItemBrands, "item_brands"),
    [saveItemMetaBatch, setItemBrands]
  );

  const saveItemPatternsBatch = useCallback(
    (entries) => saveItemMetaBatch(entries, "pattern", itemPatternsRef, setItemPatterns, "item_patterns"),
    [saveItemMetaBatch, setItemPatterns]
  );

  const rememberSessionAesthetic = useCallback((raw) => {
    const clean = String(raw || "").trim();
    if (!clean) return;
    setSessionAestheticTags((prev) => dedupeCaseInsensitive([clean, ...prev]).slice(0, 40));
  }, []);

  const commitSavedItemSideEffects = useCallback(
    (savedData, formToSave, { rememberAesthetics = true, persistMeta = true } = {}) => {
      if (persistMeta) {
        saveItemBrandsBatch([{ id: savedData.id, brand: formToSave?.brand }]);
        saveItemPatternsBatch([{ id: savedData.id, pattern: formToSave?.pattern }]);
      }
      if (formToSave?.source) rememberSessionStore(formToSave.source);
      if (formToSave?.brand) rememberSessionBrand(formToSave.brand);
      if (formToSave?.pattern) rememberSessionPattern(formToSave.pattern);
      if (rememberAesthetics) (formToSave?.aesthetics || []).forEach(rememberSessionAesthetic);
    },
    [
      saveItemBrandsBatch,
      saveItemPatternsBatch,
      rememberSessionStore,
      rememberSessionBrand,
      rememberSessionPattern,
      rememberSessionAesthetic,
    ]
  );

  const dismissedPairSet = useMemo(() => new Set(dismissedSetPairs), [dismissedSetPairs]);

  const dismissSetPairs = useCallback(
    (pairKeys) => {
      if (!Array.isArray(pairKeys) || pairKeys.length === 0) return;
      const merged = Array.from(new Set([...(dismissedSetPairsRef.current || []), ...pairKeys]));
      if (merged.length === (dismissedSetPairsRef.current || []).length) return;
      dismissedSetPairsRef.current = merged;
      setDismissedSetPairs(merged);
      syncAppState("dismissed_set_pairs", merged);
    },
    [syncAppState, setDismissedSetPairs]
  );

  const syncSetMemberTags = useCallback(
    async (memberIds, explicitTags = null) => {
      const uniqueIds = Array.from(new Set((memberIds || []).filter(Boolean)));
      if (uniqueIds.length < 2) return null;
      const memberObjects = items.filter((i) => uniqueIds.includes(i.id));
      const syncedAesthetics = explicitTags
        ? dedupeCaseInsensitive(explicitTags.aesthetics || [])
        : dedupeCaseInsensitive(memberObjects.flatMap((m) => (Array.isArray(m.aesthetics) ? m.aesthetics : [])));
      const syncedOccasions = explicitTags
        ? dedupeCaseInsensitive((explicitTags.occasions || []).map(normalizePracticalityTag))
        : dedupeCaseInsensitive(
            memberObjects.flatMap((m) => (Array.isArray(m.occasions) ? m.occasions : [])).map(normalizePracticalityTag)
          );
      setItems((prev) =>
        prev.map((i) =>
          uniqueIds.includes(i.id) ? { ...i, aesthetics: syncedAesthetics, occasions: syncedOccasions } : i
        )
      );
      setCanvasItems((prev) =>
        prev.map((i) =>
          uniqueIds.includes(i.id) ? { ...i, aesthetics: syncedAesthetics, occasions: syncedOccasions } : i
        )
      );
      try {
        await supabase
          .from("items")
          .update({ aesthetics: syncedAesthetics, occasions: syncedOccasions })
          .in("id", uniqueIds);
      } catch {}
      return { aesthetics: syncedAesthetics, occasions: syncedOccasions };
    },
    [items]
  );

  const linkItemsIntoSet = useCallback(
    (itemIds, preferredName = "", explicitTags = null) => {
      const uniqueIds = Array.from(new Set((itemIds || []).filter(Boolean)));
      if (uniqueIds.length < 2) return null;
      const currentSets = { ...(itemSetsRef.current || {}) };
      let allMemberIds = uniqueIds;
      // If any of these items already belongs to a set, merge into the first existing set
      const existingEntry = Object.values(currentSets).find((group) =>
        (group?.itemIds || []).some((id) => uniqueIds.includes(id))
      );
      if (existingEntry) {
        const mergedIds = Array.from(new Set([...(existingEntry.itemIds || []), ...uniqueIds]));
        const mergedSet = new Set(mergedIds);
        Object.keys(currentSets).forEach((otherId) => {
          if (otherId === existingEntry.id) return;
          const remaining = (currentSets[otherId]?.itemIds || []).filter((id) => !mergedSet.has(id));
          if (remaining.length < 2) delete currentSets[otherId];
          else currentSets[otherId] = { ...currentSets[otherId], itemIds: remaining };
        });
        currentSets[existingEntry.id] = { ...existingEntry, itemIds: mergedIds };
        allMemberIds = mergedIds;
      } else {
        const setId = `set-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        const memberObjects = items.filter((i) => uniqueIds.includes(i.id));
        const name = preferredName?.trim() || suggestSetName(memberObjects);
        currentSets[setId] = { id: setId, name, itemIds: uniqueIds };
      }
      itemSetsRef.current = currentSets;
      setItemSets(currentSets);
      syncAppState("item_sets", currentSets);
      syncSetMemberTags(allMemberIds, explicitTags);
      return currentSets;
    },
    [items, syncAppState, syncSetMemberTags, setItemSets]
  );

  const renameSet = useCallback(
    (setId, rawName) => {
      const clean = String(rawName || "").trim();
      if (!setId || !clean) {
        setRenamingSetId(null);
        return;
      }
      const currentSets = { ...(itemSetsRef.current || {}) };
      if (!currentSets[setId]) {
        setRenamingSetId(null);
        return;
      }
      currentSets[setId] = { ...currentSets[setId], name: clean };
      itemSetsRef.current = currentSets;
      setItemSets(currentSets);
      syncAppState("item_sets", currentSets);
      setRenamingSetId(null);
      setRenameSetDraft("");
    },
    [syncAppState, setItemSets]
  );

  const ungroupSet = useCallback(
    (setId) => {
      if (!setId) return;
      const currentSets = { ...(itemSetsRef.current || {}) };
      if (!currentSets[setId]) return;
      const removedName = currentSets[setId].name || "Set";
      delete currentSets[setId];
      itemSetsRef.current = currentSets;
      setItemSets(currentSets);
      syncAppState("item_sets", currentSets);
      if (renamingSetId === setId) {
        setRenamingSetId(null);
        setRenameSetDraft("");
      }
      setExportToast(`Ungrouped "${removedName}"`);
    },
    [syncAppState, renamingSetId, setItemSets]
  );

  const [selectedItemIds, setSelectedItemIds] = useState([]);
  const [selectedOutfitIds, setSelectedOutfitIds] = useState([]);
  const selectedItemSet = useMemo(() => new Set(selectedItemIds), [selectedItemIds]);
  const selectedOutfitSet = useMemo(() => new Set(selectedOutfitIds), [selectedOutfitIds]);

  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilters, setCategoryFilters] = useState([]);
  const [setsOnly, setSetsOnly] = useState(false);
  const [colorFamilyFilters, setColorFamilyFilters] = useState([]);
  const [undertoneFilters, setUndertoneFilters] = useState([]);
  const [statusFilters, setStatusFilters] = useState([]);
  const [occasionFilters, setOccasionFilters] = useState([]);
  const [favoritesOnly, setFavoritesOnly] = useState(false);
  const [archivedOnly, setArchivedOnly] = useState(false);
  const [deletedItemsOnly, setDeletedItemsOnly] = useState(false);
  const [closetSortBy, setClosetSortBy] = useState("recent");
  const [closetSortDir, setClosetSortDir] = useState("desc");

  const hasClosetFilters =
    Boolean(searchQuery.trim()) ||
    favoritesOnly ||
    setsOnly ||
    archivedOnly ||
    deletedItemsOnly ||
    categoryFilters.length > 0 ||
    colorFamilyFilters.length > 0 ||
    undertoneFilters.length > 0 ||
    statusFilters.length > 0 ||
    occasionFilters.length > 0;

  const clearAllClosetFilters = () => {
    setSearchQuery("");
    setFavoritesOnly(false);
    setSetsOnly(false);
    setArchivedOnly(false);
    setDeletedItemsOnly(false);
    setCategoryFilters([]);
    setColorFamilyFilters([]);
    setUndertoneFilters([]);
    setStatusFilters([]);
    setOccasionFilters([]);
  };

  const toggleClosetTopFilter = (filterKey) => {
    const nextFav = filterKey === "favorites" ? !favoritesOnly : false;
    const nextSets = filterKey === "sets" ? !setsOnly : false;
    const nextArchived = filterKey === "archived" ? !archivedOnly : false;
    const nextDeleted = filterKey === "deleted" ? !deletedItemsOnly : false;
    setFavoritesOnly(nextFav);
    setSetsOnly(nextSets);
    setArchivedOnly(nextArchived);
    setDeletedItemsOnly(nextDeleted);
  };

  const [outfitSearch, setOutfitSearch] = useState("");
  const [outfitColorFilters, setOutfitColorFilters] = useState([]);
  const [outfitAestheticFilters, setOutfitAestheticFilters] = useState([]);
  const [outfitUndertoneFilters, setOutfitUndertoneFilters] = useState([]);
  const [outfitStatusFilters, setOutfitStatusFilters] = useState([]);
  const [outfitOccasionFilters, setOutfitOccasionFilters] = useState([]);
  const [outfitPieceFilterId, setOutfitPieceFilterId] = useState(null);
  const [outfitFavoritesOnly, setOutfitFavoritesOnly] = useState(false);
  const [outfitArchivedOnly, setOutfitArchivedOnly] = useState(false);
  const [outfitDeletedOnly, setOutfitDeletedOnly] = useState(false);
  const [outfitSortBy, setOutfitSortBy] = useState("recent");
  const [outfitSortDir, setOutfitSortDir] = useState("desc");

  const hasOutfitFilters =
    Boolean(outfitSearch.trim()) ||
    outfitFavoritesOnly ||
    outfitArchivedOnly ||
    outfitDeletedOnly ||
    Boolean(outfitPieceFilterId) ||
    outfitColorFilters.length > 0 ||
    outfitAestheticFilters.length > 0 ||
    outfitUndertoneFilters.length > 0 ||
    outfitStatusFilters.length > 0 ||
    outfitOccasionFilters.length > 0;

  const clearAllOutfitFilters = () => {
    setOutfitSearch("");
    setOutfitFavoritesOnly(false);
    setOutfitArchivedOnly(false);
    setOutfitDeletedOnly(false);
    setOutfitPieceFilterId(null);
    setOutfitColorFilters([]);
    setOutfitAestheticFilters([]);
    setOutfitUndertoneFilters([]);
    setOutfitStatusFilters([]);
    setOutfitOccasionFilters([]);
  };

  const toggleOutfitTopFilter = (filterKey) => {
    const nextFav = filterKey === "favorites" ? !outfitFavoritesOnly : false;
    const nextArchived = filterKey === "archived" ? !outfitArchivedOnly : false;
    const nextDeleted = filterKey === "deleted" ? !outfitDeletedOnly : false;
    setOutfitFavoritesOnly(nextFav);
    setOutfitArchivedOnly(nextArchived);
    setOutfitDeletedOnly(nextDeleted);
  };

  const handleSortSelect = (key, currentBy, currentDir, setBy, setDir) => {
    if (key === currentBy) setDir(currentDir === "asc" ? "desc" : "asc");
    else {
      const opt = SORT_OPTIONS.find((o) => o.key === key);
      setBy(key);
      setDir(opt?.defaultDir || "asc");
    }
  };

  const [editingOutfit, setEditingOutfit] = useState(null);
  const [editOutfitForm, setEditOutfitForm] = useState({ name: "", status: "Completed", aesthetics: [] });
  const [editOutfitAestheticDraft, setEditOutfitAestheticDraft] = useState("");
  const [savingEditedOutfit, setSavingEditedOutfit] = useState(false);

  const [trips, setTrips] = usePersistedState("ffat_trips", []);
  const [tripSearch, setTripSearch] = useState("");
  const [tripsUsingLocal, setTripsUsingLocal] = useState(false);
  const [tripTitle, setTripTitle] = useState("");
  const [tripDestinations, setTripDestinations] = useState([]);
  const [cityQuery, setCityQuery] = useState("");
  const [cityDropdownOpen, setCityDropdownOpen] = useState(false);
  const [tripStartDate, setTripStartDate] = useState("");
  const [tripEndDate, setTripEndDate] = useState("");
  const [savingTrip, setSavingTrip] = useState(false);

  const [editingItemId, setEditingItemId] = useState(null);
  const [itemForm, setItemForm] = useState(EMPTY_PIECE);
  const [aiGeneratedFields, setAiGeneratedFields] = useState(() => new Set());
  const [aestheticDraft, setAestheticDraft] = useState("");
  const [suggestingAesthetics, setSuggestingAesthetics] = useState(false);
  const [aestheticCandidates, setAestheticCandidates] = useState([]);
  const [aestheticSuggestError, setAestheticSuggestError] = useState("");
  const suggestAestheticsReqRef = useRef(0);
  const [photoEdit, setPhotoEdit] = useState(DEFAULT_PHOTO_EDIT);
  const [applyingPhotoEdit, setApplyingPhotoEdit] = useState(false);
  const [photoEditError, setPhotoEditError] = useState("");
  const photoPanDragRef = useRef(null);
  const [savingItem, setSavingItem] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [autofillError, setAutofillError] = useState("");
  const [isDraggingFiles, setIsDraggingFiles] = useState(false);
  const [duplicateWarningDismissed, setDuplicateWarningDismissed] = useState(false);

  const [uploadQueue, setUploadQueue] = useState([]);
  const [queueIndex, setQueueIndex] = useState(0);
  const [showReviewSkippedPrompt, setShowReviewSkippedPrompt] = useState(false);
  const [showExitQueueDialog, setShowExitQueueDialog] = useState(false);
  const [pendingExitAction, setPendingExitAction] = useState(null);
  const [exitingQueueSave, setExitingQueueSave] = useState(false);

  const liveStoreSuggestions = useMemo(() => {
    const queueStores = uploadQueue.map((q) => q.form?.source).filter(Boolean);
    return dedupeCaseInsensitive([
      ...sessionStoreTags,
      itemForm.source,
      ...queueStores,
      ...existingStoreSuggestions,
    ]);
  }, [sessionStoreTags, itemForm.source, uploadQueue, existingStoreSuggestions]);

  const liveBrandSuggestions = useMemo(() => {
    const queueBrands = uploadQueue.map((q) => q.form?.brand).filter(Boolean);
    return dedupeCaseInsensitive([
      ...sessionBrandTags,
      itemForm.brand,
      ...queueBrands,
      ...existingBrandSuggestions,
    ]);
  }, [sessionBrandTags, itemForm.brand, uploadQueue, existingBrandSuggestions]);

  const livePatternSuggestions = useMemo(() => {
    const queuePatterns = uploadQueue.map((q) => q.form?.pattern).filter(Boolean);
    const savedPatterns = Object.values(itemPatterns || {}).filter(Boolean);
    return dedupeCaseInsensitive([
      ...PATTERN_OPTIONS,
      ...sessionPatternTags,
      itemForm.pattern,
      ...queuePatterns,
      ...savedPatterns,
    ]).sort((a, b) => a.localeCompare(b));
  }, [sessionPatternTags, itemForm.pattern, uploadQueue, itemPatterns]);

  const liveAestheticSuggestions = useMemo(() => {
    const queueTags = uploadQueue.flatMap((q) => (Array.isArray(q.form?.aesthetics) ? q.form.aesthetics : []));
    const activeTags = Array.isArray(itemForm.aesthetics) ? itemForm.aesthetics : [];
    return dedupeCaseInsensitive([
      ...sessionAestheticTags,
      ...activeTags,
      ...queueTags,
      ...closetTasteProfile.allSavedAesthetics,
      ...CANONICAL_AESTHETICS,
    ]);
  }, [sessionAestheticTags, itemForm.aesthetics, uploadQueue, closetTasteProfile.allSavedAesthetics]);

  const activeAnalysisIdsRef = useRef(new Set());
  const queueRef = useRef([]);
  useEffect(() => {
    queueRef.current = uploadQueue;
  }, [uploadQueue]);
  const queueIndexRef = useRef(0);
  useEffect(() => {
    queueIndexRef.current = queueIndex;
  }, [queueIndex]);
  const editingItemIdRef = useRef(null);
  useEffect(() => {
    editingItemIdRef.current = editingItemId;
  }, [editingItemId]);
  const aiGeneratedFieldsRef = useRef(new Set());
  useEffect(() => {
    aiGeneratedFieldsRef.current = aiGeneratedFields;
  }, [aiGeneratedFields]);
  const refillAnalysisWindowRef = useRef(null);

  const [editingOutfitTitle, setEditingOutfitTitle] = useState(false);
  const [refQueue, setRefQueue] = useState([]);
  const [refQueueIndex, setRefQueueIndex] = useState(0);
  const [refUrl, setRefUrl] = useState("");
  const [refPreviewUrl, setRefPreviewUrl] = useState("");
  const [isDraggingRefFiles, setIsDraggingRefFiles] = useState(false);
  const [translatingRef, setTranslatingRef] = useState(false);
  const [translateError, setTranslateError] = useState("");
  const [refStyleSummary, setRefStyleSummary] = useState("");
  const [refAesthetics, setRefAesthetics] = useState([]);
  const [refAestheticDraft, setRefAestheticDraft] = useState("");
  const [refSeasons, setRefSeasons] = useState([]);
  const [refMatchGroups, setRefMatchGroups] = useState([]);
  const [selectedRefMatchIds, setSelectedRefMatchIds] = useState([]);
  const [compareInspoOpen, setCompareInspoOpen] = useState(false);
  const [draftConflict, setDraftConflict] = useState(null);

  const [editingOutfitId, setEditingOutfitId] = useState(null);
  const [canvasSeasons, setCanvasSeasons] = useState([]);
  const [outfitDescription, setOutfitDescription] = useState("");
  const [canvasItems, setCanvasItems] = useState([]);
  const [layouts, setLayouts] = useState({});
  const [selectedId, setSelectedId] = useState(null);
  const [selectedCanvasIds, setSelectedCanvasIds] = useState([]);
  const [stickerOutline, setStickerOutline] = useState(true);
  const [canvasBgUrl, setCanvasBgUrl] = useState("");
  const [canvasBgTone, setCanvasBgTone] = useState("paper");
  const [generatingBackdrop, setGeneratingBackdrop] = useState(false);
  const [backdropGenCount, setBackdropGenCount] = useState(0);
  const [backdropGenNotice, setBackdropGenNotice] = useState("");
  const [outfitName, setOutfitName] = useState("");
  const [arrangeTiltOffset, setArrangeTiltOffset] = useState(0);

  const [canvasHistory, setCanvasHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerCollapsed, setDrawerCollapsed] = useState(false);
  const [drawerMode, setDrawerMode] = useState("add");
  const [swapTargetId, setSwapTargetId] = useState(null);
  const [previewSwapItemId, setPreviewSwapItemId] = useState(null);
  const [drawerSearch, setDrawerSearch] = useState("");
  const [drawerCategory, setDrawerCategory] = useState("All");
  const [drawerColorFilter, setDrawerColorFilter] = useState("All");
  const [drawerIncludeArchived, setDrawerIncludeArchived] = useState(false);
  const [savingOutfit, setSavingOutfit] = useState(false);

  const boardRef = useRef(null);
  const dragRef = useRef(null);
  const resizeRef = useRef(null);

  const pushHistory = useCallback(
    (nextItems, nextLayouts) => {
      setCanvasHistory((prev) => {
        const sliced = prev.slice(0, historyIndex + 1);
        const updated = [...sliced, { canvasItems: nextItems, layouts: nextLayouts }].slice(-30);
        setHistoryIndex(updated.length - 1);
        return updated;
      });
    },
    [historyIndex]
  );

  const canUndo = historyIndex > 0;
  const canRedo = historyIndex >= 0 && historyIndex < canvasHistory.length - 1;

  const handleUndo = useCallback(() => {
    if (!canUndo) return;
    const prevIdx = historyIndex - 1;
    const snap = canvasHistory[prevIdx];
    setCanvasItems(snap.canvasItems);
    setLayouts(snap.layouts);
    setHistoryIndex(prevIdx);
  }, [canUndo, historyIndex, canvasHistory]);

  const handleRedo = useCallback(() => {
    if (!canRedo) return;
    const nextIdx = historyIndex + 1;
    const snap = canvasHistory[nextIdx];
    setCanvasItems(snap.canvasItems);
    setLayouts(snap.layouts);
    setHistoryIndex(nextIdx);
  }, [canRedo, historyIndex, canvasHistory]);

  const pruneExpiredSoftDeletes = useCallback(async (loadedItems, loadedOutfits) => {
    const expiredItemIds = [];
    setDeletedItemMeta((prev) => {
      const next = { ...prev };
      loadedItems.forEach((item) => {
        const ts = item.deleted_at || next[item.id];
        if (ts && isExpiredSoftDelete(ts)) {
          expiredItemIds.push(item.id);
          delete next[item.id];
        } else if (item.deleted_at) next[item.id] = item.deleted_at;
      });
      return next;
    });
    const expiredOutfitIds = [];
    setDeletedOutfitMeta((prev) => {
      const next = { ...prev };
      loadedOutfits.forEach((outfit) => {
        const ts = outfit.deleted_at || next[outfit.id];
        if (ts && isExpiredSoftDelete(ts)) {
          expiredOutfitIds.push(outfit.id);
          delete next[outfit.id];
        } else if (outfit.deleted_at) next[outfit.id] = outfit.deleted_at;
      });
      return next;
    });
    for (const id of expiredItemIds) {
      await supabase.from("outfit_items").delete().eq("item_id", id);
      await supabase.from("items").delete().eq("id", id);
    }
    for (const id of expiredOutfitIds) {
      await supabase.from("outfit_items").delete().eq("outfit_id", id);
      await supabase.from("outfits").delete().eq("id", id);
    }
  }, []);

  const fetchCloset = useCallback(
    async (showSpinner = true) => {
      if (showSpinner) setLoading(true);
      setDbError("");
      try {
        const { data: itemsData, error: itemsErr } = await supabase
          .from("items")
          .select("*")
          .order("created_at", { ascending: false });
        if (itemsErr) throw itemsErr;

        const { data: outfitsData, error: outfitsErr } = await supabase
          .from("outfits")
          .select("*, outfit_items(item_id)")
          .order("created_at", { ascending: false });
        if (outfitsErr) throw outfitsErr;

        const loadedItems = (itemsData || []).map((it) => ({
          ...it,
          secondary_colors: Array.isArray(it.secondary_colors)
            ? it.secondary_colors.slice(0, MAX_SECONDARY_COLORS)
            : [],
          occasions: Array.isArray(it.occasions) ? it.occasions.map(normalizePracticalityTag) : [],
        }));
        const loadedOutfits = outfitsData || [];
        await pruneExpiredSoftDeletes(loadedItems, loadedOutfits);

        setItems(loadedItems);
        if (loadedItems.some((i) => typeof i.is_favorite === "boolean")) {
          setFavoriteIds(loadedItems.filter((i) => i.is_favorite).map((i) => i.id));
        }
        if (loadedItems.some((i) => typeof i.is_archived === "boolean")) {
          setArchivedIds(loadedItems.filter((i) => i.is_archived).map((i) => i.id));
        }
        setOutfits(loadedOutfits);

        try {
          const { data: stateRows } = await supabase
            .from("app_state")
            .select("key, value")
            .in("key", [
              "item_sets",
              "item_brands",
              "item_patterns",
              "dismissed_set_pairs",
              "style_insights_history",
              "trend_cards",
              "weekly_trend_feed",
              "ai_correction_memory",
            ]);
          (stateRows || []).forEach((row) => {
            if (row.key === "item_sets" && row.value && typeof row.value === "object") {
              itemSetsRef.current = row.value;
              setItemSets(row.value);
            }
            if (row.key === "item_brands" && row.value && typeof row.value === "object") {
              itemBrandsRef.current = row.value;
              setItemBrands(row.value);
            }
            if (row.key === "item_patterns" && row.value && typeof row.value === "object") {
              itemPatternsRef.current = row.value;
              setItemPatterns(row.value);
            }
            if (row.key === "dismissed_set_pairs" && Array.isArray(row.value)) {
              dismissedSetPairsRef.current = row.value;
              setDismissedSetPairs(row.value);
            }
            if (row.key === "style_insights_history" && Array.isArray(row.value)) setInsightHistory(row.value);
            if (row.key === "trend_cards" && Array.isArray(row.value)) setCustomTrendCards(row.value);
            if (row.key === "weekly_trend_feed" && row.value && typeof row.value === "object") {
              if (Array.isArray(row.value.trends) && row.value.trends.length > 0) setWeeklyTrends(row.value.trends.slice(0, 10));
              if (row.value.updatedAt) setWeeklyTrendsUpdatedAt(row.value.updatedAt);
            }
            if (row.key === "ai_correction_memory" && row.value && typeof row.value === "object") {
              const normalized = normalizeCorrectionMemory(row.value);
              correctionMemoryRef.current = normalized;
              setCorrectionMemory(normalized);
            }
          });
        } catch {}

        const { data: tripsData, error: tripsErr } = await supabase
          .from("trips")
          .select("*")
          .order("created_at", { ascending: false });
        if (!tripsErr && Array.isArray(tripsData)) {
          setTripsUsingLocal(false);
          setTrips(
            tripsData.map((t) => ({
              id: t.id,
              title: t.title,
              destinations: Array.isArray(t.destinations) ? t.destinations : [],
              startDate: t.start_date || "",
              endDate: t.end_date || "",
            }))
          );
        } else {
          setTripsUsingLocal(true);
        }
      } catch (err) {
        setDbError(err.message || "Could not load your closet right now");
      } finally {
        if (showSpinner) setLoading(false);
      }
    },
    [pruneExpiredSoftDeletes]
  );

  useEffect(() => {
    fetchCloset(true);
  }, [fetchCloset]);

  useEffect(() => {
    if (activeTab === "closet" && !isAddingPiece && shouldRestoreScrollRef.current) {
      shouldRestoreScrollRef.current = false;
      const targetY = closetScrollRef.current ?? 0;
      requestAnimationFrame(() => window.scrollTo({ top: targetY, behavior: "instant" }));
    }
  }, [activeTab, isAddingPiece]);

  const isItemDeleted = useCallback((item) => Boolean(item?.deleted_at || deletedItemMeta[item?.id]), [deletedItemMeta]);
  const isOutfitDeleted = useCallback((outfit) => Boolean(outfit?.deleted_at || deletedOutfitMeta[outfit?.id]), [deletedOutfitMeta]);

  const itemsById = useMemo(() => Object.fromEntries(items.map((i) => [i.id, i])), [items]);

  const isPieceUnavailable = useCallback(
    (piece, archiveSetOverride = archivedSet) =>
      !piece || piece.status !== "Owned" || archiveSetOverride.has(piece.id),
    [archivedSet]
  );

  const syncOutfitStatusesWithItems = useCallback(
    async (nextItems, archiveSetOverride = archivedSet) => {
      const map = Object.fromEntries(nextItems.map((i) => [i.id, i]));
      const promoteIds = [];
      const demoteIds = [];

      outfits.forEach((o) => {
        if (isOutfitDeleted(o)) return;
        const linked = (o.outfit_items || []).map((l) => map[l.item_id]).filter(Boolean);
        if (!linked.length) return;
        const allReady = linked.every((p) => !isPieceUnavailable(p, archiveSetOverride));
        const isCompleted = o.status === "Completed" || o.status === "Complete";
        if (allReady && !isCompleted) promoteIds.push(o.id);
        if (!allReady && isCompleted) demoteIds.push(o.id);
      });

      if (!promoteIds.length && !demoteIds.length) return;

      setOutfits((prev) =>
        prev.map((o) => {
          if (promoteIds.includes(o.id)) return { ...o, status: "Completed" };
          if (demoteIds.includes(o.id)) return { ...o, status: "In progress" };
          return o;
        })
      );

      try {
        if (promoteIds.length) {
          await supabase.from("outfits").update({ status: "Completed" }).in("id", promoteIds);
        }
        if (demoteIds.length) {
          await supabase.from("outfits").update({ status: "In progress" }).in("id", demoteIds);
        }
      } catch {}
    },
    [outfits, isOutfitDeleted, archivedSet, isPieceUnavailable]
  );

  const handleMarkPieceOwned = async (pieceId) => {
    const nextItems = items.map((i) => (i.id === pieceId ? { ...i, status: "Owned" } : i));
    setItems(nextItems);
    setCanvasItems((prev) => prev.map((i) => (i.id === pieceId ? { ...i, status: "Owned" } : i)));
    try {
      await supabase.from("items").update({ status: "Owned" }).eq("id", pieceId);
    } catch {}
    await syncOutfitStatusesWithItems(nextItems);
  };

  const handleToggleOutfitComplete = async (outfit) => {
    const linked = (outfit.outfit_items || []).map((l) => itemsById[l.item_id]).filter(Boolean);
    const missing = linked.filter((p) => isPieceUnavailable(p));
    if (missing.length > 0) {
      setMissingPopoverOutfitId((cur) => (cur === outfit.id ? null : outfit.id));
      return;
    }
    const nextStatus = outfit.status === "Completed" ? "In progress" : "Completed";
    setOutfits((prev) => prev.map((o) => (o.id === outfit.id ? { ...o, status: nextStatus } : o)));
    try {
      await supabase.from("outfits").update({ status: nextStatus }).eq("id", outfit.id);
    } catch {}
  };

  const handleGenerateInsights = () => {
    const activeItems = items.filter((i) => !archivedSet.has(i.id) && !isItemDeleted(i));
    const activeOutfits = outfits.filter((o) => !isOutfitDeleted(o));
    const snapshot = buildInsightSnapshot(activeItems, activeOutfits);
    const nextHistory = [snapshot, ...insightHistory];
    setInsightHistory(nextHistory);
    syncAppState("style_insights_history", nextHistory);
    refreshWeeklyTrendsFromBackend(false);
  };

  const handleAddTrendCard = (e) => {
    e.preventDefault();
    const keyword = trendKeywordDraft.trim();
    const imageUrl = normalizeExternalUrl(trendImageDraft);
    if (!keyword || !imageUrl) return;
    const sourceUrl = normalizeExternalUrl(trendSourceUrlDraft) || STARTER_TREND_SOURCES[0].url;
    const sourceLabel = trendSourceLabelDraft.trim() || getHostnameLabel(sourceUrl);
    const nextCards = [{ id: `trend-${Date.now()}`, keyword, imageUrl, sourceLabel, sourceUrl }, ...customTrendCards];
    setCustomTrendCards(nextCards);
    setTrendKeywordDraft("");
    setTrendImageDraft("");
    setTrendSourceUrlDraft("");
    setTrendSourceLabelDraft("");
    syncAppState("trend_cards", nextCards);
  };

  const toggleFavorite = async (itemId) => {
    const nextVal = !favoriteSet.has(itemId);
    setFavoriteIds((prev) => (nextVal ? [...prev, itemId] : prev.filter((id) => id !== itemId)));
    setItems((prev) => prev.map((i) => (i.id === itemId ? { ...i, is_favorite: nextVal } : i)));
    await supabase.from("items").update({ is_favorite: nextVal }).eq("id", itemId);
  };

  const toggleArchive = async (item) => {
    const isCurrentlyArchived = archivedSet.has(item.id);
    if (!window.confirm(isCurrentlyArchived ? `Unarchive "${item.name}"?` : `Archive "${item.name}"?`)) return;
    const nextVal = !isCurrentlyArchived;
    const nextArchivedIds = nextVal
      ? Array.from(new Set([...archivedIds, item.id]))
      : archivedIds.filter((id) => id !== item.id);
    const nextItems = items.map((i) => (i.id === item.id ? { ...i, is_archived: nextVal } : i));
    setArchivedIds(nextArchivedIds);
    setItems(nextItems);
    await supabase.from("items").update({ is_archived: nextVal }).eq("id", item.id);
    await syncOutfitStatusesWithItems(nextItems, new Set(nextArchivedIds));
  };

  const softDeleteItems = async (targetItems) => {
    if (!targetItems.length) return;
    const nowIso = new Date().toISOString();
    const ids = targetItems.map((i) => i.id);
    setDeletedItemMeta((prev) => {
      const next = { ...prev };
      ids.forEach((id) => { next[id] = nowIso; });
      return next;
    });
    setItems((prev) => prev.map((i) => (ids.includes(i.id) ? { ...i, deleted_at: nowIso } : i)));
    setSelectedItemIds((prev) => prev.filter((id) => !ids.includes(id)));
    if (detailItem && ids.includes(detailItem.id)) setDetailItem(null);
    try { await supabase.from("items").update({ deleted_at: nowIso }).in("id", ids); } catch {}
  };

  const restoreItems = async (targetItems) => {
    if (!targetItems.length) return;
    const ids = targetItems.map((i) => i.id);
    setDeletedItemMeta((prev) => {
      const next = { ...prev };
      ids.forEach((id) => delete next[id]);
      return next;
    });
    setItems((prev) => prev.map((i) => (ids.includes(i.id) ? { ...i, deleted_at: null } : i)));
    setSelectedItemIds((prev) => prev.filter((id) => !ids.includes(id)));
    try { await supabase.from("items").update({ deleted_at: null }).in("id", ids); } catch {}
  };

  const softDeleteOutfits = async (targetOutfits) => {
    if (!targetOutfits.length) return;
    const nowIso = new Date().toISOString();
    const ids = targetOutfits.map((o) => o.id);
    setDeletedOutfitMeta((prev) => {
      const next = { ...prev };
      ids.forEach((id) => { next[id] = nowIso; });
      return next;
    });
    setOutfits((prev) => prev.map((o) => (ids.includes(o.id) ? { ...o, deleted_at: nowIso } : o)));
    setSelectedOutfitIds((prev) => prev.filter((id) => !ids.includes(id)));
    try { await supabase.from("outfits").update({ deleted_at: nowIso }).in("id", ids); } catch {}
  };

  const restoreOutfits = async (targetOutfits) => {
    if (!targetOutfits.length) return;
    const ids = targetOutfits.map((o) => o.id);
    setDeletedOutfitMeta((prev) => {
      const next = { ...prev };
      ids.forEach((id) => delete next[id]);
      return next;
    });
    setOutfits((prev) => prev.map((o) => (ids.includes(o.id) ? { ...o, deleted_at: null } : o)));
    setSelectedOutfitIds((prev) => prev.filter((id) => !ids.includes(id)));
    try { await supabase.from("outfits").update({ deleted_at: null }).in("id", ids); } catch {}
  };

  const setToolbarAction = useMemo(() => {
    if (selectedItemIds.length === 0) return null;
    const matchedSetIds = Array.from(
      new Set(selectedItemIds.map((id) => setByItemId[id]?.id).filter(Boolean))
    );
    if (matchedSetIds.length === 0) {
      return selectedItemIds.length >= 2 ? { mode: "group", label: "Group as set" } : null;
    }
    if (matchedSetIds.length === 1 && selectedItemIds.every((id) => setByItemId[id]?.id === matchedSetIds[0])) {
      return { mode: "ungroup", label: "Ungroup set", setId: matchedSetIds[0] };
    }
    return selectedItemIds.length >= 2
      ? { mode: "merge", label: "Add to set", targetSetId: matchedSetIds[0] }
      : null;
  }, [selectedItemIds, setByItemId]);

  const jumpToSet = useCallback((setId) => {
    if (!setId) return;
    setFavoritesOnly(false);
    setArchivedOnly(false);
    setDeletedItemsOnly(false);
    setSetsOnly(true);
    setDetailItem(null);
    setFocusedSetId(setId);
    setActiveTab("closet");
    setIsAddingPiece(false);
  }, []);

  useEffect(() => {
    if (!focusedSetId || !setsOnly || activeTab !== "closet") return;
    const raf = requestAnimationFrame(() => {
      const el = document.getElementById(`closet-set-${focusedSetId}`);
      if (el) el.scrollIntoView({ behavior: "smooth", block: "center" });
    });
    const timer = setTimeout(() => setFocusedSetId(null), 2600);
    return () => {
      cancelAnimationFrame(raf);
      clearTimeout(timer);
    };
  }, [focusedSetId, setsOnly, activeTab]);

  const handleBulkSetAction = () => {
    if (!setToolbarAction) return;
    if (setToolbarAction.mode === "ungroup") {
      ungroupSet(setToolbarAction.setId);
      setSelectedItemIds([]);
      setNamingNewSet(false);
      return;
    }
    if (setToolbarAction.mode === "merge") {
      const targetName = itemSetsRef.current?.[setToolbarAction.targetSetId]?.name || "set";
      linkItemsIntoSet(selectedItemIds, targetName);
      setSelectedItemIds([]);
      setNamingNewSet(false);
      setExportToast(`Added to "${targetName}"`);
      return;
    }
    const selectedObjects = items.filter((i) => selectedItemSet.has(i.id));
    setNewSetNameDraft(suggestSetName(selectedObjects));
    setNamingNewSet(true);
  };

  const handleConfirmNewSet = (e) => {
    if (e) e.preventDefault();
    if (selectedItemIds.length < 2) {
      setNamingNewSet(false);
      return;
    }
    const selectedObjects = items.filter((i) => selectedItemSet.has(i.id));
    const cleanName = newSetNameDraft.trim() || suggestSetName(selectedObjects);
    linkItemsIntoSet(selectedItemIds, cleanName);
    setSelectedItemIds([]);
    setNamingNewSet(false);
    setNewSetNameDraft("");
    setExportToast(`Grouped "${cleanName}"`);
  };

  const handleBulkFavoriteItems = async () => {
    const targets = items.filter((i) => selectedItemSet.has(i.id));
    if (!targets.length) return;
    const nextVal = !targets.every((i) => favoriteSet.has(i.id));
    const ids = targets.map((i) => i.id);
    setFavoriteIds((prev) => {
      const set = new Set(prev);
      ids.forEach((id) => (nextVal ? set.add(id) : set.delete(id)));
      return Array.from(set);
    });
    setItems((prev) => prev.map((i) => (ids.includes(i.id) ? { ...i, is_favorite: nextVal } : i)));
    await supabase.from("items").update({ is_favorite: nextVal }).in("id", ids);
  };

  const handleBulkArchiveItems = async () => {
    const targets = items.filter((i) => selectedItemSet.has(i.id));
    if (!targets.length) return;
    const nextVal = !targets.every((i) => archivedSet.has(i.id));
    const ids = targets.map((i) => i.id);
    const nextArchiveSet = new Set(archivedIds);
    ids.forEach((id) => (nextVal ? nextArchiveSet.add(id) : nextArchiveSet.delete(id)));
    const nextItems = items.map((i) => (ids.includes(i.id) ? { ...i, is_archived: nextVal } : i));
    setArchivedIds(Array.from(nextArchiveSet));
    setItems(nextItems);
    setSelectedItemIds([]);
    await supabase.from("items").update({ is_archived: nextVal }).in("id", ids);
    await syncOutfitStatusesWithItems(nextItems, nextArchiveSet);
  };

  const handleBulkDeleteItems = async () => {
    const targets = items.filter((i) => selectedItemSet.has(i.id));
    if (!targets.length) return;
    if (!window.confirm(`Move ${targets.length} piece(s) to Recently deleted?`)) return;
    await softDeleteItems(targets);
  };

  const handleBulkRestoreItems = async () => restoreItems(items.filter((i) => selectedItemSet.has(i.id) && isItemDeleted(i)));
  const handleBulkDeleteOutfits = async () => {
    const targets = outfits.filter((o) => selectedOutfitSet.has(o.id));
    if (!targets.length) return;
    if (!window.confirm(`Move ${targets.length} outfit(s) to Recently deleted?`)) return;
    await softDeleteOutfits(targets);
  };
  const handleBulkRestoreOutfits = async () => restoreOutfits(outfits.filter((o) => selectedOutfitSet.has(o.id) && isOutfitDeleted(o)));

  const clearReferenceImage = useCallback(() => {
    if (refPreviewUrl?.startsWith("blob:")) URL.revokeObjectURL(refPreviewUrl);
    setRefPreviewUrl("");
    setRefUrl("");
    setCanvasBgUrl("");
    setRefQueue([]);
    setRefQueueIndex(0);
    setTranslateError("");
    setRefStyleSummary("");
    setRefAesthetics([]);
    setRefSeasons([]);
    setRefMatchGroups([]);
    setSelectedRefMatchIds([]);
    setCompareInspoOpen(false);
  }, [refPreviewUrl]);

  const clearDraft = () => {
    setEditingOutfitId(null);
    setCanvasItems([]);
    setLayouts({});
    setCanvasSeasons([]);
    setOutfitDescription("");
    setSelectedId(null);
    setSelectedCanvasIds([]);
    setOutfitName("");
    setEditingOutfitTitle(false);
    setPreviewSwapItemId(null);
    setSwapTargetId(null);
    setCanvasHistory([]);
    setHistoryIndex(-1);
    setBackdropGenNotice("");
    setExportToast("");
    setCompareInspoOpen(false);
  };

  const handleBackFromStyling = () => {
    if (canvasItems.length > 0) {
      if (!window.confirm("Scrap this look?")) return;
      clearDraft();
    }
    setOutfitView("list");
  };

  const switchTab = (tabId) => {
    if (
      activeTab === "closet" &&
      isAddingPiece &&
      !editingItemId &&
      uploadQueue.length > 1 &&
      uploadQueue.some((q) => q.status !== "saved")
    ) {
      setPendingExitAction({ type: "tab", tabId });
      setShowExitQueueDialog(true);
      return;
    }
    setActiveTab(tabId);
    setIsAddingPiece(false);
    setOutfitView("list");
    setIsPlanningTrip(false);
    setFormError("");
  };

  const openAddPieceView = () => {
    closetScrollRef.current = null;
    shouldRestoreScrollRef.current = false;
    setEditingItemId(null);
    setItemForm(EMPTY_PIECE);
    setAiGeneratedFields(new Set());
    setUploadQueue([]);
    setQueueIndex(0);
    setShowReviewSkippedPrompt(false);
    setShowExitQueueDialog(false);
    setPendingExitAction(null);
    setExitingQueueSave(false);
    setDuplicateWarningDismissed(false);
    activeAnalysisIdsRef.current.clear();
    singleAiOriginalRef.current = null;
    setAestheticDraft("");
    suggestAestheticsReqRef.current += 1;
    setSuggestingAesthetics(false);
    setAestheticCandidates([]);
    setAestheticSuggestError("");
    setPhotoEdit(DEFAULT_PHOTO_EDIT);
    setPhotoEditError("");
    setSelectedSetMatchIds([]);
    setInlineSetAiResults({});
    setInlineSetAiError("");
    pendingQueueSetLinksRef.current = [];
    setAutofillError("");
    setFormError("");
    setActiveTab("closet");
    setIsAddingPiece(true);
  };

  const openEditPieceView = (item) => {
    if (activeTab === "closet" && !isAddingPiece) closetScrollRef.current = window.scrollY;
    shouldRestoreScrollRef.current = false;
    setDetailItem(null);
    setUploadQueue([]);
    setQueueIndex(0);
    setShowReviewSkippedPrompt(false);
    setShowExitQueueDialog(false);
    setPendingExitAction(null);
    setExitingQueueSave(false);
    setDuplicateWarningDismissed(false);
    activeAnalysisIdsRef.current.clear();
    singleAiOriginalRef.current = null;
    setEditingItemId(item.id);
    setAiGeneratedFields(new Set());
    setItemForm({
      name: item.name || "",
      category: item.category || "",
      status: item.status || "",
      color_family: item.color_family || "",
      secondary_colors: Array.isArray(item.secondary_colors)
        ? item.secondary_colors.slice(0, MAX_SECONDARY_COLORS)
        : [],
      color_name: item.color_name || "",
      pattern: itemPatternsRef.current?.[item.id] || "",
      undertone: item.undertone || "",
      source: item.source || "",
      brand: itemBrandsRef.current?.[item.id] || "",
      is_thrifted: Boolean(item.is_thrifted),
      is_diy: Boolean(item.is_diy),
      aesthetics: Array.isArray(item.aesthetics) ? item.aesthetics : [],
      occasions: Array.isArray(item.occasions) ? item.occasions.map(normalizePracticalityTag) : [],
      image_url: withAutoTrim(item.image_url || ""),
    });
    setAestheticDraft("");
    suggestAestheticsReqRef.current += 1;
    setSuggestingAesthetics(false);
    setAestheticCandidates([]);
    setAestheticSuggestError("");
    setPhotoEdit(DEFAULT_PHOTO_EDIT);
    setPhotoEditError("");
    setSelectedSetMatchIds([]);
    setInlineSetAiResults({});
    setInlineSetAiError("");
    pendingQueueSetLinksRef.current = [];
    setAutofillError("");
    setFormError("");
    setActiveTab("closet");
    setIsAddingPiece(true);
  };

  const duplicatePieceIntoForm = (item) => {
    closetScrollRef.current = null;
    shouldRestoreScrollRef.current = false;
    setDetailItem(null);
    setEditingItemId(null);
    setAiGeneratedFields(new Set());
    setItemForm({
      name: item.name ? `${item.name} (copy)` : "",
      category: item.category || "",
      status: item.status || "",
      color_family: item.color_family || "",
      secondary_colors: Array.isArray(item.secondary_colors)
        ? item.secondary_colors.slice(0, MAX_SECONDARY_COLORS)
        : [],
      color_name: item.color_name || "",
      pattern: itemPatternsRef.current?.[item.id] || "",
      undertone: item.undertone || "",
      source: item.source || "",
      brand: itemBrandsRef.current?.[item.id] || "",
      is_thrifted: Boolean(item.is_thrifted),
      is_diy: Boolean(item.is_diy),
      aesthetics: Array.isArray(item.aesthetics) ? item.aesthetics : [],
      occasions: Array.isArray(item.occasions) ? item.occasions.map(normalizePracticalityTag) : [],
      image_url: "",
    });
    setActiveTab("closet");
    setIsAddingPiece(true);
  };

  const markFormFieldManual = (field) => {
    setAiGeneratedFields((prev) => {
      if (!prev.has(field)) return prev;
      const next = new Set(prev);
      next.delete(field);
      return next;
    });
  };

  const selectPrimaryColor = (colorName) => {
    markFormFieldManual("color_family");
    setItemForm((prev) => ({
      ...prev,
      color_family: colorName,
      secondary_colors: (prev.secondary_colors || []).filter((c) => c !== colorName),
    }));
  };

  const toggleSecondaryColor = (colorName) => {
    markFormFieldManual("secondary_colors");
    setItemForm((prev) => {
      const primary = prev.color_family;
      if (!colorName || colorName === primary) return prev;
      const current = Array.isArray(prev.secondary_colors)
        ? prev.secondary_colors.filter((c) => c && c !== primary)
        : [];
      const nextSecondary = current.includes(colorName)
        ? current.filter((c) => c !== colorName)
        : current.length >= MAX_SECONDARY_COLORS
        ? current
        : [...current, colorName];
      return {
        ...prev,
        color_family: primary,
        secondary_colors: nextSecondary,
      };
    });
  };

  const applyAnalysisToForm = (data, prev, { isReanalyze = false, aiFields = new Set() } = {}) => {
    const validOccasions = Array.isArray(data.occasions)
      ? data.occasions.map(normalizePracticalityTag).filter((t) => ALL_OCCASION_AND_PRACTICALITY_TAGS.includes(t))
      : [];

    const nextAiFields = new Set(aiFields);
    const next = { ...prev };

    if (data.name && (!next.name?.trim() || (isReanalyze && nextAiFields.has("name")))) {
      next.name = data.name;
      nextAiFields.add("name");
    }

    if (data.category && (!next.category || nextAiFields.has("category"))) {
      next.category = data.category;
      nextAiFields.add("category");
    }

    if (data.color_family && (!next.color_family || nextAiFields.has("color_family"))) {
      next.color_family = data.color_family;
      nextAiFields.add("color_family");
    }

    if (
      Array.isArray(data.secondary_colors) &&
      data.secondary_colors.length &&
      (!Array.isArray(next.secondary_colors) || next.secondary_colors.length === 0 || nextAiFields.has("secondary_colors"))
    ) {
      next.secondary_colors = data.secondary_colors
        .filter((c) => c && c !== next.color_family)
        .slice(0, MAX_SECONDARY_COLORS);
      nextAiFields.add("secondary_colors");
    }

    const incomingShade = (data.color_name || "").trim();
    const isBareDuplicate =
      incomingShade &&
      next.color_family &&
      incomingShade.toLowerCase() === next.color_family.toLowerCase();

    if (
      incomingShade &&
      !isBareDuplicate &&
      (!next.color_name || nextAiFields.has("color_name"))
    ) {
      next.color_name = incomingShade;
      nextAiFields.add("color_name");
    }

    const incomingPattern = typeof data.pattern === "string" ? data.pattern.trim() : "";
    if (incomingPattern && (!next.pattern || nextAiFields.has("pattern"))) {
      next.pattern = incomingPattern;
      nextAiFields.add("pattern");
    }

    if (data.undertone && (!next.undertone || nextAiFields.has("undertone"))) {
      next.undertone = data.undertone;
      nextAiFields.add("undertone");
    }

    const blockedAestheticSet = new Set(
      ALL_OCCASION_AND_PRACTICALITY_TAGS.map((t) => t.toLowerCase())
    );

    if (Array.isArray(data.aesthetics) && data.aesthetics.length) {
      const capped = data.aesthetics
        .map((t) => String(t || "").trim())
        .filter((t) => t && !blockedAestheticSet.has(t.toLowerCase()))
        .slice(0, 3);
      if (capped.length) {
        if (!next.aesthetics.length || nextAiFields.has("aesthetics")) {
          next.aesthetics = capped;
          nextAiFields.add("aesthetics");
        } else if (isReanalyze) {
          const merged = [...next.aesthetics];
          capped.forEach((tag) => {
            if (!merged.some((t) => t.toLowerCase() === tag.toLowerCase()) && merged.length < 3) {
              merged.push(tag);
            }
          });
          next.aesthetics = merged;
        }
      }
    }

    if (validOccasions.length) {
      if (!next.occasions.length) {
        next.occasions = validOccasions;
        nextAiFields.add("occasions");
      } else if (nextAiFields.has("occasions") || isReanalyze) {
        next.occasions = Array.from(new Set([...next.occasions, ...validOccasions]));
        nextAiFields.add("occasions");
      }
    }

    return { nextForm: next, nextAiFields };
  };

  const runAutoFill = async (imageUrl, queueEntryId = null, force = false, managedByWorker = false) => {
    if (!imageUrl) return;
    setAutofillError("");
    if (queueEntryId && force) {
      setUploadQueue((prev) =>
        prev.map((q) => (q.id === queueEntryId ? { ...q, analysisState: "running", error: "" } : q))
      );
    }
    try {
      setAnalyzing(true);
      const liveTasteProfile = {
        ...closetTasteProfile,
        topAesthetics: dedupeCaseInsensitive([
          ...(sessionAestheticTagsRef.current || []),
          ...(closetTasteProfile.topAesthetics || []),
        ]).slice(0, 10),
      };
      const data = await analyzeItemPhoto(imageUrl, liveTasteProfile, {
        mode: "single_item",
        correctionSummary: summarizeCorrectionMemory(correctionMemoryRef.current),
      });
      const snapshot = extractAiSnapshot(data);
      if (queueEntryId) {
        let updatedAiFields = null;
        setUploadQueue((prev) => {
          const next = prev.map((q) => {
            if (q.id !== queueEntryId) return q;
            const { nextForm, nextAiFields } = applyAnalysisToForm(data, q.form, {
              isReanalyze: force,
              aiFields: q.aiFields || new Set(),
            });
            updatedAiFields = nextAiFields;
            return {
              ...q,
              analysisState: "done",
              error: "",
              form: nextForm,
              aiFields: nextAiFields,
              aiOriginal: q.aiOriginal || snapshot,
            };
          });
          queueRef.current = next;
          return next;
        });
        if (queueRef.current[queueIndexRef.current]?.id === queueEntryId) {
          setItemForm((prev) => {
            const { nextForm, nextAiFields } = applyAnalysisToForm(data, prev, {
              isReanalyze: force,
              aiFields: aiGeneratedFieldsRef.current || updatedAiFields || new Set(),
            });
            setAiGeneratedFields(nextAiFields);
            return nextForm;
          });
        }
      } else {
        if (!singleAiOriginalRef.current && snapshot) {
          singleAiOriginalRef.current = snapshot;
        }
        setItemForm((prev) => {
          const { nextForm, nextAiFields } = applyAnalysisToForm(data, prev, {
            isReanalyze: force,
            aiFields: aiGeneratedFieldsRef.current,
          });
          setAiGeneratedFields(nextAiFields);
          return nextForm;
        });
      }
    } catch (err) {
      const msg = err.message || "Autofill failed";
      if (!queueEntryId || queueRef.current[queueIndexRef.current]?.id === queueEntryId) {
        setAutofillError(msg);
      }
      if (queueEntryId) {
        setUploadQueue((prev) => {
          const next = prev.map((q) => (q.id === queueEntryId ? { ...q, analysisState: "error", error: msg } : q));
          queueRef.current = next;
          return next;
        });
      }
    } finally {
      if (!managedByWorker) {
        setAnalyzing(activeAnalysisIdsRef.current.size > 0);
      }
    }
  };

  const hasPendingPhotoBake =
    Math.abs(photoEdit.zoom - 1) > 0.001 || photoEdit.rotation !== 0 || photoEdit.flipH;

  const canResetPhoto =
    hasPendingPhotoBake || hasImageKitEdits(itemForm.image_url);

  const clampPan = (zoom, x, y) => {
    if (zoom <= 1) return { panX: 0, panY: 0 };
    const maxOffset = Math.max(0, (zoom - 1) / (2 * zoom));
    return {
      panX: Math.max(-maxOffset, Math.min(maxOffset, x)),
      panY: Math.max(-maxOffset, Math.min(maxOffset, y)),
    };
  };

  const handlePhotoZoom = (delta) => {
    if (!itemForm.image_url || applyingPhotoEdit) return;
    setPhotoEditError("");
    setPhotoEdit((prev) => {
      const nextZoom = Math.max(0.75, Math.min(3, Math.round((prev.zoom + delta) * 100) / 100));
      const { panX, panY } = clampPan(nextZoom, prev.panX, prev.panY);
      return { ...prev, zoom: nextZoom, panX, panY };
    });
  };

  const handlePhotoRotate = () => {
    if (!itemForm.image_url || applyingPhotoEdit) return;
    setPhotoEditError("");
    if (isImageKitUrl(itemForm.image_url)) {
      const nextDeg = (getImageKitRotation(itemForm.image_url) + 90) % 360;
      const nextUrl = buildImageKitUrl(itemForm.image_url, (tokens) => {
        const rest = tokens.filter((t) => !/^rt-\d+$/.test(t));
        return nextDeg === 0 ? rest : [...rest, `rt-${nextDeg}`];
      });
      setItemForm((prev) => ({ ...prev, image_url: nextUrl }));
    } else {
      setPhotoEdit((prev) => ({ ...prev, rotation: (prev.rotation + 90) % 360 }));
    }
  };

  const handlePhotoFlipH = () => {
    if (!itemForm.image_url || applyingPhotoEdit) return;
    setPhotoEditError("");
    if (isImageKitUrl(itemForm.image_url)) {
      const flipped = hasImageKitFlipH(itemForm.image_url);
      const nextUrl = buildImageKitUrl(itemForm.image_url, (tokens) => {
        const rest = tokens.filter((t) => t !== "fl-h");
        return flipped ? rest : [...rest, "fl-h"];
      });
      setItemForm((prev) => ({ ...prev, image_url: nextUrl }));
    } else {
      setPhotoEdit((prev) => ({ ...prev, flipH: !prev.flipH }));
    }
  };

  const handlePhotoAutoTrim = async () => {
    if (!itemForm.image_url || applyingPhotoEdit) return;
    setPhotoEditError("");
    if (isImageKitUrl(itemForm.image_url)) {
      const trimmed = hasImageKitAutoTrim(itemForm.image_url);
      const nextUrl = buildImageKitUrl(itemForm.image_url, (tokens) => {
        const rest = tokens.filter((t) => t !== "t-true" && !/^t-\d+$/.test(t));
        return trimmed ? rest : [...rest, "t-true"];
      });
      setPhotoEdit((prev) => ({ ...prev, zoom: 1, panX: 0, panY: 0 }));
      setItemForm((prev) => ({ ...prev, image_url: nextUrl }));
      return;
    }
    setApplyingPhotoEdit(true);
    try {
      const file = await bakePhotoEditsToFile(itemForm.image_url, {
        zoom: 1,
        panX: 0,
        panY: 0,
        rotation: photoEdit.rotation,
        flipH: photoEdit.flipH,
        trim: true,
      });
      const uploadedUrl = await uploadToImageKit(file);
      const trimmedUrl = buildImageKitUrl(uploadedUrl, (tokens) =>
        tokens.includes("t-true") ? tokens : [...tokens, "t-true"]
      );
      setItemForm((prev) => ({ ...prev, image_url: trimmedUrl }));
      setPhotoEdit(DEFAULT_PHOTO_EDIT);
    } catch (err) {
      setPhotoEditError(err.message || "Could not auto-trim this photo.");
    } finally {
      setApplyingPhotoEdit(false);
    }
  };

  const handlePhotoResetEdits = () => {
    if (!itemForm.image_url || applyingPhotoEdit) return;
    setPhotoEditError("");
    setPhotoEdit(DEFAULT_PHOTO_EDIT);
    if (isImageKitUrl(itemForm.image_url)) {
      const nextUrl = buildImageKitUrl(itemForm.image_url, (tokens) =>
        tokens.filter((t) => t !== "t-true" && !/^t-\d+$/.test(t) && !/^rt-\d+$/.test(t) && t !== "fl-h")
      );
      setItemForm((prev) => ({ ...prev, image_url: nextUrl }));
    }
  };

  const commitPendingPhotoEdits = async () => {
    if (!itemForm.image_url || !hasPendingPhotoBake) return itemForm.image_url;
    setApplyingPhotoEdit(true);
    setPhotoEditError("");
    try {
      const file = await bakePhotoEditsToFile(itemForm.image_url, photoEdit);
      const uploadedUrl = await uploadToImageKit(file);
      setItemForm((prev) => ({ ...prev, image_url: uploadedUrl }));
      setPhotoEdit(DEFAULT_PHOTO_EDIT);
      return uploadedUrl;
    } catch (err) {
      const msg = err.message || "Could not apply photo adjustments.";
      setPhotoEditError(msg);
      throw new Error(msg);
    } finally {
      setApplyingPhotoEdit(false);
    }
  };

  const handlePhotoPanStart = (e) => {
    if (photoEdit.zoom <= 1 || applyingPhotoEdit) return;
    e.preventDefault();
    const rect = e.currentTarget.getBoundingClientRect();
    photoPanDragRef.current = {
      startX: e.clientX,
      startY: e.clientY,
      origPanX: photoEdit.panX,
      origPanY: photoEdit.panY,
      width: rect.width || 1,
      height: rect.height || 1,
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePhotoPanMove = (e) => {
    const drag = photoPanDragRef.current;
    if (!drag) return;
    const dx = (e.clientX - drag.startX) / (drag.width * photoEdit.zoom);
    const dy = (e.clientY - drag.startY) / (drag.height * photoEdit.zoom);
    setPhotoEdit((prev) => {
      const clamped = clampPan(prev.zoom, drag.origPanX + dx, drag.origPanY + dy);
      return { ...prev, ...clamped };
    });
  };

  const handlePhotoPanEnd = (e) => {
    if (photoPanDragRef.current) {
      e.currentTarget.releasePointerCapture?.(e.pointerId);
      photoPanDragRef.current = null;
    }
  };

  const handleRemoveBackgroundNow = () => {
    if (!itemForm.image_url || hasBgRemoved(itemForm.image_url)) return;
    setItemForm((prev) => ({ ...prev, image_url: withTransparentBg(prev.image_url) }));
  };

  const handleSingleFileReplace = async (file) => {
    try {
      setUploading(true);
      const rawUrl = withAutoTrim(await uploadToImageKit(file));
      setItemForm((prev) => ({ ...prev, image_url: rawUrl }));
      setUploading(false);
      if (!editingItemIdRef.current) await runAutoFill(rawUrl);
    } catch (err) {
      setUploading(false);
      setAutofillError("Upload failed: " + err.message);
    }
  };

  const analyzeQueueEntry = useCallback(async (entry) => {
    if (!entry || entry.status === "saved" || activeAnalysisIdsRef.current.has(entry.id)) return;
    activeAnalysisIdsRef.current.add(entry.id);
    setAnalyzing(true);
    setUploadQueue((prev) => {
      const next = prev.map((q) => (q.id === entry.id ? { ...q, analysisState: "running", error: "" } : q));
      queueRef.current = next;
      return next;
    });
    try {
      const rawUrl = entry.form.image_url
        ? withAutoTrim(entry.form.image_url)
        : withAutoTrim(await uploadToImageKit(entry.file));
      setUploadQueue((prev) => {
        const next = prev.map((q) =>
          q.id === entry.id ? { ...q, form: { ...q.form, image_url: rawUrl } } : q
        );
        queueRef.current = next;
        return next;
      });
      if (queueRef.current[queueIndexRef.current]?.id === entry.id) {
        setItemForm((prev) => ({ ...prev, image_url: rawUrl }));
      }
      await runAutoFill(rawUrl, entry.id, false, true);
    } catch (err) {
      const msg = "Upload failed: " + (err?.message || "Could not upload photo");
      setUploadQueue((prev) => {
        const next = prev.map((q) => (q.id === entry.id ? { ...q, analysisState: "error", error: msg } : q));
        queueRef.current = next;
        return next;
      });
      if (queueRef.current[queueIndexRef.current]?.id === entry.id) {
        setAutofillError(msg);
      }
    } finally {
      activeAnalysisIdsRef.current.delete(entry.id);
      setAnalyzing(activeAnalysisIdsRef.current.size > 0);
      refillAnalysisWindowRef.current?.(queueRef.current, queueIndexRef.current);
    }
  }, []);

  const triggerRollingAnalysis = useCallback(
    (queueSnapshot, startIdx) => {
      const source = Array.isArray(queueSnapshot) && queueSnapshot.length > 0 ? queueSnapshot : queueRef.current;
      if (!Array.isArray(source) || source.length === 0) return;

      const safeStart = Math.max(0, Math.min(startIdx ?? queueIndexRef.current, source.length - 1));
      const order = [];
      for (let i = safeStart; i < source.length; i++) order.push(i);
      for (let i = 0; i < safeStart; i++) order.push(i);

      for (const idx of order) {
        if (activeAnalysisIdsRef.current.size >= ROLLING_ANALYSIS_WINDOW) break;
        const candidate = source[idx];
        if (
          candidate &&
          candidate.status !== "saved" &&
          candidate.analysisState === "idle" &&
          !activeAnalysisIdsRef.current.has(candidate.id)
        ) {
          analyzeQueueEntry(candidate);
        }
      }
    },
    [analyzeQueueEntry]
  );
  useEffect(() => {
    refillAnalysisWindowRef.current = triggerRollingAnalysis;
  }, [triggerRollingAnalysis]);

  const processFilesIntoQueue = async (fileList) => {
    const allImages = Array.from(fileList || []).filter((f) => f.type.startsWith("image/"));
    if (!allImages.length) return;
    let files = allImages;
    if (!editingItemId && files.length > BULK_MAX_FILES) {
      if (!window.confirm(`Only the first ${BULK_MAX_FILES} can be queued at once—continue?`)) return;
      files = allImages.slice(0, BULK_MAX_FILES);
    }
    setFormError("");
    setAutofillError("");
    if (editingItemId || (files.length === 1 && uploadQueue.length === 0)) {
      await handleSingleFileReplace(files[0]);
      return;
    }
    const baseTime = Date.now();
    const newEntries = files.map((file, idx) => ({
      id: `q-${baseTime}-${idx}`,
      file,
      fileName: file.name || `Photo ${idx + 1}`,
      status: "pending",
      analysisState: "idle",
      savedItemId: null,
      aiOriginal: null,
      error: "",
      aiFields: new Set(),
      form: { ...EMPTY_PIECE },
    }));
    const startIdx = uploadQueue.length;
    const merged = [...uploadQueue, ...newEntries];
    queueRef.current = merged;
    queueIndexRef.current = startIdx;
    setUploadQueue(merged);
    setQueueIndex(startIdx);
    setAiGeneratedFields(new Set());
    setItemForm(newEntries[0].form);
    triggerRollingAnalysis(merged, startIdx);
  };

  const queueThumbUrls = useMemo(() => {
    const map = {};
    uploadQueue.forEach((entry) => {
      if (entry.form?.image_url) {
        map[entry.id] = entry.form.image_url;
      } else if (entry.file) {
        map[entry.id] = URL.createObjectURL(entry.file);
      }
    });
    return map;
  }, [uploadQueue]);

  useEffect(() => {
    return () => {
      Object.values(queueThumbUrls).forEach((url) => {
        if (url?.startsWith("blob:")) URL.revokeObjectURL(url);
      });
    };
  }, [queueThumbUrls]);

  const selectQueueIndex = (nextIdx, overrideQueue = null) => {
    const sourceQueue = overrideQueue || queueRef.current;
    if (nextIdx < 0 || nextIdx >= sourceQueue.length) return;
    const updated = overrideQueue
      ? overrideQueue
      : sourceQueue.map((q, idx) =>
          idx === queueIndex
            ? {
                ...q,
                form: itemForm,
                aiFields: new Set(aiGeneratedFields),
                photoEdit,
                selectedSetMatchIds,
              }
            : q
        );
    queueRef.current = updated;
    queueIndexRef.current = nextIdx;
    setUploadQueue(updated);
    setQueueIndex(nextIdx);
    const target = updated[nextIdx];
    setItemForm(target.form);
    setAiGeneratedFields(new Set(target.aiFields || []));
    setPhotoEdit(target.photoEdit || DEFAULT_PHOTO_EDIT);
    setPhotoEditError("");
    setSelectedSetMatchIds(Array.isArray(target.selectedSetMatchIds) ? target.selectedSetMatchIds : []);
    setInlineSetAiResults({});
    setInlineSetAiError("");
    setAutofillError(target.error || "");
    suggestAestheticsReqRef.current += 1;
    setSuggestingAesthetics(false);
    setAestheticCandidates([]);
    setAestheticSuggestError("");
    setFormError("");
    setDuplicateWarningDismissed(false);
    requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "smooth" }));
    triggerRollingAnalysis(updated, nextIdx);
  };

  const activeClosetPool = useMemo(
    () =>
      items.filter((item) => {
        const deleted = isItemDeleted(item);
        if (deletedItemsOnly) return deleted;
        if (deleted) return false;
        const isArchived = archivedSet.has(item.id);
        return archivedOnly ? isArchived : !isArchived;
      }),
    [items, isItemDeleted, deletedItemsOnly, archivedSet, archivedOnly]
  );

  const suggestedSetGroups = useMemo(() => {
    const eligible = items.filter((item) => !isItemDeleted(item) && !archivedSet.has(item.id));
    return findSuggestedSetGroups(eligible, setByItemId, itemBrands, dismissedPairSet, 12, itemPatterns);
  }, [items, isItemDeleted, archivedSet, setByItemId, itemBrands, itemPatterns, dismissedPairSet]);

  const inlineSetCandidates = useMemo(() => {
    if (!itemForm.image_url) return [];
    const currentQueueEntry = uploadQueue[queueIndex] || null;
    const currentKey = editingItemId || currentQueueEntry?.savedItemId || currentQueueEntry?.id || "__current__";
    const currentSetId = (editingItemId && setByItemId[editingItemId]?.id) || (currentQueueEntry?.savedItemId && setByItemId[currentQueueEntry.savedItemId]?.id) || null;
    const candidateItem = {
      ...itemForm,
      id: currentKey,
      brand: itemForm.brand || "",
      pattern: itemForm.pattern || "",
    };

    const matches = [];
    const seenKeys = new Set([currentKey]);

    // 1. Check other entries in the same bulk upload queue
    uploadQueue.forEach((q, idx) => {
      if (idx === queueIndex || !q?.form?.image_url) return;
      const key = q.savedItemId || q.id;
      if (!key || seenKeys.has(key)) return;
      if (dismissedPairSet.has(makeSetPairKey(currentKey, key))) return;
      if (currentSetId && q.savedItemId && setByItemId[q.savedItemId]?.id === currentSetId) return;
      const other = { ...q.form, id: key };
      const hit = scoreSetMatchPair(candidateItem, other, itemBrands, { sameQueue: true, patternMap: itemPatterns });
      if (hit) {
        seenKeys.add(key);
        matches.push({
          key,
          source: "queue",
          queueId: q.id,
          itemId: q.savedItemId || null,
          name: q.form.name || q.fileName || "Piece in queue",
          category: q.form.category || "",
          image_url: q.form.image_url,
          aesthetics: Array.isArray(q.form.aesthetics) ? q.form.aesthetics : [],
          occasions: Array.isArray(q.form.occasions) ? q.form.occasions : [],
          color_family: q.form.color_family || "",
          secondary_colors: Array.isArray(q.form.secondary_colors) ? q.form.secondary_colors : [],
          color_name: q.form.color_name || "",
          pattern: q.form.pattern || "",
          undertone: q.form.undertone || "",
          store: q.form.source || "",
          brand: q.form.brand || "",
          score: hit.score,
          reason: hit.reason,
        });
      }
    });

    // 2. Check existing closet items (non-deleted, non-archived)
    items.forEach((item) => {
      if (!item?.id || !item.image_url || isItemDeleted(item) || archivedSet.has(item.id)) return;
      if (seenKeys.has(item.id)) return;
      if (dismissedPairSet.has(makeSetPairKey(currentKey, item.id))) return;
      if (currentSetId && setByItemId[item.id]?.id === currentSetId) return;
      const hit = scoreSetMatchPair(candidateItem, item, itemBrands, { patternMap: itemPatterns });
      if (hit) {
        seenKeys.add(item.id);
        matches.push({
          key: item.id,
          source: "closet",
          queueId: null,
          itemId: item.id,
          name: item.name || "Closet piece",
          category: item.category || "",
          image_url: item.image_url,
          aesthetics: Array.isArray(item.aesthetics) ? item.aesthetics : [],
          occasions: Array.isArray(item.occasions) ? item.occasions : [],
          color_family: item.color_family || "",
          secondary_colors: Array.isArray(item.secondary_colors) ? item.secondary_colors : [],
          color_name: item.color_name || "",
          pattern: itemPatterns[item.id] || "",
          undertone: item.undertone || "",
          store: item.source || "",
          brand: itemBrands[item.id] || "",
          score: hit.score,
          reason: hit.reason,
        });
      }
    });

    return matches.sort((a, b) => b.score - a.score).slice(0, 6);
  }, [itemForm, uploadQueue, queueIndex, editingItemId, setByItemId, dismissedPairSet, itemBrands, itemPatterns, items, isItemDeleted, archivedSet]);

  const handleCheckInlineSetMatches = async () => {
    if (!itemForm.image_url || !inlineSetCandidates.length || checkingInlineSetMatches) return;
    setCheckingInlineSetMatches(true);
    setInlineSetAiError("");
    try {
      const shortlist = inlineSetCandidates.slice(0, 4);
      const data = await analyzeItemPhoto(itemForm.image_url, null, {
        mode: "compare_set_match",
        targetName: itemForm.name || "",
        candidates: shortlist.map((c) => ({
          id: c.key,
          name: c.name,
          category: c.category,
          imageUrl: c.image_url,
        })),
      });
      const nextMap = {};
      (data?.matches || []).forEach((m) => {
        nextMap[m.id] = m;
      });
      setInlineSetAiResults(nextMap);
      // Auto-select any strong AI-confirmed matches
      const confirmedKeys = (data?.matches || []).filter((m) => m.isMatch && m.confidence >= 0.65).map((m) => m.id);
      if (confirmedKeys.length > 0) {
        setSelectedSetMatchIds((prev) => Array.from(new Set([...prev, ...confirmedKeys])));
      }
    } catch (err) {
      setInlineSetAiError(err.message || "Could not compare photos right now.");
    } finally {
      setCheckingInlineSetMatches(false);
    }
  };

  const handleCheckDrawerGroup = async (group) => {
    if (!group || group.items.length < 2 || checkingDrawerGroupKey) return;
    setCheckingDrawerGroupKey(group.key);
    try {
      const [primary, ...rest] = group.items;
      const data = await analyzeItemPhoto(primary.image_url, null, {
        mode: "compare_set_match",
        targetName: primary.name || "",
        candidates: rest.map((c) => ({
          id: c.id,
          name: c.name,
          category: c.category,
          imageUrl: c.image_url,
        })),
      });
      const matches = data?.matches || [];
      const confirmed = matches.filter((m) => m.isMatch && m.confidence >= 0.65);
      const summaryReason = confirmed[0]?.reason || matches[0]?.reason || "";
      setSetDrawerAiResults((prev) => ({
        ...prev,
        [group.key]: {
          verified: confirmed.length > 0,
          matchedIds: new Set([primary.id, ...confirmed.map((m) => m.id)]),
          reason: summaryReason,
        },
      }));
      if (confirmed.length > 0) {
        setSetDrawerSelectionMap((prev) => ({
          ...prev,
          [group.key]: [primary.id, ...confirmed.map((m) => m.id)],
        }));
      }
    } catch (err) {
      setSetDrawerAiResults((prev) => ({
        ...prev,
        [group.key]: { error: err.message || "Could not verify photos." },
      }));
    } finally {
      setCheckingDrawerGroupKey("");
    }
  };

  const resolveAndLinkSetSelections = useCallback(
    (savedItemId, queueEntryId, selectedKeys, queueSnapshot = null, syncedTags = null) => {
      if (!savedItemId) return;
      const queueList = queueSnapshot || queueRef.current || [];
      const directItemIds = [];
      const unsavedTargetQueueIds = new Set();
      const nextPending = [];

      // 1. Resolve any previously pending cross-queue links targeting this newly saved queue item
      if (queueEntryId && pendingQueueSetLinksRef.current.length > 0) {
        pendingQueueSetLinksRef.current.forEach((link) => {
          if (link.targetQueueId === queueEntryId && link.sourceItemId && link.sourceItemId !== savedItemId) {
            directItemIds.push(link.sourceItemId);
          } else {
            nextPending.push(link);
          }
        });
      } else {
        nextPending.push(...pendingQueueSetLinksRef.current);
      }

      // 2. Process currently selected inline match keys
      (selectedKeys || []).forEach((key) => {
        if (!key || key === savedItemId) return;
        const queueMatch = queueList.find((q) => q.id === key || q.savedItemId === key);
        if (queueMatch) {
          if (queueMatch.savedItemId && queueMatch.savedItemId !== savedItemId) {
            directItemIds.push(queueMatch.savedItemId);
          } else if (!queueMatch.savedItemId && queueMatch.id !== queueEntryId) {
            unsavedTargetQueueIds.add(queueMatch.id);
            nextPending.push({ sourceItemId: savedItemId, targetQueueId: queueMatch.id });
          }
        } else {
          directItemIds.push(key);
        }
      });

      pendingQueueSetLinksRef.current = nextPending;

      // Pre-fill matching unsaved queue items with shared set fields (even if already analyzed)
      // and lock those fields out of aiFields so a late background AI finish won't overwrite them.
      if (syncedTags && unsavedTargetQueueIds.size > 0) {
        const syncedAesthetics = dedupeCaseInsensitive(syncedTags.aesthetics || []);
        const syncedOccasions = dedupeCaseInsensitive((syncedTags.occasions || []).map(normalizePracticalityTag));
        const lockedKeys = [
          "aesthetics",
          "occasions",
          ...(syncedTags.color_family ? ["color_family"] : []),
          ...(Array.isArray(syncedTags.secondary_colors) ? ["secondary_colors"] : []),
          ...(syncedTags.color_name ? ["color_name"] : []),
          ...(syncedTags.pattern ? ["pattern"] : []),
          ...(syncedTags.undertone ? ["undertone"] : []),
          ...(syncedTags.source ? ["source"] : []),
          ...(syncedTags.brand ? ["brand"] : []),
        ];
        const nextQueue = queueRef.current.map((q) => {
          if (!unsavedTargetQueueIds.has(q.id)) return q;
          const nextAiFields = new Set(q.aiFields || []);
          lockedKeys.forEach((k) => nextAiFields.delete(k));
          return {
            ...q,
            aiFields: nextAiFields,
            form: {
              ...q.form,
              aesthetics: syncedAesthetics,
              occasions: syncedOccasions,
              ...(syncedTags.color_family ? { color_family: syncedTags.color_family } : {}),
              ...(Array.isArray(syncedTags.secondary_colors)
                ? { secondary_colors: syncedTags.secondary_colors }
                : {}),
              ...(syncedTags.color_name ? { color_name: syncedTags.color_name } : {}),
              ...(syncedTags.pattern ? { pattern: syncedTags.pattern } : {}),
              ...(syncedTags.undertone ? { undertone: syncedTags.undertone } : {}),
              ...(syncedTags.source ? { source: syncedTags.source } : {}),
              ...(syncedTags.brand ? { brand: syncedTags.brand } : {}),
            },
          };
        });
        queueRef.current = nextQueue;
        setUploadQueue(nextQueue);
      }

      if (directItemIds.length > 0) {
        linkItemsIntoSet([savedItemId, ...directItemIds], "", syncedTags);
      }
    },
    [linkItemsIntoSet]
  );

  const editNavIndex = useMemo(
    () => (editingItemId ? activeClosetPool.findIndex((i) => i.id === editingItemId) : -1),
    [editingItemId, activeClosetPool]
  );

  const handleSkipQueueItem = () => {
    const updated = queueRef.current.map((q, idx) =>
      idx === queueIndex ? { ...q, status: "skipped", form: itemForm, aiFields: new Set(aiGeneratedFields) } : q
    );
    queueRef.current = updated;
    setUploadQueue(updated);
    const nextPending = updated.findIndex((q, idx) => idx > queueIndex && q.status === "pending");
    if (nextPending !== -1) selectQueueIndex(nextPending, updated);
    else setShowReviewSkippedPrompt(true);
  };

  const handleQueueNext = async () => {
    if (savingItem || uploading) return;
    const currentEntry = queueRef.current[queueIndex];
    if (!currentEntry) return;

    setFormError("");
    const { error: validationError } = validateAndBuildItemPayload(itemForm);
    if (validationError) {
      setFormError(validationError);
      return;
    }

    setSavingItem(true);
    try {
      let formToSave = itemForm;
      if (hasPendingPhotoBake) {
        const committedUrl = await commitPendingPhotoEdits();
        formToSave = { ...itemForm, image_url: committedUrl };
      }
      const { payload: finalPayload } = validateAndBuildItemPayload(formToSave);
      const existingId = currentEntry.savedItemId || null;
      const { data, error } = existingId
        ? await supabase.from("items").update(finalPayload).eq("id", existingId).select().single()
        : await supabase.from("items").insert([finalPayload]).select().single();
      if (error) throw error;

      setItems((prev) => (existingId ? prev.map((i) => (i.id === existingId ? data : i)) : [data, ...prev]));
      commitSavedItemSideEffects(data, formToSave);
      resolveAndLinkSetSelections(
        data.id,
        currentEntry.id,
        selectedSetMatchIds,
        queueRef.current,
        selectedSetMatchIds.length > 0 ? buildSyncedSetFields(finalPayload, formToSave) : null
      );
      recordCorrection(currentEntry.aiOriginal, formToSave);

      const updated = queueRef.current.map((q, idx) =>
        idx === queueIndex
          ? {
              ...q,
              status: "saved",
              savedItemId: data.id,
              form: { ...formToSave },
              aiFields: new Set(aiGeneratedFields),
              photoEdit: DEFAULT_PHOTO_EDIT,
              selectedSetMatchIds: [],
              error: "",
            }
          : q
      );
      queueRef.current = updated;
      setUploadQueue(updated);
      setSelectedSetMatchIds([]);

      if (queueIndex < updated.length - 1) {
        selectQueueIndex(queueIndex + 1, updated);
      } else if (updated.some((q) => q.status === "skipped")) {
        setShowReviewSkippedPrompt(true);
      } else {
        const totalSaved = updated.filter((q) => q.status === "saved").length;
        setExportToast(`Saved ${totalSaved} piece${totalSaved === 1 ? "" : "s"}`);
        exitQueueToCloset();
      }
    } catch (err) {
      setFormError(err.message || "Could not save piece");
    } finally {
      setSavingItem(false);
    }
  };

  const handleRemovePhoto = () => {
    setItemForm((prev) => ({ ...prev, image_url: "" }));
    setPhotoEdit(DEFAULT_PHOTO_EDIT);
    setPhotoEditError("");
    setAutofillError("");
  };

  const addAestheticTag = (raw) => {
    const clean = raw.trim();
    if (!clean) return;
    if (
      ALL_OCCASION_AND_PRACTICALITY_TAGS.some(
        (t) => t.toLowerCase() === clean.toLowerCase()
      )
    ) {
      setFormError(`"${clean}" belongs under Occasion or Practicality, not Aesthetics.`);
      return;
    }
    markFormFieldManual("aesthetics");
    rememberSessionAesthetic(clean);
    setItemForm((prev) =>
      prev.aesthetics.some((a) => a.toLowerCase() === clean.toLowerCase())
        ? prev
        : { ...prev, aesthetics: [...prev.aesthetics, clean] }
    );
    setAestheticDraft("");
    setAestheticCandidates((prev) => prev.filter((t) => t.toLowerCase() !== clean.toLowerCase()));
    setFormError("");
  };

  const handleSuggestAesthetics = async () => {
    if (!itemForm.image_url) {
      setAestheticSuggestError("Add a photo first to get tag ideas.");
      return;
    }
    const reqId = suggestAestheticsReqRef.current + 1;
    suggestAestheticsReqRef.current = reqId;
    setSuggestingAesthetics(true);
    setAestheticSuggestError("");
    try {
      const liveTasteProfile = {
        ...closetTasteProfile,
        topAesthetics: dedupeCaseInsensitive([
          ...(sessionAestheticTagsRef.current || []),
          ...(closetTasteProfile.topAesthetics || []),
        ]).slice(0, 10),
      };
      const data = await analyzeItemPhoto(itemForm.image_url, liveTasteProfile, {
        mode: "suggest_aesthetics",
        existingTags: itemForm.aesthetics,
        itemContext: {
          name: itemForm.name,
          category: itemForm.category,
          color_name: itemForm.color_name,
          color_family: itemForm.color_family,
        },
        correctionSummary: summarizeCorrectionMemory(correctionMemoryRef.current),
      });
      if (suggestAestheticsReqRef.current !== reqId) return;
      const existingLower = new Set((itemForm.aesthetics || []).map((t) => t.toLowerCase()));
      const next = (Array.isArray(data?.aesthetics) ? data.aesthetics : []).filter(
        (t) => t && !existingLower.has(t.toLowerCase())
      );
      setAestheticCandidates(next);
      if (!next.length) {
        setAestheticSuggestError("No additional tag ideas found for this photo.");
      }
    } catch (err) {
      if (suggestAestheticsReqRef.current !== reqId) return;
      setAestheticSuggestError(err.message || "Could not suggest aesthetic tags.");
    } finally {
      if (suggestAestheticsReqRef.current === reqId) setSuggestingAesthetics(false);
    }
  };

  const removeAestheticTag = (tag) => {
    markFormFieldManual("aesthetics");
    setItemForm((prev) => ({ ...prev, aesthetics: prev.aesthetics.filter((a) => a !== tag) }));
  };

  const toggleItemOccasion = (tag) => {
    markFormFieldManual("occasions");
    setItemForm((prev) => ({
      ...prev,
      occasions: prev.occasions.includes(tag) ? prev.occasions.filter((t) => t !== tag) : [...prev.occasions, tag],
    }));
  };

  const savedQueueForms = useMemo(
    () => uploadQueue.filter((q, idx) => idx !== queueIndex && q.status === "saved").map((q) => q.form).filter((f) => f?.name),
    [uploadQueue, queueIndex]
  );

  const currentQueueSavedId = uploadQueue[queueIndex]?.savedItemId || null;

  const duplicateMatch = useMemo(() => {
    if (editingItemId) return null;
    const comparableItems = currentQueueSavedId ? items.filter((i) => i.id !== currentQueueSavedId) : items;
    return findDuplicateMatch(itemForm, comparableItems, savedQueueForms);
  }, [editingItemId, currentQueueSavedId, itemForm, items, savedQueueForms]);
  const skippedEntries = useMemo(() => uploadQueue.filter((q) => q.status === "skipped"), [uploadQueue]);

  const exitQueueToCloset = () => {
    if (editingItemId && closetScrollRef.current !== null) shouldRestoreScrollRef.current = true;
    setShowReviewSkippedPrompt(false);
    setShowExitQueueDialog(false);
    setPendingExitAction(null);
    setExitingQueueSave(false);
    activeAnalysisIdsRef.current.clear();
    setAnalyzing(false);
    setUploadQueue([]);
    setQueueIndex(0);
    setIsAddingPiece(false);
    setEditingItemId(null);
    setAiGeneratedFields(new Set());
    suggestAestheticsReqRef.current += 1;
    setSuggestingAesthetics(false);
    setAestheticCandidates([]);
    setAestheticSuggestError("");
    setPhotoEdit(DEFAULT_PHOTO_EDIT);
    setPhotoEditError("");
    setSelectedSetMatchIds([]);
    setInlineSetAiResults({});
    setInlineSetAiError("");
    pendingQueueSetLinksRef.current = [];
    setItemForm(EMPTY_PIECE);
  };

  const performExitAction = (action) => {
    exitQueueToCloset();
    if (action?.type === "tab" && action.tabId) {
      setActiveTab(action.tabId);
      setOutfitView("list");
      setIsPlanningTrip(false);
      setFormError("");
    }
  };

  const requestExitQueue = (action = { type: "closet" }) => {
    if (!editingItemId && uploadQueue.length > 1 && uploadQueue.some((q) => q.status !== "saved")) {
      setPendingExitAction(action);
      setShowExitQueueDialog(true);
      return;
    }
    performExitAction(action);
  };

  const handleSaveAndExitQueue = async () => {
    if (exitingQueueSave) return;
    setExitingQueueSave(true);
    setFormError("");

    const snapshot = queueRef.current.map((q, idx) =>
      idx === queueIndex
        ? { ...q, form: itemForm, aiFields: new Set(aiGeneratedFields), photoEdit }
        : q
    );

    const savedRecords = [];
    const savedBrandEntries = [];
    const savedPatternEntries = [];
    let savedCount = 0;

    try {
      for (let i = 0; i < snapshot.length; i++) {
        const entry = snapshot[i];
        // Skip untouched already-saved items; always upsert unsaved valid items and the active item if valid.
        if (entry.status === "saved" && i !== queueIndex) continue;
        const { error: validationError } = validateAndBuildItemPayload(entry.form);
        if (validationError) continue; // Drop incomplete items per handoff spec

        let entryForm = entry.form;
        const entryEdit = entry.photoEdit;
        if (
          entryEdit &&
          entryForm.image_url &&
          (Math.abs(entryEdit.zoom - 1) > 0.001 || entryEdit.rotation !== 0 || entryEdit.flipH)
        ) {
          const file = await bakePhotoEditsToFile(entryForm.image_url, entryEdit);
          const uploadedUrl = await uploadToImageKit(file);
          entryForm = { ...entryForm, image_url: uploadedUrl };
        }
        const { payload } = validateAndBuildItemPayload(entryForm);

        const existingId = entry.savedItemId || null;
        const { data, error } = existingId
          ? await supabase.from("items").update(payload).eq("id", existingId).select().single()
          : await supabase.from("items").insert([payload]).select().single();
        if (error) throw error;
        recordCorrection(entry.aiOriginal, entryForm);
        commitSavedItemSideEffects(data, entryForm, { persistMeta: false });
        savedBrandEntries.push({ id: data.id, brand: entryForm.brand });
        savedPatternEntries.push({ id: data.id, pattern: entryForm.pattern });
        savedRecords.push({ data, isUpdate: Boolean(existingId) });
        if (!existingId || entry.status !== "saved") savedCount += 1;
        snapshot[i] = { ...entry, savedItemId: data.id, status: "saved" };
        const entrySelectedMatches = i === queueIndex ? selectedSetMatchIds : entry.selectedSetMatchIds || [];
        resolveAndLinkSetSelections(
          data.id,
          entry.id,
          entrySelectedMatches,
          snapshot,
          entrySelectedMatches.length > 0 ? buildSyncedSetFields(payload, entryForm) : null
        );
      }

      if (savedBrandEntries.length > 0) {
        saveItemBrandsBatch(savedBrandEntries);
      }
      if (savedPatternEntries.length > 0) {
        saveItemPatternsBatch(savedPatternEntries);
      }

      if (savedRecords.length > 0) {
        setItems((prev) => {
          let next = [...prev];
          savedRecords.forEach(({ data, isUpdate }) => {
            if (isUpdate) next = next.map((item) => (item.id === data.id ? data : item));
            else next = [data, ...next];
          });
          return next;
        });
      }

      if (savedCount > 0) {
        setExportToast(`Saved ${savedCount} piece${savedCount === 1 ? "" : "s"}`);
      }

      performExitAction(pendingExitAction || { type: "closet" });
    } catch (err) {
      setFormError(err.message || "Could not save queue items before exiting");
      setShowExitQueueDialog(false);
      setExitingQueueSave(false);
    }
  };

  const exitQueueStats = useMemo(() => {
    const snapshot = uploadQueue.map((q, idx) => (idx === queueIndex ? { ...q, form: itemForm } : q));
    let readyToSave = 0;
    let incomplete = 0;
    let alreadySaved = 0;
    snapshot.forEach((entry, idx) => {
      if (entry.status === "saved" && idx !== queueIndex) {
        alreadySaved += 1;
        return;
      }
      const { error } = validateAndBuildItemPayload(entry.form);
      if (entry.status === "saved") {
        alreadySaved += 1;
      } else if (error) {
        incomplete += 1;
      } else {
        readyToSave += 1;
      }
    });
    return { readyToSave, incomplete, alreadySaved };
  }, [uploadQueue, queueIndex, itemForm]);

  const saveCurrentItemRecord = async ({ stayOpen = false } = {}) => {
    setFormError("");
    const { error: validationError } = validateAndBuildItemPayload(itemForm);
    if (validationError) {
      setFormError(validationError);
      return false;
    }

    setSavingItem(true);
    try {
      let formToSave = itemForm;
      if (hasPendingPhotoBake) {
        const committedUrl = await commitPendingPhotoEdits();
        formToSave = { ...itemForm, image_url: committedUrl };
      }
      const { payload: finalPayload } = validateAndBuildItemPayload(formToSave);

      if (editingItemId) {
        const { data, error } = await supabase
          .from("items")
          .update(finalPayload)
          .eq("id", editingItemId)
          .select()
          .single();
        if (error) throw error;
        commitSavedItemSideEffects(data, formToSave, { rememberAesthetics: false });
        const existingSet = Object.values(itemSetsRef.current || {}).find((g) =>
          (g?.itemIds || []).includes(data.id)
        );
        const syncedTagsPayload = { aesthetics: finalPayload.aesthetics, occasions: finalPayload.occasions };
        if (selectedSetMatchIds.length > 0) {
          resolveAndLinkSetSelections(data.id, null, selectedSetMatchIds, [], syncedTagsPayload);
        } else if (existingSet && (existingSet.itemIds || []).length > 1) {
          syncSetMemberTags(existingSet.itemIds, syncedTagsPayload);
        }
        const nextItems = items.map((i) => (i.id === editingItemId ? data : i));
        setItems(nextItems);
        setCanvasItems((prev) => prev.map((i) => (i.id === editingItemId ? data : i)));
        await syncOutfitStatusesWithItems(nextItems);
        if (!stayOpen) exitQueueToCloset();
        return true;
      }

      const currentQueueEntry = uploadQueue.length > 0 ? queueRef.current[queueIndex] : null;
      const existingQueueId = currentQueueEntry?.savedItemId || null;

      const { data, error } = existingQueueId
        ? await supabase.from("items").update(finalPayload).eq("id", existingQueueId).select().single()
        : await supabase.from("items").insert([finalPayload]).select().single();
      if (error) throw error;

      setItems((prev) => (existingQueueId ? prev.map((i) => (i.id === existingQueueId ? data : i)) : [data, ...prev]));
      commitSavedItemSideEffects(data, formToSave);
      resolveAndLinkSetSelections(
        data.id,
        currentQueueEntry?.id || null,
        selectedSetMatchIds,
        queueRef.current,
        selectedSetMatchIds.length > 0 ? buildSyncedSetFields(finalPayload, formToSave) : null
      );
      recordCorrection(currentQueueEntry?.aiOriginal || singleAiOriginalRef.current, formToSave);
      singleAiOriginalRef.current = null;

      if (uploadQueue.length > 0) {
        const updated = queueRef.current.map((q, idx) =>
          idx === queueIndex
            ? {
                ...q,
                status: "saved",
                savedItemId: data.id,
                form: { ...formToSave },
                aiFields: new Set(aiGeneratedFields),
                photoEdit: DEFAULT_PHOTO_EDIT,
                selectedSetMatchIds: [],
                error: "",
              }
            : q
        );
        queueRef.current = updated;
        setUploadQueue(updated);
        const nextPending = updated.findIndex((q, idx) => idx > queueIndex && q.status === "pending");
        if (nextPending !== -1) {
          selectQueueIndex(nextPending, updated);
        } else if (updated.some((q) => q.status === "skipped")) {
          setShowReviewSkippedPrompt(true);
        } else {
          exitQueueToCloset();
          requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "smooth" }));
        }
      }
      return true;
    } catch (err) {
      setFormError(err.message || "Could not save piece");
      return false;
    } finally {
      setSavingItem(false);
    }
  };

  const stepEditPiece = async (delta) => {
    if (editNavIndex === -1 || savingItem) return;
    const next = activeClosetPool[editNavIndex + delta];
    if (!next) return;

    const saved = await saveCurrentItemRecord({ stayOpen: true });
    if (!saved) return;

    openEditPieceView(next);
    requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "smooth" }));
  };

  const handleSaveItem = async (e) => {
    e.preventDefault();
    if (!editingItemId && uploadQueue.length > 1) {
      await handleQueueNext();
      return;
    }
    await saveCurrentItemRecord({ stayOpen: false });
  };

  const auditItems = useMemo(() => {
    const flaggedTagRe = /^(grunge|streetwear)$/i;
    return items
      .filter((item) => item && !isItemDeleted(item) && !archivedSet.has(item.id))
      .map((item) => {
        const missing = [];
        if (!itemPatterns[item.id]) missing.push("pattern");
        if (!item.undertone) missing.push("undertone");
        if (!item.color_name) missing.push("color_name");
        if (!itemBrands[item.id]) missing.push("brand");
        if (!item.source) missing.push("source");
        const flaggedTags = [];
        if ((item.color_name || "").trim().toLowerCase() === "espresso") flaggedTags.push("Espresso");
        (Array.isArray(item.aesthetics) ? item.aesthetics : []).forEach((tag) => {
          if (flaggedTagRe.test(String(tag || "").trim())) flaggedTags.push(tag);
        });
        return { item, missing, flaggedTags };
      })
      .filter((entry) => entry.missing.length > 0 || entry.flaggedTags.length > 0);
  }, [items, isItemDeleted, archivedSet, itemPatterns, itemBrands]);

  const filteredAuditItems = useMemo(() => {
    if (auditFilter === "all") return auditItems;
    if (auditFilter === "tags") return auditItems.filter((e) => e.flaggedTags.length > 0);
    return auditItems.filter((e) => e.missing.includes(auditFilter));
  }, [auditItems, auditFilter]);

  const handleSaveAuditField = async (itemId, field, rawVal) => {
    const clean = String(rawVal || "").trim();
    setAuditItemErrors((prev) => {
      if (!prev[itemId]) return prev;
      const next = { ...prev };
      delete next[itemId];
      return next;
    });
    if (field === "pattern") {
      saveItemPatternsBatch([{ id: itemId, pattern: clean }]);
      if (clean) rememberSessionPattern(clean);
      return;
    }
    if (field === "brand") {
      saveItemBrandsBatch([{ id: itemId, brand: clean }]);
      if (clean) rememberSessionBrand(clean);
      return;
    }
    const patch = { [field]: clean || null };
    setItems((prev) => prev.map((i) => (i.id === itemId ? { ...i, ...patch } : i)));
    setCanvasItems((prev) => prev.map((i) => (i.id === itemId ? { ...i, ...patch } : i)));
    if (field === "source" && clean) rememberSessionStore(clean);
    const { error } = await supabase.from("items").update(patch).eq("id", itemId);
    if (error) {
      setAuditItemErrors((prev) => ({
        ...prev,
        [itemId]: String(error.message || "Could not save field.").split("\n")[0].slice(0, 120),
      }));
    }
  };

  const handleFillAuditBlanks = async (entry) => {
    const visualMissing = entry.missing.filter((f) => ["pattern", "undertone", "color_name"].includes(f));
    if (!visualMissing.length || !entry.item.image_url || fillingAuditItemId) return;
    setFillingAuditItemId(entry.item.id);
    setAuditItemErrors((prev) => {
      const next = { ...prev };
      delete next[entry.item.id];
      return next;
    });
    try {
      const data = await analyzeItemPhoto(entry.item.image_url, null, {
        mode: "fill_blanks",
        missingFields: visualMissing,
        itemContext: {
          name: entry.item.name,
          category: entry.item.category,
          color_family: entry.item.color_family,
          undertone: entry.item.undertone,
        },
      });
      if (data.pattern && !itemPatternsRef.current?.[entry.item.id]) {
        saveItemPatternsBatch([{ id: entry.item.id, pattern: data.pattern }]);
        rememberSessionPattern(data.pattern);
      }
      const patch = {};
      if (data.undertone && !entry.item.undertone) patch.undertone = data.undertone;
      if (data.color_name && !entry.item.color_name) patch.color_name = data.color_name;
      if (Object.keys(patch).length > 0) {
        setItems((prev) => prev.map((i) => (i.id === entry.item.id ? { ...i, ...patch } : i)));
        setCanvasItems((prev) => prev.map((i) => (i.id === entry.item.id ? { ...i, ...patch } : i)));
        const { error } = await supabase.from("items").update(patch).eq("id", entry.item.id);
        if (error) throw error;
      }
    } catch (err) {
      setAuditItemErrors((prev) => ({
        ...prev,
        [entry.item.id]: String(err?.message || "Could not fill blanks.").split("\n")[0].slice(0, 120),
      }));
    } finally {
      setFillingAuditItemId("");
    }
  };

  const handleDeleteItem = async (item) => {
    if (!window.confirm(`Move "${item.name}" to Recently deleted?`)) return;
    await softDeleteItems([item]);
  };

  const inferredSeasons = useMemo(() => inferSeasons(canvasItems), [canvasItems]);
  const inferredAesthetic = useMemo(() => {
    const counts = {};
    canvasItems.forEach((item) =>
      (Array.isArray(item.aesthetics) ? item.aesthetics : []).forEach((tag) => {
        counts[tag] = (counts[tag] || 0) + 1;
      })
    );
    return Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0] || refAesthetics[0] || "";
  }, [canvasItems, refAesthetics]);

  const canvasColorPalette = useMemo(() => getOutfitColorPalette(canvasItems), [canvasItems]);

  const persistOutfit = async ({ asDraft = false } = {}) => {
    if (canvasItems.length === 0) return;
    const trimmedName = outfitName.trim();
    if (!asDraft && !trimmedName) return;
    const finalName = trimmedName || "Blank canvas";
    const allReady = canvasItems.every((i) => !isPieceUnavailable(i));
    const nextStatus = asDraft ? "In progress" : allReady ? "Completed" : "In progress";

    setSavingOutfit(true);
    try {
      let targetOutfitId = editingOutfitId;
      if (targetOutfitId) {
        const { error: updErr } = await supabase
          .from("outfits")
          .update({
            name: finalName,
            aesthetics: inferredAesthetic ? [inferredAesthetic] : [],
            status: nextStatus,
          })
          .eq("id", targetOutfitId);
        if (updErr) throw updErr;
        await supabase.from("outfit_items").delete().eq("outfit_id", targetOutfitId);
      } else {
        const { data: outfitRow, error: outfitErr } = await supabase
          .from("outfits")
          .insert([{
            name: finalName,
            aesthetics: inferredAesthetic ? [inferredAesthetic] : [],
            status: nextStatus,
          }])
          .select()
          .single();
        if (outfitErr) throw outfitErr;
        targetOutfitId = outfitRow.id;
      }

      const joinRows = canvasItems.map((item) => ({ outfit_id: targetOutfitId, item_id: item.id }));
      const { error: joinErr } = await supabase.from("outfit_items").insert(joinRows);
      if (joinErr) throw joinErr;

      await fetchCloset(false);
      clearDraft();
      setOutfitView("list");
      setActiveTab("outfits");
    } catch (err) {
      setDbError(err.message || "Could not save outfit");
    } finally {
      setSavingOutfit(false);
    }
  };

  const openOutfitInCanvas = (outfit) => {
    const linkedPieces = (outfit.outfit_items || []).map((l) => itemsById[l.item_id]).filter(Boolean);
    setEditingOutfitId(outfit.id);
    setOutfitName(outfit.name || "Blank canvas");
    setOutfitDescription(buildOutfitDescription(linkedPieces));
    setCanvasSeasons(inferSeasons(linkedPieces));
    loadItemsIntoMoodboard(linkedPieces, outfit.name || "Blank canvas");
  };

  const handleDuplicateOutfit = async (outfit) => {
    try {
      const { data: newOutfit, error } = await supabase
        .from("outfits")
        .insert([{ name: `${outfit.name} (copy)`, aesthetics: outfit.aesthetics || [], status: outfit.status || "Completed" }])
        .select()
        .single();
      if (error) throw error;
      const joinRows = (outfit.outfit_items || []).map((link) => ({ outfit_id: newOutfit.id, item_id: link.item_id }));
      if (joinRows.length) await supabase.from("outfit_items").insert(joinRows);
      await fetchCloset(false);
    } catch (err) {
      setDbError(err.message || "Could not duplicate outfit");
    }
  };

  const openEditOutfitModal = (outfit) => {
    setEditingOutfit(outfit);
    setEditOutfitForm({ name: outfit.name || "", status: outfit.status || "Completed", aesthetics: outfit.aesthetics || [] });
    setEditOutfitAestheticDraft("");
  };

  const handleUpdateOutfit = async (e) => {
    e.preventDefault();
    if (!editingOutfit || !editOutfitForm.name.trim()) return;
    setSavingEditedOutfit(true);
    try {
      const { data, error } = await supabase
        .from("outfits")
        .update({ name: editOutfitForm.name.trim(), status: editOutfitForm.status, aesthetics: editOutfitForm.aesthetics })
        .eq("id", editingOutfit.id)
        .select("*, outfit_items(item_id)")
        .single();
      if (error) throw error;
      setOutfits((prev) => prev.map((o) => (o.id === editingOutfit.id ? data : o)));
      setEditingOutfit(null);
    } finally {
      setSavingEditedOutfit(false);
    }
  };

  const handleDeleteOutfit = async (outfit) => {
    if (!window.confirm(`Move "${outfit.name}" to Recently deleted?`)) return;
    await softDeleteOutfits([outfit]);
  };

  const filteredCitySuggestions = useMemo(() => {
    const q = cityQuery.trim().toLowerCase();
    if (!q) return [];
    return CITY_SUGGESTIONS.filter((c) => c.toLowerCase().includes(q) && !tripDestinations.includes(c)).slice(0, 6);
  }, [cityQuery, tripDestinations]);

  const addDestination = (city) => {
    const clean = (city || "").trim();
    if (!clean || tripDestinations.includes(clean)) return;
    setTripDestinations((prev) => [...prev, clean]);
    setCityQuery("");
    setCityDropdownOpen(false);
  };

  const removeDestination = (city) => setTripDestinations((prev) => prev.filter((c) => c !== city));

  const handleSaveTrip = async (e) => {
    e.preventDefault();
    if (!tripDestinations.length) return;
    setSavingTrip(true);
    const title = tripTitle.trim() || tripDestinations.join(" and ");
    if (!tripsUsingLocal) {
      try {
        const { data, error } = await supabase
          .from("trips")
          .insert([{ title, destinations: tripDestinations, start_date: tripStartDate || null, end_date: tripEndDate || null }])
          .select()
          .single();
        if (!error && data) {
          setTrips((prev) => [{ id: data.id, title: data.title, destinations: data.destinations || [], startDate: data.start_date || "", endDate: data.end_date || "" }, ...prev]);
          setIsPlanningTrip(false);
          setSavingTrip(false);
          return;
        }
      } catch {}
    }
    setTrips((prev) => [{ id: `trip-${Date.now()}`, title, destinations: tripDestinations, startDate: tripStartDate, endDate: tripEndDate }, ...prev]);
    setIsPlanningTrip(false);
    setSavingTrip(false);
  };

  const handleDeleteTrip = async (tripId) => {
    if (!window.confirm("Remove this trip?")) return;
    setTrips((prev) => prev.filter((t) => t.id !== tripId));
  };

  const filteredTrips = useMemo(() => {
    const q = tripSearch.trim().toLowerCase();
    if (!q) return trips;
    return trips.filter((t) => (t.title || "").toLowerCase().includes(q) || (t.destinations || []).some((d) => d.toLowerCase().includes(q)));
  }, [trips, tripSearch]);

  const { upcomingTrips, pastTrips } = useMemo(() => {
    const todayIso = getLocalTodayIso();
    const upcoming = [];
    const past = [];
    filteredTrips.forEach((t) => {
      const compareDate = t.endDate || t.startDate;
      if (compareDate && compareDate < todayIso) past.push(t);
      else upcoming.push(t);
    });
    return { upcomingTrips: upcoming, pastTrips: past };
  }, [filteredTrips]);

  const outfitCountByItemId = useMemo(() => {
    const counts = {};
    outfits.forEach((o) => {
      if (isOutfitDeleted(o)) return;
      const seen = new Set();
      (o.outfit_items || []).forEach((link) => {
        if (!seen.has(link.item_id)) {
          seen.add(link.item_id);
          counts[link.item_id] = (counts[link.item_id] || 0) + 1;
        }
      });
    });
    return counts;
  }, [outfits, isOutfitDeleted]);

  const availableOutfitAesthetics = useMemo(() => {
    const set = new Set();
    outfits.forEach((o) => {
      if (!isOutfitDeleted(o)) (o.aesthetics || []).forEach((a) => set.add(a));
    });
    return Array.from(set);
  }, [outfits, isOutfitDeleted]);

  const filteredAndSortedItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = activeClosetPool.filter((item) => {
      if (favoritesOnly && !favoriteSet.has(item.id)) return false;
      const groupSet = setByItemId[item.id];
      if (setsOnly && !groupSet) return false;
      if (categoryFilters.length && !categoryFilters.includes(item.category)) return false;
      if (colorFamilyFilters.length) {
        const itemColors = getItemColorFamilies(item).map((c) => c.toLowerCase());
        if (!colorFamilyFilters.some((c) => itemColors.includes(c.toLowerCase()))) return false;
      }
      if (undertoneFilters.length && !undertoneFilters.includes(item.undertone)) return false;
      if (statusFilters.length && !statusFilters.includes(item.status)) return false;
      const itemOccasions = Array.isArray(item.occasions) ? item.occasions.map(normalizePracticalityTag) : [];
      if (occasionFilters.length && !occasionFilters.some((t) => itemOccasions.includes(t))) return false;
      if (!q) return true;
      return (
        (item.name || "").toLowerCase().includes(q) ||
        (item.color_name || "").toLowerCase().includes(q) ||
        getItemColorFamilies(item).some((c) => c.toLowerCase().includes(q)) ||
        (item.source || "").toLowerCase().includes(q) ||
        (itemBrands[item.id] || "").toLowerCase().includes(q) ||
        (itemPatterns[item.id] || "").toLowerCase().includes(q) ||
        (groupSet?.name || "").toLowerCase().includes(q) ||
        (item.aesthetics || []).some((a) => a.toLowerCase().includes(q))
      );
    });
    const dir = closetSortDir === "asc" ? 1 : -1;
    return [...filtered].sort((a, b) => {
      if (closetSortBy === "alpha") return (a.name || "").localeCompare(b.name || "") * dir;
      if (closetSortBy === "color") {
        const ca = getItemColorScore(a);
        const cb = getItemColorScore(b);
        return ca.score !== cb.score ? (ca.score - cb.score) * dir : ca.label.localeCompare(cb.label) * dir;
      }
      return ((a.created_at ? new Date(a.created_at).getTime() : 0) - (b.created_at ? new Date(b.created_at).getTime() : 0)) * dir;
    });
  }, [activeClosetPool, favoritesOnly, favoriteSet, setsOnly, setByItemId, categoryFilters, colorFamilyFilters, undertoneFilters, statusFilters, occasionFilters, searchQuery, closetSortBy, closetSortDir, itemBrands, itemPatterns]);

  useEffect(() => setVisibleCount(INFINITE_SCROLL_STEP), [searchQuery, categoryFilters, setsOnly, colorFamilyFilters, undertoneFilters, statusFilters, occasionFilters, favoritesOnly, archivedOnly, deletedItemsOnly, closetSortBy, closetSortDir, activeTab]);
  const visibleClosetItems = useMemo(() => filteredAndSortedItems.slice(0, visibleCount), [filteredAndSortedItems, visibleCount]);

  const groupedClosetSets = useMemo(() => {
    if (!setsOnly) return [];
    const byId = new Map();
    filteredAndSortedItems.forEach((item) => {
      const group = setByItemId[item.id];
      if (!group) return;
      if (!byId.has(group.id)) {
        byId.set(group.id, { ...group, members: [], allMemberCount: (group.itemIds || []).length });
      }
      byId.get(group.id).members.push(item);
    });
    return Array.from(byId.values());
  }, [setsOnly, filteredAndSortedItems, setByItemId]);

  useEffect(() => {
    const el = loadMoreSentinelRef.current;
    if (!el || activeTab !== "closet" || isAddingPiece || visibleCount >= filteredAndSortedItems.length) return;
    const observer = new IntersectionObserver((entries) => {
      if (entries[0]?.isIntersecting) setVisibleCount((prev) => Math.min(filteredAndSortedItems.length, prev + INFINITE_SCROLL_STEP));
    }, { rootMargin: "320px" });
    observer.observe(el);
    return () => observer.disconnect();
  }, [activeTab, isAddingPiece, visibleCount, filteredAndSortedItems.length]);

  const filteredDrawerItems = useMemo(() => {
    const q = drawerSearch.trim().toLowerCase();
    return items.filter((item) => {
      if (isItemDeleted(item)) return false;
      if (archivedSet.has(item.id) && !drawerIncludeArchived) return false;
      if (drawerCategory !== "All" && item.category !== drawerCategory) return false;
      if (drawerColorFilter !== "All") {
        const itemColors = getItemColorFamilies(item).map((c) => c.toLowerCase());
        if (!itemColors.includes(drawerColorFilter.toLowerCase())) return false;
      }
      if (!q) return true;
      return (item.name || "").toLowerCase().includes(q) || (item.color_name || "").toLowerCase().includes(q);
    });
  }, [items, archivedSet, isItemDeleted, drawerSearch, drawerCategory, drawerColorFilter, drawerIncludeArchived]);

  const activeOutfitPool = useMemo(
    () =>
      outfits.filter((outfit) => {
        const deleted = isOutfitDeleted(outfit);
        if (outfitDeletedOnly) return deleted;
        if (deleted) return false;
        if (outfitArchivedOnly && !outfit.is_archived) return false;
        if (outfitFavoritesOnly && !outfit.is_favorite) return false;
        return true;
      }),
    [outfits, isOutfitDeleted, outfitDeletedOnly, outfitArchivedOnly, outfitFavoritesOnly]
  );

  const filteredAndSortedOutfits = useMemo(() => {
    const q = outfitSearch.trim().toLowerCase();
    const filtered = activeOutfitPool.filter((outfit) => {
      const linkedPieces = (outfit.outfit_items || []).map((l) => itemsById[l.item_id]).filter(Boolean);
      const outfitPalette = getOutfitColorPalette(linkedPieces);
      if (outfitPieceFilterId && !(outfit.outfit_items || []).some((l) => l.item_id === outfitPieceFilterId)) return false;
      const status = outfit.status === "Complete" ? "Completed" : outfit.status;
      if (outfitStatusFilters.length && !outfitStatusFilters.includes(status)) return false;
      if (outfitAestheticFilters.length && !(outfit.aesthetics || []).some((a) => outfitAestheticFilters.includes(a))) return false;
      if (outfitColorFilters.length) {
        const lowerPalette = outfitPalette.all.map((c) => c.toLowerCase());
        const pieceMatch = linkedPieces.some((p) => {
          const pc = getItemColorFamilies(p).map((c) => c.toLowerCase());
          return outfitColorFilters.some((f) => pc.includes(f.toLowerCase()));
        });
        if (!pieceMatch && !outfitColorFilters.some((f) => lowerPalette.includes(f.toLowerCase()))) return false;
      }
      if (outfitUndertoneFilters.length && !linkedPieces.some((p) => outfitUndertoneFilters.includes(p.undertone))) return false;
      if (outfitOccasionFilters.length && !linkedPieces.some((p) => Array.isArray(p.occasions) && outfitOccasionFilters.some((t) => p.occasions.map(normalizePracticalityTag).includes(t)))) return false;
      if (!q) return true;
      return (outfit.name || "").toLowerCase().includes(q) || (outfit.aesthetics || []).some((a) => a.toLowerCase().includes(q));
    });
    const dir = outfitSortDir === "asc" ? 1 : -1;
    return [...filtered].sort((a, b) => {
      if (outfitSortBy === "alpha") return (a.name || "").localeCompare(b.name || "") * dir;
      if (outfitSortBy === "color") {
        const ma = getOutfitColorMetric((a.outfit_items || []).map((l) => itemsById[l.item_id]).filter(Boolean));
        const mb = getOutfitColorMetric((b.outfit_items || []).map((l) => itemsById[l.item_id]).filter(Boolean));
        if (!ma && !mb) return 0;
        if (!ma) return 1;
        if (!mb) return -1;
        return ma.score !== mb.score ? (ma.score - mb.score) * dir : ma.label.localeCompare(mb.label) * dir;
      }
      return ((a.created_at ? new Date(a.created_at).getTime() : 0) - (b.created_at ? new Date(b.created_at).getTime() : 0)) * dir;
    });
  }, [activeOutfitPool, outfitPieceFilterId, outfitSearch, outfitColorFilters, outfitAestheticFilters, outfitUndertoneFilters, outfitStatusFilters, outfitOccasionFilters, itemsById, outfitSortBy, outfitSortDir]);

  const canvasIds = useMemo(() => new Set(canvasItems.map((i) => i.id)), [canvasItems]);
  const filledCategories = useMemo(() => new Set(canvasItems.map((i) => i.category)), [canvasItems]);

  const missingOutfitChecklist = useMemo(() => {
    const hasOnePiece = filledCategories.has("Dresses") || filledCategories.has("Jumpsuits");
    const missing = [];
    if (!hasOnePiece) {
      if (!filledCategories.has("Tops")) missing.push("Tops");
      if (!filledCategories.has("Bottoms")) missing.push("Bottoms");
    }
    if (!filledCategories.has("Shoes")) missing.push("Shoes");
    if (!filledCategories.has("Bags")) missing.push("Bags");
    if (!filledCategories.has("Glasses")) missing.push("Glasses");
    if (!filledCategories.has("Earrings") && !filledCategories.has("Jewelry")) missing.push("Earrings");
    return CATEGORIES.map((c) => c.name).filter((name) => missing.includes(name));
  }, [filledCategories]);

  const suggestedOutfitNames = useMemo(
    () => (canvasItems.length < 3 ? [] : pickWordplayTitles(canvasItems, refAesthetics)),
    [canvasItems, refAesthetics]
  );

  const suggestedPieces = useMemo(() => {
    if (!canvasItems.length) return [];
    const candidateCats = Array.from(new Set([...missingOutfitChecklist, ...EXTRA_SUGGESTION_CATEGORIES])).filter(
      (cat) => MULTI_SUGGEST_CATEGORIES.has(cat) || !filledCategories.has(cat)
    );
    return candidateCats
      .map((cat) => {
        const candidates = items.filter(
          (item) => !archivedSet.has(item.id) && !isItemDeleted(item) && item.category === cat && !canvasIds.has(item.id)
        );
        if (!candidates.length) return null;
        const scored = candidates
          .map((item) => ({
            item,
            score: getAestheticOverlapScore(item.aesthetics, [inferredAesthetic, ...refAesthetics]),
          }))
          .sort((a, b) => b.score - a.score);
        return { category: cat, item: scored[0].item };
      })
      .filter(Boolean)
      .slice(0, 6);
  }, [items, archivedSet, isItemDeleted, canvasIds, filledCategories, missingOutfitChecklist, inferredAesthetic, refAesthetics, canvasItems.length]);

  const addToCanvas = (item) => {
    if (canvasIds.has(item.id)) {
      setSelectedId(item.id);
      setSelectedCanvasIds([item.id]);
      return;
    }
    const hasOuterwear = canvasItems.some((i) => i.category === "Outerwear") || item.category === "Outerwear";
    const initialPos = getMoodboardLayout(item.category, canvasItems.length, {
      hasOuterwear,
      tiltOffset: arrangeTiltOffset,
      itemId: item.id,
    });
    const nextItems = [...canvasItems, item];
    const nextLayouts = { ...layouts, [item.id]: initialPos };
    setCanvasItems(nextItems);
    setLayouts(nextLayouts);
    setSelectedId(item.id);
    setSelectedCanvasIds([item.id]);
    if (!canvasSeasons.length) setCanvasSeasons(inferSeasons(nextItems));
    pushHistory(nextItems, nextLayouts);
  };

  const handleAddSetToLook = (setItems) => {
    const validPieces = (setItems || []).filter(Boolean);
    if (!validPieces.length) return;
    const toAdd = validPieces.filter((i) => !canvasIds.has(i.id));
    if (toAdd.length > 0) {
      const hasOuterwear =
        canvasItems.some((i) => i.category === "Outerwear") ||
        toAdd.some((i) => i.category === "Outerwear");
      const nextItems = [...canvasItems, ...toAdd];
      const nextLayouts = { ...layouts };
      toAdd.forEach((item, idx) => {
        nextLayouts[item.id] = getMoodboardLayout(item.category, canvasItems.length + idx, {
          hasOuterwear,
          tiltOffset: arrangeTiltOffset,
          itemId: item.id,
        });
      });
      setCanvasItems(nextItems);
      setLayouts(nextLayouts);
      setSelectedId(toAdd[toAdd.length - 1].id);
      setSelectedCanvasIds(toAdd.map((i) => i.id));
      if (!canvasSeasons.length) setCanvasSeasons(inferSeasons(nextItems));
      pushHistory(nextItems, nextLayouts);
    } else {
      setSelectedId(validPieces[0].id);
      setSelectedCanvasIds(validPieces.map((i) => i.id));
    }
    setActiveTab("outfits");
    setOutfitView("style");
  };

  const loadItemsIntoMoodboard = (pieceList, suggestedTitle = "") => {
    const hasOuterwear = pieceList.some((i) => i.category === "Outerwear");
    const loadTiltOffset = Math.floor(Math.random() * INTENTIONAL_TILTS.length);
    setArrangeTiltOffset(loadTiltOffset);
    const nextLayouts = {};
    pieceList.forEach((item, idx) => {
      nextLayouts[item.id] = getMoodboardLayout(item.category, idx, {
        hasOuterwear,
        tiltOffset: loadTiltOffset,
        itemId: item.id,
      });
    });
    setCanvasItems(pieceList);
    setLayouts(nextLayouts);
    setSelectedId(pieceList[0]?.id || null);
    setSelectedCanvasIds(pieceList[0] ? [pieceList[0].id] : []);
    const fallbackTitle = suggestedTitle || pickWordplayTitles(pieceList, refAesthetics)[0] || "Blank canvas";
    setOutfitName(fallbackTitle);
    setCanvasSeasons(inferSeasons(pieceList));
    setOutfitDescription((prev) => prev || buildOutfitDescription(pieceList));
    setCanvasHistory([{ canvasItems: pieceList, layouts: nextLayouts }]);
    setHistoryIndex(0);
    setOutfitView("style");
    setActiveTab("outfits");
  };

  const runReferenceAnalysis = useCallback(
    async (imageUrl, overrideAesthetics = null) => {
      if (!imageUrl) return;
      setTranslatingRef(true);
      setTranslateError("");
      try {
        const data = await analyzeItemPhoto(imageUrl, closetTasteProfile, { mode: "outfit_reference" });
        const aesthetics = overrideAesthetics || (Array.isArray(data?.aesthetics) && data.aesthetics.length ? data.aesthetics.slice(0, 3) : ["Vintage"]);
        const seasons = Array.isArray(data?.seasons) && data.seasons.length ? data.seasons : ["Fall"];
        const summary = data?.styleSummary || data?.name || "Curated look with distinct silhouette and era cues.";
        const pieces =
          Array.isArray(data?.pieces) && data.pieces.length
            ? data.pieces
            : [{ category: data?.category || "Tops", colorFamily: data?.color_family || "", query: data?.name || "" }];

        const pool = items.filter((i) => !archivedSet.has(i.id) && !isItemDeleted(i));
        const { groups, precheckedIds } = matchDetectedPiecesToCloset(pieces, aesthetics, pool);

        setRefStyleSummary(summary);
        setRefAesthetics(aesthetics);
        setRefSeasons(seasons);
        setRefMatchGroups(groups);
        setSelectedRefMatchIds(precheckedIds);
      } catch (err) {
        setTranslateError(err.message || "Could not analyze reference photo.");
      } finally {
        setTranslatingRef(false);
      }
    },
    [closetTasteProfile, items, archivedSet, isItemDeleted]
  );

  const handleRefFileUpload = async (file) => {
    if (!file) return;
    if (refPreviewUrl?.startsWith("blob:")) URL.revokeObjectURL(refPreviewUrl);
    const localUrl = URL.createObjectURL(file);
    setRefPreviewUrl(localUrl);
    setTranslateError("");
    try {
      const uploadedUrl = await uploadToImageKit(file);
      setRefUrl(uploadedUrl);
      await runReferenceAnalysis(uploadedUrl);
    } catch (err) {
      setTranslateError(err.message || "Reference upload failed.");
    }
  };

  const processRefFiles = (fileList) => {
    const allImages = Array.from(fileList || []).filter((f) => f.type.startsWith("image/"));
    if (!allImages.length) return;
    let files = allImages;
    if (files.length > BULK_MAX_FILES) {
      if (!window.confirm(`Only the first ${BULK_MAX_FILES} can be queued at once—continue?`)) return;
      files = allImages.slice(0, BULK_MAX_FILES);
    }
    setRefQueue(files.map((f, idx) => ({ id: `ref-${Date.now()}-${idx}`, fileName: f.name, file: f })));
    setRefQueueIndex(0);
    handleRefFileUpload(files[0]);
  };

  const recomputeMatchesForTags = (nextAesthetics) => {
    if (!refMatchGroups.length) return;
    const pool = items.filter((i) => !archivedSet.has(i.id) && !isItemDeleted(i));
    const specs = refMatchGroups.map((g) => g.spec);
    const { groups, precheckedIds } = matchDetectedPiecesToCloset(specs, nextAesthetics, pool);
    setRefMatchGroups(groups);
    setSelectedRefMatchIds(precheckedIds);
  };

  const categoryOrder = useMemo(
    () => new Map(CATEGORIES.map((c, idx) => [c.name, idx])),
    []
  );

  const orderedRefMatchGroups = useMemo(
    () =>
      [...refMatchGroups].sort(
        (a, b) =>
          (categoryOrder.get(a.spec?.category) ?? 999) -
          (categoryOrder.get(b.spec?.category) ?? 999)
      ),
    [refMatchGroups, categoryOrder]
  );

  const applyTranslatedLook = (matched, mode = "replace") => {
    if (refSeasons.length) setCanvasSeasons(refSeasons);
    if (mode === "append" && canvasItems.length > 0) {
      const existingIds = new Set(canvasItems.map((i) => i.id));
      const additions = matched.filter((m) => !existingIds.has(m.id));
      const nextItems = [...canvasItems, ...additions];
      const hasOuterwear = nextItems.some((i) => i.category === "Outerwear");
      const nextLayouts = { ...layouts };
      additions.forEach((item, idx) => {
        nextLayouts[item.id] = getMoodboardLayout(item.category, canvasItems.length + idx, {
          hasOuterwear,
          tiltOffset: arrangeTiltOffset,
          itemId: item.id,
        });
      });
      setCanvasItems(nextItems);
      setLayouts(nextLayouts);
      pushHistory(nextItems, nextLayouts);
    } else {
      loadItemsIntoMoodboard(matched);
    }
    setDraftConflict(null);
    setOutfitView("style");
  };

  const handleTranslateLookSubmit = () => {
    const allMatched = refMatchGroups.flatMap((g) => g.matches);
    const chosen = selectedRefMatchIds.map((id) => allMatched.find((m) => m.id === id) || itemsById[id]).filter(Boolean);
    if (canvasItems.length > 0) {
      setDraftConflict({ matched: chosen });
      return;
    }
    applyTranslatedLook(chosen, "replace");
  };

  const handleGenerateBackdrop = async () => {
    if (canvasItems.length < 2) return;
    const nextVariation = backdropGenCount + 1;
    setBackdropGenCount(nextVariation);
    setGeneratingBackdrop(true);
    setBackdropGenNotice("");
    const colorSummary = Array.from(
      new Set(canvasItems.flatMap((i) => [i.color_name || i.color_family, ...(i.secondary_colors || [])]).filter(Boolean))
    ).join(", ");
    const prompt = `Editorial fashion photography backdrop for "${outfitName.trim() || "Blank canvas"}" (${inferredAesthetic || "eclectic"}), mood colors ${colorSummary || "neutral"}. Variation #${nextVariation}.`;
    try {
      const res = await fetch("/api/generate-backdrop", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, variation: nextVariation }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const rawErr = String(data?.error || `Request failed (${res.status})`).split("\n")[0].trim();
        setBackdropGenNotice(rawErr.length > 120 ? `${rawErr.slice(0, 117)}...` : rawErr);
        return;
      }
      if (data?.imageUrl) setCanvasBgUrl(data.imageUrl);
      else setBackdropGenNotice("No image URL returned from /api/generate-backdrop.");
    } catch (err) {
      setBackdropGenNotice(err?.message || "Could not reach /api/generate-backdrop.");
    } finally {
      setGeneratingBackdrop(false);
    }
  };

  const handleExportCanvasDownload = async () => {
    setExportToast("");
    const result = await exportOutfitCanvasPng({
      canvasItems,
      layouts,
      canvasBgUrl,
      canvasBgTone,
      stickerOutline,
      fileName: `${(outfitName.trim() || "styled-look").toLowerCase().replace(/\s+/g, "-")}.png`,
    });
    if (result?.ok && result.destination) setExportToast(result.destination);
    else if (result && !result.ok) setExportToast(result.reason);
  };

  const openAddDrawer = (preselectCategory = "All") => {
    setDrawerMode("add");
    setSwapTargetId(null);
    setPreviewSwapItemId(null);
    setDrawerCategory(preselectCategory);
    setDrawerColorFilter("All");
    setDrawerCollapsed(false);
    setDrawerOpen(true);
  };

  const openSwapDrawer = (targetItem) => {
    setDrawerMode("swap");
    setSwapTargetId(targetItem.id);
    setPreviewSwapItemId(null);
    setDrawerCategory(targetItem.category || "All");
    setDrawerColorFilter("All");
    setDrawerCollapsed(false);
    setDrawerOpen(true);
  };

  const confirmSwapItem = () => {
    if (!swapTargetId || !previewSwapItemId) return;
    const replacement = itemsById[previewSwapItemId];
    if (!replacement) return;
    const nextItems = canvasItems.map((i) => (i.id === swapTargetId ? replacement : i));
    const nextLayouts = { ...layouts };
    nextLayouts[replacement.id] = layouts[swapTargetId] || getMoodboardLayout(replacement.category, 0, { tiltOffset: arrangeTiltOffset, itemId: replacement.id });
    if (replacement.id !== swapTargetId) delete nextLayouts[swapTargetId];
    setCanvasItems(nextItems);
    setLayouts(nextLayouts);
    setSelectedId(replacement.id);
    setSelectedCanvasIds([replacement.id]);
    setPreviewSwapItemId(null);
    setSwapTargetId(null);
    setDrawerCollapsed(false);
    setDrawerOpen(false);
    pushHistory(nextItems, nextLayouts);
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    setDrawerCollapsed(false);
  };

  const removeFromCanvas = useCallback(
    (id) => {
      const nextItems = canvasItems.filter((i) => i.id !== id);
      const nextLayouts = { ...layouts };
      delete nextLayouts[id];
      setCanvasItems(nextItems);
      setLayouts(nextLayouts);
      if (selectedId === id) setSelectedId(null);
      setSelectedCanvasIds((prev) => prev.filter((x) => x !== id));
      pushHistory(nextItems, nextLayouts);
    },
    [canvasItems, layouts, selectedId, pushHistory]
  );

  const updatePieceLayout = (id, updater) => {
    setLayouts((prev) => {
      const current = prev[id] || { x: 50, y: 50, width: 28, rotation: 0, z: 20 };
      const next = typeof updater === "function" ? updater(current) : { ...current, ...updater };
      return { ...prev, [id]: next };
    });
  };

  const handlePiecePointerDown = (e, id) => {
    e.stopPropagation();
    setSelectedId(id);
    setSelectedCanvasIds([id]);
    if (!boardRef.current) return;
    const rect = boardRef.current.getBoundingClientRect();
    const pos = layouts[id] || { x: 50, y: 50, width: 28, rotation: 0, z: 20 };
    dragRef.current = { id, startX: e.clientX, startY: e.clientY, originX: pos.x, originY: pos.y, boardW: rect.width, boardH: rect.height };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePiecePointerMove = (e) => {
    if (!dragRef.current) return;
    const { id, startX, startY, originX, originY, boardW, boardH } = dragRef.current;
    updatePieceLayout(id, (cur) => ({
      ...cur,
      x: Math.min(92, Math.max(8, originX + ((e.clientX - startX) / boardW) * 100)),
      y: Math.min(92, Math.max(8, originY + ((e.clientY - startY) / boardH) * 100)),
    }));
  };

  const handlePiecePointerUp = () => {
    if (!dragRef.current) return;
    dragRef.current = null;
    pushHistory(canvasItems, layouts);
  };

  const handleResizePointerDown = (e, id, corner) => {
    e.stopPropagation();
    if (!boardRef.current) return;
    const rect = boardRef.current.getBoundingClientRect();
    const pos = layouts[id] || { x: 50, y: 50, width: 28, rotation: 0, z: 20 };
    resizeRef.current = { id, corner, startX: e.clientX, originWidth: pos.width, boardW: rect.width };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handleResizePointerMove = (e) => {
    if (!resizeRef.current) return;
    e.stopPropagation();
    const { id, corner, startX, originWidth, boardW } = resizeRef.current;
    const dir = corner === "tl" || corner === "bl" ? -1 : 1;
    updatePieceLayout(id, (cur) => ({
      ...cur,
      width: Math.min(72, Math.max(10, originWidth + ((e.clientX - startX) / boardW) * 100 * dir * 1.6)),
    }));
  };

  const handleResizePointerUp = (e) => {
    if (!resizeRef.current) return;
    e.stopPropagation();
    resizeRef.current = null;
    pushHistory(canvasItems, layouts);
  };

  const autoRearrangeAll = () => {
    const hasOuterwear = canvasItems.some((i) => i.category === "Outerwear");
    const nextOffset = arrangeTiltOffset + 3;
    setArrangeTiltOffset(nextOffset);
    const nextLayouts = {};
    canvasItems.forEach((item, idx) => {
      nextLayouts[item.id] = getMoodboardLayout(item.category, idx, {
        hasOuterwear,
        preserveWidth: layouts[item.id]?.width ?? null,
        tiltOffset: nextOffset,
        itemId: item.id,
      });
    });
    setLayouts(nextLayouts);
    pushHistory(canvasItems, nextLayouts);
  };

  useEffect(() => {
    if (activeTab !== "outfits" || outfitView !== "style") return;
    const onKeyDown = (e) => {
      const tag = e.target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT") return;
      const isMod = e.metaKey || e.ctrlKey;
      if (isMod && e.key.toLowerCase() === "z" && !e.shiftKey) { e.preventDefault(); handleUndo(); }
      else if ((isMod && e.key.toLowerCase() === "z" && e.shiftKey) || (isMod && e.key.toLowerCase() === "y")) { e.preventDefault(); handleRedo(); }
      else if ((e.key === "Delete" || e.key === "Backspace") && selectedId) { e.preventDefault(); removeFromCanvas(selectedId); }
      else if (e.key === "Escape") { setSelectedId(null); setSelectedCanvasIds([]); setCompareInspoOpen(false); }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeTab, outfitView, handleUndo, handleRedo, selectedId, removeFromCanvas]);

  const selectedItem = selectedId ? canvasItems.find((i) => i.id === selectedId) : null;
  const activeRefImage = refPreviewUrl || refUrl;
  const canvasToneClass = canvasBgTone === "white" ? "bg-white" : canvasBgTone === "charcoal" ? "bg-stone-800" : "bg-[#f6f1ea]";

  const navTabs = [
    { id: "closet", label: "Closet", icon: HangerIcon },
    { id: "outfits", label: "Outfits", icon: Shirt },
    { id: "insights", label: "Style forecast", icon: BarChart3 },
    { id: "trips", label: "Trips", icon: MapPin },
  ];

  const todayIso = getLocalTodayIso();
  const closetGridClass = gridCols === 5 ? "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5" : "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3";
  const trendCards = useMemo(() => [...customTrendCards, ...STARTER_TREND_CARDS], [customTrendCards]);

  const weeklyTrendMatches = useMemo(() => {
    const pool = items.filter((i) => !archivedSet.has(i.id) && !isItemDeleted(i));
    const filtered = trendTierFilter === "all" ? weeklyTrends : weeklyTrends.filter((t) => t.tier === trendTierFilter);
    return filtered.map((trend) => ({
      ...trend,
      matchedItems: pool.map((item) => ({ item, score: scoreItemForTrend(item, trend) })).filter((x) => x.score >= 2).sort((a, b) => b.score - a.score).slice(0, 4).map((x) => x.item),
    }));
  }, [items, archivedSet, isItemDeleted, weeklyTrends, trendTierFilter]);

  const secondaryColorOptions = useMemo(
    () => COLOR_FAMILY_DATA.filter((c) => c.name !== itemForm.color_family),
    [itemForm.color_family]
  );

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-stone-50 text-stone-900 font-sans pb-24">
      <header className="sticky top-0 z-30 w-full border-b border-stone-200 bg-white/95 backdrop-blur">
        <div className="w-full px-3 sm:px-4 py-3 sm:py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-4">
          <button onClick={() => switchTab("closet")} className="text-left group shrink-0">
            <h1 className="text-lg sm:text-xl font-semibold tracking-tight group-hover:text-stone-600 transition">
              Fortune Favors a Theme
            </h1>
          </button>
          <nav className="grid grid-cols-2 sm:flex items-center gap-1.5 w-full sm:w-auto">
            {navTabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => switchTab(id)}
                className={`inline-flex items-center justify-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                  activeTab === id ? "bg-stone-900 text-white" : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"
                }`}
              >
                <Icon className="w-4 h-4" />
                <span>{label}</span>
              </button>
            ))}
          </nav>
        </div>
      </header>

      <main className="w-full px-3 sm:px-4 py-4">
        {dbError && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 text-left">
            <strong>Notice:</strong> {dbError}
          </div>
        )}

        {exportToast && (
          <div className="fixed bottom-5 right-5 z-50 rounded-full bg-stone-900 text-white px-4 py-2 text-xs font-medium shadow-lg">
            {exportToast}
          </div>
        )}

        {/* INSIGHTS / STYLE FORECAST TAB */}
        {activeTab === "insights" && (
          <div className="space-y-6 text-left w-full">
            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold">Style forecast</h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  Your closet breakdown, missing pieces, and weekly trend radar.
                </p>
              </div>
              <button type="button" onClick={handleGenerateInsights} className="inline-flex items-center gap-2 rounded-full bg-stone-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-stone-700">
                <Sparkles className="w-4 h-4" />
                Style forecast
              </button>
            </div>
            {insightHistory.length > 0 && (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {insightHistory.map((snap) => (
                  <div key={snap.id} className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold">{formatInsightTimestamp(snap.createdAt)}</span>
                      <button type="button" onClick={() => setInsightHistory((prev) => prev.filter((x) => x.id !== snap.id))} className="text-stone-400 hover:text-rose-600">
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-xs text-stone-600">{snap.pieceCount} pieces · {snap.outfitCount} outfits</p>
                    <div className="flex flex-wrap gap-1.5">
                      {(snap.topAesthetics || []).map(([tag, n]) => (
                        <span key={tag} className="text-[11px] px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-800">{tag} · {n}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
            <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="text-base font-semibold">Weekly trend feed</h3>
                <div className="flex items-center gap-1.5">
                  {["all", "general", "specific"].map((t) => (
                    <button key={t} type="button" onClick={() => setTrendTierFilter(t)} className={`rounded-full px-2.5 py-1 text-xs border ${trendTierFilter === t ? "bg-stone-900 text-white" : "bg-stone-50 text-stone-700"}`}>
                      {t}
                    </button>
                  ))}
                  <button type="button" disabled={refreshingTrends} onClick={() => refreshWeeklyTrendsFromBackend(true)} className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-xs">
                    <RefreshCw className={`w-3 h-3 ${refreshingTrends ? "animate-spin" : ""}`} />
                    Sync
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {weeklyTrendMatches.map((trend) => (
                  <div key={trend.id} className="rounded-2xl border border-stone-200 bg-stone-50 p-4 flex flex-col gap-3">
                    <a href={trend.sourceUrl} target="_blank" rel="noreferrer" className="text-sm font-semibold underline-offset-4 hover:underline inline-flex items-center gap-1">
                      {trend.name} <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                    <p className="text-xs text-stone-500">{trend.summary}</p>
                    {trend.matchedItems.length > 0 && (
                      <button type="button" onClick={() => loadItemsIntoMoodboard(trend.matchedItems, trend.name)} className="mt-auto rounded-lg bg-stone-900 py-1.5 text-xs font-medium text-white">
                        Recreate with {trend.matchedItems.length} pieces
                      </button>
                    )}
                  </div>
                ))}
              </div>
            </section>
            <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
              <h3 className="text-base font-semibold">Mood radar</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {trendCards.map((card) => (
                  <a key={card.id} href={card.sourceUrl} target="_blank" rel="noreferrer" className="rounded-2xl border border-stone-200 bg-stone-50 overflow-hidden">
                    <img src={card.imageUrl} alt={card.keyword} className="h-36 w-full object-cover" />
                    <div className="p-3 flex items-center justify-between text-xs font-medium">
                      <span>{card.keyword}</span>
                      <span className="text-stone-500">{card.sourceLabel}</span>
                    </div>
                  </a>
                ))}
              </div>
              <form onSubmit={handleAddTrendCard} className="grid grid-cols-1 sm:grid-cols-4 gap-2">
                <input type="text" placeholder="Keyword" value={trendKeywordDraft} onChange={(e) => setTrendKeywordDraft(e.target.value)} className="rounded-lg border px-3 py-2 text-xs" />
                <input type="url" placeholder="Image URL" value={trendImageDraft} onChange={(e) => setTrendImageDraft(e.target.value)} className="rounded-lg border px-3 py-2 text-xs" />
                <input type="url" placeholder="Reference URL" value={trendSourceUrlDraft} onChange={(e) => setTrendSourceUrlDraft(e.target.value)} className="rounded-lg border px-3 py-2 text-xs" />
                <button type="submit" className="rounded-lg bg-stone-900 text-white text-xs font-medium py-2">+ Add trend card</button>
              </form>
            </section>
          </div>
        )}

        {/* CLOSET TAB */}
        {activeTab === "closet" && !isAddingPiece && (
          <div className="w-full">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
              <div className="relative flex-1 min-w-0">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search pieces, eras, aesthetics, stores, or sets"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-full border border-stone-300 bg-white pl-9 pr-9 py-2 text-sm focus:outline-none focus:border-stone-900"
                />
              </div>
              <button onClick={openAddPieceView} className="shrink-0 inline-flex items-center gap-2 rounded-full bg-stone-900 px-5 py-2 text-sm font-medium text-white hover:bg-stone-700">
                <Plus className="w-4 h-4" />
                Add a piece
              </button>
            </div>

            <div className="flex flex-col lg:flex-row gap-4 items-start w-full">
              <aside className="w-full lg:w-64 shrink-0 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm text-left space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-stone-900">Filters</h2>
                  <button
                    type="button"
                    disabled={!hasClosetFilters}
                    onClick={clearAllClosetFilters}
                    className={`text-xs font-medium transition ${
                      hasClosetFilters
                        ? "text-stone-600 hover:text-stone-900"
                        : "text-stone-300 cursor-default"
                    }`}
                  >
                    Clear all filters
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button type="button" onClick={() => toggleClosetTopFilter("favorites")} className={`rounded-full px-2.5 py-1 text-xs border ${favoritesOnly ? "bg-stone-900 text-white" : "bg-stone-50"}`}>Favorites</button>
                  <button type="button" onClick={() => toggleClosetTopFilter("sets")} className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs border ${setsOnly ? "bg-stone-900 text-white border-stone-900" : "bg-stone-50"}`}>
                    <Link2 className="w-3 h-3" />
                    <span>Sets</span>
                  </button>
                  <button type="button" onClick={() => toggleClosetTopFilter("archived")} className={`rounded-full px-2.5 py-1 text-xs border ${archivedOnly ? "bg-stone-900 text-white" : "bg-stone-50"}`}>Archived</button>
                  <button type="button" onClick={() => toggleClosetTopFilter("deleted")} className={`rounded-full px-2.5 py-1 text-xs border ${deletedItemsOnly ? "bg-stone-900 text-white" : "bg-stone-50"}`}>Deleted</button>
                </div>

                <div>
                  <p className="text-xs font-medium text-stone-700 mb-1.5">Item</p>
                  <div className="flex flex-wrap gap-1.5">
                    {CATEGORIES.map(({ name, emoji }) => (
                      <button key={name} onClick={() => setCategoryFilters((prev) => toggleInArray(prev, name))} className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs ${categoryFilters.includes(name) ? "bg-stone-900 text-white" : "bg-stone-50 border border-stone-200 text-stone-600"}`}>
                        <span>{emoji}</span>
                        <span>{name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-medium text-stone-700 mb-1.5">Status</p>
                  <div className="flex flex-wrap gap-1.5">
                    {ITEM_STATUS_OPTIONS.map(({ label, hex }) => (
                      <button key={label} onClick={() => setStatusFilters((prev) => toggleInArray(prev, label))} className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs ${statusFilters.includes(label) ? "bg-stone-900 text-white" : "bg-stone-50 border border-stone-200 text-stone-600"}`}>
                        <ColorDot hex={hex} />
                        <span>{label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-medium text-stone-700 mb-1.5">Color</p>
                  <div className="flex flex-wrap gap-1.5">
                    {COLOR_FAMILY_DATA.map(({ name, shades, isMetallic }) => (
                      <button key={name} onClick={() => setColorFamilyFilters((prev) => toggleInArray(prev, name))} className={`inline-flex items-center gap-1.5 rounded-full pl-1.5 pr-2.5 py-1 text-xs border ${colorFamilyFilters.includes(name) ? "border-stone-900 bg-stone-900 text-white" : "border-stone-200 bg-white text-stone-700"}`}>
                        <FabricSwatch shades={shades} isMetallic={isMetallic} size={16} />
                        <span>{name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-medium text-stone-700 mb-1.5">Undertone</p>
                  <div className="flex flex-wrap gap-1.5">
                    {UNDERTONE_OPTIONS.map(({ label, hex }) => (
                      <button key={label} onClick={() => setUndertoneFilters((prev) => toggleInArray(prev, label))} className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs ${undertoneFilters.includes(label) ? "bg-stone-900 text-white" : "bg-stone-50 border border-stone-200 text-stone-600"}`}>
                        <ColorDot hex={hex} />
                        <span>{label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-medium text-stone-700 mb-1.5">Occasion</p>
                  <div className="flex flex-wrap gap-1.5">
                    {OCCASION_OPTIONS.map((tag) => (
                      <button key={tag} onClick={() => setOccasionFilters((prev) => toggleInArray(prev, tag))} className={`rounded-full px-2.5 py-1 text-xs ${occasionFilters.includes(tag) ? "bg-stone-900 text-white" : "bg-stone-50 border border-stone-200 text-stone-600"}`}>{tag}</button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-medium text-stone-700 mb-1.5">Practicality</p>
                  <div className="flex flex-wrap gap-1.5">
                    {PRACTICALITY_OPTIONS.map((tag) => (
                      <button key={tag} onClick={() => setOccasionFilters((prev) => toggleInArray(prev, tag))} className={`rounded-full px-2.5 py-1 text-xs ${occasionFilters.includes(tag) ? "bg-stone-900 text-white" : "bg-stone-50 border border-stone-200 text-stone-600"}`}>{tag}</button>
                    ))}
                  </div>
                </div>
              </aside>

              <div className="flex-1 w-full min-w-0">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <p className="text-xs text-stone-500 tabular-nums">{filteredAndSortedItems.length} pieces</p>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => setShowAuditDrawer(true)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50 hover:border-stone-300 transition"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Needs details</span>
                      {auditItems.length > 0 && (
                        <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] rounded-full bg-stone-900 px-1 text-[10px] font-semibold text-white tabular-nums">
                          {auditItems.length}
                        </span>
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => setShowSetSuggestionsDrawer(true)}
                      className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50 hover:border-stone-300 transition"
                    >
                      <Link2 className="w-3.5 h-3.5" />
                      <span>Suggested sets</span>
                      {suggestedSetGroups.length > 0 && (
                        <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] rounded-full bg-stone-900 px-1 text-[10px] font-semibold text-white tabular-nums">
                          {suggestedSetGroups.length}
                        </span>
                      )}
                    </button>
                    <div className="inline-flex rounded-full border border-stone-200 bg-white p-0.5">
                      <button type="button" onClick={() => setGridCols(3)} className={`p-1.5 rounded-full ${gridCols === 3 ? "bg-stone-900 text-white" : "text-stone-500"}`}><Columns3 className="w-3.5 h-3.5" /></button>
                      <button type="button" onClick={() => setGridCols(5)} className={`p-1.5 rounded-full ${gridCols === 5 ? "bg-stone-900 text-white" : "text-stone-500"}`}><LayoutGrid className="w-3.5 h-3.5" /></button>
                    </div>
                    <SortDropdown sortBy={closetSortBy} sortDir={closetSortDir} onSelectSort={(k) => handleSortSelect(k, closetSortBy, closetSortDir, setClosetSortBy, setClosetSortDir)} />
                  </div>
                </div>

                {loading ? (
                  <div className="rounded-2xl border bg-white p-10 text-center text-sm text-stone-500">Loading your closet</div>
                ) : (
                  (() => {
                    const renderClosetCard = (item) => {
                      const isChecked = selectedItemSet.has(item.id);
                      const isFav = favoriteSet.has(item.id);
                      const isDeleted = isItemDeleted(item);
                      const aes = Array.isArray(item.aesthetics) ? item.aesthetics : [];
                      const groupSet = setByItemId[item.id];
                      return (
                        <div
                          key={item.id}
                          onClick={() => setSelectedItemIds((prev) => toggleInArray(prev, item.id))}
                          className={`rounded-2xl border bg-white p-3 shadow-sm text-left flex flex-col min-w-0 cursor-pointer transition ${
                            isChecked ? "border-stone-900 ring-1 ring-stone-900" : "border-stone-200 hover:border-stone-300"
                          }`}
                        >
                          <div className="relative aspect-[4/5] w-full rounded-xl bg-stone-50 overflow-hidden flex items-center justify-center p-2">
                            <div className="absolute top-2.5 left-2.5 z-10">
                              <CardCheckbox
                                checked={isChecked}
                                label={`Select ${item.name}`}
                                onChange={() => setSelectedItemIds((prev) => toggleInArray(prev, item.id))}
                              />
                            </div>
                            {groupSet && (
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  jumpToSet(groupSet.id);
                                }}
                                title={groupSet.name || "View set"}
                                aria-label={`Part of set: ${groupSet.name || "Set"}`}
                                className="absolute top-2.5 right-2.5 z-10 inline-flex items-center gap-1 rounded-full border border-stone-200 bg-white/90 px-2 py-0.5 text-[10.5px] font-medium text-stone-700 shadow-xs backdrop-blur-sm hover:border-stone-400 hover:text-stone-900 transition"
                              >
                                <Link2 className="w-3 h-3 shrink-0" />
                                <span className="tabular-nums">{(groupSet.itemIds || []).length}</span>
                              </button>
                            )}
                            <img src={item.image_url} alt={item.name} className="h-full w-full object-contain pointer-events-none" />
                          </div>
                          <div className="flex items-center gap-1 mt-2.5 overflow-x-auto no-scrollbar min-h-[24px]">
                            {aes.map((a) => (
                              <span key={a} className="shrink-0 whitespace-nowrap text-[10.5px] px-2 py-0.5 rounded-full bg-stone-100 text-stone-700">{a}</span>
                            ))}
                          </div>
                          <div className="mt-2 flex items-center gap-1.5 text-xs text-stone-500">
                            <ColorDot hex={ITEM_STATUS_HEX[item.status] || BRAND_COLORS.owned} />
                            <span>{item.status || "Owned"}</span>
                            {outfitCountByItemId[item.id] > 0 && <span>· {outfitCountByItemId[item.id]} outfits</span>}
                          </div>
                          <div className="mt-auto pt-3 space-y-2">
                            {isDeleted ? (
                              <button
                                type="button"
                                onClick={(e) => { e.stopPropagation(); restoreItems([item]); }}
                                className="w-full rounded-lg py-1.5 text-xs font-medium bg-emerald-700 text-white"
                              >
                                Restore piece
                              </button>
                            ) : (
                              <button
                                type="button"
                                onClick={(e) => { e.stopPropagation(); addToCanvas(item); setActiveTab("outfits"); setOutfitView("style"); }}
                                className="w-full rounded-lg py-1.5 text-xs font-medium bg-stone-900 text-white hover:bg-stone-700"
                              >
                                + Add to look
                              </button>
                            )}
                            <div className="flex items-center justify-between px-0.5">
                              <ActionIcon label="Delete" onClick={() => handleDeleteItem(item)} className="text-stone-400 hover:text-rose-600"><Trash2 className="w-3.5 h-3.5" /></ActionIcon>
                              <ActionIcon label="Archive" onClick={() => toggleArchive(item)} className="text-stone-400 hover:text-stone-900"><Archive className="w-3.5 h-3.5" /></ActionIcon>
                              <ActionIcon label="Favorite" onClick={() => toggleFavorite(item.id)} className={isFav ? "text-rose-500" : "text-stone-400"}><Heart className={`w-3.5 h-3.5 ${isFav ? "fill-rose-500" : ""}`} /></ActionIcon>
                              <ActionIcon label="Details" onClick={() => setDetailItem(item)} className="text-stone-400 hover:text-stone-900"><Eye className="w-3.5 h-3.5" /></ActionIcon>
                              <ActionIcon label="Edit" onClick={() => openEditPieceView(item)} className="text-stone-400 hover:text-stone-900"><Pencil className="w-3.5 h-3.5" /></ActionIcon>
                            </div>
                          </div>
                        </div>
                      );
                    };

                    if (setsOnly) {
                      if (groupedClosetSets.length === 0) {
                        return (
                          <div className="rounded-2xl border border-dashed border-stone-200 bg-white p-10 text-center space-y-2">
                            <Link2 className="w-6 h-6 mx-auto text-stone-300" />
                            <p className="text-sm font-medium text-stone-700">No matching sets</p>
                            <p className="text-xs text-stone-500">
                              Select multiple pieces in your closet and tap the chain icon to group them as a set.
                            </p>
                          </div>
                        );
                      }
                      return (
                        <div className="space-y-4">
                          {groupedClosetSets.map((group) => {
                            const isRenaming = renamingSetId === group.id;
                            const isFocused = focusedSetId === group.id;
                            return (
                              <section
                                key={group.id}
                                id={`closet-set-${group.id}`}
                                className={`rounded-2xl border bg-white p-4 space-y-3.5 transition ${
                                  isFocused
                                    ? "border-stone-900 ring-2 ring-stone-900/20 shadow-md"
                                    : "border-stone-200 shadow-xs"
                                }`}
                              >
                                <div className="flex flex-wrap items-center justify-between gap-2 pb-2.5 border-b border-stone-100">
                                  <div className="flex items-center gap-2 min-w-0 flex-1">
                                    <span className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full bg-stone-100 text-stone-700">
                                      <Link2 className="w-3.5 h-3.5" />
                                    </span>
                                    {isRenaming ? (
                                      <form
                                        onSubmit={(e) => {
                                          e.preventDefault();
                                          renameSet(group.id, renameSetDraft);
                                        }}
                                        className="flex items-center gap-1.5 min-w-0 flex-1 max-w-sm"
                                      >
                                        <input
                                          autoFocus
                                          type="text"
                                          value={renameSetDraft}
                                          onChange={(e) => setRenameSetDraft(e.target.value)}
                                          onKeyDown={(e) => {
                                            if (e.key === "Escape") {
                                              setRenamingSetId(null);
                                              setRenameSetDraft("");
                                            }
                                          }}
                                          placeholder="Set name"
                                          className="flex-1 min-w-0 rounded-lg border border-stone-300 bg-white px-2.5 py-1 text-sm font-medium text-stone-900 focus:outline-none focus:border-stone-900"
                                        />
                                        <button
                                          type="submit"
                                          className="rounded-lg bg-stone-900 px-2.5 py-1 text-xs font-medium text-white hover:bg-stone-700"
                                        >
                                          Save
                                        </button>
                                        <button
                                          type="button"
                                          onClick={() => {
                                            setRenamingSetId(null);
                                            setRenameSetDraft("");
                                          }}
                                          className="rounded-lg border border-stone-200 px-2 py-1 text-xs text-stone-600 hover:bg-stone-50"
                                        >
                                          Cancel
                                        </button>
                                      </form>
                                    ) : (
                                      <div className="min-w-0">
                                        <h3 className="text-sm font-semibold text-stone-900 truncate">
                                          {group.name || "Untitled set"}
                                        </h3>
                                        <p className="text-[11px] text-stone-500 tabular-nums">
                                          {group.members.length === group.allMemberCount
                                            ? `${group.members.length} ${group.members.length === 1 ? "piece" : "pieces"}`
                                            : `${group.members.length} of ${group.allMemberCount} pieces shown`}
                                        </p>
                                      </div>
                                    )}
                                  </div>
                                  <div className="flex items-center gap-1.5 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => handleAddSetToLook(group.members)}
                                      className="rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-stone-700"
                                    >
                                      + Add all to look
                                    </button>
                                    {!isRenaming && (
                                      <button
                                        type="button"
                                        onClick={() => {
                                          setRenamingSetId(group.id);
                                          setRenameSetDraft(group.name || "");
                                        }}
                                        className="rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50"
                                      >
                                        Rename
                                      </button>
                                    )}
                                    <button
                                      type="button"
                                      onClick={() => ungroupSet(group.id)}
                                      className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2.5 py-1.5 text-xs font-medium text-stone-600 hover:border-rose-200 hover:text-rose-600 hover:bg-rose-50/40"
                                    >
                                      <Unlink2 className="w-3.5 h-3.5" />
                                      <span>Ungroup</span>
                                    </button>
                                  </div>
                                </div>
                                <div className={`grid ${closetGridClass} gap-3.5`}>
                                  {group.members.map(renderClosetCard)}
                                </div>
                              </section>
                            );
                          })}
                        </div>
                      );
                    }

                    return (
                      <>
                        <div className={`grid ${closetGridClass} gap-3.5`}>
                          {visibleClosetItems.map(renderClosetCard)}
                        </div>
                        {visibleCount < filteredAndSortedItems.length && (
                          <div className="mt-6 flex flex-col items-center gap-2">
                            <div ref={loadMoreSentinelRef} className="h-4 w-full" />
                            <button
                              type="button"
                              onClick={() => setVisibleCount(filteredAndSortedItems.length)}
                              className="rounded-full border border-stone-300 bg-white px-4 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50"
                            >
                              Show all ({filteredAndSortedItems.length - visibleCount} more)
                            </button>
                          </div>
                        )}
                      </>
                    );
                  })()
                )}
              </div>
            </div>
          </div>
        )}

        {/* ADD / EDIT PIECE */}
        {activeTab === "closet" && isAddingPiece && (
          <div className="text-left w-full space-y-4">
            <div className="flex items-center justify-between">
              <button type="button" onClick={() => requestExitQueue({ type: "closet" })} className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900">
                <ArrowLeft className="w-4 h-4" />
                Back to closet
              </button>
              <div className="flex items-center gap-2">
                {!editingItemId && uploadQueue.length > 1 && (
                  <button
                    type="button"
                    disabled={savingItem || uploading}
                    onClick={() => requestExitQueue({ type: "closet" })}
                    className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-3.5 py-1.5 text-xs font-medium text-stone-800 hover:bg-stone-50 disabled:opacity-50"
                  >
                    Finish
                  </button>
                )}
                <button
                  type="button"
                  disabled={analyzing || !itemForm.image_url}
                  onClick={() => runAutoFill(itemForm.image_url, uploadQueue[queueIndex]?.id || null, true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-3.5 py-1.5 text-xs font-medium text-stone-800 hover:bg-stone-50 disabled:opacity-50"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${analyzing ? "animate-spin" : ""}`} />
                  Re-analyze
                </button>
              </div>
            </div>

            <form onSubmit={handleSaveItem} className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
              {uploadQueue.length > 1 && (() => {
                const activeAnalyzingCount = uploadQueue.filter((q) => q.analysisState === "running").length;
                const currentIsRunning = uploadQueue[queueIndex]?.analysisState === "running";
                return (
                <div className="pb-4 border-b border-stone-200/80 space-y-2.5">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-medium tabular-nums">
                        Upload queue · {queueIndex + 1} of {uploadQueue.length}
                      </span>
                      {(currentIsRunning || activeAnalyzingCount > 0) && (
                        <span className="inline-flex items-center gap-1.5 rounded-full bg-stone-100 px-2.5 py-1 text-[11px] font-medium text-stone-600">
                          <span className="h-1.5 w-1.5 rounded-full bg-stone-500 animate-pulse" />
                          {currentIsRunning
                            ? activeAnalyzingCount > 1
                              ? `Analyzing details… (${activeAnalyzingCount}/${ROLLING_ANALYSIS_WINDOW} active)`
                              : "Analyzing details…"
                            : `Pre-analyzing ${activeAnalyzingCount} upcoming…`}
                        </span>
                      )}
                    </div>
                    {skippedEntries.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setShowReviewSkippedPrompt(true)}
                        className="rounded-full bg-amber-600 text-white px-3 py-1"
                      >
                        Revisit skipped pieces? ({skippedEntries.length})
                      </button>
                    )}
                  </div>
                  <div className="flex items-center gap-2.5 overflow-x-auto no-scrollbar p-1">
                    {uploadQueue.map((entry, idx) => {
                      const isCurrent = idx === queueIndex;
                      const thumb = queueThumbUrls[entry.id];
                      const dotColor =
                        entry.status === "saved"
                          ? BRAND_COLORS.owned
                          : entry.status === "skipped"
                            ? "#f59e0b"
                            : entry.analysisState === "done"
                              ? "#0ea5e9"
                              : entry.analysisState === "error"
                                ? BRAND_COLORS.warmAlert
                                : "#a8a29e";
                      const dotTitle =
                        entry.status === "saved"
                          ? "Added to closet"
                          : entry.status === "skipped"
                            ? "Skipped"
                            : entry.analysisState === "done"
                              ? "Analyzed & ready"
                              : entry.analysisState === "running"
                                ? "Analyzing…"
                                : entry.analysisState === "error"
                                  ? "Analysis error"
                                  : "Queued";
                      return (
                        <button
                          key={entry.id}
                          type="button"
                          onClick={() => selectQueueIndex(idx)}
                          className={`relative shrink-0 h-16 w-16 rounded-xl bg-stone-50 p-1 transition ${
                            isCurrent
                              ? "border-2 border-stone-900"
                              : "border border-stone-200 hover:border-stone-400"
                          }`}
                          title={`${entry.fileName} — ${dotTitle}`}
                        >
                          <div className="h-full w-full overflow-hidden rounded-lg flex items-center justify-center">
                            {thumb ? (
                              <img src={thumb} alt={entry.fileName} className="h-full w-full object-contain" />
                            ) : (
                              <span className="text-[10px] text-stone-400">{idx + 1}</span>
                            )}
                          </div>
                          <span
                            className={`absolute bottom-0.5 right-0.5 z-10 h-3 w-3 rounded-full ring-2 ring-white shadow-sm ${
                              entry.status !== "saved" && entry.status !== "skipped" && entry.analysisState === "running"
                                ? "animate-pulse"
                                : ""
                            }`}
                            style={{ backgroundColor: dotColor }}
                            title={dotTitle}
                          />
                        </button>
                      );
                    })}
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-stone-500">
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: BRAND_COLORS.owned }} />
                      Added
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-amber-500" />
                      Skipped
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-sky-500" />
                      Ready
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full bg-stone-400" />
                      Queued
                    </span>
                    <span className="inline-flex items-center gap-1.5">
                      <span className="h-2 w-2 rounded-full" style={{ backgroundColor: BRAND_COLORS.warmAlert }} />
                      Error
                    </span>
                  </div>
                </div>
                );
              })()}

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div
                  onDragOver={(e) => { e.preventDefault(); setIsDraggingFiles(true); }}
                  onDragLeave={() => setIsDraggingFiles(false)}
                  onDrop={(e) => { e.preventDefault(); setIsDraggingFiles(false); processFilesIntoQueue(e.dataTransfer.files); }}
                  className={`lg:col-span-5 lg:sticky lg:top-6 self-start flex flex-col gap-3 rounded-xl border p-4 ${isDraggingFiles ? "border-stone-900 bg-stone-100" : "border-stone-200 bg-stone-50"}`}
                >
                  <label className="text-xs font-medium text-stone-700">Photo *</label>
                  <div className={`relative rounded-xl border border-dashed border-stone-300 bg-white p-3 flex flex-col items-center gap-3 min-h-[280px] ${itemForm.image_url ? "" : "justify-center"}`}>
                    {itemForm.image_url ? (
                      <>
                        <div className="relative w-full h-[340px] flex items-center justify-center">
                          <button type="button" onClick={handleRemovePhoto} className="absolute top-0 right-0 z-20 rounded-full bg-white/95 border border-stone-200 p-1.5 text-stone-500 shadow-sm hover:text-rose-600" aria-label="Remove photo"><X className="w-3.5 h-3.5" /></button>
                          {photoEdit.zoom > 1 && (
                            <span className="pointer-events-none absolute top-0 left-0 z-20 rounded-full bg-stone-900/75 px-2.5 py-0.5 text-[10px] font-medium text-white backdrop-blur-xs">
                              Drag to recenter
                            </span>
                          )}
                          <div
                            onPointerDown={handlePhotoPanStart}
                            onPointerMove={handlePhotoPanMove}
                            onPointerUp={handlePhotoPanEnd}
                            onPointerCancel={handlePhotoPanEnd}
                            className={`relative overflow-hidden rounded-lg flex items-center justify-center max-h-full max-w-full ${
                              photoEdit.zoom > 1 ? "cursor-grab active:cursor-grabbing touch-none" : ""
                            }`}
                          >
                            <img
                              src={itemForm.image_url}
                              alt="Preview"
                              draggable={false}
                              style={{
                                transform: `scale(${photoEdit.zoom}) translate(${photoEdit.panX * 100}%, ${photoEdit.panY * 100}%) rotate(${photoEdit.rotation}deg) scaleX(${photoEdit.flipH ? -1 : 1})`,
                              }}
                              className="max-h-[340px] max-w-full w-auto h-auto object-contain select-none transition-transform duration-100 ease-out"
                            />
                          </div>
                        </div>

                        {/* Compact photo adjustment toolbar right under the image */}
                        <div className="flex flex-wrap items-center justify-center gap-0.5 rounded-full border border-stone-200/90 bg-stone-50/95 px-1.5 py-1 shadow-xs max-w-full">
                          <button
                            type="button"
                            onClick={() => handlePhotoZoom(-0.15)}
                            disabled={applyingPhotoEdit || uploading || photoEdit.zoom <= 0.75}
                            title="Zoom out"
                            aria-label="Zoom out"
                            className="rounded-full p-1.5 text-stone-600 hover:bg-stone-100 hover:text-stone-900 disabled:opacity-35"
                          >
                            <ZoomOut className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={() => setPhotoEdit((prev) => ({ ...prev, zoom: 1, panX: 0, panY: 0 }))}
                            disabled={applyingPhotoEdit || uploading}
                            title="Reset zoom to 100%"
                            className="min-w-[38px] text-center text-[11px] font-medium tabular-nums text-stone-700 hover:text-stone-900 disabled:opacity-40"
                          >
                            {Math.round(photoEdit.zoom * 100)}%
                          </button>
                          <button
                            type="button"
                            onClick={() => handlePhotoZoom(0.15)}
                            disabled={applyingPhotoEdit || uploading || photoEdit.zoom >= 3}
                            title="Zoom in"
                            aria-label="Zoom in"
                            className="rounded-full p-1.5 text-stone-600 hover:bg-stone-100 hover:text-stone-900 disabled:opacity-35"
                          >
                            <ZoomIn className="w-3.5 h-3.5" />
                          </button>
                          <span className="mx-0.5 h-4 w-px bg-stone-200" />
                          <button
                            type="button"
                            onClick={handlePhotoRotate}
                            disabled={applyingPhotoEdit || uploading}
                            title="Rotate 90°"
                            aria-label="Rotate 90 degrees"
                            className="rounded-full p-1.5 text-stone-600 hover:bg-stone-100 hover:text-stone-900 disabled:opacity-35"
                          >
                            <RotateCw className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={handlePhotoFlipH}
                            disabled={applyingPhotoEdit || uploading}
                            title="Flip horizontally"
                            aria-label="Flip horizontally"
                            className={`rounded-full p-1.5 transition disabled:opacity-35 ${
                              hasImageKitFlipH(itemForm.image_url) || photoEdit.flipH
                                ? "bg-stone-900 text-white"
                                : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"
                            }`}
                          >
                            <FlipHorizontal2 className="w-3.5 h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={handlePhotoAutoTrim}
                            disabled={applyingPhotoEdit || uploading}
                            title={hasImageKitAutoTrim(itemForm.image_url) ? "Remove auto-trim" : "Auto-trim empty margins"}
                            aria-label="Auto-trim empty margins"
                            className={`inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-medium transition disabled:opacity-35 ${
                              hasImageKitAutoTrim(itemForm.image_url)
                                ? "bg-stone-900 text-white"
                                : "text-stone-700 hover:bg-stone-100 hover:text-stone-900"
                            }`}
                          >
                            <Crop className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Trim</span>
                          </button>
                          <button
                            type="button"
                            onClick={handlePhotoResetEdits}
                            disabled={applyingPhotoEdit || uploading || !canResetPhoto}
                            title="Reset photo adjustments"
                            aria-label="Reset photo adjustments"
                            className="rounded-full p-1.5 text-stone-600 hover:bg-stone-100 hover:text-stone-900 disabled:opacity-30"
                          >
                            <RotateCcw className="w-3.5 h-3.5" />
                          </button>
                          {hasPendingPhotoBake && (
                            <>
                              <span className="mx-0.5 h-4 w-px bg-stone-200" />
                              <button
                                type="button"
                                onClick={() => commitPendingPhotoEdits().catch(() => {})}
                                disabled={applyingPhotoEdit || uploading}
                                className="inline-flex items-center gap-1 rounded-full bg-stone-900 px-2.5 py-1 text-[11px] font-medium text-white hover:bg-stone-700 disabled:opacity-50"
                              >
                                <Check className="w-3 h-3" />
                                {applyingPhotoEdit ? "Applying…" : "Apply"}
                              </button>
                            </>
                          )}
                        </div>

                        {autofillError && !editingItemId && (
                          <div className="absolute inset-0 z-30 bg-white/80 backdrop-blur-[1px] flex flex-col items-center justify-center p-4 text-center">
                            <button type="button" onClick={() => runAutoFill(itemForm.image_url, uploadQueue[queueIndex]?.id || null, true)} className="inline-flex items-center gap-1.5 rounded-full bg-stone-900 px-4 py-2 text-xs font-medium text-white shadow">
                              <RefreshCw className="w-3.5 h-3.5" />
                              Retry
                            </button>
                          </div>
                        )}
                        <button type="button" onClick={handleRemoveBackgroundNow} disabled={hasBgRemoved(itemForm.image_url)} className="mt-2 w-full rounded-lg border bg-stone-50 px-3 py-2 text-xs font-medium disabled:opacity-50">
                          {hasBgRemoved(itemForm.image_url) ? "Background removed" : "Remove background"}
                        </button>
                      </>
                    ) : (
                      <div className="text-center text-xs text-stone-400 space-y-1">
                        <ImageIcon className="w-7 h-7 mx-auto text-stone-300" />
                        <p>Drag and drop up to 30 photos here</p>
                      </div>
                    )}
                  </div>
                  {photoEditError && <p className="text-xs text-rose-700">{photoEditError}</p>}
                  {autofillError && !editingItemId && <p className="text-xs text-amber-800">{autofillError}</p>}
                  <label className="w-full inline-flex items-center justify-center gap-2 cursor-pointer rounded-lg border bg-white px-4 py-2.5 text-sm font-medium">
                    <Upload className="w-4 h-4" />
                    {uploading ? "Uploading photo" : analyzing ? "Autofilling details" : "Upload photo(s)"}
                    <input type="file" accept="image/*" multiple={!editingItemId} className="hidden" onChange={(e) => processFilesIntoQueue(e.target.files)} />
                  </label>
                  <input type="url" placeholder="Or paste photo URL from the web" value={itemForm.image_url} onChange={(e) => setItemForm({ ...itemForm, image_url: e.target.value })} className="w-full rounded-lg border bg-white px-3 py-2 text-xs" />
                </div>

                <div className="lg:col-span-7 space-y-4">
                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1">Piece name *</label>
                    <input required type="text" value={itemForm.name} onChange={(e) => { markFormFieldManual("name"); setItemForm({ ...itemForm, name: e.target.value }); }} className="w-full rounded-lg border px-3 py-2 text-sm" />
                  </div>

                  {/* Category + Aesthetics */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-stone-600 mb-1.5">Category *</label>
                      <div className="flex flex-wrap gap-1.5">
                        {CATEGORIES.map(({ name, emoji }) => {
                          const active = itemForm.category === name;
                          return (
                            <button
                              key={name}
                              type="button"
                              onClick={() => { markFormFieldManual("category"); setItemForm({ ...itemForm, category: name }); }}
                              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs border transition ${
                                active ? "bg-stone-900 text-white border-stone-900" : "bg-stone-50 text-stone-700 border-stone-200 hover:border-stone-400"
                              }`}
                            >
                              <span className="text-xs leading-none">{emoji}</span>
                              <span>{name}</span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <label className="block text-xs font-medium text-stone-600">Aesthetics</label>
                        <button
                          type="button"
                          onClick={handleSuggestAesthetics}
                          disabled={suggestingAesthetics || !itemForm.image_url}
                          className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-stone-50 px-2.5 py-0.5 text-[11px] font-medium text-stone-700 hover:bg-stone-100 disabled:opacity-45 disabled:cursor-not-allowed transition"
                          title={!itemForm.image_url ? "Upload a photo first" : "Suggest aesthetic tags for this photo"}
                        >
                          <Sparkles className={`w-3 h-3 ${suggestingAesthetics ? "animate-pulse" : ""}`} />
                          {suggestingAesthetics ? "Suggesting…" : "Suggest tags"}
                        </button>
                      </div>
                      <TagTypeahead
                        value={aestheticDraft}
                        onChange={setAestheticDraft}
                        onSelect={(tag) => addAestheticTag(tag)}
                        options={liveAestheticSuggestions}
                        aliases={AESTHETIC_ALIAS_MAP}
                        placeholder="Type an aesthetic (e.g., Utility, Vintage)"
                        customLabel="Add aesthetic"
                      />
                      <div className="flex flex-wrap gap-1.5 mt-2">
                        {itemForm.aesthetics.map((tag) => (
                          <span key={tag} className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-2.5 py-1 text-xs">
                            {tag}
                            <button type="button" onClick={() => removeAestheticTag(tag)}>
                              <X className="w-3 h-3" />
                            </button>
                          </span>
                        ))}
                      </div>
                      {aestheticSuggestError && (
                        <p className="mt-1.5 text-[11px] text-amber-700">{aestheticSuggestError}</p>
                      )}
                      {aestheticCandidates.length > 0 && (
                        <div className="mt-2 rounded-lg border border-stone-200 bg-stone-50/80 px-2.5 py-2">
                          <div className="flex items-center justify-between gap-2 mb-1.5">
                            <span className="text-[11px] font-medium text-stone-500">Tap to add</span>
                            <button
                              type="button"
                              onClick={() => setAestheticCandidates([])}
                              className="text-[11px] text-stone-400 hover:text-stone-700"
                            >
                              Dismiss
                            </button>
                          </div>
                          <div className="flex flex-wrap gap-1.5">
                            {aestheticCandidates.map((tag) => (
                              <button
                                key={tag}
                                type="button"
                                onClick={() => addAestheticTag(tag)}
                                className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-white px-2.5 py-1 text-xs text-stone-700 hover:border-stone-400 hover:bg-stone-100 transition"
                              >
                                <Plus className="w-3 h-3 text-stone-500" />
                                {tag}
                              </button>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                  
                  {/* Side-by-side wrapping color chips: Primary + Primary color name + Undertone | Secondary (hiding primary) + Pattern / Print */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-stone-200/80">
                    <div className="space-y-3">
                      <div>
                        <label className="block text-xs font-medium text-stone-600 mb-1.5">Primary color *</label>
                        <div className="flex flex-wrap gap-1.5">
                          {COLOR_FAMILY_DATA.map(({ name, shades, isMetallic }) => {
                            const active = itemForm.color_family === name;
                            return (
                              <button
                                key={name}
                                type="button"
                                onClick={() => selectPrimaryColor(name)}
                                className={`inline-flex items-center gap-1.5 rounded-full pl-1.5 pr-3 py-1 text-xs border transition ${
                                  active ? "border-stone-900 bg-stone-900 text-white" : "border-stone-200 bg-white text-stone-700 hover:border-stone-400"
                                }`}
                              >
                                <FabricSwatch shades={shades} isMetallic={isMetallic} size={15} />
                                <span>{name}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-stone-600 mb-1">Primary color name</label>
                        <TagTypeahead
                          value={itemForm.color_name}
                          onChange={(val) => {
                            markFormFieldManual("color_name");
                            setItemForm({ ...itemForm, color_name: val });
                          }}
                          onSelect={(val) => {
                            markFormFieldManual("color_name");
                            setItemForm({ ...itemForm, color_name: val });
                          }}
                          options={SHADE_SUGGESTIONS_BY_FAMILY[itemForm.color_family] || []}
                          placeholder="e.g., Taupe, Chocolate, Coral"
                          customLabel="Use shade"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-stone-600 mb-1.5">Undertone</label>
                        <div className="flex flex-wrap gap-1.5">
                          {UNDERTONE_OPTIONS.map(({ label, hex }) => {
                            const active = itemForm.undertone === label;
                            return (
                              <button
                                key={label}
                                type="button"
                                onClick={() => { markFormFieldManual("undertone"); setItemForm({ ...itemForm, undertone: active ? "" : label }); }}
                                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs border transition ${
                                  active ? "bg-stone-900 text-white border-stone-900" : "bg-stone-50 text-stone-700 border-stone-200 hover:border-stone-400"
                                }`}
                              >
                                <ColorDot hex={hex} />
                                <span>{label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <div className="flex items-center justify-between mb-1.5">
                          <label className="text-xs font-medium text-stone-600">Secondary colors (up to {MAX_SECONDARY_COLORS})</label>
                          <span className="text-xs font-medium text-stone-600 tabular-nums">
                            {(itemForm.secondary_colors || []).length}/{MAX_SECONDARY_COLORS}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1.5">
{secondaryColorOptions.map(({ name, shades, isMetallic }) => {
  const active = (itemForm.secondary_colors || []).includes(name);
  const atCap = !active && (itemForm.secondary_colors || []).length >= MAX_SECONDARY_COLORS;
  return (
    <button
      key={name}
      type="button"
      disabled={atCap}
      onClick={(e) => {
        e.preventDefault();
        e.stopPropagation();
        toggleSecondaryColor(name);
      }}
      className={`inline-flex items-center gap-1.5 rounded-full pl-1.5 pr-3 py-1 text-xs border transition disabled:opacity-35 ${
        active
          ? "border-stone-900 bg-stone-900 text-white"
          : "border-stone-200 bg-white text-stone-700 hover:border-stone-400"
      }`}
    >
      <FabricSwatch shades={shades} isMetallic={isMetallic} size={15} />
      <span>{name}</span>
    </button>
  );
})}

                        </div>
                      </div>

                      <div>
                        <label className="block text-xs font-medium text-stone-600 mb-1">Pattern / Print</label>
                        <TagTypeahead
                          value={itemForm.pattern || ""}
                          onChange={(val) => {
                            markFormFieldManual("pattern");
                            setItemForm({ ...itemForm, pattern: val });
                          }}
                          onSelect={(val) => {
                            markFormFieldManual("pattern");
                            rememberSessionPattern(val);
                            setItemForm({ ...itemForm, pattern: val });
                          }}
                          options={livePatternSuggestions}
                          placeholder="e.g., Solid, Plaid, Leopard, Striped"
                          customLabel="Use pattern"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-4 border-t border-stone-200/80">
                    <div>
                      <label className="block text-xs font-medium text-stone-600 mb-1.5">Occasion</label>
                      <div className="flex flex-wrap gap-1.5">
                        {OCCASION_OPTIONS.map((tag) => (
                          <button key={tag} type="button" onClick={() => toggleItemOccasion(tag)} className={`rounded-full px-2.5 py-1 text-xs border ${itemForm.occasions.includes(tag) ? "bg-stone-900 text-white" : "bg-stone-50 text-stone-600"}`}>{tag}</button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-stone-600 mb-1.5">Practicality</label>
                      <div className="flex flex-wrap gap-1.5">
                        {PRACTICALITY_OPTIONS.map((tag) => (
                          <button key={tag} type="button" onClick={() => toggleItemOccasion(tag)} className={`rounded-full px-2.5 py-1 text-xs border ${itemForm.occasions.includes(tag) ? "bg-stone-900 text-white" : "bg-stone-50 text-stone-600"}`}>{tag}</button>
                        ))}
                      </div>
                    </div>
                  </div>
                  <div className="space-y-3 pt-4 border-t border-stone-200/80">
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-medium text-stone-600 mb-1">Store</label>
                        <TagTypeahead
                          value={itemForm.source || ""}
                          onChange={(val) => setItemForm({ ...itemForm, source: val })}
                          onSelect={(val) => {
                            rememberSessionStore(val);
                            setItemForm({ ...itemForm, source: val });
                          }}
                          options={liveStoreSuggestions}
                          placeholder="Where you bought it"
                          customLabel="Use store"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-medium text-stone-600 mb-1">Brand</label>
                        <TagTypeahead
                          value={itemForm.brand || ""}
                          onChange={(val) => setItemForm({ ...itemForm, brand: val })}
                          onSelect={(val) => {
                            rememberSessionBrand(val);
                            setItemForm({ ...itemForm, brand: val });
                          }}
                          options={liveBrandSuggestions}
                          placeholder="Who made it"
                          customLabel="Use brand"
                        />
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <label className="inline-flex items-center gap-2 rounded-lg border bg-stone-50 px-3.5 py-2 text-xs font-medium">
                        <input
                          type="checkbox"
                          checked={Boolean(itemForm.is_thrifted)}
                          onChange={(e) => setItemForm({ ...itemForm, is_thrifted: e.target.checked })}
                        />
                        Thrifted
                      </label>
                      <label className="inline-flex items-center gap-2 rounded-lg border bg-stone-50 px-3.5 py-2 text-xs font-medium">
                        <input
                          type="checkbox"
                          checked={Boolean(itemForm.is_diy)}
                          onChange={(e) => setItemForm({ ...itemForm, is_diy: e.target.checked })}
                        />
                        DIY
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-stone-600 mb-1.5">Status *</label>
                    <div className="grid grid-cols-3 gap-2">
                      {ITEM_STATUS_OPTIONS.map(({ label, emoji }) => (
                        <button key={label} type="button" onClick={() => setItemForm({ ...itemForm, status: label })} className={`rounded-xl border py-2.5 text-xs font-semibold ${itemForm.status === label ? "bg-stone-900 text-white" : "bg-stone-50 text-stone-700"}`}>
                          {emoji} {label}
                        </button>
                      ))}
                    </div>
                  </div>
                  {inlineSetCandidates.length > 0 && (
                    <div className="rounded-xl border border-stone-200 bg-stone-50/80 p-3 space-y-2.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          <Link2 className="w-3.5 h-3.5 text-stone-600 shrink-0" />
                          <span className="text-xs font-medium text-stone-800">Matches with</span>
                          <span className="text-[11px] text-stone-500 truncate">
                            Tap to link as a set
                          </span>
                        </div>
                        <button
                          type="button"
                          onClick={handleCheckInlineSetMatches}
                          disabled={checkingInlineSetMatches}
                          className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-white px-2.5 py-0.5 text-[11px] font-medium text-stone-700 hover:bg-stone-100 disabled:opacity-50 shrink-0"
                        >
                          <Sparkles className={`w-3 h-3 ${checkingInlineSetMatches ? "animate-pulse" : ""}`} />
                          {checkingInlineSetMatches ? "Checking…" : "Check photos"}
                        </button>
                      </div>
                      {inlineSetAiError && (
                        <p className="text-[11px] text-amber-700">{inlineSetAiError}</p>
                      )}
                      <div className="flex gap-2 overflow-x-auto pb-1">
                        {inlineSetCandidates.map((cand) => {
                          const isSelected = selectedSetMatchIds.includes(cand.key);
                          const ai = inlineSetAiResults[cand.key];
                          const aiRejected = ai && !ai.isMatch;
                          const aiConfirmed = ai && ai.isMatch && ai.confidence >= 0.65;
                          const currentKey = editingItemId || uploadQueue[queueIndex]?.savedItemId || uploadQueue[queueIndex]?.id || "";
                          return (
                            <div
                              key={cand.key}
                              className={`relative shrink-0 w-24 rounded-xl border bg-white p-1.5 text-left transition ${
                                isSelected
                                  ? "border-stone-900 ring-1 ring-stone-900"
                                  : aiRejected
                                  ? "border-stone-200 opacity-50"
                                  : "border-stone-200 hover:border-stone-400"
                              }`}
                            >
                              {currentKey && (
                                <button
                                  type="button"
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    dismissSetPairs([makeSetPairKey(currentKey, cand.key)]);
                                    setSelectedSetMatchIds((prev) => prev.filter((id) => id !== cand.key));
                                  }}
                                  title="Not a set — don't suggest again"
                                  aria-label={`Dismiss match ${cand.name}`}
                                  className="absolute -top-1.5 -right-1.5 z-10 rounded-full border border-stone-200 bg-white p-0.5 text-stone-400 shadow-xs hover:text-stone-800"
                                >
                                  <X className="w-3 h-3" />
                                </button>
                              )}
                              <button
                                type="button"
                                onClick={() => {
                                  const alreadySelected = selectedSetMatchIds.includes(cand.key);
                                  setSelectedSetMatchIds((prev) =>
                                    alreadySelected
                                      ? prev.filter((id) => id !== cand.key)
                                      : [...prev, cand.key]
                                  );
                                  // When selecting a matching piece, pull shared set tags & details into this form
                                  // and lock them out of aiFields so a late background AI finish won't overwrite them.
                                  if (!alreadySelected) {
                                    const locked = [];
                                    setItemForm((prev) => {
                                      const next = { ...prev };
                                      if (cand.aesthetics.length > 0) {
                                        next.aesthetics = dedupeCaseInsensitive([
                                          ...(prev.aesthetics || []),
                                          ...cand.aesthetics,
                                        ]);
                                        locked.push("aesthetics");
                                      }
                                      if (cand.occasions.length > 0) {
                                        next.occasions = dedupeCaseInsensitive(
                                          [...(prev.occasions || []), ...cand.occasions].map(normalizePracticalityTag)
                                        );
                                        locked.push("occasions");
                                      }
                                      if (cand.color_family) {
                                        next.color_family = cand.color_family;
                                        locked.push("color_family");
                                      }
                                      if (Array.isArray(cand.secondary_colors) && cand.secondary_colors.length > 0) {
                                        next.secondary_colors = cand.secondary_colors;
                                        locked.push("secondary_colors");
                                      }
                                      if (cand.color_name) {
                                        next.color_name = cand.color_name;
                                        locked.push("color_name");
                                      }
                                      if (cand.pattern) {
                                        next.pattern = cand.pattern;
                                        locked.push("pattern");
                                      }
                                      if (cand.undertone) {
                                        next.undertone = cand.undertone;
                                        locked.push("undertone");
                                      }
                                      if (cand.store && !prev.source) {
                                        next.source = cand.store;
                                        locked.push("source");
                                      }
                                      if (cand.brand && !prev.brand) {
                                        next.brand = cand.brand;
                                        locked.push("brand");
                                      }
                                      return next;
                                    });
                                    if (locked.length > 0) {
                                      setAiGeneratedFields((prev) => {
                                        const next = new Set(prev);
                                        locked.forEach((k) => next.delete(k));
                                        return next;
                                      });
                                    }
                                  }
                                }}
                                className="w-full text-left"
                              >
                                <div className="relative h-16 w-full rounded-lg bg-stone-50 flex items-center justify-center overflow-hidden mb-1">
                                  <img src={cand.image_url} alt={cand.name} className="h-full w-full object-contain" />
                                  {isSelected && (
                                    <span
                                      className="absolute bottom-1 right-1 h-4 w-4 rounded-full flex items-center justify-center text-white shadow-xs"
                                      style={{ backgroundColor: BRAND_COLORS.owned }}
                                    >
                                      <Check className="w-2.5 h-2.5" />
                                    </span>
                                  )}
                                  {cand.source === "queue" && (
                                    <span className="absolute top-1 left-1 rounded bg-stone-900/75 px-1 py-0.5 text-[9px] font-medium leading-none text-white">
                                      Queue
                                    </span>
                                  )}
                                </div>
                                <p className="text-[10px] font-medium text-stone-800 leading-tight line-clamp-1">
                                  {cand.name}
                                </p>
                                <p
                                  className={`text-[9px] leading-tight line-clamp-1 mt-0.5 ${
                                    aiConfirmed ? "text-emerald-700 font-medium" : "text-stone-500"
                                  }`}
                                  title={ai?.reason || cand.reason}
                                >
                                  {aiConfirmed ? `✓ ${ai.reason || "Visual match"}` : aiRejected ? "Unlikely match" : cand.reason}
                                </p>
                              </button>
                            </div>
                          );
                        })}
                      </div>
                      {selectedSetMatchIds.length > 0 && (
                        <p className="text-[11px] text-stone-600">
                          {selectedSetMatchIds.length} selected — will link as a set and pre-fill shared details when you save.
                        </p>
                      )}
                    </div>
                  )}
                  {duplicateMatch && !duplicateWarningDismissed && (
                    <div className="rounded-xl border border-amber-300 bg-amber-50 px-3 py-2.5 text-xs flex items-center justify-between gap-3">
                      <div className="flex items-center gap-2.5 min-w-0">
                        {duplicateMatch.image_url ? (
                          <div className="h-12 w-12 shrink-0 rounded-lg border border-amber-200 bg-white overflow-hidden flex items-center justify-center">
                            <img
                              src={duplicateMatch.image_url}
                              alt={duplicateMatch.matchName}
                              className="h-full w-full object-contain"
                            />
                          </div>
                        ) : (
                          <AlertTriangle className="w-4 h-4 text-rose-600 shrink-0" />
                        )}
                        <div className="min-w-0">
                          <div className="inline-flex items-center gap-1 text-amber-900 font-medium">
                            <AlertTriangle className="w-3.5 h-3.5 text-rose-600 shrink-0" />
                            <span>Looks familiar?</span>
                          </div>
                          <p className="font-semibold text-stone-900 truncate">{duplicateMatch.matchName}</p>
                          <p className="text-[11px] text-amber-800/80 truncate">
                            {duplicateMatch.category ? `${duplicateMatch.category} · ` : ""}
                            Already in {duplicateMatch.source}
                          </p>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={() => setDuplicateWarningDismissed(true)}
                        className="shrink-0 rounded-lg border border-amber-300 bg-white px-2.5 py-1.5 font-medium text-stone-800 hover:bg-amber-100/60"
                      >
                        Add anyway
                      </button>
                    </div>
                  )}
                  {formError && <p className="text-xs text-rose-700">{formError}</p>}
                  {!editingItemId && uploadQueue.length > 1 ? (
                    <div className="grid grid-cols-3 gap-2 pt-3 border-t border-stone-200/80 text-xs">
                      <button
                        type="button"
                        disabled={queueIndex === 0 || savingItem || uploading}
                        onClick={() => selectQueueIndex(queueIndex - 1)}
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg border border-stone-300 bg-white py-2.5 font-medium text-stone-800 hover:bg-stone-50 disabled:opacity-40"
                      >
                        <ArrowLeft className="w-3.5 h-3.5 shrink-0" />
                        <span>Previous</span>
                      </button>
                      <button
                        type="button"
                        disabled={savingItem || uploading}
                        onClick={handleSkipQueueItem}
                        className="inline-flex items-center justify-center rounded-lg border border-stone-300 bg-white py-2.5 font-medium text-stone-800 hover:bg-stone-50 disabled:opacity-40"
                      >
                        Skip
                      </button>
                      <button
                        type="submit"
                        disabled={savingItem || uploading}
                        className="inline-flex items-center justify-center gap-1.5 rounded-lg bg-stone-900 py-2.5 font-medium text-white hover:bg-stone-700 disabled:bg-stone-300 disabled:text-stone-600"
                      >
                        <span>
                          {savingItem
                            ? "Saving…"
                            : queueIndex >= uploadQueue.length - 1
                            ? "Done"
                            : "Next"}
                        </span>
                        {!savingItem && queueIndex < uploadQueue.length - 1 && (
                          <ArrowRight className="w-3.5 h-3.5 shrink-0" />
                        )}
                      </button>
                    </div>
                  ) : (
                    <button
                      type="submit"
                      disabled={savingItem || uploading}
                      className="w-full rounded-lg bg-stone-900 py-2.5 text-sm font-medium text-white hover:bg-stone-700 disabled:bg-stone-300"
                    >
                      {savingItem ? "Saving…" : editingItemId ? "Save changes" : "Add to closet"}
                    </button>
                  )}

                  {editingItemId && editNavIndex !== -1 && uploadQueue.length <= 1 && (
                    <div className="flex items-center justify-between pt-4 border-t border-stone-200/80 text-xs">
                      <button
                        type="button"
                        disabled={savingItem || editNavIndex <= 0}
                        onClick={() => stepEditPiece(-1)}
                        className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-medium disabled:opacity-40"
                      >
                        <ArrowLeft className="w-3.5 h-3.5" />
                        Previous piece
                      </button>
                      <span className="text-stone-500 tabular-nums">
                        {editNavIndex + 1} of {activeClosetPool.length}
                      </span>
                      <button
                        type="button"
                        disabled={savingItem || editNavIndex >= activeClosetPool.length - 1}
                        onClick={() => stepEditPiece(1)}
                        className="inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-medium disabled:opacity-40"
                      >
                        Next piece
                        <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </form>
          </div>
        )}

        {/* OUTFITS TAB — LIST */}
        {activeTab === "outfits" && outfitView === "list" && (
          <div className="w-full">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3 mb-4">
              <div className="relative flex-1 min-w-0">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input type="text" placeholder="Search outfits" value={outfitSearch} onChange={(e) => setOutfitSearch(e.target.value)} className="w-full rounded-full border border-stone-300 bg-white pl-9 pr-9 py-2 text-sm" />
              </div>
              <button onClick={() => { clearDraft(); setOutfitView("style"); }} className="shrink-0 inline-flex items-center gap-2 rounded-full bg-stone-900 px-5 py-2 text-sm font-medium text-white hover:bg-stone-700">
                <Sparkles className="w-4 h-4" />
                Style a look
              </button>
            </div>

            <div className="flex flex-col lg:flex-row gap-4 items-start w-full">
              <aside className="w-full lg:w-64 shrink-0 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm text-left space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <h2 className="text-sm font-semibold text-stone-900">Filters</h2>
                  <button
                    type="button"
                    disabled={!hasOutfitFilters}
                    onClick={clearAllOutfitFilters}
                    className={`text-xs font-medium transition ${
                      hasOutfitFilters
                        ? "text-stone-600 hover:text-stone-900"
                        : "text-stone-300 cursor-default"
                    }`}
                  >
                    Clear all filters
                  </button>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  <button type="button" onClick={() => toggleOutfitTopFilter("favorites")} className={`rounded-full px-2.5 py-1 text-xs border ${outfitFavoritesOnly ? "bg-stone-900 text-white" : "bg-stone-50"}`}>Favorites</button>
                  <button type="button" onClick={() => toggleOutfitTopFilter("archived")} className={`rounded-full px-2.5 py-1 text-xs border ${outfitArchivedOnly ? "bg-stone-900 text-white" : "bg-stone-50"}`}>Archived</button>
                  <button type="button" onClick={() => toggleOutfitTopFilter("deleted")} className={`rounded-full px-2.5 py-1 text-xs border ${outfitDeletedOnly ? "bg-stone-900 text-white" : "bg-stone-50"}`}>Deleted</button>
                </div>

                <div>
                  <p className="text-xs font-medium text-stone-700 mb-1.5">Status</p>
                  <div className="flex flex-wrap gap-1.5">
                    {OUTFIT_STATUS_OPTIONS.map(({ label, hex }) => (
                      <button key={label} onClick={() => setOutfitStatusFilters((prev) => toggleInArray(prev, label))} className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs ${outfitStatusFilters.includes(label) ? "bg-stone-900 text-white" : "bg-stone-50 border border-stone-200 text-stone-600"}`}>
                        <ColorDot hex={hex} />
                        <span>{label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-medium text-stone-700 mb-1.5">Color</p>
                  <div className="flex flex-wrap gap-1.5">
                    {COLOR_FAMILY_DATA.map(({ name, shades, isMetallic }) => (
                      <button key={name} onClick={() => setOutfitColorFilters((prev) => toggleInArray(prev, name))} className={`inline-flex items-center gap-1.5 rounded-full pl-1.5 pr-2.5 py-1 text-xs border ${outfitColorFilters.includes(name) ? "border-stone-900 bg-stone-900 text-white" : "border-stone-200 bg-white text-stone-700"}`}>
                        <FabricSwatch shades={shades} isMetallic={isMetallic} size={16} />
                        <span>{name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-medium text-stone-700 mb-1.5">Undertone</p>
                  <div className="flex flex-wrap gap-1.5">
                    {UNDERTONE_OPTIONS.map(({ label, hex }) => (
                      <button key={label} onClick={() => setOutfitUndertoneFilters((prev) => toggleInArray(prev, label))} className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs ${outfitUndertoneFilters.includes(label) ? "bg-stone-900 text-white" : "bg-stone-50 border border-stone-200 text-stone-600"}`}>
                        <ColorDot hex={hex} />
                        <span>{label}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-medium text-stone-700 mb-1.5">Occasion</p>
                  <div className="flex flex-wrap gap-1.5">
                    {OCCASION_OPTIONS.map((tag) => (
                      <button key={tag} onClick={() => setOutfitOccasionFilters((prev) => toggleInArray(prev, tag))} className={`rounded-full px-2.5 py-1 text-xs ${outfitOccasionFilters.includes(tag) ? "bg-stone-900 text-white" : "bg-stone-50 border border-stone-200 text-stone-600"}`}>{tag}</button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-medium text-stone-700 mb-1.5">Practicality</p>
                  <div className="flex flex-wrap gap-1.5">
                    {PRACTICALITY_OPTIONS.map((tag) => (
                      <button key={tag} onClick={() => setOutfitOccasionFilters((prev) => toggleInArray(prev, tag))} className={`rounded-full px-2.5 py-1 text-xs ${outfitOccasionFilters.includes(tag) ? "bg-stone-900 text-white" : "bg-stone-50 border border-stone-200 text-stone-600"}`}>{tag}</button>
                    ))}
                  </div>
                </div>

                {availableOutfitAesthetics.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-stone-700 mb-1.5">Aesthetic</p>
                    <div className="flex flex-wrap gap-1.5">
                      {availableOutfitAesthetics.map((aes) => (
                        <button key={aes} onClick={() => setOutfitAestheticFilters((prev) => toggleInArray(prev, aes))} className={`rounded-full px-2.5 py-1 text-xs ${outfitAestheticFilters.includes(aes) ? "bg-stone-900 text-white" : "bg-stone-50 border text-stone-600"}`}>{aes}</button>
                      ))}
                    </div>
                  </div>
                )}
              </aside>

              <div className="flex-1 w-full min-w-0">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <p className="text-xs text-stone-500 tabular-nums">{filteredAndSortedOutfits.length} outfits</p>
                  <SortDropdown sortBy={outfitSortBy} sortDir={outfitSortDir} onSelectSort={(k) => handleSortSelect(k, outfitSortBy, outfitSortDir, setOutfitSortBy, setOutfitSortDir)} />
                </div>

                {filteredAndSortedOutfits.length === 0 ? (
                  <div className="rounded-2xl border bg-white p-10 text-center">
                    <Shirt className="w-8 h-8 text-stone-300 mx-auto mb-3" />
                    <p className="text-sm text-stone-500 mb-4">No outfits yet</p>
                    <button onClick={() => { clearDraft(); setOutfitView("style"); }} className="inline-flex items-center gap-2 rounded-full bg-stone-900 px-4 py-2 text-sm font-medium text-white">Style a look</button>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
                    {filteredAndSortedOutfits.map((outfit) => {
                      const linkedPieces = (outfit.outfit_items || []).map((l) => itemsById[l.item_id]).filter(Boolean);
                      const palette = getOutfitColorPalette(linkedPieces);
                      const missingPieces = linkedPieces.filter((p) => isPieceUnavailable(p));
                      const hasArchivedMissing = missingPieces.some((p) => archivedSet.has(p.id));
                      const isCompleted =
                        linkedPieces.length > 0
                          ? missingPieces.length === 0
                          : outfit.status === "Completed";
                      const isDeleted = isOutfitDeleted(outfit);
                      return (
                        <div key={outfit.id} className="relative rounded-2xl border bg-white p-5 shadow-sm text-left flex flex-col gap-3">
                          <div className="flex items-center justify-between">
                            <button
                              type="button"
                              onClick={() => handleToggleOutfitComplete(outfit)}
                              title={
                                missingPieces.length > 0
                                  ? `${missingPieces.length} piece(s) ${hasArchivedMissing ? "missing or archived" : "not owned yet"}`
                                  : "Toggle completed"
                              }
                              className="inline-flex items-center gap-1.5 text-xs text-stone-600 hover:text-stone-900"
                            >
                              <span
                                className="h-3.5 w-3.5 rounded-full border flex items-center justify-center"
                                style={{
                                  backgroundColor: isCompleted ? BRAND_COLORS.owned : "transparent",
                                  borderColor: isCompleted ? BRAND_COLORS.owned : BRAND_COLORS.purchased,
                                }}
                              >
                                {isCompleted && <Check className="w-2.5 h-2.5 text-white stroke-[3]" />}
                              </span>
                              <span>{linkedPieces.length} pieces · {isCompleted ? "Completed" : "In progress"}</span>
                            </button>
                            <div className="flex items-center gap-0.5">
                              {isDeleted ? (
                                <ActionIcon label="Restore" onClick={() => restoreOutfits([outfit])}><RotateCcw className="w-3.5 h-3.5" /></ActionIcon>
                              ) : (
                                <>
                                  <ActionIcon label="Open in canvas" onClick={() => openOutfitInCanvas(outfit)}><Shirt className="w-3.5 h-3.5" /></ActionIcon>
                                  <ActionIcon label="Duplicate" onClick={() => handleDuplicateOutfit(outfit)}><Copy className="w-3.5 h-3.5" /></ActionIcon>
                                  <ActionIcon label="Edit" onClick={() => openEditOutfitModal(outfit)}><Pencil className="w-3.5 h-3.5" /></ActionIcon>
                                  <ActionIcon label="Delete" onClick={() => handleDeleteOutfit(outfit)}><Trash2 className="w-3.5 h-3.5" /></ActionIcon>
                                </>
                              )}
                            </div>
                          </div>

                          {missingPopoverOutfitId === outfit.id && missingPieces.length > 0 && (
                            <div className="rounded-xl border border-amber-200 bg-amber-50/90 p-2.5 text-xs space-y-1.5">
                              <div className="flex items-center justify-between font-medium text-stone-800">
                                <span>Needs replacement / missing ({missingPieces.length})</span>
                                <button type="button" onClick={() => setMissingPopoverOutfitId(null)}><X className="w-3.5 h-3.5" /></button>
                              </div>
                              {missingPieces.map((mp) => {
                                const isArchivedPiece = archivedSet.has(mp.id);
                                return (
                                  <div key={mp.id} className="flex items-center justify-between gap-2">
                                    <span className="truncate text-stone-700">
                                      {mp.name} ({isArchivedPiece ? "Archived" : mp.status})
                                    </span>
                                    {isArchivedPiece ? (
                                      <span className="shrink-0 rounded-full bg-stone-200 text-stone-700 px-2 py-0.5 text-[10px] font-medium">
                                        Replace
                                      </span>
                                    ) : (
                                      <button type="button" onClick={() => handleMarkPieceOwned(mp.id)} className="shrink-0 rounded-full bg-stone-900 text-white px-2 py-0.5 text-[10px]">
                                        Mark owned
                                      </button>
                                    )}
                                  </div>
                                );
                              })}
                            </div>
                          )}

                          <button type="button" onClick={() => openOutfitInCanvas(outfit)} className="text-left">
                            <h3 className="text-base font-medium hover:underline">{outfit.name}</h3>
                          </button>

                          {palette.all.length > 0 && (
                            <p className="text-[11px] text-stone-500">
                              {palette.breakdown.map((b) => `${b.color} ${b.pct}%`).join(" · ")}
                            </p>
                          )}

                          {linkedPieces.length > 0 && (
                            <div className="mt-auto flex items-center gap-2 overflow-x-auto no-scrollbar pt-2 border-t border-stone-100">
                              {linkedPieces.map((piece) => {
                                const isArchivedPiece = archivedSet.has(piece.id);
                                return (
                                  <div key={piece.id} className="relative shrink-0">
                                    <img
                                      src={piece.image_url}
                                      alt={piece.name}
                                      className={`h-12 w-12 rounded-lg border bg-stone-50 object-contain p-0.5 ${isArchivedPiece ? "opacity-60" : ""}`}
                                    />
                                    <span
                                      className="absolute -top-1 -right-1 h-2.5 w-2.5 rounded-full border border-white"
                                      style={{
                                        backgroundColor: isArchivedPiece
                                          ? "#78716c"
                                          : ITEM_STATUS_HEX[piece.status] || BRAND_COLORS.owned,
                                      }}
                                      title={
                                        isArchivedPiece
                                          ? `${piece.name}: Archived (needs replacement)`
                                          : `${piece.name}: ${piece.status || "Owned"}`
                                      }
                                    />
                                  </div>
                                );
                              })}
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}

        {/* OUTFITS TAB — TRANSLATE LOOK STAGING VIEW */}
        {activeTab === "outfits" && outfitView === "translate" && (
          <div className="text-left w-full space-y-4">
            <button type="button" onClick={() => setOutfitView("style")} className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900">
              <ArrowLeft className="w-4 h-4" />
              Back to style a look
            </button>

            {refQueue.length > 1 && (
              <div className="rounded-2xl border bg-white p-3 flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-medium tabular-nums">Reference queue · {refQueueIndex + 1} of {refQueue.length}</span>
                <div className="flex items-center gap-1.5">
                  <button type="button" disabled={refQueueIndex === 0} onClick={() => { const idx = refQueueIndex - 1; setRefQueueIndex(idx); if (refQueue[idx]?.file) handleRefFileUpload(refQueue[idx].file); }} className="rounded-lg border px-2.5 py-1 disabled:opacity-40">Previous</button>
                  <button type="button" onClick={() => { const idx = Math.min(refQueue.length - 1, refQueueIndex + 1); setRefQueueIndex(idx); if (refQueue[idx]?.file) handleRefFileUpload(refQueue[idx].file); }} className="rounded-lg border px-2.5 py-1">Skip</button>
                  <button type="button" disabled={refQueueIndex >= refQueue.length - 1} onClick={() => { const idx = refQueueIndex + 1; setRefQueueIndex(idx); if (refQueue[idx]?.file) handleRefFileUpload(refQueue[idx].file); }} className="rounded-lg border px-2.5 py-1 disabled:opacity-40">Next</button>
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
              <h2 className="text-xl font-semibold">Translate a look</h2>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <div
                  onDragOver={(e) => { e.preventDefault(); setIsDraggingRefFiles(true); }}
                  onDragLeave={() => setIsDraggingRefFiles(false)}
                  onDrop={(e) => { e.preventDefault(); setIsDraggingRefFiles(false); processRefFiles(e.dataTransfer.files); }}
                  className={`lg:col-span-6 space-y-3 rounded-xl border p-4 ${isDraggingRefFiles ? "border-stone-900 bg-stone-100" : "border-stone-200 bg-stone-50"}`}
                >
                  <label className="block text-xs font-medium text-stone-700">Reference outfit</label>
                  <div className="relative w-full aspect-[4/5] max-h-[680px] rounded-xl border border-dashed border-stone-300 bg-white p-4 flex flex-col items-center justify-center overflow-hidden">
                    {activeRefImage ? (
                      <>
                        <button type="button" onClick={clearReferenceImage} aria-label="Remove reference outfit" className="absolute top-2.5 right-2.5 z-10 rounded-full bg-white border p-1.5 text-stone-500 hover:text-rose-600"><X className="w-3.5 h-3.5" /></button>
                        <img src={activeRefImage} alt="Reference outfit" className="h-full w-full object-contain rounded-lg" />
                        {translateError && (
                          <div className="absolute inset-0 bg-white/80 flex items-center justify-center p-4">
                            <button type="button" onClick={() => runReferenceAnalysis(activeRefImage)} className="inline-flex items-center gap-1.5 rounded-full bg-stone-900 px-4 py-2 text-xs font-medium text-white shadow">
                              <RefreshCw className="w-3.5 h-3.5" />
                              Retry
                            </button>
                          </div>
                        )}
                      </>
                    ) : (
                      <div className="text-center text-xs text-stone-400 space-y-1">
                        <ImageIcon className="w-7 h-7 mx-auto text-stone-300" />
                        <p>Drag and drop up to 30 photos here</p>
                      </div>
                    )}
                  </div>
                  {translateError && <p className="text-xs text-rose-700">{translateError}</p>}
                  <label className="w-full inline-flex items-center justify-center gap-2 cursor-pointer rounded-lg border bg-white px-4 py-2.5 text-sm font-medium">
                    <Upload className="w-4 h-4" />
                    Upload reference photo(s)
                    <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => processRefFiles(e.target.files)} />
                  </label>
                  <input
                    type="url"
                    placeholder="Or paste photo URL from the web and press enter"
                    value={refUrl}
                    onChange={(e) => setRefUrl(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter") {
                        e.preventDefault();
                        const normalized = normalizeExternalUrl(refUrl);
                        if (normalized) runReferenceAnalysis(normalized);
                      }
                    }}
                    className="w-full rounded-lg border bg-white px-3 py-2 text-xs"
                  />
                </div>

                <div className="lg:col-span-6 rounded-xl border border-stone-200 bg-stone-50 p-4 space-y-4">
                  <h3 className="text-sm font-semibold">Outfit recipe</h3>
                  {translatingRef ? (
                    <p className="text-xs text-stone-500">Analyzing look…</p>
                  ) : !orderedRefMatchGroups.length && !refStyleSummary ? (
                    <p className="text-xs text-stone-500">Add a photo to see matches</p>
                  ) : (
                    <>
                      {refStyleSummary && <p className="text-xs text-stone-700 leading-relaxed">{refStyleSummary}</p>}

                      <div className="space-y-1.5">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">Aesthetics</p>
                        <input
                          type="text"
                          placeholder="Type an aesthetic and press enter"
                          value={refAestheticDraft}
                          onChange={(e) => setRefAestheticDraft(e.target.value)}
                          onKeyDown={(e) => {
                            if (e.key === "Enter") {
                              e.preventDefault();
                              const clean = refAestheticDraft.trim();
                              if (!clean) return;
                              const next = Array.from(new Set([...refAesthetics, clean]));
                              setRefAesthetics(next);
                              setRefAestheticDraft("");
                              recomputeMatchesForTags(next);
                            }
                          }}
                          className="w-full rounded-lg border bg-white px-3 py-1.5 text-xs"
                        />
                        <div className="flex flex-wrap gap-1.5">
                          {refAesthetics.map((tag) => (
                            <span key={tag} className="inline-flex items-center gap-1 rounded-full bg-stone-900 text-white px-2.5 py-0.5 text-xs">
                              {tag}
                              <button type="button" onClick={() => { const next = refAesthetics.filter((t) => t !== tag); setRefAesthetics(next); recomputeMatchesForTags(next); }}><X className="w-3 h-3" /></button>
                            </span>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-1.5">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">Seasons</p>
                        <div className="flex flex-wrap gap-1.5">
                          {SEASON_OPTIONS.map(({ label, emoji }) => {
                            const active = refSeasons.includes(label);
                            return (
                              <button
                                key={label}
                                type="button"
                                aria-pressed={active}
                                onClick={() => setRefSeasons((prev) => toggleInArray(prev, label))}
                                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs border transition ${
                                  active
                                    ? "bg-stone-900 text-white border-stone-900"
                                    : "bg-white text-stone-700 border-stone-200 hover:border-stone-400"
                                }`}
                              >
                                <span>{emoji}</span>
                                <span>{label}</span>
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="space-y-3">
                        <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">Closet matches</p>
                        {orderedRefMatchGroups.map((group) => (
                          <div key={group.key} className="space-y-1">
                            <p className="text-xs font-medium text-stone-900">{group.spec.category}</p>
                            {group.matches.length === 0 ? (
                              <div className="text-xs text-stone-600 space-y-0.5">
                                <p className="italic text-stone-500">No matches</p>
                                <p>{group.cue || buildBuyCue(group.spec)}</p>
                              </div>
                            ) : (
                              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 pt-0.5">
                                {group.matches.map((item, idx) => {
                                  const checked = selectedRefMatchIds.includes(item.id);
                                  const diffTag = idx === 0 ? "Top pick" : (item.occasions || [])[0] || item.color_family;
                                  return (
                                    <button
                                      key={item.id}
                                      type="button"
                                      onClick={() => setSelectedRefMatchIds((prev) => toggleInArray(prev, item.id))}
                                      className={`relative rounded-xl border p-2 text-left bg-white ${checked ? "border-stone-900 ring-1 ring-stone-900" : "border-stone-200"}`}
                                    >
                                      <div className="absolute top-1.5 right-1.5">
                                        <CardCheckbox checked={checked} label={`Select ${item.name}`} onChange={() => setSelectedRefMatchIds((prev) => toggleInArray(prev, item.id))} />
                                      </div>
                                      <img src={item.image_url} alt={item.name} className="h-14 w-full object-contain mb-1" />
                                      <p className="text-[11px] font-medium truncate">{item.name}</p>
                                      {diffTag && <p className="text-[10px] text-stone-500 truncate">{diffTag}</p>}
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        ))}
                      </div>

                      <button type="button" onClick={handleTranslateLookSubmit} className="w-full rounded-lg bg-emerald-700 py-2.5 text-sm font-medium text-white hover:bg-emerald-800">
                        Translate look
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* OUTFITS TAB — STYLE A LOOK CANVAS */}
        {activeTab === "outfits" && outfitView === "style" && (
          <div className="w-full text-left">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <button type="button" onClick={handleBackFromStyling} className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900">
                <ArrowLeft className="w-4 h-4" />
                Back to outfits
              </button>
              {activeRefImage && (
                <button type="button" onClick={() => setCompareInspoOpen(true)} className="inline-flex items-center gap-1.5 rounded-full border bg-white px-3.5 py-1.5 text-xs font-medium">
                  <Columns3 className="w-3.5 h-3.5" />
                  Inspo check
                </button>
              )}
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-4">
                {editingOutfitTitle ? (
                  <input
                    autoFocus
                    type="text"
                    value={outfitName}
                    onChange={(e) => setOutfitName(e.target.value)}
                    onBlur={() => setEditingOutfitTitle(false)}
                    onKeyDown={(e) => { if (e.key === "Enter" || e.key === "Escape") setEditingOutfitTitle(false); }}
                    className="text-xl sm:text-2xl font-semibold bg-stone-50 rounded-lg px-2 py-1 border w-full max-w-md"
                  />
                ) : (
                  <h2 onClick={() => setEditingOutfitTitle(true)} className="text-xl sm:text-2xl font-semibold cursor-text">
                    {outfitName.trim() || "Blank canvas"}
                  </h2>
                )}
                {suggestedOutfitNames.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {suggestedOutfitNames.map((s) => (
                      <button key={s} type="button" onClick={() => setOutfitName(s)} className={`rounded-full px-2.5 py-1 text-[11px] border ${outfitName === s ? "bg-stone-900 text-white" : "bg-stone-50 text-stone-700"}`}>{s}</button>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                <section className="lg:col-span-8 space-y-3">
                  <div
                    ref={boardRef}
                    onPointerDown={() => { setSelectedId(null); setSelectedCanvasIds([]); }}
                    className={`relative w-full aspect-[4/5] max-h-[680px] mx-auto rounded-2xl overflow-hidden border select-none touch-none ${canvasToneClass}`}
                    style={canvasBgUrl ? { backgroundImage: `url(${canvasBgUrl})`, backgroundSize: "cover", backgroundPosition: "center" } : undefined}
                  >
                    <div onPointerDown={(e) => e.stopPropagation()} className="absolute top-3 left-3 z-40">
                      <ActionIcon
                        label="Export PNG"
                        tooltipPosition="bottom"
                        disabled={canvasItems.length === 0}
                        onClick={handleExportCanvasDownload}
                        className="bg-white/90 border text-stone-900 shadow"
                      >
                        <Download className="w-4 h-4" />
                      </ActionIcon>
                    </div>
                    <div onPointerDown={(e) => e.stopPropagation()} className="absolute top-3 right-3 z-40">
                      <ActionIcon
                        label="Add pieces"
                        tooltipPosition="bottom"
                        onClick={() => openAddDrawer("All")}
                        className="bg-white/90 border text-stone-900 shadow"
                      >
                        <Plus className="w-4 h-4" />
                      </ActionIcon>
                    </div>

                    {activeRefImage && (
                      <div onPointerDown={(e) => e.stopPropagation()} className="absolute bottom-3 left-3 z-40">
                        <button
                          type="button"
                          onClick={() => setCompareInspoOpen(true)}
                          title="Compare side by side"
                          className="relative h-14 w-14 rounded-xl border-2 border-white bg-white overflow-hidden shadow-lg hover:scale-105 transition"
                        >
                          <img src={activeRefImage} alt="Reference inspo" className="h-full w-full object-cover" />
                          <span
                            role="button"
                            tabIndex={0}
                            aria-label="Remove reference inspo"
                            onClick={(e) => { e.stopPropagation(); clearReferenceImage(); }}
                            onKeyDown={(e) => { if (e.key === "Enter") { e.stopPropagation(); clearReferenceImage(); } }}
                            className="absolute top-0.5 right-0.5 rounded-full bg-white/90 p-0.5 text-stone-600 hover:text-rose-600"
                          >
                            <X className="w-2.5 h-2.5" />
                          </span>
                        </button>
                      </div>
                    )}

                    <div onPointerDown={(e) => e.stopPropagation()} className="absolute bottom-3 right-3 z-40 flex items-center gap-1 rounded-full border bg-white/85 backdrop-blur-md p-1 shadow">
                      <ActionIcon label="Undo" disabled={!canUndo} onClick={handleUndo}><Undo2 className="w-3.5 h-3.5" /></ActionIcon>
                      <ActionIcon label="Redo" disabled={!canRedo} onClick={handleRedo}><Redo2 className="w-3.5 h-3.5" /></ActionIcon>
                    </div>

                    {canvasItems.length === 0 ? (
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-sm text-stone-500 p-6 text-center">
                        <p className="mb-3">Add pieces or a reference photo to start</p>
                        <button type="button" onClick={(e) => { e.stopPropagation(); openAddDrawer("All"); }} className="rounded-full bg-stone-900 px-4 py-1.5 text-xs font-medium text-white">Add a piece</button>
                      </div>
                    ) : (
                      canvasItems.map((item) => {
                        const isSwapTarget = drawerMode === "swap" && swapTargetId === item.id;
                        const renderItem = isSwapTarget && previewSwapItemId ? itemsById[previewSwapItemId] || item : item;
                        const pos = layouts[item.id] || getMoodboardLayout(item.category, 0, { itemId: item.id });
                        const isSelected = selectedId === item.id || selectedCanvasIds.includes(item.id);
                        return (
                          <div
                            key={item.id}
                            onPointerDown={(e) => handlePiecePointerDown(e, item.id)}
                            onPointerMove={handlePiecePointerMove}
                            onPointerUp={handlePiecePointerUp}
                            onPointerCancel={handlePiecePointerUp}
                            style={{ left: `${pos.x}%`, top: `${pos.y}%`, width: `${pos.width}%`, zIndex: pos.z, transform: `translate(-50%, -50%) rotate(${pos.rotation}deg)` }}
                            className={`absolute cursor-grab active:cursor-grabbing ${isSelected ? "ring-2 ring-stone-900 rounded-xl" : ""}`}
                          >
                            <img src={renderItem.image_url} alt={renderItem.name} draggable={false} style={stickerOutline ? { filter: STICKER_FILTER } : undefined} className="w-full h-auto object-contain pointer-events-none" />
                            {isSelected && (
                              <>
                                {[
                                  { corner: "tl", cls: "-top-2 -left-2 cursor-nwse-resize" },
                                  { corner: "tr", cls: "-top-2 -right-2 cursor-nesw-resize" },
                                  { corner: "bl", cls: "-bottom-2 -left-2 cursor-nesw-resize" },
                                  { corner: "br", cls: "-bottom-2 -right-2 cursor-nwse-resize" },
                                ].map(({ corner, cls }) => (
                                  <button key={corner} type="button" onPointerDown={(e) => handleResizePointerDown(e, item.id, corner)} onPointerMove={handleResizePointerMove} onPointerUp={handleResizePointerUp} onPointerCancel={handleResizePointerUp} aria-label="Drag to resize" className={`absolute h-3.5 w-3.5 rounded-full border-2 border-white bg-stone-900 shadow ${cls}`} />
                                ))}
                              </>
                            )}
                          </div>
                        );
                      })
                    )}

                    {selectedItem && (
                      <div onPointerDown={(e) => e.stopPropagation()} className="absolute bottom-3 left-1/2 -translate-x-1/2 z-50 flex items-center gap-0.5 rounded-full border bg-white/90 backdrop-blur-md px-2.5 py-1 shadow-xl">
                        <ActionIcon label="Swap piece" onClick={() => openSwapDrawer(selectedItem)}><ArrowLeftRight className="w-3.5 h-3.5" /></ActionIcon>
                        <ActionIcon label="Shrink" onClick={() => { updatePieceLayout(selectedItem.id, (c) => ({ ...c, width: Math.max(10, c.width - 4) })); pushHistory(canvasItems, layouts); }}><ZoomOut className="w-3.5 h-3.5" /></ActionIcon>
                        <ActionIcon label="Enlarge" onClick={() => { updatePieceLayout(selectedItem.id, (c) => ({ ...c, width: Math.min(72, c.width + 4) })); pushHistory(canvasItems, layouts); }}><ZoomIn className="w-3.5 h-3.5" /></ActionIcon>
                        <ActionIcon label="Rotate left" onClick={() => { updatePieceLayout(selectedItem.id, (c) => ({ ...c, rotation: c.rotation - 6 })); pushHistory(canvasItems, layouts); }}><RotateCcw className="w-3.5 h-3.5" /></ActionIcon>
                        <ActionIcon label="Rotate right" onClick={() => { updatePieceLayout(selectedItem.id, (c) => ({ ...c, rotation: c.rotation + 6 })); pushHistory(canvasItems, layouts); }}><RotateCw className="w-3.5 h-3.5" /></ActionIcon>
                        <ActionIcon label="Send back" onClick={() => { updatePieceLayout(selectedItem.id, (c) => ({ ...c, z: Math.max(1, c.z - 5) })); pushHistory(canvasItems, layouts); }}><ArrowDown className="w-3.5 h-3.5" /></ActionIcon>
                        <ActionIcon label="Bring forward" onClick={() => { updatePieceLayout(selectedItem.id, (c) => ({ ...c, z: c.z + 5 })); pushHistory(canvasItems, layouts); }}><ArrowUp className="w-3.5 h-3.5" /></ActionIcon>
                        <ActionIcon label="Remove" onClick={() => removeFromCanvas(selectedItem.id)} className="text-rose-600"><Trash2 className="w-3.5 h-3.5" /></ActionIcon>
                      </div>
                    )}
                  </div>

                  <button type="button" onClick={() => setOutfitView("translate")} className="w-full inline-flex items-center justify-center gap-2 rounded-lg border bg-white py-2.5 text-sm font-medium">
                    <Upload className="w-4 h-4" />
                    Upload reference photo(s)
                  </button>
                  <input type="url" placeholder="Or paste photo URL from the web" value={refUrl} onChange={(e) => setRefUrl(e.target.value)} className="w-full rounded-lg border bg-white px-3 py-2 text-xs" />
                </section>

                {/* RECIPE CARD RIGHT PANEL */}
                <aside className="lg:col-span-4 rounded-2xl border border-stone-200/90 bg-[#fcfaf7] p-4 space-y-4">
                  <div className="flex items-center justify-between gap-2 text-xs text-stone-700">
                    <div className="flex items-center gap-2">
                      <span className="tabular-nums">
                        <strong>{canvasItems.length}</strong> {canvasItems.length === 1 ? "piece" : "pieces"}
                      </span>
                      {canvasItems.length > 0 && (
                        <button type="button" onClick={autoRearrangeAll} className="rounded-full border border-stone-200 bg-white px-2.5 py-0.5 text-[11px] hover:border-stone-400">
                          Auto-arrange
                        </button>
                      )}
                    </div>
                    {canvasItems.length > 0 && (
                      <button
                        type="button"
                        onClick={() => { if (window.confirm("Scrap this look?")) clearDraft(); }}
                        className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-0.5 text-[11px] text-rose-700 hover:bg-rose-100"
                      >
                        Clear
                      </button>
                    )}
                  </div>

                  {canvasColorPalette.all.length > 0 && (
                    <div className="flex flex-wrap items-center gap-1.5 text-[11px] text-stone-600">
                      {canvasColorPalette.breakdown.map((b, i) => (
                        <span key={b.color} className="rounded-full bg-white border border-stone-200 px-2 py-0.5">
                          {i === 0 ? "Primary: " : ""}{b.color} {b.pct}%
                        </span>
                      ))}
                    </div>
                  )}

                  <div className="relative">
                    <textarea
                      rows={2}
                      placeholder="Add a styling note, vibe, or occasion…"
                      value={outfitDescription}
                      onChange={(e) => setOutfitDescription(e.target.value)}
                      className="w-full rounded-xl border border-stone-200 bg-white px-3 py-2 pb-7 text-xs text-stone-800 resize-none focus:outline-none focus:border-stone-400"
                    />
                    <button
                      type="button"
                      disabled={canvasItems.length === 0}
                      onClick={() => setOutfitDescription(buildOutfitDescription(canvasItems))}
                      className="absolute bottom-2 right-2 inline-flex items-center gap-1 rounded-full bg-stone-100 px-2 py-0.5 text-[10px] font-medium text-stone-700 hover:bg-stone-200 disabled:opacity-40"
                    >
                      <Sparkles className="w-2.5 h-2.5" />
                      Generate
                    </button>
                  </div>

                  <button type="button" onClick={() => openAddDrawer("All")} className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-stone-900 py-2 text-xs font-medium text-white hover:bg-stone-700">
                    <Plus className="w-3.5 h-3.5" />
                    Add pieces
                  </button>

                  <div className="space-y-2 pt-3 border-t border-stone-200/80 text-xs">
                    <p className="text-[10.5px] font-semibold uppercase tracking-wider text-stone-500">Backdrop</p>
                    <div className="flex flex-wrap gap-1.5">
                      {[{ id: "paper", label: "Warm paper" }, { id: "white", label: "Studio white" }, { id: "charcoal", label: "Moody dark" }].map((opt) => (
                        <button key={opt.id} type="button" onClick={() => { setCanvasBgTone(opt.id); setCanvasBgUrl(""); setBackdropGenNotice(""); }} className={`rounded-full px-2.5 py-1 border ${canvasBgTone === opt.id && !canvasBgUrl ? "bg-stone-900 text-white border-stone-900" : "bg-white border-stone-200"}`}>{opt.label}</button>
                      ))}
                      {canvasItems.length >= 2 && (
                        <button type="button" disabled={generatingBackdrop} onClick={handleGenerateBackdrop} className="rounded-full px-2.5 py-1 border border-amber-300 bg-amber-50 text-amber-900 inline-flex items-center gap-1">
                          <Sparkles className="w-3 h-3" />
                          {generatingBackdrop ? "Generating…" : "Generate"}
                        </button>
                      )}
                    </div>
                    {backdropGenNotice && <p className="text-[11px] text-amber-800">{backdropGenNotice}</p>}
                    <input type="url" placeholder="Or paste photo URL from the web" value={canvasBgUrl} onChange={(e) => setCanvasBgUrl(e.target.value)} className="w-full rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs" />
                  </div>

                  <div className="flex items-center justify-between pt-3 border-t border-stone-200/80">
                    <span className="text-xs font-medium text-stone-700">White sticker edge</span>
                    <button type="button" role="switch" aria-checked={stickerOutline} onClick={() => setStickerOutline((v) => !v)} className={`relative inline-flex h-6 w-11 items-center rounded-full ${stickerOutline ? "bg-stone-900" : "bg-stone-300"}`}>
                      <span className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${stickerOutline ? "translate-x-6" : "translate-x-1"}`} />
                    </button>
                  </div>

                  <div className="space-y-1.5 pt-3 border-t border-stone-200/80">
                    <p className="text-[10.5px] font-semibold uppercase tracking-wider text-stone-500">Seasons</p>
                    <div className="flex flex-wrap gap-1.5">
                      {SEASON_OPTIONS.map(({ label, emoji }) => {
                        const active = canvasSeasons.includes(label);
                        return (
                          <button
                            key={label}
                            type="button"
                            aria-pressed={active}
                            onClick={() => setCanvasSeasons((prev) => toggleInArray(prev, label))}
                            className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs border transition ${
                              active ? "bg-stone-900 text-white border-stone-900" : "bg-white text-stone-700 border-stone-200"
                            }`}
                          >
                            <span>{emoji}</span>
                            <span>{label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {canvasItems.length > 0 && (missingOutfitChecklist.length > 0 || suggestedPieces.length > 0) && (
                    <div className="pt-3 border-t border-stone-200/80 space-y-2.5">
                      <p className="text-xs font-medium text-stone-800">Finish the look</p>
                      {missingOutfitChecklist.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {missingOutfitChecklist.map((cat) => (
                            <button key={cat} type="button" onClick={() => openAddDrawer(cat)} className="rounded-full border border-stone-200 bg-white px-2.5 py-1 text-[11px] hover:border-stone-400">
                              + {cat}
                            </button>
                          ))}
                        </div>
                      )}
                      {suggestedPieces.length > 0 && (
                        <div className="grid grid-cols-3 gap-2">
                          {suggestedPieces.map(({ category, item }) => (
                            <button key={`${category}-${item.id}`} type="button" onClick={() => addToCanvas(item)} title={`Add ${item.name}`} className="aspect-square rounded-xl border border-stone-200 bg-white p-1.5 flex items-center justify-center hover:border-stone-400">
                              <img src={item.image_url} alt={item.name} className="h-full w-full object-contain" />
                            </button>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  <div className="grid grid-cols-2 gap-2 pt-2">
                    <button
                      type="button"
                      disabled={savingOutfit || canvasItems.length === 0}
                      onClick={() => persistOutfit({ asDraft: true })}
                      className="rounded-lg border border-stone-300 bg-white py-2.5 text-xs font-medium text-stone-800 hover:bg-stone-100 disabled:opacity-40"
                    >
                      Save as draft
                    </button>
                    <button
                      type="button"
                      disabled={savingOutfit || !outfitName.trim() || canvasItems.length === 0}
                      onClick={() => persistOutfit({ asDraft: false })}
                      className="rounded-lg bg-emerald-700 py-2.5 text-xs font-medium text-white hover:bg-emerald-800 disabled:bg-stone-300"
                    >
                      {savingOutfit ? "Saving" : "Save outfit"}
                    </button>
                  </div>
                </aside>
              </div>
            </div>
          </div>
        )}

        {/* TRIPS TAB */}
        {activeTab === "trips" && !isPlanningTrip && (
          <div className="space-y-6 text-left w-full">
            <div className="flex flex-col sm:flex-row sm:items-center gap-3">
              <div className="relative flex-1 min-w-0">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input type="text" placeholder="Search trips" value={tripSearch} onChange={(e) => setTripSearch(e.target.value)} className="w-full rounded-full border bg-white pl-9 pr-9 py-2 text-sm" />
              </div>
              <button onClick={() => setIsPlanningTrip(true)} className="inline-flex items-center gap-2 rounded-full bg-stone-900 px-5 py-2 text-sm font-medium text-white">
                <Luggage className="w-4 h-4" />
                Plan a trip
              </button>
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
              {upcomingTrips.map((trip) => (
                <div key={trip.id} className="rounded-xl border bg-white p-4 flex flex-col justify-between gap-2">
                  <div className="flex items-start justify-between">
                    <div>
                      {isTripActive(trip, todayIso) && <p className="text-[11px] font-medium text-emerald-700 mb-1">Happening now</p>}
                      <h3 className="text-sm font-semibold">{trip.title}</h3>
                      <p className="text-xs text-stone-500">{trip.destinations.join(" · ")}</p>
                    </div>
                    <button type="button" onClick={() => handleDeleteTrip(trip.id)} className="text-stone-300 hover:text-rose-600"><Trash2 className="w-3.5 h-3.5" /></button>
                  </div>
                  {(trip.startDate || trip.endDate) && <p className="text-xs text-stone-600">{trip.startDate ? formatUsDate(trip.startDate) : "TBD"}{trip.endDate ? ` – ${formatUsDate(trip.endDate)}` : ""}</p>}
                </div>
              ))}
              {pastTrips.map((trip) => (
                <div key={trip.id} className="rounded-xl border bg-stone-100 p-4 text-xs text-stone-500">{trip.title}</div>
              ))}
            </div>
          </div>
        )}

        {activeTab === "trips" && isPlanningTrip && (
          <div className="max-w-2xl mx-auto text-left">
            <button type="button" onClick={() => setIsPlanningTrip(false)} className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 mb-4"><ArrowLeft className="w-4 h-4" />Back to trips</button>
            <form onSubmit={handleSaveTrip} className="rounded-2xl border bg-white p-6 shadow-sm space-y-4">
              <h2 className="text-lg font-semibold">Plan a trip</h2>
              <input type="text" placeholder="Trip title" value={tripTitle} onChange={(e) => setTripTitle(e.target.value)} className="w-full rounded-lg border px-3 py-2 text-sm" />
              <div className="relative">
                <div className="flex flex-wrap gap-1.5 mb-2">
                  {tripDestinations.map((c) => <span key={c} className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-3 py-1 text-xs">{c}<button type="button" onClick={() => removeDestination(c)}><X className="w-3 h-3" /></button></span>)}
                </div>
                <input type="text" placeholder="Add city" value={cityQuery} onChange={(e) => { setCityQuery(e.target.value); setCityDropdownOpen(true); }} onKeyDown={(e) => { if (e.key === "Enter") { e.preventDefault(); addDestination(filteredCitySuggestions[0] || cityQuery); } }} className="w-full rounded-lg border px-3 py-2 text-sm" />
                {cityDropdownOpen && filteredCitySuggestions.length > 0 && (
                  <div className="absolute z-20 mt-1 w-full rounded-xl border bg-white shadow-lg">
                    {filteredCitySuggestions.map((c) => <button key={c} type="button" onClick={() => addDestination(c)} className="w-full text-left px-3 py-2 text-sm hover:bg-stone-100">{c}</button>)}
                  </div>
                )}
              </div>
              <div className="grid grid-cols-2 gap-3">
                <input type="date" value={tripStartDate} onChange={(e) => setTripStartDate(e.target.value)} className="rounded-lg border px-3 py-2 text-sm" />
                <input type="date" value={tripEndDate} onChange={(e) => setTripEndDate(e.target.value)} className="rounded-lg border px-3 py-2 text-sm" />
              </div>
              <button type="submit" disabled={savingTrip || !tripDestinations.length} className="w-full rounded-lg bg-stone-900 py-2.5 text-sm font-medium text-white">Save trip</button>
            </form>
          </div>
        )}
      </main>

      {/* COMPARE INSPO MODAL */}
      {compareInspoOpen && activeRefImage && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4" onClick={() => setCompareInspoOpen(false)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-4xl rounded-2xl bg-white p-6 shadow-2xl space-y-4 text-left">
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold">Inspo check</h3>
              <button type="button" onClick={() => setCompareInspoOpen(false)}><X className="w-5 h-5" /></button>
            </div>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="aspect-[4/5] rounded-xl border bg-stone-50 p-2 flex items-center justify-center">
                <img src={activeRefImage} alt="Reference outfit" className="h-full w-full object-contain" />
              </div>
              <div className={`relative aspect-[4/5] rounded-xl border overflow-hidden ${canvasToneClass}`}>
                {canvasItems.map((item) => {
                  const pos = layouts[item.id] || getMoodboardLayout(item.category, 0, { itemId: item.id });
                  return <img key={item.id} src={item.image_url} alt={item.name} style={{ left: `${pos.x}%`, top: `${pos.y}%`, width: `${pos.width}%`, zIndex: pos.z, transform: `translate(-50%, -50%) rotate(${pos.rotation}deg)`, filter: stickerOutline ? STICKER_FILTER : undefined }} className="absolute object-contain pointer-events-none" />;
                })}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* BULK TOOLBAR */}
      {activeTab === "closet" && !isAddingPiece && selectedItemIds.length > 0 && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 flex flex-col items-center gap-2">
          {namingNewSet && selectedItemIds.length >= 2 && (
            <form
              onSubmit={handleConfirmNewSet}
              className="flex items-center gap-2 rounded-full border border-stone-200 bg-white/95 backdrop-blur-xl px-3 py-1.5 shadow-xl"
            >
              <Link2 className="w-3.5 h-3.5 text-stone-500 shrink-0" />
              <input
                autoFocus
                type="text"
                value={newSetNameDraft}
                onChange={(e) => setNewSetNameDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Escape") {
                    setNamingNewSet(false);
                    setNewSetNameDraft("");
                  }
                }}
                placeholder="Name this set"
                className="w-48 bg-transparent text-xs font-medium text-stone-900 placeholder:text-stone-400 focus:outline-none"
              />
              <button
                type="submit"
                className="rounded-full bg-stone-900 px-3 py-1 text-xs font-medium text-white hover:bg-stone-700"
              >
                Save set
              </button>
              <button
                type="button"
                onClick={() => {
                  setNamingNewSet(false);
                  setNewSetNameDraft("");
                }}
                aria-label="Cancel naming set"
                className="rounded-full p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            </form>
          )}
          <div className="flex items-center gap-2 rounded-full border bg-white/80 backdrop-blur-xl px-4 py-2 shadow-2xl">
            <span className="text-xs font-semibold tabular-nums">{selectedItemIds.length} selected</span>
            <GlassToolbarButton label="Delete" onClick={handleBulkDeleteItems}><Trash2 className="w-4 h-4" /></GlassToolbarButton>
            <GlassToolbarButton label="Restore" onClick={handleBulkRestoreItems}><RotateCcw className="w-4 h-4" /></GlassToolbarButton>
            <GlassToolbarButton label="Archive" onClick={handleBulkArchiveItems}><Archive className="w-4 h-4" /></GlassToolbarButton>
            <GlassToolbarButton label="Favorite" onClick={handleBulkFavoriteItems}><Heart className="w-4 h-4" /></GlassToolbarButton>
            {setToolbarAction && (
              <GlassToolbarButton label={setToolbarAction.label} onClick={handleBulkSetAction}>
                {setToolbarAction.mode === "ungroup" ? <Unlink2 className="w-4 h-4" /> : <Link2 className="w-4 h-4" />}
              </GlassToolbarButton>
            )}
            <GlassToolbarButton
              label="Clear selection"
              onClick={() => {
                setSelectedItemIds([]);
                setNamingNewSet(false);
                setNewSetNameDraft("");
              }}
            >
              <X className="w-4 h-4" />
            </GlassToolbarButton>
          </div>
        </div>
      )}

      {activeTab === "outfits" && outfitView === "list" && selectedOutfitIds.length > 0 && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 rounded-full border bg-white/80 backdrop-blur-xl px-4 py-2 shadow-2xl">
          <span className="text-xs font-semibold tabular-nums">{selectedOutfitIds.length} selected</span>
          <GlassToolbarButton label="Delete" onClick={handleBulkDeleteOutfits}><Trash2 className="w-4 h-4" /></GlassToolbarButton>
          <GlassToolbarButton label="Restore" onClick={handleBulkRestoreOutfits}><RotateCcw className="w-4 h-4" /></GlassToolbarButton>
          <GlassToolbarButton label="Clear selection" onClick={() => setSelectedOutfitIds([])}><X className="w-4 h-4" /></GlassToolbarButton>
        </div>
      )}

      {/* DRAFT CONFLICT MODAL */}
      {draftConflict && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setDraftConflict(null)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl text-left space-y-4">
            <h3 className="text-base font-semibold">Stay in this draft</h3>
            <div className="flex items-center justify-end gap-2">
              <button type="button" onClick={() => setDraftConflict(null)} className="rounded-lg border px-3 py-2 text-xs">Stay in this draft</button>
              <button type="button" onClick={() => applyTranslatedLook(draftConflict.matched, "append")} className="rounded-lg border border-stone-900 px-3 py-2 text-xs font-medium">Add to draft</button>
              <button type="button" onClick={() => applyTranslatedLook(draftConflict.matched, "replace")} className="rounded-lg bg-stone-900 text-white px-3 py-2 text-xs font-medium">Replace draft</button>
            </div>
          </div>
        </div>
      )}

      {/* REVIEW SKIPPED MODAL */}
      {showReviewSkippedPrompt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={exitQueueToCloset}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl text-center space-y-4">
            <div className="space-y-1.5">
              <h3 className="text-base font-semibold text-stone-900">Revisit skipped pieces?</h3>
              <p className="text-xs text-stone-500">
                {skippedEntries.length === 1
                  ? "The 1 piece you skipped won't be added to your closet."
                  : `The ${skippedEntries.length} pieces you skipped won't be added to your closet.`}
              </p>
            </div>
            <div className="flex items-center justify-center gap-2 pt-1">
              <button
                type="button"
                onClick={exitQueueToCloset}
                className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-medium text-stone-800 hover:bg-stone-50"
              >
                Done
              </button>
              <button
                type="button"
                onClick={() => {
                  const idx = uploadQueue.findIndex((q) => q.status === "skipped");
                  setShowReviewSkippedPrompt(false);
                  if (idx !== -1) selectQueueIndex(idx);
                }}
                className="rounded-lg bg-stone-900 text-white px-4 py-2 text-xs font-medium hover:bg-stone-700"
              >
                View skipped pieces
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EXIT QUEUE MODAL */}
      {showExitQueueDialog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => {
            if (exitingQueueSave) return;
            setShowExitQueueDialog(false);
            setPendingExitAction(null);
          }}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="relative w-full max-w-md rounded-2xl bg-white p-6 shadow-xl text-center space-y-5"
          >
            <button
              type="button"
              disabled={exitingQueueSave}
              onClick={() => {
                setShowExitQueueDialog(false);
                setPendingExitAction(null);
              }}
              aria-label="Cancel"
              className="absolute top-4 right-4 rounded-full p-1 text-stone-400 hover:bg-stone-100 hover:text-stone-700 disabled:opacity-40"
            >
              <X className="w-4 h-4" />
            </button>
            <div className="space-y-2 pt-1">
              <h3 className="text-base font-semibold text-stone-900">Exit upload queue?</h3>
              <p className="text-xs leading-relaxed text-stone-600">
                Incomplete pieces won't be saved to your closet.
              </p>
              <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1.5 pt-1 text-[11px] font-medium">
                {exitQueueStats.alreadySaved + exitQueueStats.readyToSave > 0 && (
                  <span className="inline-flex items-center gap-1.5 text-stone-700">
                    <span className="h-2 w-2 rounded-full" style={{ backgroundColor: BRAND_COLORS.owned }} />
                    {exitQueueStats.alreadySaved + exitQueueStats.readyToSave}{" "}
                    {exitQueueStats.alreadySaved + exitQueueStats.readyToSave === 1 ? "piece" : "pieces"} added
                  </span>
                )}
                {exitQueueStats.incomplete > 0 && (
                  <span className="inline-flex items-center gap-1.5 text-stone-600">
                    <span className="h-2 w-2 rounded-full bg-stone-400" />
                    {exitQueueStats.incomplete} {exitQueueStats.incomplete === 1 ? "piece" : "pieces"} incomplete
                  </span>
                )}
              </div>
            </div>
            <div className="flex items-center justify-center gap-2.5">
              <button
                type="button"
                disabled={exitingQueueSave}
                onClick={() => {
                  setShowExitQueueDialog(false);
                  setPendingExitAction(null);
                }}
                className="rounded-lg border border-stone-200 bg-white px-5 py-2.5 text-xs font-medium text-stone-700 hover:bg-stone-50 disabled:opacity-40"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={exitingQueueSave}
                onClick={handleSaveAndExitQueue}
                className="rounded-lg bg-stone-900 px-5 py-2.5 text-xs font-medium text-white hover:bg-stone-700 disabled:bg-stone-400"
              >
                {exitingQueueSave ? "Saving…" : "Exit"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* SUGGESTED SETS SLIDE-OVER DRAWER */}
      {showSetSuggestionsDrawer && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/35 backdrop-blur-[1px]"
          onClick={() => setShowSetSuggestionsDrawer(false)}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md h-full bg-white shadow-2xl flex flex-col"
          >
            <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-stone-200">
              <div>
                <h3 className="text-base font-semibold text-stone-900">Suggested sets</h3>
                <p className="text-xs text-stone-500">
                  Select matching pieces to link them together, or dismiss pairs permanently.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowSetSuggestionsDrawer(false)}
                aria-label="Close suggested sets"
                className="rounded-full p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {suggestedSetGroups.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-stone-200 bg-stone-50 p-8 text-center space-y-1.5">
                  <Link2 className="w-6 h-6 mx-auto text-stone-300" />
                  <p className="text-sm font-medium text-stone-700">No suggested sets right now</p>
                  <p className="text-xs text-stone-500">
                    When unlinked pieces share prints, fabrics, brands, or shades, they'll show up here.
                  </p>
                </div>
              ) : (
                suggestedSetGroups.map((group) => {
                  const selectedIds = setDrawerSelectionMap[group.key] ?? group.items.map((i) => i.id);
                  const aiResult = setDrawerAiResults[group.key];
                  const isChecking = checkingDrawerGroupKey === group.key;
                  return (
                    <div
                      key={group.key}
                      className="rounded-2xl border border-stone-200 bg-white p-3.5 space-y-3 shadow-xs"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="min-w-0">
                          <p className="text-sm font-semibold text-stone-900 truncate">{group.name}</p>
                          <p className="text-[11px] text-stone-500 truncate">{group.reason}</p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleCheckDrawerGroup(group)}
                          disabled={Boolean(checkingDrawerGroupKey)}
                          className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-stone-50 px-2.5 py-1 text-[11px] font-medium text-stone-700 hover:bg-stone-100 disabled:opacity-45 shrink-0"
                        >
                          <Sparkles className={`w-3 h-3 ${isChecking ? "animate-pulse" : ""}`} />
                          {isChecking ? "Checking…" : "Check photos"}
                        </button>
                      </div>

                      {aiResult && !aiResult.error && (
                        <p
                          className={`text-[11px] rounded-lg px-2.5 py-1.5 ${
                            aiResult.verified
                              ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                              : "bg-stone-50 text-stone-600 border border-stone-200"
                          }`}
                        >
                          {aiResult.verified
                            ? `Visual match: ${aiResult.reason || "Looks like a coordinated set"}`
                            : `Unlikely set match${aiResult.reason ? ` — ${aiResult.reason}` : ""}`}
                        </p>
                      )}
                      {aiResult?.error && (
                        <p className="text-[11px] text-amber-700">{aiResult.error}</p>
                      )}

                      <div className="grid grid-cols-3 gap-2">
                        {group.items.map((item) => {
                          const isSelected = selectedIds.includes(item.id);
                          return (
                            <button
                              key={item.id}
                              type="button"
                              onClick={() =>
                                setSetDrawerSelectionMap((prev) => {
                                  const curr = prev[group.key] ?? group.items.map((i) => i.id);
                                  const next = curr.includes(item.id)
                                    ? curr.filter((id) => id !== item.id)
                                    : [...curr, item.id];
                                  return { ...prev, [group.key]: next };
                                })
                              }
                              className={`relative rounded-xl border p-1.5 text-left transition ${
                                isSelected
                                  ? "border-stone-900 ring-1 ring-stone-900 bg-white"
                                  : "border-stone-200 bg-stone-50 opacity-55 hover:opacity-85"
                              }`}
                            >
                              <div className="relative h-20 w-full rounded-lg bg-stone-50 flex items-center justify-center overflow-hidden mb-1">
                                <img src={item.image_url} alt={item.name} className="h-full w-full object-contain" />
                                {isSelected && (
                                  <span
                                    className="absolute bottom-1 right-1 h-4 w-4 rounded-full flex items-center justify-center text-white shadow-xs"
                                    style={{ backgroundColor: BRAND_COLORS.owned }}
                                  >
                                    <Check className="w-2.5 h-2.5" />
                                  </span>
                                )}
                              </div>
                              <p className="text-[10px] font-medium text-stone-800 leading-tight line-clamp-1">
                                {item.name}
                              </p>
                              <p className="text-[9px] text-stone-500 leading-tight">{item.category}</p>
                            </button>
                          );
                        })}
                      </div>

                      <div className="flex items-center justify-end gap-2 pt-1">
                        <button
                          type="button"
                          onClick={() => {
                            dismissSetPairs(group.pairKeys);
                            setSetDrawerSelectionMap((prev) => {
                              const next = { ...prev };
                              delete next[group.key];
                              return next;
                            });
                          }}
                          className="rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-600 hover:bg-stone-50"
                        >
                          Dismiss
                        </button>
                        <button
                          type="button"
                          disabled={selectedIds.length < 2}
                          onClick={() => {
                            const selectedObjs = group.items.filter((i) => selectedIds.includes(i.id));
                            linkItemsIntoSet(selectedIds, suggestSetName(selectedObjs));
                            setSetDrawerSelectionMap((prev) => {
                              const next = { ...prev };
                              delete next[group.key];
                              return next;
                            });
                            setExportToast(`Linked ${selectedIds.length} pieces as set`);
                          }}
                          className="rounded-lg bg-stone-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-stone-700 disabled:bg-stone-300"
                        >
                          Link as set
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </aside>
        </div>
      )}

      {/* NEEDS DETAILS AUDIT DRAWER */}
      {showAuditDrawer && (
        <div
          className="fixed inset-0 z-50 flex justify-end bg-black/35"
          onClick={() => setShowAuditDrawer(false)}
        >
          <aside
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md h-full bg-white shadow-2xl flex flex-col text-left"
          >
            <div className="flex items-center justify-between px-5 py-4 border-b border-stone-200">
              <div>
                <h3 className="text-base font-semibold text-stone-900">Needs details</h3>
                <p className="text-xs text-stone-500">
                  Scanned locally — fill blanks manually or use AI per piece.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowAuditDrawer(false)}
                className="rounded-full p-1.5 text-stone-500 hover:bg-stone-100 hover:text-stone-900"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="px-5 py-3 border-b border-stone-100 flex flex-wrap gap-1.5">
              {[
                { key: "all", label: "All", count: auditItems.length },
                { key: "pattern", label: "Pattern", count: auditItems.filter((e) => e.missing.includes("pattern")).length },
                { key: "undertone", label: "Undertone", count: auditItems.filter((e) => e.missing.includes("undertone")).length },
                { key: "color_name", label: "Color name", count: auditItems.filter((e) => e.missing.includes("color_name")).length },
                { key: "brand", label: "Brand", count: auditItems.filter((e) => e.missing.includes("brand")).length },
                { key: "source", label: "Store", count: auditItems.filter((e) => e.missing.includes("source")).length },
                { key: "tags", label: "Review tags", count: auditItems.filter((e) => e.flaggedTags.length > 0).length },
              ].map((pill) => {
                const active = auditFilter === pill.key;
                return (
                  <button
                    key={pill.key}
                    type="button"
                    onClick={() => setAuditFilter(pill.key)}
                    className={`rounded-full px-2.5 py-1 text-[11px] font-medium border transition ${
                      active
                        ? "bg-stone-900 text-white border-stone-900"
                        : "bg-stone-50 text-stone-700 border-stone-200 hover:border-stone-300"
                    }`}
                  >
                    {pill.label} ({pill.count})
                  </button>
                );
              })}
            </div>

            <div className="flex-1 overflow-y-auto p-4 space-y-3">
              {filteredAuditItems.length === 0 ? (
                <div className="rounded-xl border border-dashed border-stone-200 p-8 text-center text-xs text-stone-500">
                  Nothing needs review in this filter right now.
                </div>
              ) : (
                filteredAuditItems.map((entry) => {
                  const { item, missing, flaggedTags } = entry;
                  const visualMissing = missing.filter((f) => ["pattern", "undertone", "color_name"].includes(f));
                  const isFilling = fillingAuditItemId === item.id;
                  const draftKey = (f) => `${item.id}:${f}`;
                  const itemErr = auditItemErrors[item.id];
                  return (
                    <div key={item.id} className="rounded-xl border border-stone-200 bg-white p-3 space-y-2.5">
                      <div className="flex items-start gap-2.5">
                        <div className="h-14 w-14 shrink-0 rounded-lg bg-stone-50 border border-stone-100 overflow-hidden flex items-center justify-center">
                          {item.image_url && (
                            <img src={item.image_url} alt={item.name} className="h-full w-full object-contain" />
                          )}
                        </div>
                        <div className="min-w-0 flex-1">
                          <p className="text-xs font-semibold text-stone-900 truncate">{item.name}</p>
                          <p className="text-[11px] text-stone-500">{item.category}</p>
                          <div className="flex flex-wrap gap-1 mt-1">
                            {flaggedTags.map((tag) => (
                              <span
                                key={tag}
                                className="rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-medium text-amber-800"
                              >
                                Check: {tag}
                              </span>
                            ))}
                          </div>
                        </div>
                        <div className="flex items-center gap-1 shrink-0">
                          {visualMissing.length > 0 && item.image_url && (
                            <button
                              type="button"
                              disabled={Boolean(fillingAuditItemId)}
                              onClick={() => handleFillAuditBlanks(entry)}
                              className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-stone-50 px-2 py-1 text-[10px] font-medium text-stone-700 hover:bg-stone-100 disabled:opacity-50"
                            >
                              <Sparkles className={`w-3 h-3 ${isFilling ? "animate-pulse" : ""}`} />
                              {isFilling ? "Filling…" : "Fill blanks"}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => {
                              setShowAuditDrawer(false);
                              openEditPieceView(item);
                            }}
                            className="rounded-full border border-stone-200 bg-white px-2 py-1 text-[10px] font-medium text-stone-700 hover:bg-stone-50"
                          >
                            Edit
                          </button>
                        </div>
                      </div>

                      {itemErr && <p className="text-[11px] text-amber-700">{itemErr}</p>}

                      <div className="space-y-2 pt-1 border-t border-stone-100">
                        {missing.includes("pattern") && (
                          <div className="flex items-center gap-2">
                            <span className="w-16 shrink-0 text-[10px] font-medium text-stone-500">Pattern</span>
                            <div className="flex-1 min-w-0">
                              <TagTypeahead
                                value={auditDrafts[draftKey("pattern")] ?? ""}
                                onChange={(val) => setAuditDrafts((prev) => ({ ...prev, [draftKey("pattern")]: val }))}
                                onSelect={(val) => {
                                  handleSaveAuditField(item.id, "pattern", val);
                                  setAuditDrafts((prev) => {
                                    const next = { ...prev };
                                    delete next[draftKey("pattern")];
                                    return next;
                                  });
                                }}
                                options={livePatternSuggestions}
                                placeholder="Solid, Plaid, Leopard…"
                                customLabel="Use pattern"
                                inputClassName="w-full rounded-lg border border-stone-200 px-2.5 py-1 text-xs"
                              />
                            </div>
                          </div>
                        )}

                        {missing.includes("undertone") && (
                          <div className="flex items-center gap-2">
                            <span className="w-16 shrink-0 text-[10px] font-medium text-stone-500">Undertone</span>
                            <div className="flex flex-wrap gap-1">
                              {UNDERTONE_OPTIONS.map(({ label, hex }) => (
                                <button
                                  key={label}
                                  type="button"
                                  onClick={() => handleSaveAuditField(item.id, "undertone", label)}
                                  className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-stone-50 px-2 py-0.5 text-[10px] font-medium text-stone-700 hover:border-stone-400"
                                >
                                  <ColorDot hex={hex} />
                                  {label}
                                </button>
                              ))}
                            </div>
                          </div>
                        )}

                        {(missing.includes("color_name") || flaggedTags.includes("Espresso")) && (
                          <div className="flex items-center gap-2">
                            <span className="w-16 shrink-0 text-[10px] font-medium text-stone-500">Shade</span>
                            <div className="flex-1 min-w-0">
                              <TagTypeahead
                                value={auditDrafts[draftKey("color_name")] ?? (item.color_name || "")}
                                onChange={(val) => setAuditDrafts((prev) => ({ ...prev, [draftKey("color_name")]: val }))}
                                onSelect={(val) => {
                                  handleSaveAuditField(item.id, "color_name", val);
                                  setAuditDrafts((prev) => {
                                    const next = { ...prev };
                                    delete next[draftKey("color_name")];
                                    return next;
                                  });
                                }}
                                options={SHADE_SUGGESTIONS_BY_FAMILY[item.color_family] || []}
                                placeholder="Chocolate, Taupe, Coral…"
                                customLabel="Use shade"
                                inputClassName="w-full rounded-lg border border-stone-200 px-2.5 py-1 text-xs"
                              />
                            </div>
                          </div>
                        )}

                        {missing.includes("brand") && (
                          <div className="flex items-center gap-2">
                            <span className="w-16 shrink-0 text-[10px] font-medium text-stone-500">Brand</span>
                            <div className="flex-1 min-w-0">
                              <TagTypeahead
                                value={auditDrafts[draftKey("brand")] ?? ""}
                                onChange={(val) => setAuditDrafts((prev) => ({ ...prev, [draftKey("brand")]: val }))}
                                onSelect={(val) => {
                                  handleSaveAuditField(item.id, "brand", val);
                                  setAuditDrafts((prev) => {
                                    const next = { ...prev };
                                    delete next[draftKey("brand")];
                                    return next;
                                  });
                                }}
                                options={liveBrandSuggestions}
                                placeholder="Add brand…"
                                customLabel="Use brand"
                                inputClassName="w-full rounded-lg border border-stone-200 px-2.5 py-1 text-xs"
                              />
                            </div>
                          </div>
                        )}

                        {missing.includes("source") && (
                          <div className="flex items-center gap-2">
                            <span className="w-16 shrink-0 text-[10px] font-medium text-stone-500">Store</span>
                            <div className="flex-1 min-w-0">
                              <TagTypeahead
                                value={auditDrafts[draftKey("source")] ?? ""}
                                onChange={(val) => setAuditDrafts((prev) => ({ ...prev, [draftKey("source")]: val }))}
                                onSelect={(val) => {
                                  handleSaveAuditField(item.id, "source", val);
                                  setAuditDrafts((prev) => {
                                    const next = { ...prev };
                                    delete next[draftKey("source")];
                                    return next;
                                  });
                                }}
                                options={liveStoreSuggestions}
                                placeholder="Add store…"
                                customLabel="Use store"
                                inputClassName="w-full rounded-lg border border-stone-200 px-2.5 py-1 text-xs"
                              />
                            </div>
                          </div>
                        )}
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </aside>
        </div>
      )}

      {/* PIECE DETAILS MODAL */}
      {detailItem && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={() => setDetailItem(null)}>
          <div onClick={(e) => e.stopPropagation()} className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl text-left space-y-4">
            <div className="flex items-start justify-between">
              <div>
                <p className="text-[11px] uppercase text-stone-500">{detailItem.category}</p>
                <h3 className="text-lg font-semibold">{detailItem.name}</h3>
              </div>
              <button type="button" onClick={() => setDetailItem(null)}><X className="w-5 h-5" /></button>
            </div>
            <div className="rounded-xl bg-stone-50 border p-4 flex items-center justify-center">
              <img src={detailItem.image_url} alt={detailItem.name} className="max-h-72 object-contain" />
            </div>
            <div className="flex flex-wrap gap-1.5">
              {getItemColorFamilies(detailItem).map((color, idx) => (
                <span key={color} className="rounded-full bg-stone-900/5 border border-stone-200 px-2.5 py-0.5 text-xs text-stone-700">
                  {idx === 0 ? `Primary: ${color}` : color}
                </span>
              ))}
              {itemPatterns[detailItem.id] && (
                <span className="rounded-full bg-stone-900/5 border border-stone-200 px-2.5 py-0.5 text-xs text-stone-700">
                  Pattern: {itemPatterns[detailItem.id]}
                </span>
              )}
              {(detailItem.aesthetics || []).map((t) => (
                <span key={t} className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs">{t}</span>
              ))}
              {detailItem.source && (
                <span className="rounded-full bg-stone-50 border border-stone-200 px-2.5 py-0.5 text-xs text-stone-600">
                  Store: {detailItem.source}
                </span>
              )}
              {itemBrands[detailItem.id] && (
                <span className="rounded-full bg-stone-50 border border-stone-200 px-2.5 py-0.5 text-xs text-stone-600">
                  Brand: {itemBrands[detailItem.id]}
                </span>
              )}
            </div>
            {(() => {
              const detailSet = setByItemId[detailItem.id];
              if (!detailSet) return null;
              const siblingItems = (detailSet.itemIds || [])
                .filter((id) => id !== detailItem.id)
                .map((id) => items.find((i) => i.id === id))
                .filter(Boolean);
              return (
                <div className="rounded-xl border border-stone-200 bg-stone-50/80 p-3 space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 min-w-0">
                      <Link2 className="w-3.5 h-3.5 text-stone-600 shrink-0" />
                      <span className="text-xs font-medium text-stone-800 truncate">
                        Part of set: {detailSet.name || "Untitled set"}
                      </span>
                    </div>
                    <button
                      type="button"
                      onClick={() => jumpToSet(detailSet.id)}
                      className="text-[11px] font-medium text-stone-600 hover:text-stone-900 underline underline-offset-2 shrink-0"
                    >
                      View set
                    </button>
                  </div>
                  {siblingItems.length > 0 && (
                    <div className="flex items-center gap-2 overflow-x-auto no-scrollbar">
                      {siblingItems.map((sib) => (
                        <button
                          key={sib.id}
                          type="button"
                          onClick={() => setDetailItem(sib)}
                          title={sib.name}
                          className="group shrink-0 flex items-center gap-2 rounded-lg border border-stone-200 bg-white p-1.5 pr-2.5 hover:border-stone-400 transition text-left"
                        >
                          <img
                            src={sib.image_url}
                            alt={sib.name}
                            className="h-10 w-10 rounded object-contain bg-stone-50 shrink-0"
                          />
                          <div className="min-w-0 max-w-[120px]">
                            <p className="text-[11px] font-medium text-stone-800 truncate group-hover:text-stone-950">
                              {sib.name}
                            </p>
                            <p className="text-[10px] text-stone-500 truncate">{sib.category}</p>
                          </div>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              );
            })()}
            <div className="grid grid-cols-2 gap-2 pt-2 border-t">
              <button
                type="button"
                onClick={() => duplicatePieceIntoForm(detailItem)}
                className="rounded-lg border border-stone-300 bg-white py-2 text-xs font-medium text-stone-800 hover:bg-stone-50"
              >
                Duplicate
              </button>
              <button
                type="button"
                onClick={() => openEditPieceView(detailItem)}
                className="rounded-lg bg-stone-900 text-white py-2 text-xs font-medium hover:bg-stone-700"
              >
                Edit
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT OUTFIT MODAL */}
      {editingOutfit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form onSubmit={handleUpdateOutfit} className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4 text-left">
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Edit outfit</h3>
              <button type="button" onClick={() => setEditingOutfit(null)}><X className="w-5 h-5" /></button>
            </div>
            <input required type="text" value={editOutfitForm.name} onChange={(e) => setEditOutfitForm((p) => ({ ...p, name: e.target.value }))} className="w-full rounded-lg border px-3 py-2 text-sm" />
            <select value={editOutfitForm.status} onChange={(e) => setEditOutfitForm((p) => ({ ...p, status: e.target.value }))} className="w-full rounded-lg border bg-white px-3 py-2 text-sm">
              <option value="Completed">Completed</option>
              <option value="In progress">In progress</option>
              <option value="On hold">On hold</option>
            </select>
            <TagTypeahead
              value={editOutfitAestheticDraft}
              onChange={setEditOutfitAestheticDraft}
              onSelect={(tag) => {
                setEditOutfitForm((p) =>
                  p.aesthetics.some((a) => a.toLowerCase() === tag.toLowerCase())
                    ? p
                    : { ...p, aesthetics: [...p.aesthetics, tag] }
                );
                setEditOutfitAestheticDraft("");
              }}
              options={[...CANONICAL_AESTHETICS, ...availableOutfitAesthetics]}
              aliases={AESTHETIC_ALIAS_MAP}
              placeholder="Type an aesthetic and press enter"
              customLabel="Add aesthetic"
            />
            <button type="submit" disabled={savingEditedOutfit} className="w-full rounded-lg bg-stone-900 text-white py-2.5 text-sm font-medium">Save changes</button>
          </form>
        </div>
      )}

      {/* SLIDING COLLAPSIBLE ADD / SWAP DRAWER WITH CENTER EDGE HANDLE */}
      {drawerOpen && drawerCollapsed && (
        <button
          type="button"
          onClick={() => setDrawerCollapsed(false)}
          title="Open drawer"
          aria-label="Open drawer"
          className="fixed right-0 top-1/2 -translate-y-1/2 z-50 flex items-center justify-center h-12 w-8 rounded-l-xl border border-r-0 border-stone-300 bg-white text-stone-800 shadow-lg hover:bg-stone-50 transition"
        >
          <ArrowLeft className="w-4 h-4" />
        </button>
      )}

      <div
        className={`fixed inset-0 z-50 flex justify-end transition-opacity duration-300 ${
          drawerOpen && !drawerCollapsed
            ? "bg-black/30 opacity-100 pointer-events-auto"
            : "bg-black/0 opacity-0 pointer-events-none"
        }`}
        onClick={closeDrawer}
      >
        <div
          onClick={(e) => e.stopPropagation()}
          className={`relative w-full max-w-md bg-white h-full p-5 shadow-xl flex flex-col text-left transition-transform duration-300 ease-out ${
            drawerOpen && !drawerCollapsed ? "translate-x-0" : "translate-x-full"
          }`}
        >
          <button
            type="button"
            onClick={() => setDrawerCollapsed(true)}
            title="Collapse drawer"
            aria-label="Collapse drawer"
            className="hidden sm:flex items-center justify-center absolute -left-7 top-1/2 -translate-y-1/2 h-12 w-7 rounded-l-xl border border-r-0 border-stone-300 bg-white text-stone-700 shadow-md hover:bg-stone-50 transition"
          >
            <ArrowRight className="w-3.5 h-3.5" />
          </button>

          <div className="flex items-center justify-between border-b pb-3 mb-3">
            <h3 className="text-base font-medium">{drawerMode === "swap" ? "Swap piece" : "Add pieces"}</h3>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => setDrawerCollapsed(true)}
                className="sm:hidden rounded-full p-1 hover:bg-stone-100"
                aria-label="Collapse drawer"
              >
                <ArrowRight className="w-4 h-4" />
              </button>
              <button type="button" onClick={closeDrawer} className="rounded-full p-1 hover:bg-stone-100" aria-label="Close drawer">
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
          <div className="space-y-2 mb-3">
            <input type="text" placeholder="Search pieces" value={drawerSearch} onChange={(e) => setDrawerSearch(e.target.value)} className="w-full rounded-full border bg-stone-50 px-4 py-1.5 text-xs" />
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              {[{ name: "All", emoji: "✨" }, ...CATEGORIES].map(({ name, emoji }) => (
                <button key={name} type="button" onClick={() => setDrawerCategory(name)} className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] ${drawerCategory === name ? "bg-stone-900 text-white" : "bg-stone-50 border"}`}>{emoji} {name}</button>
              ))}
            </div>
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
              <button type="button" onClick={() => setDrawerColorFilter("All")} className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] ${drawerColorFilter === "All" ? "bg-stone-900 text-white" : "bg-stone-50 border"}`}>All colors</button>
              {COLOR_FAMILY_DATA.map(({ name, shades, isMetallic }) => (
                <button key={name} type="button" onClick={() => setDrawerColorFilter(name)} className={`shrink-0 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] border ${drawerColorFilter === name ? "bg-stone-900 text-white" : "bg-white"}`}>
                  <FabricSwatch shades={shades} isMetallic={isMetallic} size={12} />
                  <span>{name}</span>
                </button>
              ))}
            </div>
            <div className="flex items-center justify-between pt-0.5">
              <button
                type="button"
                onClick={() => setDrawerIncludeArchived((v) => !v)}
                className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-medium border transition ${
                  drawerIncludeArchived
                    ? "bg-stone-900 text-white border-stone-900"
                    : "bg-stone-50 text-stone-600 border-stone-200 hover:border-stone-400"
                }`}
              >
                <Archive className="w-3 h-3" />
                Include archived
              </button>
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2 overflow-y-auto no-scrollbar flex-1 content-start">
            {filteredDrawerItems.map((item) => {
              const onCanvas = canvasIds.has(item.id);
              const isArchivedItem = archivedSet.has(item.id);
              const isPreviewing = drawerMode === "swap" && previewSwapItemId === item.id;
              return (
                <button
                  key={item.id}
                  type="button"
                  disabled={drawerMode === "add" && onCanvas}
                  onClick={() => (drawerMode === "swap" ? setPreviewSwapItemId(item.id) : addToCanvas(item))}
                  className={`relative aspect-square rounded-xl border p-1.5 flex items-center justify-center ${
                    isPreviewing ? "border-emerald-600 ring-2 ring-emerald-600" : "border-stone-200 bg-white"
                  }`}
                >
                  <img
                    src={item.image_url}
                    alt={item.name}
                    className={`h-full w-full object-contain ${
                      onCanvas && drawerMode === "add" ? "opacity-45" : isArchivedItem ? "opacity-75" : ""
                    }`}
                  />
                  {isArchivedItem && (
                    <span className="absolute top-1 left-1 rounded-full bg-stone-800/85 px-1.5 py-0.5 text-[9px] font-medium leading-none text-white">
                      Archived
                    </span>
                  )}
                </button>
              );
            })}
          </div>
          {drawerMode === "swap" && (
            <div className="pt-3 mt-3 border-t flex items-center gap-2">
              <button type="button" onClick={closeDrawer} className="flex-1 rounded-lg border py-2 text-xs">Cancel</button>
              <button type="button" disabled={!previewSwapItemId} onClick={confirmSwapItem} className="flex-1 rounded-lg bg-emerald-700 text-white py-2 text-xs font-medium disabled:bg-stone-300">Confirm swap</button>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
