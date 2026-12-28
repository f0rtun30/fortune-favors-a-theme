import React, { useState, useEffect, useMemo, useCallback } from "react";
import {
  Sparkles,
  Plus,
  X,
  Trash2,
  Pencil,
  MapPin,
  Search,
  Upload,
} from "lucide-react";
import { createClient } from "@supabase/supabase-js";

const supabase = createClient(
  "https://vqeurlbwblcilicdjjbz.supabase.co",
  "sb_publishable_BpFZl3cIN_hnChNomMZvEA_IgtcraqY"
);

const IMAGEKIT_PUBLIC_KEY = "public_N8tNnAIhScYO5OWXplAy1OoRkEI=";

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

// Adds transparent PNG background removal via your existing image CDN
function withTransparentBg(url) {
  if (!url) return url;
  if (!url.includes("ik.imagekit.io")) return url;
  if (url.includes("bgremove") || url.includes("bg-remove")) return url;
  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}tr=e-bgremove,f-png`;
}

// Calls your Vercel serverless function to autofill name, category, color, undertone, aesthetics
async function analyzeItemPhoto(imageUrl) {
  const res = await fetch("/api/analyze-photo", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ imageUrl }),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || "Could not analyze photo");
  }
  return res.json();
}

// Custom Icons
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

function OutfitIcon({ className = "w-4 h-4" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <path d="M9 3h6l2.5 2.5-1.7 2-1.3-1V11h-5V6.5l-1.3 1-1.7-2L9 3Z" />
      <path d="M9.5 13h5l1 8h-2.5L12 16l-1 5H8.5l1-8Z" />
    </svg>
  );
}

function CollageGridIcon({ className = "w-4 h-4" }) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className={className}
    >
      <rect x="3" y="3" width="18" height="18" rx="4" />
      <line x1="12" y1="3" x2="12" y2="21" />
      <line x1="3" y1="15.5" x2="12" y2="15.5" />
      <line x1="12" y1="9" x2="21" y2="9" />
    </svg>
  );
}

const CATEGORIES = [
  { name: "All", emoji: "✨" },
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

const CORE_SLOTS = ["Tops", "Bottoms", "Shoes", "Bags", "Glasses", "Accessories"];

const STATUS_STYLES = {
  Owned: "bg-emerald-100 text-emerald-800",
  Purchased: "bg-yellow-100 text-yellow-800",
  Wishlist: "bg-purple-100 text-purple-800",
};

const AESTHETIC_TITLE_POOLS = {
  Y2K: ["Chrome Dreams", "Silver Rush", "After Dark"],
  Cybergrime: ["Neon Static", "Street Wire", "Night Circuit"],
  Western: ["Desert Rodeo", "Dust & Silver", "Midnight Ranch"],
  Preppy: ["Campus Club", "Crisp Classic", "Weekend Edit"],
  Mod: ["60s Sharp", "Clean Cut", "Studio Shift"],
  Whimsigoth: ["Velvet Moon", "Midnight Garden", "Dark Romance"],
  Moto: ["Leather Run", "Midnight Ride", "Fast Lane"],
};

const EMPTY_ITEM = {
  name: "",
  category: "Tops",
  status: "Owned",
  color_family: "Blue",
  color_name: "",
  undertone: "Cool",
  aesthetics: ["Y2K"],
  image_url: "",
};

export default function App() {
  const [activeTab, setActiveTab] = useState("closet"); // closet | outfits | collage | trip
  const [items, setItems] = useState([]);
  const [outfits, setOutfits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState("");

  // Closet filters
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");

  // Add / Edit Item Modal state
  const [modalOpen, setModalOpen] = useState(false);
  const [editingItemId, setEditingItemId] = useState(null);
  const [itemForm, setItemForm] = useState(EMPTY_ITEM);
  const [aestheticDraft, setAestheticDraft] = useState("");
  const [savingItem, setSavingItem] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [analyzing, setAnalyzing] = useState(false);

  // Style a Look state
  const [canvasItems, setCanvasItems] = useState([]);
  const [outfitName, setOutfitName] = useState("");
  const [targetAesthetic, setTargetAesthetic] = useState("Y2K");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [savingOutfit, setSavingOutfit] = useState(false);

  const fetchCloset = useCallback(async (showSpinner = true) => {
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

      setItems(itemsData || []);
      setOutfits(outfitsData || []);
    } catch (err) {
      setDbError(err.message || "Could not load your closet right now.");
    } finally {
      if (showSpinner) setLoading(false);
    }
  }, []);

  // Initial load + automatic background refresh when returning to the tab
  useEffect(() => {
    fetchCloset(true);

    const handleBackgroundSync = () => {
      if (document.visibilityState === "visible") {
        fetchCloset(false);
      }
    };

    window.addEventListener("focus", handleBackgroundSync);
    document.addEventListener("visibilitychange", handleBackgroundSync);
    return () => {
      window.removeEventListener("focus", handleBackgroundSync);
      document.removeEventListener("visibilitychange", handleBackgroundSync);
    };
  }, [fetchCloset]);

  const openAddModal = () => {
    setEditingItemId(null);
    setItemForm(EMPTY_ITEM);
    setAestheticDraft("");
    setModalOpen(true);
  };

  const openEditModal = (item) => {
    setEditingItemId(item.id);
    setItemForm({
      name: item.name || "",
      category: item.category || "Tops",
      status: item.status || "Owned",
      color_family: item.color_family || "Blue",
      color_name: item.color_name || "",
      undertone: item.undertone || "Neutral",
      aesthetics: Array.isArray(item.aesthetics) ? item.aesthetics : [],
      image_url: item.image_url || "",
    });
    setAestheticDraft("");
    setModalOpen(true);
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
  };

  const removeAestheticTag = (tag) => {
    setItemForm((prev) => ({
      ...prev,
      aesthetics: prev.aesthetics.filter((a) => a !== tag),
    }));
  };

  const handleSaveItem = async (e) => {
    e.preventDefault();
    if (!itemForm.name.trim()) return;
    setSavingItem(true);
    setDbError("");

    const payload = {
      name: itemForm.name.trim(),
      category: itemForm.category,
      status: itemForm.status,
      color_family: itemForm.color_family,
      color_name: itemForm.color_name.trim() || itemForm.color_family,
      undertone: itemForm.undertone,
      aesthetics: itemForm.aesthetics,
      image_url: itemForm.image_url.trim() || null,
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
      } else {
        const { data, error } = await supabase
          .from("items")
          .insert([payload])
          .select()
          .single();

        if (error) throw error;
        setItems((prev) => [data, ...prev]);
      }

      setModalOpen(false);
      setEditingItemId(null);
      setItemForm(EMPTY_ITEM);
      setAestheticDraft("");
    } catch (err) {
      setDbError(err.message || "Could not save item.");
    } finally {
      setSavingItem(false);
    }
  };

  const handleDeleteItem = async (item) => {
    const confirmed = window.confirm(`Delete "${item.name}" from your closet?`);
    if (!confirmed) return;

    try {
      const { error } = await supabase.from("items").delete().eq("id", item.id);
      if (error) throw error;
      setItems((prev) => prev.filter((i) => i.id !== item.id));
      setCanvasItems((prev) => prev.filter((i) => i.id !== item.id));
    } catch (err) {
      setDbError(err.message || "Could not delete item.");
    }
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
            aesthetics: targetAesthetic ? [targetAesthetic] : [],
            status: "Complete",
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
      setOutfitName("");
      setActiveTab("outfits");
    } catch (err) {
      setDbError(err.message || "Could not save outfit.");
    } finally {
      setSavingOutfit(false);
    }
  };

  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesCat = categoryFilter === "All" || item.category === categoryFilter;
      const q = searchQuery.toLowerCase();
      const aes = Array.isArray(item.aesthetics) ? item.aesthetics : [];
      const matchesSearch =
        !q ||
        (item.name || "").toLowerCase().includes(q) ||
        (item.color_name || "").toLowerCase().includes(q) ||
        aes.some((a) => a.toLowerCase().includes(q));
      return matchesCat && matchesSearch;
    });
  }, [items, categoryFilter, searchQuery]);

  const canvasIds = useMemo(() => new Set(canvasItems.map((i) => i.id)), [canvasItems]);
  const filledCategories = useMemo(
    () => new Set(canvasItems.map((i) => i.category)),
    [canvasItems]
  );

  const dominantUndertone = useMemo(() => {
    const counts = {};
    canvasItems.forEach((i) => {
      if (i.undertone && i.undertone !== "Neutral") {
        counts[i.undertone] = (counts[i.undertone] || 0) + 1;
      }
    });
    const sorted = Object.entries(counts).sort((a, b) => b[1] - a[1]);
    return sorted[0]?.[0] || "Neutral";
  }, [canvasItems]);

  const suggestedOutfitNames = useMemo(() => {
    const pool = AESTHETIC_TITLE_POOLS[targetAesthetic] || [
      "Main Event",
      "Clean Edit",
      "After Hours",
    ];
    const firstColor = canvasItems[0]?.color_name;
    const dynamicThird = firstColor
      ? `${targetAesthetic}: ${firstColor} Edit`
      : `${targetAesthetic}: ${pool[2]}`;
    return [
      `${targetAesthetic}: ${pool[0]}`,
      `${targetAesthetic}: ${pool[1]}`,
      dynamicThird,
    ];
  }, [targetAesthetic, canvasItems]);

  const suggestedPieces = useMemo(() => {
    const missingSlots = CORE_SLOTS.filter((slot) => !filledCategories.has(slot));
    return missingSlots
      .map((slot) => {
        const candidates = items.filter(
          (item) => item.category === slot && !canvasIds.has(item.id)
        );
        if (!candidates.length) return null;

        const scored = candidates
          .map((item) => {
            let score = 0;
            const aes = Array.isArray(item.aesthetics) ? item.aesthetics : [];
            if (targetAesthetic && aes.includes(targetAesthetic)) score += 3;
            if (item.undertone === dominantUndertone || item.undertone === "Neutral") score += 2;
            return { item, score };
          })
          .sort((a, b) => b.score - a.score);

        return { slot, ...scored[0] };
      })
      .filter(Boolean);
  }, [items, canvasIds, filledCategories, targetAesthetic, dominantUndertone]);

  const addToCanvas = (item) => {
    if (!canvasIds.has(item.id)) {
      setCanvasItems((prev) => [...prev, item]);
    }
  };

  const removeFromCanvas = (id) => {
    setCanvasItems((prev) => prev.filter((i) => i.id !== id));
  };

  const navTabs = [
    { id: "closet", label: "Shop closet", icon: HangerIcon },
    { id: "outfits", label: "Find outfit", icon: OutfitIcon },
    { id: "collage", label: "Style a look", icon: CollageGridIcon },
    { id: "trip", label: "Trip planner", icon: MapPin },
  ];

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 font-sans">
      {/* Sticky Header with Horizontal Scroll Nav on Mobile */}
      <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-3 sm:py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2.5 sm:gap-4">
          <button onClick={() => setActiveTab("closet")} className="text-left group shrink-0">
            <h1 className="text-lg sm:text-xl font-semibold tracking-tight group-hover:text-stone-600 transition">
              Fortune Favors a Theme
            </h1>
          </button>

          <nav className="flex items-center gap-1.5 overflow-x-auto flex-nowrap pb-0.5 sm:pb-0 -mx-4 px-4 sm:mx-0 sm:px-0">
            {navTabs.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={`shrink-0 whitespace-nowrap inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
                    active
                      ? "bg-stone-900 text-white"
                      : "text-stone-600 hover:bg-stone-100 hover:text-stone-900"
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  {label}
                </button>
              );
            })}
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto p-4 sm:p-6">
        {dbError && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800 text-left">
            <strong>Notice:</strong> {dbError}
          </div>
        )}

        {/* SHOP CLOSET TAB */}
        {activeTab === "closet" && (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 mb-5">
              <div className="relative flex-1 max-w-md">
                <Search className="w-4 h-4 text-stone-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  placeholder="Search items, colors, or aesthetics..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full rounded-full border border-stone-300 bg-white pl-9 pr-4 py-2 text-sm focus:outline-none focus:border-stone-900"
                />
              </div>
              <button
                onClick={openAddModal}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-700"
              >
                <Plus className="w-4 h-4" />
                Add item
              </button>
            </div>

            <div className="flex flex-wrap gap-2 mb-6">
              {CATEGORIES.map(({ name, emoji }) => (
                <button
                  key={name}
                  onClick={() => setCategoryFilter(name)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium transition ${
                    categoryFilter === name
                      ? "bg-stone-900 text-white"
                      : "bg-white border border-stone-200 text-stone-600 hover:bg-stone-100"
                  }`}
                >
                  <span>{emoji}</span>
                  <span>{name}</span>
                </button>
              ))}
            </div>

            {loading ? (
              <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center text-sm text-stone-500">
                Loading your closet...
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center">
                <p className="text-base font-medium mb-1">Your closet is ready!</p>
                <p className="text-sm text-stone-500 mb-4">
                  Click <strong>+ Add item</strong> above to save your very first piece.
                </p>
                <button
                  onClick={openAddModal}
                  className="inline-flex items-center gap-2 rounded-full bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-700"
                >
                  <Plus className="w-4 h-4" />
                  Add your first item
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {filteredItems.map((item) => {
                  const onCanvas = canvasIds.has(item.id);
                  const aes = Array.isArray(item.aesthetics) ? item.aesthetics : [];
                  return (
                    <div
                      key={item.id}
                      className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm flex flex-col justify-between text-left"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[10px] uppercase tracking-wider text-stone-500">
                            {item.category}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${
                                STATUS_STYLES[item.status] || "bg-stone-100 text-stone-700"
                              }`}
                            >
                              {item.status}
                            </span>
                            <button
                              onClick={() => openEditModal(item)}
                              className="text-stone-400 hover:text-stone-900 p-0.5"
                              title="Edit item"
                              aria-label={`Edit ${item.name}`}
                            >
                              <Pencil className="w-3.5 h-3.5" />
                            </button>
                            <button
                              onClick={() => handleDeleteItem(item)}
                              className="text-stone-400 hover:text-rose-600 p-0.5"
                              title="Delete item"
                              aria-label={`Delete ${item.name}`}
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {item.image_url && (
                          <img
                            src={item.image_url}
                            alt={item.name}
                            className="w-full h-36 object-contain rounded-lg bg-stone-50 mb-3"
                          />
                        )}

                        <h3 className="text-sm font-medium leading-snug">{item.name}</h3>
                        <p className="text-xs text-stone-500 mt-1">
                          {item.color_name || item.color_family} · {item.undertone}
                        </p>
                        <div className="flex flex-wrap gap-1 mt-3">
                          {aes.map((a) => (
                            <span
                              key={a}
                              className="text-[10px] px-2 py-0.5 rounded-full bg-stone-100 text-stone-700"
                            >
                              {a}
                            </span>
                          ))}
                        </div>
                      </div>

                      <button
                        onClick={() => {
                          addToCanvas(item);
                          setActiveTab("collage");
                        }}
                        className={`mt-4 w-full rounded-lg py-1.5 text-xs font-medium transition ${
                          onCanvas
                            ? "bg-stone-100 text-stone-500"
                            : "bg-stone-900 text-white hover:bg-stone-700"
                        }`}
                      >
                        {onCanvas ? "In look → View" : "+ Add to look"}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* FIND OUTFIT TAB */}
        {activeTab === "outfits" && (
          <div>
            {outfits.length === 0 ? (
              <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center">
                <OutfitIcon className="w-8 h-8 text-stone-300 mx-auto mb-3" />
                <h2 className="text-lg font-medium mb-1">No saved outfits yet</h2>
                <p className="text-sm text-stone-500 max-w-md mx-auto">
                  Build an outfit in <strong>Style a look</strong>, give it a name, and click{" "}
                  <strong>Save outfit</strong>!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {outfits.map((outfit) => {
                  const itemCount = outfit.outfit_items?.length || 0;
                  return (
                    <div
                      key={outfit.id}
                      className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm text-left"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-[10px] uppercase tracking-wider text-stone-500">
                          {outfit.status}
                        </span>
                        <span className="text-xs text-stone-500">{itemCount} pieces</span>
                      </div>
                      <h3 className="text-base font-medium">{outfit.name}</h3>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {(outfit.aesthetics || []).map((a) => (
                          <span
                            key={a}
                            className="text-[10px] px-2 py-0.5 rounded-full bg-stone-100 text-stone-700"
                          >
                            {a}
                          </span>
                        ))}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* STYLE A LOOK TAB */}
        {activeTab === "collage" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm flex flex-col">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-2">
                  <CollageGridIcon className="w-4 h-4 text-stone-500" />
                  <h2 className="text-base font-medium">Current outfit canvas</h2>
                </div>
                <div className="flex items-center gap-3">
                  <span className="text-xs text-stone-500">
                    {canvasItems.length} piece{canvasItems.length === 1 ? "" : "s"} · Undertone:{" "}
                    <strong>{dominantUndertone}</strong>
                  </span>
                  <button
                    onClick={() => setDrawerOpen(true)}
                    className="inline-flex items-center gap-1.5 rounded-full bg-stone-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-stone-700"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Add piece
                  </button>
                </div>
              </div>

              {canvasItems.length === 0 ? (
                <div className="flex-1 min-h-[240px] rounded-xl border border-dashed border-stone-300 flex flex-col items-center justify-center text-sm text-stone-500 p-6">
                  <p className="mb-3">No pieces on the canvas yet.</p>
                  <button
                    onClick={() => setDrawerOpen(true)}
                    className="rounded-full bg-stone-900 px-4 py-1.5 text-xs font-medium text-white hover:bg-stone-700"
                  >
                    + Add items from closet
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 min-h-[240px]">
                  {canvasItems.map((item) => (
                    <div
                      key={item.id}
                      className="relative rounded-xl border border-stone-200 bg-stone-50 p-3 flex flex-col justify-between text-left"
                    >
                      <button
                        onClick={() => removeFromCanvas(item.id)}
                        className="absolute top-2 right-2 rounded-full p-1 text-stone-400 hover:bg-stone-200 hover:text-stone-700"
                        title="Remove from look"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                      <div>
                        <p className="text-[10px] uppercase tracking-wider text-stone-500 mb-1">
                          {item.category}
                        </p>
                        {item.image_url && (
                          <img
                            src={item.image_url}
                            alt={item.name}
                            className="w-full h-24 object-contain mb-2"
                          />
                        )}
                        <p className="text-sm font-medium leading-snug pr-5">{item.name}</p>
                        <p className="text-xs text-stone-500 mt-1">
                          {item.color_name || item.color_family} · {item.undertone}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              )}

              {/* Suggested Outfit Names (top 3 pills) + Save Outfit Bar */}
              <div className="mt-5 pt-4 border-t border-stone-200 space-y-2.5 text-left">
                <div>
                  <p className="text-[11px] font-medium text-stone-500 mb-1.5">
                    Suggested names (tap to use, or type your own)
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {suggestedOutfitNames.map((suggestion) => (
                      <button
                        key={suggestion}
                        type="button"
                        onClick={() => setOutfitName(suggestion)}
                        className={`rounded-full px-3 py-1 text-xs font-medium border transition ${
                          outfitName === suggestion
                            ? "border-stone-900 bg-stone-900 text-white"
                            : "border-stone-200 bg-stone-50 text-stone-700 hover:bg-stone-100"
                        }`}
                      >
                        {suggestion}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="flex flex-col sm:flex-row gap-2">
                  <input
                    type="text"
                    placeholder="e.g., Y2K: Chrome dreams"
                    value={outfitName}
                    onChange={(e) => setOutfitName(e.target.value)}
                    className="flex-1 rounded-lg border border-stone-300 px-3 py-2 text-sm focus:outline-none focus:border-stone-900"
                  />
                  <button
                    disabled={savingOutfit || !outfitName.trim() || canvasItems.length === 0}
                    onClick={handleSaveOutfit}
                    className="rounded-lg bg-emerald-700 px-4 py-2 text-sm font-medium text-white hover:bg-emerald-800 disabled:bg-stone-300"
                  >
                    {savingOutfit ? "Saving..." : "Save outfit"}
                  </button>
                </div>
              </div>
            </div>

            {/* Smart Suggest Sidebar */}
            <aside className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm flex flex-col text-left">
              <div className="flex items-center gap-2 mb-1">
                <Sparkles className="w-4 h-4 text-amber-600" />
                <h2 className="text-base font-medium">Complete this outfit</h2>
              </div>
              <p className="text-xs text-stone-500 mb-4">
                Suggests missing slots matching your selected aesthetic and undertone.
              </p>

              <label className="block text-left text-xs font-medium text-stone-600 mb-1">
                Target aesthetic
              </label>
              <select
                value={targetAesthetic}
                onChange={(e) => setTargetAesthetic(e.target.value)}
                className="mb-4 w-full rounded-lg border border-stone-300 bg-stone-50 px-3 py-2 text-sm"
              >
                {["Y2K", "Cybergrime", "Western", "Preppy", "Mod", "Whimsigoth", "Moto"].map(
                  (aes) => (
                    <option key={aes} value={aes}>
                      {aes}
                    </option>
                  )
                )}
              </select>

              <div className="space-y-3 flex-1">
                {suggestedPieces.length === 0 ? (
                  <div className="rounded-xl border border-stone-200 bg-stone-50 p-4 text-xs text-stone-600">
                    Add more items to your closet to see smart suggestions for missing slots!
                  </div>
                ) : (
                  suggestedPieces.map(({ slot, item }) => (
                    <div
                      key={slot}
                      className="rounded-xl border border-stone-200 bg-stone-50 p-3 flex items-center justify-between gap-3"
                    >
                      <div className="min-w-0">
                        <p className="text-[10px] uppercase tracking-wider text-stone-500">
                          Missing: {slot}
                        </p>
                        <p className="text-sm font-medium truncate">{item.name}</p>
                        <p className="text-xs text-stone-500">
                          {item.color_name || item.color_family}
                        </p>
                      </div>
                      <button
                        onClick={() => addToCanvas(item)}
                        className="shrink-0 rounded-lg bg-stone-900 px-3 py-1.5 text-xs font-medium text-white hover:bg-stone-700"
                      >
                        + Add
                      </button>
                    </div>
                  ))
                )}
              </div>
            </aside>
          </div>
        )}

        {/* TRIP PLANNER TAB */}
        {activeTab === "trip" && (
          <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center">
            <MapPin className="w-8 h-8 text-stone-300 mx-auto mb-3" />
            <h2 className="text-lg font-medium mb-1">Trip planner</h2>
            <p className="text-sm text-stone-500 max-w-md mx-auto">
              Once you add a few outfits and pieces, we'll wire up weather & occasion packing lists right here.
            </p>
          </div>
        )}
      </main>

      {/* Add / Edit Item Modal */}
      {modalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleSaveItem}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4 text-left max-h-[92vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold text-left">
                {editingItemId ? "Edit item" : "Add item to closet"}
              </h3>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-full p-1 hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Full-width Upload Photo button FIRST */}
            <div className="space-y-2.5 rounded-xl border border-stone-200 bg-stone-50 p-3">
              <label className="block text-left text-xs font-medium text-stone-700">
                Photo
              </label>
              <label className="w-full inline-flex items-center justify-center gap-2 cursor-pointer rounded-lg border border-stone-300 bg-white px-4 py-2.5 text-sm font-medium text-stone-800 hover:bg-stone-100 transition">
                <Upload className="w-4 h-4" />
                {uploading ? "Uploading photo…" : "Upload photo"}
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  disabled={uploading}
                  onChange={async (e) => {
                    const file = e.target.files?.[0];
                    if (!file) return;
                    try {
                      setUploading(true);
                      const url = await uploadToImageKit(file);
                      setItemForm((prev) => ({ ...prev, image_url: url }));
                    } catch (err) {
                      alert("Upload failed: " + err.message);
                    } finally {
                      setUploading(false);
                    }
                  }}
                />
              </label>

              <input
                type="url"
                placeholder="Or paste photo URL from the web"
                value={itemForm.image_url}
                onChange={(e) => setItemForm({ ...itemForm, image_url: e.target.value })}
                className="w-full rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs"
              />

              {itemForm.image_url && (
                <>
                  <div className="flex items-center gap-3 pt-1">
                    <img
                      src={itemForm.image_url}
                      alt="Preview"
                      className="h-20 w-20 rounded-lg object-contain border border-stone-200 bg-white p-1"
                    />
                    <span className="text-xs text-emerald-700 font-medium">
                      Photo ready ✓
                    </span>
                  </div>

                  <div className="flex flex-wrap gap-2 pt-1">
                    <button
                      type="button"
                      disabled={analyzing}
                      onClick={async () => {
                        try {
                          setAnalyzing(true);
                          const data = await analyzeItemPhoto(itemForm.image_url);
                          setItemForm((prev) => ({
                            ...prev,
                            name: data.name || prev.name,
                            category: data.category || prev.category,
                            color_name: data.color_name || prev.color_name,
                            undertone: data.undertone || prev.undertone,
                            aesthetics:
                              Array.isArray(data.aesthetics) && data.aesthetics.length
                                ? data.aesthetics
                                : prev.aesthetics,
                          }));
                        } catch (err) {
                          alert("Autofill failed: " + err.message);
                        } finally {
                          setAnalyzing(false);
                        }
                      }}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg bg-stone-900 px-3 py-2 text-xs font-medium text-white hover:bg-stone-700 disabled:bg-stone-300"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      {analyzing ? "Analyzing photo…" : "Autofill details"}
                    </button>

                    {itemForm.image_url.includes("ik.imagekit.io") && (
                      <button
                        type="button"
                        onClick={() =>
                          setItemForm((prev) => ({
                            ...prev,
                            image_url: withTransparentBg(prev.image_url),
                          }))
                        }
                        className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-stone-700 hover:bg-stone-100"
                      >
                        Remove background
                      </button>
                    )}
                  </div>
                </>
              )}
            </div>

            <div>
              <label className="block text-left text-xs font-medium text-stone-600 mb-1">
                Item name *
              </label>
              <input
                required
                type="text"
                placeholder="e.g., Silver metallic pleated mini skirt"
                value={itemForm.name}
                onChange={(e) => setItemForm({ ...itemForm, name: e.target.value })}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-left text-xs font-medium text-stone-600 mb-1">
                  Category
                </label>
                <select
                  value={itemForm.category}
                  onChange={(e) => setItemForm({ ...itemForm, category: e.target.value })}
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                >
                  {CATEGORIES.filter((c) => c.name !== "All").map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.emoji} {c.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-left text-xs font-medium text-stone-600 mb-1">
                  Status
                </label>
                <select
                  value={itemForm.status}
                  onChange={(e) => setItemForm({ ...itemForm, status: e.target.value })}
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                >
                  <option value="Owned">Owned</option>
                  <option value="Purchased">Purchased</option>
                  <option value="Wishlist">Wishlist</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-left text-xs font-medium text-stone-600 mb-1">
                  Color name
                </label>
                <input
                  type="text"
                  placeholder="e.g., Pewter, plum, cognac"
                  value={itemForm.color_name}
                  onChange={(e) => setItemForm({ ...itemForm, color_name: e.target.value })}
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-left text-xs font-medium text-stone-600 mb-1">
                  Undertone
                </label>
                <select
                  value={itemForm.undertone}
                  onChange={(e) => setItemForm({ ...itemForm, undertone: e.target.value })}
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                >
                  <option value="Cool">Cool</option>
                  <option value="Warm">Warm</option>
                  <option value="Neutral">Neutral</option>
                </select>
              </div>
            </div>

            {/* Interactive pill tag input for Aesthetics */}
            <div>
              <label className="block text-left text-xs font-medium text-stone-600 mb-1">
                Aesthetics
              </label>
              <div className="flex flex-wrap gap-1.5 mb-2">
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
            </div>

            <button
              type="submit"
              disabled={savingItem || uploading}
              className="w-full rounded-lg bg-stone-900 py-2.5 text-sm font-medium text-white hover:bg-stone-700 disabled:bg-stone-300"
            >
              {savingItem
                ? editingItemId
                  ? "Saving changes..."
                  : "Adding to closet..."
                : uploading
                ? "Uploading photo..."
                : editingItemId
                ? "Save changes"
                : "Add to closet"}
            </button>
          </form>
        </div>
      )}

      {/* Slide-over drawer for Add more pieces */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/30">
          <div className="w-full max-w-md bg-white h-full p-5 shadow-xl flex flex-col text-left">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3 mb-4">
              <h3 className="text-base font-medium">Add items from closet</h3>
              <button
                onClick={() => setDrawerOpen(false)}
                className="rounded-full p-1 hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <div className="space-y-2 overflow-y-auto flex-1">
              {items.map((item) => {
                const onCanvas = canvasIds.has(item.id);
                return (
                  <div
                    key={item.id}
                    className="flex items-center justify-between rounded-xl border border-stone-200 p-3"
                  >
                    <div>
                      <p className="text-[10px] uppercase tracking-wider text-stone-500">
                        {item.category}
                      </p>
                      <p className="text-sm font-medium">{item.name}</p>
                      <p className="text-xs text-stone-500">
                        {item.color_name || item.color_family}
                      </p>
                    </div>
                    <button
                      disabled={onCanvas}
                      onClick={() => addToCanvas(item)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium ${
                        onCanvas
                          ? "bg-stone-100 text-stone-400 cursor-default"
                          : "bg-stone-900 text-white hover:bg-stone-700"
                      }`}
                    >
                      {onCanvas ? "Added" : "+ Add"}
                    </button>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
