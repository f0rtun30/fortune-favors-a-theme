import React from "react";
import { Archive, Eye, Heart, Link2, Pencil, Trash2 } from "lucide-react";
import { BRAND_COLORS, ITEM_STATUS_HEX } from "../constants/closet";
import { ActionIcon, CardCheckbox, ColorDot } from "./ClosetPrimitives";

const ClosetCard = React.memo(function ClosetCard({
  item,
  isChecked,
  isFav,
  isDeleted,
  groupSet,
  outfitCount,
  onToggleSelect,
  onJumpToSet,
  onRestore,
  onAddToLook,
  onDelete,
  onToggleArchive,
  onToggleFavorite,
  onOpenDetails,
  onOpenEdit,
}) {
  const aes = Array.isArray(item.aesthetics) ? item.aesthetics : [];

  return (
    <div
      onClick={() => onToggleSelect(item.id)}
      className={`rounded-2xl border bg-white p-3 shadow-sm text-left flex flex-col min-w-0 cursor-pointer transition ${
        isChecked ? "border-stone-900 ring-1 ring-stone-900" : "border-stone-200 hover:border-stone-300"
      }`}
    >
      <div className="relative aspect-[4/5] w-full rounded-xl bg-stone-50 overflow-hidden flex items-center justify-center p-2">
        <div className="absolute top-2.5 left-2.5 z-10">
          <CardCheckbox
            checked={isChecked}
            label={`Select ${item.name}`}
            onChange={() => onToggleSelect(item.id)}
          />
        </div>
        {groupSet && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onJumpToSet(groupSet.id);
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
          <span key={a} className="shrink-0 whitespace-nowrap text-[10.5px] px-2 py-0.5 rounded-full bg-stone-100 text-stone-700">
            {a}
          </span>
        ))}
      </div>
      <div className="mt-2 flex items-center gap-1.5 text-xs text-stone-500">
        <ColorDot hex={ITEM_STATUS_HEX[item.status] || BRAND_COLORS.owned} />
        <span>{item.status || "Owned"}</span>
        {outfitCount > 0 && <span>· {outfitCount} outfits</span>}
      </div>
      <div className="mt-auto pt-3 space-y-2">
        {isDeleted ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onRestore(item);
            }}
            className="w-full rounded-lg py-1.5 text-xs font-medium bg-emerald-700 text-white"
          >
            Restore piece
          </button>
        ) : (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onAddToLook(item);
            }}
            className="w-full rounded-lg py-1.5 text-xs font-medium bg-stone-900 text-white hover:bg-stone-700"
          >
            + Add to look
          </button>
        )}
        <div className="flex items-center justify-between px-0.5">
          <ActionIcon label="Delete" onClick={() => onDelete(item)} className="text-stone-400 hover:text-rose-600">
            <Trash2 className="w-3.5 h-3.5" />
          </ActionIcon>
          <ActionIcon label="Archive" onClick={() => onToggleArchive(item)} className="text-stone-400 hover:text-stone-900">
            <Archive className="w-3.5 h-3.5" />
          </ActionIcon>
          <ActionIcon label="Favorite" onClick={() => onToggleFavorite(item.id)} className={isFav ? "text-rose-500" : "text-stone-400"}>
            <Heart className={`w-3.5 h-3.5 ${isFav ? "fill-rose-500" : ""}`} />
          </ActionIcon>
          <ActionIcon label="Details" onClick={() => onOpenDetails(item)} className="text-stone-400 hover:text-stone-900">
            <Eye className="w-3.5 h-3.5" />
          </ActionIcon>
          <ActionIcon label="Edit" onClick={() => onOpenEdit(item)} className="text-stone-400 hover:text-stone-900">
            <Pencil className="w-3.5 h-3.5" />
          </ActionIcon>
        </div>
      </div>
    </div>
  );
});

export default ClosetCard;
