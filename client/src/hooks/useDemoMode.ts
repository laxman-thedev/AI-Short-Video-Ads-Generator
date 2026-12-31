import { useEffect, useState } from "react";
import api from "../configs/axios";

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
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const controller = new AbortController();
    api.get<Mode>("/api/project/demo", { signal: controller.signal, timeout: 8000 })
      .then(({ data }) => {
        if (typeof data?.enabled !== "boolean" || !Array.isArray(data.samples)) {
          throw new Error("Invalid generation mode");
        }
        setMode(data);
      })
      .catch(() => {
        if (!controller.signal.aborted) setFailed(true);
      });
    return () => controller.abort();
  }, []);

  return { mode, failed };
}

export async function sampleFile(url: string) {
  const response = await fetch(url, { signal: AbortSignal.timeout(15000) });
  if (!response.ok) throw new Error("Sample unavailable");
  const blob = await response.blob();
  return new File([blob], url.split("/").pop() || "sample", { type: blob.type });
}
