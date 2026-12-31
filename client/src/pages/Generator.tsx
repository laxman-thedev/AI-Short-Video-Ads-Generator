import { useState } from "react";
import { sampleFile, useDemoMode } from "../hooks/useDemoMode";
import Title from "../components/Title";
import UploadZone from "../components/UploadZone";
import {
  Loader2Icon,
  RectangleHorizontalIcon,
  RectangleVerticalIcon,
  Wand2Icon,
} from "lucide-react";
import { PrimaryButton } from "../components/Buttons";
import { useAuth, useUser } from "@clerk/clerk-react";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";
import api from "../configs/axios";

/**
 * Generator Page Component
 * 
 * This is the main interface for creating a new AI-powered UGC project.
 * It allows users to:
 * 1. Upload a product image and a model image.
 * 2. Specify project and product names.
 * 3. Choose an aspect ratio (9:16 or 16:9).
 * 4. Provide optional descriptions and AI prompts.
 * 5. Trigger the backend AI generation pipeline.
 */
const Generator = () => {

  const { user } = useUser()
  const { getToken } = useAuth()
  const navigate = useNavigate()

  const { mode, modeError, livePreview } = useDemoMode();
  const [loadingSample, setLoadingSample] = useState(false);

  // Form state
  const [name, setName] = useState("");
  const [productName, setProductName] = useState("");
  const [productDescription, setProductDescription] = useState("");
  const [aspectRatio, setAspectRatio] = useState("9:16");
  const [productImage, setProductImage] = useState<File | null>(null);
  const [modelImage, setModelImage] = useState<File | null>(null);
  const [userPrompt, setUserPrompt] = useState("");
  const [isGenerating, setIsGenerating] = useState(false);
  const [error, setError] = useState("");

  const loadSample = async (id: string) => {
    const sample = mode?.samples.find(item => item.id === id);
    if (!sample) return;
    setLoadingSample(true);
    setError("");
    try {
      const [product, model] = await Promise.all([
        sampleFile(sample.productUrl), sampleFile(sample.modelUrl)
      ]);
      setProductImage(product);
      setModelImage(model);
      setAspectRatio(sample.aspectRatio);
      setProductName(sample.productName);
      setName(current => current || "Demo project");
    } catch {
      setError("Could not load the sample images. Please retry.");
    } finally {
      setLoadingSample(false);
    }
  };

  /**
   * Handles local file selection and updates corresponding state.
   */
  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement>,
    type: "product" | "model"
  ) => {
    if (e.target.files && e.target.files[0]) {
      if (type === "product") setProductImage(e.target.files[0]);
      else setModelImage(e.target.files[0]);
    }
  };

  /**
   * Submits the project creation form to the backend.
   * Packages images and metadata into FormData for multipart/form-data transmission.
   */
  const handleGenerate = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!mode || loadingSample || isGenerating) return;
    setError("");
    if (!user) return toast('please login to generate')
    
    // Validation: Ensure all required fields and images are present
    if (!productImage || !modelImage || !name || !productName || !aspectRatio)
      return toast('please fill all the required fields')

    // File Size Constraint: Max 1MB per image
    if (productImage?.size > 1 * 1024 * 1024 || modelImage?.size > 1 * 1024 * 1024) {
      toast.error("Image too large. Max size 1 MB.");
      return;
    }

    try {
      setIsGenerating(true);
      const formData = new FormData();
      if (mode.enabled) formData.append('demoMode', 'true')
      formData.append('name', name)
      formData.append('productName', productName)
      formData.append('productDescription', productDescription)
      formData.append('userPrompt', userPrompt)
      formData.append('aspectRatio', aspectRatio)
      formData.append('images', productImage)
      formData.append('images', modelImage)

      const token = await getToken()

      // Trigger the backend generation process
      const { data } = await api.post('api/project/create', formData, { 
        headers: { Authorization: `Bearer ${token}` } 
      })

      toast.success(data.message || "Image generated")
      // Navigate to the result page to monitor generation progress
      navigate('/result/' + data.projectId)

    } catch (error: any) {
      setIsGenerating(false);
      setError(error?.response?.data?.message || error.message)
      toast.error(error?.response?.data?.message || error.message)
    }

  }

  return (

    <div className="min-h-screen text-white p-6 md:p-12 mt-28">
      <form onSubmit={handleGenerate} className="max-w-4xl mx-auto mb-40">
        <Title
          heading="Create In-Context Image"
          description="Upload your model and product images to generate stunning UGC, short-form videos and social media posts"
        />

        {modeError && <p role="alert">{modeError}</p>}
        {livePreview && (
          <p role="alert" className="mb-4 text-amber-300">
            Demo Mode is off. Generation uses live AI. Set DEMO_MODE=true on the preview server and redeploy to use samples.
          </p>
        )}
        {mode?.enabled && (
          <div className="mb-5 rounded-xl border border-indigo-400/30 bg-indigo-500/10 p-4 text-sm">
            <strong>Demo Mode</strong> · Pre-generated results. Prompts do not change the output.
            <p className="my-2">Choose a sample or upload the exact same pair and ratio. Image costs 5 credits, video costs 10.</p>
            <select
              aria-label="Load demo sample"
              className="rounded-lg bg-gray-900 p-2"
              value=""
              disabled={loadingSample || isGenerating}
              onChange={e => loadSample(e.target.value)}
            >
              <option disabled value="">{loadingSample ? "Loading images…" : "Load a sample pair"}</option>
              {mode.samples.map(sample => (
                <option key={sample.id} value={sample.id}>{sample.productName} ({sample.aspectRatio})</option>
              ))}
            </select>
          </div>
        )}

        {error && (
          <p className="text-red-400 text-sm mb-4 text-center">{error}</p>
        )}

        <div className="flex gap-20 max-sm:flex-col items-start justify-between">
          {/* Left Column */}
          <div className="flex flex-col w-full sm:max-w-60 gap-8 mt-8 mb-12">
            <UploadZone
              label="Product Image"
              file={productImage}
              onClear={() => setProductImage(null)}
              onChange={(e) => handleFileChange(e, "product")}
            />
            <UploadZone
              label="Model Image"
              file={modelImage}
              onClear={() => setModelImage(null)}
              onChange={(e) => handleFileChange(e, "model")}
            />
          </div>

          {/* Right Column */}
          <div className="w-full">
            <div className="mb-4 text-gray-300">
              <label className="block text-sm mb-4">Project Name</label>
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className="w-full bg-white/3 rounded-lg border-2 p-4 text-sm border-violet-200/10 focus:border-violet-500/50 outline-none"
                placeholder="Name your project"
              />
            </div>

            <div className="mb-4 text-gray-300">
              <label className="block text-sm mb-4">Product Name</label>
              <input
                type="text"
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                required
                className="w-full bg-white/3 rounded-lg border-2 p-4 text-sm border-violet-200/10 focus:border-violet-500/50 outline-none"
                placeholder="Enter product name"
              />
            </div>

            <div className="mb-4 text-gray-300">
              <label className="block text-sm mb-4">Product Description <span className="text-purple-400 text-xs">(optional)</span></label>
              <textarea
                rows={4}
                value={productDescription}
                onChange={(e) => setProductDescription(e.target.value)}
                className="w-full bg-white/3 rounded-lg border-2 p-4 text-sm border-violet-200/10 focus:border-violet-500/50 outline-none resize-none"
                placeholder="Describe your product"
              />
            </div>

            <div className="mb-4 text-gray-300">
              <label className="block text-sm mb-4">Aspect Ratio</label>
              <div className="flex gap-3">
                <RectangleVerticalIcon
                  onClick={() => setAspectRatio("9:16")}
                  className={`p-2.5 size-13 bg-white/6 rounded cursor-pointer ${aspectRatio === "9:16"
                      ? "ring-2 ring-violet-500/50 bg-white/10"
                      : ""
                    }`}
                />
                <RectangleHorizontalIcon
                  onClick={() => setAspectRatio("16:9")}
                  className={`p-2.5 size-13 bg-white/6 rounded cursor-pointer ${aspectRatio === "16:9"
                      ? "ring-2 ring-violet-500/50 bg-white/10"
                      : ""
                    }`}
                />
              </div>
            </div>

            <div className="mb-4 text-gray-300">
              <label className="block text-sm mb-4">User Prompt <span className="text-purple-400 text-xs">(optional)</span></label>
              <textarea
                rows={4}
                value={userPrompt}
                onChange={(e) => setUserPrompt(e.target.value)}
                className="w-full bg-white/3 rounded-lg border-2 p-4 text-sm border-violet-200/10 focus:border-violet-500/50 outline-none resize-none"
              />
            </div>
          </div>
        </div>

        <div className="flex justify-center mt-10">
          <PrimaryButton disabled={!mode || loadingSample || isGenerating} className="px-10 py-3">
            {isGenerating ? (
              <div className="flex items-center gap-2">
                <Loader2Icon className="size-5 animate-spin" />
                Generating...
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <Wand2Icon className="size-5" />
                Generate Image
              </div>
            )}
          </PrimaryButton>
        </div>
      </form>
    </div>
  );
};

export default Generator;