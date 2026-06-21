"use client";
import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Scene, Project } from "@/lib/types";
import SceneCard from "@/components/SceneCard";
import StepIndicator from "@/components/StepIndicator";

export default function BrainstormPage() {
  const router = useRouter();
  const [project, setProject] = useState<Project | null>(null);

  useEffect(() => {
    const stored = localStorage.getItem("historia-project");
    if (!stored) { router.push("/"); return; }
    setProject(JSON.parse(stored));
  }, [router]);

  function updateScene(updated: Scene) {
    if (!project) return;
    const scenes = project.scenes.map((s) => (s.id === updated.id ? updated : s));
    const next = { ...project, scenes };
    setProject(next);
    localStorage.setItem("historia-project", JSON.stringify(next));
  }

  function handleProceed() {
    router.push("/generate");
  }

  if (!project) return null;

  const readyCount = project.scenes.filter((s) => s.selectedImageUrl).length;
  const allReady = readyCount === project.scenes.length;

  return (
    <main className="max-w-3xl mx-auto px-4 py-12">
      <StepIndicator current={2} />

      <div className="mt-10 mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold text-white">{project.title}</h1>
            <p className="text-amber-400 text-sm mt-1">{project.era}</p>
          </div>
          <div className="text-right">
            <p className="text-sm text-gray-400">
              <span className="text-white font-semibold">{readyCount}</span> / {project.scenes.length} scenes ready
            </p>
            <div className="w-32 h-1.5 bg-gray-800 rounded-full mt-2">
              <div
                className="h-full bg-amber-500 rounded-full transition-all"
                style={{ width: `${(readyCount / project.scenes.length) * 100}%` }}
              />
            </div>
          </div>
        </div>
        <p className="text-gray-400 text-sm mt-4">
          Choose an image for each scene — generate with AI, search stock photos, or upload your own.
        </p>
      </div>

      <div className="flex flex-col gap-6">
        {project.scenes.map((scene) => (
          <SceneCard key={scene.id} scene={scene} onUpdate={updateScene} />
        ))}
      </div>

      <div className="mt-8 flex items-center justify-between">
        <button className="btn-secondary" onClick={() => router.push("/")}>
          ← Back to Script
        </button>
        <div className="flex items-center gap-3">
          {!allReady && (
            <p className="text-sm text-gray-500">
              {project.scenes.length - readyCount} scene{project.scenes.length - readyCount !== 1 ? "s" : ""} need an image
            </p>
          )}
          <button
            className="btn-primary"
            onClick={handleProceed}
            disabled={!allReady}
          >
            Generate Video →
          </button>
        </div>
      </div>
    </main>
  );
}
