import React from "react";
import { Check, Link2, Sparkles, X } from "lucide-react";
import { BRAND_COLORS } from "../constants/closet";
import { suggestSetName } from "../utils/closet";

const SuggestedSetsDrawer = React.memo(function SuggestedSetsDrawer({
  open,
  onClose,
  suggestedSetGroups,
  setDrawerSelectionMap,
  setSetDrawerSelectionMap,
  setDrawerAiResults,
  checkingDrawerGroupKey,
  onCheckDrawerGroup,
  onDismissPairs,
  onLinkItems,
  onToast,
}) {
  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/35 backdrop-blur-[1px]"
      onClick={onClose}
    >
      <aside
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md h-full bg-white shadow-2xl flex flex-col"
      >
        <div className="flex items-center justify-between gap-3 px-5 py-4 border-b border-stone-200">
          <div>
            <h3 className="text-base font-semibold text-stone-900">Suggested sets</h3>
            <p className="text-xs text-stone-500">
              Choose matching pieces to link them together, or dismiss any group that isn't a set.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close suggested sets"
            className="rounded-full p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {suggestedSetGroups.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-stone-200 bg-stone-50 p-8 text-center space-y-1.5">
              <Link2 className="w-6 h-6 mx-auto text-stone-300" />
              <p className="text-sm font-medium text-stone-700">No suggested sets right now</p>
              <p className="text-xs text-stone-500">
                When unlinked pieces share prints, fabrics, brands, or shades, they'll show up here.
              </p>
            </div>
          ) : (
            suggestedSetGroups.map((group) => {
              const selectedIds = setDrawerSelectionMap[group.key] ?? group.items.map((i) => i.id);
              const aiResult = setDrawerAiResults[group.key];
              const isChecking = checkingDrawerGroupKey === group.key;
              return (
                <div
                  key={group.key}
                  className="rounded-2xl border border-stone-200 bg-white p-3.5 space-y-3 shadow-xs"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <p className="text-sm font-semibold text-stone-900 truncate">{group.name}</p>
                      <p className="text-[11px] text-stone-500 truncate">{group.reason}</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => onCheckDrawerGroup(group)}
                      disabled={Boolean(checkingDrawerGroupKey)}
                      className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-stone-50 px-2.5 py-1 text-[11px] font-medium text-stone-700 hover:bg-stone-100 disabled:opacity-45 shrink-0"
                    >
                      <Sparkles className={`w-3 h-3 ${isChecking ? "animate-pulse" : ""}`} />
                      {isChecking ? "Checking…" : "Check photos"}
                    </button>
                  </div>

                  {aiResult && !aiResult.error && (
                    <p
                      className={`text-[11px] rounded-lg px-2.5 py-1.5 ${
                        aiResult.verified
                          ? "bg-emerald-50 text-emerald-800 border border-emerald-200"
                          : "bg-stone-50 text-stone-600 border border-stone-200"
                      }`}
                    >
                      {aiResult.verified
                        ? `Visual match: ${aiResult.reason || "Looks like a coordinated set"}`
                        : `Unlikely set match${aiResult.reason ? ` — ${aiResult.reason}` : ""}`}
                    </p>
                  )}
                  {aiResult?.error && (
                    <p className="text-[11px] text-amber-700">{aiResult.error}</p>
                  )}

                  <div className="grid grid-cols-3 gap-2">
                    {group.items.map((item) => {
                      const isSelected = selectedIds.includes(item.id);
                      return (
                        <button
                          key={item.id}
                          type="button"
                          onClick={() =>
                            setSetDrawerSelectionMap((prev) => {
                              const curr = prev[group.key] ?? group.items.map((i) => i.id);
                              const next = curr.includes(item.id)
                                ? curr.filter((id) => id !== item.id)
                                : [...curr, item.id];
                              return { ...prev, [group.key]: next };
                            })
                          }
                          className={`relative rounded-xl border p-1.5 text-left transition ${
                            isSelected
                              ? "border-stone-900 ring-1 ring-stone-900 bg-white"
                              : "border-stone-200 bg-stone-50 opacity-55 hover:opacity-85"
                          }`}
                        >
                          <div className="relative h-20 w-full rounded-lg bg-stone-50 flex items-center justify-center overflow-hidden mb-1">
                            <img src={item.image_url} alt={item.name} className="h-full w-full object-contain" />
                            {isSelected && (
                              <span
                                className="absolute bottom-1 right-1 h-4 w-4 rounded-full flex items-center justify-center text-white shadow-xs"
                                style={{ backgroundColor: BRAND_COLORS.owned }}
                              >
                                <Check className="w-2.5 h-2.5" />
                              </span>
                            )}
                          </div>
                          <p className="text-[10px] font-medium text-stone-800 leading-tight line-clamp-1">
                            {item.name}
                          </p>
                          <p className="text-[9px] text-stone-500 leading-tight">{item.category}</p>
                        </button>
                      );
                    })}
                  </div>

                  <div className="flex items-center justify-end gap-2 pt-1">
                    <button
                      type="button"
                      onClick={() => {
                        onDismissPairs(group.pairKeys);
                        setSetDrawerSelectionMap((prev) => {
                          const next = { ...prev };
                          delete next[group.key];
                          return next;
                        });
                      }}
                      className="rounded-lg border border-stone-200 bg-white px-3 py-1.5 text-xs font-medium text-stone-600 hover:bg-stone-50"
                    >
                      Dismiss
                    </button>
                    <button
                      type="button"
                      disabled={selectedIds.length < 2}
                      onClick={() => {
                        const selectedObjs = group.items.filter((i) => selectedIds.includes(i.id));
                        onLinkItems(selectedIds, suggestSetName(selectedObjs));
                        setSetDrawerSelectionMap((prev) => {
                          const next = { ...prev };
                          delete next[group.key];
                          return next;
                        });
                        onToast(`Linked ${selectedIds.length} pieces as set`);
                      }}
                      className="rounded-lg bg-stone-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-stone-700 disabled:bg-stone-300"
                    >
                      Link as set
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </aside>
    </div>
  );
});

export default SuggestedSetsDrawer;
