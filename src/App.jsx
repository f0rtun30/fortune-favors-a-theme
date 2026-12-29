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
  RotateCcw,
  RotateCw,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  SkipForward,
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
  Layers,
  LayoutGrid,
  Columns3,
  BarChart3,
  ExternalLink,
  Wand2,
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
const ROLLING_ANALYSIS_WINDOW = 3;
const INFINITE_SCROLL_STEP = 12;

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

const OUTFIT_STATUS_HEX = {
  Completed: BRAND_COLORS.owned,
  Complete: BRAND_COLORS.owned,
  "In progress": BRAND_COLORS.purchased,
  "On hold": BRAND_COLORS.warmAlert,
};

const TREND_SOURCES = [
  { label: "Pinterest Trends", url: "http://trends.pinterest.com/" },
  { label: "Google Trends", url: "https://trends.google.com/home?hl=en-US" },
  { label: "Vogue", url: "https://www.vogue.com/fashion/trends" },
  { label: "WWD", url: "https://wwd.com/fashion-news/fashion-trends/" },
  { label: "InStyle", url: "https://www.instyle.com/fashion-5341673" },
  { label: "Who What Wear", url: "https://www.whowhatwear.com/fashion/trends" },
];

// 10-trend weekly feed: 5 general (macro) + 5 specific (micro/viral).
const DEFAULT_WEEKLY_TRENDS = [
  {
    id: "gen-royalberry",
    tier: "general",
    name: "Royalberry & Rich Clashes",
    summary: "Deep berry, plum, and statement red paired with grounded neutrals.",
    sourceLabel: "Pinterest Predicts",
    sourceUrl: "https://business.pinterest.com/pinterest-predicts/",
    keywords: ["berry", "plum", "burgundy", "wine", "red", "purple", "royal", "velvet"],
    colors: ["Red", "Purple", "Black"],
    categories: ["Tops", "Dresses", "Bags", "Shoes"],
  },
  {
    id: "gen-proportions",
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
    id: "gen-tactile-mix",
    tier: "general",
    name: "Tactile & Romantic Mix",
    summary: "Sheer mesh, lace, satin, and fringe layered for contrast.",
    sourceLabel: "InStyle",
    sourceUrl: "https://www.instyle.com/fashion-5341673",
    keywords: ["mesh", "lace", "satin", "silk", "suede", "fringe", "sheer", "ruffle"],
    colors: ["Pink", "White", "Brown", "Black"],
    categories: ["Tops", "Dresses", "Jumpsuits"],
  },
  {
    id: "gen-cyber-grime",
    tier: "general",
    name: "Cyber Grime & Hardware",
    summary: "Utility zips, metallic finishes, and moody street textures.",
    sourceLabel: "WWD Trends",
    sourceUrl: "https://wwd.com/fashion-news/fashion-trends/",
    keywords: ["utility", "zip", "metallic", "silver", "chrome", "leather", "moto", "cargo"],
    colors: ["Black", "Metallic", "Gray"],
    categories: ["Outerwear", "Tops", "Bags", "Shoes"],
  },
  {
    id: "gen-quiet-prep",
    tier: "general",
    name: "Softened Heritage Prep",
    summary: "Crisp collars, collegiate knits, and relaxed loafers.",
    sourceLabel: "Who What Wear",
    sourceUrl: "https://www.whowhatwear.com/fashion/trends",
    keywords: ["preppy", "polo", "stripe", "loafers", "cardigan", "plaid", "collar"],
    colors: ["Blue", "White", "Brown", "Green"],
    categories: ["Tops", "Outerwear", "Shoes"],
  },
  {
    id: "spec-brown-blue-polka",
    tier: "specific",
    name: "Brown Skirt + Blue Polka Dots",
    summary: "Specific viral combo: espresso/brown bottoms paired with cobalt or sky accents.",
    sourceLabel: "Google Trends",
    sourceUrl: "https://trends.google.com/home?hl=en-US",
    keywords: ["polka", "dot", "brown", "blue", "cobalt", "skirt", "midi"],
    colors: ["Brown", "Blue"],
    categories: ["Bottoms", "Dresses", "Tops"],
  },
  {
    id: "spec-animal-print-accents",
    tier: "specific",
    name: "Animal Print Accents",
    summary: "Leopard, tiger, or zebra details anchoring an otherwise plain outfit.",
    sourceLabel: "Who What Wear",
    sourceUrl: "https://www.whowhatwear.com/fashion/trends",
    keywords: ["leopard", "tiger", "zebra", "cheetah", "animal", "print", "spotted"],
    colors: ["Brown", "Black", "Beige"],
    categories: ["Tops", "Bags", "Shoes", "Accessories"],
  },
  {
    id: "spec-utility-corset",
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
    id: "spec-fringe-suede",
    tier: "specific",
    name: "Suede Fringe & Western Trim",
    summary: "Tactile suede movement on jackets, bags, or cropped tops.",
    sourceLabel: "Vogue Trends",
    sourceUrl: "https://www.vogue.com/fashion/trends",
    keywords: ["suede", "fringe", "western", "tassel", "cowboy"],
    colors: ["Brown", "Beige"],
    categories: ["Outerwear", "Tops", "Bags"],
  },
  {
    id: "spec-metallic-mini",
    tier: "specific",
    name: "Liquid Chrome Minis & Totes",
    summary: "High-shine silver/metallic pieces balanced against everyday canvas totes.",
    sourceLabel: "Pinterest Trends",
    sourceUrl: "http://trends.pinterest.com/",
    keywords: ["metallic", "silver", "chrome", "mini", "tote"],
    colors: ["Metallic", "Gray", "White"],
    categories: ["Bottoms", "Bags", "Shoes"],
  },
];

function scoreItemForTrend(item, trend) {
  const hay = [
    item.name,
    item.category,
    item.color_name,
    item.color_family,
    ...(Array.isArray(item.aesthetics) ? item.aesthetics : []),
    ...(Array.isArray(item.occasions) ? item.occasions : []),
  ]
    .filter(Boolean)
    .join(" ")
    .toLowerCase();

  let score = 0;
  if ((trend.colors || []).includes(item.color_family)) score += 2;
  if ((trend.categories || []).includes(item.category)) score += 1;
  (trend.keywords || []).forEach((kw) => {
    if (hay.includes(kw)) score += 3;
  });
  return score;
}

