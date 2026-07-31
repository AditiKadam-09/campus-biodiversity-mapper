import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { MapContainer, TileLayer, Marker, Popup, useMap } from "react-leaflet";
import L from "leaflet";
import { Leaf, Loader2, Search, X } from "lucide-react";
import { supabase } from "@/lib/supabase";
import type { Plant } from "@/types";

// Build a leaf-shaped div icon for each species color.
function makeIcon(color: string) {
  return L.divIcon({
    className: "",
    html: `<div style="background:${color};width:26px;height:26px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);border:2px solid white;box-shadow:0 2px 6px rgba(0,0,0,0.3)"></div>`,
    iconSize: [26, 26],
    iconAnchor: [13, 26],
    popupAnchor: [0, -26],
  });
}

const PALETTE = [
  "#468246", "#346734", "#67a267", "#9a7f4e", "#ae955c",
  "#2a522a", "#93c393", "#7f6641", "#bfa977", "#234123",
];

function speciesColor(name: string, indexMap: Map<string, number>) {
  const idx = indexMap.get(name) ?? 0;
  return PALETTE[idx % PALETTE.length];
}

function FlyToBounds({ plants }: { plants: Plant[] }) {
  const map = useMap();
  useEffect(() => {
    if (plants.length === 0) return;
    if (plants.length === 1) {
      map.setView([plants[0].lat, plants[0].lng], 16);
      return;
    }
    const bounds = L.latLngBounds(plants.map((p) => [p.lat, p.lng] as [number, number]));
    map.fitBounds(bounds, { padding: [40, 40] });
  }, [plants, map]);
  return null;
}

export default function MapView() {
  const [plants, setPlants] = useState<Plant[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");

  useEffect(() => {
    supabase
      .from("plants")
      .select("*")
      .order("added_at", { ascending: false })
      .then(({ data, error }) => {
        if (!error && data) setPlants(data);
        setLoading(false);
      });
  }, []);

  const speciesIndex = useMemo(() => {
    const map = new Map<string, number>();
    let i = 0;
    plants.forEach((p) => {
      if (!map.has(p.scientific_name)) map.set(p.scientific_name, i++);
    });
    return map;
  }, [plants]);

  const filtered = useMemo(() => {
    if (!search.trim()) return plants;
    const q = search.toLowerCase();
    return plants.filter(
      (p) =>
        p.common_name.toLowerCase().includes(q) ||
        p.scientific_name.toLowerCase().includes(q)
    );
  }, [plants, search]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="w-8 h-8 text-forest-500 animate-spin" />
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <div className="mb-6">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-forest-900">
          Biodiversity Map
        </h1>
        <p className="mt-2 text-forest-700">
          {plants.length} {plants.length === 1 ? "plant" : "plants"} across{" "}
          {speciesIndex.size} {speciesIndex.size === 1 ? "species" : "species"}.
        </p>
      </div>

      {plants.length === 0 ? (
        <div className="bg-white rounded-2xl border border-sand-200 shadow-sm p-12 text-center">
          <Leaf className="w-12 h-12 text-forest-300 mx-auto mb-4" />
          <h2 className="font-display text-xl font-semibold text-forest-900">
            No plants on the map yet
          </h2>
          <p className="text-forest-600 mt-1">Be the first to add one.</p>
          <Link
            to="/upload"
            className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-forest-600 hover:bg-forest-500 text-white font-semibold transition-colors"
          >
            Add a Plant
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Map */}
          <div className="lg:col-span-2">
            <div className="rounded-2xl overflow-hidden border border-sand-200 shadow-sm h-[500px] sm:h-[600px]">
              <MapContainer
                center={[20, 0]}
                zoom={2}
                scrollWheelZoom={true}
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
                <FlyToBounds plants={filtered} />
                {filtered.map((plant) => (
                  <Marker
                    key={plant.id}
                    position={[plant.lat, plant.lng]}
                    icon={makeIcon(speciesColor(plant.scientific_name, speciesIndex))}
                  >
                    <Popup>
                      <div className="w-48">
                        <img
                          src={plant.image_url}
                          alt={plant.common_name}
                          className="w-full h-24 object-cover rounded mb-2"
                        />
                        <p className="font-semibold text-sm text-forest-900">
                          {plant.common_name}
                        </p>
                        <p className="text-xs italic text-forest-600">
                          {plant.scientific_name}
                        </p>
                        <Link
                          to={`/plant/${plant.id}`}
                          className="mt-2 inline-block text-xs text-forest-600 hover:text-forest-700 font-medium"
                        >
                          View details →
                        </Link>
                      </div>
                    </Popup>
                  </Marker>
                ))}
              </MapContainer>
            </div>
          </div>

          {/* Sidebar list */}
          <div className="lg:col-span-1">
            <div className="bg-white rounded-2xl border border-sand-200 shadow-sm overflow-hidden">
              <div className="p-4 border-b border-sand-200">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-sand-400" />
                  <input
                    type="text"
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                    placeholder="Search species…"
                    className="w-full pl-9 pr-9 py-2 rounded-lg border border-sand-200 focus:border-forest-400 focus:ring-2 focus:ring-forest-100 outline-none text-sm"
                  />
                  {search && (
                    <button
                      onClick={() => setSearch("")}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-sand-400 hover:text-sand-600"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  )}
                </div>
              </div>

              <div className="max-h-[536px] sm:max-h-[636px] overflow-y-auto divide-y divide-sand-100">
                {filtered.length === 0 ? (
                  <p className="p-6 text-center text-forest-600 text-sm">
                    No plants match "{search}".
                  </p>
                ) : (
                  filtered.map((plant) => (
                    <Link
                      key={plant.id}
                      to={`/plant/${plant.id}`}
                      className="flex items-center gap-3 p-3 hover:bg-forest-50 transition-colors"
                    >
                      <img
                        src={plant.image_url}
                        alt={plant.common_name}
                        className="w-14 h-14 rounded-lg object-cover shrink-0"
                      />
                      <div className="min-w-0">
                        <p className="font-medium text-forest-900 text-sm truncate">
                          {plant.common_name}
                        </p>
                        <p className="text-xs italic text-forest-600 truncate">
                          {plant.scientific_name}
                        </p>
                        <p className="text-xs text-sand-500 mt-0.5">
                          {new Date(plant.added_at).toLocaleDateString()}
                        </p>
                      </div>
                      <span
                        className="w-3 h-3 rounded-full shrink-0 ml-auto"
                        style={{
                          backgroundColor: speciesColor(plant.scientific_name, speciesIndex),
                        }}
                      />
                    </Link>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
