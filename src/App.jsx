import React, { useState, useEffect, useMemo, useCallback, useRef, useDeferredValue } from "react";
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
  Scissors,
} from "lucide-react";
import { supabase } from "./supabaseClient";
import {
  WEEKLY_TREND_MS,
  BULK_MAX_FILES,
  INFINITE_SCROLL_STEP,
  MAX_SECONDARY_COLORS,
  ROLLING_ANALYSIS_WINDOW,
  MAX_CORRECTION_EVENTS,
  BRAND_COLORS,
  ITEM_STATUS_HEX,
  STARTER_TREND_SOURCES,
  STARTER_TREND_CARDS,
  DEFAULT_WEEKLY_TRENDS,
  DEFAULT_PHOTO_EDIT,
  CITY_SUGGESTIONS,
  INTENTIONAL_TILTS,
  CATEGORIES,
  MULTI_SUGGEST_CATEGORIES,
  NO_PATTERN_AUDIT_CATEGORIES,
  COLOR_FAMILY_DATA,
  UNDERTONE_OPTIONS,
  ITEM_STATUS_OPTIONS,
  OUTFIT_STATUS_OPTIONS,
  SEASON_OPTIONS,
  OCCASION_OPTIONS,
  PRACTICALITY_OPTIONS,
  ALL_OCCASION_AND_PRACTICALITY_TAGS,
  TAG_EMOJI_MAP,
  EXTRA_SUGGESTION_CATEGORIES,
  EMPTY_PIECE,
  STICKER_FILTER,
  CANONICAL_AESTHETICS,
  AESTHETIC_ALIAS_MAP,
  PATTERN_OPTIONS,
  SHADE_SUGGESTIONS_BY_FAMILY,
} from "./constants/closet";
import {
  uploadToImageKit,
  uploadImageUrlToImageKit,
  isImageKitUrl,
  buildImageKitUrl,
  withTransparentBg,
  withAutoTrim,
  hasStrongBgRemoved,
  hasBgRemoved,
  hasImageKitAutoTrim,
  getImageKitRotation,
  hasImageKitFlipH,
  hasImageKitEdits,
  bakePhotoEditsToFile,
  analyzeItemPhoto,
  exportOutfitCanvasPng,
} from "./utils/image";
import {
  getItemColorFamilies,
  getOutfitColorPalette,
  scoreItemForTrend,
  normalizeExternalUrl,
  getHostnameLabel,
  normalizePracticalityTag,
  formatUsDate,
  formatInsightTimestamp,
  getLocalTodayIso,
  isTripActive,
  isExpiredSoftDelete,
  suggestSetName,
  sortSetMembers,
  makeSetPairKey,
  scoreSetMatchPair,
  findSuggestedSetGroups,
  buildPairingTasteProfile,
  findPairsWellWithItems,
  matchDetectedPiecesToCloset,
  findDuplicateMatch,
  toggleInArray,
  inferSeasons,
  buildOutfitDescription,
  getItemColorScore,
  getOutfitColorMetric,
  getMoodboardLayout,
  pickWordplayTitles,
  buildInsightSnapshot,
  validateAndBuildItemPayload,
  extractAiSnapshot,
  normalizeCorrectionMemory,
  computeCorrectionEvent,
  summarizeCorrectionMemory,
  dedupeCaseInsensitive,
  buildSyncedSetFields,
} from "./utils/closet";
import { usePersistedState } from "./hooks/usePersistedState";
import {
  HangerIcon,
  ColorDot,
  FabricSwatch,
  ActionIcon,
  GlassToolbarButton,
  CardCheckbox,
  SortDropdown,
  TagTypeahead,
} from "./components/ClosetPrimitives";
import ClosetCard from "./components/ClosetCard";
import SuggestedSetsDrawer from "./components/SuggestedSetsDrawer";
import NeedsDetailsDrawer from "./components/NeedsDetailsDrawer";
import PieceDetailsModal from "./components/PieceDetailsModal";
import PhotoCropModal from "./components/PhotoCropModal";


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
  const [pairingFeedback, setPairingFeedback] = usePersistedState(
    "ffat_pairing_taste",
    { liked: [], dismissed: [] },
    (parsed) => ({
      liked: Array.isArray(parsed?.liked) ? parsed.liked : [],
      dismissed: Array.isArray(parsed?.dismissed) ? parsed.dismissed : [],
    })
  );
  const pairingFeedbackRef = useRef({ liked: [], dismissed: [] });
  useEffect(() => {
    pairingFeedbackRef.current = pairingFeedback;
  }, [pairingFeedback]);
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
  const [auditSkippedKeys, setAuditSkippedKeys] = usePersistedState(
    "ffat_audit_skipped",
    [],
    (parsed) => (Array.isArray(parsed) ? parsed : [])
  );
  const auditSkippedRef = useRef([]);
  useEffect(() => {
    auditSkippedRef.current = auditSkippedKeys;
  }, [auditSkippedKeys]);
  const [auditSessionNotes, setAuditSessionNotes] = useState({});
  const [auditSessionSnapshot, setAuditSessionSnapshot] = useState({});
  const returnToAuditRef = useRef(false);
  const auditScrollTopRef = useRef(0);
  const [showCropModal, setShowCropModal] = useState(false);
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

  const nativeItemColumnsRef = useRef({ brand: false, pattern: false, set_id: false });
  const addToCanvasRef = useRef(null);
  const restoreItemsRef = useRef(null);

  const saveItemMetaBatch = useCallback(
    (entries, valueKey, ref, setter, stateKey) => {
      if (!Array.isArray(entries) || entries.length === 0) return;
      const next = { ...(ref.current || {}) };
      const changedEntries = [];
      entries.forEach((entry) => {
        const id = entry?.id;
        if (!id) return;
        const clean = String(entry[valueKey] || "").trim();
        if (clean) {
          if (next[id] !== clean) {
            next[id] = clean;
            changedEntries.push({ id, value: clean });
          }
        } else if (Object.prototype.hasOwnProperty.call(next, id)) {
          delete next[id];
          changedEntries.push({ id, value: null });
        }
      });
      if (changedEntries.length === 0) return;
      ref.current = next;
      setter(next);
      syncAppState(stateKey, next);
      if (nativeItemColumnsRef.current?.[valueKey]) {
        changedEntries.forEach(({ id, value }) => {
          supabase.from("items").update({ [valueKey]: value }).eq("id", id).then(() => {}, () => {});
        });
      }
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

  const recordPairingFeedback = useCallback(
    (itemA, itemB, kind) => {
      if (!itemA?.id || !itemB?.id || itemA.id === itemB.id) return;
      const key = makeSetPairKey(itemA.id, itemB.id);
      const curr = pairingFeedbackRef.current || { liked: [], dismissed: [] };
      const nextLiked = kind === "like"
        ? Array.from(new Set([key, ...(curr.liked || [])])).slice(0, 300)
        : (curr.liked || []).filter((k) => k !== key);
      const nextDismissed = kind === "dismiss"
        ? Array.from(new Set([key, ...(curr.dismissed || [])])).slice(0, 300)
        : (curr.dismissed || []).filter((k) => k !== key);
      const next = { liked: nextLiked, dismissed: nextDismissed };
      pairingFeedbackRef.current = next;
      setPairingFeedback(next);
      syncAppState("pairing_taste_memory", next);
    },
    [syncAppState, setPairingFeedback]
  );

  const syncSetMemberTags = useCallback(
    async (memberIds, explicitTags = null) => {
      const uniqueIds = Array.from(new Set((memberIds || []).filter(Boolean)));
      if (uniqueIds.length < 2) return null;
      const memberObjects = items.filter((i) => uniqueIds.includes(i.id));
      const pickConsensusValue = (values) => {
        const counts = new Map();
        let bestVal = "";
        let bestCount = 0;
        for (const raw of values) {
          const clean = String(raw || "").trim();
          if (!clean) continue;
          const key = clean.toLowerCase();
          const entry = counts.get(key) || { value: clean, count: 0 };
          entry.count += 1;
          counts.set(key, entry);
          if (entry.count > bestCount) {
            bestCount = entry.count;
            bestVal = entry.value;
          }
        }
        return bestVal;
      };
      const syncedAesthetics = explicitTags
        ? dedupeCaseInsensitive(explicitTags.aesthetics || [])
        : dedupeCaseInsensitive(memberObjects.flatMap((m) => (Array.isArray(m.aesthetics) ? m.aesthetics : [])));
      const syncedOccasions = explicitTags
        ? dedupeCaseInsensitive((explicitTags.occasions || []).map(normalizePracticalityTag))
        : dedupeCaseInsensitive(
            memberObjects.flatMap((m) => (Array.isArray(m.occasions) ? m.occasions : [])).map(normalizePracticalityTag)
          );
      const explicitSource = explicitTags && typeof explicitTags.source === "string" ? explicitTags.source.trim() : "";
      const syncedSource = explicitSource || pickConsensusValue(memberObjects.map((m) => m.source));
      const currentBrands = itemBrandsRef.current || {};
      const explicitBrand = explicitTags && typeof explicitTags.brand === "string" ? explicitTags.brand.trim() : "";
      const syncedBrand = explicitBrand || pickConsensusValue(memberObjects.map((m) => currentBrands[m.id]));

      const itemPatch = {
        aesthetics: syncedAesthetics,
        occasions: syncedOccasions,
        ...(syncedSource ? { source: syncedSource } : {}),
      };
      setItems((prev) =>
        prev.map((i) => (uniqueIds.includes(i.id) ? { ...i, ...itemPatch } : i))
      );
      setCanvasItems((prev) =>
        prev.map((i) => (uniqueIds.includes(i.id) ? { ...i, ...itemPatch } : i))
      );
      if (syncedBrand) {
        const nextBrands = { ...currentBrands };
        let brandChanged = false;
        uniqueIds.forEach((id) => {
          if (nextBrands[id] !== syncedBrand) {
            nextBrands[id] = syncedBrand;
            brandChanged = true;
          }
        });
        if (brandChanged) {
          itemBrandsRef.current = nextBrands;
          setItemBrands(nextBrands);
          syncAppState("item_brands", nextBrands);
          if (nativeItemColumnsRef.current?.brand) {
            supabase.from("items").update({ brand: syncedBrand }).in("id", uniqueIds).then(() => {}, () => {});
          }
        }
      }
      try {
        await supabase
          .from("items")
          .update(itemPatch)
          .in("id", uniqueIds);
      } catch {}
      return {
        aesthetics: syncedAesthetics,
        occasions: syncedOccasions,
        ...(syncedSource ? { source: syncedSource } : {}),
        ...(syncedBrand ? { brand: syncedBrand } : {}),
      };
    },
    [items, setItemBrands, syncAppState]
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
      let activeSetId = null;
      if (existingEntry) {
        activeSetId = existingEntry.id;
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
        activeSetId = setId;
        const memberObjects = items.filter((i) => uniqueIds.includes(i.id));
        const name = preferredName?.trim() || suggestSetName(memberObjects);
        currentSets[setId] = { id: setId, name, itemIds: uniqueIds };
      }
      itemSetsRef.current = currentSets;
      setItemSets(currentSets);
      syncAppState("item_sets", currentSets);
      if (nativeItemColumnsRef.current?.set_id && activeSetId) {
        supabase.from("items").update({ set_id: activeSetId }).in("id", allMemberIds).then(() => {}, () => {});
      }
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
      const removedIds = Array.isArray(currentSets[setId].itemIds) ? currentSets[setId].itemIds : [];
      delete currentSets[setId];
      itemSetsRef.current = currentSets;
      setItemSets(currentSets);
      syncAppState("item_sets", currentSets);
      if (nativeItemColumnsRef.current?.set_id && removedIds.length > 0) {
        supabase.from("items").update({ set_id: null }).in("id", removedIds).then(() => {}, () => {});
      }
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
  const [removingBg, setRemovingBg] = useState(false);
  const [photoEditError, setPhotoEditError] = useState("");
  const photoPanDragRef = useRef(null);
  const [savingItem, setSavingItem] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);
  const [hasAnalyzedCurrentPhoto, setHasAnalyzedCurrentPhoto] = useState(false);
  const lastAutoAnalyzedUrlRef = useRef("");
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
    ])
      .filter((p) => !/^(solid|plain|none)$/i.test(String(p || "").trim()))
      .sort((a, b) => a.localeCompare(b));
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

        const sampleItem = loadedItems[0] || null;
        const nativeCols = sampleItem
          ? {
              brand: Object.prototype.hasOwnProperty.call(sampleItem, "brand"),
              pattern: Object.prototype.hasOwnProperty.call(sampleItem, "pattern"),
              set_id: Object.prototype.hasOwnProperty.call(sampleItem, "set_id"),
            }
          : { brand: false, pattern: false, set_id: false };
        nativeItemColumnsRef.current = nativeCols;

        const nativeBrands = {};
        const nativePatterns = {};
        if (nativeCols.brand) {
          loadedItems.forEach((it) => {
            if (it.brand && String(it.brand).trim()) nativeBrands[it.id] = String(it.brand).trim();
          });
        }
        if (nativeCols.pattern) {
          loadedItems.forEach((it) => {
            if (it.pattern && String(it.pattern).trim()) nativePatterns[it.id] = String(it.pattern).trim();
          });
        }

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
              "pairing_taste_memory",
              "audit_skipped_fields",
              "style_insights_history",
              "trend_cards",
              "weekly_trend_feed",
              "ai_correction_memory",
            ]);
          let mergedBrands = { ...nativeBrands };
          let mergedPatterns = { ...nativePatterns };
          let sawBrandsRow = false;
          let sawPatternsRow = false;
          (stateRows || []).forEach((row) => {
            if (row.key === "item_sets" && row.value && typeof row.value === "object") {
              itemSetsRef.current = row.value;
              setItemSets(row.value);
            }
            if (row.key === "item_brands" && row.value && typeof row.value === "object") {
              sawBrandsRow = true;
              mergedBrands = nativeCols.brand ? { ...row.value, ...nativeBrands } : row.value;
            }
            if (row.key === "item_patterns" && row.value && typeof row.value === "object") {
              sawPatternsRow = true;
              mergedPatterns = nativeCols.pattern ? { ...row.value, ...nativePatterns } : row.value;
            }
            if (row.key === "dismissed_set_pairs" && Array.isArray(row.value)) {
              dismissedSetPairsRef.current = row.value;
              setDismissedSetPairs(row.value);
            }
            if (row.key === "pairing_taste_memory" && row.value && typeof row.value === "object") {
              const normalized = {
                liked: Array.isArray(row.value.liked) ? row.value.liked : [],
                dismissed: Array.isArray(row.value.dismissed) ? row.value.dismissed : [],
              };
              pairingFeedbackRef.current = normalized;
              setPairingFeedback(normalized);
            }
            if (row.key === "audit_skipped_fields" && Array.isArray(row.value)) {
              auditSkippedRef.current = row.value;
              setAuditSkippedKeys(row.value);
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
          if (sawBrandsRow || nativeCols.brand) {
            itemBrandsRef.current = mergedBrands;
            setItemBrands(mergedBrands);
          }
          if (sawPatternsRow || nativeCols.pattern) {
            itemPatternsRef.current = mergedPatterns;
            setItemPatterns(mergedPatterns);
          }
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
    returnToAuditRef.current = false;
    auditScrollTopRef.current = 0;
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
    setRemovingBg(false);
    setHasAnalyzedCurrentPhoto(false);
    lastAutoAnalyzedUrlRef.current = "";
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
    setRemovingBg(false);
    setHasAnalyzedCurrentPhoto(true);
    lastAutoAnalyzedUrlRef.current = item.image_url || "";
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

  const getBasePhotoKey = (url) => {
    const clean = String(url || "").trim();
    if (!clean) return "";
    if (!isImageKitUrl(clean)) return clean;
    try {
      const parsed = new URL(clean);
      return `${parsed.origin}${parsed.pathname.replace(/\/tr:[^/]+\//, "/")}`;
    } catch {
      return clean;
    }
  };

  const runAutoFill = async (imageUrl, queueEntryId = null, force = false, managedByWorker = false) => {
    if (!imageUrl) return;
    setAutofillError("");
    const baseKey = getBasePhotoKey(imageUrl);
    if (baseKey) lastAutoAnalyzedUrlRef.current = baseKey;
    if (!queueEntryId || queueRef.current[queueIndexRef.current]?.id === queueEntryId) {
      setHasAnalyzedCurrentPhoto(true);
    }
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

  const handleApplyCropFile = async (file) => {
    const uploadedUrl = await uploadToImageKit(file);
    setItemForm((prev) => ({ ...prev, image_url: uploadedUrl }));
    if (uploadQueue.length > 0 && queueRef.current[queueIndex]) {
      const updated = queueRef.current.map((q, idx) =>
        idx === queueIndex
          ? { ...q, form: { ...q.form, image_url: uploadedUrl }, photoEdit: DEFAULT_PHOTO_EDIT }
          : q
      );
      queueRef.current = updated;
      setUploadQueue(updated);
    }
    setPhotoEdit(DEFAULT_PHOTO_EDIT);
    setPhotoEditError("");
    setShowCropModal(false);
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

  const preloadImageUrl = (url, timeoutMs = 20000) =>
    new Promise((resolve, reject) => {
      const img = new Image();
      const timer = setTimeout(() => {
        img.onload = null;
        img.onerror = null;
        reject(new Error("Background removal timed out."));
      }, timeoutMs);
      img.onload = () => {
        clearTimeout(timer);
        resolve(url);
      };
      img.onerror = () => {
        clearTimeout(timer);
        reject(new Error("Could not load cutout image."));
      };
      img.src = url;
    });

  const handleRemoveBackgroundNow = async () => {
    const currentUrl = String(itemForm.image_url || "").trim();
    if (!currentUrl || removingBg || hasStrongBgRemoved(currentUrl)) return;
    setRemovingBg(true);
    setPhotoEditError("");
    try {
      let sourceUrl = currentUrl;
      if (!isImageKitUrl(sourceUrl)) {
        sourceUrl = await uploadImageUrlToImageKit(sourceUrl);
      }
      const primaryUrl = withTransparentBg(sourceUrl, { engine: "removedotbg" });
      let finalUrl = primaryUrl;
      try {
        await preloadImageUrl(primaryUrl);
      } catch {
        const fallbackUrl = withTransparentBg(sourceUrl, { engine: "bgremove" });
        await preloadImageUrl(fallbackUrl);
        finalUrl = fallbackUrl;
      }
      lastAutoAnalyzedUrlRef.current = getBasePhotoKey(finalUrl);
      setItemForm((prev) => ({ ...prev, image_url: finalUrl }));
      if (uploadQueue.length > 0 && queueRef.current[queueIndex]) {
        const updated = queueRef.current.map((q, idx) =>
          idx === queueIndex ? { ...q, form: { ...q.form, image_url: finalUrl } } : q
        );
        queueRef.current = updated;
        setUploadQueue(updated);
      }
    } catch (err) {
      setPhotoEditError(err?.message || "Could not remove background for this photo.");
    } finally {
      setRemovingBg(false);
    }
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
    setRemovingBg(false);
    const analyzed =
      target.analysisState === "done" ||
      target.analysisState === "running" ||
      Boolean(target.aiOriginal);
    setHasAnalyzedCurrentPhoto(analyzed);
    lastAutoAnalyzedUrlRef.current = getBasePhotoKey(target.form?.image_url || "");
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
    const { error: validationError } = validateAndBuildItemPayload(itemForm, nativeItemColumnsRef.current);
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
      const { payload: finalPayload } = validateAndBuildItemPayload(formToSave, nativeItemColumnsRef.current);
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
    setRemovingBg(false);
    setHasAnalyzedCurrentPhoto(false);
    lastAutoAnalyzedUrlRef.current = "";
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
    if (editingItemId || savingItem) return null;
    const comparableItems = currentQueueSavedId ? items.filter((i) => i.id !== currentQueueSavedId) : items;
    return findDuplicateMatch(itemForm, comparableItems, savedQueueForms);
  }, [editingItemId, savingItem, currentQueueSavedId, itemForm, items, savedQueueForms]);
  const skippedEntries = useMemo(() => uploadQueue.filter((q) => q.status === "skipped"), [uploadQueue]);

  const exitQueueToCloset = () => {
    const shouldReturnToAudit = Boolean(editingItemId && returnToAuditRef.current);
    returnToAuditRef.current = false;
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
    if (shouldReturnToAudit) {
      setShowAuditDrawer(true);
    }
  };

  const performExitAction = (action) => {
    if (action?.type === "tab" && action.tabId && action.tabId !== "closet") {
      returnToAuditRef.current = false;
      auditScrollTopRef.current = 0;
    }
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
        const { error: validationError } = validateAndBuildItemPayload(entry.form, nativeItemColumnsRef.current);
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
        const { payload } = validateAndBuildItemPayload(entryForm, nativeItemColumnsRef.current);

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
    const { error: validationError } = validateAndBuildItemPayload(itemForm, nativeItemColumnsRef.current);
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
      const { payload: finalPayload } = validateAndBuildItemPayload(formToSave, nativeItemColumnsRef.current);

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
        const syncedTagsPayload = buildSyncedSetFields(finalPayload, formToSave);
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
      } else if (!stayOpen) {
        exitQueueToCloset();
        requestAnimationFrame(() => window.scrollTo({ top: 0, behavior: "smooth" }));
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

  const auditSkippedSet = useMemo(() => new Set(auditSkippedKeys), [auditSkippedKeys]);

  const appendAuditNote = useCallback((itemId, noteText, prevFilterMatch = null) => {
    setAuditSessionNotes((prev) => ({
      ...prev,
      [itemId]: Array.from(new Set([...(prev[itemId] || []), noteText])),
    }));
    if (prevFilterMatch) {
      setAuditSessionSnapshot((prev) => ({
        ...prev,
        [itemId]: prev[itemId] || prevFilterMatch,
      }));
    }
  }, []);

  const persistAuditSkippedKey = useCallback(
    (key) => {
      if (!key) return;
      const curr = auditSkippedRef.current || [];
      if (curr.includes(key)) return;
      const next = [...curr, key];
      auditSkippedRef.current = next;
      setAuditSkippedKeys(next);
      syncAppState("audit_skipped_fields", next);
    },
    [syncAppState, setAuditSkippedKeys]
  );

  const auditItems = useMemo(() => {
    const flaggedTagRe = /^grunge$/i;
    return items
      .filter((item) => item && !isItemDeleted(item) && !archivedSet.has(item.id))
      .map((item) => {
        const missing = [];
        const isDiy = Boolean(item.is_diy);
        const skipPatternForCategory = NO_PATTERN_AUDIT_CATEGORIES.has(item.category);
        if (!skipPatternForCategory && !itemPatterns[item.id] && !auditSkippedSet.has(`${item.id}:pattern`)) missing.push("pattern");
        if (!item.undertone && !auditSkippedSet.has(`${item.id}:undertone`)) missing.push("undertone");
        if (!item.color_name && !auditSkippedSet.has(`${item.id}:color_name`)) missing.push("color_name");
        if (!isDiy && !itemBrands[item.id] && !auditSkippedSet.has(`${item.id}:brand`)) missing.push("brand");
        if (!isDiy && !item.source && !auditSkippedSet.has(`${item.id}:source`)) missing.push("source");
        const flaggedTags = [];
        (Array.isArray(item.aesthetics) ? item.aesthetics : []).forEach((tag) => {
          const cleanTag = String(tag || "").trim();
          if (flaggedTagRe.test(cleanTag) && !auditSkippedSet.has(`${item.id}:tag:${cleanTag.toLowerCase()}`)) {
            flaggedTags.push(cleanTag);
          }
        });
        return { item, missing, flaggedTags };
      })
      .filter((entry) => entry.missing.length > 0 || entry.flaggedTags.length > 0);
  }, [items, isItemDeleted, archivedSet, itemPatterns, itemBrands, auditSkippedSet]);

  const filteredAuditItems = useMemo(() => {
    const activeById = new Map();
    auditItems.forEach((entry) => {
      activeById.set(entry.item.id, entry);
    });
    const matchesFilter = (entry) => {
      if (auditFilter === "all") return true;
      if (auditFilter === "tags") return entry.flaggedTags.length > 0;
      return entry.missing.includes(auditFilter);
    };
    const result = [];
    items.forEach((it) => {
      if (!it || isItemDeleted(it) || archivedSet.has(it.id)) return;
      const liveEntry = activeById.get(it.id);
      if (liveEntry && matchesFilter(liveEntry)) {
        result.push(liveEntry);
        return;
      }
      const snap = auditSessionSnapshot[it.id];
      if (!snap) return;
      const matchesSnap =
        auditFilter === "all" ||
        (auditFilter === "tags" && snap.flaggedTags?.length > 0) ||
        snap.missing?.includes(auditFilter);
      if (matchesSnap) {
        result.push(liveEntry || { item: it, missing: [], flaggedTags: [] });
      }
    });
    return result;
  }, [auditItems, auditFilter, auditSessionSnapshot, items, isItemDeleted, archivedSet]);

  const snapshotAuditEntry = useCallback(
    (itemId) => auditItems.find((e) => e.item.id === itemId) || null,
    [auditItems]
  );

  const handleSaveAuditField = async (itemId, field, rawVal) => {
    const clean = String(rawVal || "").trim();
    const labelMap = { pattern: "Pattern", undertone: "Undertone", color_name: "Shade", brand: "Brand", source: "Store" };
    const snap = snapshotAuditEntry(itemId);
    setAuditItemErrors((prev) => {
      if (!prev[itemId]) return prev;
      const next = { ...prev };
      delete next[itemId];
      return next;
    });
    if (field === "pattern") {
      saveItemPatternsBatch([{ id: itemId, pattern: clean }]);
      if (clean) {
        rememberSessionPattern(clean);
        appendAuditNote(itemId, `Saved ${labelMap[field]}: ${clean}`, snap);
      }
      return;
    }
    if (field === "brand") {
      saveItemBrandsBatch([{ id: itemId, brand: clean }]);
      if (clean) {
        rememberSessionBrand(clean);
        appendAuditNote(itemId, `Saved ${labelMap[field]}: ${clean}`, snap);
      }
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
    } else if (clean) {
      appendAuditNote(itemId, `Saved ${labelMap[field] || field}: ${clean}`, snap);
    }
  };

  const handleSkipAuditField = useCallback(
    (itemId, field, label) => {
      const snap = snapshotAuditEntry(itemId);
      persistAuditSkippedKey(`${itemId}:${field}`);
      appendAuditNote(itemId, `Skipped ${label}`, snap);
    },
    [snapshotAuditEntry, persistAuditSkippedKey, appendAuditNote]
  );

  const handleKeepFlaggedTag = useCallback(
    (itemId, tag) => {
      const snap = snapshotAuditEntry(itemId);
      const key = `${itemId}:tag:${String(tag).toLowerCase()}`;
      persistAuditSkippedKey(key);
      appendAuditNote(itemId, `Kept: ${tag}`, snap);
    },
    [snapshotAuditEntry, persistAuditSkippedKey, appendAuditNote]
  );

  const handleRemoveFlaggedTag = useCallback(
    async (item, tag) => {
      if (!item?.id || !tag) return;
      const snap = snapshotAuditEntry(item.id);
      const nextAesthetics = (Array.isArray(item.aesthetics) ? item.aesthetics : []).filter(
        (t) => String(t || "").trim().toLowerCase() !== String(tag).trim().toLowerCase()
      );
      setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, aesthetics: nextAesthetics } : i)));
      setCanvasItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, aesthetics: nextAesthetics } : i)));
      const { error } = await supabase.from("items").update({ aesthetics: nextAesthetics }).eq("id", item.id);
      if (error) {
        setAuditItemErrors((prev) => ({
          ...prev,
          [item.id]: String(error.message || "Could not remove tag.").split("\n")[0].slice(0, 120),
        }));
        return;
      }
      appendAuditNote(item.id, `Removed: ${tag}`, snap);
    },
    [snapshotAuditEntry, appendAuditNote]
  );

  const handleAddSuggestedTag = useCallback(
    async (item, tag) => {
      if (!item?.id || !tag) return;
      const snap = snapshotAuditEntry(item.id);
      const curr = Array.isArray(item.aesthetics) ? item.aesthetics : [];
      if (curr.some((t) => String(t || "").trim().toLowerCase() === String(tag).trim().toLowerCase())) return;
      const nextAesthetics = [...curr, tag];
      setItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, aesthetics: nextAesthetics } : i)));
      setCanvasItems((prev) => prev.map((i) => (i.id === item.id ? { ...i, aesthetics: nextAesthetics } : i)));
      const { error } = await supabase.from("items").update({ aesthetics: nextAesthetics }).eq("id", item.id);
      if (error) {
        setAuditItemErrors((prev) => ({
          ...prev,
          [item.id]: String(error.message || "Could not add tag.").split("\n")[0].slice(0, 120),
        }));
        return;
      }
      appendAuditNote(item.id, `Added: ${tag}`, snap);
    },
    [snapshotAuditEntry, appendAuditNote]
  );

  const handleFillAuditBlanks = async (entry) => {
    const requestedFields = entry.missing.filter((f) => ["pattern", "undertone", "color_name"].includes(f));
    if (!requestedFields.length || !entry.item.image_url || fillingAuditItemId) return;
    setFillingAuditItemId(entry.item.id);
    setAuditItemErrors((prev) => {
      const next = { ...prev };
      delete next[entry.item.id];
      return next;
    });
    try {
      const data = await analyzeItemPhoto(entry.item.image_url, null, {
        mode: "fill_blanks",
        missingFields: requestedFields,
        itemContext: {
          name: entry.item.name,
          category: entry.item.category,
          color_family: entry.item.color_family,
          undertone: entry.item.undertone,
        },
      });
      const addedNotes = [];
      if (requestedFields.includes("pattern") && !itemPatternsRef.current?.[entry.item.id]) {
        const cleanPat = String(data.pattern || "").trim();
        if (cleanPat && !/^(solid|plain|none)$/i.test(cleanPat)) {
          saveItemPatternsBatch([{ id: entry.item.id, pattern: cleanPat }]);
          rememberSessionPattern(cleanPat);
          addedNotes.push(`Pattern: ${cleanPat}`);
        } else {
          persistAuditSkippedKey(`${entry.item.id}:pattern`);
          addedNotes.push("No pattern (plain)");
        }
      }
      const patch = {};
      if (data.undertone && !entry.item.undertone) {
        patch.undertone = data.undertone;
        addedNotes.push(`Undertone: ${data.undertone}`);
      }
      if (data.color_name && !entry.item.color_name) {
        const nextShade = String(data.color_name).trim();
        patch.color_name = nextShade;
        addedNotes.push(`Shade: ${nextShade}`);
      }
      if (Object.keys(patch).length > 0) {
        setItems((prev) => prev.map((i) => (i.id === entry.item.id ? { ...i, ...patch } : i)));
        setCanvasItems((prev) => prev.map((i) => (i.id === entry.item.id ? { ...i, ...patch } : i)));
        const { error } = await supabase.from("items").update(patch).eq("id", entry.item.id);
        if (error) throw error;
      }
      if (addedNotes.length > 0) {
        appendAuditNote(entry.item.id, `Updated: ${addedNotes.join(", ")}`, entry);
      } else {
        appendAuditNote(entry.item.id, "No extra details found", entry);
      }
    } catch (err) {
      setAuditItemErrors((prev) => ({
        ...prev,
        [entry.item.id]: String(err?.message || "Could not recheck piece.").split("\n")[0].slice(0, 120),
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

  const deferredSearchQuery = useDeferredValue(searchQuery);

  const filteredAndSortedItems = useMemo(() => {
    const q = deferredSearchQuery.trim().toLowerCase();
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
  }, [activeClosetPool, favoritesOnly, favoriteSet, setsOnly, setByItemId, categoryFilters, colorFamilyFilters, undertoneFilters, statusFilters, occasionFilters, deferredSearchQuery, closetSortBy, closetSortDir, itemBrands, itemPatterns]);

  const handleToggleSelectItem = useCallback((itemId) => {
    setSelectedItemIds((prev) => toggleInArray(prev, itemId));
  }, []);

  const handleQuickAddItemToLook = useCallback((item) => {
    addToCanvasRef.current?.(item);
    setActiveTab("outfits");
    setOutfitView("style");
  }, []);

  const handleRestoreSingleItem = useCallback((item) => {
    restoreItemsRef.current?.([item]);
  }, []);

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
    return Array.from(byId.values()).map((group) => ({
      ...group,
      members: sortSetMembers(group.members),
    }));
  }, [setsOnly, filteredAndSortedItems, setByItemId]);

  const pairingTasteProfile = useMemo(() => {
    const byId = {};
    items.forEach((it) => {
      if (it?.id) byId[it.id] = it;
    });
    return buildPairingTasteProfile(outfits, byId, pairingFeedback, itemPatterns);
  }, [outfits, items, pairingFeedback, itemPatterns]);

  const detailPairsWellWith = useMemo(() => {
    if (!detailItem) return [];
    const pool = items.filter((it) => !isItemDeleted(it) && !archivedSet.has(it.id));
    return findPairsWellWithItems(detailItem, pool, {
      maxResults: 6,
      setByItemId,
      brandMap: itemBrands,
      patternMap: itemPatterns,
      tasteProfile: pairingTasteProfile,
    });
  }, [detailItem, items, isItemDeleted, archivedSet, setByItemId, itemBrands, itemPatterns, pairingTasteProfile]);

  useEffect(() => {
    const el = loadMoreSentinelRef.current;
    if (loading || activeTab !== "closet" || isAddingPiece || visibleCount >= filteredAndSortedItems.length) return;
    const loadNextBatch = () => {
      setVisibleCount((prev) => Math.min(filteredAndSortedItems.length, prev + INFINITE_SCROLL_STEP));
    };
    const observer = el
      ? new IntersectionObserver((entries) => {
          if (entries[0]?.isIntersecting) loadNextBatch();
        }, { rootMargin: "900px" })
      : null;
    if (observer && el) observer.observe(el);

    let rafId = 0;
    const handleScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        const nearBottom = window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 900;
        if (nearBottom) loadNextBatch();
      });
    };
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      observer?.disconnect();
      window.removeEventListener("scroll", handleScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [loading, activeTab, isAddingPiece, visibleCount, filteredAndSortedItems.length]);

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

  useEffect(() => {
    addToCanvasRef.current = addToCanvas;
    restoreItemsRef.current = restoreItems;
  });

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
                  <button
                    type="button"
                    onClick={() => toggleClosetTopFilter("favorites")}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs border ${favoritesOnly ? "bg-stone-900 text-white border-stone-900" : "bg-stone-50 border-stone-200 text-stone-700 hover:border-stone-300"}`}
                  >
                    <Heart className={`w-3 h-3 ${favoritesOnly ? "fill-current" : ""}`} />
                    <span>Favorites</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleClosetTopFilter("sets")}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs border ${setsOnly ? "bg-stone-900 text-white border-stone-900" : "bg-stone-50 border-stone-200 text-stone-700 hover:border-stone-300"}`}
                  >
                    <Link2 className="w-3 h-3" />
                    <span>Sets</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleClosetTopFilter("archived")}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs border ${archivedOnly ? "bg-stone-900 text-white border-stone-900" : "bg-stone-50 border-stone-200 text-stone-700 hover:border-stone-300"}`}
                  >
                    <Archive className="w-3 h-3" />
                    <span>Archived</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleClosetTopFilter("deleted")}
                    className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs border ${deletedItemsOnly ? "bg-stone-900 text-white border-stone-900" : "bg-stone-50 border-stone-200 text-stone-700 hover:border-stone-300"}`}
                  >
                    <Trash2 className="w-3 h-3" />
                    <span>Deleted</span>
                  </button>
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
                      <button key={tag} onClick={() => setOccasionFilters((prev) => toggleInArray(prev, tag))} className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs ${occasionFilters.includes(tag) ? "bg-stone-900 text-white" : "bg-stone-50 border border-stone-200 text-stone-600"}`}>
                        {TAG_EMOJI_MAP[tag] && <span>{TAG_EMOJI_MAP[tag]}</span>}
                        <span>{tag}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-medium text-stone-700 mb-1.5">Practicality</p>
                  <div className="flex flex-wrap gap-1.5">
                    {PRACTICALITY_OPTIONS.map((tag) => (
                      <button key={tag} onClick={() => setOccasionFilters((prev) => toggleInArray(prev, tag))} className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs ${occasionFilters.includes(tag) ? "bg-stone-900 text-white" : "bg-stone-50 border border-stone-200 text-stone-600"}`}>
                        {TAG_EMOJI_MAP[tag] && <span>{TAG_EMOJI_MAP[tag]}</span>}
                        <span>{tag}</span>
                      </button>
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
                    {suggestedSetGroups.length > 0 && (
                      <button
                        type="button"
                        onClick={() => setShowSetSuggestionsDrawer(true)}
                        className="inline-flex items-center gap-1.5 rounded-full border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50 hover:border-stone-300 transition"
                      >
                        <Link2 className="w-3.5 h-3.5" />
                        <span>Suggested sets</span>
                        <span className="inline-flex items-center justify-center min-w-[18px] h-[18px] rounded-full bg-stone-900 px-1 text-[10px] font-semibold text-white tabular-nums">
                          {suggestedSetGroups.length}
                        </span>
                      </button>
                    )}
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
                    const renderClosetCard = (item) => (
                      <ClosetCard
                        key={item.id}
                        item={item}
                        isChecked={selectedItemSet.has(item.id)}
                        isFav={favoriteSet.has(item.id)}
                        isDeleted={isItemDeleted(item)}
                        groupSet={setByItemId[item.id]}
                        outfitCount={outfitCountByItemId[item.id] || 0}
                        onToggleSelect={handleToggleSelectItem}
                        onJumpToSet={jumpToSet}
                        onRestore={handleRestoreSingleItem}
                        onAddToLook={handleQuickAddItemToLook}
                        onDelete={handleDeleteItem}
                        onToggleArchive={toggleArchive}
                        onToggleFavorite={toggleFavorite}
                        onOpenDetails={setDetailItem}
                        onOpenEdit={openEditPieceView}
                      />
                    );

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
                        <div className="grid grid-cols-1 xl:grid-cols-2 gap-4 items-start">
                          {groupedClosetSets.map((group) => {
                            const isRenaming = renamingSetId === group.id;
                            const isFocused = focusedSetId === group.id;
                            const isLargeSet = group.members.length >= 3;
                            const setMemberGridClass =
                              group.members.length >= 4
                                ? "grid-cols-2 sm:grid-cols-3 lg:grid-cols-4"
                                : group.members.length === 3
                                ? "grid-cols-2 sm:grid-cols-3"
                                : "grid-cols-2";
                            return (
                              <section
                                key={group.id}
                                id={`closet-set-${group.id}`}
                                className={`rounded-2xl border bg-white p-3.5 sm:p-4 space-y-3 transition ${
                                  isLargeSet ? "xl:col-span-2" : ""
                                } ${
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
                                  <div className="flex flex-wrap items-center gap-1.5 shrink-0">
                                    <button
                                      type="button"
                                      onClick={() => handleAddSetToLook(group.members)}
                                      className="rounded-lg bg-stone-900 px-2.5 py-1.5 text-xs font-medium text-white hover:bg-stone-700"
                                    >
                                      + Add look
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
                                      title="Ungroup set"
                                      aria-label="Ungroup set"
                                      className="inline-flex items-center gap-1 rounded-lg border border-stone-200 bg-white px-2 py-1.5 text-xs font-medium text-stone-600 hover:border-rose-200 hover:text-rose-600 hover:bg-rose-50/40"
                                    >
                                      <Unlink2 className="w-3.5 h-3.5" />
                                      <span className="hidden sm:inline">Ungroup</span>
                                    </button>
                                  </div>
                                </div>
                                <div className={`grid ${setMemberGridClass} gap-3`}>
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
                          <div ref={loadMoreSentinelRef} className="mt-4 h-1 w-full" aria-hidden="true" />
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
                  disabled={analyzing || uploading || removingBg || !itemForm.image_url}
                  onClick={() => runAutoFill(itemForm.image_url, uploadQueue[queueIndex]?.id || null, hasAnalyzedCurrentPhoto || Boolean(editingItemId))}
                  className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-3.5 py-1.5 text-xs font-medium text-stone-800 hover:bg-stone-50 disabled:bg-stone-100 disabled:text-stone-400 disabled:border-stone-200"
                >
                  <RefreshCw className={`w-3.5 h-3.5 ${analyzing ? "animate-spin" : ""}`} />
                  {analyzing ? "Analyzing…" : hasAnalyzedCurrentPhoto || editingItemId ? "Re-analyze" : "Analyze"}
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
                            <FlipHorizontal2 className="w-3.5 h-3.5 rotate-90" />
                          </button>
                          <button
                            type="button"
                            onClick={() => {
                              setPhotoEditError("");
                              setShowCropModal(true);
                            }}
                            disabled={applyingPhotoEdit || uploading}
                            title="Crop photo"
                            aria-label="Crop photo"
                            className="inline-flex items-center gap-1 rounded-full px-2 py-1 text-[11px] font-medium text-stone-700 hover:bg-stone-100 hover:text-stone-900 transition disabled:opacity-35"
                          >
                            <Crop className="w-3.5 h-3.5" />
                            <span className="hidden sm:inline">Crop</span>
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
                            <Scissors className="w-3.5 h-3.5" />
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
                        <button
                          type="button"
                          onClick={handleRemoveBackgroundNow}
                          disabled={removingBg || applyingPhotoEdit || uploading || hasStrongBgRemoved(itemForm.image_url)}
                          className="mt-2 inline-flex w-full items-center justify-center gap-1.5 rounded-lg border bg-stone-50 px-3 py-2 text-xs font-medium text-stone-800 hover:bg-stone-100 disabled:opacity-55 disabled:cursor-default"
                        >
                          {removingBg && <RefreshCw className="w-3.5 h-3.5 animate-spin" />}
                          {removingBg
                            ? "Removing background…"
                            : hasStrongBgRemoved(itemForm.image_url)
                            ? "Background removed"
                            : hasBgRemoved(itemForm.image_url)
                            ? "Clean up shadows & edges"
                            : "Remove background"}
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
                  <input
                    type="url"
                    placeholder="Or paste photo URL from the web"
                    value={itemForm.image_url}
                    onChange={(e) => {
                      const nextUrl = e.target.value;
                      const prevKey = getBasePhotoKey(itemForm.image_url);
                      const nextKey = getBasePhotoKey(nextUrl);
                      if (nextKey !== prevKey) {
                        setHasAnalyzedCurrentPhoto(false);
                        lastAutoAnalyzedUrlRef.current = "";
                        setPhotoEditError("");
                        setAutofillError("");
                      }
                      setItemForm((prev) => ({ ...prev, image_url: nextUrl }));
                    }}
                    onPaste={(e) => {
                      const pasted = e.clipboardData?.getData("text")?.trim() || "";
                      if (!editingItemId && /^https?:\/\/\S+$/i.test(pasted)) {
                        const baseKey = getBasePhotoKey(pasted);
                        if (baseKey && baseKey !== lastAutoAnalyzedUrlRef.current) {
                          setHasAnalyzedCurrentPhoto(false);
                          lastAutoAnalyzedUrlRef.current = "";
                          setPhotoEditError("");
                          setAutofillError("");
                          setTimeout(() => {
                            if (baseKey !== lastAutoAnalyzedUrlRef.current) {
                              runAutoFill(pasted, uploadQueue[queueIndex]?.id || null, false);
                            }
                          }, 50);
                        }
                      }
                    }}
                    onBlur={(e) => {
                      const typed = e.target.value.trim();
                      if (!editingItemId && !analyzing && /^https?:\/\/\S+$/i.test(typed)) {
                        const baseKey = getBasePhotoKey(typed);
                        if (baseKey && baseKey !== lastAutoAnalyzedUrlRef.current) {
                          runAutoFill(typed, uploadQueue[queueIndex]?.id || null, false);
                        }
                      }
                    }}
                    className="w-full rounded-lg border bg-white px-3 py-2 text-xs"
                  />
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
                          placeholder="e.g., Plaid, Leopard, Striped"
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
                          <button key={tag} type="button" onClick={() => toggleItemOccasion(tag)} className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs border ${itemForm.occasions.includes(tag) ? "bg-stone-900 text-white border-stone-900" : "bg-stone-50 border-stone-200 text-stone-600"}`}>
                            {TAG_EMOJI_MAP[tag] && <span>{TAG_EMOJI_MAP[tag]}</span>}
                            <span>{tag}</span>
                          </button>
                        ))}
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-stone-600 mb-1.5">Practicality</label>
                      <div className="flex flex-wrap gap-1.5">
                        {PRACTICALITY_OPTIONS.map((tag) => (
                          <button key={tag} type="button" onClick={() => toggleItemOccasion(tag)} className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs border ${itemForm.occasions.includes(tag) ? "bg-stone-900 text-white border-stone-900" : "bg-stone-50 border-stone-200 text-stone-600"}`}>
                            {TAG_EMOJI_MAP[tag] && <span>{TAG_EMOJI_MAP[tag]}</span>}
                            <span>{tag}</span>
                          </button>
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
                      <button key={tag} onClick={() => setOutfitOccasionFilters((prev) => toggleInArray(prev, tag))} className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs ${outfitOccasionFilters.includes(tag) ? "bg-stone-900 text-white" : "bg-stone-50 border border-stone-200 text-stone-600"}`}>
                        {TAG_EMOJI_MAP[tag] && <span>{TAG_EMOJI_MAP[tag]}</span>}
                        <span>{tag}</span>
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <p className="text-xs font-medium text-stone-700 mb-1.5">Practicality</p>
                  <div className="flex flex-wrap gap-1.5">
                    {PRACTICALITY_OPTIONS.map((tag) => (
                      <button key={tag} onClick={() => setOutfitOccasionFilters((prev) => toggleInArray(prev, tag))} className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs ${outfitOccasionFilters.includes(tag) ? "bg-stone-900 text-white" : "bg-stone-50 border border-stone-200 text-stone-600"}`}>
                        {TAG_EMOJI_MAP[tag] && <span>{TAG_EMOJI_MAP[tag]}</span>}
                        <span>{tag}</span>
                      </button>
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
      <SuggestedSetsDrawer
        open={showSetSuggestionsDrawer}
        onClose={() => setShowSetSuggestionsDrawer(false)}
        suggestedSetGroups={suggestedSetGroups}
        setDrawerSelectionMap={setDrawerSelectionMap}
        setSetDrawerSelectionMap={setSetDrawerSelectionMap}
        setDrawerAiResults={setDrawerAiResults}
        checkingDrawerGroupKey={checkingDrawerGroupKey}
        onCheckDrawerGroup={handleCheckDrawerGroup}
        onDismissPairs={dismissSetPairs}
        onLinkItems={linkItemsIntoSet}
        onToast={setExportToast}
      />

      {/* PHOTO CROP MODAL */}
      {showCropModal && itemForm.image_url && (
        <PhotoCropModal
          open={showCropModal}
          imageUrl={itemForm.image_url}
          rotation={photoEdit.rotation}
          flipH={photoEdit.flipH}
          onCancel={() => setShowCropModal(false)}
          onApply={handleApplyCropFile}
        />
      )}

      {/* NEEDS DETAILS AUDIT DRAWER */}
      <NeedsDetailsDrawer
        open={showAuditDrawer}
        onClose={() => {
          setShowAuditDrawer(false);
          setAuditSessionNotes({});
          setAuditSessionSnapshot({});
          auditScrollTopRef.current = 0;
        }}
        auditItems={auditItems}
        filteredAuditItems={filteredAuditItems}
        auditFilter={auditFilter}
        setAuditFilter={setAuditFilter}
        auditDrafts={auditDrafts}
        setAuditDrafts={setAuditDrafts}
        auditSessionNotes={auditSessionNotes}
        fillingAuditItemId={fillingAuditItemId}
        auditItemErrors={auditItemErrors}
        livePatternSuggestions={livePatternSuggestions}
        liveBrandSuggestions={liveBrandSuggestions}
        liveStoreSuggestions={liveStoreSuggestions}
        onFillAuditBlanks={handleFillAuditBlanks}
        onSaveAuditField={handleSaveAuditField}
        onSkipAuditField={handleSkipAuditField}
        onKeepFlaggedTag={handleKeepFlaggedTag}
        onRemoveFlaggedTag={handleRemoveFlaggedTag}
        onAddSuggestedTag={handleAddSuggestedTag}
        onEditItem={(item) => {
          const snap = snapshotAuditEntry(item.id);
          if (snap) {
            setAuditSessionSnapshot((prev) => ({
              ...prev,
              [item.id]: prev[item.id] || snap,
            }));
          }
          returnToAuditRef.current = true;
          setShowAuditDrawer(false);
          openEditPieceView(item);
        }}
        savedScrollTopRef={auditScrollTopRef}
      />

      {/* PIECE DETAILS MODAL */}
      <PieceDetailsModal
        item={detailItem}
        pattern={detailItem ? itemPatterns[detailItem.id] : ""}
        brand={detailItem ? itemBrands[detailItem.id] : ""}
        detailSet={detailItem ? setByItemId[detailItem.id] : null}
        siblingItems={
          detailItem && setByItemId[detailItem.id]
            ? sortSetMembers(
                (setByItemId[detailItem.id].itemIds || [])
                  .filter((id) => id !== detailItem.id)
                  .map((id) => items.find((i) => i.id === id))
                  .filter(Boolean)
              )
            : []
        }
        pairsWellWith={detailPairsWellWith}
        onClose={() => setDetailItem(null)}
        onSelectSibling={setDetailItem}
        onJumpToSet={jumpToSet}
        onStartLookWithPair={(primary, paired) => {
          recordPairingFeedback(primary, paired, "like");
          setDetailItem(null);
          handleAddSetToLook([primary, paired]);
        }}
        onDismissPairing={(primary, paired) => {
          recordPairingFeedback(primary, paired, "dismiss");
        }}
        onDuplicate={duplicatePieceIntoForm}
        onEdit={openEditPieceView}
      />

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
