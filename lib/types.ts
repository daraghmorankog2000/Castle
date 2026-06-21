export interface Scene {
  id: string;
  index: number;
  scriptSegment: string;
  visualDescription: string;
  imagePrompt: string;
  suggestedSearchTerms: string[];
  selectedImageUrl: string | null;
  selectedImageSource: "ai" | "stock" | "upload" | null;
  videoId: string | null;
  videoUrl: string | null;
  videoStatus: "idle" | "generating" | "completed" | "failed";
}

export interface Project {
  id: string;
  title: string;
  script: string;
  era: string;
  scenes: Scene[];
  createdAt: string;
}

export interface AnalyzeScriptResponse {
  title: string;
  era: string;
  scenes: Omit<Scene, "id" | "selectedImageUrl" | "selectedImageSource" | "videoId" | "videoUrl" | "videoStatus">[];
}

export interface UnsplashPhoto {
  id: string;
  urls: { regular: string; thumb: string };
  alt_description: string | null;
  user: { name: string };
}

export interface VideoGeneration {
  id: string;
  state: "pending" | "dreaming" | "completed" | "failed";
  video?: { url: string };
  failure_reason?: string;
}
