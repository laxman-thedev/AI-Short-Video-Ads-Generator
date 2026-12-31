import { useEffect, useState } from "react";
import type { Project } from "../types";
import { Loader2Icon } from "lucide-react";
import api from "../configs/axios";
import examples from "../data/community.json";

type GalleryItem = Pick<Project,
  "productName" | "aspectRatio" | "generatedImage" | "generatedVideo" |
  "productDescription" | "updatedAt"
> & Partial<Pick<Project, "id" | "createdAt">>;

function CommunityCard({ project }: { project: GalleryItem }) {
  const { productName, generatedImage, generatedVideo, aspectRatio } = project;
  const [videoFailed, setVideoFailed] = useState(false);
  const [imageFailed, setImageFailed] = useState(false);
  const showVideo = generatedVideo && !videoFailed;

  return (
    <article className="overflow-hidden rounded-xl border border-white/10 bg-white/5">
      <div className={`bg-black grid place-items-center ${aspectRatio === "9:16" ? "aspect-[9/16]" : "aspect-video"}`}>
        {showVideo ? (
          <video
            aria-label={productName}
            className="w-full h-full object-contain"
            src={generatedVideo}
            poster={generatedImage}
            controls
            playsInline
            preload="none"
            onError={() => setVideoFailed(true)}
          />
        ) : generatedImage && !imageFailed ? (
          <img
            className="w-full h-full object-contain"
            src={generatedImage}
            alt={productName}
            loading="lazy"
            onError={() => setImageFailed(true)}
          />
        ) : (
          <p className="text-gray-400">Preview unavailable</p>
        )}
      </div>
      <div className="p-4 space-y-2">
        <div className="flex items-center justify-between gap-3">
          <h3 className="text-lg font-semibold">{productName}</h3>
          <span className="text-xs text-gray-300">{aspectRatio}</span>
        </div>
        {generatedImage && !imageFailed && (
          <a className="text-sm text-indigo-300 hover:underline" href={generatedImage}
             target="_blank" rel="noopener noreferrer">View image</a>
        )}
        {videoFailed && <p role="status">Video unavailable</p>}
        {project.productDescription && <p>{project.productDescription}</p>}
        {project.createdAt && (
          <p className="text-xs text-gray-400">Created {new Date(project.createdAt).toLocaleString()}</p>
        )}
        {project.updatedAt && (
          <p className="text-xs text-gray-400">Updated {new Date(project.updatedAt).toLocaleString()}</p>
        )}
      </div>
    </article>
  );
}

const Community = () => {
  const [projects, setProjects] = useState<Project[] | null>(null);

  useEffect(() => {
    const controller = new AbortController();
    api.get<{ projects: Project[] }>("/api/project/published", {
      signal: controller.signal,
      timeout: 6000,
    }).then(({ data }) => {
      if (!controller.signal.aborted) {
        setProjects(Array.isArray(data?.projects)
          ? data.projects.filter(p => p?.isPublished && (p.generatedImage || p.generatedVideo))
          : []);
      }
    }).catch(() => {
      if (!controller.signal.aborted) setProjects([]);
    });
    return () => controller.abort();
  }, []);

  if (!projects) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2Icon className="size-7 animate-spin text-indigo-400" />
      </div>
    );
  }

  const items: GalleryItem[] = projects.length ? projects : examples;

  return (
    <div className="min-h-screen text-white p-6 md:p-12 my-28">
      <div className="max-w-6xl mx-auto">
        <header className="mb-12">
          <h1 className="text-3xl md:text-4xl font-semibold mb-4">
            Community
          </h1>
          <p className="text-gray-400">
            {projects.length ? "See what others are creating with UGC Flow" : "Featured examples from the community"}
          </p>
        </header>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
          {items.map(project => (
            <CommunityCard
              key={project.id ?? project.generatedImage}
              project={project}
            />
          ))}
        </div>
      </div>
    </div>
  );
};

export default Community;
