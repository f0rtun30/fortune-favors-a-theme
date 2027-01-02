import React, { useEffect, useRef, useState } from "react";
import { Check, Crop, RotateCcw, X } from "lucide-react";
import { bakeCroppedPhotoToFile, loadImageWithCors } from "../utils/image";

const ASPECT_OPTIONS = [
  { key: "free", label: "Free", ratio: null },
  { key: "1:1", label: "Square", ratio: 1 },
  { key: "4:5", label: "Portrait (4:5)", ratio: 4 / 5 },
];

const DEFAULT_CROP = { x: 0.06, y: 0.06, w: 0.88, h: 0.88 };
const MIN_SIZE = 0.06;

function clamp(v, min, max) {
  return Math.max(min, Math.min(max, v));
}

export default function PhotoCropModal({
  open,
  imageUrl,
  rotation = 0,
  flipH = false,
  onCancel,
  onApply,
}) {
  const stageRef = useRef(null);
  const dragRef = useRef(null);
  const [imgSize, setImgSize] = useState({ w: 0, h: 0 });
  const [loadError, setLoadError] = useState("");
  const [loading, setLoading] = useState(false);
  const [applying, setApplying] = useState(false);
  const [applyError, setApplyError] = useState("");
  const [aspectKey, setAspectKey] = useState("free");
  const [crop, setCrop] = useState(DEFAULT_CROP);
  const [previewUrl, setPreviewUrl] = useState("");

  // Load image (with any non-ImageKit rotation/flip pre-applied onto a clean data URL preview)
  useEffect(() => {
    if (!open || !imageUrl) return;
    let cancelled = false;
    setLoading(true);
    setLoadError("");
    setApplyError("");
    setAspectKey("free");
    setCrop(DEFAULT_CROP);

    loadImageWithCors(imageUrl)
      .then((img) => {
        if (cancelled) return;
        const srcW = img.naturalWidth || img.width;
        const srcH = img.naturalHeight || img.height;
        if (!srcW || !srcH) {
          throw new Error("Could not read image dimensions.");
        }
        const rotated90 = rotation % 180 !== 0;
        const outW = rotated90 ? srcH : srcW;
        const outH = rotated90 ? srcW : srcH;
        setImgSize({ w: outW, h: outH });

        if (rotation % 360 !== 0 || flipH) {
          const canvas = document.createElement("canvas");
          canvas.width = outW;
          canvas.height = outH;
          const ctx = canvas.getContext("2d");
          ctx.translate(outW / 2, outH / 2);
          ctx.rotate((rotation * Math.PI) / 180);
          if (flipH) ctx.scale(-1, 1);
          ctx.drawImage(img, -srcW / 2, -srcH / 2, srcW, srcH);
          setPreviewUrl(canvas.toDataURL("image/png"));
        } else {
          setPreviewUrl(imageUrl);
        }
      })
      .catch((err) => {
        if (cancelled) return;
        setLoadError(err?.message || "Could not open this image for cropping.");
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, [open, imageUrl, rotation, flipH]);

  if (!open) return null;

  const imgAspect = imgSize.w > 0 && imgSize.h > 0 ? imgSize.w / imgSize.h : 1;
  const activeRatio = ASPECT_OPTIONS.find((a) => a.key === aspectKey)?.ratio || null;

  const applyAspect = (nextKey) => {
    setAspectKey(nextKey);
    const ratio = ASPECT_OPTIONS.find((a) => a.key === nextKey)?.ratio;
    if (!ratio || !imgSize.w || !imgSize.h) return;

    // Normalized crop box must satisfy (w * imgW) / (h * imgH) = ratio  =>  w / h = ratio / imgAspect
    const normRatio = ratio / imgAspect;
    setCrop((prev) => {
      const cx = prev.x + prev.w / 2;
      const cy = prev.y + prev.h / 2;
      let w = prev.w;
      let h = w / normRatio;
      if (h > 1) {
        h = 1;
        w = h * normRatio;
      }
      if (w > 1) {
        w = 1;
        h = w / normRatio;
      }
      w = Math.max(MIN_SIZE, Math.min(1, w));
      h = Math.max(MIN_SIZE, Math.min(1, h));
      const x = clamp(cx - w / 2, 0, 1 - w);
      const y = clamp(cy - h / 2, 0, 1 - h);
      return { x, y, w, h };
    });
  };

  const startDrag = (e, mode) => {
    if (!stageRef.current || applying) return;
    e.preventDefault();
    e.stopPropagation();
    const rect = stageRef.current.getBoundingClientRect();
    if (!rect.width || !rect.height) return;
    e.currentTarget.setPointerCapture?.(e.pointerId);
    dragRef.current = {
      mode,
      startX: e.clientX,
      startY: e.clientY,
      rectW: rect.width,
      rectH: rect.height,
      initial: { ...crop },
    };
  };

  const moveDrag = (e) => {
    const drag = dragRef.current;
    if (!drag) return;
    e.preventDefault();
    const dx = (e.clientX - drag.startX) / drag.rectW;
    const dy = (e.clientY - drag.startY) / drag.rectH;
    const { initial, mode } = drag;

    if (mode === "move") {
      setCrop({
        x: clamp(initial.x + dx, 0, 1 - initial.w),
        y: clamp(initial.y + dy, 0, 1 - initial.h),
        w: initial.w,
        h: initial.h,
      });
      return;
    }

    let left = initial.x;
    let right = initial.x + initial.w;
    let top = initial.y;
    let bottom = initial.y + initial.h;

    if (mode.includes("w")) left = clamp(initial.x + dx, 0, right - MIN_SIZE);
    if (mode.includes("e")) right = clamp(initial.x + initial.w + dx, left + MIN_SIZE, 1);
    if (mode.includes("n")) top = clamp(initial.y + dy, 0, bottom - MIN_SIZE);
    if (mode.includes("s")) bottom = clamp(initial.y + initial.h + dy, top + MIN_SIZE, 1);

    let nextX = left;
    let nextY = top;
    let nextW = right - left;
    let nextH = bottom - top;

    if (activeRatio) {
      const normRatio = activeRatio / imgAspect;
      if (mode === "n" || mode === "s") {
        nextW = nextH * normRatio;
        const cx = initial.x + initial.w / 2;
        if (nextW > 1) {
          nextW = 1;
          nextH = nextW / normRatio;
        }
        nextX = clamp(cx - nextW / 2, 0, 1 - nextW);
        if (mode === "n") nextY = bottom - nextH;
      } else {
        const wantedH = nextW / normRatio;
        if (mode.includes("n")) {
          const maxH = bottom;
          nextH = Math.min(wantedH, maxH);
          nextW = nextH * normRatio;
          nextY = bottom - nextH;
        } else {
          const maxH = 1 - top;
          nextH = Math.min(wantedH, maxH);
          nextW = nextH * normRatio;
        }
        if (mode.includes("w")) {
          nextX = right - nextW;
        }
      }
      nextX = clamp(nextX, 0, 1 - nextW);
      nextY = clamp(nextY, 0, 1 - nextH);
    }

    setCrop({
      x: nextX,
      y: nextY,
      w: clamp(nextW, MIN_SIZE, 1 - nextX),
      h: clamp(nextH, MIN_SIZE, 1 - nextY),
    });
  };

  const endDrag = (e) => {
    if (dragRef.current) {
      e.currentTarget.releasePointerCapture?.(e.pointerId);
      dragRef.current = null;
    }
  };

  const outPxW = Math.round(crop.w * imgSize.w);
  const outPxH = Math.round(crop.h * imgSize.h);
  const isSmallCrop = outPxW > 0 && outPxH > 0 && Math.min(outPxW, outPxH) < 180;

  const handleConfirm = async () => {
    if (applying || loading || loadError) return;
    setApplying(true);
    setApplyError("");
    try {
      const file = await bakeCroppedPhotoToFile(imageUrl, crop, { rotation, flipH });
      await onApply(file);
    } catch (err) {
      setApplyError(err?.message || "Could not apply crop.");
    } finally {
      setApplying(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[70] flex items-center justify-center bg-black/60 p-4 backdrop-blur-xs" onClick={onCancel}>
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-xl rounded-2xl bg-white shadow-2xl border border-stone-200 overflow-hidden flex flex-col max-h-[92vh]"
      >
        <div className="flex items-center justify-between px-5 py-3.5 border-b border-stone-200">
          <div className="flex items-center gap-2">
            <Crop className="w-4 h-4 text-stone-700" />
            <h3 className="text-sm font-semibold text-stone-900">Crop photo</h3>
          </div>
          <button
            type="button"
            onClick={onCancel}
            aria-label="Close crop tool"
            className="rounded-full p-1 text-stone-500 hover:bg-stone-100 hover:text-stone-900"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="px-5 py-2.5 border-b border-stone-100 flex flex-wrap items-center justify-between gap-2 bg-stone-50/70">
          <div className="flex items-center gap-1.5">
            {ASPECT_OPTIONS.map((opt) => (
              <button
                key={opt.key}
                type="button"
                onClick={() => applyAspect(opt.key)}
                className={`rounded-full px-2.5 py-1 text-[11px] font-medium border transition ${
                  aspectKey === opt.key
                    ? "bg-stone-900 text-white border-stone-900"
                    : "bg-white text-stone-700 border-stone-200 hover:border-stone-400"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
          <button
            type="button"
            onClick={() => {
              setAspectKey("free");
              setCrop({ x: 0, y: 0, w: 1, h: 1 });
            }}
            className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-medium text-stone-600 hover:bg-stone-200/70 hover:text-stone-900"
          >
            <RotateCcw className="w-3 h-3" />
            Full image
          </button>
        </div>

        <div className="p-4 flex-1 min-h-0 flex items-center justify-center bg-stone-900/5 overflow-hidden select-none">
          {loading ? (
            <p className="text-xs text-stone-500 py-16">Loading photo...</p>
          ) : loadError ? (
            <p className="text-xs text-rose-700 text-center max-w-sm py-12">{loadError}</p>
          ) : previewUrl ? (
            <div
              ref={stageRef}
              onPointerMove={moveDrag}
              onPointerUp={endDrag}
              onPointerCancel={endDrag}
              className="relative inline-flex max-h-[54vh] max-w-full overflow-hidden rounded-lg bg-[linear-gradient(45deg,#e7e5e4_25%,transparent_25%),linear-gradient(-45deg,#e7e5e4_25%,transparent_25%),linear-gradient(45deg,transparent_75%,#e7e5e4_75%),linear-gradient(-45deg,transparent_75%,#e7e5e4_75%)] bg-[length:16px_16px] bg-[position:0_0,0_8px,8px_-8px,-8px_0px] bg-white shadow-inner touch-none"
            >
              <img
                src={previewUrl}
                alt="Crop preview"
                draggable={false}
                className="block max-h-[54vh] max-w-full w-auto h-auto pointer-events-none select-none"
              />

              {/* Crop selection box with dimmed outer surround */}
              <div
                onPointerDown={(e) => startDrag(e, "move")}
                style={{
                  left: `${crop.x * 100}%`,
                  top: `${crop.y * 100}%`,
                  width: `${crop.w * 100}%`,
                  height: `${crop.h * 100}%`,
                  boxShadow: "0 0 0 9999px rgba(15, 15, 15, 0.48)",
                }}
                className="absolute border-2 border-white cursor-move touch-none"
              >
                {/* Rule-of-thirds guides */}
                <div className="pointer-events-none absolute inset-0">
                  <div className="absolute left-1/3 top-0 bottom-0 w-px bg-white/45" />
                  <div className="absolute left-2/3 top-0 bottom-0 w-px bg-white/45" />
                  <div className="absolute top-1/3 left-0 right-0 h-px bg-white/45" />
                  <div className="absolute top-2/3 left-0 right-0 h-px bg-white/45" />
                </div>

                {/* Corner handles */}
                <div
                  onPointerDown={(e) => startDrag(e, "nw")}
                  className="absolute -left-2 -top-2 w-4 h-4 rounded-sm bg-white border border-stone-500 shadow cursor-nwse-resize touch-none"
                />
                <div
                  onPointerDown={(e) => startDrag(e, "ne")}
                  className="absolute -right-2 -top-2 w-4 h-4 rounded-sm bg-white border border-stone-500 shadow cursor-nesw-resize touch-none"
                />
                <div
                  onPointerDown={(e) => startDrag(e, "sw")}
                  className="absolute -left-2 -bottom-2 w-4 h-4 rounded-sm bg-white border border-stone-500 shadow cursor-nesw-resize touch-none"
                />
                <div
                  onPointerDown={(e) => startDrag(e, "se")}
                  className="absolute -right-2 -bottom-2 w-4 h-4 rounded-sm bg-white border border-stone-500 shadow cursor-nwse-resize touch-none"
                />

                {/* Edge midpoint handles */}
                <div
                  onPointerDown={(e) => startDrag(e, "n")}
                  className="absolute left-1/2 -top-1.5 -translate-x-1/2 w-6 h-2.5 rounded-full bg-white border border-stone-500 shadow cursor-ns-resize touch-none"
                />
                <div
                  onPointerDown={(e) => startDrag(e, "s")}
                  className="absolute left-1/2 -bottom-1.5 -translate-x-1/2 w-6 h-2.5 rounded-full bg-white border border-stone-500 shadow cursor-ns-resize touch-none"
                />
                <div
                  onPointerDown={(e) => startDrag(e, "w")}
                  className="absolute top-1/2 -left-1.5 -translate-y-1/2 w-2.5 h-6 rounded-full bg-white border border-stone-500 shadow cursor-ew-resize touch-none"
                />
                <div
                  onPointerDown={(e) => startDrag(e, "e")}
                  className="absolute top-1/2 -right-1.5 -translate-y-1/2 w-2.5 h-6 rounded-full bg-white border border-stone-500 shadow cursor-ew-resize touch-none"
                />
              </div>
            </div>
          ) : null}
        </div>

        <div className="px-5 py-3.5 border-t border-stone-200 flex flex-wrap items-center justify-between gap-2 bg-white">
          <div className="text-[11px] text-stone-500">
            {outPxW > 0 && outPxH > 0 ? (
              <span className={isSmallCrop ? "text-amber-700 font-medium" : "tabular-nums"}>
                {outPxW} × {outPxH} px
                {isSmallCrop ? " (small crop, may look soft)" : ""}
              </span>
            ) : (
              <span>Drag the corners to crop</span>
            )}
            {applyError && <p className="text-rose-700 mt-0.5">{applyError}</p>}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onCancel}
              disabled={applying}
              className="rounded-lg border border-stone-200 bg-white px-3.5 py-1.5 text-xs font-medium text-stone-700 hover:bg-stone-50 disabled:opacity-50"
            >
              Cancel
            </button>
            <button
              type="button"
              onClick={handleConfirm}
              disabled={applying || loading || Boolean(loadError)}
              className="inline-flex items-center gap-1.5 rounded-lg bg-stone-900 px-3.5 py-1.5 text-xs font-medium text-white hover:bg-stone-700 disabled:opacity-50"
            >
              <Check className="w-3.5 h-3.5" />
              {applying ? "Saving crop..." : "Apply crop"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
