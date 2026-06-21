"use client";
import { useState } from "react";
import { Scene } from "@/lib/types";
import ImagePicker from "./ImagePicker";

interface Props {
  scene: Scene;
  onUpdate: (updated: Scene) => void;
}

export default function SceneCard({ scene, onUpdate }: Props) {
  const [expanded, setExpanded] = useState(!scene.selectedImageUrl);

  function handleImageSelected(sceneId: string, url: string, source: Scene["selectedImageSource"]) {
    onUpdate({ ...scene, selectedImageUrl: url, selectedImageSource: source });
    setExpanded(false);
  }

  function clearImage() {
    onUpdate({ ...scene, selectedImageUrl: null, selectedImageSource: null });
    setExpanded(true);
  }

  return (
    <div className={`card transition-all ${scene.selectedImageUrl ? "border-amber-800/50" : ""}`}>
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-7 h-7 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center text-xs font-bold text-amber-400 flex-shrink-0">
            {scene.index + 1}
          </span>
          <p className="text-sm text-gray-300 leading-relaxed line-clamp-2">{scene.scriptSegment}</p>
        </div>
        {scene.selectedImageUrl && (
          <span className="text-green-400 text-xs flex-shrink-0 font-medium">✓ Ready</span>
        )}
      </div>

      <p className="text-xs text-gray-500 mt-3 ml-10 italic">{scene.visualDescription}</p>

      {scene.selectedImageUrl ? (
        <div className="mt-4 ml-10">
          <div className="relative aspect-video rounded-lg overflow-hidden bg-gray-800 max-w-sm">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={scene.selectedImageUrl}
              alt={`Scene ${scene.index + 1}`}
              className="w-full h-full object-cover"
            />
            <div className="absolute top-2 right-2 flex gap-2">
              <span className="text-xs bg-black/70 px-2 py-0.5 rounded-full text-gray-300">
                {scene.selectedImageSource === "ai" ? "AI" : scene.selectedImageSource === "stock" ? "Stock" : "Upload"}
              </span>
            </div>
          </div>
          <div className="flex gap-2 mt-2">
            <button
              className="text-xs text-gray-400 hover:text-white underline"
              onClick={clearImage}
            >
              Change image
            </button>
            <button
              className="text-xs text-gray-500 hover:text-white underline"
              onClick={() => setExpanded(!expanded)}
            >
              {expanded ? "Hide picker" : "Show picker"}
            </button>
          </div>
          {expanded && (
            <ImagePicker scene={scene} onImageSelected={handleImageSelected} />
          )}
        </div>
      ) : (
        <div className="mt-4 ml-10">
          <ImagePicker scene={scene} onImageSelected={handleImageSelected} />
        </div>
      )}
    </div>
  );
}
