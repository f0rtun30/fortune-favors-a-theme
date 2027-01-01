import React, { useState, useMemo } from "react";
import { ArrowUp, ArrowDown, Check, ChevronDown } from "lucide-react";
import { SORT_OPTIONS } from "../constants/closet";
import { getSortLabel } from "../utils/closet";

export function HangerIcon({ className = "w-4 h-4" }) {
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

export function ColorDot({ hex, className = "w-2 h-2" }) {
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

export function FabricSwatch({ shades, isMetallic = false, size = 22 }) {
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

export function ActionIcon({
  label,
  onClick,
  disabled = false,
  tooltipPosition = "top",
  className = "",
  children,
}) {
  const posClass = tooltipPosition === "bottom" ? "top-full mt-1.5" : "bottom-full mb-1.5";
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

export function GlassToolbarButton({ label, onClick, disabled = false, className = "", children }) {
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

export function CardCheckbox({ checked, onChange, label }) {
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

export function SortDropdown({ sortBy, sortDir, onSelectSort }) {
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

export function TagTypeahead({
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
