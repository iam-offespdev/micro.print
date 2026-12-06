import React, { useRef } from 'react';
import { ImagePlus, Trash2, Move, Maximize2, RotateCw, Square } from 'lucide-react';

/**
 * Normalize uploaded image (PNG/JPG/WEBP) into clean PNG or JPEG bytes + aspect ratio for pdf-lib & preview
 */
async function readImageForPdf(file) {
  const dataUrl = await new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });

  const imgEl = await new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => resolve(img);
    img.onerror = reject;
    img.src = dataUrl;
  });

  const aspectRatio = imgEl.naturalWidth / Math.max(1, imgEl.naturalHeight);

  if (file.type === 'image/jpeg' || file.type === 'image/jpg') {
    const buf = await file.arrayBuffer();
    return {
      dataUrl,
      bytes: new Uint8Array(buf),
      mimeType: 'image/jpeg',
      aspectRatio
    };
  }

  if (file.type === 'image/png') {
    const buf = await file.arrayBuffer();
    return {
      dataUrl,
      bytes: new Uint8Array(buf),
      mimeType: 'image/png',
      aspectRatio
    };
  }

  // Convert WEBP/GIF/SVG cleanly to PNG via offscreen canvas for pdf-lib compatibility
  const canvas = document.createElement('canvas');
  canvas.width = imgEl.naturalWidth || 400;
  canvas.height = imgEl.naturalHeight || 400;
  const ctx = canvas.getContext('2d');
  ctx.drawImage(imgEl, 0, 0);
  const pngDataUrl = canvas.toDataURL('image/png');
  const pngBlob = await (await fetch(pngDataUrl)).blob();
  const buf = await pngBlob.arrayBuffer();

  return {
    dataUrl: pngDataUrl,
    bytes: new Uint8Array(buf),
    mimeType: 'image/png',
    aspectRatio
  };
}

