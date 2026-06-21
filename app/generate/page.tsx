"use client";
import { useEffect, useRef, useState, useCallback } from "react";
import { useRouter } from "next/navigation";
import { Scene, Project } from "@/lib/types";
import StepIndicator from "@/components/StepIndicator";

function StatusBadge({ status }: { status: Scene["videoStatus"] }) {
  const map = {
    idle: { label: "Queued", cls: "bg-gray-700 text-gray-300" },
    generating: { label: "Generating…", cls: "bg-amber-900/40 text-amber-400" },
    completed: { label: "Done", cls: "bg-green-900/40 text-green-400" },
    failed: { label: "Failed", cls: "bg-red-900/40 text-red-400" },
  };
  const { label, cls } = map[status];
  return (
    <span className={`text-xs px-2 py-0.5 rounded-full font-medium ${cls}`}>
      {status === "generating" && (
        <span className="inline-block w-2 h-2 border border-amber-400/50 border-t-amber-400 rounded-full animate-spin mr-1" />
      )}
      {label}
    </span>
  );
}

export default function GeneratePage() {
  const router = useRouter();
  const [project, setProject] = useState<Project | null>(null);
  const [scenes, setScenes] = useState<Scene[]>([]);
  const [started, setStarted] = useState(false);
  const [globalError, setGlobalError] = useState("");
  const pollTimers = useRef<Map<string, ReturnType<typeof setTimeout>>>(new Map());

  useEffect(() => {
    const stored = localStorage.getItem("historia-project");
    if (!stored) { router.push("/"); return; }
    const p: Project = JSON.parse(stored);
    setProject(p);
    setScenes(p.scenes);
  }, [router]);

  const updateScene = useCallback((id: string, patch: Partial<Scene>) => {
    setScenes((prev) => {
      const next = prev.map((s) => (s.id === id ? { ...s, ...patch } : s));
      return next;
    });
  }, []);

  const pollStatus = useCallback(
    async (sceneId: string, videoId: string) => {
      try {
        const res = await fetch(`/api/video-status?id=${videoId}`);
        if (!res.ok) throw new Error("Status check failed");
        const data = await res.json();

        if (data.state === "completed" && data.video?.url) {
          updateScene(sceneId, { videoStatus: "completed", videoUrl: data.video.url });
          pollTimers.current.delete(sceneId);
        } else if (data.state === "failed") {
          updateScene(sceneId, { videoStatus: "failed" });
          pollTimers.current.delete(sceneId);
        } else {
          const timer = setTimeout(() => pollStatus(sceneId, videoId), 8000);
          pollTimers.current.set(sceneId, timer);
        }
      } catch {
        const timer = setTimeout(() => pollStatus(sceneId, videoId), 12000);
        pollTimers.current.set(sceneId, timer);
      }
    },
    [updateScene]
  );

  const startGeneration = useCallback(async () => {
    if (!project) return;
    setStarted(true);
    setGlobalError("");

    for (const scene of project.scenes) {
      updateScene(scene.id, { videoStatus: "generating" });
      try {
        const res = await fetch("/api/generate-video", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            prompt: scene.visualDescription,
            imageUrl: scene.selectedImageUrl,
          }),
        });
        if (!res.ok) throw new Error("Failed to start generation");
        const { id } = await res.json();
        updateScene(scene.id, { videoId: id });
        pollStatus(scene.id, id);
      } catch {
        updateScene(scene.id, { videoStatus: "failed" });
      }
    }
  }, [project, updateScene, pollStatus]);

  useEffect(() => {
    return () => {
      pollTimers.current.forEach((t) => clearTimeout(t));
    };
  }, []);

  if (!project || scenes.length === 0) return null;

  const completedCount = scenes.filter((s) => s.videoStatus === "completed").length;
  const failedCount = scenes.filter((s) => s.videoStatus === "failed").length;
  const allDone = completedCount + failedCount === scenes.length && started;
  const allCompleted = completedCount === scenes.length && started;

  return (
    <main className="max-w-4xl mx-auto px-4 py-12">
      <StepIndicator current={3} />

      <div className="mt-10 mb-8 flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">{project.title}</h1>
          <p className="text-amber-400 text-sm mt-1">{project.era}</p>
        </div>
        {!started ? (
          <button className="btn-primary text-base px-8 py-3" onClick={startGeneration}>
            🎬 Generate All Videos
          </button>
        ) : (
          <div className="text-right">
            <p className="text-sm text-gray-400">
              <span className="text-white font-bold">{completedCount}</span> / {scenes.length} completed
            </p>
            {failedCount > 0 && (
              <p className="text-red-400 text-xs mt-1">{failedCount} failed</p>
            )}
          </div>
        )}
      </div>

      {started && (
        <div className="w-full h-2 bg-gray-800 rounded-full mb-8">
          <div
            className="h-full bg-amber-500 rounded-full transition-all duration-500"
            style={{ width: `${(completedCount / scenes.length) * 100}%` }}
          />
        </div>
      )}

      {globalError && (
        <div className="bg-red-900/20 border border-red-800 rounded-lg p-4 mb-6 text-red-400 text-sm">
          {globalError}
        </div>
      )}

      {!started && (
        <div className="card mb-6">
          <p className="text-gray-400 text-sm leading-relaxed">
            Luma AI will generate a short video clip for each scene using your selected image as the starting keyframe.
            Each clip takes approximately <strong className="text-white">2–4 minutes</strong> to generate.
            You can watch them appear as they complete.
          </p>
        </div>
      )}

      <div className="flex flex-col gap-6">
        {scenes.map((scene, i) => (
          <div key={scene.id} className="card">
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center gap-3">
                <span className="w-7 h-7 rounded-full bg-gray-800 border border-gray-700 flex items-center justify-center text-xs font-bold text-amber-400">
                  {i + 1}
                </span>
                <p className="text-sm text-gray-300 line-clamp-2 max-w-md">{scene.scriptSegment}</p>
              </div>
              <StatusBadge status={scene.videoStatus} />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-500 mb-2 uppercase tracking-wide">Reference Image</p>
                {scene.selectedImageUrl ? (
                  <div className="aspect-video rounded-lg overflow-hidden bg-gray-800">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={scene.selectedImageUrl}
                      alt={`Scene ${i + 1}`}
                      className="w-full h-full object-cover"
                    />
                  </div>
                ) : (
                  <div className="aspect-video rounded-lg bg-gray-800 flex items-center justify-center text-gray-500 text-sm">
                    No image
                  </div>
                )}
              </div>

              <div>
                <p className="text-xs text-gray-500 mb-2 uppercase tracking-wide">Generated Video</p>
                {scene.videoStatus === "completed" && scene.videoUrl ? (
                  <video
                    src={scene.videoUrl}
                    controls
                    loop
                    className="w-full aspect-video rounded-lg bg-black"
                    autoPlay
                    muted
                  />
                ) : scene.videoStatus === "generating" ? (
                  <div className="aspect-video rounded-lg bg-gray-800 flex flex-col items-center justify-center gap-3">
                    <div className="w-8 h-8 border-2 border-amber-500/30 border-t-amber-500 rounded-full animate-spin" />
                    <p className="text-gray-500 text-xs">Luma AI is dreaming…</p>
                  </div>
                ) : scene.videoStatus === "failed" ? (
                  <div className="aspect-video rounded-lg bg-red-950/20 border border-red-900/30 flex items-center justify-center">
                    <p className="text-red-400 text-sm">Generation failed</p>
                  </div>
                ) : (
                  <div className="aspect-video rounded-lg bg-gray-800 flex items-center justify-center">
                    <p className="text-gray-600 text-xs">Waiting to start…</p>
                  </div>
                )}
              </div>
            </div>
          </div>
        ))}
      </div>

      {allDone && (
        <div className={`mt-8 p-6 rounded-xl border text-center ${allCompleted ? "bg-green-950/20 border-green-800" : "bg-yellow-950/20 border-yellow-800"}`}>
          {allCompleted ? (
            <>
              <p className="text-green-400 text-lg font-semibold mb-2">All videos generated!</p>
              <p className="text-gray-400 text-sm">
                Your {scenes.length} scene video clips are ready. Download each clip above or start over with a new script.
              </p>
            </>
          ) : (
            <p className="text-yellow-400 text-sm">
              {completedCount} of {scenes.length} scenes completed. {failedCount} failed.
            </p>
          )}
          <div className="flex gap-3 justify-center mt-4">
            <button className="btn-secondary" onClick={() => router.push("/")}>
              New Project
            </button>
            <button className="btn-secondary" onClick={() => router.push("/brainstorm")}>
              Edit Scenes
            </button>
          </div>
        </div>
      )}
    </main>
  );
}
