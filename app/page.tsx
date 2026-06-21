"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Scene, AnalyzeScriptResponse } from "@/lib/types";
import StepIndicator from "@/components/StepIndicator";

const EXAMPLE_SCRIPT = `On the 15th of March, 44 BC, Julius Caesar walked into the Theatre of Pompey in Rome. His friends had warned him to stay home — the soothsayer's words echoed in his mind: "Beware the Ides of March." But Caesar dismissed the warnings.

As he entered the Senate chamber, a group of senators led by Brutus and Cassius approached him. Under the pretense of a petition, they surrounded the most powerful man in Rome. Then, the first blade fell.

Caesar received 23 stab wounds. As he fell, he reportedly looked at his close friend Brutus and uttered the words history would never forget: "Et tu, Brute?" The assassination that was meant to save the Republic would instead ignite a brutal civil war and end the Roman Republic forever.`;

export default function Home() {
  const router = useRouter();
  const [script, setScript] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  async function handleAnalyze() {
    if (!script.trim()) return;
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/analyze-script", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ script }),
      });
      if (!res.ok) throw new Error(await res.text());
      const data: AnalyzeScriptResponse = await res.json();

      const scenes: Scene[] = data.scenes.map((s, i) => ({
        ...s,
        id: `scene-${i}-${Date.now()}`,
        selectedImageUrl: null,
        selectedImageSource: null,
        videoId: null,
        videoUrl: null,
        videoStatus: "idle",
      }));

      localStorage.setItem(
        "historia-project",
        JSON.stringify({ title: data.title, era: data.era, script, scenes })
      );
      router.push("/brainstorm");
    } catch (e) {
      setError(e instanceof Error ? e.message : "Something went wrong");
    } finally {
      setLoading(false);
    }
  }

  return (
    <main className="max-w-3xl mx-auto px-4 py-12">
      <StepIndicator current={1} />

      <div className="mt-12 text-center mb-10">
        <h1 className="text-4xl font-bold text-white mb-3">
          Bring History to Life
        </h1>
        <p className="text-gray-400 text-lg">
          Paste your historical script and we&apos;ll turn it into a cinematic AI video — scene by scene.
        </p>
      </div>

      <div className="card">
        <label className="block text-sm font-medium text-gray-300 mb-2">
          Your Historical Script
        </label>
        <textarea
          className="w-full bg-gray-800 border border-gray-700 rounded-lg p-4 text-gray-100 placeholder-gray-500 resize-none focus:outline-none focus:ring-2 focus:ring-amber-500 min-h-[280px] text-sm leading-relaxed"
          placeholder="Paste your historical script here…"
          value={script}
          onChange={(e) => setScript(e.target.value)}
        />
        <div className="flex items-center justify-between mt-4">
          <button
            className="text-xs text-amber-500 hover:text-amber-400 underline"
            onClick={() => setScript(EXAMPLE_SCRIPT)}
          >
            Load example script (Ides of March)
          </button>
          <div className="flex items-center gap-3">
            {error && <p className="text-red-400 text-sm">{error}</p>}
            <button
              className="btn-primary flex items-center gap-2"
              onClick={handleAnalyze}
              disabled={loading || !script.trim()}
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                  Analyzing…
                </>
              ) : (
                "Analyze Script →"
              )}
            </button>
          </div>
        </div>
      </div>

      <div className="mt-8 grid grid-cols-3 gap-4 text-center text-sm text-gray-500">
        {[
          { icon: "✍️", label: "Paste your script" },
          { icon: "🎨", label: "Brainstorm scenes" },
          { icon: "🎬", label: "Generate video" },
        ].map(({ icon, label }) => (
          <div key={label} className="flex flex-col items-center gap-1">
            <span className="text-2xl">{icon}</span>
            <span>{label}</span>
          </div>
        ))}
      </div>
    </main>
  );
}