export default function FloatingImagesPanel({
  floatingImages,
  setFloatingImages,
  selectedImageId,
  setSelectedImageId,
  totalSheets = 1
}) {
  const imgInputRef = useRef(null);

  const handleFilesSelected = async (fileList) => {
    const files = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'));
    if (files.length === 0) return;

    const added = [];
    for (let i = 0; i < files.length; i++) {
      const f = files[i];
      try {
        const parsed = await readImageForPdf(f);
        added.push({
          id: `img_${Date.now()}_${Math.random().toString(36).slice(2, 7)}`,
          name: f.name,
          ...parsed,
          xPct: Math.min(60, 12 + ((floatingImages.length + i) * 6) % 45),
          yPct: Math.min(60, 12 + ((floatingImages.length + i) * 6) % 45),
          widthPct: 26,
          opacity: 1,
          rotation: 0,
          showBorder: false,
          sheetTarget: 'all'
        });
      } catch (err) {
        console.error('Failed loading image:', f.name, err);
      }
    }

    if (added.length > 0) {
      setFloatingImages((prev) => [...prev, ...added]);
      setSelectedImageId(added[added.length - 1].id);
    }
  };

  const updateImage = (id, patch) => {
    setFloatingImages((prev) =>
      prev.map((img) => (img.id === id ? { ...img, ...patch } : img))
    );
  };

  const removeImage = (id) => {
    setFloatingImages((prev) => prev.filter((img) => img.id !== id));
    if (selectedImageId === id) setSelectedImageId(null);
  };

  return (
    <div className="paper-card rounded-2xl p-4 sm:p-5 space-y-3.5">
      {/* Header */}
      <div className="flex items-center justify-between gap-2">
        <div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10.5px] uppercase tracking-widest text-zinc-500 dark:text-zinc-400">
              03 · Floating Images
            </span>
            <span className="text-[10px] font-semibold px-2 py-0.5 rounded-full bg-[#fef3c6] text-[#b75000] font-mono uppercase">
              Drag &amp; Resize
            </span>
          </div>
          <h3 className="text-sm font-semibold text-zinc-900 dark:text-zinc-50 mt-0.5">
            Add &amp; Adjust Images on PDF
          </h3>
        </div>

        <input
          ref={imgInputRef}
          type="file"
          accept="image/png,image/jpeg,image/webp,image/*"
          multiple
          className="hidden"
          onChange={(e) => {
            handleFilesSelected(e.target.files);
            e.target.value = '';
          }}
        />
        <button
          type="button"
          onClick={() => imgInputRef.current?.click()}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full text-xs font-medium bg-zinc-900 dark:bg-zinc-100 text-zinc-50 dark:text-zinc-900 hover:opacity-90 transition cursor-pointer shrink-0 min-h-[36px]"
        >
          <ImagePlus className="w-3.5 h-3.5" />
          <span>Add Image</span>
        </button>
      </div>

      {floatingImages.length === 0 ? (
        <button
          type="button"
          onClick={() => imgInputRef.current?.click()}
          className="w-full border border-dashed border-zinc-300 dark:border-zinc-700 rounded-xl py-4 px-3 text-center hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition cursor-pointer"
        >
          <p className="text-xs font-medium text-zinc-700 dark:text-zinc-300">
            Upload PNG, JPG or diagram screenshots to float over your PDF
          </p>
          <p className="text-[11px] text-zinc-500 dark:text-zinc-400 mt-0.5">
            Drag anywhere on the sheet &amp; resize corner handle before exporting
          </p>
        </button>
      ) : (
        <div className="space-y-2.5">
          <div className="flex items-center gap-1.5 text-[11px] text-zinc-500 dark:text-zinc-400 bg-zinc-100 dark:bg-zinc-800/60 px-2.5 py-1.5 rounded-lg">
            <Move className="w-3.5 h-3.5 text-amber-600 dark:text-amber-400 shrink-0" />
            <span>Drag image or its bottom-right handle directly on the sheet preview.</span>
          </div>

          {floatingImages.map((img, idx) => {
            const isSelected = selectedImageId === img.id;
            return (
              <div
                key={img.id}
                onClick={() => setSelectedImageId(img.id)}
                className={`rounded-xl p-3 border transition cursor-pointer space-y-2.5 ${
                  isSelected
                    ? 'border-zinc-900 dark:border-zinc-300 bg-zinc-50 dark:bg-zinc-900/80 shadow-sm'
                    : 'border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900/40'
                }`}
              >
                <div className="flex items-center gap-2.5">
                  <img
                    src={img.dataUrl}
                    alt={img.name}
                    className="w-10 h-10 object-contain rounded-lg border border-zinc-200 dark:border-zinc-700 bg-white shrink-0"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <span className="font-mono text-[10px] px-1.5 py-0.5 rounded bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300">
                        #{idx + 1}
                      </span>
                      <p className="text-xs font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                        {img.name}
                      </p>
                    </div>
                    <p className="font-mono text-[10px] text-zinc-500 dark:text-zinc-400 mt-0.5">
                      Pos: {Math.round(img.xPct)}%, {Math.round(img.yPct)}% · Size: {Math.round(img.widthPct)}%{(img.rotation || 0) !== 0 ? ` · Rot: ${Math.round(img.rotation)}°` : ''}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      removeImage(img.id);
                    }}
                    title="Remove image"
                    className="p-2 rounded-lg text-zinc-400 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/30 transition cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Size, Opacity & Target Sheet */}
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 pt-1 border-t border-zinc-200/70 dark:border-zinc-800">
                  <div>
                    <div className="flex justify-between text-[10px] font-mono text-zinc-500 dark:text-zinc-400 mb-1">
                      <span className="flex items-center gap-1">
                        <Maximize2 className="w-2.5 h-2.5" /> Width
                      </span>
                      <span>{Math.round(img.widthPct)}%</span>
                    </div>
                    <input
                      type="range"
                      min="6"
                      max="95"
                      step="1"
                      value={img.widthPct}
                      onChange={(e) => updateImage(img.id, { widthPct: Number(e.target.value) })}
                      className="w-full h-1.5 bg-zinc-200 dark:bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-zinc-900 dark:accent-zinc-100"
                    />
                  </div>

                  <div>
                    <div className="flex justify-between text-[10px] font-mono text-zinc-500 dark:text-zinc-400 mb-1">
                      <span>Opacity</span>
                      <span>{Math.round((img.opacity ?? 1) * 100)}%</span>
                    </div>
                    <input
                      type="range"
                      min="20"
                      max="100"
                      step="5"
                      value={Math.round((img.opacity ?? 1) * 100)}
                      onChange={(e) => updateImage(img.id, { opacity: Number(e.target.value) / 100 })}
                      className="w-full h-1.5 bg-zinc-200 dark:bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-zinc-900 dark:accent-zinc-100"
                    />
                  </div>

                  <div>
                    <label className="block text-[10px] font-mono text-zinc-500 dark:text-zinc-400 mb-1">
                      Show On
                    </label>
                    <select
                      value={img.sheetTarget}
                      onChange={(e) =>
                        updateImage(img.id, {
                          sheetTarget: e.target.value === 'all' ? 'all' : Number(e.target.value)
                        })
                      }
                      className="w-full bg-zinc-100 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg px-2 py-1 text-[11px] font-medium text-zinc-900 dark:text-zinc-100 focus:outline-none"
                    >
                      <option value="all">All Sheets</option>
                      {Array.from({ length: Math.max(1, totalSheets) }).map((_, sIdx) => (
                        <option key={sIdx + 1} value={sIdx + 1}>
                          Sheet #{sIdx + 1}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>

                {/* Rotation & Outline Border */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                  <div>
                    <div className="flex justify-between items-center text-[10px] font-mono text-zinc-500 dark:text-zinc-400 mb-1">
                      <span className="flex items-center gap-1">
                        <RotateCw className="w-2.5 h-2.5" /> Rotation
                      </span>
                      <div className="flex items-center gap-1.5">
                        {(img.rotation || 0) !== 0 && (
                          <button
                            type="button"
                            onClick={(e) => {
                              e.stopPropagation();
                              updateImage(img.id, { rotation: 0 });
                            }}
                            className="text-[9px] text-amber-600 dark:text-amber-400 hover:underline cursor-pointer"
                          >
                            Reset
                          </button>
                        )}
                        <span>{Math.round(img.rotation || 0)}°</span>
                      </div>
                    </div>
                    <input
                      type="range"
                      min="-180"
                      max="180"
                      step="5"
                      value={img.rotation || 0}
                      onChange={(e) => updateImage(img.id, { rotation: Number(e.target.value) })}
                      className="w-full h-1.5 bg-zinc-200 dark:bg-zinc-700 rounded-lg appearance-none cursor-pointer accent-zinc-900 dark:accent-zinc-100"
                    />
                  </div>

                  <div className="flex items-end">
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        updateImage(img.id, { showBorder: !img.showBorder });
                      }}
                      className={`w-full inline-flex items-center justify-center gap-1.5 px-2.5 py-1.5 rounded-lg text-[11px] font-medium border transition cursor-pointer ${
                        img.showBorder
                          ? 'bg-zinc-900 dark:bg-zinc-100 text-zinc-50 dark:text-zinc-900 border-zinc-900 dark:border-zinc-100'
                          : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border-zinc-200 dark:border-zinc-700 hover:border-zinc-400'
                      }`}
                    >
                      <Square className="w-3 h-3" />
                      <span>{img.showBorder ? 'Border: On' : 'Add Border'}</span>
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
