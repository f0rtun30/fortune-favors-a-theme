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
  Undo2,
  Redo2,
  ArrowUp,
  ArrowDown,
  ArrowLeft,
  ArrowRight,
  ArrowLeftRight,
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

function scoreItemForTrend(item, trend) {
  const hay = [
    item.name,
    item.category,
    item.color_name,
    item.color_family,
    item.source,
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

function normalizeNameForMatch(raw) {
  return (raw || "")
    .toLowerCase()
    .replace(/\(copy\)/gi, " ")
    .replace(/\b(the|a|an)\b/g, " ")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

const DIY_FRIENDLY_TERMS = [
  { terms: ["cropped", "crop"], note: "Could thrift a similar longer piece and crop/hem it." },
  { terms: ["chain", "strap", "hardware", "buckle", "charm"], note: "Easy DIY: swap the strap or add vintage hardware/charms." },
  { terms: ["fringe", "tassel", "trim"], note: "Good DIY candidate: add suede/ribbon fringe trim along the seam." },
  { terms: ["distressed", "ripped", "raw hem"], note: "Could DIY with light distressing or a raw hem cut." },
  { terms: ["lace", "mesh", "ribbon"], note: "Fun DIY: layer lace or ribbon trim onto a basic silhouette." },
];

function buildBuyDiyCue(label, targetAesthetic = "") {
  const clean = (label || "").trim();
  const lower = clean.toLowerCase();
  const matchedColors = COLOR_FAMILY_DATA.map((c) => c.name).filter((name) =>
    lower.includes(name.toLowerCase())
  );
  const matchedCat = CATEGORIES.find((c) =>
    lower.includes(c.name.toLowerCase().replace(/s$/, ""))
  )?.name;

  const colorText = matchedColors.length ? `${matchedColors.join("/").toLowerCase()} ` : "";
  const catText = matchedCat ? matchedCat.toLowerCase() : "piece";
  const vibeText = targetAesthetic ? ` in a ${targetAesthetic} style` : "";

  const buyCue = `Look for a ${colorText}${catText} similar to "${clean}"${vibeText} to match the vibe of this outfit.`;
  const diyMatch = DIY_FRIENDLY_TERMS.find((entry) =>
    entry.terms.some((t) => lower.includes(t))
  );

  return {
    label: clean,
    buyCue,
    diyNote: diyMatch ? diyMatch.note : null,
  };
}

function translateReferenceTextToCloset(refText, closetItems, targetAesthetic = "") {
  const cleaned = normalizeNameForMatch(refText);
  if (!cleaned || !closetItems.length) {
    return { matched: [], closestMatches: [], unmatchedCues: [] };
  }

  const chunks = refText
    .split(/[,;\n•|]+/)
    .map((s) => s.trim())
    .filter(Boolean);

  const matchedIds = new Set();
  const matched = [];
  const closestMatches = [];
  const unmatchedCues = [];

  chunks.forEach((chunk) => {
    const tokens = normalizeNameForMatch(chunk)
      .split(" ")
      .filter((t) => t.length > 1);
    if (!tokens.length) return;

    const scored = closetItems
      .map((item) => {
        const normItem = normalizeNameForMatch(
          `${item.name || ""} ${item.color_name || ""} ${item.category || ""}`
        );
        let score = 0;
        tokens.forEach((tok) => {
          if (normItem.includes(tok)) score += 2;
          if (item.category && tok === item.category.toLowerCase()) score += 2;
          if (item.color_family && tok === item.color_family.toLowerCase()) score += 2;
        });
        return { item, score };
      })
      .filter((entry) => entry.score > 0)
      .sort((a, b) => b.score - a.score);

    const best = scored[0];
    if (best && best.score >= 3 && !matchedIds.has(best.item.id)) {
      matchedIds.add(best.item.id);
      matched.push(best.item);
    } else if (best && best.score >= 1 && !matchedIds.has(best.item.id)) {
      closestMatches.push({ label: chunk, item: best.item, score: best.score });
      unmatchedCues.push(buildBuyDiyCue(chunk, targetAesthetic));
    } else {
      unmatchedCues.push(buildBuyDiyCue(chunk, targetAesthetic));
    }
  });

  return { matched, closestMatches, unmatchedCues };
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

function inferSeasons(canvasItems) {
  if (!canvasItems.length) return [];
  const text = canvasItems
    .flatMap((i) => [
      i.name,
      i.category,
      i.color_family,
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
  if (/(black|charcoal|silver|metallic|obsidian|velvet)/.test(text)) {
    scores.Winter += 1;
  }
  if (/(tank|mini|shorts|sandal|linen|silk|satin|vacation|halter|strapless|sheer)/.test(text)) {
    scores.Summer += 2;
    scores.Spring += 1;
  }
  if (/(pastel|floral|blush|pink|lavender|mint|butter|white|sage)/.test(text)) {
    scores.Spring += 2;
  }
  if (/(cobalt|sky|yellow|orange|coral|beach|resort)/.test(text)) {
    scores.Summer += 1;
  }

  const maxScore = Math.max(...Object.values(scores));
  if (maxScore === 0) return ["Spring", "Summer", "Fall"];
  return Object.entries(scores)
    .filter(([, s]) => s >= Math.max(1, maxScore - 1))
    .map(([season]) => season);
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

  const apparelPieces = linkedPieces.filter((p) =>
    MAIN_APPAREL_CATEGORIES.has(p.category)
  );
  const pool = apparelPieces.length > 0 ? apparelPieces : linkedPieces;

  const bucketCounts = new Map();
  pool.forEach((piece) => {
    const metric = getItemColorScore(piece);
    const bucketKey = `${Math.round(metric.score / 12)}:${metric.label}`;
    const existing = bucketCounts.get(bucketKey);
    if (existing) {
      existing.count += 1;
    } else {
      bucketCounts.set(bucketKey, { count: 1, ...metric });
    }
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

// Intentional alternating tilts hashed by item id + offset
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

function ActionIcon({ label, onClick, disabled = false, className = "", children }) {
  return (
    <div className="relative group/tip flex items-center justify-center">
      <button
        type="button"
        disabled={disabled}
        onClick={onClick}
        title={label}
        aria-label={label}
        className={`p-1.5 rounded-full transition disabled:opacity-40 ${className}`}
      >
        {children}
      </button>
      <span className="pointer-events-none opacity-0 group-hover/tip:opacity-100 transition-opacity absolute bottom-full mb-1.5 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-md bg-stone-900 px-2 py-0.5 text-[10px] font-medium text-white shadow-sm z-50">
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

const OCCASION_OPTIONS = [
  "Casual",
  "Day-to-night",
  "Dressy",
  "Date night",
  "Office",
  "Night out",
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
const ALL_OCCASION_AND_PRACTICALITY_TAGS = [
  ...OCCASION_OPTIONS,
  ...PRACTICALITY_OPTIONS,
];

const EXTRA_SUGGESTION_CATEGORIES = ["Earrings", "Jewelry", "Miscellaneous", "Outerwear"];

const AESTHETIC_TITLE_POOLS = {
  Y2K: ["Chrome Dreams", "Silver Rush", "After Dark"],
  Cybergrime: ["Neon Static", "Street Wire", "Night Circuit"],
  Western: ["Desert Rodeo", "Dust and Silver", "Midnight Ranch"],
  Preppy: ["Campus Club", "Crisp Classic", "Weekend Edit"],
  Mod: ["60s Sharp", "Clean Cut", "Studio Shift"],
  Whimsigoth: ["Velvet Moon", "Midnight Garden", "Dark Romance"],
  Moto: ["Leather Run", "Midnight Ride", "Fast Lane"],
};

const EMPTY_PIECE = {
  name: "",
  category: "",
  status: "",
  color_family: "",
  color_name: "",
  undertone: "",
  source: "",
  is_thrifted: false,
  aesthetics: [],
  occasions: [],
  image_url: "",
};

const STICKER_FILTER =
  "drop-shadow(1.5px 0 0 #fff) drop-shadow(-1.5px 0 0 #fff) drop-shadow(0 1.5px 0 #fff) drop-shadow(0 -1.5px 0 #fff) drop-shadow(0 6px 14px rgba(24,24,27,0.18))";

function buildInsightSnapshot(activeItems, allOutfits) {
  const categoryCounts = {};
  const statusCounts = {};
  const colorCounts = {};
  const undertoneCounts = {};
  const occasionCounts = {};
  const aestheticCounts = {};

  activeItems.forEach((item) => {
    if (item.category) categoryCounts[item.category] = (categoryCounts[item.category] || 0) + 1;
    if (item.status) statusCounts[item.status] = (statusCounts[item.status] || 0) + 1;
    if (item.color_family)
      colorCounts[item.color_family] = (colorCounts[item.color_family] || 0) + 1;
    if (item.undertone) undertoneCounts[item.undertone] = (undertoneCounts[item.undertone] || 0) + 1;
    (Array.isArray(item.occasions) ? item.occasions : []).forEach((rawTag) => {
      const t = normalizePracticalityTag(rawTag);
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
  if ((occasionCounts["Travel-friendly"] || 0) < 2) {
    gaps.push({
      label: "Travel-friendly rotation",
      detail: `${occasionCounts["Travel-friendly"] || 0} pieces marked travel-friendly.`,
      filterOccasion: "Travel-friendly",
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
    statusCounts,
    undertoneCounts,
    occasionCounts,
    gaps,
  };
}

export default function App() {
  const [activeTab, setActiveTab] = useState("closet");
  const [isAddingPiece, setIsAddingPiece] = useState(false);
  const [outfitView, setOutfitView] = useState("list"); // "list" | "style" | "translate"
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

  const [insightHistory, setInsightHistory] = useState(() => {
    try {
      const saved = localStorage.getItem("ffat_insights_history");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [expandedInsightId, setExpandedInsightId] = useState(null);
  const [customTrendCards, setCustomTrendCards] = useState(() => {
    try {
      const saved = localStorage.getItem("ffat_trend_cards");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [trendKeywordDraft, setTrendKeywordDraft] = useState("");
  const [trendImageDraft, setTrendImageDraft] = useState("");
  const [trendSourceUrlDraft, setTrendSourceUrlDraft] = useState("");
  const [trendSourceLabelDraft, setTrendSourceLabelDraft] = useState("");

  const [weeklyTrends, setWeeklyTrends] = useState(DEFAULT_WEEKLY_TRENDS);
  const [weeklyTrendsUpdatedAt, setWeeklyTrendsUpdatedAt] = useState("");
  const [trendTierFilter, setTrendTierFilter] = useState("all");
  const [refreshingTrends, setRefreshingTrends] = useState(false);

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
      localStorage.setItem("ffat_trend_cards", JSON.stringify(customTrendCards));
    } catch {}
  }, [customTrendCards]);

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
      if (item.source && String(item.source).trim()) {
        set.add(String(item.source).trim());
      }
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b));
  }, [items]);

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

  const handleSortSelect = (key, currentBy, currentDir, setBy, setDir) => {
    if (key === currentBy) {
      setDir(currentDir === "asc" ? "desc" : "asc");
    } else {
      const opt = SORT_OPTIONS.find((o) => o.key === key);
      setBy(key);
      setDir(opt?.defaultDir || "asc");
    }
  };

  const [editingOutfit, setEditingOutfit] = useState(null);
  const [editOutfitForm, setEditOutfitForm] = useState({
    name: "",
    status: "Completed",
    aesthetics: [],
  });
  const [editOutfitAestheticDraft, setEditOutfitAestheticDraft] = useState("");
  const [savingEditedOutfit, setSavingEditedOutfit] = useState(false);

  const [trips, setTrips] = useState(() => {
    try {
      const saved = localStorage.getItem("ffat_trips");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [tripSearch, setTripSearch] = useState("");
  const [tripsUsingLocal, setTripsUsingLocal] = useState(false);
  const [tripTitle, setTripTitle] = useState("");
  const [tripDestinations, setTripDestinations] = useState([]);
  const [cityQuery, setCityQuery] = useState("");
  const [cityDropdownOpen, setCityDropdownOpen] = useState(false);
  const [tripStartDate, setTripStartDate] = useState("");
  const [tripEndDate, setTripEndDate] = useState("");
  const [savingTrip, setSavingTrip] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem("ffat_trips", JSON.stringify(trips));
    } catch {}
  }, [trips]);

  const [editingItemId, setEditingItemId] = useState(null);
  const [itemForm, setItemForm] = useState(EMPTY_PIECE);
  const [aestheticDraft, setAestheticDraft] = useState("");
  const [savingItem, setSavingItem] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [autofillError, setAutofillError] = useState("");
  const [isDraggingFiles, setIsDraggingFiles] = useState(false);
  const [duplicateWarningDismissed, setDuplicateWarningDismissed] = useState(false);

  const [uploadQueue, setUploadQueue] = useState([]);
  const [queueIndex, setQueueIndex] = useState(0);
  const [showReviewSkippedPrompt, setShowReviewSkippedPrompt] = useState(false);

  const activeAnalysisIdsRef = useRef(new Set());
  const queueRef = useRef([]);
  queueRef.current = uploadQueue;
  const queueIndexRef = useRef(0);
  queueIndexRef.current = queueIndex;
  const editingItemIdRef = useRef(null);
  editingItemIdRef.current = editingItemId;

  // Outfit Translator staging + inline title state
  const [editingOutfitTitle, setEditingOutfitTitle] = useState(false);
  const [refQueue, setRefQueue] = useState([]);
  const [refQueueIndex, setRefQueueIndex] = useState(0);
  const [refUrl, setRefUrl] = useState("");
  const [refPreviewUrl, setRefPreviewUrl] = useState("");
  const [isDraggingRefFiles, setIsDraggingRefFiles] = useState(false);
  const [translatingRef, setTranslatingRef] = useState(false);
  const [translateError, setTranslateError] = useState("");
  const [refAnalysisResult, setRefAnalysisResult] = useState(null);
  const [selectedRefMatchIds, setSelectedRefMatchIds] = useState([]);
  const [compareInspoOpen, setCompareInspoOpen] = useState(false);
  const [closestRefMatches, setClosestRefMatches] = useState([]);
  const [unmatchedRefCues, setUnmatchedRefCues] = useState([]);
  const [draftConflict, setDraftConflict] = useState(null);

  // Moodboard canvas state + undo/redo history + backdrop generator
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
  const [targetAesthetic, setTargetAesthetic] = useState("Y2K");
  const [arrangeTiltOffset, setArrangeTiltOffset] = useState(0);

  const [canvasHistory, setCanvasHistory] = useState([]);
  const [historyIndex, setHistoryIndex] = useState(-1);

  // Shared Add / Swap drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [drawerMode, setDrawerMode] = useState("add"); // "add" | "swap"
  const [swapTargetId, setSwapTargetId] = useState(null);
  const [previewSwapItemId, setPreviewSwapItemId] = useState(null);
  const [drawerSearch, setDrawerSearch] = useState("");
  const [drawerCategory, setDrawerCategory] = useState("All");
  const [drawerColorFilter, setDrawerColorFilter] = useState("All");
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

        const loadedItems = (itemsData || []).map((it) => ({
          ...it,
          occasions: Array.isArray(it.occasions)
            ? it.occasions.map(normalizePracticalityTag)
            : [],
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
            .in("key", ["item_sets", "style_insights_history", "trend_cards", "weekly_trend_feed"]);

          (stateRows || []).forEach((row) => {
            if (row.key === "item_sets" && row.value && typeof row.value === "object") {
              setItemSets(row.value);
            }
            if (row.key === "style_insights_history" && Array.isArray(row.value)) {
              setInsightHistory(row.value);
            }
            if (row.key === "trend_cards" && Array.isArray(row.value)) {
              setCustomTrendCards(row.value);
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
    const handleBackgroundSync = () => {
      if (document.visibilityState === "visible") fetchCloset(false);
    };
    window.addEventListener("focus", handleBackgroundSync);
    document.addEventListener("visibilitychange", handleBackgroundSync);
    return () => {
      window.removeEventListener("focus", handleBackgroundSync);
      document.removeEventListener("visibilitychange", handleBackgroundSync);
    };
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

  const handleAddTrendCard = (e) => {
    e.preventDefault();
    const keyword = trendKeywordDraft.trim();
    const imageUrl = normalizeExternalUrl(trendImageDraft);
    if (!keyword || !imageUrl) return;

    const fallbackSource =
      STARTER_TREND_SOURCES[0]?.url || "https://trends.google.com/home?hl=en-US";
    const sourceUrl = normalizeExternalUrl(trendSourceUrlDraft) || fallbackSource;
    const sourceLabel = trendSourceLabelDraft.trim() || getHostnameLabel(sourceUrl);

    const nextCards = [
      {
        id: `trend-${Date.now()}`,
        keyword,
        imageUrl,
        sourceLabel,
        sourceUrl,
      },
      ...customTrendCards,
    ];
    setCustomTrendCards(nextCards);
    setTrendKeywordDraft("");
    setTrendImageDraft("");
    setTrendSourceUrlDraft("");
    setTrendSourceLabelDraft("");
    syncAppState("trend_cards", nextCards);
  };

  const toggleFavorite = async (itemId) => {
    const nextVal = !favoriteSet.has(itemId);
    setFavoriteIds((prev) =>
      nextVal ? [...prev, itemId] : prev.filter((id) => id !== itemId)
    );
    setItems((prev) =>
      prev.map((i) => (i.id === itemId ? { ...i, is_favorite: nextVal } : i))
    );

    const { error } = await supabase
      .from("items")
      .update({ is_favorite: nextVal })
      .eq("id", itemId);

    if (error) {
      setDbError(error.message || "Could not update favorite");
      fetchCloset(false);
    }
  };

  const toggleArchive = async (item) => {
    const isCurrentlyArchived = archivedSet.has(item.id);
    const promptMsg = isCurrentlyArchived
      ? `Unarchive "${item.name}" and bring it back into your active closet?`
      : `Archive "${item.name}"? It will be moved out of your active closet.`;
    if (!window.confirm(promptMsg)) return;

    const nextVal = !isCurrentlyArchived;
    setArchivedIds((prev) =>
      nextVal ? [...prev, item.id] : prev.filter((id) => id !== item.id)
    );
    setItems((prev) =>
      prev.map((i) => (i.id === item.id ? { ...i, is_archived: nextVal } : i))
    );

    const { error } = await supabase
      .from("items")
      .update({ is_archived: nextVal })
      .eq("id", item.id);

    if (error) {
      setDbError(error.message || "Could not update archive status");
      fetchCloset(false);
    }
  };

  const softDeleteItems = async (targetItems) => {
    if (!targetItems.length) return;
    const nowIso = new Date().toISOString();
    const ids = targetItems.map((i) => i.id);

    setDeletedItemMeta((prev) => {
      const next = { ...prev };
      ids.forEach((id) => {
        next[id] = nowIso;
      });
      return next;
    });
    setItems((prev) =>
      prev.map((i) => (ids.includes(i.id) ? { ...i, deleted_at: nowIso } : i))
    );
    setSelectedItemIds((prev) => prev.filter((id) => !ids.includes(id)));
    if (detailItem && ids.includes(detailItem.id)) setDetailItem(null);

    try {
      await supabase.from("items").update({ deleted_at: nowIso }).in("id", ids);
    } catch {}
  };

  const restoreItems = async (targetItems) => {
    if (!targetItems.length) return;
    const ids = targetItems.map((i) => i.id);

    setDeletedItemMeta((prev) => {
      const next = { ...prev };
      ids.forEach((id) => delete next[id]);
      return next;
    });
    setItems((prev) =>
      prev.map((i) => (ids.includes(i.id) ? { ...i, deleted_at: null } : i))
    );
    setSelectedItemIds((prev) => prev.filter((id) => !ids.includes(id)));

    try {
      await supabase.from("items").update({ deleted_at: null }).in("id", ids);
    } catch {}
  };

  const softDeleteOutfits = async (targetOutfits) => {
    if (!targetOutfits.length) return;
    const nowIso = new Date().toISOString();
    const ids = targetOutfits.map((o) => o.id);

    setDeletedOutfitMeta((prev) => {
      const next = { ...prev };
      ids.forEach((id) => {
        next[id] = nowIso;
      });
      return next;
    });
    setOutfits((prev) =>
      prev.map((o) => (ids.includes(o.id) ? { ...o, deleted_at: nowIso } : o))
    );
    setSelectedOutfitIds((prev) => prev.filter((id) => !ids.includes(id)));

    try {
      await supabase.from("outfits").update({ deleted_at: nowIso }).in("id", ids);
    } catch {}
  };

  const restoreOutfits = async (targetOutfits) => {
    if (!targetOutfits.length) return;
    const ids = targetOutfits.map((o) => o.id);

    setDeletedOutfitMeta((prev) => {
      const next = { ...prev };
      ids.forEach((id) => delete next[id]);
      return next;
    });
    setOutfits((prev) =>
      prev.map((o) => (ids.includes(o.id) ? { ...o, deleted_at: null } : o))
    );
    setSelectedOutfitIds((prev) => prev.filter((id) => !ids.includes(id)));

    try {
      await supabase.from("outfits").update({ deleted_at: null }).in("id", ids);
    } catch {}
  };

  const handleBulkGroupSet = async () => {
    if (selectedItemIds.length < 2) return;
    const selectedObjects = items.filter((i) => selectedItemSet.has(i.id));
    const defaultName = suggestSetName(selectedObjects);
    const name = window.prompt("Name this set", defaultName)?.trim();
    if (!name) return;

    const setId = `set-${Date.now()}`;
    const ids = [...selectedItemIds];
    const nextSets = {
      ...itemSets,
      [setId]: { id: setId, name, itemIds: ids },
    };
    setItemSets(nextSets);
    setSelectedItemIds([]);
    syncAppState("item_sets", nextSets);

    try {
      await supabase.from("items").update({ set_id: setId }).in("id", ids);
    } catch {}
  };

  const handleBulkFavoriteItems = async () => {
    const targets = items.filter((i) => selectedItemSet.has(i.id));
    if (!targets.length) return;
    const allFav = targets.every((i) => favoriteSet.has(i.id));
    const nextVal = !allFav;
    const ids = targets.map((i) => i.id);

    setFavoriteIds((prev) => {
      const set = new Set(prev);
      ids.forEach((id) => (nextVal ? set.add(id) : set.delete(id)));
      return Array.from(set);
    });
    setItems((prev) =>
      prev.map((i) => (ids.includes(i.id) ? { ...i, is_favorite: nextVal } : i))
    );
    await supabase.from("items").update({ is_favorite: nextVal }).in("id", ids);
  };

  const handleBulkArchiveItems = async () => {
    const targets = items.filter((i) => selectedItemSet.has(i.id));
    if (!targets.length) return;
    const allArchived = targets.every((i) => archivedSet.has(i.id));
    const nextVal = !allArchived;
    const ids = targets.map((i) => i.id);

    setArchivedIds((prev) => {
      const set = new Set(prev);
      ids.forEach((id) => (nextVal ? set.add(id) : set.delete(id)));
      return Array.from(set);
    });
    setItems((prev) =>
      prev.map((i) => (ids.includes(i.id) ? { ...i, is_archived: nextVal } : i))
    );
    setSelectedItemIds([]);
    await supabase.from("items").update({ is_archived: nextVal }).in("id", ids);
  };

  const handleBulkDeleteItems = async () => {
    const targets = items.filter((i) => selectedItemSet.has(i.id));
    if (!targets.length) return;
    if (
      !window.confirm(
        `Move ${targets.length} piece${targets.length === 1 ? "" : "s"} to Recently deleted?`
      )
    ) {
      return;
    }
    await softDeleteItems(targets);
  };

  const handleBulkRestoreItems = async () => {
    const targets = items.filter((i) => selectedItemSet.has(i.id) && isItemDeleted(i));
    if (!targets.length) return;
    await restoreItems(targets);
  };

  const handleBulkDeleteOutfits = async () => {
    const targets = outfits.filter((o) => selectedOutfitSet.has(o.id));
    if (!targets.length) return;
    if (
      !window.confirm(
        `Move ${targets.length} outfit${targets.length === 1 ? "" : "s"} to Recently deleted?`
      )
    ) {
      return;
    }
    await softDeleteOutfits(targets);
  };

  const handleBulkRestoreOutfits = async () => {
    const targets = outfits.filter(
      (o) => selectedOutfitSet.has(o.id) && isOutfitDeleted(o)
    );
    if (!targets.length) return;
    await restoreOutfits(targets);
  };

  const clearReferenceImage = useCallback(() => {
    if (refPreviewUrl?.startsWith("blob:")) {
      URL.revokeObjectURL(refPreviewUrl);
    }
    setRefPreviewUrl("");
    setRefUrl("");
    setCanvasBgUrl("");
    setRefQueue([]);
    setRefQueueIndex(0);
    setTranslateError("");
    setRefAnalysisResult(null);
    setSelectedRefMatchIds([]);
    setCompareInspoOpen(false);
  }, [refPreviewUrl]);

  const clearDraft = () => {
    setCanvasItems([]);
    setLayouts({});
    setSelectedId(null);
    setSelectedCanvasIds([]);
    setOutfitName("");
    setEditingOutfitTitle(false);
    setClosestRefMatches([]);
    setUnmatchedRefCues([]);
    setPreviewSwapItemId(null);
    setSwapTargetId(null);
    setCanvasHistory([]);
    setHistoryIndex(-1);
    setBackdropGenNotice("");
    setCompareInspoOpen(false);
  };

  const handleBackFromStyling = () => {
    if (canvasItems.length > 0) {
      if (!window.confirm("Discard this unsaved look?")) return;
      clearDraft();
    }
    setOutfitView("list");
  };

  const switchTab = (tabId) => {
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
    setUploadQueue([]);
    setQueueIndex(0);
    setShowReviewSkippedPrompt(false);
    setDuplicateWarningDismissed(false);
    activeAnalysisIdsRef.current.clear();
    setAestheticDraft("");
    setAutofillError("");
    setFormError("");
    setActiveTab("closet");
    setIsAddingPiece(true);
  };

  const openEditPieceView = (item) => {
    if (activeTab === "closet" && !isAddingPiece) {
      closetScrollRef.current = window.scrollY;
    }
    shouldRestoreScrollRef.current = false;
    setDetailItem(null);
    setUploadQueue([]);
    setQueueIndex(0);
    setShowReviewSkippedPrompt(false);
    setDuplicateWarningDismissed(false);
    activeAnalysisIdsRef.current.clear();
    setEditingItemId(item.id);
    setItemForm({
      name: item.name || "",
      category: item.category || "",
      status: item.status || "",
      color_family: item.color_family || "",
      color_name: item.color_name || "",
      undertone: item.undertone || "",
      source: item.source || "",
      is_thrifted: Boolean(item.is_thrifted),
      aesthetics: Array.isArray(item.aesthetics) ? item.aesthetics : [],
      occasions: Array.isArray(item.occasions)
        ? item.occasions.map(normalizePracticalityTag)
        : [],
      image_url: item.image_url || "",
    });
    setAestheticDraft("");
    setAutofillError("");
    setFormError("");
    setActiveTab("closet");
    setIsAddingPiece(true);
  };

  const duplicatePieceIntoForm = (item) => {
    closetScrollRef.current = null;
    shouldRestoreScrollRef.current = false;
    setDetailItem(null);
    setUploadQueue([]);
    setQueueIndex(0);
    setShowReviewSkippedPrompt(false);
    setDuplicateWarningDismissed(false);
    activeAnalysisIdsRef.current.clear();
    setEditingItemId(null);
    setItemForm({
      name: item.name ? `${item.name} (copy)` : "",
      category: item.category || "",
      status: item.status || "",
      color_family: item.color_family || "",
      color_name: item.color_name || "",
      undertone: item.undertone || "",
      source: item.source || "",
      is_thrifted: Boolean(item.is_thrifted),
      aesthetics: Array.isArray(item.aesthetics) ? item.aesthetics : [],
      occasions: Array.isArray(item.occasions)
        ? item.occasions.map(normalizePracticalityTag)
        : [],
      image_url: "",
    });
    setAestheticDraft("");
    setAutofillError("");
    setFormError("");
    setActiveTab("closet");
    setIsAddingPiece(true);
  };

  const runAutoFill = async (imageUrl, queueEntryId = null) => {
    if (!imageUrl || editingItemIdRef.current) return;
    setAutofillError("");
    try {
      setAnalyzing(true);
      const data = await analyzeItemPhoto(imageUrl, closetTasteProfile);
      if (editingItemIdRef.current) return;
      const validOccasions = Array.isArray(data.occasions)
        ? data.occasions
            .map(normalizePracticalityTag)
            .filter((tag) => ALL_OCCASION_AND_PRACTICALITY_TAGS.includes(tag))
        : [];

      const applyPatch = (prev) => ({
        ...prev,
        name: data.name || prev.name,
        category: data.category || prev.category,
        color_family: data.color_family || prev.color_family,
        color_name: data.color_name || prev.color_name,
        undertone: data.undertone || prev.undertone,
        aesthetics:
          Array.isArray(data.aesthetics) && data.aesthetics.length
            ? data.aesthetics
            : prev.aesthetics,
        occasions: validOccasions.length ? validOccasions : prev.occasions,
      });

      if (queueEntryId) {
        setUploadQueue((prev) =>
          prev.map((q) =>
            q.id === queueEntryId
              ? { ...q, analysisState: "done", error: "", form: applyPatch(q.form) }
              : q
          )
        );
        const currentIdx = queueIndexRef.current;
        const currentEntry = queueRef.current[currentIdx];
        if (currentEntry?.id === queueEntryId) {
          setItemForm((prev) => applyPatch(prev));
        }
      } else {
        setItemForm(applyPatch);
      }
    } catch (err) {
      const msg = err.message || "Autofill failed";
      setAutofillError(msg);
      if (queueEntryId) {
        setUploadQueue((prev) =>
          prev.map((q) =>
            q.id === queueEntryId ? { ...q, analysisState: "error", error: msg } : q
          )
        );
      }
    } finally {
      if (queueEntryId) activeAnalysisIdsRef.current.delete(queueEntryId);
      setAnalyzing(false);
    }
  };

  const handleRemoveBackgroundNow = () => {
    if (!itemForm.image_url || hasBgRemoved(itemForm.image_url)) return;
    const cutoutUrl = withTransparentBg(itemForm.image_url);
    setItemForm((prev) => ({ ...prev, image_url: cutoutUrl }));
    if (uploadQueue.length > 0) {
      const updated = uploadQueue.map((q, idx) =>
        idx === queueIndex ? { ...q, form: { ...q.form, image_url: cutoutUrl } } : q
      );
      queueRef.current = updated;
      setUploadQueue(updated);
    }
  };

  const handleSingleFileReplace = async (file) => {
    try {
      setUploading(true);
      const rawUrl = await uploadToImageKit(file);
      setItemForm((prev) => ({ ...prev, image_url: rawUrl }));
      setUploading(false);

      if (!editingItemIdRef.current) {
        await runAutoFill(rawUrl);
      }
    } catch (err) {
      setUploading(false);
      setAutofillError("Upload failed: " + err.message);
    }
  };

  const refillAnalysisWindow = useCallback(async (anchorIndex = queueIndexRef.current) => {
    const snapshot = queueRef.current;
    if (!snapshot.length) return;

    const activeCount = activeAnalysisIdsRef.current.size;
    const doneOrActiveCount = snapshot.filter(
      (q) =>
        q.status === "saved" ||
        q.analysisState === "done" ||
        q.analysisState === "running" ||
        activeAnalysisIdsRef.current.has(q.id)
    ).length;

    const targetAnalyzedPool = Math.min(
      snapshot.length,
      anchorIndex + ROLLING_ANALYSIS_WINDOW
    );
    const needed = Math.max(0, targetAnalyzedPool - doneOrActiveCount);
    if (needed === 0 && activeCount > 0) return;

    const candidates = [];
    for (let offset = 0; offset < snapshot.length; offset++) {
      const idx = (anchorIndex + offset) % snapshot.length;
      const entry = snapshot[idx];
      if (
        entry.status !== "saved" &&
        entry.analysisState === "idle" &&
        !activeAnalysisIdsRef.current.has(entry.id)
      ) {
        candidates.push(entry);
        if (candidates.length >= Math.max(1, needed)) break;
      }
    }

    for (const entry of candidates) {
      activeAnalysisIdsRef.current.add(entry.id);
      setUploadQueue((prev) =>
        prev.map((q) => (q.id === entry.id ? { ...q, analysisState: "running" } : q))
      );
      try {
        const rawUrl = await uploadToImageKit(entry.file);
        setUploadQueue((prev) =>
          prev.map((q) =>
            q.id === entry.id ? { ...q, form: { ...q.form, image_url: rawUrl } } : q
          )
        );
        if (queueRef.current[queueIndexRef.current]?.id === entry.id) {
          setItemForm((prev) => ({ ...prev, image_url: rawUrl }));
        }
        await runAutoFill(rawUrl, entry.id);
      } catch (err) {
        activeAnalysisIdsRef.current.delete(entry.id);
        setUploadQueue((prev) =>
          prev.map((q) =>
            q.id === entry.id
              ? { ...q, analysisState: "error", error: "Upload failed: " + err.message }
              : q
          )
        );
      }
    }
  }, []);

  const processFilesIntoQueue = async (fileList) => {
    const allImages = Array.from(fileList || []).filter((f) => f.type.startsWith("image/"));
    if (allImages.length === 0) return;

    let files = allImages;
    if (!editingItemId && files.length > BULK_MAX_FILES) {
      const proceed = window.confirm(
        `You selected ${allImages.length} photos. Only the first ${BULK_MAX_FILES} can be queued at once—continue?`
      );
      if (!proceed) return;
      files = allImages.slice(0, BULK_MAX_FILES);
    }

    setFormError("");
    setAutofillError("");
    setDuplicateWarningDismissed(false);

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
      error: "",
      form: { ...EMPTY_PIECE },
    }));

    const startIdx = uploadQueue.length;
    const merged = [...uploadQueue, ...newEntries];
    queueRef.current = merged;
    queueIndexRef.current = startIdx;
    setUploadQueue(merged);
    setQueueIndex(startIdx);
    setShowReviewSkippedPrompt(false);
    setItemForm(newEntries[0].form);

    await refillAnalysisWindow(startIdx);
  };

  const selectQueueIndex = (nextIdx) => {
    if (nextIdx < 0 || nextIdx >= uploadQueue.length) return;
    const updated = uploadQueue.map((q, idx) =>
      idx === queueIndex ? { ...q, form: itemForm } : q
    );
    queueRef.current = updated;
    queueIndexRef.current = nextIdx;
    setUploadQueue(updated);
    setQueueIndex(nextIdx);
    setItemForm(updated[nextIdx].form);
    setAutofillError(updated[nextIdx].error || "");
    setFormError("");
    setDuplicateWarningDismissed(false);
    refillAnalysisWindow(nextIdx);
  };

  const handleSkipQueueItem = () => {
    if (uploadQueue.length === 0) return;
    const updated = uploadQueue.map((q, idx) =>
      idx === queueIndex ? { ...q, status: "skipped", form: itemForm } : q
    );
    queueRef.current = updated;
    setUploadQueue(updated);
    setDuplicateWarningDismissed(false);

    const nextPending = updated.findIndex(
      (q, idx) => idx > queueIndex && q.status === "pending"
    );
    if (nextPending !== -1) {
      queueIndexRef.current = nextPending;
      setQueueIndex(nextPending);
      setItemForm(updated[nextPending].form);
      refillAnalysisWindow(nextPending);
      return;
    }

    const anyPending = updated.findIndex((q) => q.status === "pending");
    if (anyPending !== -1) {
      queueIndexRef.current = anyPending;
      setQueueIndex(anyPending);
      setItemForm(updated[anyPending].form);
      refillAnalysisWindow(anyPending);
      return;
    }

    setShowReviewSkippedPrompt(true);
  };

  const handleRemovePhoto = () => {
    setItemForm((prev) => ({ ...prev, image_url: "" }));
    setAutofillError("");
  };

  const addAestheticTag = (raw) => {
    const clean = raw.trim();
    if (!clean) return;
    setItemForm((prev) => {
      if (prev.aesthetics.some((a) => a.toLowerCase() === clean.toLowerCase())) {
        return prev;
      }
      return { ...prev, aesthetics: [...prev.aesthetics, clean] };
    });
    setAestheticDraft("");
    setFormError("");
  };

  const removeAestheticTag = (tag) => {
    setItemForm((prev) => ({
      ...prev,
      aesthetics: prev.aesthetics.filter((a) => a !== tag),
    }));
  };

  const toggleItemOccasion = (tag) => {
    setItemForm((prev) => {
      const exists = prev.occasions.includes(tag);
      return {
        ...prev,
        occasions: exists
          ? prev.occasions.filter((t) => t !== tag)
          : [...prev.occasions, tag],
      };
    });
  };

  const savedQueueForms = useMemo(() => {
    return uploadQueue
      .filter((q, idx) => idx !== queueIndex && q.status === "saved")
      .map((q) => q.form)
      .filter((f) => f?.name);
  }, [uploadQueue, queueIndex]);

  const duplicateMatch = useMemo(() => {
    if (editingItemId) return null;
    return findDuplicateMatch(itemForm, items, savedQueueForms);
  }, [editingItemId, itemForm, items, savedQueueForms]);

  const skippedEntries = useMemo(
    () => uploadQueue.filter((q) => q.status === "skipped"),
    [uploadQueue]
  );

  const exitQueueToCloset = () => {
    if (editingItemId && closetScrollRef.current !== null) {
      shouldRestoreScrollRef.current = true;
    }
    setShowReviewSkippedPrompt(false);
    setUploadQueue([]);
    setQueueIndex(0);
    setIsAddingPiece(false);
    setEditingItemId(null);
    setItemForm(EMPTY_PIECE);
  };

  const handleSaveItem = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!itemForm.image_url.trim()) {
      setFormError("Please upload a photo or paste a photo URL before saving");
      return;
    }
    if (
      !itemForm.name.trim() ||
      !itemForm.category ||
      !itemForm.status ||
      !itemForm.color_family
    ) {
      setFormError("Please fill out Name, Category, Status and Color");
      return;
    }
    if (!Array.isArray(itemForm.aesthetics) || itemForm.aesthetics.length === 0) {
      setFormError("Please add at least one aesthetic tag before saving");
      return;
    }

    setSavingItem(true);
    const existing = editingItemId ? items.find((i) => i.id === editingItemId) : null;

    const payload = {
      name: itemForm.name.trim(),
      category: itemForm.category,
      status: itemForm.status,
      color_family: itemForm.color_family,
      color_name: itemForm.color_name.trim() || itemForm.color_family,
      undertone: itemForm.undertone || null,
      source: (itemForm.source || "").trim() || null,
      is_thrifted: Boolean(itemForm.is_thrifted),
      aesthetics: itemForm.aesthetics,
      occasions: itemForm.occasions.map(normalizePracticalityTag),
      image_url: itemForm.image_url.trim(),
      is_favorite: existing ? Boolean(existing.is_favorite) : favoriteSet.has(editingItemId),
      is_archived: existing ? Boolean(existing.is_archived) : archivedSet.has(editingItemId),
    };

    try {
      if (editingItemId) {
        const { data, error } = await supabase
          .from("items")
          .update(payload)
          .eq("id", editingItemId)
          .select()
          .single();

        if (error) throw error;
        setItems((prev) => prev.map((i) => (i.id === editingItemId ? data : i)));
        setCanvasItems((prev) => prev.map((i) => (i.id === editingItemId ? data : i)));
        shouldRestoreScrollRef.current = true;
        setIsAddingPiece(false);
        setEditingItemId(null);
        setItemForm(EMPTY_PIECE);
      } else {
        const { data, error } = await supabase
          .from("items")
          .insert([payload])
          .select()
          .single();

        if (error) throw error;
        setItems((prev) => [data, ...prev]);

        if (uploadQueue.length > 0) {
          const updated = uploadQueue.map((q, idx) =>
            idx === queueIndex ? { ...q, status: "saved", form: itemForm } : q
          );
          queueRef.current = updated;
          setUploadQueue(updated);
          setDuplicateWarningDismissed(false);

          const nextUnreviewed = updated.findIndex(
            (q, idx) => idx > queueIndex && q.status === "pending"
          );
          if (nextUnreviewed !== -1) {
            queueIndexRef.current = nextUnreviewed;
            setQueueIndex(nextUnreviewed);
            setItemForm(updated[nextUnreviewed].form);
            refillAnalysisWindow(nextUnreviewed);
          } else {
            const remainingPending = updated.findIndex((q) => q.status === "pending");
            if (remainingPending !== -1) {
              queueIndexRef.current = remainingPending;
              setQueueIndex(remainingPending);
              setItemForm(updated[remainingPending].form);
              refillAnalysisWindow(remainingPending);
            } else if (updated.some((q) => q.status === "skipped")) {
              setShowReviewSkippedPrompt(true);
            } else {
              exitQueueToCloset();
            }
          }
        } else {
          setIsAddingPiece(false);
          setItemForm(EMPTY_PIECE);
        }
      }

      setAestheticDraft("");
      setAutofillError("");
      setFormError("");
    } catch (err) {
      setFormError(err.message || "Could not save piece");
    } finally {
      setSavingItem(false);
    }
  };

  const handleDeleteItem = async (item) => {
    if (
      !window.confirm(
        `Move "${item.name}" to Recently deleted? It will be permanently removed after 7 days.`
      )
    ) {
      return;
    }
    await softDeleteItems([item]);
  };

  const handleSaveOutfit = async () => {
    if (!outfitName.trim() || canvasItems.length === 0) return;
    setSavingOutfit(true);
    setDbError("");

    try {
      const { data: outfitRow, error: outfitErr } = await supabase
        .from("outfits")
        .insert([
          {
            name: outfitName.trim(),
            aesthetics: inferredAesthetic ? [inferredAesthetic] : [],
            status: "Completed",
          },
        ])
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
      setOutfitView("list");
      setActiveTab("outfits");
    } catch (err) {
      setDbError(err.message || "Could not save outfit");
    } finally {
      setSavingOutfit(false);
    }
  };

  const handleDuplicateOutfit = async (outfit) => {
    setDbError("");
    try {
      const normalizedStatus =
        outfit.status === "Complete" ? "Completed" : outfit.status || "Completed";
      const { data: newOutfit, error: outfitErr } = await supabase
        .from("outfits")
        .insert([
          {
            name: `${outfit.name} (copy)`,
            aesthetics: Array.isArray(outfit.aesthetics) ? outfit.aesthetics : [],
            status: normalizedStatus,
          },
        ])
        .select()
        .single();

      if (outfitErr) throw outfitErr;

      const joinRows = (outfit.outfit_items || []).map((link) => ({
        outfit_id: newOutfit.id,
        item_id: link.item_id,
      }));

      if (joinRows.length > 0) {
        const { error: joinErr } = await supabase.from("outfit_items").insert(joinRows);
        if (joinErr) throw joinErr;
      }

      await fetchCloset(false);
    } catch (err) {
      setDbError(err.message || "Could not duplicate outfit");
    }
  };

  const openEditOutfitModal = (outfit) => {
    const normalizedStatus =
      outfit.status === "Complete" ? "Completed" : outfit.status || "Completed";
    setEditingOutfit(outfit);
    setEditOutfitForm({
      name: outfit.name || "",
      status: normalizedStatus,
      aesthetics: Array.isArray(outfit.aesthetics) ? outfit.aesthetics : [],
    });
    setEditOutfitAestheticDraft("");
  };

  const handleUpdateOutfit = async (e) => {
    e.preventDefault();
    if (!editingOutfit || !editOutfitForm.name.trim()) return;
    setSavingEditedOutfit(true);
    setDbError("");

    try {
      const { data, error } = await supabase
        .from("outfits")
        .update({
          name: editOutfitForm.name.trim(),
          status: editOutfitForm.status,
          aesthetics: editOutfitForm.aesthetics,
        })
        .eq("id", editingOutfit.id)
        .select("*, outfit_items(item_id)")
        .single();

      if (error) throw error;
      setOutfits((prev) => prev.map((o) => (o.id === editingOutfit.id ? data : o)));
      setEditingOutfit(null);
    } catch (err) {
      setDbError(err.message || "Could not update outfit");
    } finally {
      setSavingEditedOutfit(false);
    }
  };

  const handleDeleteOutfit = async (outfit) => {
    if (
      !window.confirm(
        `Move "${outfit.name}" to Recently deleted? It will be permanently removed after 7 days.`
      )
    ) {
      return;
    }
    await softDeleteOutfits([outfit]);
  };

  const filteredCitySuggestions = useMemo(() => {
    const q = cityQuery.trim().toLowerCase();
    if (!q) return [];
    return CITY_SUGGESTIONS.filter(
      (city) => city.toLowerCase().includes(q) && !tripDestinations.includes(city)
    ).slice(0, 6);
  }, [cityQuery, tripDestinations]);

  const addDestination = (city) => {
    const clean = city.trim();
    if (!clean) return;
    if (!tripDestinations.includes(clean)) {
      setTripDestinations((prev) => [...prev, clean]);
    }
    setCityQuery("");
    setCityDropdownOpen(false);
  };

  const removeDestination = (city) => {
    setTripDestinations((prev) => prev.filter((c) => c !== city));
  };

  const handleSaveTrip = async (e) => {
    e.preventDefault();
    if (tripDestinations.length === 0) return;
    setSavingTrip(true);
    const title = tripTitle.trim() || tripDestinations.join(" and ");

    if (!tripsUsingLocal) {
      try {
        const { data, error } = await supabase
          .from("trips")
          .insert([
            {
              title,
              destinations: tripDestinations,
              start_date: tripStartDate || null,
              end_date: tripEndDate || null,
            },
          ])
          .select()
          .single();

        if (!error && data) {
          setTrips((prev) => [
            {
              id: data.id,
              title: data.title,
              destinations: Array.isArray(data.destinations) ? data.destinations : [],
              startDate: data.start_date || "",
              endDate: data.end_date || "",
            },
            ...prev,
          ]);
          setTripTitle("");
          setTripDestinations([]);
          setTripStartDate("");
          setTripEndDate("");
          setCityQuery("");
          setIsPlanningTrip(false);
          setSavingTrip(false);
          return;
        }
      } catch {}
    }

    const newTrip = {
      id: `trip-${Date.now()}`,
      title,
      destinations: tripDestinations,
      startDate: tripStartDate,
      endDate: tripEndDate,
    };
    setTrips((prev) => [newTrip, ...prev]);
    setTripTitle("");
    setTripDestinations([]);
    setTripStartDate("");
    setTripEndDate("");
    setCityQuery("");
    setIsPlanningTrip(false);
    setSavingTrip(false);
  };

  const handleDeleteTrip = async (tripId) => {
    if (!window.confirm("Remove this trip?")) return;
    if (!tripsUsingLocal && !String(tripId).startsWith("trip-")) {
      try {
        await supabase.from("trips").delete().eq("id", tripId);
      } catch {}
    }
    setTrips((prev) => prev.filter((t) => t.id !== tripId));
  };

  const filteredTrips = useMemo(() => {
    const q = tripSearch.trim().toLowerCase();
    if (!q) return trips;
    return trips.filter((t) => {
      const formattedStart = t.startDate ? formatUsDate(t.startDate).toLowerCase() : "";
      const formattedEnd = t.endDate ? formatUsDate(t.endDate).toLowerCase() : "";
      return (
        (t.title || "").toLowerCase().includes(q) ||
        (t.destinations || []).some((d) => d.toLowerCase().includes(q)) ||
        (t.startDate || "").toLowerCase().includes(q) ||
        (t.endDate || "").toLowerCase().includes(q) ||
        formattedStart.includes(q) ||
        formattedEnd.includes(q)
      );
    });
  }, [trips, tripSearch]);

  const { upcomingTrips, pastTrips, activeTripCount } = useMemo(() => {
    const todayIso = getLocalTodayIso();
    const upcoming = [];
    const past = [];
    let activeCount = 0;

    filteredTrips.forEach((t) => {
      const compareDate = t.endDate || t.startDate;
      if (compareDate && compareDate < todayIso) {
        past.push(t);
      } else {
        upcoming.push(t);
        if (isTripActive(t, todayIso)) activeCount += 1;
      }
    });

    upcoming.sort((a, b) => {
      const aActive = isTripActive(a, todayIso) ? 0 : 1;
      const bActive = isTripActive(b, todayIso) ? 0 : 1;
      return aActive - bActive;
    });

    return { upcomingTrips: upcoming, pastTrips: past, activeTripCount: activeCount };
  }, [filteredTrips]);

  const itemsById = useMemo(() => {
    const map = {};
    items.forEach((i) => {
      map[i.id] = i;
    });
    return map;
  }, [items]);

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
      if (isOutfitDeleted(o)) return;
      (o.aesthetics || []).forEach((a) => set.add(a));
    });
    return Array.from(set);
  }, [outfits, isOutfitDeleted]);

  const activeClosetPool = useMemo(() => {
    return items.filter((item) => {
      const deleted = isItemDeleted(item);
      if (deletedItemsOnly) return deleted;
      if (deleted) return false;
      const isArchived = archivedSet.has(item.id);
      return archivedOnly ? isArchived : !isArchived;
    });
  }, [items, isItemDeleted, deletedItemsOnly, archivedSet, archivedOnly]);

  const filteredAndSortedItems = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const filtered = activeClosetPool.filter((item) => {
      if (favoritesOnly && !favoriteSet.has(item.id)) return false;

      const groupSet = setByItemId[item.id];
      if (setsOnly && !groupSet) return false;

      const matchesCat =
        categoryFilters.length === 0 || categoryFilters.includes(item.category);
      const matchesColor =
        colorFamilyFilters.length === 0 ||
        colorFamilyFilters.some(
          (c) => c.toLowerCase() === (item.color_family || "").toLowerCase()
        );
      const matchesUndertone =
        undertoneFilters.length === 0 || undertoneFilters.includes(item.undertone);
      const matchesStatus =
        statusFilters.length === 0 || statusFilters.includes(item.status);
      const itemOccasions = Array.isArray(item.occasions)
        ? item.occasions.map(normalizePracticalityTag)
        : [];
      const matchesOccasion =
        occasionFilters.length === 0 ||
        occasionFilters.some((tag) => itemOccasions.includes(tag));

      const aes = Array.isArray(item.aesthetics) ? item.aesthetics : [];
      const matchesSearch =
        !q ||
        (item.name || "").toLowerCase().includes(q) ||
        (item.color_name || "").toLowerCase().includes(q) ||
        (item.color_family || "").toLowerCase().includes(q) ||
        (item.source || "").toLowerCase().includes(q) ||
        (groupSet?.name || "").toLowerCase().includes(q) ||
        aes.some((a) => a.toLowerCase().includes(q));

      return (
        matchesCat &&
        matchesColor &&
        matchesUndertone &&
        matchesStatus &&
        matchesOccasion &&
        matchesSearch
      );
    });

    const dir = closetSortDir === "asc" ? 1 : -1;
    return [...filtered].sort((a, b) => {
      if (closetSortBy === "alpha") {
        return (a.name || "").localeCompare(b.name || "") * dir;
      }
      if (closetSortBy === "color") {
        const ca = getItemColorScore(a);
        const cb = getItemColorScore(b);
        if (ca.score !== cb.score) return (ca.score - cb.score) * dir;
        return ca.label.localeCompare(cb.label) * dir;
      }
      const ta = a.created_at ? new Date(a.created_at).getTime() : 0;
      const tb = b.created_at ? new Date(b.created_at).getTime() : 0;
      return (ta - tb) * dir;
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
    if (!el || activeTab !== "closet" || isAddingPiece) return;
    if (visibleCount >= filteredAndSortedItems.length) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          setVisibleCount((prev) =>
            Math.min(filteredAndSortedItems.length, prev + INFINITE_SCROLL_STEP)
          );
        }
      },
      { rootMargin: "320px" }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [activeTab, isAddingPiece, visibleCount, filteredAndSortedItems.length]);

  const filteredDrawerItems = useMemo(() => {
    const q = drawerSearch.trim().toLowerCase();
    return items.filter((item) => {
      if (archivedSet.has(item.id) || isItemDeleted(item)) return false;
      const matchesCat = drawerCategory === "All" || item.category === drawerCategory;
      const matchesColor =
        drawerColorFilter === "All" ||
        (item.color_family || "").toLowerCase() === drawerColorFilter.toLowerCase();
      const matchesSearch =
        !q ||
        (item.name || "").toLowerCase().includes(q) ||
        (item.color_name || "").toLowerCase().includes(q) ||
        (item.color_family || "").toLowerCase().includes(q);
      return matchesCat && matchesColor && matchesSearch;
    });
  }, [items, archivedSet, isItemDeleted, drawerSearch, drawerCategory, drawerColorFilter]);

  const activeOutfitPool = useMemo(() => {
    return outfits.filter((outfit) => {
      const deleted = isOutfitDeleted(outfit);
      if (outfitDeletedOnly) return deleted;
      if (deleted) return false;
      if (outfitArchivedOnly && !outfit.is_archived) return false;
      if (outfitFavoritesOnly && !outfit.is_favorite) return false;
      return true;
    });
  }, [
    outfits,
    isOutfitDeleted,
    outfitDeletedOnly,
    outfitArchivedOnly,
    outfitFavoritesOnly,
  ]);

  const filteredAndSortedOutfits = useMemo(() => {
    const q = outfitSearch.trim().toLowerCase();
    const filtered = activeOutfitPool.filter((outfit) => {
      const linkedPieces = (outfit.outfit_items || [])
        .map((link) => itemsById[link.item_id])
        .filter(Boolean);

      const matchesPiece =
        !outfitPieceFilterId ||
        (outfit.outfit_items || []).some((link) => link.item_id === outfitPieceFilterId);

      const normalizedStatus =
        outfit.status === "Complete" ? "Completed" : outfit.status;
      const matchesStatus =
        outfitStatusFilters.length === 0 ||
        outfitStatusFilters.includes(normalizedStatus);

      const matchesAesthetic =
        outfitAestheticFilters.length === 0 ||
        (outfit.aesthetics || []).some((a) => outfitAestheticFilters.includes(a));

      const matchesColor =
        outfitColorFilters.length === 0 ||
        linkedPieces.some((p) =>
          outfitColorFilters.some(
            (c) => c.toLowerCase() === (p.color_family || "").toLowerCase()
          )
        );

      const matchesUndertone =
        outfitUndertoneFilters.length === 0 ||
        linkedPieces.some((p) => outfitUndertoneFilters.includes(p.undertone));

      const matchesOccasion =
        outfitOccasionFilters.length === 0 ||
        linkedPieces.some(
          (p) =>
            Array.isArray(p.occasions) &&
            outfitOccasionFilters.some((tag) =>
              p.occasions.map(normalizePracticalityTag).includes(tag)
            )
        );

      const matchesSearch =
        !q ||
        (outfit.name || "").toLowerCase().includes(q) ||
        (outfit.aesthetics || []).some((a) => a.toLowerCase().includes(q)) ||
        linkedPieces.some(
          (p) =>
            (p.color_name || "").toLowerCase().includes(q) ||
            (p.color_family || "").toLowerCase().includes(q)
        );

      return (
        matchesPiece &&
        matchesStatus &&
        matchesAesthetic &&
        matchesColor &&
        matchesUndertone &&
        matchesOccasion &&
        matchesSearch
      );
    });

    const dir = outfitSortDir === "asc" ? 1 : -1;
    return [...filtered].sort((a, b) => {
      if (outfitSortBy === "alpha") {
        return (a.name || "").localeCompare(b.name || "") * dir;
      }
      if (outfitSortBy === "color") {
        const piecesA = (a.outfit_items || [])
          .map((l) => itemsById[l.item_id])
          .filter(Boolean);
        const piecesB = (b.outfit_items || [])
          .map((l) => itemsById[l.item_id])
          .filter(Boolean);
        const ma = getOutfitColorMetric(piecesA);
        const mb = getOutfitColorMetric(piecesB);
        if (!ma && !mb) return 0;
        if (!ma) return 1;
        if (!mb) return -1;
        if (ma.score !== mb.score) return (ma.score - mb.score) * dir;
        return ma.label.localeCompare(mb.label) * dir;
      }
      const ta = a.created_at ? new Date(a.created_at).getTime() : 0;
      const tb = b.created_at ? new Date(b.created_at).getTime() : 0;
      return (ta - tb) * dir;
    });
  }, [
    activeOutfitPool,
    outfitPieceFilterId,
    outfitSearch,
    outfitColorFilters,
    outfitAestheticFilters,
    outfitUndertoneFilters,
    outfitStatusFilters,
    outfitOccasionFilters,
    itemsById,
    outfitSortBy,
    outfitSortDir,
  ]);

  const hasActiveClosetFilters =
    favoritesOnly ||
    archivedOnly ||
    deletedItemsOnly ||
    setsOnly ||
    categoryFilters.length > 0 ||
    colorFamilyFilters.length > 0 ||
    undertoneFilters.length > 0 ||
    statusFilters.length > 0 ||
    occasionFilters.length > 0;

  const clearClosetFilters = () => {
    setFavoritesOnly(false);
    setArchivedOnly(false);
    setDeletedItemsOnly(false);
    setSetsOnly(false);
    setCategoryFilters([]);
    setColorFamilyFilters([]);
    setUndertoneFilters([]);
    setStatusFilters([]);
    setOccasionFilters([]);
  };

  const hasActiveOutfitFilters =
    outfitPieceFilterId !== null ||
    outfitFavoritesOnly ||
    outfitArchivedOnly ||
    outfitDeletedOnly ||
    outfitColorFilters.length > 0 ||
    outfitAestheticFilters.length > 0 ||
    outfitUndertoneFilters.length > 0 ||
    outfitStatusFilters.length > 0 ||
    outfitOccasionFilters.length > 0;

  const clearOutfitFilters = () => {
    setOutfitPieceFilterId(null);
    setOutfitFavoritesOnly(false);
    setOutfitArchivedOnly(false);
    setOutfitDeletedOnly(false);
    setOutfitColorFilters([]);
    setOutfitAestheticFilters([]);
    setOutfitUndertoneFilters([]);
    setOutfitStatusFilters([]);
    setOutfitOccasionFilters([]);
  };

  const hasClosetSearchOrFilter = hasActiveClosetFilters || Boolean(searchQuery.trim());
  const hasOutfitSearchOrFilter = hasActiveOutfitFilters || Boolean(outfitSearch.trim());

  const canvasIds = useMemo(() => new Set(canvasItems.map((i) => i.id)), [canvasItems]);
  const filledCategories = useMemo(
    () => new Set(canvasItems.map((i) => i.category)),
    [canvasItems]
  );

  const inferredSeasons = useMemo(() => inferSeasons(canvasItems), [canvasItems]);

  const inferredAesthetic = useMemo(() => {
    const counts = {};
    canvasItems.forEach((item) => {
      (Array.isArray(item.aesthetics) ? item.aesthetics : []).forEach((tag) => {
        counts[tag] = (counts[tag] || 0) + 1;
      });
    });
    const top = Object.entries(counts).sort((a, b) => b[1] - a[1])[0]?.[0];
    return top || targetAesthetic || "";
  }, [canvasItems, targetAesthetic]);

  const missingOutfitChecklist = useMemo(() => {
    const hasOnePiece =
      filledCategories.has("Dresses") || filledCategories.has("Jumpsuits");
    const missing = [];
    if (!hasOnePiece) {
      if (!filledCategories.has("Tops")) missing.push("Tops");
      if (!filledCategories.has("Bottoms")) missing.push("Bottoms");
    }
    if (!filledCategories.has("Shoes")) missing.push("Shoes");
    if (!filledCategories.has("Bags")) missing.push("Bags");
    if (!filledCategories.has("Glasses")) missing.push("Glasses");
    if (!filledCategories.has("Earrings") && !filledCategories.has("Jewelry")) {
      missing.push("Earrings");
    }
    return CATEGORIES.map((c) => c.name).filter((name) => missing.includes(name));
  }, [filledCategories]);

  const suggestedOutfitNames = useMemo(() => {
    if (canvasItems.length < 3) return [];
    const activeVibe = inferredAesthetic || targetAesthetic;
    const pool = AESTHETIC_TITLE_POOLS[activeVibe] || [
      "Main Event",
      "Clean Edit",
      "After Hours",
    ];
    const firstColor = canvasItems[0]?.color_name;
    const dynamicThird = firstColor
      ? `${activeVibe}: ${firstColor} Edit`
      : `${activeVibe}: ${pool[2]}`;
    return [
      `${activeVibe}: ${pool[0]}`,
      `${activeVibe}: ${pool[1]}`,
      dynamicThird,
    ];
  }, [inferredAesthetic, targetAesthetic, canvasItems]);

  const suggestedPieces = useMemo(() => {
    if (canvasItems.length === 0) return [];
    const candidateCats = Array.from(
      new Set([...missingOutfitChecklist, ...EXTRA_SUGGESTION_CATEGORIES])
    ).filter((cat) => MULTI_SUGGEST_CATEGORIES.has(cat) || !filledCategories.has(cat));

    return candidateCats
      .map((cat) => {
        const candidates = items.filter(
          (item) =>
            !archivedSet.has(item.id) &&
            !isItemDeleted(item) &&
            item.category === cat &&
            !canvasIds.has(item.id)
        );
        if (!candidates.length) return null;

        const scored = candidates
          .map((item) => {
            let score = 0;
            const aes = Array.isArray(item.aesthetics) ? item.aesthetics : [];
            if (inferredAesthetic && aes.includes(inferredAesthetic)) score += 3;
            return { item, score };
          })
          .sort((a, b) => b.score - a.score);

        return { category: cat, item: scored[0].item };
      })
      .filter(Boolean)
      .slice(0, 6);
  }, [
    items,
    archivedSet,
    isItemDeleted,
    canvasIds,
    filledCategories,
    missingOutfitChecklist,
    inferredAesthetic,
    canvasItems.length,
  ]);

  const addToCanvas = (item) => {
    if (canvasIds.has(item.id)) {
      setSelectedId(item.id);
      setSelectedCanvasIds([item.id]);
      return;
    }
    const hasOuterwear =
      canvasItems.some((i) => i.category === "Outerwear") || item.category === "Outerwear";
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
    pushHistory(nextItems, nextLayouts);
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
    if (suggestedTitle) setOutfitName(suggestedTitle);
    setCanvasHistory([{ canvasItems: pieceList, layouts: nextLayouts }]);
    setHistoryIndex(0);
    setOutfitView("style");
    setActiveTab("outfits");
  };

  const handleRefFileUpload = async (file) => {
    if (!file) return;
    if (refPreviewUrl?.startsWith("blob:")) {
      URL.revokeObjectURL(refPreviewUrl);
    }
    const localUrl = URL.createObjectURL(file);
    setRefPreviewUrl(localUrl);
    setTranslateError("");
    setRefAnalysisResult(null);
    setSelectedRefMatchIds([]);
    try {
      const uploadedUrl = await uploadToImageKit(file);
      setRefUrl(uploadedUrl);
    } catch {}
  };

  const processRefFiles = (fileList) => {
    const allImages = Array.from(fileList || []).filter((f) => f.type.startsWith("image/"));
    if (!allImages.length) return;
    let files = allImages;
    if (files.length > BULK_MAX_FILES) {
      const proceed = window.confirm(
        `You selected ${allImages.length} photos. Only the first ${BULK_MAX_FILES} can be queued at once—continue?`
      );
      if (!proceed) return;
      files = allImages.slice(0, BULK_MAX_FILES);
    }
    setRefQueue(
      files.map((f, idx) => ({
        id: `ref-${Date.now()}-${idx}`,
        fileName: f.name,
        file: f,
      }))
    );
    setRefQueueIndex(0);
    handleRefFileUpload(files[0]);
  };

  const applyTranslatedLook = (
    matched,
    closestMatches,
    unmatchedCues,
    mode = "replace"
  ) => {
    setClosestRefMatches(closestMatches || []);
    setUnmatchedRefCues(unmatchedCues || []);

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
      setSelectedId(additions[0]?.id || selectedId);
      setSelectedCanvasIds(additions[0] ? [additions[0].id] : selectedCanvasIds);
      pushHistory(nextItems, nextLayouts);
    } else {
      loadItemsIntoMoodboard(matched, outfitName || "Translated look");
    }
    setDraftConflict(null);
    setOutfitView("style");
  };

  const handleAnalyzeReferenceLook = async () => {
    const activeRef = normalizeExternalUrl(refUrl) || refPreviewUrl;
    if (!activeRef) {
      setTranslateError("Upload a reference photo or paste a photo URL first.");
      return;
    }

    setTranslatingRef(true);
    setTranslateError("");
    try {
      const data = await analyzeItemPhoto(activeRef, closetTasteProfile);
      const inferredParts = [
        data?.name,
        data?.color_name || data?.color_family,
        data?.category,
        ...(Array.isArray(data?.pieces) ? data.pieces : []),
        ...(Array.isArray(data?.detected_pieces) ? data.detected_pieces : []),
      ]
        .filter(Boolean)
        .join(", ");

      const aesthetic =
        (Array.isArray(data?.aesthetics) && data.aesthetics[0]) ||
        targetAesthetic ||
        "Eclectic";

      const pool = items.filter((i) => !archivedSet.has(i.id) && !isItemDeleted(i));
      const { matched, closestMatches, unmatchedCues } = translateReferenceTextToCloset(
        inferredParts,
        pool,
        aesthetic
      );

      const seasons = inferSeasons(matched.length ? matched : [{ name: inferredParts }]);
      const preselectedIds = matched.map((m) => m.id);

      setRefAnalysisResult({
        aesthetic,
        seasons,
        matched,
        closestMatches,
        unmatchedCues,
      });
      setSelectedRefMatchIds(preselectedIds);
    } catch (err) {
      setTranslateError(err.message || "Could not analyze reference photo.");
    } finally {
      setTranslatingRef(false);
    }
  };

  const handleOpenBoardWithSelectedMatches = () => {
    if (!refAnalysisResult) return;
    const candidateMap = new Map();
    refAnalysisResult.matched.forEach((m) => candidateMap.set(m.id, m));
    refAnalysisResult.closestMatches.forEach((c) => candidateMap.set(c.item.id, c.item));
    const chosenItems = selectedRefMatchIds
      .map((id) => candidateMap.get(id))
      .filter(Boolean);

    if (canvasItems.length > 0) {
      setDraftConflict({
        matched: chosenItems,
        closestMatches: refAnalysisResult.closestMatches,
        unmatchedCues: refAnalysisResult.unmatchedCues,
      });
      return;
    }
    applyTranslatedLook(
      chosenItems,
      refAnalysisResult.closestMatches,
      refAnalysisResult.unmatchedCues,
      "replace"
    );
  };

  const handleGenerateBackdrop = async () => {
    if (canvasItems.length < 2) {
      setBackdropGenNotice("Add at least 2 pieces to generate a scene backdrop.");
      return;
    }
    const nextVariation = backdropGenCount + 1;
    setBackdropGenCount(nextVariation);
    setGeneratingBackdrop(true);
    setBackdropGenNotice("");
    const colorSummary = Array.from(
      new Set(canvasItems.map((i) => i.color_name || i.color_family).filter(Boolean))
    ).join(", ");
    const prompt = `Editorial fashion photography backdrop scene for an outfit titled "${
      outfitName.trim() || "Styled Look"
    }" (${inferredAesthetic || "eclectic"}), featuring mood colors ${
      colorSummary || "neutral"
    }. Real atmospheric setting (not a plain gradient). Variation #${nextVariation}.`;

    try {
      const res = await fetch("/api/generate-backdrop", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt, variation: nextVariation }),
      });
      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg = data?.error || `Request failed (${res.status})`;
        const detail = data?.details ? ` — ${data.details}` : "";
        setBackdropGenNotice(`${msg}${detail}`);
        return;
      }
      if (data?.imageUrl) {
        setCanvasBgUrl(data.imageUrl);
      } else {
        setBackdropGenNotice("No image URL returned from /api/generate-backdrop.");
      }
    } catch (err) {
      setBackdropGenNotice(err?.message || "Could not reach /api/generate-backdrop.");
    } finally {
      setGeneratingBackdrop(false);
    }
  };

  const openAddDrawer = (preselectCategory = "All") => {
    setDrawerMode("add");
    setSwapTargetId(null);
    setPreviewSwapItemId(null);
    setDrawerCategory(preselectCategory);
    setDrawerColorFilter("All");
    setDrawerOpen(true);
  };

  const openSwapDrawer = (targetItem) => {
    setDrawerMode("swap");
    setSwapTargetId(targetItem.id);
    setPreviewSwapItemId(null);
    setDrawerCategory(targetItem.category || "All");

    const outfitColorCounts = {};
    canvasItems.forEach((ci) => {
      if (ci.color_family) {
        outfitColorCounts[ci.color_family] = (outfitColorCounts[ci.color_family] || 0) + 1;
      }
    });
    const topOutfitColor = Object.entries(outfitColorCounts).sort(
      (a, b) => b[1] - a[1]
    )[0]?.[0];
    setDrawerColorFilter(topOutfitColor || "All");
    setDrawerOpen(true);
  };

  const confirmSwapItem = () => {
    if (!swapTargetId || !previewSwapItemId) return;
    const replacement = itemsById[previewSwapItemId];
    if (!replacement) return;
    const nextItems = canvasItems.map((i) => (i.id === swapTargetId ? replacement : i));
    const nextLayouts = { ...layouts };
    nextLayouts[replacement.id] =
      layouts[swapTargetId] ||
      getMoodboardLayout(replacement.category, 0, {
        tiltOffset: arrangeTiltOffset,
        itemId: replacement.id,
      });
    if (replacement.id !== swapTargetId) delete nextLayouts[swapTargetId];

    setCanvasItems(nextItems);
    setLayouts(nextLayouts);
    setSelectedId(replacement.id);
    setSelectedCanvasIds([replacement.id]);
    setPreviewSwapItemId(null);
    setSwapTargetId(null);
    setDrawerOpen(false);
    pushHistory(nextItems, nextLayouts);
  };

  const cancelSwapDrawer = () => {
    setPreviewSwapItemId(null);
    setSwapTargetId(null);
    setDrawerMode("add");
    setDrawerOpen(false);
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
    if (!dragRef.current) return;
    dragRef.current = null;
    pushHistory(canvasItems, layouts);
  };

  const handleResizePointerDown = (e, id, corner) => {
    e.stopPropagation();
    if (!boardRef.current) return;
    const rect = boardRef.current.getBoundingClientRect();
    const pos = layouts[id] || { x: 50, y: 50, width: 28, rotation: 0, z: 20 };
    resizeRef.current = {
      id,
      corner,
      startX: e.clientX,
      originWidth: pos.width,
      boardW: rect.width,
    };
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };

  const handleResizePointerMove = (e) => {
    if (!resizeRef.current) return;
    e.stopPropagation();
    const { id, corner, startX, originWidth, boardW } = resizeRef.current;
    const rawDxPct = ((e.clientX - startX) / boardW) * 100;
    const dir = corner === "tl" || corner === "bl" ? -1 : 1;
    updatePieceLayout(id, (cur) => ({
      ...cur,
      width: Math.min(72, Math.max(10, originWidth + rawDxPct * dir * 1.6)),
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
      const existingWidth = layouts[item.id]?.width ?? null;
      nextLayouts[item.id] = getMoodboardLayout(item.category, idx, {
        hasOuterwear,
        preserveWidth: existingWidth,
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
      if (isMod && e.key.toLowerCase() === "z" && !e.shiftKey) {
        e.preventDefault();
        handleUndo();
      } else if (
        (isMod && e.key.toLowerCase() === "z" && e.shiftKey) ||
        (isMod && e.key.toLowerCase() === "y")
      ) {
        e.preventDefault();
        handleRedo();
      } else if (isMod && e.key === "]" && selectedId) {
        e.preventDefault();
        const nextLayouts = {
          ...layouts,
          [selectedId]: {
            ...(layouts[selectedId] || { x: 50, y: 50, width: 28, rotation: 0, z: 20 }),
            z: (layouts[selectedId]?.z || 20) + 5,
          },
        };
        setLayouts(nextLayouts);
        pushHistory(canvasItems, nextLayouts);
      } else if (isMod && e.key === "[" && selectedId) {
        e.preventDefault();
        const nextLayouts = {
          ...layouts,
          [selectedId]: {
            ...(layouts[selectedId] || { x: 50, y: 50, width: 28, rotation: 0, z: 20 }),
            z: Math.max(1, (layouts[selectedId]?.z || 20) - 5),
          },
        };
        setLayouts(nextLayouts);
        pushHistory(canvasItems, nextLayouts);
      } else if ((e.key === "Delete" || e.key === "Backspace") && selectedId) {
        e.preventDefault();
        removeFromCanvas(selectedId);
      } else if (e.key === "Escape") {
        setSelectedId(null);
        setSelectedCanvasIds([]);
        setCompareInspoOpen(false);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [activeTab, outfitView, handleUndo, handleRedo, selectedId, removeFromCanvas, canvasItems, layouts, pushHistory]);

  const selectedItem = selectedId ? canvasItems.find((i) => i.id === selectedId) : null;
  const filteredByPieceItem = outfitPieceFilterId ? itemsById[outfitPieceFilterId] : null;
  const activeRefImage = refPreviewUrl || refUrl;

  const canvasToneClass =
    canvasBgTone === "white"
      ? "bg-white"
      : canvasBgTone === "charcoal"
      ? "bg-stone-800"
      : "bg-[#f6f1ea]";

  const navTabs = [
    { id: "closet", label: "Closet", icon: HangerIcon },
    { id: "outfits", label: "Outfits", icon: Shirt },
    { id: "insights", label: "Insights", icon: BarChart3 },
    { id: "trips", label: "Trips", icon: MapPin },
  ];

  const todayIso = getLocalTodayIso();
  const selectedDeletedItemsCount = items.filter(
    (i) => selectedItemSet.has(i.id) && isItemDeleted(i)
  ).length;
  const selectedDeletedOutfitsCount = outfits.filter(
    (o) => selectedOutfitSet.has(o.id) && isOutfitDeleted(o)
  ).length;

  const closetGridClass =
    gridCols === 4
      ? "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4"
      : "grid-cols-1 sm:grid-cols-2 xl:grid-cols-3";

  const trendCards = useMemo(
    () => [...customTrendCards, ...STARTER_TREND_CARDS],
    [customTrendCards]
  );

  const weeklyTrendMatches = useMemo(() => {
    const pool = items.filter((i) => !archivedSet.has(i.id) && !isItemDeleted(i));
    const filtered =
      trendTierFilter === "all"
        ? weeklyTrends
        : weeklyTrends.filter((t) => t.tier === trendTierFilter);

    return filtered.map((trend) => {
      const matchedItems = pool
        .map((item) => ({ item, score: scoreItemForTrend(item, trend) }))
        .filter((x) => x.score >= 2)
        .sort((a, b) => b.score - a.score)
        .slice(0, 4)
        .map((x) => x.item);
      return { ...trend, matchedItems };
    });
  }, [items, archivedSet, isItemDeleted, weeklyTrends, trendTierFilter]);

  return (
    <div className="min-h-screen w-full bg-stone-50 text-stone-900 font-sans pb-24">
      <header className="sticky top-0 z-30 w-full border-b border-stone-200 bg-white/95 backdrop-blur">
        <div className="w-full px-3 sm:px-4 py-3 sm:py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-4">
          <button onClick={() => switchTab("closet")} className="text-left group shrink-0">
            <h1 className="text-lg sm:text-xl font-semibold tracking-tight group-hover:text-stone-600 transition">
              Fortune Favors a Theme
            </h1>
          </button>

          <nav className="grid grid-cols-2 sm:flex items-center gap-1.5 w-full sm:w-auto">
            {navTabs.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  onClick={() => switchTab(id)}
                  className={`inline-flex items-center justify-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                    active
                      ? "bg-stone-900 text-white"
                      : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span>{label}</span>
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="w-full px-3 sm:px-4 py-4">
        {dbError && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 text-left">
            <strong>Notice:</strong> {dbError}
          </div>
        )}

        {/* INSIGHTS TAB */}
        {activeTab === "insights" && (
          <div className="space-y-6 text-left w-full">
            <div className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <h2 className="text-lg font-semibold">Style insights</h2>
                <p className="text-xs text-stone-500 mt-0.5">
                  On-demand closet snapshots, gap checks, weekly 10-trend matches and open trend links
                </p>
              </div>
              <button
                type="button"
                onClick={handleGenerateInsights}
                className="shrink-0 inline-flex items-center justify-center gap-2 rounded-full bg-stone-900 px-5 py-2.5 text-sm font-medium text-white hover:bg-stone-700 transition"
              >
                <Sparkles className="w-4 h-4" />
                Get insights
              </button>
            </div>

            {insightHistory.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center">
                <BarChart3 className="w-8 h-8 text-stone-300 mx-auto mb-3" />
                <p className="text-base font-medium mb-1">No insight snapshots yet</p>
                <p className="text-sm text-stone-500">
                  Tap <strong>Get insights</strong> to save a date-stamped breakdown of your closet
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {insightHistory.map((snap) => {
                  const isExpanded = expandedInsightId === snap.id;
                  return (
                    <div
                      key={snap.id}
                      className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm flex flex-col gap-3.5"
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-sm font-semibold text-stone-900">
                          {formatInsightTimestamp(snap.createdAt)}
                        </span>
                        <div className="flex items-center gap-1">
                          <button
                            type="button"
                            onClick={() =>
                              setExpandedInsightId(isExpanded ? null : snap.id)
                            }
                            className="rounded-full border border-stone-200 px-2.5 py-0.5 text-[11px] font-medium text-stone-700 hover:bg-stone-50"
                          >
                            {isExpanded ? "Compact" : "Details"}
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteInsight(snap.id)}
                            className="rounded-full p-1 text-stone-400 hover:text-rose-600 hover:bg-rose-50"
                            aria-label="Delete insight snapshot"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      <div className="flex items-center gap-3 text-xs text-stone-600">
                        <span>
                          <strong className="text-stone-900">{snap.pieceCount}</strong> pieces
                        </span>
                        <span>·</span>
                        <span>
                          <strong className="text-stone-900">{snap.outfitCount}</strong> outfits
                        </span>
                      </div>

                      {snap.topAesthetics?.length > 0 && (
                        <div className="flex flex-wrap gap-1.5">
                          {snap.topAesthetics.map(([tag, count]) => (
                            <button
                              key={tag}
                              type="button"
                              onClick={() => {
                                setSearchQuery(tag);
                                switchTab("closet");
                              }}
                              className="text-[11px] px-2.5 py-0.5 rounded-full bg-stone-100 text-stone-800 hover:bg-stone-900 hover:text-white transition"
                            >
                              {tag} · {count}
                            </button>
                          ))}
                        </div>
                      )}

                      {snap.gaps?.length > 0 && (
                        <div className="space-y-1.5 pt-1 border-t border-stone-100">
                          <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-400">
                            Gaps
                          </p>
                          {snap.gaps.map((gap) => (
                            <div
                              key={gap.label}
                              className="rounded-xl bg-stone-50 border border-stone-200/80 px-3 py-2 flex items-center justify-between gap-2"
                            >
                              <div className="min-w-0">
                                <p className="text-xs font-medium text-stone-900">
                                  {gap.label}
                                </p>
                                <p className="text-[11px] text-stone-500">{gap.detail}</p>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  clearClosetFilters();
                                  if (gap.filterCategory) {
                                    setCategoryFilters([gap.filterCategory]);
                                  }
                                  if (gap.filterOccasion) {
                                    setOccasionFilters([gap.filterOccasion]);
                                  }
                                  switchTab("closet");
                                }}
                                className="shrink-0 rounded-full border border-stone-300 bg-white px-2.5 py-1 text-[11px] font-medium text-stone-800 hover:bg-stone-100"
                              >
                                View
                              </button>
                            </div>
                          ))}
                        </div>
                      )}

                      {isExpanded && (
                        <div className="grid grid-cols-2 gap-2 pt-2 border-t border-stone-100 text-[11px]">
                          <div>
                            <p className="font-semibold text-stone-500 mb-1">Categories</p>
                            {(snap.topCategories || []).map(([cat, n]) => (
                              <p key={cat} className="text-stone-700">
                                {cat}: {n}
                              </p>
                            ))}
                          </div>
                          <div>
                            <p className="font-semibold text-stone-500 mb-1">Colors</p>
                            {(snap.topColors || []).map(([col, n]) => (
                              <p key={col} className="text-stone-700">
                                {col}: {n}
                              </p>
                            ))}
                          </div>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}

            <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <h3 className="text-base font-semibold">Weekly trend feed</h3>
                  <p className="text-xs text-stone-500">
                    5 general + 5 specific trends matched to your closet.
                    {weeklyTrendsUpdatedAt
                      ? ` Synced ${formatInsightTimestamp(weeklyTrendsUpdatedAt)}.`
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
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
                {weeklyTrendMatches.map((trend) => (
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

            <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm space-y-4">
              <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                <div>
                  <h3 className="text-base font-semibold">Trend bridge</h3>
                  <p className="text-xs text-stone-500">
                    Starter examples below—add cards with any reference URL and label
                  </p>
                </div>
                <div className="flex flex-wrap gap-1.5">
                  {STARTER_TREND_SOURCES.map((src) => (
                    <a
                      key={src.label}
                      href={src.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-stone-50 px-2.5 py-1 text-[11px] font-medium text-stone-700 hover:bg-stone-900 hover:text-white transition"
                    >
                      <span>{src.label}</span>
                      <ExternalLink className="w-3 h-3" />
                    </a>
                  ))}
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {trendCards.map((card) => (
                  <a
                    key={card.id}
                    href={card.sourceUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="group rounded-2xl border border-stone-200 bg-stone-50 overflow-hidden hover:border-stone-400 transition flex flex-col"
                  >
                    <div className="aspect-[16/10] w-full bg-stone-100 overflow-hidden">
                      <img
                        src={card.imageUrl}
                        alt={card.keyword}
                        className="h-full w-full object-cover group-hover:scale-[1.02] transition"
                      />
                    </div>
                    <div className="p-3.5 flex items-center justify-between gap-2">
                      <span className="text-sm font-medium text-stone-900 underline-offset-4 group-hover:underline">
                        {card.keyword}
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] text-stone-500 shrink-0">
                        {card.sourceLabel}
                        <ExternalLink className="w-3 h-3" />
                      </span>
                    </div>
                  </a>
                ))}
              </div>

              <form
                onSubmit={handleAddTrendCard}
                className="pt-3 border-t border-stone-100 grid grid-cols-1 sm:grid-cols-5 gap-2"
              >
                <input
                  type="text"
                  placeholder="Trend keyword (e.g., Balletcore)"
                  value={trendKeywordDraft}
                  onChange={(e) => setTrendKeywordDraft(e.target.value)}
                  className="rounded-lg border border-stone-300 px-3 py-2 text-xs"
                />
                <input
                  type="url"
                  placeholder="Image URL"
                  value={trendImageDraft}
                  onChange={(e) => setTrendImageDraft(e.target.value)}
                  className="rounded-lg border border-stone-300 px-3 py-2 text-xs"
                />
                <input
                  type="url"
                  placeholder="Any reference URL (optional)"
                  value={trendSourceUrlDraft}
                  onChange={(e) => setTrendSourceUrlDraft(e.target.value)}
                  className="rounded-lg border border-stone-300 px-3 py-2 text-xs"
                />
                <input
                  type="text"
                  placeholder="Source label (optional)"
                  value={trendSourceLabelDraft}
                  onChange={(e) => setTrendSourceLabelDraft(e.target.value)}
                  className="rounded-lg border border-stone-300 px-3 py-2 text-xs"
                />
                <button
                  type="submit"
                  className="rounded-lg bg-stone-900 px-4 py-2 text-xs font-medium text-white hover:bg-stone-700"
                >
                  + Add trend card
                </button>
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
                  placeholder="Search pieces, colors, aesthetics, stores, or sets"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-full border border-stone-300 bg-white pl-9 pr-9 py-2 text-sm focus:outline-none focus:border-stone-900"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <button
                onClick={openAddPieceView}
                className="shrink-0 inline-flex items-center justify-center gap-2 rounded-full bg-stone-900 px-5 py-2 text-sm font-medium text-white hover:bg-stone-700"
              >
                <Plus className="w-4 h-4" />
                Add a piece
              </button>
            </div>

            <div className="flex flex-col lg:flex-row gap-4 items-start w-full">
              <aside className="w-full lg:w-64 shrink-0 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm text-left lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto no-scrollbar space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                    Filters
                  </h2>
                  {hasActiveClosetFilters && (
                    <button
                      type="button"
                      onClick={clearClosetFilters}
                      className="text-xs font-medium text-stone-600 hover:text-stone-900 underline"
                    >
                      Clear all
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setFavoritesOnly((v) => !v)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition border ${
                      favoritesOnly
                        ? "border-stone-900 bg-stone-900 text-white"
                        : "border-stone-200 bg-stone-50 text-stone-600 hover:bg-stone-100"
                    }`}
                  >
                    <Heart
                      className={`w-3 h-3 ${favoritesOnly ? "fill-rose-500 text-rose-500" : ""}`}
                    />
                    Favorites
                  </button>
                  <button
                    type="button"
                    onClick={() => setSetsOnly((v) => !v)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition border ${
                      setsOnly
                        ? "border-stone-900 bg-stone-900 text-white"
                        : "border-stone-200 bg-stone-50 text-stone-600 hover:bg-stone-100"
                    }`}
                  >
                    <Layers className="w-3 h-3" />
                    Sets
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setArchivedOnly((v) => !v);
                      setDeletedItemsOnly(false);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition border ${
                      archivedOnly
                        ? "border-stone-900 bg-stone-900 text-white"
                        : "border-stone-200 bg-stone-50 text-stone-600 hover:bg-stone-100"
                    }`}
                  >
                    <Archive className="w-3 h-3" />
                    Archived
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setDeletedItemsOnly((v) => !v);
                      setArchivedOnly(false);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition border ${
                      deletedItemsOnly
                        ? "border-stone-900 bg-stone-900 text-white"
                        : "border-stone-200 bg-stone-50 text-stone-600 hover:bg-stone-100"
                    }`}
                  >
                    <Trash2 className="w-3 h-3" />
                    Deleted
                  </button>
                </div>

                <div>
                  <p className="text-xs font-medium text-stone-700 mb-2">Item</p>
                  <div className="flex flex-wrap gap-1.5">
                    {CATEGORIES.map(({ name, emoji }) => {
                      const active = categoryFilters.includes(name);
                      return (
                        <button
                          key={name}
                          onClick={() =>
                            setCategoryFilters((prev) => toggleInArray(prev, name))
                          }
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-medium transition ${
                            active
                              ? "bg-stone-900 text-white"
                              : "bg-stone-50 border border-stone-200 text-stone-600 hover:bg-stone-100"
                          }`}
                        >
                          <span>{emoji}</span>
                          <span>{name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-medium text-stone-700 mb-2">Status</p>
                  <div className="flex flex-wrap gap-1.5">
                    {ITEM_STATUS_OPTIONS.map(({ label, hex }) => {
                      const active = statusFilters.includes(label);
                      return (
                        <button
                          key={label}
                          onClick={() =>
                            setStatusFilters((prev) => toggleInArray(prev, label))
                          }
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition ${
                            active
                              ? "bg-stone-900 text-white"
                              : "bg-stone-50 border border-stone-200 text-stone-600 hover:bg-stone-100"
                          }`}
                        >
                          <ColorDot hex={hex} />
                          <span>{label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-medium text-stone-700 mb-2">Color</p>
                  <div className="flex flex-wrap gap-1.5">
                    {COLOR_FAMILY_DATA.map(({ name, shades, isMetallic }) => {
                      const active = colorFamilyFilters.includes(name);
                      return (
                        <button
                          key={name}
                          onClick={() =>
                            setColorFamilyFilters((prev) => toggleInArray(prev, name))
                          }
                          className={`inline-flex items-center gap-1.5 rounded-full pl-1.5 pr-2.5 py-1 text-xs font-medium transition border ${
                            active
                              ? "border-stone-900 bg-stone-900 text-white"
                              : "border-stone-200 bg-white text-stone-700 hover:bg-stone-50"
                          }`}
                          title={name}
                        >
                          <FabricSwatch shades={shades} isMetallic={isMetallic} size={16} />
                          <span>{name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-medium text-stone-700 mb-2">Undertone</p>
                  <div className="flex flex-wrap gap-1.5">
                    {UNDERTONE_OPTIONS.map(({ label, hex }) => {
                      const active = undertoneFilters.includes(label);
                      return (
                        <button
                          key={label}
                          onClick={() =>
                            setUndertoneFilters((prev) => toggleInArray(prev, label))
                          }
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition ${
                            active
                              ? "bg-stone-900 text-white"
                              : "bg-stone-50 border border-stone-200 text-stone-600 hover:bg-stone-100"
                          }`}
                        >
                          <ColorDot hex={hex} />
                          <span>{label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-medium text-stone-700 mb-2">Occasion</p>
                  <div className="flex flex-wrap gap-1.5">
                    {OCCASION_OPTIONS.map((tag) => {
                      const active = occasionFilters.includes(tag);
                      return (
                        <button
                          key={tag}
                          onClick={() =>
                            setOccasionFilters((prev) => toggleInArray(prev, tag))
                          }
                          className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
                            active
                              ? "bg-stone-900 text-white"
                              : "bg-stone-50 border border-stone-200 text-stone-600 hover:bg-stone-100"
                          }`}
                        >
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-medium text-stone-700 mb-2">Practicality</p>
                  <div className="flex flex-wrap gap-1.5">
                    {PRACTICALITY_OPTIONS.map((tag) => {
                      const active = occasionFilters.includes(tag);
                      return (
                        <button
                          key={tag}
                          onClick={() =>
                            setOccasionFilters((prev) => toggleInArray(prev, tag))
                          }
                          className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
                            active
                              ? "bg-stone-900 text-white"
                              : "bg-stone-50 border border-stone-200 text-stone-600 hover:bg-stone-100"
                          }`}
                        >
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </aside>

              <div className="flex-1 w-full min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <p className="text-xs text-stone-500 tabular-nums text-left">
                    {hasClosetSearchOrFilter
                      ? `${filteredAndSortedItems.length} of ${activeClosetPool.length} pieces`
                      : `${activeClosetPool.length} ${
                          activeClosetPool.length === 1 ? "piece" : "pieces"
                        }`}
                    {archivedOnly && (
                      <span className="text-stone-400"> · including archived</span>
                    )}
                    {deletedItemsOnly && (
                      <span className="text-stone-400"> · auto-deleted after 7 days</span>
                    )}
                  </p>
                  <div className="flex items-center gap-2">
                    <div className="inline-flex items-center rounded-full border border-stone-200 bg-white p-0.5">
                      <button
                        type="button"
                        onClick={() => setGridCols(3)}
                        title="3 per row"
                        aria-label="3 per row"
                        className={`p-1.5 rounded-full transition ${
                          gridCols === 3
                            ? "bg-stone-900 text-white"
                            : "text-stone-500 hover:text-stone-900"
                        }`}
                      >
                        <Columns3 className="w-3.5 h-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setGridCols(4)}
                        title="4 per row"
                        aria-label="4 per row"
                        className={`p-1.5 rounded-full transition ${
                          gridCols === 4
                            ? "bg-stone-900 text-white"
                            : "text-stone-500 hover:text-stone-900"
                        }`}
                      >
                        <LayoutGrid className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <SortDropdown
                      sortBy={closetSortBy}
                      sortDir={closetSortDir}
                      onSelectSort={(key) =>
                        handleSortSelect(
                          key,
                          closetSortBy,
                          closetSortDir,
                          setClosetSortBy,
                          setClosetSortDir
                        )
                      }
                    />
                  </div>
                </div>

                {loading ? (
                  <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center text-sm text-stone-500">
                    Loading your closet
                  </div>
                ) : filteredAndSortedItems.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center">
                    <p className="text-base font-medium mb-1">
                      {activeClosetPool.length === 0
                        ? deletedItemsOnly
                          ? "No recently deleted pieces"
                          : archivedOnly
                          ? "No archived pieces"
                          : "Your closet is ready"
                        : "No matching pieces"}
                    </p>
                    <p className="text-sm text-stone-500 mb-4">
                      {activeClosetPool.length === 0
                        ? deletedItemsOnly
                          ? "Pieces you deleted are kept for 7 days before they're permanently removed"
                          : archivedOnly
                          ? "Pieces you archive will appear here"
                          : "Add a piece to get started"
                        : "Try clearing a filter or searching a different term"}
                    </p>
                    {items.length === 0 ? (
                      <button
                        onClick={openAddPieceView}
                        className="inline-flex items-center gap-2 rounded-full bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-700"
                      >
                        <Plus className="w-4 h-4" />
                        Add your first piece
                      </button>
                    ) : (
                      <button
                        onClick={() => {
                          clearClosetFilters();
                          setSearchQuery("");
                        }}
                        className="inline-flex items-center gap-2 rounded-full border border-stone-300 bg-white px-4 py-2 text-sm font-medium text-stone-700 hover:bg-stone-50"
                      >
                        Reset filters
                      </button>
                    )}
                  </div>
                ) : (
                  <>
                    <div className={`grid ${closetGridClass} gap-3.5`}>
                      {visibleClosetItems.map((item) => {
                        const onCanvas = canvasIds.has(item.id);
                        const aes = Array.isArray(item.aesthetics) ? item.aesthetics : [];
                        const outfitCount = outfitCountByItemId[item.id] || 0;
                        const isFav = favoriteSet.has(item.id);
                        const isArchived = archivedSet.has(item.id);
                        const isDeleted = isItemDeleted(item);
                        const isChecked = selectedItemSet.has(item.id);
                        const groupSet = setByItemId[item.id];
                        const statusHex =
                          ITEM_STATUS_HEX[item.status] || BRAND_COLORS.owned;

                        return (
                          <div
                            key={item.id}
                            className={`relative h-full flex flex-col rounded-2xl border bg-white p-3 shadow-sm text-left transition ${
                              isChecked
                                ? "border-stone-900 ring-1 ring-stone-900"
                                : "border-stone-200"
                            } ${isArchived || isDeleted ? "opacity-80" : ""}`}
                          >
                            <div className="relative aspect-[4/5] w-full rounded-xl bg-stone-50 overflow-hidden flex items-center justify-center p-2">
                              <div className="absolute top-2.5 left-2.5 z-10">
                                <CardCheckbox
                                  checked={isChecked}
                                  label={`Select ${item.name}`}
                                  onChange={() =>
                                    setSelectedItemIds((prev) =>
                                      toggleInArray(prev, item.id)
                                    )
                                  }
                                />
                              </div>

                              <button
                                type="button"
                                onClick={() => setDetailItem(item)}
                                className="h-full w-full flex items-center justify-center cursor-pointer"
                              >
                                <img
                                  src={item.image_url}
                                  alt={item.name}
                                  className="h-full w-full object-contain"
                                />
                              </button>

                              {groupSet && (
                                <span
                                  title={`Set: ${groupSet.name}`}
                                  aria-label={`Set: ${groupSet.name}`}
                                  className="absolute bottom-2.5 right-2.5 z-10 inline-flex items-center justify-center h-6 w-6 rounded-full border border-white/80 bg-white/85 backdrop-blur-md text-stone-800 shadow-sm"
                                >
                                  <Layers className="w-3.5 h-3.5" />
                                </span>
                              )}
                            </div>

                            {aes.length > 0 && (
                              <div className="flex flex-wrap gap-1.5 mt-3">
                                {aes.map((a) => (
                                  <button
                                    key={a}
                                    type="button"
                                    onClick={() => {
                                      setSearchQuery(a);
                                      window.scrollTo({ top: 0, behavior: "instant" });
                                    }}
                                    title={`Filter by ${a}`}
                                    className="text-[10.5px] px-2 py-0.5 rounded-full bg-stone-100 text-stone-700 hover:bg-stone-900 hover:text-white transition"
                                  >
                                    {a}
                                  </button>
                                ))}
                              </div>
                            )}

                            <div className="mt-2 flex items-center gap-1.5 text-xs text-stone-500">
                              {outfitCount > 0 && (
                                <>
                                  <button
                                    type="button"
                                    onClick={() => {
                                      setOutfitPieceFilterId(item.id);
                                      setOutfitView("list");
                                      setActiveTab("outfits");
                                    }}
                                    className="font-medium text-stone-700 hover:text-stone-900 underline underline-offset-2 transition"
                                  >
                                    {outfitCount} {outfitCount === 1 ? "outfit" : "outfits"}
                                  </button>
                                  <span aria-hidden="true">·</span>
                                </>
                              )}
                              <span className="inline-flex items-center gap-1.5">
                                <ColorDot hex={statusHex} />
                                <span>{item.status || "Owned"}</span>
                              </span>
                            </div>

                            <div className="mt-auto pt-3 space-y-2">
                              {isDeleted ? (
                                <button
                                  type="button"
                                  onClick={() => restoreItems([item])}
                                  className="w-full rounded-lg py-1.5 text-xs font-medium bg-emerald-700 text-white hover:bg-emerald-800 transition"
                                >
                                  Restore piece
                                </button>
                              ) : (
                                <button
                                  onClick={() => {
                                    addToCanvas(item);
                                    setActiveTab("outfits");
                                    setOutfitView("style");
                                  }}
                                  className={`w-full rounded-lg py-1.5 text-xs font-medium transition ${
                                    onCanvas
                                      ? "bg-stone-100 text-stone-700 hover:bg-stone-200"
                                      : "bg-stone-900 text-white hover:bg-stone-700"
                                  }`}
                                >
                                  {onCanvas ? "View in draft" : "+ Add to look"}
                                </button>
                              )}

                              <div className="flex items-center justify-between pt-0.5 px-0.5">
                                <ActionIcon
                                  label={isDeleted ? "Restore" : "Delete"}
                                  onClick={() =>
                                    isDeleted ? restoreItems([item]) : handleDeleteItem(item)
                                  }
                                  className={
                                    isDeleted
                                      ? "text-emerald-700 hover:bg-emerald-50"
                                      : "text-stone-400 hover:text-rose-600 hover:bg-rose-50"
                                  }
                                >
                                  {isDeleted ? (
                                    <RotateCcw className="w-3.5 h-3.5" />
                                  ) : (
                                    <Trash2 className="w-3.5 h-3.5" />
                                  )}
                                </ActionIcon>

                                <ActionIcon
                                  label={isArchived ? "Unarchive" : "Archive"}
                                  onClick={() => toggleArchive(item)}
                                  className={
                                    isArchived
                                      ? "text-amber-700 bg-amber-50"
                                      : "text-stone-400 hover:text-stone-900 hover:bg-stone-100"
                                  }
                                >
                                  <Archive className="w-3.5 h-3.5" />
                                </ActionIcon>

                                <ActionIcon
                                  label={isFav ? "Unfavorite" : "Favorite"}
                                  onClick={() => toggleFavorite(item.id)}
                                  className={
                                    isFav
                                      ? "text-rose-500 bg-rose-50"
                                      : "text-stone-400 hover:text-rose-500 hover:bg-rose-50"
                                  }
                                >
                                  <Heart
                                    className={`w-3.5 h-3.5 ${
                                      isFav ? "fill-rose-500" : ""
                                    }`}
                                  />
                                </ActionIcon>

                                <ActionIcon
                                  label="Details"
                                  onClick={() => setDetailItem(item)}
                                  className="text-stone-400 hover:text-stone-900 hover:bg-stone-100"
                                >
                                  <Eye className="w-3.5 h-3.5" />
                                </ActionIcon>

                                <ActionIcon
                                  label="Edit"
                                  onClick={() => openEditPieceView(item)}
                                  className="text-stone-400 hover:text-stone-900 hover:bg-stone-100"
                                >
                                  <Pencil className="w-3.5 h-3.5" />
                                </ActionIcon>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>

                    {visibleCount < filteredAndSortedItems.length && (
                      <div
                        ref={loadMoreSentinelRef}
                        className="h-10 w-full"
                        aria-hidden="true"
                      />
                    )}
                  </>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ADD / EDIT PIECE + DRAG-AND-DROP BULK UPLOAD QUEUE */}
        {activeTab === "closet" && isAddingPiece && (
          <div className="text-left w-full">
            <div className="flex items-center justify-between mb-4">
              <button
                type="button"
                onClick={exitQueueToCloset}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900 transition"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to closet
              </button>
            </div>

            {uploadQueue.length > 0 && (
              <div className="mb-4 rounded-2xl border border-stone-200 bg-white p-3 shadow-sm">
                <div className="flex flex-wrap items-center justify-between gap-2 mb-2 text-xs">
                  <span className="font-medium text-stone-700 tabular-nums">
                    Upload queue · {queueIndex + 1} of {uploadQueue.length}
                  </span>

                  <div className="flex flex-wrap items-center gap-1.5">
                    {uploadQueue.length > 1 && (
                      <>
                        <button
                          type="button"
                          disabled={queueIndex === 0}
                          onClick={() => selectQueueIndex(queueIndex - 1)}
                          className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1 font-medium text-stone-700 hover:bg-stone-50 disabled:opacity-40"
                        >
                          <ArrowLeft className="w-3.5 h-3.5" />
                          Previous
                        </button>
                        <button
                          type="button"
                          onClick={handleSkipQueueItem}
                          className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-stone-50 px-2.5 py-1 font-medium text-stone-700 hover:bg-stone-100"
                        >
                          <SkipForward className="w-3.5 h-3.5" />
                          Skip
                        </button>
                        <button
                          type="button"
                          disabled={queueIndex >= uploadQueue.length - 1}
                          onClick={() => selectQueueIndex(queueIndex + 1)}
                          className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1 font-medium text-stone-700 hover:bg-stone-50 disabled:opacity-40"
                        >
                          Next
                          <ArrowRight className="w-3.5 h-3.5" />
                        </button>
                      </>
                    )}
                    {skippedEntries.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setShowReviewSkippedPrompt(true)}
                        className="rounded-full bg-amber-600 text-white px-3 py-1 font-medium hover:bg-amber-700"
                      >
                        Review skipped ({skippedEntries.length})
                      </button>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2 overflow-x-auto no-scrollbar pb-1">
                  {uploadQueue.map((entry, idx) => {
                    const active = idx === queueIndex;
                    return (
                      <button
                        key={entry.id}
                        type="button"
                        onClick={() => selectQueueIndex(idx)}
                        className={`relative shrink-0 h-14 w-14 rounded-xl border overflow-hidden bg-stone-50 flex items-center justify-center transition ${
                          active
                            ? "border-stone-900 ring-2 ring-stone-900"
                            : "border-stone-200"
                        }`}
                        title={`${entry.fileName} (${entry.status})`}
                      >
                        {entry.form.image_url ? (
                          <img
                            src={entry.form.image_url}
                            alt={entry.fileName}
                            className="h-full w-full object-contain p-1"
                          />
                        ) : (
                          <span className="text-[10px] text-stone-400">
                            {entry.analysisState === "running" ? "…" : idx + 1}
                          </span>
                        )}
                        <span
                          className="absolute bottom-1 right-1 h-2.5 w-2.5 rounded-full border border-white"
                          style={{
                            backgroundColor:
                              entry.status === "saved"
                                ? BRAND_COLORS.owned
                                : entry.status === "skipped"
                                ? BRAND_COLORS.purchased
                                : entry.analysisState === "done"
                                ? "#38bdf8"
                                : "#a8a29e",
                          }}
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}

            <form
              onSubmit={handleSaveItem}
              className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 shadow-sm"
            >
              <div className="flex items-center gap-2 mb-5">
                <Plus className="w-5 h-5 text-stone-500" />
                <h2 className="text-lg font-semibold">
                  {editingItemId ? "Edit piece" : "Add a piece"}
                </h2>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:items-stretch">
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDraggingFiles(true);
                  }}
                  onDragLeave={() => setIsDraggingFiles(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDraggingFiles(false);
                    processFilesIntoQueue(e.dataTransfer.files);
                  }}
                  className={`lg:col-span-5 flex flex-col gap-3 rounded-xl border p-4 transition ${
                    isDraggingFiles
                      ? "border-stone-900 bg-stone-100"
                      : "border-stone-200 bg-stone-50"
                  }`}
                >
                  <label className="block text-left text-xs font-medium text-stone-700">
                    Photo *
                  </label>

                  <div className="relative flex-1 rounded-xl border border-dashed border-stone-300 bg-white p-4 flex flex-col items-center justify-center min-h-[260px]">
                    {itemForm.image_url ? (
                      <>
                        <button
                          type="button"
                          onClick={handleRemovePhoto}
                          className="absolute top-2.5 right-2.5 rounded-full bg-white/95 border border-stone-200 p-1.5 text-stone-500 shadow-sm hover:text-rose-600 hover:border-rose-200 transition"
                          title="Remove photo"
                          aria-label="Remove photo"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>

                        <img
                          src={itemForm.image_url}
                          alt="Preview"
                          className="max-h-72 w-auto object-contain"
                        />

                        <button
                          type="button"
                          onClick={handleRemoveBackgroundNow}
                          disabled={uploading || analyzing || hasBgRemoved(itemForm.image_url)}
                          className="mt-3 w-full rounded-lg border border-stone-300 bg-stone-50 px-3 py-2 text-xs font-medium text-stone-800 hover:bg-stone-100 disabled:opacity-50 transition"
                        >
                          {hasBgRemoved(itemForm.image_url)
                            ? "Background removed"
                            : "Remove background"}
                        </button>

                        <div className="mt-2.5 w-full text-center space-y-2">
                          {analyzing && !editingItemId ? (
                            <span className="inline-flex items-center gap-1.5 text-xs text-stone-600 font-medium">
                              <Sparkles className="w-3.5 h-3.5 animate-pulse" />
                              Analyzing photo
                            </span>
                          ) : autofillError && !editingItemId ? (
                            <div className="rounded-lg border border-amber-200 bg-amber-50 px-3 py-2.5 text-left space-y-2">
                              <p className="text-xs font-medium text-amber-900">
                                Photo uploaded, but autofill couldn't finish
                              </p>
                              <p className="text-[11px] text-amber-800/90 leading-snug break-words">
                                {autofillError}
                              </p>
                              <button
                                type="button"
                                onClick={() => runAutoFill(itemForm.image_url)}
                                className="inline-flex items-center gap-1.5 rounded-md bg-stone-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-stone-700 transition"
                              >
                                <RefreshCw className="w-3 h-3" />
                                Retry autofill
                              </button>
                            </div>
                          ) : (
                            <span className="text-xs text-emerald-700 font-medium">
                              Photo ready ✓
                            </span>
                          )}
                        </div>
                      </>
                    ) : (
                      <div className="text-center text-xs text-stone-400 space-y-1">
                        <ImageIcon className="w-7 h-7 mx-auto text-stone-300" />
                        <p>Drag and drop up to 30 photos here</p>
                      </div>
                    )}
                  </div>

                  <label className="w-full inline-flex items-center justify-center gap-2 cursor-pointer rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm font-medium text-stone-800 hover:bg-stone-100 transition">
                    <Upload className="w-4 h-4" />
                    {uploading
                      ? "Uploading photo"
                      : analyzing
                      ? "Autofilling details"
                      : editingItemId
                      ? "Replace photo"
                      : "Upload photo(s)"}
                    <input
                      type="file"
                      accept="image/*"
                      multiple={!editingItemId}
                      className="hidden"
                      disabled={uploading || analyzing}
                      onChange={(e) => processFilesIntoQueue(e.target.files)}
                    />
                  </label>

                  <input
                    type="url"
                    placeholder="Or paste photo URL from the web"
                    value={itemForm.image_url}
                    onChange={(e) => {
                      setItemForm({ ...itemForm, image_url: e.target.value });
                      setAutofillError("");
                      setFormError("");
                    }}
                    className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs"
                  />
                </div>

                {/* Right Form Section */}
                <div className="lg:col-span-7 space-y-4">
                  {/* 1. Piece name */}
                  <div>
                    <label className="block text-left text-xs font-medium text-stone-600 mb-1">
                      Piece name *
                    </label>
                    <input
                      required
                      type="text"
                      placeholder="e.g., Silver metallic pleated mini skirt"
                      value={itemForm.name}
                      onChange={(e) => {
                        setItemForm({ ...itemForm, name: e.target.value });
                        setDuplicateWarningDismissed(false);
                      }}
                      className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:border-stone-900"
                    />
                  </div>

                  {/* 2. Category + Aesthetics (side-by-side, Aesthetics required) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 items-start">
                    <div>
                      <label className="block text-left text-xs font-medium text-stone-600 mb-1">
                        Category *
                      </label>
                      <select
                        required
                        value={itemForm.category}
                        onChange={(e) =>
                          setItemForm({ ...itemForm, category: e.target.value })
                        }
                        className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
                      >
                        <option value="">Select category</option>
                        {CATEGORIES.map((c) => (
                          <option key={c.name} value={c.name}>
                            {c.emoji} {c.name}
                          </option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-left text-xs font-medium text-stone-600 mb-1">
                        Aesthetics *
                      </label>
                      <input
                        type="text"
                        placeholder="Type an aesthetic and press enter"
                        value={aestheticDraft}
                        onChange={(e) => setAestheticDraft(e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === "Enter") {
                            e.preventDefault();
                            addAestheticTag(aestheticDraft);
                          }
                        }}
                        className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                      />
                      {itemForm.aesthetics.length > 0 && (
                        <div className="flex flex-wrap gap-1.5 mt-2">
                          {itemForm.aesthetics.map((tag) => (
                            <span
                              key={tag}
                              className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-2.5 py-1 text-xs font-medium text-stone-700"
                            >
                              {tag}
                              <button
                                type="button"
                                onClick={() => removeAestheticTag(tag)}
                                className="text-stone-400 hover:text-stone-700"
                                aria-label={`Remove ${tag}`}
                              >
                                <X className="w-3 h-3" />
                              </button>
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* 3. Color / Color name / Undertone */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="block text-left text-xs font-medium text-stone-600 mb-1">
                        Color *
                      </label>
                      <select
                        required
                        value={itemForm.color_family}
                        onChange={(e) =>
                          setItemForm({ ...itemForm, color_family: e.target.value })
                        }
                        className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
                      >
                        <option value="">Select color</option>
                        {COLOR_FAMILY_DATA.map(({ name }) => (
                          <option key={name} value={name}>
                            {name}
                          </option>
                        ))}
                      </select>
                    </div>
                    <div>
                      <label className="block text-left text-xs font-medium text-stone-600 mb-1">
                        Color name
                      </label>
                      <input
                        type="text"
                        placeholder="e.g., Blush pink, espresso"
                        value={itemForm.color_name}
                        onChange={(e) =>
                          setItemForm({ ...itemForm, color_name: e.target.value })
                        }
                        className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                      />
                    </div>
                    <div>
                      <label className="block text-left text-xs font-medium text-stone-600 mb-1">
                        Undertone
                      </label>
                      <select
                        value={itemForm.undertone}
                        onChange={(e) =>
                          setItemForm({ ...itemForm, undertone: e.target.value })
                        }
                        className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
                      >
                        <option value="">Select undertone</option>
                        <option value="Cool">Cool</option>
                        <option value="Warm">Warm</option>
                        <option value="Neutral">Neutral</option>
                      </select>
                    </div>
                  </div>

                  {/* 4. Occasion + Practicality (side-by-side) */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-start">
                    <div>
                      <label className="block text-left text-xs font-medium text-stone-600 mb-1.5">
                        Occasion
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {OCCASION_OPTIONS.map((tag) => {
                          const selected = itemForm.occasions.includes(tag);
                          return (
                            <button
                              key={tag}
                              type="button"
                              onClick={() => toggleItemOccasion(tag)}
                              className={`rounded-full px-2.5 py-1 text-xs font-medium border transition ${
                                selected
                                  ? "border-stone-900 bg-stone-900 text-white"
                                  : "border-stone-200 bg-stone-50 text-stone-600 hover:bg-stone-100"
                              }`}
                            >
                              {tag}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    <div>
                      <label className="block text-left text-xs font-medium text-stone-600 mb-1.5">
                        Practicality
                      </label>
                      <div className="flex flex-wrap gap-1.5">
                        {PRACTICALITY_OPTIONS.map((tag) => {
                          const selected = itemForm.occasions.includes(tag);
                          return (
                            <button
                              key={tag}
                              type="button"
                              onClick={() => toggleItemOccasion(tag)}
                              className={`rounded-full px-2.5 py-1 text-xs font-medium border transition ${
                                selected
                                  ? "border-stone-900 bg-stone-900 text-white"
                                  : "border-stone-200 bg-stone-50 text-stone-600 hover:bg-stone-100"
                              }`}
                            >
                              {tag}
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>

                  {/* 5. Store + Thrifted (side-by-side) */}
                  <div className="grid grid-cols-1 sm:grid-cols-[1fr_auto] gap-3 items-end">
                    <div>
                      <label className="block text-left text-xs font-medium text-stone-600 mb-1">
                        Store
                      </label>
                      <input
                        list="closet-store-suggestions"
                        type="text"
                        placeholder="e.g., Goodwill, Depop, Zara"
                        value={itemForm.source || ""}
                        onChange={(e) =>
                          setItemForm({ ...itemForm, source: e.target.value })
                        }
                        className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:border-stone-900"
                      />
                      <datalist id="closet-store-suggestions">
                        {existingStoreSuggestions.map((store) => (
                          <option key={store} value={store} />
                        ))}
                      </datalist>
                    </div>

                    <label className="inline-flex items-center gap-2 rounded-lg border border-stone-200 bg-stone-50 px-3.5 py-2 text-xs font-medium text-stone-800 cursor-pointer select-none h-[38px]">
                      <input
                        type="checkbox"
                        checked={Boolean(itemForm.is_thrifted)}
                        onChange={(e) =>
                          setItemForm({ ...itemForm, is_thrifted: e.target.checked })
                        }
                        className="h-4 w-4 accent-stone-900 rounded"
                      />
                      Thrifted
                    </label>
                  </div>

                  {/* 6. Status */}
                  <div>
                    <label className="block text-left text-xs font-medium text-stone-600 mb-1.5">
                      Status *
                    </label>
                    <div className="grid grid-cols-3 gap-2">
                      {ITEM_STATUS_OPTIONS.map(({ label, emoji }) => {
                        const active = itemForm.status === label;
                        return (
                          <button
                            key={label}
                            type="button"
                            onClick={() => setItemForm({ ...itemForm, status: label })}
                            className={`flex items-center justify-center gap-2 rounded-xl border px-3 py-2.5 text-xs font-semibold transition ${
                              active
                                ? "border-stone-900 bg-stone-900 text-white shadow-sm"
                                : "border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100"
                            }`}
                          >
                            <span>{emoji}</span>
                            <span>{label}</span>
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {duplicateMatch && !duplicateWarningDismissed && (
                    <div className="rounded-xl border border-amber-300 bg-amber-50 px-3.5 py-2.5 text-xs text-amber-900 flex items-center justify-between gap-3">
                      <div className="flex items-start gap-2">
                        <AlertTriangle
                          className="w-4 h-4 shrink-0 mt-0.5"
                          style={{ color: BRAND_COLORS.warmAlert }}
                        />
                        <span>
                          Possible {duplicateMatch.kind} duplicate:{" "}
                          <strong>"{duplicateMatch.matchName}"</strong> already in{" "}
                          {duplicateMatch.source}
                        </span>
                      </div>
                      <button
                        type="button"
                        onClick={() => setDuplicateWarningDismissed(true)}
                        className="shrink-0 rounded-md border border-amber-400 bg-white px-2.5 py-1 font-medium text-amber-900 hover:bg-amber-100"
                      >
                        Add anyway
                      </button>
                    </div>
                  )}

                  {formError && (
                    <div className="rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800 text-left">
                      <strong>Couldn't save:</strong> {formError}
                    </div>
                  )}

                  <div className="pt-1">
                    <button
                      type="submit"
                      disabled={savingItem || uploading}
                      className="w-full rounded-lg bg-stone-900 px-6 py-2.5 text-sm font-medium text-white hover:bg-stone-700 disabled:bg-stone-300"
                    >
                      {savingItem
                        ? editingItemId
                          ? "Saving changes"
                          : "Adding to closet"
                        : uploading
                        ? "Uploading photo"
                        : editingItemId
                        ? "Save changes"
                        : uploadQueue.length > 0
                        ? "Save and next"
                        : "Add to closet"}
                    </button>
                  </div>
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
                <input
                  type="text"
                  placeholder="Search outfits by name, color, or aesthetic"
                  value={outfitSearch}
                  onChange={(e) => setOutfitSearch(e.target.value)}
                  className="w-full rounded-full border border-stone-300 bg-white pl-9 pr-9 py-2 text-sm focus:outline-none focus:border-stone-900"
                />
                {outfitSearch && (
                  <button
                    type="button"
                    onClick={() => setOutfitSearch("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <button
                onClick={() => setOutfitView("style")}
                className="shrink-0 inline-flex items-center justify-center gap-2 rounded-full bg-stone-900 px-5 py-2 text-sm font-medium text-white hover:bg-stone-700"
              >
                <Sparkles className="w-4 h-4" />
                Style a look
              </button>
            </div>

            {filteredByPieceItem && (
              <div className="mb-4 flex items-center justify-between gap-3 rounded-xl border border-stone-200 bg-white px-4 py-2.5 text-xs">
                <div className="flex items-center gap-2.5 min-w-0">
                  <img
                    src={filteredByPieceItem.image_url}
                    alt={filteredByPieceItem.name}
                    className="h-8 w-8 rounded-md object-contain bg-stone-50 border border-stone-100 shrink-0"
                  />
                  <span className="truncate text-stone-700">
                    Showing outfits featuring{" "}
                    <strong className="text-stone-900">{filteredByPieceItem.name}</strong>
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setOutfitPieceFilterId(null)}
                  className="shrink-0 inline-flex items-center gap-1 rounded-full border border-stone-200 bg-stone-50 px-2.5 py-1 font-medium text-stone-600 hover:bg-stone-100"
                >
                  <X className="w-3 h-3" />
                  Clear
                </button>
              </div>
            )}

            <div className="flex flex-col lg:flex-row gap-4 items-start w-full">
              <aside className="w-full lg:w-64 shrink-0 rounded-2xl border border-stone-200 bg-white p-4 shadow-sm text-left lg:sticky lg:top-20 lg:max-h-[calc(100vh-6rem)] lg:overflow-y-auto no-scrollbar space-y-5">
                <div className="flex items-center justify-between">
                  <h2 className="text-xs font-semibold uppercase tracking-wider text-stone-500">
                    Filters
                  </h2>
                  {hasActiveOutfitFilters && (
                    <button
                      type="button"
                      onClick={clearOutfitFilters}
                      className="text-xs font-medium text-stone-600 hover:text-stone-900 underline"
                    >
                      Clear all
                    </button>
                  )}
                </div>

                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => setOutfitFavoritesOnly((v) => !v)}
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition border ${
                      outfitFavoritesOnly
                        ? "border-stone-900 bg-stone-900 text-white"
                        : "border-stone-200 bg-stone-50 text-stone-600 hover:bg-stone-100"
                    }`}
                  >
                    <Heart
                      className={`w-3 h-3 ${
                        outfitFavoritesOnly ? "fill-rose-500 text-rose-500" : ""
                      }`}
                    />
                    Favorites
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOutfitArchivedOnly((v) => !v);
                      setOutfitDeletedOnly(false);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition border ${
                      outfitArchivedOnly
                        ? "border-stone-900 bg-stone-900 text-white"
                        : "border-stone-200 bg-stone-50 text-stone-600 hover:bg-stone-100"
                    }`}
                  >
                    <Archive className="w-3 h-3" />
                    Archived
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setOutfitDeletedOnly((v) => !v);
                      setOutfitArchivedOnly(false);
                    }}
                    className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition border ${
                      outfitDeletedOnly
                        ? "border-stone-900 bg-stone-900 text-white"
                        : "border-stone-200 bg-stone-50 text-stone-600 hover:bg-stone-100"
                    }`}
                  >
                    <Trash2 className="w-3 h-3" />
                    Deleted
                  </button>
                </div>

                <div>
                  <p className="text-xs font-medium text-stone-700 mb-2">Status</p>
                  <div className="flex flex-wrap gap-1.5">
                    {OUTFIT_STATUS_OPTIONS.map(({ label, hex }) => {
                      const active = outfitStatusFilters.includes(label);
                      return (
                        <button
                          key={label}
                          onClick={() =>
                            setOutfitStatusFilters((prev) => toggleInArray(prev, label))
                          }
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition ${
                            active
                              ? "bg-stone-900 text-white"
                              : "bg-stone-50 border border-stone-200 text-stone-600 hover:bg-stone-100"
                          }`}
                        >
                          <ColorDot hex={hex} />
                          <span>{label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-medium text-stone-700 mb-2">Color</p>
                  <div className="flex flex-wrap gap-1.5">
                    {COLOR_FAMILY_DATA.map(({ name, shades, isMetallic }) => {
                      const active = outfitColorFilters.includes(name);
                      return (
                        <button
                          key={name}
                          onClick={() =>
                            setOutfitColorFilters((prev) => toggleInArray(prev, name))
                          }
                          className={`inline-flex items-center gap-1.5 rounded-full pl-1.5 pr-2.5 py-1 text-xs font-medium transition border ${
                            active
                              ? "border-stone-900 bg-stone-900 text-white"
                              : "border-stone-200 bg-white text-stone-700 hover:bg-stone-50"
                          }`}
                        >
                          <FabricSwatch shades={shades} isMetallic={isMetallic} size={16} />
                          <span>{name}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-medium text-stone-700 mb-2">Undertone</p>
                  <div className="flex flex-wrap gap-1.5">
                    {UNDERTONE_OPTIONS.map(({ label, hex }) => {
                      const active = outfitUndertoneFilters.includes(label);
                      return (
                        <button
                          key={label}
                          onClick={() =>
                            setOutfitUndertoneFilters((prev) => toggleInArray(prev, label))
                          }
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition ${
                            active
                              ? "bg-stone-900 text-white"
                              : "bg-stone-50 border border-stone-200 text-stone-600 hover:bg-stone-100"
                          }`}
                        >
                          <ColorDot hex={hex} />
                          <span>{label}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {availableOutfitAesthetics.length > 0 && (
                  <div>
                    <p className="text-xs font-medium text-stone-700 mb-2">Aesthetic</p>
                    <div className="flex flex-wrap gap-1.5">
                      {availableOutfitAesthetics.map((aes) => {
                        const active = outfitAestheticFilters.includes(aes);
                        return (
                          <button
                            key={aes}
                            onClick={() =>
                              setOutfitAestheticFilters((prev) =>
                                toggleInArray(prev, aes)
                              )
                            }
                            className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
                              active
                                ? "bg-stone-900 text-white"
                                : "bg-stone-50 border border-stone-200 text-stone-600 hover:bg-stone-100"
                            }`}
                          >
                            {aes}
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <div>
                  <p className="text-xs font-medium text-stone-700 mb-2">Occasion</p>
                  <div className="flex flex-wrap gap-1.5">
                    {OCCASION_OPTIONS.map((tag) => {
                      const active = outfitOccasionFilters.includes(tag);
                      return (
                        <button
                          key={tag}
                          onClick={() =>
                            setOutfitOccasionFilters((prev) => toggleInArray(prev, tag))
                          }
                          className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
                            active
                              ? "bg-stone-900 text-white"
                              : "bg-stone-50 border border-stone-200 text-stone-600 hover:bg-stone-100"
                          }`}
                        >
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-medium text-stone-700 mb-2">Practicality</p>
                  <div className="flex flex-wrap gap-1.5">
                    {PRACTICALITY_OPTIONS.map((tag) => {
                      const active = outfitOccasionFilters.includes(tag);
                      return (
                        <button
                          key={tag}
                          onClick={() =>
                            setOutfitOccasionFilters((prev) => toggleInArray(prev, tag))
                          }
                          className={`rounded-full px-2.5 py-1 text-xs font-medium transition ${
                            active
                              ? "bg-stone-900 text-white"
                              : "bg-stone-50 border border-stone-200 text-stone-600 hover:bg-stone-100"
                          }`}
                        >
                          {tag}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </aside>

              <div className="flex-1 w-full min-w-0">
                <div className="flex items-center justify-between gap-3 mb-3">
                  <p className="text-xs text-stone-500 tabular-nums text-left">
                    {hasOutfitSearchOrFilter
                      ? `${filteredAndSortedOutfits.length} of ${activeOutfitPool.length} outfits`
                      : `${activeOutfitPool.length} ${
                          activeOutfitPool.length === 1 ? "outfit" : "outfits"
                        }`}
                    {outfitDeletedOnly && (
                      <span className="text-stone-400"> · auto-deleted after 7 days</span>
                    )}
                  </p>
                  <SortDropdown
                    sortBy={outfitSortBy}
                    sortDir={outfitSortDir}
                    onSelectSort={(key) =>
                      handleSortSelect(
                        key,
                        outfitSortBy,
                        outfitSortDir,
                        setOutfitSortBy,
                        setOutfitSortDir
                      )
                    }
                  />
                </div>

                {filteredAndSortedOutfits.length === 0 ? (
                  <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center">
                    <Shirt className="w-8 h-8 text-stone-300 mx-auto mb-3" />
                    <h2 className="text-lg font-medium mb-1">
                      {outfitDeletedOnly
                        ? "No recently deleted outfits"
                        : activeOutfitPool.length === 0
                        ? "No saved outfits yet"
                        : "No matching outfits"}
                    </h2>
                    <p className="text-sm text-stone-500 max-w-md mx-auto mb-4">
                      {outfitDeletedOnly
                        ? "Outfits you deleted are kept for 7 days before they're permanently removed"
                        : activeOutfitPool.length === 0
                        ? "Save your first outfit to see it here"
                        : "Try clearing a filter or searching a different name, color, or aesthetic"}
                    </p>
                    {outfits.length === 0 && (
                      <button
                        onClick={() => setOutfitView("style")}
                        className="inline-flex items-center gap-2 rounded-full bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-700"
                      >
                        <Sparkles className="w-4 h-4" />
                        Style a look
                      </button>
                    )}
                  </div>
                ) : (
                  <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-3.5">
                    {filteredAndSortedOutfits.map((outfit) => {
                      const linkedPieces = (outfit.outfit_items || [])
                        .map((link) => itemsById[link.item_id])
                        .filter(Boolean);
                      const itemCount = linkedPieces.length;
                      const displayStatus =
                        outfit.status === "Complete" ? "Completed" : outfit.status;
                      const statusHex = OUTFIT_STATUS_HEX[displayStatus] || "#a8a29e";
                      const isDeleted = isOutfitDeleted(outfit);
                      const isChecked = selectedOutfitSet.has(outfit.id);

                      return (
                        <div
                          key={outfit.id}
                          className={`h-full rounded-2xl border bg-white p-5 shadow-sm text-left flex flex-col gap-3 transition ${
                            isChecked
                              ? "border-stone-900 ring-1 ring-stone-900"
                              : "border-stone-200"
                          }`}
                        >
                          <div>
                            <div className="flex items-center justify-between gap-2 mb-2">
                              <div className="flex items-center gap-2">
                                <CardCheckbox
                                  checked={isChecked}
                                  label={`Select ${outfit.name}`}
                                  onChange={() =>
                                    setSelectedOutfitIds((prev) =>
                                      toggleInArray(prev, outfit.id)
                                    )
                                  }
                                />
                                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-stone-700">
                                  <span>
                                    {itemCount} {itemCount === 1 ? "piece" : "pieces"}
                                  </span>
                                  <span aria-hidden="true">·</span>
                                  <ColorDot hex={statusHex} />
                                  <span>{displayStatus}</span>
                                </span>
                              </div>

                              <div className="flex items-center gap-0.5">
                                {isDeleted ? (
                                  <ActionIcon
                                    label="Restore"
                                    onClick={() => restoreOutfits([outfit])}
                                    className="text-emerald-700 hover:bg-emerald-50"
                                  >
                                    <RotateCcw className="w-3.5 h-3.5" />
                                  </ActionIcon>
                                ) : (
                                  <>
                                    <ActionIcon
                                      label="Duplicate"
                                      onClick={() => handleDuplicateOutfit(outfit)}
                                      className="text-stone-400 hover:text-stone-900 hover:bg-stone-100"
                                    >
                                      <Copy className="w-3.5 h-3.5" />
                                    </ActionIcon>
                                    <ActionIcon
                                      label="Edit"
                                      onClick={() => openEditOutfitModal(outfit)}
                                      className="text-stone-400 hover:text-stone-900 hover:bg-stone-100"
                                    >
                                      <Pencil className="w-3.5 h-3.5" />
                                    </ActionIcon>
                                    <ActionIcon
                                      label="Delete"
                                      onClick={() => handleDeleteOutfit(outfit)}
                                      className="text-stone-400 hover:text-rose-600 hover:bg-rose-50"
                                    >
                                      <Trash2 className="w-3.5 h-3.5" />
                                    </ActionIcon>
                                  </>
                                )}
                              </div>
                            </div>

                            <h3 className="text-base font-medium">{outfit.name}</h3>

                            <div className="flex flex-wrap gap-1 mt-2">
                              {(outfit.aesthetics || []).map((a) => (
                                <span
                                  key={a}
                                  className="text-[10.5px] px-2 py-0.5 rounded-full bg-stone-100 text-stone-700"
                                >
                                  {a}
                                </span>
                              ))}
                            </div>
                          </div>

                          {linkedPieces.length > 0 && (
                            <div className="mt-auto flex items-center gap-2 overflow-x-auto no-scrollbar pt-2 border-t border-stone-100">
                              {linkedPieces.map((piece) => (
                                <div
                                  key={piece.id}
                                  title={piece.name}
                                  className="h-12 w-12 shrink-0 rounded-lg border border-stone-200 bg-stone-50 flex items-center justify-center overflow-hidden p-0.5"
                                >
                                  {piece.image_url ? (
                                    <img
                                      src={piece.image_url}
                                      alt={piece.name}
                                      className="h-full w-full object-contain"
                                    />
                                  ) : (
                                    <span className="text-[9px] text-stone-400 text-center leading-tight px-0.5 truncate">
                                      {piece.category || "Piece"}
                                    </span>
                                  )}
                                </div>
                              ))}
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
            <button
              type="button"
              onClick={() => setOutfitView("style")}
              className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900 transition"
            >
              <ArrowLeft className="w-4 h-4" />
              Back to style a look
            </button>

            {refQueue.length > 1 && (
              <div className="rounded-2xl border border-stone-200 bg-white p-3 shadow-sm flex flex-wrap items-center justify-between gap-2 text-xs">
                <span className="font-medium text-stone-700 tabular-nums">
                  Reference queue · {refQueueIndex + 1} of {refQueue.length}
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    disabled={refQueueIndex === 0}
                    onClick={() => {
                      const nextIdx = Math.max(0, refQueueIndex - 1);
                      setRefQueueIndex(nextIdx);
                      if (refQueue[nextIdx]?.file) {
                        handleRefFileUpload(refQueue[nextIdx].file);
                      }
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1 font-medium text-stone-700 hover:bg-stone-50 disabled:opacity-40"
                  >
                    <ArrowLeft className="w-3.5 h-3.5" />
                    Previous
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      const nextIdx = Math.min(refQueue.length - 1, refQueueIndex + 1);
                      setRefQueueIndex(nextIdx);
                      if (refQueue[nextIdx]?.file) {
                        handleRefFileUpload(refQueue[nextIdx].file);
                      }
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-stone-50 px-2.5 py-1 font-medium text-stone-700 hover:bg-stone-100"
                  >
                    <SkipForward className="w-3.5 h-3.5" />
                    Skip
                  </button>
                  <button
                    type="button"
                    disabled={refQueueIndex >= refQueue.length - 1}
                    onClick={() => {
                      const nextIdx = Math.min(refQueue.length - 1, refQueueIndex + 1);
                      setRefQueueIndex(nextIdx);
                      if (refQueue[nextIdx]?.file) {
                        handleRefFileUpload(refQueue[nextIdx].file);
                      }
                    }}
                    className="inline-flex items-center gap-1 rounded-lg border border-stone-300 bg-white px-2.5 py-1 font-medium text-stone-700 hover:bg-stone-50 disabled:opacity-40"
                  >
                    Next
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            )}

            <div className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
              <h2 className="text-xl font-semibold text-stone-900">Translate a look</h2>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* Left: Reference photo dropzone */}
                <div
                  onDragOver={(e) => {
                    e.preventDefault();
                    setIsDraggingRefFiles(true);
                  }}
                  onDragLeave={() => setIsDraggingRefFiles(false)}
                  onDrop={(e) => {
                    e.preventDefault();
                    setIsDraggingRefFiles(false);
                    processRefFiles(e.dataTransfer.files);
                  }}
                  className={`lg:col-span-6 space-y-3 rounded-xl border p-4 transition ${
                    isDraggingRefFiles
                      ? "border-stone-900 bg-stone-100"
                      : "border-stone-200 bg-stone-50"
                  }`}
                >
                  <label className="block text-xs font-medium text-stone-700">
                    Reference outfit
                  </label>
                  <div className="relative rounded-xl border border-dashed border-stone-300 bg-white p-4 flex flex-col items-center justify-center min-h-[260px]">
                    {activeRefImage ? (
                      <>
                        <button
                          type="button"
                          onClick={clearReferenceImage}
                          title="Remove reference outfit"
                          aria-label="Remove reference outfit"
                          className="absolute top-2.5 right-2.5 rounded-full bg-white/95 border border-stone-200 p-1.5 text-stone-500 shadow-sm hover:text-rose-600 hover:border-rose-200 transition"
                        >
                          <X className="w-3.5 h-3.5" />
                        </button>
                        <img
                          src={activeRefImage}
                          alt="Reference outfit"
                          className="max-h-60 w-auto object-contain rounded-lg"
                        />
                      </>
                    ) : (
                      <div className="text-center text-xs text-stone-400 space-y-1">
                        <ImageIcon className="w-7 h-7 mx-auto text-stone-300" />
                        <p>Drag and drop up to 30 photos here</p>
                      </div>
                    )}
                  </div>

                  <label className="w-full inline-flex items-center justify-center gap-2 cursor-pointer rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm font-medium text-stone-800 hover:bg-stone-100 transition">
                    <Upload className="w-4 h-4" />
                    Upload reference photo(s)
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      className="hidden"
                      onChange={(e) => processRefFiles(e.target.files)}
                    />
                  </label>

                  <input
                    type="url"
                    placeholder="Or paste photo URL from the web"
                    value={refUrl}
                    onChange={(e) => setRefUrl(e.target.value)}
                    className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs"
                  />

                  {translateError && (
                    <p className="text-xs text-rose-700 bg-rose-50 border border-rose-200 rounded-lg px-3 py-2">
                      {translateError}
                    </p>
                  )}

                  <button
                    type="button"
                    disabled={translatingRef || !activeRefImage}
                    onClick={handleAnalyzeReferenceLook}
                    className="w-full rounded-lg bg-stone-900 py-2.5 text-sm font-medium text-white hover:bg-stone-700 disabled:bg-stone-300"
                  >
                    {translatingRef ? "Analyzing photo…" : "Find matches"}
                  </button>
                </div>

                {/* Right: Analysis staging panel (aesthetic, seasons, checkable closet matches) */}
                <div className="lg:col-span-6 rounded-xl border border-stone-200 bg-stone-50 p-4 space-y-4">
                  <h3 className="text-sm font-semibold text-stone-900">
                    Matched pieces and analysis
                  </h3>

                  {!refAnalysisResult ? (
                    <p className="text-xs text-stone-500">
                      Upload a reference photo and select <strong>Find matches</strong> to preview the inferred aesthetic, seasons and closet matches before opening the board.
                    </p>
                  ) : (
                    <>
                      <div className="flex flex-wrap items-center gap-2 text-xs">
                        <span className="rounded-full bg-stone-900 text-white px-2.5 py-0.5 font-medium">
                          {refAnalysisResult.aesthetic}
                        </span>
                        {(refAnalysisResult.seasons || []).map((season) => (
                          <span
                            key={season}
                            className="rounded-full bg-white border border-stone-200 px-2.5 py-0.5 font-medium text-stone-700"
                          >
                            {season}
                          </span>
                        ))}
                      </div>

                      {refAnalysisResult.matched.length === 0 &&
                      refAnalysisResult.closestMatches.length === 0 ? (
                        <p className="text-xs text-stone-500">
                          No direct closet matches found yet. You can still open the board and add pieces manually.
                        </p>
                      ) : (
                        <div className="space-y-3">
                          {refAnalysisResult.matched.length > 0 && (
                            <div className="space-y-1.5">
                              <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                                Direct matches
                              </p>
                              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                                {refAnalysisResult.matched.map((item) => {
                                  const checked = selectedRefMatchIds.includes(item.id);
                                  return (
                                    <button
                                      key={item.id}
                                      type="button"
                                      onClick={() =>
                                        setSelectedRefMatchIds((prev) =>
                                          toggleInArray(prev, item.id)
                                        )
                                      }
                                      className={`relative rounded-xl border p-2 text-left transition bg-white ${
                                        checked
                                          ? "border-stone-900 ring-1 ring-stone-900"
                                          : "border-stone-200 opacity-70"
                                      }`}
                                    >
                                      <div className="absolute top-1.5 right-1.5">
                                        <CardCheckbox
                                          checked={checked}
                                          label={`Select ${item.name}`}
                                          onChange={() =>
                                            setSelectedRefMatchIds((prev) =>
                                              toggleInArray(prev, item.id)
                                            )
                                          }
                                        />
                                      </div>
                                      <img
                                        src={item.image_url}
                                        alt={item.name}
                                        className="h-16 w-full object-contain mb-1"
                                      />
                                      <p className="text-[11px] font-medium truncate">
                                        {item.name}
                                      </p>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}

                          {refAnalysisResult.closestMatches.length > 0 && (
                            <div className="space-y-1.5">
                              <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                                Closest alternatives
                              </p>
                              <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                                {refAnalysisResult.closestMatches.map(({ label, item }) => {
                                  const checked = selectedRefMatchIds.includes(item.id);
                                  return (
                                    <button
                                      key={`${label}-${item.id}`}
                                      type="button"
                                      onClick={() =>
                                        setSelectedRefMatchIds((prev) =>
                                          toggleInArray(prev, item.id)
                                        )
                                      }
                                      className={`relative rounded-xl border p-2 text-left transition bg-white ${
                                        checked
                                          ? "border-stone-900 ring-1 ring-stone-900"
                                          : "border-stone-200 opacity-70"
                                      }`}
                                    >
                                      <div className="absolute top-1.5 right-1.5">
                                        <CardCheckbox
                                          checked={checked}
                                          label={`Select ${item.name}`}
                                          onChange={() =>
                                            setSelectedRefMatchIds((prev) =>
                                              toggleInArray(prev, item.id)
                                            )
                                          }
                                        />
                                      </div>
                                      <img
                                        src={item.image_url}
                                        alt={item.name}
                                        className="h-16 w-full object-contain mb-1"
                                      />
                                      <p className="text-[11px] font-medium truncate">
                                        {item.name}
                                      </p>
                                    </button>
                                  );
                                })}
                              </div>
                            </div>
                          )}
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={handleOpenBoardWithSelectedMatches}
                        className="w-full rounded-lg bg-emerald-700 py-2.5 text-sm font-medium text-white hover:bg-emerald-800"
                      >
                        Open board with {selectedRefMatchIds.length}{" "}
                        {selectedRefMatchIds.length === 1 ? "piece" : "pieces"}
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* OUTFITS TAB — TWO-SECTION STYLE A LOOK BOARD */}
        {activeTab === "outfits" && outfitView === "style" && (
          <div className="w-full text-left">
            <div className="flex flex-wrap items-center justify-between gap-2 mb-4">
              <button
                type="button"
                onClick={handleBackFromStyling}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900 transition"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to outfits
              </button>

              {activeRefImage && (
                <button
                  type="button"
                  onClick={() => setCompareInspoOpen(true)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-3.5 py-1.5 text-xs font-medium text-stone-800 hover:bg-stone-100 transition"
                >
                  <Columns3 className="w-3.5 h-3.5" />
                  Compare inspo
                </button>
              )}
            </div>

            <div className="rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 shadow-sm space-y-5">
              {/* Inline-editable headline */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-stone-100 pb-4">
                {editingOutfitTitle ? (
                  <input
                    autoFocus
                    type="text"
                    value={outfitName}
                    onChange={(e) => setOutfitName(e.target.value)}
                    onBlur={() => setEditingOutfitTitle(false)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === "Escape") {
                        setEditingOutfitTitle(false);
                      }
                    }}
                    placeholder="Untitled look"
                    className="text-xl sm:text-2xl font-semibold text-stone-900 bg-stone-50 rounded-lg px-2 py-1 border border-stone-300 focus:outline-none focus:border-stone-900 w-full max-w-md"
                  />
                ) : (
                  <h2
                    role="button"
                    tabIndex={0}
                    onClick={() => setEditingOutfitTitle(true)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" || e.key === " ") setEditingOutfitTitle(true);
                    }}
                    title="Tap to rename"
                    className="text-xl sm:text-2xl font-semibold text-stone-900 cursor-text hover:text-stone-600 transition"
                  >
                    {outfitName.trim() || "Untitled look"}
                  </h2>
                )}
                {suggestedOutfitNames.length > 0 && (
                  <div className="flex flex-wrap gap-1.5">
                    {suggestedOutfitNames.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => setOutfitName(suggestion)}
                        className={`rounded-full px-2.5 py-1 text-[11px] font-medium border transition ${
                          outfitName === suggestion
                            ? "border-stone-900 bg-stone-900 text-white"
                            : "border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100"
                        }`}
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
                {/* LEFT SECTION: Visual Canvas (8 cols) */}
                <section className="lg:col-span-8 space-y-3">
                  <div
                    ref={boardRef}
                    onPointerDown={() => {
                      setSelectedId(null);
                      setSelectedCanvasIds([]);
                    }}
                    className={`relative w-full aspect-[4/5] max-h-[680px] mx-auto rounded-2xl overflow-hidden border border-stone-200 select-none touch-none transition ${canvasToneClass}`}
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
                    {/* Top-right quick + button on the canvas */}
                    <div
                      onPointerDown={(e) => e.stopPropagation()}
                      className="absolute top-3 right-3 z-40"
                    >
                      <ActionIcon
                        label="Add pieces"
                        onClick={() => openAddDrawer("All")}
                        className="bg-white/90 backdrop-blur border border-stone-200 text-stone-900 shadow hover:bg-white"
                      >
                        <Plus className="w-4 h-4" />
                      </ActionIcon>
                    </div>

                    {/* Bottom-right Undo / Redo controls on the canvas */}
                    <div
                      onPointerDown={(e) => e.stopPropagation()}
                      className="absolute bottom-3 right-3 z-40 flex items-center gap-1 rounded-full border border-white/80 bg-white/85 backdrop-blur-md p-1 shadow-md"
                    >
                      <ActionIcon
                        label="Undo"
                        disabled={!canUndo}
                        onClick={handleUndo}
                        className="text-stone-800 hover:bg-stone-100"
                      >
                        <Undo2 className="w-3.5 h-3.5" />
                      </ActionIcon>
                      <ActionIcon
                        label="Redo"
                        disabled={!canRedo}
                        onClick={handleRedo}
                        className="text-stone-800 hover:bg-stone-100"
                      >
                        <Redo2 className="w-3.5 h-3.5" />
                      </ActionIcon>
                    </div>

                    {canvasItems.length === 0 ? (
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-sm text-stone-500 p-6 text-center">
                        <p className="mb-3 max-w-xs">
                          Add pieces or translate a look to start.
                        </p>
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            openAddDrawer("All");
                          }}
                          className="rounded-full bg-stone-900 px-4 py-1.5 text-xs font-medium text-white hover:bg-stone-700"
                        >
                          Add pieces
                        </button>
                      </div>
                    ) : (
                      canvasItems.map((item) => {
                        const isSwapTarget = drawerMode === "swap" && swapTargetId === item.id;
                        const previewItem =
                          isSwapTarget && previewSwapItemId ? itemsById[previewSwapItemId] : null;
                        const renderItem = previewItem || item;
                        const pos = layouts[item.id] || getMoodboardLayout(item.category, 0, { itemId: item.id });
                        const isSelected =
                          selectedId === item.id || selectedCanvasIds.includes(item.id);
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
                            className={`absolute cursor-grab active:cursor-grabbing transition-shadow ${
                              previewItem
                                ? "ring-2 ring-dashed ring-emerald-600 rounded-xl opacity-90"
                                : isSelected
                                ? "ring-2 ring-stone-900 ring-offset-2 ring-offset-transparent rounded-xl"
                                : ""
                            }`}
                          >
                            {renderItem.image_url ? (
                              <img
                                src={renderItem.image_url}
                                alt={renderItem.name}
                                draggable={false}
                                style={stickerOutline ? { filter: STICKER_FILTER } : undefined}
                                className="w-full h-auto object-contain pointer-events-none"
                              />
                            ) : (
                              <div className="rounded-xl border border-stone-300 bg-white/95 px-3 py-2 text-center shadow-sm">
                                <p className="text-[9px] uppercase tracking-wider text-stone-500">
                                  {renderItem.category}
                                </p>
                                <p className="text-xs font-medium leading-tight">
                                  {renderItem.name}
                                </p>
                              </div>
                            )}

                            {/* All 4 corner drag-to-resize handles */}
                            {isSelected && (
                              <>
                                {[
                                  { corner: "tl", cls: "-top-2 -left-2 cursor-nwse-resize" },
                                  { corner: "tr", cls: "-top-2 -right-2 cursor-nesw-resize" },
                                  { corner: "bl", cls: "-bottom-2 -left-2 cursor-nesw-resize" },
                                  { corner: "br", cls: "-bottom-2 -right-2 cursor-nwse-resize" },
                                ].map(({ corner, cls }) => (
                                  <button
                                    key={corner}
                                    type="button"
                                    onPointerDown={(e) => handleResizePointerDown(e, item.id, corner)}
                                    onPointerMove={handleResizePointerMove}
                                    onPointerUp={handleResizePointerUp}
                                    onPointerCancel={handleResizePointerUp}
                                    title="Drag to resize"
                                    aria-label="Drag to resize"
                                    className={`absolute h-3.5 w-3.5 rounded-full border-2 border-white bg-stone-900 shadow ${cls}`}
                                  />
                                ))}
                              </>
                            )}
                          </div>
                        );
                      })
                    )}

                    {/* Floating in-canvas toolbar with sentence-case hover labels */}
                    {selectedItem && (
                      <div
                        onPointerDown={(e) => e.stopPropagation()}
                        className="absolute bottom-3 left-1/2 -translate-x-1/2 z-50 flex items-center gap-0.5 rounded-full border border-white/80 bg-white/90 backdrop-blur-md px-2.5 py-1 shadow-xl max-w-[78%]"
                      >
                        <ActionIcon
                          label="Swap piece"
                          onClick={() => openSwapDrawer(selectedItem)}
                          className="text-stone-800 hover:bg-stone-100"
                        >
                          <ArrowLeftRight className="w-3.5 h-3.5" />
                        </ActionIcon>
                        <ActionIcon
                          label="Shrink"
                          onClick={() => {
                            updatePieceLayout(selectedItem.id, (cur) => ({
                              ...cur,
                              width: Math.max(10, cur.width - 4),
                            }));
                            pushHistory(canvasItems, layouts);
                          }}
                          className="text-stone-800 hover:bg-stone-100"
                        >
                          <ZoomOut className="w-3.5 h-3.5" />
                        </ActionIcon>
                        <ActionIcon
                          label="Enlarge"
                          onClick={() => {
                            updatePieceLayout(selectedItem.id, (cur) => ({
                              ...cur,
                              width: Math.min(72, cur.width + 4),
                            }));
                            pushHistory(canvasItems, layouts);
                          }}
                          className="text-stone-800 hover:bg-stone-100"
                        >
                          <ZoomIn className="w-3.5 h-3.5" />
                        </ActionIcon>
                        <ActionIcon
                          label="Rotate left"
                          onClick={() => {
                            updatePieceLayout(selectedItem.id, (cur) => ({
                              ...cur,
                              rotation: cur.rotation - 6,
                            }));
                            pushHistory(canvasItems, layouts);
                          }}
                          className="text-stone-800 hover:bg-stone-100"
                        >
                          <RotateCcw className="w-3.5 h-3.5" />
                        </ActionIcon>
                        <ActionIcon
                          label="Rotate right"
                          onClick={() => {
                            updatePieceLayout(selectedItem.id, (cur) => ({
                              ...cur,
                              rotation: cur.rotation + 6,
                            }));
                            pushHistory(canvasItems, layouts);
                          }}
                          className="text-stone-800 hover:bg-stone-100"
                        >
                          <RotateCw className="w-3.5 h-3.5" />
                        </ActionIcon>
                        <ActionIcon
                          label="Send back"
                          onClick={() => {
                            updatePieceLayout(selectedItem.id, (cur) => ({
                              ...cur,
                              z: Math.max(1, cur.z - 5),
                            }));
                            pushHistory(canvasItems, layouts);
                          }}
                          className="text-stone-800 hover:bg-stone-100"
                        >
                          <ArrowDown className="w-3.5 h-3.5" />
                        </ActionIcon>
                        <ActionIcon
                          label="Bring forward"
                          onClick={() => {
                            updatePieceLayout(selectedItem.id, (cur) => ({
                              ...cur,
                              z: cur.z + 5,
                            }));
                            pushHistory(canvasItems, layouts);
                          }}
                          className="text-stone-800 hover:bg-stone-100"
                        >
                          <ArrowUp className="w-3.5 h-3.5" />
                        </ActionIcon>
                        <ActionIcon
                          label="Remove"
                          onClick={() => removeFromCanvas(selectedItem.id)}
                          className="text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </ActionIcon>
                      </div>
                    )}
                  </div>

                  {/* Closest-match pills and Buy/DIY cues */}
                  {closestRefMatches.length > 0 && (
                    <div className="rounded-xl border border-stone-200 bg-stone-50 p-3 space-y-2">
                      <p className="text-[11px] font-semibold uppercase tracking-wider text-stone-500">
                        Closest closet matches
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {closestRefMatches.map(({ label, item }) => (
                          <button
                            key={`${label}-${item.id}`}
                            type="button"
                            onClick={() => addToCanvas(item)}
                            className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-2.5 py-1 text-xs font-medium text-stone-800 hover:bg-stone-100"
                          >
                            + Add closest: {item.name}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {unmatchedRefCues.length > 0 && (
                    <div className="rounded-xl border border-amber-200 bg-amber-50 p-3.5 space-y-2 text-xs text-amber-950">
                      <p className="font-semibold">Missing from closet · Buy / DIY cues</p>
                      {unmatchedRefCues.map((cue, idx) => (
                        <div key={`${cue.label}-${idx}`} className="space-y-0.5">
                          <p>{cue.buyCue}</p>
                          {cue.diyNote && (
                            <p className="text-[11px] text-amber-800">
                              <strong>DIY idea:</strong> {cue.diyNote}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}

                  {/* Reference outfit thumbnail + × clear button (also clears backdrop) */}
                  {activeRefImage && (
                    <div className="flex items-center justify-between gap-3 rounded-xl border border-stone-200 bg-stone-50 p-2.5">
                      <div className="flex items-center gap-2.5 min-w-0">
                        <div className="relative h-12 w-12 shrink-0 rounded-lg border border-stone-200 bg-white overflow-hidden">
                          <img
                            src={activeRefImage}
                            alt="Reference outfit"
                            className="h-full w-full object-cover"
                          />
                          <button
                            type="button"
                            onClick={clearReferenceImage}
                            title="Clear reference outfit and backdrop"
                            aria-label="Clear reference outfit and backdrop"
                            className="absolute top-0.5 right-0.5 rounded-full bg-white/95 border border-stone-200 p-0.5 text-stone-600 hover:text-rose-600 shadow-sm"
                          >
                            <X className="w-2.5 h-2.5" />
                          </button>
                        </div>
                        <div className="min-w-0">
                          <p className="text-xs font-medium text-stone-800 truncate">
                            Reference outfit
                          </p>
                          <button
                            type="button"
                            onClick={() => setCompareInspoOpen(true)}
                            className="text-[11px] text-stone-500 hover:text-stone-900 underline"
                          >
                            Compare side by side
                          </button>
                        </div>
                      </div>
                      <button
                        type="button"
                        onClick={clearReferenceImage}
                        className="shrink-0 rounded-full border border-stone-200 bg-white px-2.5 py-1 text-[11px] font-medium text-stone-600 hover:text-rose-600 hover:border-rose-200"
                      >
                        Remove
                      </button>
                    </div>
                  )}

                  <button
                    type="button"
                    onClick={() => setOutfitView("translate")}
                    className="w-full inline-flex items-center justify-center gap-2 rounded-lg border border-stone-300 bg-white py-2.5 text-sm font-medium text-stone-800 hover:bg-stone-50"
                  >
                    <Upload className="w-4 h-4" />
                    Upload reference photo(s)
                  </button>
                  <input
                    type="url"
                    placeholder="Or paste photo URL from the web"
                    value={refUrl}
                    onChange={(e) => setRefUrl(e.target.value)}
                    className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs"
                  />
                </section>

                {/* RIGHT SECTION: Controls and Suggestions (4 cols) */}
                <aside className="lg:col-span-4 rounded-xl border border-stone-200 bg-stone-50 p-4 space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-stone-600">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <span>
                        <strong>{canvasItems.length}</strong> piece
                        {canvasItems.length === 1 ? "" : "s"}
                      </span>
                      {inferredSeasons.length > 0 && (
                        <>
                          <span aria-hidden="true">·</span>
                          <div className="flex flex-wrap gap-1">
                            {inferredSeasons.map((season) => (
                              <span
                                key={season}
                                className="rounded-full bg-white border border-stone-200 px-2 py-0.5 text-[10.5px] font-medium text-stone-700"
                              >
                                {season}
                              </span>
                            ))}
                          </div>
                        </>
                      )}
                    </div>
                    {canvasItems.length > 0 && (
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={autoRearrangeAll}
                          className="rounded-full border border-stone-200 bg-white px-2.5 py-1 font-medium text-stone-700 hover:bg-stone-100"
                        >
                          Auto-arrange
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (window.confirm("Clear all pieces from this draft?")) {
                              clearDraft();
                            }
                          }}
                          className="rounded-full border border-rose-200 bg-rose-50 px-2.5 py-1 font-medium text-rose-700 hover:bg-rose-100"
                        >
                          Clear
                        </button>
                      </div>
                    )}
                  </div>

                  <button
                    type="button"
                    onClick={() => openAddDrawer("All")}
                    className="w-full inline-flex items-center justify-center gap-1.5 rounded-lg bg-stone-900 py-2 text-xs font-medium text-white hover:bg-stone-700"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add pieces
                  </button>

                  {/* Backdrop + Generate scene button (only shown when 2+ pieces on canvas) */}
                  <div className="space-y-2.5 pt-2 border-t border-stone-200 text-xs">
                    <p className="font-medium text-stone-700">Backdrop</p>
                    <div className="flex flex-wrap gap-1.5">
                      {[
                        { id: "paper", label: "Warm paper" },
                        { id: "white", label: "Studio white" },
                        { id: "charcoal", label: "Moody dark" },
                      ].map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => {
                            setCanvasBgTone(opt.id);
                            setCanvasBgUrl("");
                            setBackdropGenNotice("");
                          }}
                          className={`rounded-full px-2.5 py-1 font-medium border transition ${
                            canvasBgTone === opt.id && !canvasBgUrl
                              ? "border-stone-900 bg-stone-900 text-white"
                              : "border-stone-200 bg-white text-stone-600 hover:bg-stone-100"
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                      {canvasItems.length >= 2 && (
                        <button
                          type="button"
                          disabled={generatingBackdrop}
                          onClick={handleGenerateBackdrop}
                          className="rounded-full px-2.5 py-1 font-medium border border-amber-300 bg-amber-50 text-amber-900 hover:bg-amber-100 disabled:opacity-50 inline-flex items-center gap-1"
                        >
                          <Sparkles className="w-3 h-3" />
                          {generatingBackdrop ? "Generating…" : "Generate"}
                        </button>
                      )}
                    </div>
                    {backdropGenNotice && (
                      <p className="text-[11px] text-amber-800 break-words">
                        {backdropGenNotice}
                      </p>
                    )}
                    <input
                      type="url"
                      placeholder="Or paste photo URL from the web"
                      value={canvasBgUrl}
                      onChange={(e) => setCanvasBgUrl(e.target.value)}
                      className="w-full rounded-lg border border-stone-300 bg-white px-3 py-1.5 text-xs"
                    />
                  </div>

                  {/* On/off pill switch for White sticker edge */}
                  <div className="flex items-center justify-between pt-2 border-t border-stone-200">
                    <span className="text-xs font-medium text-stone-700">White sticker edge</span>
                    <button
                      type="button"
                      role="switch"
                      aria-checked={stickerOutline}
                      onClick={() => setStickerOutline((v) => !v)}
                      className={`relative inline-flex h-6 w-11 items-center rounded-full transition ${
                        stickerOutline ? "bg-stone-900" : "bg-stone-300"
                      }`}
                    >
                      <span
                        className={`inline-block h-4 w-4 transform rounded-full bg-white transition ${
                          stickerOutline ? "translate-x-6" : "translate-x-1"
                        }`}
                      />
                    </button>
                  </div>

                  {/* Missing-items checklist */}
                  {canvasItems.length > 0 && missingOutfitChecklist.length > 0 && (
                    <div className="pt-2 border-t border-stone-200 space-y-2">
                      <p className="text-xs font-medium text-stone-700">
                        Add the following to complete the outfit:
                      </p>
                      <div className="flex flex-wrap gap-1.5">
                        {missingOutfitChecklist.map((cat) => (
                          <button
                            key={cat}
                            type="button"
                            onClick={() => openAddDrawer(cat)}
                            className="inline-flex items-center gap-1 rounded-full border border-stone-300 bg-white px-2.5 py-1 text-[11px] font-medium text-stone-800 hover:bg-stone-900 hover:text-white transition"
                          >
                            <Plus className="w-3 h-3" />
                            {cat}
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Suggestions (1 per category except Jewelry and Miscellaneous) */}
                  {canvasItems.length > 0 && suggestedPieces.length > 0 && (
                    <div className="pt-2 border-t border-stone-200 space-y-2">
                      <p className="text-xs font-medium text-stone-700 flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                        Suggested finishing touches
                      </p>
                      <div className="grid grid-cols-3 gap-2">
                        {suggestedPieces.map(({ category, item }) => (
                          <button
                            key={`${category}-${item.id}`}
                            type="button"
                            onClick={() => addToCanvas(item)}
                            title={`${category}: ${item.name}`}
                            className="aspect-square rounded-xl border border-stone-200 bg-white p-1.5 flex items-center justify-center hover:border-stone-900 transition"
                          >
                            <img
                              src={item.image_url}
                              alt={item.name}
                              className="h-full w-full object-contain"
                            />
                          </button>
                        ))}
                      </div>
                    </div>
                  )}

                  <button
                    type="button"
                    disabled={savingOutfit || !outfitName.trim() || canvasItems.length === 0}
                    onClick={handleSaveOutfit}
                    className="w-full rounded-lg bg-emerald-700 py-2.5 text-sm font-medium text-white hover:bg-emerald-800 disabled:bg-stone-300"
                  >
                    {savingOutfit ? "Saving" : "Save outfit"}
                  </button>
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
                <input
                  type="text"
                  placeholder="Search trips, cities, or dates"
                  value={tripSearch}
                  onChange={(e) => setTripSearch(e.target.value)}
                  className="w-full rounded-full border border-stone-300 bg-white pl-9 pr-9 py-2 text-sm focus:outline-none focus:border-stone-900"
                />
                {tripSearch && (
                  <button
                    type="button"
                    onClick={() => setTripSearch("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700"
                    aria-label="Clear search"
                  >
                    <X className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
              <button
                onClick={() => setIsPlanningTrip(true)}
                className="shrink-0 inline-flex items-center justify-center gap-2 rounded-full bg-stone-900 px-5 py-2 text-sm font-medium text-white hover:bg-stone-700"
              >
                <Luggage className="w-4 h-4" />
                Plan a trip
              </button>
            </div>

            {trips.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center">
                <Luggage className="w-8 h-8 text-stone-300 mx-auto mb-3" />
                <h3 className="text-base font-medium mb-1">No trips planned yet</h3>
                <p className="text-sm text-stone-500 mb-4">
                  Plan a trip to start organizing your destinations and packing list
                </p>
                <button
                  onClick={() => setIsPlanningTrip(true)}
                  className="inline-flex items-center gap-2 rounded-full bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-700"
                >
                  <Luggage className="w-4 h-4" />
                  Plan your first trip
                </button>
              </div>
            ) : (
              <div className="space-y-6">
                <section className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between mb-3.5">
                    <h2 className="text-sm font-semibold text-stone-900 tabular-nums">
                      {activeTripCount > 0 ? "Current and upcoming trips" : "Upcoming trips"} ·{" "}
                      {upcomingTrips.length}
                      {activeTripCount > 0 && (
                        <span className="text-emerald-700 font-medium">
                          {" "}
                          ({activeTripCount} active)
                        </span>
                      )}
                    </h2>
                  </div>
                  {upcomingTrips.length === 0 ? (
                    <p className="text-xs text-stone-400 py-3">
                      {tripSearch.trim()
                        ? "No upcoming trips match your search"
                        : "No upcoming trips scheduled"}
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
                      {upcomingTrips.map((trip) => {
                        const happeningNow = isTripActive(trip, todayIso);
                        return (
                          <div
                            key={trip.id}
                            className={`rounded-xl border p-4 flex flex-col justify-between gap-2 ${
                              happeningNow
                                ? "border-emerald-300 bg-emerald-50/40"
                                : "border-stone-200 bg-stone-50/70"
                            }`}
                          >
                            <div className="flex items-start justify-between gap-2">
                              <div>
                                {happeningNow && (
                                  <span className="inline-flex items-center gap-1.5 text-[11px] font-medium text-emerald-700 mb-1">
                                    <span className="relative flex h-2 w-2">
                                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                                      <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
                                    </span>
                                    Happening now
                                  </span>
                                )}
                                <h3 className="text-sm font-semibold text-stone-900">
                                  {trip.title}
                                </h3>
                                <p className="text-xs text-stone-500 mt-0.5">
                                  {trip.destinations.join(" · ")}
                                </p>
                              </div>
                              <button
                                type="button"
                                onClick={() => handleDeleteTrip(trip.id)}
                                className="text-stone-300 hover:text-rose-600 p-0.5"
                                title="Delete trip"
                              >
                                <Trash2 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            {(trip.startDate || trip.endDate) && (
                              <p className="text-xs text-stone-600">
                                {trip.startDate ? formatUsDate(trip.startDate) : "TBD"}
                                {trip.endDate ? ` – ${formatUsDate(trip.endDate)}` : ""}
                              </p>
                            )}
                          </div>
                        );
                      })}
                    </div>
                  )}
                </section>

                <section className="rounded-2xl border border-stone-200 bg-stone-100/70 p-5">
                  <div className="flex items-center justify-between mb-3.5">
                    <h2 className="text-sm font-semibold text-stone-700 tabular-nums">
                      Past trips · {pastTrips.length}
                    </h2>
                  </div>
                  {pastTrips.length === 0 ? (
                    <p className="text-xs text-stone-400 py-3">
                      {tripSearch.trim()
                        ? "No past trips match your search"
                        : "Completed trips will appear here once their end date passes"}
                    </p>
                  ) : (
                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-3.5">
                      {pastTrips.map((trip) => (
                        <div
                          key={trip.id}
                          className="rounded-xl border border-stone-200 bg-white/80 p-4 flex flex-col justify-between gap-2"
                        >
                          <div className="flex items-start justify-between gap-2">
                            <div>
                              <h3 className="text-sm font-semibold text-stone-700">
                                {trip.title}
                              </h3>
                              <p className="text-xs text-stone-500 mt-0.5">
                                {trip.destinations.join(" · ")}
                              </p>
                            </div>
                            <button
                              type="button"
                              onClick={() => handleDeleteTrip(trip.id)}
                              className="text-stone-300 hover:text-rose-600 p-0.5"
                              title="Delete trip"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                          {(trip.startDate || trip.endDate) && (
                            <p className="text-xs text-stone-500">
                              {trip.startDate ? formatUsDate(trip.startDate) : "TBD"}
                              {trip.endDate ? ` – ${formatUsDate(trip.endDate)}` : ""}
                            </p>
                          )}
                        </div>
                      ))}
                    </div>
                  )}
                </section>
              </div>
            )}
          </div>
        )}

        {/* PLAN A TRIP SWAP-IN FORM */}
        {activeTab === "trips" && isPlanningTrip && (
          <div className="max-w-2xl mx-auto text-left">
            <div className="flex justify-start mb-4">
              <button
                type="button"
                onClick={() => setIsPlanningTrip(false)}
                className="inline-flex items-center gap-1.5 text-sm font-medium text-stone-600 hover:text-stone-900 transition"
              >
                <ArrowLeft className="w-4 h-4" />
                Back to trips
              </button>
            </div>

            <form
              onSubmit={handleSaveTrip}
              className="rounded-2xl border border-stone-200 bg-white p-6 shadow-sm space-y-4"
            >
              <div className="flex items-center gap-2">
                <Luggage className="w-5 h-5 text-stone-500" />
                <h2 className="text-lg font-semibold">Plan a trip</h2>
              </div>

              <div>
                <label className="block text-left text-xs font-medium text-stone-600 mb-1">
                  Trip title
                </label>
                <input
                  type="text"
                  placeholder="e.g., Christmas trip"
                  value={tripTitle}
                  onChange={(e) => setTripTitle(e.target.value)}
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:border-stone-900"
                />
              </div>

              <div className="relative">
                <label className="block text-left text-xs font-medium text-stone-600 mb-1">
                  Destinations (add one or more cities)
                </label>
                {tripDestinations.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-2">
                    {tripDestinations.map((city) => (
                      <span
                        key={city}
                        className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-3 py-1 text-xs font-medium text-stone-800"
                      >
                        {city}
                        <button
                          type="button"
                          onClick={() => removeDestination(city)}
                          className="text-stone-400 hover:text-stone-700"
                          aria-label={`Remove ${city}`}
                        >
                          <X className="w-3 h-3" />
                        </button>
                      </span>
                    ))}
                  </div>
                )}
                <input
                  type="text"
                  placeholder="Start typing a city (e.g., Miami, Orlando)"
                  value={cityQuery}
                  onChange={(e) => {
                    setCityQuery(e.target.value);
                    setCityDropdownOpen(true);
                  }}
                  onFocus={() => setCityDropdownOpen(true)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter") {
                      e.preventDefault();
                      if (filteredCitySuggestions.length > 0) {
                        addDestination(filteredCitySuggestions[0]);
                      } else if (cityQuery.trim()) {
                        addDestination(cityQuery);
                      }
                    }
                  }}
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:border-stone-900"
                />

                {cityDropdownOpen && cityQuery.trim() && (
                  <div className="absolute z-20 mt-1 w-full rounded-xl border border-stone-200 bg-white shadow-lg overflow-hidden">
                    {filteredCitySuggestions.map((city) => (
                      <button
                        key={city}
                        type="button"
                        onClick={() => addDestination(city)}
                        className="w-full text-left px-3 py-2 text-sm text-stone-800 hover:bg-stone-100 flex items-center gap-2"
                      >
                        <MapPin className="w-3.5 h-3.5 text-stone-400" />
                        <span>{city}</span>
                      </button>
                    ))}
                    {filteredCitySuggestions.length === 0 && (
                      <button
                        type="button"
                        onClick={() => addDestination(cityQuery)}
                        className="w-full text-left px-3 py-2 text-sm text-stone-700 hover:bg-stone-100"
                      >
                        Add "{cityQuery.trim()}"
                      </button>
                    )}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block text-left text-xs font-medium text-stone-600 mb-1">
                    Start date
                  </label>
                  <input
                    type="date"
                    value={tripStartDate}
                    onChange={(e) => setTripStartDate(e.target.value)}
                    className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:border-stone-900"
                  />
                </div>
                <div>
                  <label className="block text-left text-xs font-medium text-stone-600 mb-1">
                    End date
                  </label>
                  <input
                    type="date"
                    value={tripEndDate}
                    onChange={(e) => setTripEndDate(e.target.value)}
                    className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:border-stone-900"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={savingTrip || tripDestinations.length === 0}
                className="w-full rounded-lg bg-stone-900 py-2.5 text-sm font-medium text-white hover:bg-stone-700 disabled:bg-stone-300"
              >
                {savingTrip ? "Saving trip" : "Save trip"}
              </button>
            </form>
          </div>
        )}
      </main>

      {/* COMPARE INSPO SIDE-BY-SIDE MODAL */}
      {compareInspoOpen && activeRefImage && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          onClick={() => setCompareInspoOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-4xl rounded-2xl bg-white p-5 sm:p-6 shadow-2xl space-y-4 text-left max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-base font-semibold text-stone-900">
                Compare inspo and your outfit
              </h3>
              <button
                type="button"
                onClick={() => setCompareInspoOpen(false)}
                className="rounded-full p-1 hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <div className="flex items-center justify-between text-xs font-medium text-stone-600">
                  <span>Reference outfit</span>
                  <button
                    type="button"
                    onClick={clearReferenceImage}
                    className="text-rose-600 hover:underline"
                  >
                    Clear
                  </button>
                </div>
                <div className="aspect-[4/5] rounded-xl border border-stone-200 bg-stone-50 overflow-hidden flex items-center justify-center p-2">
                  <img
                    src={activeRefImage}
                    alt="Reference outfit"
                    className="h-full w-full object-contain"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-medium text-stone-600">
                  {outfitName.trim() || "Your outfit"}
                </p>
                <div
                  className={`relative aspect-[4/5] rounded-xl border border-stone-200 overflow-hidden ${canvasToneClass}`}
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
                    const pos = layouts[item.id] || getMoodboardLayout(item.category, 0, { itemId: item.id });
                    return (
                      <div
                        key={item.id}
                        style={{
                          left: `${pos.x}%`,
                          top: `${pos.y}%`,
                          width: `${pos.width}%`,
                          zIndex: pos.z,
                          transform: `translate(-50%, -50%) rotate(${pos.rotation}deg)`,
                        }}
                        className="absolute pointer-events-none"
                      >
                        {item.image_url && (
                          <img
                            src={item.image_url}
                            alt={item.name}
                            style={stickerOutline ? { filter: STICKER_FILTER } : undefined}
                            className="w-full h-auto object-contain"
                          />
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* FLOATING TRANSLUCENT GLASS BULK TOOLBAR */}
      {activeTab === "closet" && !isAddingPiece && selectedItemIds.length > 0 && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 rounded-full border border-white/80 bg-white/70 backdrop-blur-xl px-4 py-2 shadow-2xl">
          <span className="text-xs font-semibold text-stone-900 pr-1 tabular-nums">
            {selectedItemIds.length} selected
          </span>

          <GlassToolbarButton label="Delete" onClick={handleBulkDeleteItems}>
            <Trash2 className="w-4 h-4 text-stone-900" />
          </GlassToolbarButton>

          {selectedDeletedItemsCount > 0 && (
            <GlassToolbarButton label="Restore" onClick={handleBulkRestoreItems}>
              <RotateCcw className="w-4 h-4 text-stone-900" />
            </GlassToolbarButton>
          )}

          <GlassToolbarButton label="Archive" onClick={handleBulkArchiveItems}>
            <Archive className="w-4 h-4 text-stone-900" />
          </GlassToolbarButton>

          <GlassToolbarButton label="Favorite" onClick={handleBulkFavoriteItems}>
            <Heart className="w-4 h-4 text-stone-900" />
          </GlassToolbarButton>

          {selectedItemIds.length >= 2 && (
            <GlassToolbarButton label="Group as set" onClick={handleBulkGroupSet}>
              <Layers className="w-4 h-4 text-stone-900" />
            </GlassToolbarButton>
          )}

          <GlassToolbarButton label="Clear selection" onClick={() => setSelectedItemIds([])}>
            <X className="w-4 h-4 text-stone-900" />
          </GlassToolbarButton>
        </div>
      )}

      {activeTab === "outfits" && outfitView === "list" && selectedOutfitIds.length > 0 && (
        <div className="fixed bottom-5 left-1/2 -translate-x-1/2 z-40 flex items-center gap-2 rounded-full border border-white/80 bg-white/70 backdrop-blur-xl px-4 py-2 shadow-2xl">
          <span className="text-xs font-semibold text-stone-900 pr-1 tabular-nums">
            {selectedOutfitIds.length} selected
          </span>

          <GlassToolbarButton label="Delete" onClick={handleBulkDeleteOutfits}>
            <Trash2 className="w-4 h-4 text-stone-900" />
          </GlassToolbarButton>

          {selectedDeletedOutfitsCount > 0 && (
            <GlassToolbarButton label="Restore" onClick={handleBulkRestoreOutfits}>
              <RotateCcw className="w-4 h-4 text-stone-900" />
            </GlassToolbarButton>
          )}

          <GlassToolbarButton label="Clear selection" onClick={() => setSelectedOutfitIds([])}>
            <X className="w-4 h-4 text-stone-900" />
          </GlassToolbarButton>
        </div>
      )}

      {/* DRAFT CONFLICT MODAL */}
      {draftConflict && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setDraftConflict(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl text-left space-y-4"
          >
            <h3 className="text-base font-semibold text-stone-900">
              You already have a draft look open
            </h3>
            <p className="text-sm text-stone-600">
              Do you want to replace your current {canvasItems.length} piece
              {canvasItems.length === 1 ? "" : "s"} or add the matched pieces to it?
            </p>
            <div className="flex items-center justify-end gap-2">
              <button
                type="button"
                onClick={() => setDraftConflict(null)}
                className="rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-stone-700"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() =>
                  applyTranslatedLook(
                    draftConflict.matched,
                    draftConflict.closestMatches,
                    draftConflict.unmatchedCues,
                    "append"
                  )
                }
                className="rounded-lg border border-stone-900 bg-white px-3 py-2 text-xs font-medium text-stone-900"
              >
                Add to draft
              </button>
              <button
                type="button"
                onClick={() =>
                  applyTranslatedLook(
                    draftConflict.matched,
                    draftConflict.closestMatches,
                    draftConflict.unmatchedCues,
                    "replace"
                  )
                }
                className="rounded-lg bg-stone-900 px-3 py-2 text-xs font-medium text-white"
              >
                Replace draft
              </button>
            </div>
          </div>
        </div>
      )}

      {/* REVIEW SKIPPED POP-UP MODAL */}
      {showReviewSkippedPrompt && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={exitQueueToCloset}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-sm rounded-2xl bg-white p-6 shadow-xl text-left space-y-4"
          >
            <h3 className="text-base font-semibold text-stone-900">
              Review skipped pieces?
            </h3>
            <p className="text-sm text-stone-600">
              You have {skippedEntries.length} skipped{" "}
              {skippedEntries.length === 1 ? "piece" : "pieces"} from this upload. Want to
              review them now, or head back to your closet?
            </p>
            <div className="flex items-center justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={exitQueueToCloset}
                className="rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50"
              >
                No, back to closet
              </button>
              <button
                type="button"
                onClick={() => {
                  const firstSkipped = uploadQueue.findIndex(
                    (q) => q.status === "skipped"
                  );
                  setShowReviewSkippedPrompt(false);
                  if (firstSkipped !== -1) selectQueueIndex(firstSkipped);
                }}
                className="rounded-lg bg-stone-900 px-4 py-2 text-xs font-medium text-white hover:bg-stone-700"
              >
                Yes, review skipped
              </button>
            </div>
          </div>
        </div>
      )}

      {/* QUICK INFO / PIECE DETAILS MODAL */}
      {detailItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4"
          onClick={() => setDetailItem(null)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg rounded-2xl bg-white p-6 shadow-xl text-left space-y-4 max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-medium uppercase tracking-wider text-stone-500">
                  {detailItem.category}
                </p>
                <h3 className="text-lg font-semibold leading-snug mt-0.5">
                  {detailItem.name}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setDetailItem(null)}
                className="rounded-full p-1 hover:bg-stone-100 shrink-0"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="rounded-xl bg-stone-50 border border-stone-200 p-4 flex items-center justify-center">
              <img
                src={detailItem.image_url}
                alt={detailItem.name}
                className="max-h-72 w-auto object-contain"
              />
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-stone-200 bg-stone-50 p-3">
                <p className="text-stone-500 mb-1">Status</p>
                <span className="inline-flex items-center gap-1.5 font-medium text-stone-900">
                  <ColorDot
                    hex={ITEM_STATUS_HEX[detailItem.status] || BRAND_COLORS.owned}
                  />
                  {detailItem.status}
                </span>
              </div>
              <div className="rounded-xl border border-stone-200 bg-stone-50 p-3">
                <p className="text-stone-500 mb-1">Color and undertone</p>
                <p className="font-medium text-stone-900">
                  {detailItem.color_name || detailItem.color_family}
                  {detailItem.undertone ? ` · ${detailItem.undertone}` : ""}
                </p>
              </div>
            </div>

            {(detailItem.source || detailItem.is_thrifted) && (
              <div className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs flex items-center justify-between gap-2">
                <span>
                  Store: <strong>{detailItem.source || "Unspecified"}</strong>
                </span>
                {detailItem.is_thrifted && (
                  <span className="rounded-full bg-emerald-100 text-emerald-800 px-2 py-0.5 text-[11px] font-medium">
                    Thrifted
                  </span>
                )}
              </div>
            )}

            {setByItemId[detailItem.id] && (
              <div className="rounded-xl border border-stone-200 bg-stone-50 px-3 py-2 text-xs flex items-center gap-2">
                <Layers className="w-4 h-4 text-stone-600" />
                <span>
                  Part of set: <strong>{setByItemId[detailItem.id].name}</strong>
                </span>
              </div>
            )}

            {Array.isArray(detailItem.aesthetics) && detailItem.aesthetics.length > 0 && (
              <div>
                <p className="text-xs font-medium text-stone-500 mb-1.5">Aesthetics</p>
                <div className="flex flex-wrap gap-1.5">
                  {detailItem.aesthetics.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full bg-stone-100 px-2.5 py-1 text-xs font-medium text-stone-700"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            )}

            {Array.isArray(detailItem.occasions) && detailItem.occasions.length > 0 && (
              <div>
                <p className="text-xs font-medium text-stone-500 mb-1.5">
                  Occasion and practicality
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {detailItem.occasions.map((tag) => (
                    <span
                      key={tag}
                      className="rounded-full border border-stone-200 bg-stone-50 px-2.5 py-1 text-xs font-medium text-stone-700"
                    >
                      {normalizePracticalityTag(tag)}
                    </span>
                  ))}
                </div>
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-stone-100">
              <button
                type="button"
                onClick={() => openEditPieceView(detailItem)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-stone-900 px-4 py-2 text-xs font-medium text-white hover:bg-stone-700"
              >
                <Pencil className="w-3.5 h-3.5" />
                Edit piece
              </button>
              <button
                type="button"
                onClick={() => duplicatePieceIntoForm(detailItem)}
                className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-stone-300 bg-white px-4 py-2 text-xs font-medium text-stone-800 hover:bg-stone-50"
              >
                <Copy className="w-3.5 h-3.5" />
                Duplicate piece
              </button>
            </div>
          </div>
        </div>
      )}

      {/* EDIT OUTFIT MODAL */}
      {editingOutfit && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleUpdateOutfit}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4 text-left"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Edit outfit</h3>
              <button
                type="button"
                onClick={() => setEditingOutfit(null)}
                className="rounded-full p-1 hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">
                Outfit name *
              </label>
              <input
                required
                type="text"
                value={editOutfitForm.name}
                onChange={(e) =>
                  setEditOutfitForm((prev) => ({ ...prev, name: e.target.value }))
                }
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:border-stone-900"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">
                Status
              </label>
              <select
                value={editOutfitForm.status}
                onChange={(e) =>
                  setEditOutfitForm((prev) => ({ ...prev, status: e.target.value }))
                }
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-sm"
              >
                <option value="Completed">Completed</option>
                <option value="In progress">In progress</option>
                <option value="On hold">On hold</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">
                Aesthetics
              </label>
              <input
                type="text"
                placeholder="Type an aesthetic and press enter"
                value={editOutfitAestheticDraft}
                onChange={(e) => setEditOutfitAestheticDraft(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    const clean = editOutfitAestheticDraft.trim();
                    if (
                      clean &&
                      !editOutfitForm.aesthetics.some(
                        (a) => a.toLowerCase() === clean.toLowerCase()
                      )
                    ) {
                      setEditOutfitForm((prev) => ({
                        ...prev,
                        aesthetics: [...prev.aesthetics, clean],
                      }));
                    }
                    setEditOutfitAestheticDraft("");
                  }
                }}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
              />
              {editOutfitForm.aesthetics.length > 0 && (
                <div className="flex flex-wrap gap-1.5 mt-2">
                  {editOutfitForm.aesthetics.map((tag) => (
                    <span
                      key={tag}
                      className="inline-flex items-center gap-1 rounded-full bg-stone-100 px-2.5 py-1 text-xs font-medium text-stone-700"
                    >
                      {tag}
                      <button
                        type="button"
                        onClick={() =>
                          setEditOutfitForm((prev) => ({
                            ...prev,
                            aesthetics: prev.aesthetics.filter((a) => a !== tag),
                          }))
                        }
                        className="text-stone-400 hover:text-stone-700"
                      >
                        <X className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                </div>
              )}
            </div>

            <button
              type="submit"
              disabled={savingEditedOutfit}
              className="w-full rounded-lg bg-stone-900 py-2.5 text-sm font-medium text-white hover:bg-stone-700 disabled:bg-stone-300"
            >
              {savingEditedOutfit ? "Saving changes" : "Save changes"}
            </button>
          </form>
        </div>
      )}

      {/* SHARED DRAWER FOR ADDING / SWAPPING PIECES IN STYLE A LOOK */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/30">
          <div className="w-full max-w-md bg-white h-full p-5 shadow-xl flex flex-col text-left">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3 mb-3">
              <h3 className="text-base font-medium">
                {drawerMode === "swap" ? "Swap piece" : "Add pieces"}
              </h3>
              <button
                type="button"
                onClick={cancelSwapDrawer}
                className="rounded-full p-1 hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-2.5 mb-3">
              <div className="relative">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search pieces or colors"
                  value={drawerSearch}
                  onChange={(e) => setDrawerSearch(e.target.value)}
                  className="w-full rounded-full border border-stone-300 bg-stone-50 pl-9 pr-4 py-1.5 text-xs focus:outline-none focus:border-stone-900"
                />
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                {[{ name: "All", emoji: "✨" }, ...CATEGORIES].map(({ name, emoji }) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setDrawerCategory(name)}
                    className={`shrink-0 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                      drawerCategory === name
                        ? "bg-stone-900 text-white"
                        : "bg-stone-50 border border-stone-200 text-stone-600 hover:bg-stone-100"
                    }`}
                  >
                    <span>{emoji}</span>
                    <span>{name}</span>
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar pb-1">
                <button
                  type="button"
                  onClick={() => setDrawerColorFilter("All")}
                  className={`shrink-0 rounded-full px-2.5 py-1 text-[11px] font-medium transition ${
                    drawerColorFilter === "All"
                      ? "bg-stone-900 text-white"
                      : "bg-stone-50 border border-stone-200 text-stone-600 hover:bg-stone-100"
                  }`}
                >
                  All colors
                </button>
                {COLOR_FAMILY_DATA.map(({ name, shades, isMetallic }) => (
                  <button
                    key={name}
                    type="button"
                    onClick={() => setDrawerColorFilter(name)}
                    className={`shrink-0 inline-flex items-center gap-1 rounded-full pl-1.5 pr-2.5 py-1 text-[11px] font-medium border transition ${
                      drawerColorFilter === name
                        ? "border-stone-900 bg-stone-900 text-white"
                        : "border-stone-200 bg-white text-stone-700 hover:bg-stone-50"
                    }`}
                  >
                    <FabricSwatch shades={shades} isMetallic={isMetallic} size={12} />
                    <span>{name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 overflow-y-auto no-scrollbar flex-1 content-start">
              {filteredDrawerItems.length === 0 ? (
                <p className="col-span-3 text-xs text-stone-400 text-center py-6">
                  No matching pieces found
                </p>
              ) : (
                filteredDrawerItems.map((item) => {
                  const onCanvas = canvasIds.has(item.id);
                  const isPreviewing =
                    drawerMode === "swap" && previewSwapItemId === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={drawerMode === "add" && onCanvas}
                      onClick={() =>
                        drawerMode === "swap"
                          ? setPreviewSwapItemId(item.id)
                          : addToCanvas(item)
                      }
                      title={item.name}
                      className={`relative aspect-square rounded-xl border p-1.5 flex items-center justify-center transition ${
                        isPreviewing
                          ? "border-emerald-600 ring-2 ring-emerald-600 bg-emerald-50/40"
                          : onCanvas && drawerMode === "add"
                          ? "border-stone-200 bg-stone-50 cursor-default"
                          : "border-stone-200 bg-white hover:border-stone-900"
                      }`}
                    >
                      {item.image_url ? (
                        <img
                          src={item.image_url}
                          alt={item.name}
                          className={`h-full w-full object-contain ${
                            onCanvas && drawerMode === "add" ? "opacity-45" : ""
                          }`}
                        />
                      ) : (
                        <span className="text-[10px] text-stone-500 text-center leading-tight">
                          {item.name}
                        </span>
                      )}

                      {onCanvas && drawerMode === "add" && (
                        <span className="absolute bottom-1.5 right-1.5 rounded-full bg-emerald-600/85 backdrop-blur-sm px-2 py-0.5 text-[9.5px] font-semibold text-white shadow-sm">
                          Added
                        </span>
                      )}
                    </button>
                  );
                })
              )}
            </div>

            {drawerMode === "swap" && (
              <div className="pt-3 mt-3 border-t border-stone-200 flex items-center gap-2">
                <button
                  type="button"
                  onClick={cancelSwapDrawer}
                  className="flex-1 rounded-lg border border-stone-300 bg-white py-2 text-xs font-medium text-stone-700"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  disabled={!previewSwapItemId}
                  onClick={confirmSwapItem}
                  className="flex-1 rounded-lg bg-emerald-700 py-2 text-xs font-medium text-white hover:bg-emerald-800 disabled:bg-stone-300"
                >
                  Confirm swap
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}
