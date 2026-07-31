import { useEffect, useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { QRCodeSVG } from "qrcode.react";
import { MapContainer, TileLayer, Marker, Circle } from "react-leaflet";
import L from "leaflet";
import {
  ArrowLeft,
  Leaf,
  MapPin,
  Calendar,
  Loader2,
  AlertCircle,
  Download,
  Share2,
  Trash2,
} from "lucide-react";
import { supabase } from "@/lib/supabase";
import { deletePlant } from "@/lib/api";
import type { Plant } from "@/types";

const dotIcon = L.divIcon({
  className: "",
  html: `<div style="background:#468246;width:20px;height:20px;border-radius:50%;border:3px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.3)"></div>`,
  iconSize: [20, 20],
  iconAnchor: [10, 10],
});

export default function PlantDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [plant, setPlant] = useState<Plant | null>(null);
  const [loading, setLoading] = useState(true);
  const [notFound, setNotFound] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (!id) return;
    supabase
      .from("plants")
      .select("*")
      .eq("id", id)
      .maybeSingle()
      .then(({ data, error }) => {
        if (error || !data) setNotFound(true);
        else setPlant(data);
        setLoading(false);
      });
  }, [id]);

  const shareUrl = `${window.location.origin}/plant/${id}`;

  const handleShare = async () => {
    if (navigator.share) {
      try {
        await navigator.share({ title: plant?.common_name, url: shareUrl });
      } catch {
        // user cancelled
      }
    } else {
      navigator.clipboard.writeText(shareUrl);
    }
  };

  const downloadQR = () => {
    const svg = document.querySelector<SVGElement>("#plant-qr");
    if (!svg) return;
    const data = new XMLSerializer().serializeToString(svg);
    const blob = new Blob([data], { type: "image/svg+xml" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `${plant?.common_name ?? "plant"}-qr.svg`;
    a.click();
    URL.revokeObjectURL(url);
  };
  
  const handleDelete = async () => {
    if (!plant) return;
    const confirmed = window.confirm(
      `Delete "${plant.common_name}"? This can't be undone.`
    );
    if (!confirmed) return;

    setDeleting(true);
    try {
      await deletePlant(plant);
      navigate("/map");
    } catch (err) {
      alert(err instanceof Error ? err.message : "Failed to delete plant.");
      setDeleting(false);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="w-8 h-8 text-forest-500 animate-spin" />
      </div>
    );
  }

  if (notFound || !plant) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <AlertCircle className="w-12 h-12 text-sand-400 mx-auto mb-4" />
        <h1 className="font-display text-2xl font-semibold text-forest-900">
          Plant not found
        </h1>
        <Link
          to="/map"
          className="mt-6 inline-flex items-center gap-2 text-forest-600 hover:text-forest-700 font-medium"
        >
          <ArrowLeft className="w-4 h-4" /> Back to the map
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <Link
        to="/map"
        className="inline-flex items-center gap-1.5 text-forest-600 hover:text-forest-700 font-medium text-sm mb-6"
      >
        <ArrowLeft className="w-4 h-4" /> Back to map
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Image + QR */}
        <div>
          <div className="rounded-2xl overflow-hidden border border-sand-200 shadow-sm bg-sand-100">
            <img
              src={plant.image_url}
              alt={plant.common_name}
              className="w-full h-72 sm:h-96 object-cover"
            />
          </div>

          <div className="mt-4 bg-white rounded-2xl border border-sand-200 shadow-sm p-6 flex flex-col items-center">
            <h3 className="font-display text-lg font-semibold text-forest-900 mb-3">
              QR code for this plant
            </h3>
            <div className="p-4 bg-white rounded-xl border border-sand-200">
              <QRCodeSVG
                id="plant-qr"
                value={shareUrl}
                size={160}
                level="M"
                fgColor="#234123"
              />
            </div>
            <p className="text-xs text-forest-600 text-center mt-3 max-w-xs">
              Scan to open this plant's page on any device.
            </p>
            <div className="flex gap-3 mt-4">
              <button
                onClick={downloadQR}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-forest-600 hover:bg-forest-500 text-white text-sm font-medium transition-colors"
              >
                <Download className="w-4 h-4" /> Download
              </button>
              <button
                onClick={handleShare}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-sand-100 hover:bg-sand-200 text-forest-800 text-sm font-medium transition-colors"
              >
                <Share2 className="w-4 h-4" /> Share
              </button>
            </div>
            <button
              onClick={handleDelete}
              disabled={deleting}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 mt-3 w-full rounded-lg border border-red-200 bg-red-50 hover:bg-red-100 text-red-700 text-sm font-medium transition-colors disabled:opacity-50"
            >
              {deleting ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Trash2 className="w-4 h-4" />
              )}
              {deleting ? "Deleting..." : "Delete this plant"}
            </button>
          </div>
        </div>

        {/* Details */}
        <div>
          <div className="bg-white rounded-2xl border border-sand-200 shadow-sm p-6 sm:p-8">
            <div className="flex items-start gap-3">
              <div className="w-11 h-11 rounded-xl bg-forest-100 flex items-center justify-center shrink-0">
                <Leaf className="w-6 h-6 text-forest-600" />
              </div>
              <div>
                <h1 className="font-display text-2xl sm:text-3xl font-semibold text-forest-900 leading-tight">
                  {plant.common_name}
                </h1>
                <p className="text-forest-600 italic mt-0.5">{plant.scientific_name}</p>
              </div>
            </div>

            <div className="mt-5 flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-forest-50 text-forest-700 text-sm font-medium">
                <Calendar className="w-3.5 h-3.5" />
                {new Date(plant.added_at).toLocaleDateString(undefined, {
                  year: "numeric",
                  month: "short",
                  day: "numeric",
                })}
              </span>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-sand-100 text-sand-700 text-sm font-medium">
                {Math.round(plant.confidence * 100)}% confidence
              </span>
            </div>

            {plant.description && (
              <div className="mt-6">
                <h2 className="text-sm font-semibold text-forest-800 uppercase tracking-wide">
                  About
                </h2>
                <p className="mt-2 text-forest-700 leading-relaxed">
                  {plant.description}
                </p>
              </div>
            )}

            <div className="mt-6 pt-6 border-t border-sand-200">
              <h2 className="text-sm font-semibold text-forest-800 uppercase tracking-wide mb-2">
                Location
              </h2>
              <div className="flex items-center gap-2 text-forest-700 text-sm mb-3">
                <MapPin className="w-4 h-4 text-forest-500" />
                {plant.lat.toFixed(5)}, {plant.lng.toFixed(5)}
              </div>
              <div className="rounded-xl overflow-hidden border border-sand-200 h-56">
                <MapContainer
                  center={[plant.lat, plant.lng]}
                  zoom={15}
                  scrollWheelZoom={false}
                  className="w-full h-full"
                >
                <TileLayer
                  url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                  attribution='Tiles &copy; Esri &mdash; Source: Esri, Maxar, Earthstar Geographics, and the GIS User Community'
                />
                <TileLayer
                  url="https://server.arcgisonline.com/ArcGIS/rest/services/Reference/World_Boundaries_and_Places/MapServer/tile/{z}/{y}/{x}"
                  attribution='Labels &copy; Esri'
                />
                  <Marker position={[plant.lat, plant.lng]} icon={dotIcon} />
                  <Circle center={[plant.lat, plant.lng]} radius={50} pathOptions={{ color: "#468246", fillColor: "#468246", fillOpacity: 0.1 }} />
                </MapContainer>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
