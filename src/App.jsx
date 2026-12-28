import React, { useState, useEffect, useMemo } from "react";
import {
  Sparkles,
  Plus,
  X,
  Trash2,
  Check,
  Layers,
  Grid,
  Bookmark,
  MapPin,
  Search,
  Database,
  RefreshCw,
} from "lucide-react";
import { createClient } from "@supabase/supabase-js";
const supabase = createClient(
  "https://vqeurlbwblcilicdjjbz.supabase.co",
  "sb_publishable_BpFZl3cIN_hnChNomMZvEA_IgtcraqY"
);
const IMAGEKIT_PUBLIC_KEY = "public_N8tNnAIhScYO5OWXplAy1OoRkEI=";
const IMAGEKIT_URL_ENDPOINT = "https://ik.imagekit.io/f0rtun3";

async function uploadToImageKit(file) {
  // 1. Get a secure signature from your live Vercel serverless function
  const authRes = await fetch("/api/imagekit-auth");
  if (!authRes.ok) throw new Error("Failed to get ImageKit upload signature");
  const { token, expire, signature } = await authRes.json();

  // 2. Upload the photo straight to ImageKit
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

  if (!uploadRes.ok) throw new Error("ImageKit upload failed");
  const data = await uploadRes.json();
  return data.url; // The live hosted photo URL
}

const CATEGORIES = [
  "All",
  "Tops",
  "Bottoms",
  "Dresses",
  "Jumpsuits",
  "Outerwear",
  "Shoes",
  "Bags",
  "Glasses",
  "Accessories",
];

const CORE_SLOTS = ["Tops", "Bottoms", "Shoes", "Bags", "Glasses", "Accessories"];

const OCCASION_STYLES = {
  Casual: "bg-sky-100 text-sky-800",
  Dressy: "bg-amber-100 text-amber-800",
  "All-day standing": "bg-teal-100 text-teal-800",
  "Small bag": "bg-indigo-100 text-indigo-800",
  "Closed-toe": "bg-slate-200 text-slate-800",
  Comfy: "bg-rose-100 text-rose-800",
};

const STATUS_STYLES = {
  Owned: "bg-emerald-100 text-emerald-800",
  Purchased: "bg-yellow-100 text-yellow-800",
  Wishlist: "bg-purple-100 text-purple-800",
};

