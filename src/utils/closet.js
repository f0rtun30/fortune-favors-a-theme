import {
  MAX_SECONDARY_COLORS,
  AESTHETIC_SYNONYM_GROUPS,
  SOFT_DELETE_MS,
  SET_TEXTURE_KEYWORDS,
  GENERIC_PRINT_KEYWORDS,
  SET_COORD_WORDS,
  GENERIC_SHADE_NAMES,
  DUPLICATE_GARMENT_TERMS,
  DUPLICATE_DETAIL_TERMS,
  COLOR_FAMILY_LUMINANCE,
  SHADE_CUE_DELTAS,
  MAIN_APPAREL_CATEGORIES,
  INTENTIONAL_TILTS,
  SORT_OPTIONS,
  WORDPLAY_TITLE_POOLS,
  MAX_CORRECTION_EVENTS,
} from "../constants/closet";

export function getItemColorFamilies(item) {
  if (!item) return [];
  const primary = item.color_family ? [item.color_family] : [];
  const secondaries = Array.isArray(item.secondary_colors)
    ? item.secondary_colors.filter(Boolean).slice(0, MAX_SECONDARY_COLORS)
    : [];
  return Array.from(new Set([...primary, ...secondaries]));
}

export function getOutfitColorPalette(linkedPieces) {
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

export function expandAestheticTokens(tags) {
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

export function getAestheticOverlapScore(itemTags, targetTags) {
  const a = expandAestheticTokens(itemTags);
  const b = expandAestheticTokens(targetTags);
  if (!a.size || !b.size) return 0;
  let score = 0;
  a.forEach((tok) => {
    if (b.has(tok)) score += 2;
  });
  return score;
}

export function scoreItemForTrend(item, trend) {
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

export function normalizeExternalUrl(raw) {
  const trimmed = (raw || "").trim();
  if (!trimmed) return "";
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
}

export function getHostnameLabel(url) {
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return "Trend link";
  }
}

export function normalizePracticalityTag(tag) {
  if (tag === "All-day walk") return "All day";
  return tag;
}

export function formatUsDate(dateStr) {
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

export function formatInsightTimestamp(isoStr) {
  if (!isoStr) return "";
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return isoStr;
  return d.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function getLocalTodayIso() {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, "0");
  const d = String(now.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function isTripActive(trip, todayIso) {
  if (!trip?.startDate || !trip?.endDate) return false;
  return trip.startDate <= todayIso && todayIso <= trip.endDate;
}

export function isExpiredSoftDelete(deletedAt) {
  if (!deletedAt) return false;
  const ts = new Date(deletedAt).getTime();
  if (Number.isNaN(ts)) return false;
  return Date.now() - ts >= SOFT_DELETE_MS;
}

export function suggestSetName(selectedItems) {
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

const SET_CATEGORY_ORDER = {
  Outerwear: 0,
  Tops: 1,
  Dresses: 2,
  Jumpsuits: 3,
  Bottoms: 4,
  Bags: 5,
  Shoes: 6,
  Glasses: 7,
  Earrings: 8,
  Jewelry: 9,
  Miscellaneous: 10,
};

export function sortSetMembers(items) {
  if (!Array.isArray(items) || items.length <= 1) return Array.isArray(items) ? items : [];
  return [...items].sort((a, b) => {
    const rankA = SET_CATEGORY_ORDER[a?.category] ?? 99;
    const rankB = SET_CATEGORY_ORDER[b?.category] ?? 99;
    if (rankA !== rankB) return rankA - rankB;
    return String(a?.name || "").localeCompare(String(b?.name || ""), undefined, { sensitivity: "base" });
  });
}

export function makeSetPairKey(idA, idB) {
  return [String(idA), String(idB)].sort().join("::");
}

export function extractTextureKeywords(name) {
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

const SET_EXCLUDED_CATEGORIES = new Set(["Glasses"]);
const SET_SHOE_BAG_CATEGORIES = new Set(["Shoes", "Bags"]);
const SET_APPAREL_CATEGORIES = new Set(["Tops", "Bottoms", "Dresses", "Jumpsuits", "Outerwear"]);
const SET_NON_COORDINATE_MISC_RE = /\b(tights|pantyhose|stockings|socks?|fishnets?|leg\s*warmers?|hose|petticoat|crinoline|keychain|key\s*ring|charm|lanyard)\b/i;

function areCategoriesSetCompatible(catA, catB, nameALower, nameBLower) {
  if (!catA || !catB) return true;
  if (SET_EXCLUDED_CATEGORIES.has(catA) || SET_EXCLUDED_CATEGORIES.has(catB)) return false;
  if (catA === "Miscellaneous" && SET_NON_COORDINATE_MISC_RE.test(nameALower)) return false;
  if (catB === "Miscellaneous" && SET_NON_COORDINATE_MISC_RE.test(nameBLower)) return false;

  // Same-category matches only make sense for Jewelry (e.g. necklace + bracelet) or Miscellaneous (e.g. matching scarf + hat)
  if (catA === catB && catA !== "Jewelry" && catA !== "Miscellaneous") return false;

  // Earrings only suggest with Jewelry; Jewelry only suggests with Earrings or Jewelry
  if (catA === "Earrings" || catB === "Earrings") {
    return (catA === "Earrings" && catB === "Jewelry") || (catB === "Earrings" && catA === "Jewelry");
  }
  if (catA === "Jewelry" || catB === "Jewelry") {
    return catA === "Jewelry" && catB === "Jewelry";
  }

  // Shoes and Bags only suggest as a set with each other (never with clothing, earrings, jewelry, or misc)
  if (SET_SHOE_BAG_CATEGORIES.has(catA) || SET_SHOE_BAG_CATEGORIES.has(catB)) {
    return SET_SHOE_BAG_CATEGORIES.has(catA) && SET_SHOE_BAG_CATEGORIES.has(catB);
  }

  // Remaining pairs: apparel co-ords, apparel + matching fabric accessory (scarf/hat/belt/trim), or misc + misc
  const aValid = SET_APPAREL_CATEGORIES.has(catA) || catA === "Miscellaneous";
  const bValid = SET_APPAREL_CATEGORIES.has(catB) || catB === "Miscellaneous";
  return aValid && bValid;
}

export function scoreSetMatchPair(itemA, itemB, brandMap = {}, options = {}) {
  if (!itemA || !itemB || !itemA.id || !itemB.id || itemA.id === itemB.id) return null;
  if (!itemA.image_url || !itemB.image_url) return null;

  const catA = (itemA.category || "").trim();
  const catB = (itemB.category || "").trim();
  const nameALower = String(itemA.name || "").toLowerCase();
  const nameBLower = String(itemB.name || "").toLowerCase();
  if (!areCategoriesSetCompatible(catA, catB, nameALower, nameBLower)) return null;

  const kwA = extractTextureKeywords(nameALower);
  const kwB = extractTextureKeywords(nameBLower);
  const sharedKw = Array.from(kwA).filter((k) => kwB.has(k));
  const sharedSpecificTextures = sharedKw.filter((k) => !GENERIC_PRINT_KEYWORDS.has(k));

  const hasSetWord = (txt) => SET_COORD_WORDS.some((w) => txt.includes(w));
  const hasSetNamingCue = hasSetWord(nameALower) && hasSetWord(nameBLower);

  const brandA = String(itemA.brand ?? brandMap[itemA.id] ?? "").trim().toLowerCase();
  const brandB = String(itemB.brand ?? brandMap[itemB.id] ?? "").trim().toLowerCase();
  const sharedBrand = Boolean(brandA && brandB && brandA === brandB);

  const shadeA = String(itemA.color_name || "").trim().toLowerCase();
  const shadeB = String(itemB.color_name || "").trim().toLowerCase();
  const famA = String(itemA.color_family || "").trim().toLowerCase();
  const famB = String(itemB.color_family || "").trim().toLowerCase();

  const secA = new Set((itemA.secondary_colors || []).map((c) => String(c || "").trim().toLowerCase()).filter(Boolean));
  const secB = new Set((itemB.secondary_colors || []).map((c) => String(c || "").trim().toLowerCase()).filter(Boolean));
  const sharedSec = Array.from(secA).filter((c) => secB.has(c));

  // Reject conflicting primary color palettes (e.g. red/black striped pants vs blue/black striped top)
  const sharedColorFamily = Boolean(famA && famB && famA === famB);
  const crossPaletteMatch = Boolean(
    (famA && secB.has(famA)) && (famB && secA.has(famB))
  );
  if (famA && famB && !sharedColorFamily && !crossPaletteMatch) {
    return null;
  }

  // If both items specify secondary accent colors and share none, they are unlikely to be a true set
  const hasConflictingSecondaries = secA.size > 0 && secB.size > 0 && sharedSec.length === 0 && !crossPaletteMatch;

  const sharedSpecificShade = Boolean(
    shadeA &&
      shadeB &&
      shadeA === shadeB &&
      shadeA !== famA &&
      !GENERIC_SHADE_NAMES.has(shadeA)
  );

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

  const storeA = String(itemA.source || "").trim().toLowerCase();
  const storeB = String(itemB.source || "").trim().toLowerCase();
  const sharedStore = Boolean(storeA && storeB && storeA === storeB);

  const sameQueueRelaxedMatch =
    Boolean(options.sameQueue) &&
    (sharedColorFamily || crossPaletteMatch) &&
    !hasConflictingSecondaries &&
    (sharedPattern || sharedSpecificTextures.length > 0 || sharedSpecificShade);

  const isShoeBagPair = SET_SHOE_BAG_CATEGORIES.has(catA) && SET_SHOE_BAG_CATEGORIES.has(catB);
  const paletteCompatible = (sharedColorFamily || crossPaletteMatch) && !hasConflictingSecondaries;

  const isValidSetMatch = isShoeBagPair
    ? paletteCompatible && (
        (sharedBrand && (sharedPattern || sharedSpecificTextures.length > 0 || sharedSpecificShade || hasSetNamingCue)) ||
        (sharedPattern && (sharedBrand || sharedStore || sharedSpecificTextures.length > 0 || sharedSpecificShade)) ||
        hasSetNamingCue ||
        (sharedSpecificTextures.length > 0 && (sharedStore || sharedSpecificShade || sharedSpecificTextures.length >= 2))
      )
    : (sharedBrand && (sharedPattern || sharedSpecificTextures.length > 0 || sharedSpecificShade || (sharedColorFamily && hasSetNamingCue))) ||
      (sharedStore && (sharedPattern || sharedSpecificTextures.length > 0 || sharedSpecificShade || (sharedColorFamily && hasSetNamingCue))) ||
      (sharedPattern && paletteCompatible && (sharedSec.length > 0 || sharedStore || sharedSpecificTextures.length > 0 || sharedSpecificShade)) ||
      (sharedSpecificTextures.length > 0 && paletteCompatible && (sharedBrand || sharedStore || sharedSpecificShade || sharedSpecificTextures.length >= 2)) ||
      (hasSetNamingCue && paletteCompatible) ||
      sameQueueRelaxedMatch;

  if (!isValidSetMatch) return null;

  let score = 0;
  const reasons = [];

  if (sharedBrand) {
    score += 4;
    reasons.push(String(itemA.brand ?? brandMap[itemA.id]).trim());
  }
  if (sharedPattern) {
    score += 4;
    reasons.push(patA);
  }
  if (sharedSpecificTextures.length > 0) {
    score += Math.min(6, sharedSpecificTextures.length * 3);
    reasons.push(sharedSpecificTextures.slice(0, 2).map((k) => k[0].toUpperCase() + k.slice(1)).join(" & "));
  }
  if (hasSetNamingCue) {
    score += 4;
    reasons.push("Co-ord cue");
  }
  if (sharedSpecificShade) {
    score += 3;
    reasons.push(itemA.color_name.trim());
  } else if (sharedColorFamily) {
    score += 1;
    if (reasons.length === 0) reasons.push(itemA.color_family.trim());
  }
  if (sharedSec.length > 0) score += Math.min(2, sharedSec.length);
  if (sharedStore) {
    score += 2;
    const storeLabel = String(itemA.source || "").trim();
    if (storeLabel && (!sharedBrand || storeLabel.toLowerCase() !== brandA)) {
      reasons.push(storeLabel);
    }
  }

  if (options.sameQueue && score > 0) {
    score += 1;
  }

  return {
    score,
    reason: Array.from(new Set(reasons)).slice(0, 3).join(" · ") || "Likely matching set",
  };
}

function getItemPairingMeta(item, patternMap = {}) {
  const fam = String(item.color_family || "").trim().toLowerCase();
  const sec = new Set(
    (item.secondary_colors || [])
      .map((c) => String(c || "").trim().toLowerCase())
      .filter(Boolean)
  );
  const undertone = String(item.undertone || "").trim().toLowerCase();
  const aesthetics = (item.aesthetics || [])
    .map((a) => String(a || "").trim().toLowerCase())
    .filter((a) => a && a !== "basics");
  const occasions = (item.occasions || [])
    .map((o) => String(o || "").trim().toLowerCase())
    .filter(Boolean);
  const pattern = String(item.pattern ?? patternMap[item.id] ?? "").trim().toLowerCase();
  const hasPrint = Boolean(
    pattern && pattern !== "solid" && pattern !== "plain" && pattern !== "none"
  );
  return { fam, sec, undertone, aesthetics, occasions, pattern, hasPrint };
}

const NEUTRAL_COLOR_FAMILIES = new Set(["black", "white", "gray", "grey", "brown", "metallic"]);

export function classifyPairingTraits(itemA, itemB, patternMap = {}) {
  const a = getItemPairingMeta(itemA, patternMap);
  const b = getItemPairingMeta(itemB, patternMap);
  const aesSetB = new Set(b.aesthetics);
  const occSetB = new Set(b.occasions);

  const sharedAes = a.aesthetics.filter((x) => aesSetB.has(x));
  const sharedOcc = a.occasions.filter((x) => occSetB.has(x));
  const pullsA = Boolean(a.fam && b.sec.has(a.fam));
  const pullsB = Boolean(b.fam && a.sec.has(b.fam));
  const sharedSec = Array.from(a.sec).filter((c) => b.sec.has(c));
  const hasSharedAccent = pullsA || pullsB || sharedSec.length > 0;
  const isTonal = Boolean(a.fam && b.fam && a.fam === b.fam);
  const hasNeutralAnchor = NEUTRAL_COLOR_FAMILIES.has(a.fam) || NEUTRAL_COLOR_FAMILIES.has(b.fam);
  const isContrast = Boolean(
    a.fam && b.fam && a.fam !== b.fam && !NEUTRAL_COLOR_FAMILIES.has(a.fam) && !NEUTRAL_COLOR_FAMILIES.has(b.fam)
  );
  const isSamePrint = Boolean(a.hasPrint && b.hasPrint && a.pattern === b.pattern);
  const isMixedPrint = Boolean(a.hasPrint && b.hasPrint && a.pattern !== b.pattern);
  const isPrintWithSolid = Boolean(a.hasPrint !== b.hasPrint);

  const aesPairKeys = [];
  if (a.aesthetics.length > 0 && b.aesthetics.length > 0) {
    const unique = new Set();
    a.aesthetics.slice(0, 3).forEach((xa) => {
      b.aesthetics.slice(0, 3).forEach((xb) => {
        if (xa === xb) return;
        unique.add([xa, xb].sort().join("::"));
      });
    });
    aesPairKeys.push(...unique);
  }

  return {
    metaA: a,
    metaB: b,
    sharedAes,
    sharedOcc,
    pullsA,
    pullsB,
    sharedSec,
    hasSharedAccent,
    isTonal,
    hasNeutralAnchor,
    isContrast,
    isSamePrint,
    isMixedPrint,
    isPrintWithSolid,
    aesPairKeys,
  };
}

export function buildPairingTasteProfile(outfits = [], itemsById = {}, pairingFeedback = {}, patternMap = {}) {
  const counts = {
    tonal: 0,
    contrast: 0,
    accent: 0,
    mixedPrint: 0,
    samePrint: 0,
    neutral: 0,
  };
  const aesPairBoosts = {};
  const dismissedPairKeys = new Set();
  const likedPairKeys = new Set();
  const sampleItems = Object.values(itemsById || {});
  const byId = itemsById && Object.keys(itemsById).length > 0 ? itemsById : {};
  let totalPairs = 0;

  const applyTraits = (itemA, itemB, delta) => {
    if (!itemA || !itemB || itemA.id === itemB.id) return;
    const t = classifyPairingTraits(itemA, itemB, patternMap);
    if (t.isTonal) counts.tonal += delta;
    if (t.isContrast) counts.contrast += delta;
    if (t.hasSharedAccent) counts.accent += delta;
    if (t.isMixedPrint) counts.mixedPrint += delta;
    if (t.isSamePrint) counts.samePrint += delta;
    if (t.hasNeutralAnchor) counts.neutral += delta;
    t.aesPairKeys.forEach((k) => {
      aesPairBoosts[k] = (aesPairBoosts[k] || 0) + delta;
    });
    if (delta > 0) totalPairs += 1;
  };

  // Automatically learn from every saved outfit
  (outfits || []).forEach((outfit) => {
    if (!outfit || outfit.deleted_at) return;
    const ids = (outfit.outfit_items || []).map((l) => l.item_id).filter(Boolean);
    const linked = ids.map((id) => byId[id]).filter(Boolean);
    for (let i = 0; i < linked.length; i++) {
      for (let j = i + 1; j < linked.length; j++) {
        likedPairKeys.add(makeSetPairKey(linked[i].id, linked[j].id));
        applyTraits(linked[i], linked[j], 1);
      }
    }
  });

  // Reinforce with explicit "+ Look" picks and "×" dismissals from Pairs well with
  const likedList = Array.isArray(pairingFeedback?.liked) ? pairingFeedback.liked : [];
  likedList.forEach((key) => {
    likedPairKeys.add(key);
    const [idA, idB] = String(key).split("::");
    applyTraits(byId[idA], byId[idB], 1.5);
  });

  const dismissedList = Array.isArray(pairingFeedback?.dismissed) ? pairingFeedback.dismissed : [];
  dismissedList.forEach((key) => {
    dismissedPairKeys.add(key);
    const [idA, idB] = String(key).split("::");
    applyTraits(byId[idA], byId[idB], -1.25);
  });

  const clampBias = (val) => Math.max(-2.5, Math.min(2.5, val * 0.35));

  return {
    totalPairs,
    hasData: totalPairs > 0 || dismissedList.length > 0 || sampleItems.length === 0,
    tonalBias: clampBias(counts.tonal),
    contrastBias: clampBias(counts.contrast),
    accentBias: clampBias(counts.accent),
    mixedPrintBias: clampBias(counts.mixedPrint),
    samePrintBias: clampBias(counts.samePrint),
    neutralBias: clampBias(counts.neutral),
    aesPairBoosts,
    dismissedPairKeys,
    likedPairKeys,
  };
}

export function findPairsWellWithItems(targetItem, poolItems, options = {}) {
  if (!targetItem || !targetItem.id) return [];
  const {
    maxResults = 6,
    setByItemId = {},
    brandMap = {},
    patternMap = {},
    tasteProfile = null,
  } = options;

  const targetCat = (targetItem.category || "").trim();
  const targetSetId = setByItemId[targetItem.id]?.id || null;
  const targetBrand = String(targetItem.brand ?? brandMap[targetItem.id] ?? "").trim().toLowerCase();
  const targetKw = extractTextureKeywords(targetItem.name);
  const dismissedKeys = tasteProfile?.dismissedPairKeys || new Set();
  const likedKeys = tasteProfile?.likedPairKeys || new Set();

  const scored = [];
  for (const cand of poolItems) {
    if (!cand || !cand.id || cand.id === targetItem.id || !cand.image_url) continue;
    if (targetSetId && setByItemId[cand.id]?.id === targetSetId) continue;

    const candCat = (cand.category || "").trim();
    if (targetCat && candCat && candCat === targetCat) continue;

    const pairKey = makeSetPairKey(targetItem.id, cand.id);
    if (dismissedKeys.has(pairKey)) continue;

    const t = classifyPairingTraits(targetItem, cand, patternMap);
    const candBrand = String(cand.brand ?? brandMap[cand.id] ?? "").trim().toLowerCase();
    const candKw = extractTextureKeywords(cand.name);
    const learnedAesBoost = t.aesPairKeys.reduce(
      (best, k) => Math.max(best, Math.max(-2, Math.min(3, (tasteProfile?.aesPairBoosts?.[k] || 0) * 0.8))),
      0
    );

    let score = 0;
    const reasons = [];

    if (t.sharedAes.length > 0) {
      score += Math.min(6, t.sharedAes.length * 3);
      reasons.push(t.sharedAes[0][0].toUpperCase() + t.sharedAes[0].slice(1));
    } else if (learnedAesBoost >= 0.8) {
      score += 2.5 + learnedAesBoost;
      reasons.push("Your style");
    }

    if (t.sharedOcc.length > 0) {
      score += Math.min(3, t.sharedOcc.length * 1.5);
    }

    // Balanced color scoring: low-key tonal, neutral anchors, AND intentional contrast all shine
    if (t.pullsA || t.pullsB) {
      score += 3.5 + (tasteProfile?.accentBias || 0);
      if (!reasons[0]) reasons.push("Color echo");
    } else if (t.isTonal) {
      score += 3 + (tasteProfile?.tonalBias || 0);
      if (!reasons[0]) reasons.push(`Tonal ${cand.color_family}`);
    } else if (t.isContrast && t.hasSharedAccent && (t.sharedAes.length > 0 || learnedAesBoost > 0)) {
      score += 3.5 + (tasteProfile?.contrastBias || 0) * 0.5 + (tasteProfile?.accentBias || 0) * 0.5;
      if (!reasons[0]) {
        const accent = t.sharedSec[0] ? t.sharedSec[0][0].toUpperCase() + t.sharedSec[0].slice(1) : "";
        reasons.push(accent ? `${accent} accent` : "Sharp contrast");
      }
    } else if (t.hasSharedAccent) {
      score += 2.5 + (tasteProfile?.accentBias || 0) * 0.5;
      if (!reasons[0]) reasons.push("Shared accent");
    } else if (t.hasNeutralAnchor) {
      score += 2.5 + (tasteProfile?.neutralBias || 0) * 0.5;
      if (!reasons[0]) reasons.push("Easy neutral");
    }

    if (
      t.metaA.undertone &&
      t.metaB.undertone &&
      (t.metaA.undertone === t.metaB.undertone || t.metaA.undertone === "neutral" || t.metaB.undertone === "neutral")
    ) {
      score += 1.25;
    }

    // Print scoring: allow bold print-mixing when style/accent supports it, and adapt from user feedback
    const sharedKw = Array.from(targetKw).filter((k) => candKw.has(k));
    if (t.isSamePrint && (t.sharedAes.length > 0 || t.hasSharedAccent || t.isTonal)) {
      score += 2.25 + (tasteProfile?.samePrintBias || 0);
      if (!reasons[0]) reasons.push(cand.pattern ?? patternMap[cand.id]);
    } else if (t.isMixedPrint) {
      const hasPrintSupport = t.sharedAes.length > 0 || t.hasSharedAccent || learnedAesBoost > 0;
      const baseMix = hasPrintSupport ? 1.5 : -0.75;
      score += baseMix + (tasteProfile?.mixedPrintBias || 0);
      if (hasPrintSupport && !reasons[0]) reasons.push("Print mix");
    } else if (t.isPrintWithSolid && (t.hasSharedAccent || t.hasNeutralAnchor || t.isTonal)) {
      score += 1.75;
    } else if (sharedKw.length > 0 && !GENERIC_PRINT_KEYWORDS.has(sharedKw[0])) {
      score += 1.25;
    }

    if (targetBrand && candBrand && targetBrand === candBrand) {
      score += 1;
    }

    if (likedKeys.has(pairKey)) {
      score += 1.5;
      if (!reasons[0]) reasons.push("Worn together");
    }

    // Avoid mismatched vibes unless the user's own saved looks teach us they like pairing them
    const hasCohesion =
      t.sharedAes.length > 0 ||
      t.sharedOcc.length > 0 ||
      learnedAesBoost >= 0.8 ||
      (t.isPrintWithSolid && t.hasNeutralAnchor) ||
      (t.isTonal && (t.hasNeutralAnchor || t.hasSharedAccent));

    if (hasCohesion && score >= 4) {
      scored.push({
        item: cand,
        score,
        reason: reasons[0] || "Easy pairing",
      });
    }
  }

  scored.sort((a, b) => b.score - a.score);

  const picked = [];
  const catCounts = {};
  for (const entry of scored) {
    if (picked.length >= maxResults) break;
    const cat = entry.item.category || "Other";
    if ((catCounts[cat] || 0) >= 2) continue;
    catCounts[cat] = (catCounts[cat] || 0) + 1;
    picked.push(entry);
  }
  return picked;
}

export function findSuggestedSetGroups(poolItems, setByItemId, brandMap, dismissedSet, maxGroups = 12, patternMap = {}) {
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
    const orderedMembers = sortSetMembers(freshMembers);
    const key = [...orderedMembers.map((m) => m.id)].sort().join("|");
    groups.push({
      key,
      name: suggestSetName(orderedMembers),
      reason: edge.reason,
      score: edge.score,
      items: orderedMembers,
      pairKeys,
    });
    if (groups.length >= maxGroups) break;
  }
  return groups;
}

export function normalizeNameForMatch(raw) {
  return (raw || "")
    .toLowerCase()
    .replace(/\(copy\)/gi, " ")
    .replace(/\b(the|a|an)\b/g, " ")
    .replace(/[^a-z0-9\s]/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

export function buildBuyCue(pieceSpec) {
  const catLabel = (pieceSpec?.category || "piece").toLowerCase();
  const query = (pieceSpec?.query || "").trim();
  if (query) return `Look for a ${query}`;
  return `Look for a ${catLabel}`;
}

export function matchDetectedPiecesToCloset(detectedPieces, aesthetics, closetItems) {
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

export function normalizeDuplicateToken(t) {
  if (
    t.length > 3 &&
    t.endsWith("s") &&
    ![
      "dress", "jeans", "shorts", "pants", "trousers", "boots", "heels", "flats",
      "loafers", "sneakers", "sandals", "mules", "clogs", "hoops", "earrings", "sunglasses",
    ].includes(t)
  ) {
    return t.slice(0, -1);
  }
  return t;
}

export function findDuplicateMatch(candidate, existingItems, savedQueueEntries = []) {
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

export function toggleInArray(arr, value) {
  return arr.includes(value) ? arr.filter((v) => v !== value) : [...arr, value];
}

export function inferSeasons(canvasItems) {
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

export function buildOutfitDescription(canvasItems) {
  if (!canvasItems.length) return "";
  const colors = Array.from(
    new Set(canvasItems.flatMap((i) => [i.color_name || i.color_family, ...(i.secondary_colors || [])]).filter(Boolean))
  ).slice(0, 3);
  const categories = Array.from(new Set(canvasItems.map((i) => i.category).filter(Boolean)));
  const pieceSummary =
    categories.length <= 3
      ? categories.map((c) => c.toLowerCase()).join(", ")
      : `${canvasItems.length} layered pieces`;
  const colorPart = colors.length ? ` in ${colors.join(" and ")}` : "";
  return `${pieceSummary}${colorPart}.`.replace(/^./, (ch) => ch.toUpperCase());
}

export function getItemColorScore(item) {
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

export function getOutfitColorMetric(linkedPieces) {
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

export function hashString(str) {
  let h = 2166136261;
  for (let i = 0; i < str.length; i += 1) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return h >>> 0;
}

export function getMoodboardLayout(category, index = 0, options = {}) {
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

export function getSortLabel(sortBy, sortDir) {
  const opt = SORT_OPTIONS.find((o) => o.key === sortBy) || SORT_OPTIONS[0];
  return sortDir === "asc" ? opt.ascLabel : opt.descLabel;
}

export function pickWordplayTitles(canvasItems, aesthetics = []) {
  const hay = [...aesthetics, ...canvasItems.flatMap((i) => i.aesthetics || [])]
    .join(" ")
    .toLowerCase();
  if (/ballet|barre|pointe/.test(hay)) return WORDPLAY_TITLE_POOLS.ballet;
  if (/19|wwii|edward|vintage|heritage|paperboy|egypt/.test(hay)) return WORDPLAY_TITLE_POOLS.vintage;
  if (/evening|night|goth|sleaze/.test(hay)) return WORDPLAY_TITLE_POOLS.evening;
  return WORDPLAY_TITLE_POOLS.general;
}

export function buildInsightSnapshot(activeItems, allOutfits) {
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

export function validateAndBuildItemPayload(form, nativeColumns = null) {
  if (!form.image_url?.trim()) {
    return { error: "Please upload a photo or paste a photo URL before saving" };
  }
  if (!form.name?.trim() || !form.category || !form.status || !form.color_family) {
    return { error: "Please fill out Name, Category, Status and Primary color" };
  }

  const secondaryColors = (Array.isArray(form.secondary_colors) ? form.secondary_colors : [])
    .filter((c) => c && c !== form.color_family)
    .slice(0, MAX_SECONDARY_COLORS);

  const payload = {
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
  };

  if (nativeColumns?.brand) {
    payload.brand = (form.brand || "").trim() || null;
  }
  if (nativeColumns?.pattern) {
    payload.pattern = (form.pattern || "").trim() || null;
  }

  return { payload };
}

export function extractAiSnapshot(data) {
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

export function normalizeCorrectionMemory(raw) {
  if (!raw || typeof raw !== "object" || !Array.isArray(raw.events)) return { events: [] };
  return { events: raw.events.slice(0, MAX_CORRECTION_EVENTS) };
}

export function computeCorrectionEvent(aiOriginal, savedForm) {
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

export function summarizeCorrectionMemory(memory) {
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

export function dedupeCaseInsensitive(list) {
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

export function buildSyncedSetFields(payload, form) {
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
