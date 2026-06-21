"use client";
import { useState, useRef } from "react";
import { Scene, UnsplashPhoto } from "@/lib/types";

interface Props {
  scene: Scene;
  onImageSelected: (sceneId: string, url: string, source: Scene["selectedImageSource"]) => void;
}

type Tab = "ai" | "stock" | "upload";

export default function ImagePicker({ scene, onImageSelected }: Props) {
  const [activeTab, setActiveTab] = useState<Tab>("ai");
  const [generating, setGenerating] = useState(false);
  const [searching, setSearching] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [stockPhotos, setStockPhotos] = useState<UnsplashPhoto[]>([]);
  const [searchQuery, setSearchQuery] = useState(scene.suggestedSearchTerms[0] ?? "");
  const [error, setError] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);

  async function generateAIImage() {
    setGenerating(true);
    setError("");
    try {
      const res = await fetch("/api/generate-image", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ prompt: scene.imagePrompt }),
      });
      if (!res.ok) throw new Error("Image generation failed");
      const { url } = await res.json();
      onImageSelected(scene.id, url, "ai");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Failed to generate image");
    } finally {
      setGenerating(false);
    }
  }

  async function searchStock() {
    setSearching(true);
    setError("");
    try {
      const res = await fetch(`/api/search-photos?q=${encodeURIComponent(searchQuery)}`);
      if (!res.ok) throw new Error("Search failed");
      const { photos } = await res.json();
      setStockPhotos(photos);
    } catch (e) {
      setError(e instanceof Error ? e.message : "Search failed");
    } finally {
      setSearching(false);
    }
  }

  async function handleUpload(file: File) {
    setUploading(true);
    setError("");
    try {
      const form = new FormData();
      form.append("file", file);
      const res = await fetch("/api/upload-image", { method: "POST", body: form });
      if (!res.ok) throw new Error("Upload failed");
      const { url } = await res.json();
      onImageSelected(scene.id, url, "upload");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Upload failed");
    } finally {
      setUploading(false);
    }
  }

  return (
    <div className="mt-4">
      <div className="flex gap-1 mb-4">
        {(["ai", "stock", "upload"] as Tab[]).map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors ${
              activeTab === tab
                ? "bg-amber-600 text-white"
                : "bg-gray-800 text-gray-400 hover:text-gray-200"
            }`}
          >
            {tab === "ai" ? "AI Generate" : tab === "stock" ? "Stock Photos" : "Upload"}
          </button>
        ))}
      </div>

      {error && <p className="text-red-400 text-xs mb-3">{error}</p>}

      {activeTab === "ai" && (
        <div>
          <p className="text-xs text-gray-400 mb-3 italic line-clamp-3">{scene.imagePrompt}</p>
          <button
            className="btn-primary text-sm"
            onClick={generateAIImage}
            disabled={generating}
          >
            {generating ? (
              <span className="flex items-center gap-2">
                <span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Generating…
              </span>
            ) : (
              "Generate with DALL-E 3"
            )}
          </button>
        </div>
      )}

      {activeTab === "stock" && (
        <div>
          <div className="flex gap-2 mb-3">
            <input
              className="flex-1 bg-gray-800 border border-gray-700 rounded-lg px-3 py-2 text-sm text-gray-100 focus:outline-none focus:ring-1 focus:ring-amber-500"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyDown={(e) => e.key === "Enter" && searchStock()}
              placeholder="Search Unsplash…"
            />
            <button
              className="btn-primary text-sm"
              onClick={searchStock}
              disabled={searching}
            >
              {searching ? "…" : "Search"}
            </button>
          </div>
          <div className="flex gap-1 flex-wrap mb-3">
            {scene.suggestedSearchTerms.map((t) => (
              <button
                key={t}
                onClick={() => { setSearchQuery(t); }}
                className="text-xs bg-gray-800 hover:bg-gray-700 text-amber-400 px-2 py-0.5 rounded-full"
              >
                {t}
              </button>
            ))}
          </div>
          {stockPhotos.length > 0 && (
            <div className="grid grid-cols-3 gap-2">
              {stockPhotos.map((photo) => (
                <button
                  key={photo.id}
                  onClick={() => onImageSelected(scene.id, photo.urls.regular, "stock")}
                  className="relative aspect-video rounded overflow-hidden border-2 border-transparent hover:border-amber-500 transition-colors group"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={photo.urls.thumb}
                    alt={photo.alt_description ?? ""}
                    className="w-full h-full object-cover group-hover:opacity-90 transition-opacity"
                  />
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {activeTab === "upload" && (
        <div
          className="border-2 border-dashed border-gray-700 rounded-lg p-8 text-center cursor-pointer hover:border-amber-500 transition-colors"
          onClick={() => fileRef.current?.click()}
          onDragOver={(e) => e.preventDefault()}
          onDrop={(e) => {
            e.preventDefault();
            const file = e.dataTransfer.files[0];
            if (file) handleUpload(file);
          }}
        >
          <p className="text-gray-400 text-sm">
            {uploading ? "Uploading…" : "Click or drag & drop an image"}
          </p>
          <p className="text-gray-600 text-xs mt-1">JPG, PNG, WebP</p>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => { const f = e.target.files?.[0]; if (f) handleUpload(f); }}
          />
        </div>
      )}
    </div>
  );
}