function generateMoodBackdropDataUrl(seedText = "") {
  const lower = seedText.toLowerCase();
  let c1 = "#f6f1ea";
  let c2 = "#e7dfd3";
  let c3 = "#d6c7b2";

  if (lower.includes("y2k") || lower.includes("chrome") || lower.includes("cyber")) {
    c1 = "#e2e8f0";
    c2 = "#cbd5e1";
    c3 = "#94a3b8";
  } else if (lower.includes("berry") || lower.includes("plum") || lower.includes("wine")) {
    c1 = "#fdf2f8";
    c2 = "#fbcfe8";
    c3 = "#831843";
  } else if (lower.includes("western") || lower.includes("desert") || lower.includes("suede")) {
    c1 = "#fef3c7";
    c2 = "#fde68a";
    c3 = "#92400e";
  } else if (lower.includes("night") || lower.includes("goth") || lower.includes("dark")) {
    c1 = "#292524";
    c2 = "#1c1917";
    c3 = "#44403c";
  }

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="800" height="1000"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0%" stop-color="${c1}"/><stop offset="55%" stop-color="${c2}"/><stop offset="100%" stop-color="${c3}"/></linearGradient></defs><rect width="800" height="1000" fill="url(#g)"/><circle cx="640" cy="180" r="220" fill="#ffffff" fill-opacity="0.16"/><circle cx="150" cy="820" r="260" fill="#000000" fill-opacity="0.06"/></svg>`;
  return `data:image/svg+xml;utf8,${encodeURIComponent(svg)}`;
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

function withTransparentBg(url) {
  if (!url) return url;
  if (!url.includes("ik.imagekit.io")) return url;
  if (url.includes("bgremove") || url.includes("bg-remove")) return url;
  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}tr=e-bgremove,f-png`;
}

function hasBgRemoved(url) {
  return Boolean(url && (url.includes("bgremove") || url.includes("bg-remove")));
}

async function analyzeItemPhoto(imageUrl, tasteProfile = null) {
  const res = await fetch("/api/analyze-photo", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ imageUrl, tasteProfile }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    const detail = err.details ? ` (${err.details})` : "";
    throw new Error((err.error || "Could not analyze photo") + detail);
  }
  return res.json();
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

function normalizeNameForMatch(raw) {
  return (raw || "")
    .toLowerCase()
    .replace(/\(copy\)/gi, " ")
    .replace(/\b(the|a|an)\b/g, " ")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function translateReferenceTextToCloset(refText, closetItems) {
  const cleaned = normalizeNameForMatch(refText);
  if (!cleaned || !closetItems.length) return { matched: [], unmatchedLabels: [] };

  const chunks = refText
    .split(/[,;\n•|]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const matchedIds = new Set();
  const matched = [];
  const unmatchedLabels = [];

  chunks.forEach((chunk) => {
    const normChunk = normalizeNameForMatch(chunk);
    const tokens = normChunk.split(" ").filter((t) => t.length > 1);
    if (!tokens.length) return;

    let bestItem = null;
    let bestScore = 0;

    closetItems.forEach((item) => {
      const normItem = normalizeNameForMatch(
        `${item.name || ""} ${item.color_name || ""} ${item.category || ""}`
      );
      let score = 0;
      tokens.forEach((tok) => {
        if (normItem.includes(tok)) score += 2;
        if (item.category && tok === item.category.toLowerCase()) score += 2;
        if (item.color_family && tok === item.color_family.toLowerCase()) score += 2;
      });
      if (score > bestScore) {
        bestScore = score;
        bestItem = item;
      }
    });

    if (bestItem && bestScore >= 3 && !matchedIds.has(bestItem.id)) {
      matchedIds.add(bestItem.id);
      matched.push(bestItem);
    } else {
      unmatchedLabels.push(chunk);
    }
  });

  return { matched, unmatchedLabels };
}

function findDuplicateMatch(candidate, existingItems, savedQueueEntries = []) {
  const normCandidate = normalizeNameForMatch(candidate.name);
  if (!normCandidate) return null;
  const tokensA = new Set(normCandidate.split(" ").filter((t) => t.length > 1));

  const checkPool = (pool, sourceLabel) => {
    for (const entry of pool) {
      const normOther = normalizeNameForMatch(entry.name);
      if (!normOther) continue;
      if (normOther === normCandidate) {
        return { matchName: entry.name, source: sourceLabel, kind: "exact" };
      }
      const tokensB = new Set(normOther.split(" ").filter((t) => t.length > 1));
      if (tokensA.size >= 2 && tokensB.size >= 2) {
        let overlap = 0;
        tokensA.forEach((t) => {
          if (tokensB.has(t)) overlap += 1;
        });
        const ratio = overlap / Math.min(tokensA.size, tokensB.size);
        const sameContext =
          (candidate.category && entry.category && candidate.category === entry.category) ||
          (candidate.color_family &&
            entry.color_family &&
            candidate.color_family.toLowerCase() === entry.color_family.toLowerCase());
        if (ratio >= 0.75 && sameContext) {
          return { matchName: entry.name, source: sourceLabel, kind: "near" };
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

const MAIN_APPAREL_CATEGORIES = new Set([
  "Dresses",
  "Jumpsuits",
  "Outerwear",
  "Tops",
  "Bottoms",
]);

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

  const ranked = Array.from(bucketCounts.values()).sort((a, b) => {
    if (b.count !== a.count) return b.count - a.count;
    if (a.score !== b.score) return a.score - b.score;
    return a.label.localeCompare(b.label);
  });

  return ranked[0] || null;
}

const CITY_SUGGESTIONS = [
  "Miami, Florida",
  "Miami Beach, Florida",
  "Orlando, Florida",
  "Fort Lauderdale, Florida",
  "Key West, Florida",
  "Tampa, Florida",
  "New York, New York",
  "Los Angeles, California",
  "San Francisco, California",
  "San Diego, California",
  "Chicago, Illinois",
  "Austin, Texas",
  "Dallas, Texas",
  "Houston, Texas",
  "Nashville, Tennessee",
  "New Orleans, Louisiana",
  "Atlanta, Georgia",
  "Savannah, Georgia",
  "Charleston, South Carolina",
  "Boston, Massachusetts",
  "Seattle, Washington",
  "Portland, Oregon",
  "Denver, Colorado",
  "Las Vegas, Nevada",
  "Phoenix, Arizona",
  "Scottsdale, Arizona",
  "Honolulu, Hawaii",
  "Washington, D.C.",
  "Philadelphia, Pennsylvania",
  "Minneapolis, Minnesota",
  "Detroit, Michigan",
  "London, United Kingdom",
  "Paris, France",
  "Tokyo, Japan",
  "Kyoto, Japan",
  "Osaka, Japan",
  "Seoul, South Korea",
  "Rome, Italy",
  "Milan, Italy",
  "Florence, Italy",
  "Barcelona, Spain",
  "Madrid, Spain",
  "Lisbon, Portugal",
  "Amsterdam, Netherlands",
  "Berlin, Germany",
  "Mexico City, Mexico",
  "Tulum, Mexico",
  "Cancún, Mexico",
  "Montreal, Canada",
  "Toronto, Canada",
  "Vancouver, Canada",
];

function getMoodboardLayout(category, idx) {
  const base = getAutoLayout(category, idx);
  const jitterX = ((idx * 17) % 15) - 7;
  const jitterY = ((idx * 23) % 13) - 6;
  const jitterRot = (idx % 2 === 0 ? 1 : -1) * (5 + (idx % 7));
  return {
    ...base,
    x: Math.min(84, Math.max(16, base.x + jitterX)),
    y: Math.min(84, Math.max(16, base.y + jitterY)),
    rotation: base.rotation + jitterRot,
  };
}

function getAutoLayout(category, existingCountForCat) {
  const stagger = existingCountForCat * 4.5;
  const presets = {
    Glasses: { x: 46 + stagger, y: 12, width: 22, rotation: -3, z: 40 },
    Tops: { x: 50 + stagger, y: 31, width: 38, rotation: -2, z: 25 },
    Outerwear: { x: 52 + stagger, y: 32, width: 42, rotation: 2, z: 30 },
    Dresses: { x: 48 + stagger, y: 45, width: 38, rotation: -1, z: 22 },
    Jumpsuits: { x: 48 + stagger, y: 47, width: 38, rotation: 1, z: 22 },
    Bottoms: { x: 50 + stagger, y: 63, width: 38, rotation: 3, z: 18 },
    Shoes: { x: 64 + stagger, y: 80, width: 26, rotation: -8, z: 28 },
    Bags: { x: 24 + stagger, y: 62, width: 25, rotation: -6, z: 34 },
    Accessories: {
      x: existingCountForCat % 2 === 0 ? 74 + stagger : 24 + stagger,
      y: 26 + (existingCountForCat % 3) * 14,
      width: 17,
      rotation: existingCountForCat % 2 === 0 ? 9 : -9,
      z: 38,
    },
  };
  const base = presets[category] || { x: 50, y: 50, width: 28, rotation: 0, z: 20 };
  return {
    x: Math.min(82, Math.max(18, base.x)),
    y: Math.min(85, Math.max(12, base.y)),
    width: base.width,
    rotation: base.rotation,
    z: base.z + existingCountForCat,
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
    <svg
      width={size + 12}
      height={size + 2}
      viewBox="0 0 38 26"
      className="shrink-0 overflow-visible"
      aria-hidden="true"
    >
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
        <path
          d={PINKING_PATH}
          fill={isMetallic ? `url(#grad-silver-${uid})` : shades[0]}
          stroke="rgba(0,0,0,0.08)"
          strokeWidth="0.6"
        />
      </g>
      <g transform="translate(6.5, 1) rotate(2 12 12) scale(0.88)">
        <path
          d={PINKING_PATH}
          fill={isMetallic ? `url(#grad-gold-${uid})` : shades[1]}
          stroke="rgba(0,0,0,0.08)"
          strokeWidth="0.6"
        />
      </g>
      <g transform="translate(13, 2) rotate(8 12 12) scale(0.86)">
        <path
          d={PINKING_PATH}
          fill={isMetallic ? `url(#grad-bronze-${uid})` : shades[2]}
          stroke="rgba(0,0,0,0.12)"
          strokeWidth="0.6"
        />
      </g>
    </svg>
  );
}

function ActionIcon({ label, onClick, className = "", children }) {
  return (
    <div className="relative group/tip flex items-center justify-center">
      <button
        type="button"
        onClick={onClick}
        title={label}
        aria-label={label}
        className={`p-1.5 rounded-full transition ${className}`}
      >
        {children}
      </button>
      <span className="pointer-events-none opacity-0 group-hover/tip:opacity-100 transition-opacity absolute bottom-full mb-1.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-stone-900 px-2 py-0.5 text-[10px] font-medium text-white shadow-sm z-20">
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
  { name: "Accessories", emoji: "💍" },
];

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

const OCCASION_OPTIONS = ["Casual", "Dressy", "Office", "Night out"];
const PRACTICALITY_OPTIONS = [
  "Comfy",
  "All-day walk",
  "Layer-friendly",
  "Travel-friendly",
  "Compact-carry",
];
const ALL_OCCASION_AND_PRACTICALITY_TAGS = [
  ...OCCASION_OPTIONS,
  ...PRACTICALITY_OPTIONS,
];

const CORE_SLOTS = ["Tops", "Bottoms", "Shoes", "Bags", "Glasses", "Accessories"];

const EMPTY_PIECE = {
  name: "",
  category: "",
  status: "",
  color_family: "",
  color_name: "",
  undertone: "",
  aesthetics: [],
  occasions: [],
  image_url: "",
};

const STICKER_FILTER =
  "drop-shadow(1.5px 0 0 #fff) drop-shadow(-1.5px 0 0 #fff) drop-shadow(0 1.5px 0 #fff) drop-shadow(0 -1.5px 0 #fff) drop-shadow(0 6px 14px rgba(24,24,27,0.18))";

function buildInsightSnapshot(activeItems, allOutfits) {
  const categoryCounts = {};
  const colorCounts = {};
  const occasionCounts = {};
  const aestheticCounts = {};

  activeItems.forEach((item) => {
    if (item.category) categoryCounts[item.category] = (categoryCounts[item.category] || 0) + 1;
    if (item.color_family)
      colorCounts[item.color_family] = (colorCounts[item.color_family] || 0) + 1;
    (Array.isArray(item.occasions) ? item.occasions : []).forEach((t) => {
      occasionCounts[t] = (occasionCounts[t] || 0) + 1;
    });
    (Array.isArray(item.aesthetics) ? item.aesthetics : []).forEach((a) => {
      aestheticCounts[a] = (aestheticCounts[a] || 0) + 1;
    });
  });

  const gaps = [];
  if ((occasionCounts["Office"] || 0) < 2) {
    gaps.push({
      label: "Office staples",
      detail: `${occasionCounts["Office"] || 0} tagged pieces — consider tailored layers or trousers.`,
      filterOccasion: "Office",
    });
  }
  if ((occasionCounts["Dressy"] || 0) < 3) {
    gaps.push({
      label: "Dressy anchors",
      detail: `${occasionCounts["Dressy"] || 0} tagged pieces — room for evening-ready silhouettes.`,
      filterOccasion: "Dressy",
    });
  }
  if ((categoryCounts["Shoes"] || 0) === 0) {
    gaps.push({
      label: "Shoes missing",
      detail: "No footwear logged yet to pair with outfits.",
      filterCategory: "Shoes",
    });
  }

  return {
    id: `ins-${Date.now()}`,
    createdAt: new Date().toISOString(),
    pieceCount: activeItems.length,
    outfitCount: allOutfits.length,
    topCategories: Object.entries(categoryCounts).sort((a, b) => b[1] - a[1]).slice(0, 5),
    topColors: Object.entries(colorCounts).sort((a, b) => b[1] - a[1]).slice(0, 5),
    topAesthetics: Object.entries(aestheticCounts).sort((a, b) => b[1] - a[1]).slice(0, 6),
    gaps,
  };
}

export default function App() {
  const [activeTab, setActiveTab] = useState("closet");
  const [isAddingPiece, setIsAddingPiece] = useState(false);
  const [isStylingLook, setIsStylingLook] = useState(false);
  const [isPlanningTrip, setIsPlanningTrip] = useState(false);

  const [items, setItems] = useState([]);
  const [outfits, setOutfits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState("");
  const [formError, setFormError] = useState("");
  const [detailItem, setDetailItem] = useState(null);

  const [gridCols, setGridCols] = useState(4);
  const [visibleCount, setVisibleCount] = useState(INFINITE_SCROLL_STEP);
  const loadMoreSentinelRef = useRef(null);

  const closetScrollRef = useRef(null);
  const shouldRestoreScrollRef = useRef(false);

  // Weekly automated backend trend feed state
  const [weeklyTrends, setWeeklyTrends] = useState(DEFAULT_WEEKLY_TRENDS);
  const [weeklyTrendsUpdatedAt, setWeeklyTrendsUpdatedAt] = useState("");
  const [trendTierFilter, setTrendTierFilter] = useState("all");
  const [refreshingTrends, setRefreshingTrends] = useState(false);

  const [insightHistory, setInsightHistory] = useState(() => {
    try {
      const saved = localStorage.getItem("ffat_insights_history");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [expandedInsightId, setExpandedInsightId] = useState(null);

  const [favoriteIds, setFavoriteIds] = useState(() => {
    try {
      const saved = localStorage.getItem("ffat_favorites");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [archivedIds, setArchivedIds] = useState(() => {
    try {
      const saved = localStorage.getItem("ffat_archived");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [deletedItemMeta, setDeletedItemMeta] = useState(() => {
    try {
      const saved = localStorage.getItem("ffat_deleted_items");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [deletedOutfitMeta, setDeletedOutfitMeta] = useState(() => {
    try {
      const saved = localStorage.getItem("ffat_deleted_outfits");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });
  const [itemSets, setItemSets] = useState(() => {
    try {
      const saved = localStorage.getItem("ffat_item_sets");
      return saved ? JSON.parse(saved) : {};
    } catch {
      return {};
    }
  });

  useEffect(() => {
    try {
      localStorage.setItem("ffat_insights_history", JSON.stringify(insightHistory));
    } catch {}
  }, [insightHistory]);

  useEffect(() => {
    try {
      localStorage.setItem("ffat_favorites", JSON.stringify(favoriteIds));
    } catch {}
  }, [favoriteIds]);

  useEffect(() => {
    try {
      localStorage.setItem("ffat_archived", JSON.stringify(archivedIds));
    } catch {}
  }, [archivedIds]);

  useEffect(() => {
    try {
      localStorage.setItem("ffat_deleted_items", JSON.stringify(deletedItemMeta));
    } catch {}
  }, [deletedItemMeta]);

  useEffect(() => {
    try {
      localStorage.setItem("ffat_deleted_outfits", JSON.stringify(deletedOutfitMeta));
    } catch {}
  }, [deletedOutfitMeta]);

  useEffect(() => {
    try {
      localStorage.setItem("ffat_item_sets", JSON.stringify(itemSets));
    } catch {}
  }, [itemSets]);

  const syncAppState = useCallback(async (key, value) => {
    try {
      await supabase
        .from("app_state")
        .upsert({ key, value, updated_at: new Date().toISOString() });
    } catch {}
  }, []);

  const refreshWeeklyTrendsFromBackend = useCallback(
    async (force = false) => {
      const lastTs = weeklyTrendsUpdatedAt ? new Date(weeklyTrendsUpdatedAt).getTime() : 0;
      const isStale = !lastTs || Date.now() - lastTs >= WEEKLY_TREND_MS;
      if (!force && !isStale) return;

      setRefreshingTrends(true);
      try {
        const res = await fetch("/api/trends/refresh", { method: "POST" });
        if (res.ok) {
          const payload = await res.json();
          if (Array.isArray(payload?.trends) && payload.trends.length > 0) {
            const nextTrends = payload.trends.slice(0, 10);
            const updatedAt = payload.updatedAt || new Date().toISOString();
            setWeeklyTrends(nextTrends);
            setWeeklyTrendsUpdatedAt(updatedAt);
            await syncAppState("weekly_trend_feed", {
              updatedAt,
              trends: nextTrends,
            });
            return;
          }
        }
      } catch {
        // Backend endpoint optional; keep cached/default 10-trend feed.
      } finally {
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

  const closetTasteProfile = useMemo(() => {
    const counts = {};
    items.forEach((item) => {
      (Array.isArray(item.aesthetics) ? item.aesthetics : []).forEach((tag) => {
        counts[tag] = (counts[tag] || 0) + 1;
      });
    });
    const topAesthetics = Object.entries(counts)
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8)
      .map(([tag]) => tag);
    return {
      topAesthetics,
      avoidDefaultBias: ["Y2K", "Indie sleaze"],
      guidance:
        "Prioritize grounded aesthetics matching the garment construction and closet history before defaulting to Y2K or Indie sleaze.",
    };
  }, [items]);

  const [selectedItemIds, setSelectedItemIds] = useState([]);
  const selectedItemSet = useMemo(() => new Set(selectedItemIds), [selectedItemIds]);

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

  const handleSortSelect = (key, currentBy, currentDir, setBy, setDir) => {
    if (key === currentBy) {
      setDir(currentDir === "asc" ? "desc" : "asc");
    } else {
      const opt = SORT_OPTIONS.find((o) => o.key === key);
      setBy(key);
      setDir(opt?.defaultDir || "asc");
    }
  };

  const [trips, setTrips] = useState(() => {
    try {
      const saved = localStorage.getItem("ffat_trips");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [tripsUsingLocal, setTripsUsingLocal] = useState(false);
  const [tripTitle, setTripTitle] = useState("");
  const [tripDestinations, setTripDestinations] = useState([]);
  const [cityQuery, setCityQuery] = useState("");
  const [tripStartDate, setTripStartDate] = useState("");
  const [tripEndDate, setTripEndDate] = useState("");

  useEffect(() => {
    try {
      localStorage.setItem("ffat_trips", JSON.stringify(trips));
    } catch {}
  }, [trips]);

  const [editingItemId, setEditingItemId] = useState(null);
  const [itemForm, setItemForm] = useState(EMPTY_PIECE);
  const [savingItem, setSavingItem] = useState(false);

  // Outfit Translator + Style a Look canvas state
  const [translatorOpen, setTranslatorOpen] = useState(false);
  const [refUrl, setRefUrl] = useState("");
  const [refPreviewUrl, setRefPreviewUrl] = useState("");
  const [refPiecesText, setRefPiecesText] = useState("");
  const [unmatchedRefLabels, setUnmatchedRefLabels] = useState([]);

  const [canvasItems, setCanvasItems] = useState([]);
  const [layouts, setLayouts] = useState({});
  const [selectedCanvasIds, setSelectedCanvasIds] = useState([]);
  const [stickerOutline, setStickerOutline] = useState(true);
  const [canvasBgUrl, setCanvasBgUrl] = useState("");
  const [canvasBgTone, setCanvasBgTone] = useState("paper");
  const [outfitName, setOutfitName] = useState("");
  const [showSuggestions, setShowSuggestions] = useState(false);
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerSearch, setDrawerSearch] = useState("");
  const [savingOutfit, setSavingOutfit] = useState(false);

  const boardRef = useRef(null);
  const dragRef = useRef(null);

  const pruneExpiredSoftDeletes = useCallback(async (loadedItems, loadedOutfits) => {
    const expiredItemIds = [];
    setDeletedItemMeta((prev) => {
      const next = { ...prev };
      loadedItems.forEach((item) => {
        const ts = item.deleted_at || next[item.id];
        if (ts && isExpiredSoftDelete(ts)) {
          expiredItemIds.push(item.id);
          delete next[item.id];
        } else if (item.deleted_at) {
          next[item.id] = item.deleted_at;
        }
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
        } else if (outfit.deleted_at) {
          next[outfit.id] = outfit.deleted_at;
        }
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

        const loadedItems = itemsData || [];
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
            .in("key", ["item_sets", "style_insights_history", "weekly_trend_feed"]);
          (stateRows || []).forEach((row) => {
            if (row.key === "item_sets" && row.value && typeof row.value === "object") {
              setItemSets(row.value);
            }
            if (row.key === "style_insights_history" && Array.isArray(row.value)) {
              setInsightHistory(row.value);
            }
            if (row.key === "weekly_trend_feed" && row.value && typeof row.value === "object") {
              if (Array.isArray(row.value.trends) && row.value.trends.length > 0) {
                setWeeklyTrends(row.value.trends.slice(0, 10));
              }
              if (row.value.updatedAt) {
                setWeeklyTrendsUpdatedAt(row.value.updatedAt);
              }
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
      requestAnimationFrame(() => {
        window.scrollTo({ top: targetY, behavior: "instant" });
      });
    }
  }, [activeTab, isAddingPiece]);

  const isItemDeleted = useCallback(
    (item) => Boolean(item?.deleted_at || deletedItemMeta[item?.id]),
    [deletedItemMeta]
  );
  const isOutfitDeleted = useCallback(
    (outfit) => Boolean(outfit?.deleted_at || deletedOutfitMeta[outfit?.id]),
    [deletedOutfitMeta]
  );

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

  const trendMatches = useMemo(() => {
    const pool = items.filter((i) => !archivedSet.has(i.id) && !isItemDeleted(i));
    const filteredTrends =
      trendTierFilter === "all"
        ? weeklyTrends
        : weeklyTrends.filter((t) => t.tier === trendTierFilter);

    return filteredTrends.map((trend) => {
      const scored = pool
        .map((item) => ({ item, score: scoreItemForTrend(item, trend) }))
        .filter((x) => x.score >= 2)
        .sort((a, b) => b.score - a.score)
        .slice(0, 4)
        .map((x) => x.item);
      return { ...trend, matchedItems: scored };
    });
  }, [items, archivedSet, isItemDeleted, weeklyTrends, trendTierFilter]);

  const handleGenerateInsights = () => {
    const activeItems = items.filter((i) => !archivedSet.has(i.id) && !isItemDeleted(i));
    const activeOutfits = outfits.filter((o) => !isOutfitDeleted(o));
    const snapshot = buildInsightSnapshot(activeItems, activeOutfits);
    const nextHistory = [snapshot, ...insightHistory];
    setInsightHistory(nextHistory);
    setExpandedInsightId(snapshot.id);
    syncAppState("style_insights_history", nextHistory);
    refreshWeeklyTrendsFromBackend(false);
  };

  const handleDeleteInsight = (id) => {
    const nextHistory = insightHistory.filter((entry) => entry.id !== id);
    setInsightHistory(nextHistory);
    if (expandedInsightId === id) setExpandedInsightId(null);
    syncAppState("style_insights_history", nextHistory);
  };

  const clearDraft = () => {
    setCanvasItems([]);
    setLayouts({});
    setSelectedCanvasIds([]);
    setOutfitName("");
    setShowSuggestions(false);
    setUnmatchedRefLabels([]);
  };

  const loadItemsIntoMoodboard = (pieceList, suggestedTitle = "") => {
    const nextLayouts = {};
    pieceList.forEach((item, idx) => {
      nextLayouts[item.id] = getMoodboardLayout(item.category, idx);
    });
    setCanvasItems(pieceList);
    setLayouts(nextLayouts);
    setSelectedCanvasIds(pieceList[0] ? [pieceList[0].id] : []);
    if (suggestedTitle) setOutfitName(suggestedTitle);
    setIsStylingLook(true);
    setActiveTab("outfits");
  };

  const handleTranslateReferenceLook = () => {
    const pool = items.filter((i) => !archivedSet.has(i.id) && !isItemDeleted(i));
    const { matched, unmatchedLabels } = translateReferenceTextToCloset(refPiecesText, pool);
    setUnmatchedRefLabels(unmatchedLabels);
    if (refUrl.trim()) setCanvasBgUrl(refUrl.trim());
    if (matched.length > 0) {
      loadItemsIntoMoodboard(matched, outfitName || "Translated look");
      setTranslatorOpen(false);
    } else {
      setIsStylingLook(true);
      setTranslatorOpen(false);
    }
  };

  const handleRefFileUpload = async (file) => {
    if (!file) return;
    if (refPreviewUrl?.startsWith("blob:")) {
      URL.revokeObjectURL(refPreviewUrl);
    }
    const localUrl = URL.createObjectURL(file);
    setRefPreviewUrl(localUrl);
    try {
      const uploadedUrl = await uploadToImageKit(file);
      setRefUrl(uploadedUrl);
    } catch {
      // keep local preview
    }
  };

  const addToCanvas = (item) => {
    const exists = canvasItems.some((i) => i.id === item.id);
    if (exists) {
      setSelectedCanvasIds([item.id]);
      return;
    }
    const idx = canvasItems.length;
    const initialPos = getMoodboardLayout(item.category, idx);
    setCanvasItems((prev) => [...prev, item]);
    setLayouts((prev) => ({ ...prev, [item.id]: initialPos }));
    setSelectedCanvasIds([item.id]);
  };

  const removeFromCanvas = (id) => {
    setCanvasItems((prev) => prev.filter((i) => i.id !== id));
    setLayouts((prev) => {
      const next = { ...prev };
      delete next[id];
      return next;
    });
    setSelectedCanvasIds((prev) => prev.filter((x) => x !== id));
  };

  const updateSelectedLayouts = (updater) => {
    if (!selectedCanvasIds.length) return;
    setLayouts((prev) => {
      const next = { ...prev };
      selectedCanvasIds.forEach((id) => {
        const cur = next[id] || { x: 50, y: 50, width: 28, rotation: 0, z: 20 };
        next[id] = typeof updater === "function" ? updater(cur) : { ...cur, ...updater };
      });
      return next;
    });
  };

  const updatePieceLayout = (id, updater) => {
    setLayouts((prev) => {
      const cur = prev[id] || { x: 50, y: 50, width: 28, rotation: 0, z: 20 };
      const next = typeof updater === "function" ? updater(cur) : { ...cur, ...updater };
      return { ...prev, [id]: next };
    });
  };

  const handlePiecePointerDown = (e, id) => {
    e.stopPropagation();
    if (e.shiftKey || e.metaKey) {
      setSelectedCanvasIds((prev) => toggleInArray(prev, id));
    } else if (!selectedCanvasIds.includes(id)) {
      setSelectedCanvasIds([id]);
    }
    if (!boardRef.current) return;
    const rect = boardRef.current.getBoundingClientRect();
    const pos = layouts[id] || { x: 50, y: 50, width: 28, rotation: 0, z: 20 };
    dragRef.current = {
      id,
      startX: e.clientX,
      startY: e.clientY,
      originX: pos.x,
      originY: pos.y,
      boardW: rect.width,
      boardH: rect.height,
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handlePiecePointerMove = (e) => {
    if (!dragRef.current) return;
    const { id, startX, startY, originX, originY, boardW, boardH } = dragRef.current;
    const dxPct = ((e.clientX - startX) / boardW) * 100;
    const dyPct = ((e.clientY - startY) / boardH) * 100;
    updatePieceLayout(id, (cur) => ({
      ...cur,
      x: Math.min(92, Math.max(8, originX + dxPct)),
      y: Math.min(92, Math.max(8, originY + dyPct)),
    }));
  };

  const handlePiecePointerUp = () => {
    dragRef.current = null;
  };

  const autoRearrangeMoodboard = () => {
    const nextLayouts = {};
    canvasItems.forEach((item, idx) => {
      nextLayouts[item.id] = getMoodboardLayout(item.category, idx);
    });
    setLayouts(nextLayouts);
  };

  const suggestedMatches = useMemo(() => {
    if (!showSuggestions || canvasItems.length === 0) return [];
    const onBoard = new Set(canvasItems.map((i) => i.id));
    const presentCats = new Set(canvasItems.map((i) => i.category));
    const missingCats = CORE_SLOTS.filter((c) => !presentCats.has(c));

    return missingCats
      .map((cat) =>
        items.find(
          (i) =>
            !archivedSet.has(i.id) &&
            !isItemDeleted(i) &&
            i.category === cat &&
            !onBoard.has(i.id)
        )
      )
      .filter(Boolean);
  }, [showSuggestions, canvasItems, items, archivedSet, isItemDeleted]);

  const handleSaveOutfit = async () => {
    if (!outfitName.trim() || canvasItems.length === 0) return;
    setSavingOutfit(true);
    try {
      const { data: outfitRow, error: outfitErr } = await supabase
        .from("outfits")
        .insert([{ name: outfitName.trim(), aesthetics: [], status: "Completed" }])
        .select()
        .single();
      if (outfitErr) throw outfitErr;

      const joinRows = canvasItems.map((item) => ({
        outfit_id: outfitRow.id,
        item_id: item.id,
      }));
      const { error: joinErr } = await supabase.from("outfit_items").insert(joinRows);
      if (joinErr) throw joinErr;

      await fetchCloset(false);
      clearDraft();
      setIsStylingLook(false);
      setActiveTab("outfits");
    } catch (err) {
      setDbError(err.message || "Could not save outfit");
    } finally {
      setSavingOutfit(false);
    }
  };

  const switchTab = (tabId) => {
    setActiveTab(tabId);
    setIsAddingPiece(false);
    setIsStylingLook(false);
    setIsPlanningTrip(false);
    setFormError("");
  };

  const openAddPieceView = () => {
    closetScrollRef.current = null;
    shouldRestoreScrollRef.current = false;
    setEditingItemId(null);
    setItemForm(EMPTY_PIECE);
    setActiveTab("closet");
    setIsAddingPiece(true);
  };

  const openEditPieceView = (item) => {
    closetScrollRef.current = window.scrollY;
    shouldRestoreScrollRef.current = false;
    setDetailItem(null);
    setEditingItemId(item.id);
    setItemForm({
      name: item.name || "",
      category: item.category || "",
      status: item.status || "",
      color_family: item.color_family || "",
      color_name: item.color_name || "",
      undertone: item.undertone || "",
      aesthetics: Array.isArray(item.aesthetics) ? item.aesthetics : [],
      occasions: Array.isArray(item.occasions) ? item.occasions : [],
      image_url: item.image_url || "",
    });
    setActiveTab("closet");
    setIsAddingPiece(true);
  };

  const handleSaveItem = async (e) => {
    e.preventDefault();
    setFormError("");
    if (
      !itemForm.image_url.trim() ||
      !itemForm.name.trim() ||
      !itemForm.category ||
      !itemForm.status ||
      !itemForm.color_family
    ) {
      setFormError("Please complete photo, name, category, status, and color.");
      return;
    }
    setSavingItem(true);
    try {
      if (editingItemId) {
        const { data, error } = await supabase
          .from("items")
          .update(itemForm)
          .eq("id", editingItemId)
          .select()
          .single();
        if (error) throw error;
        setItems((prev) => prev.map((i) => (i.id === editingItemId ? data : i)));
        shouldRestoreScrollRef.current = true;
        setIsAddingPiece(false);
        setEditingItemId(null);
      } else {
        const { data, error } = await supabase.from("items").insert([itemForm]).select().single();
        if (error) throw error;
        setItems((prev) => [data, ...prev]);
        setIsAddingPiece(false);
      }
    } catch (err) {
      setFormError(err.message || "Could not save piece");
    } finally {
      setSavingItem(false);
    }
  };

  const filteredAndSortedItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = activeClosetPool.filter((item) => {
      if (favoritesOnly && !favoriteSet.has(item.id)) return false;
      if (setsOnly && !setByItemId[item.id]) return false;
      if (categoryFilters.length && !categoryFilters.includes(item.category)) return false;
      if (colorFamilyFilters.length && !colorFamilyFilters.includes(item.color_family)) return false;
      if (undertoneFilters.length && !undertoneFilters.includes(item.undertone)) return false;
      if (statusFilters.length && !statusFilters.includes(item.status)) return false;
      const occ = Array.isArray(item.occasions) ? item.occasions : [];
      if (occasionFilters.length && !occasionFilters.some((t) => occ.includes(t))) return false;
      if (!q) return true;
      const aes = Array.isArray(item.aesthetics) ? item.aesthetics : [];
      return (
        (item.name || "").toLowerCase().includes(q) ||
        (item.color_name || "").toLowerCase().includes(q) ||
        aes.some((a) => a.toLowerCase().includes(q))
      );
    });
    const dir = closetSortDir === "asc" ? 1 : -1;
    return [...filtered].sort((a, b) => {
      if (closetSortBy === "alpha") return (a.name || "").localeCompare(b.name || "") * dir;
      if (closetSortBy === "color") return (getItemColorScore(a).score - getItemColorScore(b).score) * dir;
      return (new Date(a.created_at || 0).getTime() - new Date(b.created_at || 0).getTime()) * dir;
    });
  }, [
    activeClosetPool,
    favoritesOnly,
    favoriteSet,
    setsOnly,
    setByItemId,
    categoryFilters,
    colorFamilyFilters,
    undertoneFilters,
    statusFilters,
    occasionFilters,
    searchQuery,
    closetSortBy,
    closetSortDir,
  ]);

  useEffect(() => {
    setVisibleCount(INFINITE_SCROLL_STEP);
  }, [
    searchQuery,
    categoryFilters,
    setsOnly,
    colorFamilyFilters,
    undertoneFilters,
    statusFilters,
    occasionFilters,
    favoritesOnly,
    archivedOnly,
    deletedItemsOnly,
    closetSortBy,
    closetSortDir,
    activeTab,
  ]);

  const visibleClosetItems = useMemo(
    () => filteredAndSortedItems.slice(0, visibleCount),
    [filteredAndSortedItems, visibleCount]
  );

  useEffect(() => {
    const el = loadMoreSentinelRef.current;
    if (!el || activeTab !== "closet" || isAddingPiece || visibleCount >= filteredAndSortedItems.length) {
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((p) => Math.min(filteredAndSortedItems.length, p + INFINITE_SCROLL_STEP));
        }
      },
      { rootMargin: "320px" }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [activeTab, isAddingPiece, visibleCount, filteredAndSortedItems.length]);

  const itemsById = useMemo(() => {
    const m = {};
    items.forEach((i) => {
      m[i.id] = i;
    });
    return m;
  }, [items]);

  const navTabs = [
    { id: "closet", label: "Closet", icon: HangerIcon },
    { id: "outfits", label: "Outfits", icon: Shirt },
    { id: "trips", label: "Trips", icon: MapPin },
    { id: "insights", label: "Insights", icon: BarChart3 },
  ];

  const primarySelectedId = selectedCanvasIds[selectedCanvasIds.length - 1] || null;
  const primaryLayout = primarySelectedId ? layouts[primarySelectedId] : null;

  return (
    <div className="min-h-screen w-full bg-stone-50 text-stone-900 font-sans pb-24">
      <header className="sticky top-0 z-30 w-full border-b border-stone-200 bg-white/95 backdrop-blur">
        <div className="w-full px-3 sm:px-4 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5">
          <button type="button" onClick={() => switchTab("closet")} className="text-left">
            <h1 className="text-lg sm:text-xl font-semibold tracking-tight">
              Fortune Favors a Theme
            </h1>
          </button>
          <nav className="grid grid-cols-2 sm:flex items-center gap-1.5">
            {navTabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                type="button"
                onClick={() => switchTab(id)}
                className={`inline-flex items-center justify-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                  activeTab === id
                    ? "bg-stone-900 text-white"
                    : "text-stone-600 hover:bg-stone-100"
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
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            <strong>Notice:</strong> {dbError}
          </div>
        )}

        {/* CLOSET */}
        {activeTab === "closet" && !isAddingPiece && (
          <div className="flex flex-col lg:flex-row gap-4 items-start w-full">
            <aside className="w-full lg:w-64 shrink-0 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm space-y-4">
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setFavoritesOnly((v) => !v)}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium border ${
                    favoritesOnly
                      ? "bg-stone-900 text-white border-stone-900"
                      : "bg-stone-50 border-stone-200"
                  }`}
                >
                  <Heart className="w-3 h-3" /> Favorites
                </button>
                <button
                  type="button"
                  onClick={() => setSetsOnly((v) => !v)}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium border ${
                    setsOnly
                      ? "bg-stone-900 text-white border-stone-900"
                      : "bg-stone-50 border-stone-200"
                  }`}
                >
                  <Layers className="w-3 h-3" /> Sets
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setArchivedOnly((v) => !v);
                    setDeletedItemsOnly(false);
                  }}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium border ${
                    archivedOnly
                      ? "bg-stone-900 text-white border-stone-900"
                      : "bg-stone-50 border-stone-200"
                  }`}
                >
                  <Archive className="w-3 h-3" /> Archived
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setDeletedItemsOnly((v) => !v);
                    setArchivedOnly(false);
                  }}
                  className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium border ${
                    deletedItemsOnly
                      ? "bg-stone-900 text-white border-stone-900"
                      : "bg-stone-50 border-stone-200"
                  }`}
                >
                  <Trash2 className="w-3 h-3" /> Deleted
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {CATEGORIES.map(({ name, emoji }) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setCategoryFilters((p) => toggleInArray(p, name))}
                    className={`rounded-full px-2.5 py-1 text-xs ${
                      categoryFilters.includes(name)
                        ? "bg-stone-900 text-white"
                        : "bg-stone-50 border border-stone-200"
                    }`}
                  >
                    {emoji} {name}
                  </button>
                ))}
              </div>
            </aside>

            <div className="flex-1 min-w-0">
              <div className="flex flex-col sm:flex-row gap-3 mb-4">
                <div className="relative flex-1">
                  <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    type="text"
                    placeholder="Search pieces, colors, aesthetics, or sets"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full rounded-full border border-stone-300 bg-white pl-9 pr-4 py-2 text-sm"
                  />
                </div>
                <button
                  type="button"
                  onClick={openAddPieceView}
                  className="inline-flex items-center gap-2 rounded-full bg-stone-900 px-5 py-2 text-sm font-medium text-white"
                >
                  <Plus className="w-4 h-4" /> Add a piece
                </button>
              </div>

              <div className="flex items-center justify-between mb-3">
                <p className="text-xs text-stone-500">{filteredAndSortedItems.length} pieces</p>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setGridCols(3)}
                    className="p-1.5 rounded-full border bg-white"
                  >
                    <Columns3 className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setGridCols(4)}
                    className="p-1.5 rounded-full border bg-white"
                  >
                    <LayoutGrid className="w-3.5 h-3.5" />
                  </button>
                  <SortDropdown
                    sortBy={closetSortBy}
                    sortDir={closetSortDir}
                    onSelectSort={(k) =>
                      handleSortSelect(k, closetSortBy, closetSortDir, setClosetSortBy, setClosetSortDir)
                    }
                  />
                </div>
              </div>

              {loading ? (
                <div className="rounded-2xl border bg-white p-10 text-center text-sm text-stone-500">
                  Loading…
                </div>
              ) : (
                <>
                  <div
                    className={`grid ${
                      gridCols === 4
                        ? "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4"
                        : "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3"
                    } gap-3.5`}
                  >
                    {visibleClosetItems.map((item) => {
                      const groupSet = setByItemId[item.id];
                      return (
                        <div
                          key={item.id}
                          className="rounded-2xl border border-stone-200 bg-white p-3 flex flex-col"
                        >
                          <div className="relative aspect-[4/5] rounded-xl bg-stone-50 p-2 flex items-center justify-center">
                            <div className="absolute top-2.5 left-2.5">
                              <CardCheckbox
                                checked={selectedItemSet.has(item.id)}
                                label={`Select ${item.name}`}
                                onChange={() => setSelectedItemIds((p) => toggleInArray(p, item.id))}
                              />
                            </div>
                            <button
                              type="button"
                              onClick={() => setDetailItem(item)}
                              className="h-full w-full flex items-center justify-center"
                            >
                              <img
                                src={item.image_url}
                                alt={item.name}
                                className="h-full w-full object-contain"
                              />
                            </button>
                            {groupSet && (
                              <span
                                title={groupSet.name}
                                aria-label={groupSet.name}
                                className="absolute bottom-2.5 right-2.5 h-6 w-6 rounded-full bg-white/90 border flex items-center justify-center"
                              >
                                <Layers className="w-3.5 h-3.5" />
                              </span>
                            )}
                          </div>
                          <div className="flex flex-wrap gap-1 mt-2.5">
                            {(item.aesthetics || []).map((a) => (
                              <button
                                key={a}
                                type="button"
                                onClick={() => {
                                  setSearchQuery(a);
                                  window.scrollTo({ top: 0, behavior: "instant" });
                                }}
                                className="text-[10.5px] px-2 py-0.5 rounded-full bg-stone-100 text-stone-700 hover:bg-stone-900 hover:text-white"
                              >
                                {a}
                              </button>
                            ))}
                          </div>
                          <div className="mt-auto pt-3 flex items-center justify-between">
                            <button
                              type="button"
                              onClick={() => {
                                addToCanvas(item);
                                setActiveTab("outfits");
                                setIsStylingLook(true);
                              }}
                              className="flex-1 rounded-lg bg-stone-900 py-1.5 text-xs font-medium text-white"
                            >
                              + Add to look
                            </button>
                            <button
                              type="button"
                              onClick={() => openEditPieceView(item)}
                              className="ml-2 p-1.5 text-stone-500 hover:text-stone-900"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                  {visibleCount < filteredAndSortedItems.length && (
                    <div ref={loadMoreSentinelRef} className="h-10" />
                  )}
                </>
              )}
            </div>
          </div>
        )}

        {/* ADD / EDIT PIECE */}
        {activeTab === "closet" && isAddingPiece && (
          <form
            onSubmit={handleSaveItem}
            className="max-w-2xl mx-auto rounded-2xl border border-stone-200 bg-white p-6 shadow-sm space-y-4"
          >
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">
                {editingItemId ? "Edit piece" : "Add a piece"}
              </h2>
              <button
                type="button"
                onClick={() => setIsAddingPiece(false)}
                className="text-xs text-stone-500 hover:text-stone-900"
              >
                Cancel
              </button>
            </div>
            {formError && <p className="text-xs text-rose-600">{formError}</p>}
            <input
              required
              type="text"
              placeholder="Piece name"
              value={itemForm.name}
              onChange={(e) => setItemForm((p) => ({ ...p, name: e.target.value }))}
              className="w-full rounded-lg border px-3 py-2 text-sm"
            />
            <input
              required
              type="url"
              placeholder="Photo URL"
              value={itemForm.image_url}
              onChange={(e) => setItemForm((p) => ({ ...p, image_url: e.target.value }))}
              className="w-full rounded-lg border px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-3 gap-2">
              <select
                required
                value={itemForm.category}
                onChange={(e) => setItemForm((p) => ({ ...p, category: e.target.value }))}
                className="rounded-lg border px-3 py-2 text-sm bg-white"
              >
                <option value="">Category</option>
                {CATEGORIES.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
              <select
                required
                value={itemForm.status}
                onChange={(e) => setItemForm((p) => ({ ...p, status: e.target.value }))}
                className="rounded-lg border px-3 py-2 text-sm bg-white"
              >
                <option value="">Status</option>
                {ITEM_STATUS_OPTIONS.map((s) => (
                  <option key={s.label} value={s.label}>
                    {s.label}
                  </option>
                ))}
              </select>
              <select
                required
                value={itemForm.color_family}
                onChange={(e) => setItemForm((p) => ({ ...p, color_family: e.target.value }))}
                className="rounded-lg border px-3 py-2 text-sm bg-white"
              >
                <option value="">Color</option>
                {COLOR_FAMILY_DATA.map((c) => (
                  <option key={c.name} value={c.name}>
                    {c.name}
                  </option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              disabled={savingItem}
              className="w-full rounded-lg bg-stone-900 py-2.5 text-sm font-medium text-white"
            >
              {savingItem ? "Saving…" : "Save piece"}
            </button>
          </form>
        )}

        {/* OUTFITS + TRANSLATOR + MOODBOARD CANVAS */}
        {activeTab === "outfits" && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              {isStylingLook ? (
                <button
                  type="button"
                  onClick={() => {
                    if (canvasItems.length && !window.confirm("Discard this draft?")) return;
                    clearDraft();
                    setIsStylingLook(false);
                  }}
                  className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600"
                >
                  <ArrowLeft className="w-4 h-4" /> Back to outfits
                </button>
              ) : (
                <h2 className="text-lg font-semibold">Outfits</h2>
              )}

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setTranslatorOpen((v) => !v)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-4 py-2 text-xs font-medium text-stone-900 hover:bg-stone-100"
                >
                  <Upload className="w-3.5 h-3.5" /> Translate look
                </button>
                <button
                  type="button"
                  onClick={() => setIsStylingLook(true)}
                  className="inline-flex items-center gap-1.5 rounded-full bg-stone-900 px-4 py-2 text-xs font-medium text-white hover:bg-stone-700"
                >
                  <Sparkles className="w-3.5 h-3.5" /> Style a look
                </button>
              </div>
            </div>

            {translatorOpen && (
              <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-semibold">Translate a reference look</h3>
                  <button type="button" onClick={() => setTranslatorOpen(false)}>
                    <X className="w-4 h-4 text-stone-400" />
                  </button>
                </div>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                  <label className="rounded-xl border border-dashed border-stone-300 bg-stone-50 p-3 flex flex-col items-center justify-center text-xs text-stone-600 cursor-pointer">
                    <Upload className="w-4 h-4 mb-1" />
                    {refPreviewUrl ? "Reference image loaded" : "Upload reference screenshot"}
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleRefFileUpload(e.target.files?.[0])}
                    />
                  </label>
                  <input
                    type="url"
                    placeholder="Or paste backdrop URL"
                    value={refUrl}
                    onChange={(e) => setRefUrl(e.target.value)}
                    className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                  <textarea
                    rows={2}
                    placeholder="Paste piece names (e.g., leopard top, suede bralette, black boots)"
                    value={refPiecesText}
                    onChange={(e) => setRefPiecesText(e.target.value)}
                    className="rounded-xl border border-stone-300 px-3 py-2 text-xs"
                  />
                </div>
                <button
                  type="button"
                  onClick={handleTranslateReferenceLook}
                  className="rounded-full bg-stone-900 px-4 py-2 text-xs font-medium text-white"
                >
                  Match to my closet & open board
                </button>
              </div>
            )}

            {isStylingLook ? (
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                <div className="lg:col-span-2 rounded-2xl border border-stone-200 bg-white p-4 sm:p-5 shadow-sm space-y-3">
                  <div className="flex flex-wrap items-center gap-2">
                    <input
                      type="text"
                      placeholder="Outfit title"
                      value={outfitName}
                      onChange={(e) => setOutfitName(e.target.value)}
                      className="flex-1 min-w-[180px] rounded-lg border border-stone-300 px-3 py-2 text-sm"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setCanvasBgUrl(
                          generateMoodBackdropDataUrl(
                            `${outfitName} ${canvasItems
                              .map((i) => i.aesthetics?.join(" "))
                              .join(" ")}`
                          )
                        )
                      }
                      className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-stone-50 px-3 py-2 text-xs font-medium text-stone-800 hover:bg-stone-100"
                    >
                      <Wand2 className="w-3.5 h-3.5" /> Generate background
                    </button>
                    <button
                      type="button"
                      onClick={autoRearrangeMoodboard}
                      className="rounded-full border border-stone-200 px-3 py-2 text-xs font-medium"
                    >
                      Scatter moodboard
                    </button>
                    <button
                      type="button"
                      onClick={() => setDrawerOpen(true)}
                      className="rounded-full bg-stone-900 px-3.5 py-2 text-xs font-medium text-white"
                    >
                      + Add piece
                    </button>
                  </div>

                  <div className="flex flex-wrap items-center gap-2 text-xs">
                    <input
                      type="url"
                      placeholder="Backdrop URL (optional)"
                      value={canvasBgUrl}
                      onChange={(e) => setCanvasBgUrl(e.target.value)}
                      className="flex-1 rounded-full border border-stone-200 bg-stone-50 px-3.5 py-1.5"
                    />
                    <label className="inline-flex items-center gap-1.5 text-stone-600">
                      <input
                        type="checkbox"
                        checked={stickerOutline}
                        onChange={(e) => setStickerOutline(e.target.checked)}
                      />
                      Sticker edge
                    </label>
                    {selectedCanvasIds.length > 1 && (
                      <span className="rounded-full bg-stone-900 text-white px-2.5 py-0.5 font-medium">
                        {selectedCanvasIds.length} selected
                      </span>
                    )}
                  </div>

                  <div
                    ref={boardRef}
                    onPointerDown={() => setSelectedCanvasIds([])}
                    className={`relative w-full aspect-[4/5] max-h-[640px] rounded-2xl overflow-hidden border border-stone-200 select-none touch-none ${
                      canvasBgTone === "charcoal" ? "bg-stone-800" : "bg-[#f6f1ea]"
                    }`}
                    style={
                      canvasBgUrl
                        ? {
                            backgroundImage: `url(${canvasBgUrl})`,
                            backgroundSize: "cover",
                            backgroundPosition: "center",
                          }
                        : undefined
                    }
                  >
                    {canvasItems.map((item) => {
                      const pos = layouts[item.id] || getMoodboardLayout(item.category, 0);
                      const isSelected = selectedCanvasIds.includes(item.id);
                      const isPrimary = primarySelectedId === item.id;

                      return (
                        <div
                          key={item.id}
                          onPointerDown={(e) => handlePiecePointerDown(e, item.id)}
                          onPointerMove={handlePiecePointerMove}
                          onPointerUp={handlePiecePointerUp}
                          onPointerCancel={handlePiecePointerUp}
                          style={{
                            left: `${pos.x}%`,
                            top: `${pos.y}%`,
                            width: `${pos.width}%`,
                            zIndex: pos.z,
                            transform: `translate(-50%, -50%) rotate(${pos.rotation}deg)`,
                          }}
                          className={`absolute cursor-grab active:cursor-grabbing ${
                            isSelected ? "ring-2 ring-stone-900 rounded-xl" : ""
                          }`}
                        >
                          <button
                            type="button"
                            onPointerDown={(e) => e.stopPropagation()}
                            onClick={(e) => {
                              e.stopPropagation();
                              removeFromCanvas(item.id);
                            }}
                            aria-label={`Remove ${item.name}`}
                            className="absolute -top-2 -right-2 z-20 h-6 w-6 rounded-full bg-stone-900 text-white flex items-center justify-center shadow"
                          >
                            <X className="w-3.5 h-3.5" />
                          </button>

                          <img
                            src={item.image_url}
                            alt={item.name}
                            draggable={false}
                            style={stickerOutline ? { filter: STICKER_FILTER } : undefined}
                            className="w-full h-auto object-contain pointer-events-none"
                          />

                          {isPrimary && (
                            <div
                              onPointerDown={(e) => e.stopPropagation()}
                              className="absolute -bottom-11 left-1/2 -translate-x-1/2 z-30 flex items-center gap-1 rounded-full bg-white/95 backdrop-blur border border-stone-200 px-2 py-1 shadow-lg"
                            >
                              <button
                                type="button"
                                onClick={() =>
                                  updateSelectedLayouts((cur) => ({
                                    ...cur,
                                    width: Math.max(10, cur.width - 5),
                                  }))
                                }
                                className="p-1 hover:bg-stone-100 rounded-full"
                                title="Smaller"
                              >
                                <ZoomOut className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  updateSelectedLayouts((cur) => ({
                                    ...cur,
                                    width: Math.min(78, cur.width + 5),
                                  }))
                                }
                                className="p-1 hover:bg-stone-100 rounded-full"
                                title="Larger"
                              >
                                <ZoomIn className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  updateSelectedLayouts((cur) => ({
                                    ...cur,
                                    rotation: cur.rotation - 7,
                                  }))
                                }
                                className="p-1 hover:bg-stone-100 rounded-full"
                                title="Rotate left"
                              >
                                <RotateCcw className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  updateSelectedLayouts((cur) => ({
                                    ...cur,
                                    rotation: cur.rotation + 7,
                                  }))
                                }
                                className="p-1 hover:bg-stone-100 rounded-full"
                                title="Rotate right"
                              >
                                <RotateCw className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  updateSelectedLayouts((cur) => ({
                                    ...cur,
                                    z: Math.max(1, cur.z - 5),
                                  }))
                                }
                                className="p-1 hover:bg-stone-100 rounded-full"
                                aria-label="Send backward"
                              >
                                <ArrowDown className="w-3.5 h-3.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() =>
                                  updateSelectedLayouts((cur) => ({
                                    ...cur,
                                    z: cur.z + 5,
                                  }))
                                }
                                className="p-1 hover:bg-stone-100 rounded-full"
                                aria-label="Bring forward"
                              >
                                <ArrowUp className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {primaryLayout && <div className="sr-only">{primaryLayout.width}</div>}
                </div>

                {unmatchedRefLabels.length > 0 && (
                  <div className="rounded-xl border border-amber-200 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900">
                    Unmatched from reference: <strong>{unmatchedRefLabels.join(", ")}</strong>
                  </div>
                )}

                <button
                  type="button"
                  disabled={savingOutfit || !outfitName.trim() || canvasItems.length === 0}
                  onClick={handleSaveOutfit}
                  className="w-full rounded-lg bg-emerald-700 py-2.5 text-sm font-medium text-white disabled:bg-stone-300"
                >
                  {savingOutfit ? "Saving…" : "Save outfit"}
                </button>
              </div>

              <aside className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-3">
                <button
                  type="button"
                  disabled={canvasItems.length === 0}
                  onClick={() => setShowSuggestions((v) => !v)}
                  className="w-full rounded-xl bg-stone-900 px-4 py-2.5 text-xs font-medium text-white disabled:opacity-40"
                >
                  {showSuggestions
                    ? "Hide suggestions"
                    : "Suggest pieces to complete this outfit"}
                </button>

                {suggestedMatches.length > 0 && (
                  <div className="grid grid-cols-2 gap-2.5">
                    {suggestedMatches.map((piece) => (
                      <button
                        key={piece.id}
                        type="button"
                        onClick={() => addToCanvas(piece)}
                        className="rounded-xl border border-stone-200 bg-stone-50 p-2 text-left hover:border-stone-900 transition"
                      >
                        <img
                          src={piece.image_url}
                          alt={piece.name}
                          className="h-24 w-full object-contain bg-white rounded-lg p-1"
                        />
                        <p className="text-[11px] font-medium text-stone-900 truncate mt-1.5">
                          {piece.name}
                        </p>
                      </button>
                    ))}
                  </div>
                )}
              </aside>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
              {outfits.map((outfit) => (
                <div
                  key={outfit.id}
                  className="rounded-2xl border border-stone-200 bg-white p-5 space-y-3"
                >
                  <h3 className="text-base font-medium">{outfit.name}</h3>
                  <div className="flex items-center gap-2 overflow-x-auto">
                    {(outfit.outfit_items || []).map((link) => {
                      const p = itemsById[link.item_id];
                      if (!p) return null;
                      return (
                        <img
                          key={p.id}
                          src={p.image_url}
                          alt={p.name}
                          className="h-12 w-12 rounded-lg object-contain bg-stone-50 border"
                        />
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          )}
        )}

        {/* TRIPS */}
        {activeTab === "trips" && (
          <div className="rounded-2xl border border-stone-200 bg-white p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Trips</h2>
              <button
                type="button"
                onClick={() => setIsPlanningTrip((v) => !v)}
                className="rounded-full bg-stone-900 px-4 py-2 text-xs font-medium text-white"
              >
                Plan a trip
              </button>
            </div>
            {isPlanningTrip && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  if (!tripDestinations.length) return;
                  setTrips((p) => [
                    {
                      id: `trip-${Date.now()}`,
                      title: tripTitle || tripDestinations.join(" & "),
                      destinations: tripDestinations,
                      startDate: tripStartDate,
                      endDate: tripEndDate,
                    },
                    ...p,
                  ]);
                  setTripTitle("");
                  setTripDestinations([]);
                  setCityQuery("");
                  setTripStartDate("");
                  setTripEndDate("");
                  setIsPlanningTrip(false);
                }}
                className="grid grid-cols-1 sm:grid-cols-4 gap-2"
              >
                <input
                  placeholder="Title"
                  value={tripTitle}
                  onChange={(e) => setTripTitle(e.target.value)}
                  className="rounded-lg border px-3 py-2 text-xs"
                />
                <input
                  placeholder="City (press Enter)"
                  value={cityQuery}
                  onChange={(e) => setCityQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      if (cityQuery.trim()) {
                        setTripDestinations((d) => [...d, cityQuery.trim()]);
                        setCityQuery("");
                      }
                    }
                  }}
                  className="rounded-lg border px-3 py-2 text-xs"
                />
                <input
                  type="date"
                  value={tripStartDate}
                  onChange={(e) => setTripStartDate(e.target.value)}
                  className="rounded-lg border px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-stone-900 text-white text-xs font-medium"
                >
                  Save
                </button>
              </form>
            )}
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {trips.map((t) => (
                <div key={t.id} className="rounded-xl border p-4 bg-stone-50">
                  <p className="text-sm font-semibold">{t.title}</p>
                  <p className="text-xs text-stone-500">
                    {(t.destinations || []).join(" · ")}
                  </p>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* INSIGHTS (LAST TAB + 10-TREND WEEKLY FEED) */}
        {activeTab === "insights" && (
          <div className="space-y-6">
            <div className="rounded-2xl border border-stone-200 bg-white p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold">Style insights</h2>
                <p className="text-xs text-stone-500">
                  What’s clicking in your wardrobe, what’s missing, and where the vibe is heading.
                </p>
              </div>
              <button
                type="button"
                onClick={handleGenerateInsights}
                className="rounded-full bg-stone-900 px-5 py-2.5 text-sm font-medium text-white"
              >
                Get insights
              </button>
            </div>

            {insightHistory.length === 0 ? (
              <div className="rounded-2xl border border-dashed bg-white p-10 text-center text-sm text-stone-500">
                Generate a snapshot whenever you want a fresh look at your closet.
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {insightHistory.map((snap) => (
                  <div
                    key={snap.id}
                    className="rounded-2xl border border-stone-200 bg-white p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-semibold">
                        {formatInsightTimestamp(snap.createdAt)}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleDeleteInsight(snap.id)}
                        className="text-stone-400 hover:text-rose-600"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <p className="text-xs text-stone-600">
                      {snap.pieceCount} pieces · {snap.outfitCount} outfits
                    </p>
                    <div className="flex flex-wrap gap-1.5">
                      {(snap.topAesthetics || []).map(([tag, n]) => (
                        <button
                          key={tag}
                          type="button"
                          onClick={() => {
                            setSearchQuery(tag);
                            switchTab("closet");
                          }}
                          className="text-[11px] px-2.5 py-0.5 rounded-full bg-stone-100 hover:bg-stone-900 hover:text-white"
                        >
                          {tag} · {n}
                        </button>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}

            <section className="rounded-2xl border border-stone-200 bg-white p-5 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div>
                  <h3 className="text-base font-semibold">Trend bridge</h3>
                  <p className="text-xs text-stone-500">
                    Refreshes weekly from your backend · 5 general + 5 specific trends matched to your closet.
                    {weeklyTrendsUpdatedAt
                      ? ` Updated ${formatInsightTimestamp(weeklyTrendsUpdatedAt)}.`
                      : ""}
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-1.5">
                  {[
                    { id: "all", label: "All (10)" },
                    { id: "general", label: "General (5)" },
                    { id: "specific", label: "Specific (5)" },
                  ].map((f) => (
                    <button
                      key={f.id}
                      type="button"
                      onClick={() => setTrendTierFilter(f.id)}
                      className={`rounded-full px-2.5 py-1 text-[11px] font-medium border ${
                        trendTierFilter === f.id
                          ? "bg-stone-900 text-white border-stone-900"
                          : "bg-stone-50 text-stone-700 border-stone-200"
                      }`}
                    >
                      {f.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    disabled={refreshingTrends}
                    onClick={() => refreshWeeklyTrendsFromBackend(true)}
                    className="inline-flex items-center gap-1 rounded-full border border-stone-300 bg-white px-2.5 py-1 text-[11px] font-medium text-stone-800 hover:bg-stone-100 disabled:opacity-50"
                  >
                    <RefreshCw className={`w-3 h-3 ${refreshingTrends ? "animate-spin" : ""}`} />
                    Sync weekly
                  </button>
                  {TREND_SOURCES.map((s) => (
                    <a
                      key={s.label}
                      href={s.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border px-2.5 py-1 text-[11px] font-medium text-stone-700 hover:bg-stone-900 hover:text-white"
                    >
                      {s.label} <ExternalLink className="w-3 h-3" />
                    </a>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {trendMatches.map((trend) => (
                  <div
                    key={trend.id}
                    className="rounded-2xl border border-stone-200 bg-stone-50 p-4 flex flex-col gap-3"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <div>
                        <div className="flex items-center gap-2">
                          <a
                            href={trend.sourceUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="text-sm font-semibold text-stone-900 underline-offset-4 hover:underline inline-flex items-center gap-1"
                          >
                            {trend.name} <ExternalLink className="w-3.5 h-3.5" />
                          </a>
                          <span className="text-[10px] uppercase tracking-wider rounded-full bg-white border px-2 py-0.5 text-stone-500">
                            {trend.tier === "specific" ? "Specific" : "General"}
                          </span>
                        </div>
                        <p className="text-xs text-stone-500 mt-0.5">{trend.summary}</p>
                      </div>
                      <span className="text-[10px] text-stone-400 shrink-0">
                        {trend.sourceLabel}
                      </span>
                    </div>

                    {trend.matchedItems.length > 0 ? (
                      <>
                        <div className="grid grid-cols-4 gap-1.5">
                          {trend.matchedItems.map((piece) => (
                            <img
                              key={piece.id}
                              src={piece.image_url}
                              alt={piece.name}
                              title={piece.name}
                              className="h-14 w-full rounded-lg bg-white border object-contain p-1"
                            />
                          ))}
                        </div>
                        <button
                          type="button"
                          onClick={() => loadItemsIntoMoodboard(trend.matchedItems, trend.name)}
                          className="mt-auto rounded-lg bg-stone-900 py-1.5 text-xs font-medium text-white hover:bg-stone-700"
                        >
                          Recreate with {trend.matchedItems.length} pieces
                        </button>
                      </>
                    ) : (
                      <p className="mt-auto text-xs text-stone-400">
                        No direct closet matches yet.
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </main>

      {detailItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setDetailItem(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md rounded-2xl bg-white p-5 space-y-3"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-semibold">{detailItem.name}</h3>
              <button type="button" onClick={() => setDetailItem(null)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <img
              src={detailItem.image_url}
              alt={detailItem.name}
              className="max-h-64 mx-auto object-contain"
            />
          </div>
        </div>
      )}

      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/30">
          <div className="w-full max-w-md bg-white h-full p-5 flex flex-col gap-3">
            <div className="flex items-center justify-between border-b pb-3">
              <h3 className="text-base font-medium">Add pieces from closet</h3>
              <button type="button" onClick={() => setDrawerOpen(false)}>
                <X className="w-5 h-5" />
              </button>
            </div>
            <input
              type="text"
              placeholder="Search pieces"
              value={drawerSearch}
              onChange={(e) => setDrawerSearch(e.target.value)}
              className="rounded-full border px-3.5 py-1.5 text-xs"
            />
            <div className="space-y-2 overflow-y-auto flex-1">
              {items
                .filter(
                  (i) =>
                    !archivedSet.has(i.id) &&
                    !isItemDeleted(i) &&
                    (!drawerSearch.trim() ||
                      (i.name || "").toLowerCase().includes(drawerSearch.toLowerCase()))
                )
                .map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center justify-between gap-2 rounded-xl border p-2.5"
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <img
                        src={item.image_url}
                        alt={item.name}
                        className="h-10 w-10 object-contain bg-stone-50 rounded"
                      />
                      <span className="text-xs font-medium truncate">{item.name}</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => addToCanvas(item)}
                      className="rounded-lg bg-stone-900 text-white text-xs px-3 py-1"
                    >
                      + Add
                    </button>
                  </div>
                ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