export default function App() {
  const [activeTab, setActiveTab] = useState("closet"); // closet | collage | outfits | trip
  const [items, setItems] = useState([]);
  const [outfits, setOutfits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [dbError, setDbError] = useState("");

  // Closet filters
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState("All");

  // Add Item Modal state
  const [addModalOpen, setAddModalOpen] = useState(false);
  const [newItem, setNewItem] = useState({
    name: "",
    category: "Tops",
    status: "Owned",
    color_family: "Blue",
    color_name: "",
    undertone: "Cool",
    aesthetics_input: "Y2K",
    image_url: "",
  });
  const [savingItem, setSavingItem] = useState(false);
  const [uploading, setUploading] = useState(false);

  // Collage Builder state
  const [canvasItems, setCanvasItems] = useState([]);
  const [outfitName, setOutfitName] = useState("");
  const [targetAesthetic, setTargetAesthetic] = useState("Y2K");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [savingOutfit, setSavingOutfit] = useState(false);

  // Load items & outfits from Supabase
  const fetchCloset = async () => {
    setLoading(true);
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
      setDbError(err.message || "Could not connect to Supabase.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCloset();
  }, []);

  // Save a new item to Supabase
  const handleAddItem = async (e) => {
    e.preventDefault();
    if (!newItem.name.trim()) return;
    setSavingItem(true);
    setDbError("");

    const aestheticsArray = newItem.aesthetics_input
      .split(",")
      .map((s) => s.trim())
      .filter(Boolean);

    try {
      const { data, error } = await supabase
        .from("items")
        .insert([
          {
            name: newItem.name.trim(),
            category: newItem.category,
            status: newItem.status,
            color_family: newItem.color_family,
            color_name: newItem.color_name.trim() || newItem.color_family,
            undertone: newItem.undertone,
            aesthetics: aestheticsArray,
            image_url: newItem.image_url.trim() || null,
          },
        ])
        .select()
        .single();

      if (error) throw error;

      setItems((prev) => [data, ...prev]);
      setAddModalOpen(false);
      setNewItem({
        name: "",
        category: "Tops",
        status: "Owned",
        color_family: "Blue",
        color_name: "",
        undertone: "Cool",
        aesthetics_input: "Y2K",
        image_url: "",
      });
    } catch (err) {
      setDbError(err.message || "Could not save item.");
    } finally {
      setSavingItem(false);
    }
  };

  // Delete an item from Supabase
  const handleDeleteItem = async (id) => {
    try {
      const { error } = await supabase.from("items").delete().eq("id", id);
      if (error) throw error;
      setItems((prev) => prev.filter((i) => i.id !== id));
      setCanvasItems((prev) => prev.filter((i) => i.id !== id));
    } catch (err) {
      setDbError(err.message || "Could not delete item.");
    }
  };

  // Save current collage outfit to Supabase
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

      await fetchCloset();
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
    { id: "closet", label: "Closet", icon: Grid },
    { id: "collage", label: "Collage builder", icon: Layers },
    { id: "outfits", label: `Outfits (${outfits.length})`, icon: Bookmark },
    { id: "trip", label: "Trip planner", icon: MapPin },
  ];

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900 font-sans">
      {/* Top Navigation Bar */}
      <header className="sticky top-0 z-30 border-b border-stone-200 bg-white/95 backdrop-blur">
        <div className="max-w-6xl mx-auto px-6 py-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <button onClick={() => setActiveTab("closet")} className="text-left group">
            <p className="text-[10px] uppercase tracking-[0.2em] text-stone-500 flex items-center gap-1.5">
              <Database className="w-3 h-3 text-emerald-600" />
              Supabase Connected · {items.length} items
            </p>
            <h1 className="text-xl font-semibold tracking-tight group-hover:text-stone-600 transition">
              Fortune Favors a Theme
            </h1>
          </button>

          <nav className="flex flex-wrap items-center gap-1.5">
            {navTabs.map(({ id, label, icon: Icon }) => {
              const active = activeTab === id;
              return (
                <button
                  key={id}
                  onClick={() => setActiveTab(id)}
                  className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-sm font-medium transition ${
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

      <main className="max-w-6xl mx-auto p-6">
        {dbError && (
          <div className="mb-4 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            <strong>Database message:</strong> {dbError}
          </div>
        )}

        {/* CLOSET TAB */}
        {activeTab === "closet" && (
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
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
              <div className="flex items-center gap-2">
                <button
                  onClick={fetchCloset}
                  className="inline-flex items-center gap-1.5 rounded-full border border-stone-300 bg-white px-3.5 py-2 text-sm font-medium text-stone-700 hover:bg-stone-100"
                  title="Refresh from Supabase"
                >
                  <RefreshCw className="w-4 h-4" />
                </button>
                <button
                  onClick={() => setAddModalOpen(true)}
                  className="inline-flex items-center gap-2 rounded-full bg-stone-900 px-4 py-2 text-sm font-medium text-white hover:bg-stone-700"
                >
                  <Plus className="w-4 h-4" />
                  Add item
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 mb-6">
              {CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  onClick={() => setCategoryFilter(cat)}
                  className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                    categoryFilter === cat
                      ? "bg-stone-900 text-white"
                      : "bg-white border border-stone-200 text-stone-600 hover:bg-stone-100"
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            {loading ? (
              <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center text-sm text-stone-500">
                Loading your closet from Supabase...
              </div>
            ) : filteredItems.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-stone-300 bg-white p-10 text-center">
                <p className="text-base font-medium mb-1">Your closet is ready!</p>
                <p className="text-sm text-stone-500 mb-4">
                  Click <strong>+ Add item</strong> above to save your very first real piece to Supabase.
                </p>
                <button
                  onClick={() => setAddModalOpen(true)}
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
                      className="rounded-2xl border border-stone-200 bg-white p-4 shadow-sm flex flex-col justify-between"
                    >
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-[10px] uppercase tracking-wider text-stone-500">
                            {item.category}
                          </span>
                          <div className="flex items-center gap-1.5">
                            <span
                              className={`text-[10px] px-2 py-0.5 rounded-full font-medium ${STATUS_STYLES[item.status] || "bg-stone-100 text-stone-700"}`}
                            >
                              {item.status}
                            </span>
                            <button
                              onClick={() => handleDeleteItem(item.id)}
                              className="text-stone-300 hover:text-rose-600"
                              title="Delete item"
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
                        {onCanvas ? "In collage → View" : "+ Send to collage"}
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        )}

        {/* COLLAGE BUILDER TAB */}
        {activeTab === "collage" && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <div className="lg:col-span-2 rounded-2xl border border-stone-200 bg-white p-5 shadow-sm flex flex-col">
              <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-stone-500" />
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
                    + Pick items from closet
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 min-h-[240px]">
                  {canvasItems.map((item) => (
                    <div
                      key={item.id}
                      className="relative rounded-xl border border-stone-200 bg-stone-50 p-3 flex flex-col justify-between"
                    >
                      <button
                        onClick={() => removeFromCanvas(item.id)}
                        className="absolute top-2 right-2 rounded-full p-1 text-stone-400 hover:bg-stone-200 hover:text-stone-700"
                        title="Remove from collage"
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

              {/* Save Outfit Bar */}
              <div className="mt-5 pt-4 border-t border-stone-200 flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  placeholder="Name this outfit (e.g., Y2K: Chrome Dreams)"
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

            {/* Smart Suggest Sidebar */}
            <aside className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm flex flex-col">
              <div className="flex items-center gap-2 mb-1">
                <Sparkles className="w-4 h-4 text-amber-600" />
                <h2 className="text-base font-medium">Complete this outfit</h2>
              </div>
              <p className="text-xs text-stone-500 mb-4">
                Suggests missing slots matching your selected aesthetic and undertone.
              </p>

              <label className="text-xs font-medium text-stone-600 mb-1">Target aesthetic</label>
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

        {/* OUTFITS TAB */}
        {activeTab === "outfits" && (
          <div>
            {outfits.length === 0 ? (
              <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center">
                <Bookmark className="w-8 h-8 text-stone-300 mx-auto mb-3" />
                <h2 className="text-lg font-medium mb-1">No saved outfits yet</h2>
                <p className="text-sm text-stone-500 max-w-md mx-auto">
                  Build an outfit in the <strong>Collage builder</strong>, give it a name, and click <strong>Save outfit</strong>!
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
                {outfits.map((outfit) => {
                  const itemCount = outfit.outfit_items?.length || 0;
                  return (
                    <div
                      key={outfit.id}
                      className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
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

        {/* TRIP PLANNER TAB */}
        {activeTab === "trip" && (
          <div className="rounded-2xl border border-stone-200 bg-white p-10 text-center">
            <MapPin className="w-8 h-8 text-stone-300 mx-auto mb-3" />
            <h2 className="text-lg font-medium mb-1">Trip Planner</h2>
            <p className="text-sm text-stone-500 max-w-md mx-auto">
              Once you add a few outfits and pieces, we'll wire up weather & occasion packing lists right here.
            </p>
          </div>
        )}
      </main>

      {/* Add Item Modal */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4">
          <form
            onSubmit={handleAddItem}
            className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl space-y-4"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-semibold">Add item to Supabase</h3>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="rounded-full p-1 hover:bg-stone-100"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">Item name *</label>
              <input
                required
                type="text"
                placeholder="e.g., Silver metallic pleated mini skirt"
                value={newItem.name}
                onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">Category</label>
                <select
                  value={newItem.category}
                  onChange={(e) => setNewItem({ ...newItem, category: e.target.value })}
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                >
                  {CATEGORIES.filter((c) => c !== "All").map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">Status</label>
                <select
                  value={newItem.status}
                  onChange={(e) => setNewItem({ ...newItem, status: e.target.value })}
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
                <label className="block text-xs font-medium text-stone-600 mb-1">Color name</label>
                <input
                  type="text"
                  placeholder="e.g., Pewter, Plum, Cognac"
                  value={newItem.color_name}
                  onChange={(e) => setNewItem({ ...newItem, color_name: e.target.value })}
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-stone-600 mb-1">Undertone</label>
                <select
                  value={newItem.undertone}
                  onChange={(e) => setNewItem({ ...newItem, undertone: e.target.value })}
                  className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
                >
                  <option value="Cool">Cool</option>
                  <option value="Warm">Warm</option>
                  <option value="Neutral">Neutral</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">
                Aesthetics (comma-separated)
              </label>
              <input
                type="text"
                placeholder="e.g., Y2K, Western, Cybergrime"
                value={newItem.aesthetics_input}
                onChange={(e) => setNewItem({ ...newItem, aesthetics_input: e.target.value })}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
              />
            </div>
            <div className="flex items-center gap-2">
  <label className="inline-flex items-center justify-center gap-2 cursor-pointer rounded-lg border border-stone-300 bg-white px-3 py-2 text-xs font-medium text-stone-700 hover:bg-stone-50">
    {uploading ? "Uploading…" : "Upload Photo"}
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
          setNewItem((prev) => ({ ...prev, image_url: url }));
        } catch (err) {
          alert("Upload failed: " + err.message);
        } finally {
          setUploading(false);
        }
      }}
    />
  </label>
  {newItem.image_url && (
    <span className="text-xs text-emerald-700 font-medium">Photo ready ✓</span>
  )}
</div>

            <div>
              <label className="block text-xs font-medium text-stone-600 mb-1">
                ImageKit Photo URL (optional)
              </label>
              <input
                type="url"
                placeholder="https://ik.imagekit.io/f0rtun3/..."
                value={newItem.image_url}
                onChange={(e) => setNewItem({ ...newItem, image_url: e.target.value })}
                className="w-full rounded-lg border border-stone-300 px-3 py-2 text-sm"
              />
            </div>

            <button
              type="submit"
              disabled={savingItem}
              className="w-full rounded-lg bg-stone-900 py-2.5 text-sm font-medium text-white hover:bg-stone-700 disabled:bg-stone-300"
            >
              {savingItem ? "Saving to Supabase..." : "Save item"}
            </button>
          </form>
        </div>
      )}

      {/* Slide-over drawer for Add more pieces */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/30">
          <div className="w-full max-w-md bg-white h-full p-5 shadow-xl flex flex-col">
            <div className="flex items-center justify-between border-b border-stone-200 pb-3 mb-4">
              <h3 className="text-base font-medium">Add pieces from closet</h3>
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
