import React from "react";
import { Link2, Plus, Shirt, X } from "lucide-react";
import { getItemColorFamilies } from "../utils/closet";

const PieceDetailsModal = React.memo(function PieceDetailsModal({
  item,
  pattern,
  brand,
  detailSet,
  siblingItems,
  pairsWellWith = [],
  onClose,
  onSelectSibling,
  onJumpToSet,
  onStartLookWithPair,
  onDismissPairing,
  onDuplicate,
  onEdit,
}) {
  if (!item) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40 p-4" onClick={onClose}>
      <div onClick={(e) => e.stopPropagation()} className="w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-white p-6 shadow-xl text-left space-y-4">
        <div className="flex items-start justify-between">
          <div>
            <p className="text-[11px] uppercase text-stone-500">{item.category}</p>
            <h3 className="text-lg font-semibold">{item.name}</h3>
          </div>
          <button type="button" onClick={onClose}>
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="rounded-xl bg-stone-50 border p-4 flex items-center justify-center">
          <img src={item.image_url} alt={item.name} className="max-h-72 object-contain" />
        </div>
        <div className="flex flex-wrap gap-1.5">
          {getItemColorFamilies(item).map((color, idx) => (
            <span key={color} className="rounded-full bg-stone-900/5 border border-stone-200 px-2.5 py-0.5 text-xs text-stone-700">
              {idx === 0 ? `Primary: ${color}` : color}
            </span>
          ))}
          {pattern && (
            <span className="rounded-full bg-stone-900/5 border border-stone-200 px-2.5 py-0.5 text-xs text-stone-700">
              Pattern: {pattern}
            </span>
          )}
          {(item.aesthetics || []).map((t) => (
            <span key={t} className="rounded-full bg-stone-100 px-2.5 py-0.5 text-xs">
              {t}
            </span>
          ))}
          {item.source && (
            <span className="rounded-full bg-stone-50 border border-stone-200 px-2.5 py-0.5 text-xs text-stone-600">
              Store: {item.source}
            </span>
          )}
          {brand && (
            <span className="rounded-full bg-stone-50 border border-stone-200 px-2.5 py-0.5 text-xs text-stone-600">
              Brand: {brand}
            </span>
          )}
        </div>
        {detailSet && (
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
                onClick={() => onJumpToSet(detailSet.id)}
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
                    onClick={() => onSelectSibling(sib)}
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
        )}
        {pairsWellWith.length > 0 && (
          <div className="rounded-xl border border-stone-200 bg-stone-50/60 p-3 space-y-2.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1.5 min-w-0">
                <Shirt className="w-3.5 h-3.5 text-stone-600 shrink-0" />
                <span className="text-xs font-medium text-stone-800">Pairs well with</span>
              </div>
              <span className="text-[10px] text-stone-500">Learns from your looks</span>
            </div>
            <div className="flex items-stretch gap-2 overflow-x-auto no-scrollbar pb-0.5">
              {pairsWellWith.map(({ item: paired, reason }) => (
                <div
                  key={paired.id}
                  className="relative shrink-0 w-[136px] rounded-lg border border-stone-200 bg-white p-1.5 flex flex-col gap-1.5 hover:border-stone-300 transition"
                >
                  {onDismissPairing && (
                    <button
                      type="button"
                      onClick={() => onDismissPairing(item, paired)}
                      title="Not a match for me"
                      aria-label={`Dismiss ${paired.name}`}
                      className="absolute top-1 right-1 rounded-full p-0.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
                    >
                      <X className="w-2.5 h-2.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => onSelectSibling(paired)}
                    title={paired.name}
                    className="flex items-center gap-2 text-left w-full pr-3"
                  >
                    <img
                      src={paired.image_url}
                      alt={paired.name}
                      className="h-10 w-10 rounded object-contain bg-stone-50 shrink-0"
                    />
                    <div className="min-w-0 flex-1">
                      <p className="text-[10px] font-medium text-stone-800 line-clamp-2 leading-tight">
                        {paired.name}
                      </p>
                    </div>
                  </button>
                  <div className="flex items-center justify-between gap-1 mt-auto pt-0.5 border-t border-stone-100">
                    <span className="text-[9px] text-stone-500 truncate">{reason}</span>
                    {onStartLookWithPair && (
                      <button
                        type="button"
                        onClick={() => onStartLookWithPair(item, paired)}
                        title={`Style a look with ${paired.name}`}
                        className="inline-flex items-center gap-0.5 rounded-full bg-stone-900 px-1.5 py-0.5 text-[9px] font-medium text-white hover:bg-stone-700 shrink-0"
                      >
                        <Plus className="w-2.5 h-2.5" />
                        <span>Look</span>
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
        <div className="grid grid-cols-2 gap-2 pt-2 border-t">
          <button
            type="button"
            onClick={() => onDuplicate(item)}
            className="rounded-lg border border-stone-300 bg-white py-2 text-xs font-medium text-stone-800 hover:bg-stone-50"
          >
            Duplicate
          </button>
          <button
            type="button"
            onClick={() => onEdit(item)}
            className="rounded-lg bg-stone-900 text-white py-2 text-xs font-medium hover:bg-stone-700"
          >
            Edit
          </button>
        </div>
      </div>
    </div>
  );
});

export default PieceDetailsModal;
