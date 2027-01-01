import React from "react";
import { Sparkles, X } from "lucide-react";
import { SHADE_SUGGESTIONS_BY_FAMILY, UNDERTONE_OPTIONS } from "../constants/closet";
import { ColorDot, TagTypeahead } from "./ClosetPrimitives";

const NeedsDetailsDrawer = React.memo(function NeedsDetailsDrawer({
  open,
  onClose,
  auditItems,
  filteredAuditItems,
  auditFilter,
  setAuditFilter,
  auditDrafts,
  setAuditDrafts,
  fillingAuditItemId,
  auditItemErrors,
  livePatternSuggestions,
  liveBrandSuggestions,
  liveStoreSuggestions,
  onFillAuditBlanks,
  onSaveAuditField,
  onEditItem,
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end bg-black/35" onClick={onClose}>
      <aside
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-md h-full bg-white shadow-2xl flex flex-col text-left"
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-stone-200">
          <div>
            <h3 className="text-base font-semibold text-stone-900">Needs details</h3>
            <p className="text-xs text-stone-500">
              Scanned locally — fill blanks manually or use AI per piece.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-full p-1.5 text-stone-500 hover:bg-stone-100 hover:text-stone-900"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="px-5 py-3 border-b border-stone-100 flex flex-wrap gap-1.5">
          {[
            { key: "all", label: "All", count: auditItems.length },
            { key: "pattern", label: "Pattern", count: auditItems.filter((e) => e.missing.includes("pattern")).length },
            { key: "undertone", label: "Undertone", count: auditItems.filter((e) => e.missing.includes("undertone")).length },
            { key: "color_name", label: "Color name", count: auditItems.filter((e) => e.missing.includes("color_name")).length },
            { key: "brand", label: "Brand", count: auditItems.filter((e) => e.missing.includes("brand")).length },
            { key: "source", label: "Store", count: auditItems.filter((e) => e.missing.includes("source")).length },
            { key: "tags", label: "Review tags", count: auditItems.filter((e) => e.flaggedTags.length > 0).length },
          ].map((pill) => {
            const active = auditFilter === pill.key;
            return (
              <button
                key={pill.key}
                type="button"
                onClick={() => setAuditFilter(pill.key)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-medium border transition ${
                  active
                    ? "bg-stone-900 text-white border-stone-900"
                    : "bg-stone-50 text-stone-700 border-stone-200 hover:border-stone-300"
                }`}
              >
                {pill.label} ({pill.count})
              </button>
            );
          })}
        </div>

        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {filteredAuditItems.length === 0 ? (
            <div className="rounded-xl border border-dashed border-stone-200 p-8 text-center text-xs text-stone-500">
              Nothing needs review in this filter right now.
            </div>
          ) : (
            filteredAuditItems.map((entry) => {
              const { item, missing, flaggedTags } = entry;
              const visualMissing = missing.filter((f) => ["pattern", "undertone", "color_name"].includes(f));
              const isFilling = fillingAuditItemId === item.id;
              const draftKey = (f) => `${item.id}:${f}`;
              const itemErr = auditItemErrors[item.id];
              return (
                <div key={item.id} className="rounded-xl border border-stone-200 bg-white p-3 space-y-2.5">
                  <div className="flex items-start gap-2.5">
                    <div className="h-14 w-14 shrink-0 rounded-lg bg-stone-50 border border-stone-100 overflow-hidden flex items-center justify-center">
                      {item.image_url && (
                        <img src={item.image_url} alt={item.name} className="h-full w-full object-contain" />
                      )}
                    </div>
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-semibold text-stone-900 truncate">{item.name}</p>
                      <p className="text-[11px] text-stone-500">{item.category}</p>
                      <div className="flex flex-wrap gap-1 mt-1">
                        {flaggedTags.map((tag) => (
                          <span
                            key={tag}
                            className="rounded-full bg-amber-50 border border-amber-200 px-2 py-0.5 text-[10px] font-medium text-amber-800"
                          >
                            Check: {tag}
                          </span>
                        ))}
                      </div>
                    </div>
                    <div className="flex items-center gap-1 shrink-0">
                      {visualMissing.length > 0 && item.image_url && (
                        <button
                          type="button"
                          disabled={Boolean(fillingAuditItemId)}
                          onClick={() => onFillAuditBlanks(entry)}
                          className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-stone-50 px-2 py-1 text-[10px] font-medium text-stone-700 hover:bg-stone-100 disabled:opacity-50"
                        >
                          <Sparkles className={`w-3 h-3 ${isFilling ? "animate-pulse" : ""}`} />
                          {isFilling ? "Filling…" : "Fill blanks"}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => {
                          onClose();
                          onEditItem(item);
                        }}
                        className="rounded-full border border-stone-200 bg-white px-2 py-1 text-[10px] font-medium text-stone-700 hover:bg-stone-50"
                      >
                        Edit
                      </button>
                    </div>
                  </div>

                  {itemErr && <p className="text-[11px] text-amber-700">{itemErr}</p>}

                  <div className="space-y-2 pt-1 border-t border-stone-100">
                    {missing.includes("pattern") && (
                      <div className="flex items-center gap-2">
                        <span className="w-16 shrink-0 text-[10px] font-medium text-stone-500">Pattern</span>
                        <div className="flex-1 min-w-0">
                          <TagTypeahead
                            value={auditDrafts[draftKey("pattern")] ?? ""}
                            onChange={(val) => setAuditDrafts((prev) => ({ ...prev, [draftKey("pattern")]: val }))}
                            onSelect={(val) => {
                              onSaveAuditField(item.id, "pattern", val);
                              setAuditDrafts((prev) => {
                                const next = { ...prev };
                                delete next[draftKey("pattern")];
                                return next;
                              });
                            }}
                            options={livePatternSuggestions}
                            placeholder="Solid, Plaid, Leopard…"
                            customLabel="Use pattern"
                            inputClassName="w-full rounded-lg border border-stone-200 px-2.5 py-1 text-xs"
                          />
                        </div>
                      </div>
                    )}

                    {missing.includes("undertone") && (
                      <div className="flex items-center gap-2">
                        <span className="w-16 shrink-0 text-[10px] font-medium text-stone-500">Undertone</span>
                        <div className="flex flex-wrap gap-1">
                          {UNDERTONE_OPTIONS.map(({ label, hex }) => (
                            <button
                              key={label}
                              type="button"
                              onClick={() => onSaveAuditField(item.id, "undertone", label)}
                              className="inline-flex items-center gap-1 rounded-full border border-stone-200 bg-stone-50 px-2 py-0.5 text-[10px] font-medium text-stone-700 hover:border-stone-400"
                            >
                              <ColorDot hex={hex} />
                              {label}
                            </button>
                          ))}
                        </div>
                      </div>
                    )}

                    {(missing.includes("color_name") || flaggedTags.includes("Espresso")) && (
                      <div className="flex items-center gap-2">
                        <span className="w-16 shrink-0 text-[10px] font-medium text-stone-500">Shade</span>
                        <div className="flex-1 min-w-0">
                          <TagTypeahead
                            value={auditDrafts[draftKey("color_name")] ?? (item.color_name || "")}
                            onChange={(val) => setAuditDrafts((prev) => ({ ...prev, [draftKey("color_name")]: val }))}
                            onSelect={(val) => {
                              onSaveAuditField(item.id, "color_name", val);
                              setAuditDrafts((prev) => {
                                const next = { ...prev };
                                delete next[draftKey("color_name")];
                                return next;
                              });
                            }}
                            options={SHADE_SUGGESTIONS_BY_FAMILY[item.color_family] || []}
                            placeholder="Chocolate, Taupe, Coral…"
                            customLabel="Use shade"
                            inputClassName="w-full rounded-lg border border-stone-200 px-2.5 py-1 text-xs"
                          />
                        </div>
                      </div>
                    )}

                    {missing.includes("brand") && (
                      <div className="flex items-center gap-2">
                        <span className="w-16 shrink-0 text-[10px] font-medium text-stone-500">Brand</span>
                        <div className="flex-1 min-w-0">
                          <TagTypeahead
                            value={auditDrafts[draftKey("brand")] ?? ""}
                            onChange={(val) => setAuditDrafts((prev) => ({ ...prev, [draftKey("brand")]: val }))}
                            onSelect={(val) => {
                              onSaveAuditField(item.id, "brand", val);
                              setAuditDrafts((prev) => {
                                const next = { ...prev };
                                delete next[draftKey("brand")];
                                return next;
                              });
                            }}
                            options={liveBrandSuggestions}
                            placeholder="Add brand…"
                            customLabel="Use brand"
                            inputClassName="w-full rounded-lg border border-stone-200 px-2.5 py-1 text-xs"
                          />
                        </div>
                      </div>
                    )}

                    {missing.includes("source") && (
                      <div className="flex items-center gap-2">
                        <span className="w-16 shrink-0 text-[10px] font-medium text-stone-500">Store</span>
                        <div className="flex-1 min-w-0">
                          <TagTypeahead
                            value={auditDrafts[draftKey("source")] ?? ""}
                            onChange={(val) => setAuditDrafts((prev) => ({ ...prev, [draftKey("source")]: val }))}
                            onSelect={(val) => {
                              onSaveAuditField(item.id, "source", val);
                              setAuditDrafts((prev) => {
                                const next = { ...prev };
                                delete next[draftKey("source")];
                                return next;
                              });
                            }}
                            options={liveStoreSuggestions}
                            placeholder="Add store…"
                            customLabel="Use store"
                            inputClassName="w-full rounded-lg border border-stone-200 px-2.5 py-1 text-xs"
                          />
                        </div>
                      </div>
                    )}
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

export default NeedsDetailsDrawer;
