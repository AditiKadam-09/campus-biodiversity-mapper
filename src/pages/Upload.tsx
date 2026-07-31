import { useCallback, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import {
  Camera,
  Upload as UploadIcon,
  Leaf,
  MapPin,
  Loader2,
  CheckCircle2,
  AlertCircle,
  X,
  Sparkles,
  Pencil,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { identifyPlant, describePlant, uploadPlantPhoto } from "@/lib/api";
import type { IdentifyResult } from "@/types";

type Step = "select" | "preview" | "identifying" | "identified" | "describing" | "saving" | "done" | "error";

export default function Upload() {
  const navigate = useNavigate();
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);

  const [step, setStep] = useState<Step>("select");
  const [file, setFile] = useState<File | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [result, setResult] = useState<IdentifyResult | null>(null);
  const [commonName, setCommonName] = useState("");
  const [scientificName, setScientificName] = useState("");
  const [description, setDescription] = useState("");
  const [coords, setCoords] = useState<{ lat: number; lng: number } | null>(null);
  const [manualLat, setManualLat] = useState("");
  const [manualLng, setManualLng] = useState("");
  const [geoError, setGeoError] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [editing, setEditing] = useState(false);

  const reset = () => {
    setStep("select");
    setFile(null);
    if (previewUrl) URL.revokeObjectURL(previewUrl);
    setPreviewUrl(null);
    setResult(null);
    setCommonName("");
    setScientificName("");
    setDescription("");
    setCoords(null);
    setGeoError(null);
    setManualLat("");
    setManualLng("");
    setError(null);
    setEditing(false);
  };

  const handleFile = useCallback((f: File) => {
    setFile(f);
    setPreviewUrl(URL.createObjectURL(f));
    setStep("preview");
    setGeoError(null);

    // Try to get location in parallel
    if (!navigator.geolocation) {
      setGeoError("Geolocation is not supported by this browser. You can enter coordinates manually below.");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        const { latitude, longitude } = pos.coords;
        // Windows laptops without GPS sometimes return an unreliable (0,0) or 0 longitude
        if ((latitude === 0 && longitude === 0) || longitude === 0) {
          setGeoError("Your device returned an unreliable location. Please enter coordinates manually below.");
          return;
        }
        setCoords({ lat: latitude, lng: longitude });
      },
      () => setGeoError("Could not get your location. You can enter coordinates manually below."),
      { enableHighAccuracy: true, timeout: 10000 }
    );
  }, [previewUrl]);

  const onInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) handleFile(f);
  };

  const handleIdentify = async () => {
    if (!file) return;
    setStep("identifying");
    setError(null);
    try {
      const r = await identifyPlant(file);
      setResult(r);
      setCommonName(r.commonName);
      setScientificName(r.scientificName);
      setStep("identified");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Identification failed.");
      setStep("error");
    }
  };

  const handleDescribe = async () => {
    if (!scientificName && !commonName) return;
    setStep("describing");
    setError(null);
    try {
      const text = await describePlant(scientificName, commonName);
      setDescription(text);
      setStep("identified");
    } catch (err) {
      // Non-fatal — keep going, just show a note
      setError(err instanceof Error ? err.message : "Could not generate a description.");
      setStep("identified");
    }
  };

  const handleSave = async () => {
    if (!file || !coords) return;
    setStep("saving");
    setError(null);
    try {
      const imageUrl = await uploadPlantPhoto(file);
      const { data, error: insertError } = await supabase
        .from("plants")
        .insert({
          common_name: commonName || "Unknown",
          scientific_name: scientificName || "Unknown",
          confidence: result?.confidence ?? 0,
          image_url: imageUrl,
          description: description || null,
          lat: coords.lat,
          lng: coords.lng,
        })
        .select()
        .single();

      if (insertError) throw new Error(insertError.message);
      setStep("done");
      // Navigate after a brief delay so the user sees the success state
      setTimeout(() => navigate(`/plant/${data.id}`), 1200);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to save the plant.");
      setStep("error");
    }
  };

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-16 animate-fade-in">
      <div className="text-center mb-8">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-forest-900">
          Add a Plant
        </h1>
        <p className="mt-2 text-forest-700">
          Photograph a plant, let AI identify it, and pin it to the map.
        </p>
      </div>

      {/* Step indicator */}
      <div className="flex items-center justify-center gap-2 mb-8 text-sm">
        {["Photo", "Identify", "Location", "Save"].map((label, i) => {
          const stepOrder = ["select", "preview", "identifying", "identified", "describing", "saving", "done"];
          const currentIdx = stepOrder.indexOf(step);
          const thresholds = [0, 1, 3, 5];
          const active = currentIdx >= thresholds[i];
          return (
            <div key={label} className="flex items-center">
              {i > 0 && <div className={`w-8 h-px ${active ? "bg-forest-500" : "bg-sand-300"}`} />}
              <span className={`px-2 ${active ? "text-forest-700 font-semibold" : "text-sand-400"}`}>
                {label}
              </span>
            </div>
          );
        })}
      </div>

      {/* Select / Preview */}
      {(step === "select" || step === "preview") && (
        <div className="bg-white rounded-2xl border border-sand-200 shadow-sm p-6 sm:p-8 animate-slide-up">
          {step === "select" ? (
            <div
              className="border-2 border-dashed border-sand-300 rounded-xl p-10 text-center hover:border-forest-400 transition-colors cursor-pointer"
              onClick={() => fileInputRef.current?.click()}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                const f = e.dataTransfer.files?.[0];
                if (f) handleFile(f);
              }}
            >
              <div className="w-16 h-16 rounded-full bg-forest-100 flex items-center justify-center mx-auto mb-4">
                <UploadIcon className="w-8 h-8 text-forest-500" />
              </div>
              <p className="font-display text-lg font-semibold text-forest-900">
                Drag a photo here or click to browse
              </p>
              <p className="text-forest-600 text-sm mt-1">
                JPG, PNG, or WebP — a clear leaf or flower photo works best.
              </p>
            </div>
          ) : (
            <div>
              <div className="relative rounded-xl overflow-hidden bg-sand-100 mb-4">
                <img src={previewUrl ?? ""} alt="Preview" className="w-full max-h-80 object-contain" />
                <button
                  onClick={reset}
                  className="absolute top-3 right-3 w-8 h-8 rounded-full bg-black/50 hover:bg-black/70 text-white flex items-center justify-center"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <button
                onClick={handleIdentify}
                className="w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-forest-600 hover:bg-forest-500 text-white font-semibold transition-colors"
              >
                <Sparkles className="w-5 h-5" />
                Identify this plant
              </button>
            </div>
          )}
        </div>
      )}

      {/* Identifying */}
      {step === "identifying" && (
        <div className="bg-white rounded-2xl border border-sand-200 shadow-sm p-10 text-center animate-fade-in">
          <Loader2 className="w-10 h-10 text-forest-500 animate-spin mx-auto mb-4" />
          <p className="font-display text-lg font-semibold text-forest-900">
            Identifying your plant…
          </p>
          <p className="text-forest-600 text-sm mt-1">
            Sending the photo to the AI identification service.
          </p>
        </div>
      )}

      {/* Identified / form */}
      {(step === "identified" || step === "describing") && (
        <div className="bg-white rounded-2xl border border-sand-200 shadow-sm p-6 sm:p-8 animate-slide-up">
          <div className="flex flex-col sm:flex-row gap-6">
            <div className="sm:w-40 shrink-0">
              <img
                src={previewUrl ?? ""}
                alt="Plant"
                className="w-full h-40 object-cover rounded-xl"
              />
              {result && (
                <div className="mt-3 flex items-center gap-2 text-sm">
                  <CheckCircle2 className="w-4 h-4 text-forest-500" />
                  <span className="text-forest-700">
                    {Math.round(result.confidence * 100)}% confidence
                  </span>
                </div>
              )}
            </div>

            <div className="flex-1 space-y-4">
              <div>
                <label className="flex items-center justify-between mb-1">
                  <span className="text-sm font-medium text-forest-800">Common name</span>
                  <button
                    onClick={() => setEditing(!editing)}
                    className="text-forest-500 hover:text-forest-600 text-xs flex items-center gap-1"
                  >
                    <Pencil className="w-3 h-3" />
                    {editing ? "Done" : "Edit"}
                  </button>
                </label>
                <input
                  type="text"
                  value={commonName}
                  onChange={(e) => setCommonName(e.target.value)}
                  disabled={!editing}
                  className="w-full px-3 py-2 rounded-lg border border-sand-200 focus:border-forest-400 focus:ring-2 focus:ring-forest-100 outline-none disabled:bg-sand-50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-forest-800 mb-1">
                  Scientific name
                </label>
                <input
                  type="text"
                  value={scientificName}
                  onChange={(e) => setScientificName(e.target.value)}
                  disabled={!editing}
                  className="w-full px-3 py-2 rounded-lg border border-sand-200 focus:border-forest-400 focus:ring-2 focus:ring-forest-100 outline-none italic disabled:bg-sand-50"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-forest-800 mb-1">
                  Description
                </label>
                {step === "describing" ? (
                  <div className="flex items-center gap-2 text-forest-600 py-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Generating description…
                  </div>
                ) : (
                  <>
                    <textarea
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      rows={3}
                      placeholder="No description yet. Click below to generate one with AI, or write your own."
                      className="w-full px-3 py-2 rounded-lg border border-sand-200 focus:border-forest-400 focus:ring-2 focus:ring-forest-100 outline-none resize-none"
                    />
                    <button
                      onClick={handleDescribe}
                      className="mt-1 text-sm text-forest-600 hover:text-forest-700 font-medium flex items-center gap-1"
                    >
                      <Sparkles className="w-3.5 h-3.5" />
                      {description ? "Regenerate with AI" : "Generate with AI"}
                    </button>
                  </>
                )}
              </div>

              {/* Location */}
              <div>
                <label className="block text-sm font-medium text-forest-800 mb-1">
                  Location
                </label>
                {coords ? (
                  <div className="flex items-center gap-2 text-forest-700 bg-forest-50 px-3 py-2 rounded-lg">
                    <MapPin className="w-4 h-4 text-forest-500" />
                    <span className="text-sm">
                      {coords.lat.toFixed(5)}, {coords.lng.toFixed(5)}
                    </span>
                    <button
                      onClick={() => setCoords(null)}
                      className="ml-auto text-sand-500 hover:text-sand-700"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    {geoError && (
                      <p className="text-xs text-sand-600 flex items-start gap-1">
                        <AlertCircle className="w-3.5 h-3.5 mt-0.5 shrink-0" />
                        {geoError}
                      </p>
                    )}
                    <div className="grid grid-cols-2 gap-2">
                      <input
                        type="number"
                        step="any"
                        placeholder="Latitude"
                        value={manualLat}
                        onChange={(e) => setManualLat(e.target.value)}
                        className="px-3 py-2 rounded-lg border border-sand-200 focus:border-forest-400 focus:ring-2 focus:ring-forest-100 outline-none text-sm"
                      />
                      <input
                        type="number"
                        step="any"
                        placeholder="Longitude"
                        value={manualLng}
                        onChange={(e) => setManualLng(e.target.value)}
                        className="px-3 py-2 rounded-lg border border-sand-200 focus:border-forest-400 focus:ring-2 focus:ring-forest-100 outline-none text-sm"
                      />
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const lat = parseFloat(manualLat);
                        const lng = parseFloat(manualLng);
                        if (Number.isNaN(lat) || Number.isNaN(lng)) {
                          setGeoError("Enter both latitude and longitude before confirming.");
                          return;
                        }
                        setGeoError(null);
                        setCoords({ lat, lng });
                      }}
                      className="w-full px-3 py-2 rounded-lg bg-forest-600 hover:bg-forest-500 text-white text-sm font-medium transition-colors"
                    >
                      Use these coordinates
                    </button>
                  </div>
                )}
              </div>
            </div>
          </div>

          <button
            onClick={handleSave}
            disabled={!coords || step === "describing"}
            className="mt-6 w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-forest-600 hover:bg-forest-500 disabled:bg-sand-300 disabled:cursor-not-allowed text-white font-semibold transition-colors"
          >
            <Leaf className="w-5 h-5" />
            Save & add to map
          </button>
        </div>
      )}

      {/* Saving */}
      {step === "saving" && (
        <div className="bg-white rounded-2xl border border-sand-200 shadow-sm p-10 text-center animate-fade-in">
          <Loader2 className="w-10 h-10 text-forest-500 animate-spin mx-auto mb-4" />
          <p className="font-display text-lg font-semibold text-forest-900">
            Saving your plant…
          </p>
        </div>
      )}

      {/* Done */}
      {step === "done" && (
        <div className="bg-white rounded-2xl border border-sand-200 shadow-sm p-10 text-center animate-fade-in">
          <CheckCircle2 className="w-12 h-12 text-forest-500 mx-auto mb-4" />
          <p className="font-display text-xl font-semibold text-forest-900">
            Plant added to the map!
          </p>
          <p className="text-forest-600 text-sm mt-1">Taking you to the details…</p>
        </div>
      )}

      {/* Error */}
      {step === "error" && (
        <div className="bg-white rounded-2xl border border-red-200 shadow-sm p-8 text-center animate-fade-in">
          <AlertCircle className="w-10 h-10 text-red-500 mx-auto mb-4" />
          <p className="font-display text-lg font-semibold text-forest-900">
            Something went wrong
          </p>
          <p className="text-forest-600 text-sm mt-1 max-w-md mx-auto">{error}</p>
          <div className="mt-6 flex gap-3 justify-center">
            <button
              onClick={handleIdentify}
              className="px-5 py-2.5 rounded-xl bg-forest-600 hover:bg-forest-500 text-white font-medium transition-colors"
            >
              Try again
            </button>
            <button
              onClick={reset}
              className="px-5 py-2.5 rounded-xl bg-sand-100 hover:bg-sand-200 text-forest-800 font-medium transition-colors"
            >
              Start over
            </button>
          </div>
        </div>
      )}

      {/* Hidden inputs */}
      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        className="hidden"
        onChange={onInputChange}
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        className="hidden"
        onChange={onInputChange}
      />

      {/* Camera button (mobile-friendly) */}
      {step === "select" && (
        <button
          onClick={() => cameraInputRef.current?.click()}
          className="mt-4 w-full flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white border border-sand-200 hover:border-forest-300 text-forest-700 font-medium transition-colors"
        >
          <Camera className="w-5 h-5" />
          Take a photo with your camera
        </button>
      )}
    </div>
  );
}
