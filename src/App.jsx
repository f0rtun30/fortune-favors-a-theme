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
  ZoomIn,
  ZoomOut,
  Image as ImageIcon,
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

function withTransparentBg(url) {
  if (!url) return url;
  if (!url.includes("ik.imagekit.io")) return url;
  if (url.includes("bgremove") || url.includes("bg-remove")) return url;
  const separator = url.includes("?") ? "&" : "?";
  return `${url}${separator}tr=e-bgremove,f-png`;
}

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

// Format YYYY-MM-DD as "January 1st, 2027"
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

const COLOR_FAMILY_DATA = [
  { name: "White", shades: ["#ffffff", "#f5f5f4", "#e7e5e4"] },
  { name: "Beige", shades: ["#fffdf5", "#e8d8be", "#c2a87e"] },
  { name: "Pink", shades: ["#fbcfe8", "#ec4899", "#9d174d"] },
  { name: "Red", shades: ["#fca5a5", "#dc2626", "#7f1d1d"] },
  { name: "Orange", shades: ["#fdba74", "#ea580c", "#9a3412"] },
  { name: "Yellow", shades: ["#fef08a", "#eab308", "#a16207"] },
  { name: "Green", shades: ["#86efac", "#16a34a", "#
