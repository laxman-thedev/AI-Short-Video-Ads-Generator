import { useEffect, useState } from "react";
import api, { isDemoPreview } from "../configs/axios";

type Sample = {
  id: string;
  productName: string;
  aspectRatio: string;
  productUrl: string;
  modelUrl: string;
};

type Mode = { enabled: boolean; samples: Sample[] };

export function useDemoMode() {
  const [mode, setMode] = useState<Mode | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    const controller = new AbortController();
    api.get<Mode>("/api/project/demo", { signal: controller.signal, timeout: 15000 })
      .then(({ data }) => {
        if (typeof data?.enabled !== "boolean" || !Array.isArray(data.samples)) {
          throw new Error("Invalid generation mode");
        }
        if (!controller.signal.aborted) setMode(data);
      })
      .catch((reason) => {
        if (controller.signal.aborted) return;
        const status = reason.response?.status;
        setError(status === 404
          ? "This backend is missing the demo endpoint. Check the deployment and API URL."
          : isDemoPreview
            ? "Could not reach the preview API. Sign in to Vercel and refresh this page."
            : "Could not reach the generation API. Check the server and refresh.");
      });
    return () => controller.abort();
  }, []);

  return { mode, modeError: error, livePreview: isDemoPreview && mode?.enabled === false };
}

export async function sampleFile(url: string) {
  const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error("Sample unavailable");
  const blob = await response.blob();
  return new File([blob], url.split("/").pop() || "sample", { type: blob.type });
}
