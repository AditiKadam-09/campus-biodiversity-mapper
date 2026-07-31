import { Link } from "react-router-dom";
import { Leaf, Map, Upload, BarChart3, ArrowRight, Sprout, Camera, Users, Globe2 } from "lucide-react";
import { useEffect, useState } from "react";
import { supabase } from "@/lib/supabase";
import type { Plant } from "@/types";

const heroImage =
  "https://images.pexels.com/photos/14013575/pexels-photo-14013575.jpeg?auto=compress&cs=tinysrgb&h=650&w=940";

export default function Home() {
  const [count, setCount] = useState<number | null>(null);
  const [recent, setRecent] = useState<Plant[]>([]);

  useEffect(() => {
    supabase
      .from("plants")
      .select("*", { count: "exact", head: true })
      .then(({ count }) => setCount(count ?? 0));

    supabase
      .from("plants")
      .select("*")
      .order("added_at", { ascending: false })
      .limit(4)
      .then(({ data }) => setRecent(data ?? []));
  }, []);

  return (
    <div className="animate-fade-in">
      {/* Hero */}
      <section className="relative overflow-hidden">
        <div className="absolute inset-0">
          <img src={heroImage} alt="Forest canopy" className="w-full h-full object-cover" />
          <div className="absolute inset-0 bg-gradient-to-b from-forest-950/80 via-forest-900/70 to-forest-900/90" />
        </div>

        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24 sm:py-32">
          <div className="max-w-2xl">
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-forest-500/30 border border-forest-400/40 text-forest-100 text-sm font-medium mb-6">
              <Sprout className="w-4 h-4" />
              Citizen science for your campus
            </span>
            <h1 className="font-display text-4xl sm:text-5xl lg:text-6xl font-semibold text-white leading-tight tracking-tight">
              Map every plant on your campus
            </h1>
            <p className="mt-5 text-lg text-forest-100 leading-relaxed">
              Snap a photo, let AI identify the species, and pin it on a live map.
              Build a growing, searchable record of your campus biodiversity — together.
            </p>
            <div className="mt-8 flex flex-col sm:flex-row gap-3">
              <Link
                to="/upload"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-forest-500 hover:bg-forest-400 text-white font-semibold transition-colors shadow-lg"
              >
                <Camera className="w-5 h-5" />
                Add a Plant
              </Link>
              <Link
                to="/map"
                className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-xl bg-white/10 hover:bg-white/20 text-white font-semibold border border-white/20 transition-colors backdrop-blur-sm"
              >
                <Map className="w-5 h-5" />
                Explore the Map
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Stats bar */}
      <section className="bg-forest-800 border-y border-forest-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 text-center">
            <div>
              <p className="font-display text-3xl font-semibold text-white">
                {count === null ? "—" : count}
              </p>
              <p className="text-forest-200 text-sm mt-1">Plants documented</p>
            </div>
            <div className="sm:border-x border-forest-700">
              <p className="font-display text-3xl font-semibold text-white">AI</p>
              <p className="text-forest-200 text-sm mt-1">Species identification</p>
            </div>
            <div>
              <p className="font-display text-3xl font-semibold text-white">Live</p>
              <p className="text-forest-200 text-sm mt-1">Interactive map</p>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
        <div className="text-center max-w-2xl mx-auto">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-forest-900">
            How it works
          </h2>
          <p className="mt-3 text-forest-700 text-lg">
            Three simple steps from photo to pinned record.
          </p>
        </div>

        <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-6">
          {[
            {
              icon: Camera,
              title: "1. Photograph",
              desc: "Take a clear photo of a leaf, flower, or whole plant anywhere on campus.",
            },
            {
              icon: Leaf,
              title: "2. Identify",
              desc: "AI suggests the species and confidence score in seconds. Confirm or edit it.",
            },
            {
              icon: Map,
              title: "3. Map it",
              desc: "Your location is captured automatically and the plant appears on the live map.",
            },
          ].map((step) => {
            const Icon = step.icon;
            return (
              <div
                key={step.title}
                className="bg-white rounded-2xl p-6 border border-sand-200 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="w-12 h-12 rounded-xl bg-forest-100 flex items-center justify-center mb-4">
                  <Icon className="w-6 h-6 text-forest-600" />
                </div>
                <h3 className="font-display text-xl font-semibold text-forest-900">
                  {step.title}
                </h3>
                <p className="mt-2 text-forest-700 leading-relaxed">{step.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Feature cards */}
      <section className="bg-forest-50 border-y border-sand-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {[
              { icon: Globe2, title: "Live interactive map", desc: "Every sighting appears as a marker on a real campus map, color-coded by species." },
              { icon: BarChart3, title: "Biodiversity dashboard", desc: "Track species counts, contribution trends, and identification confidence over time." },
              { icon: Users, title: "Community-driven", desc: "Anyone can contribute — students, faculty, and visitors. No account needed." },
            ].map((f) => {
              const Icon = f.icon;
              return (
                <div key={f.title} className="bg-white rounded-2xl p-6 border border-sand-200">
                  <Icon className="w-8 h-8 text-forest-500" />
                  <h3 className="mt-4 font-display text-xl font-semibold text-forest-900">
                    {f.title}
                  </h3>
                  <p className="mt-2 text-forest-700 leading-relaxed">{f.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Recent sightings */}
      {recent.length > 0 && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-20">
          <div className="flex items-end justify-between mb-8">
            <div>
              <h2 className="font-display text-3xl sm:text-4xl font-semibold text-forest-900">
                Recent sightings
              </h2>
              <p className="mt-2 text-forest-700">The latest plants added to the map.</p>
            </div>
            <Link
              to="/map"
              className="hidden sm:inline-flex items-center gap-1 text-forest-600 hover:text-forest-700 font-medium"
            >
              View all <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
            {recent.map((plant) => (
              <Link
                key={plant.id}
                to={`/plant/${plant.id}`}
                className="group bg-white rounded-2xl overflow-hidden border border-sand-200 shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="aspect-square overflow-hidden bg-sand-100">
                  <img
                    src={plant.image_url}
                    alt={plant.common_name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-4">
                  <p className="font-display font-semibold text-forest-900 truncate">
                    {plant.common_name}
                  </p>
                  <p className="text-sm text-forest-600 italic truncate">
                    {plant.scientific_name}
                  </p>
                </div>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* CTA */}
      <section className="bg-forest-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <h2 className="font-display text-3xl sm:text-4xl font-semibold text-white">
            Ready to document your campus?
          </h2>
          <p className="mt-3 text-forest-100 text-lg">
            Grab your phone, step outside, and add the first plant.
          </p>
          <Link
            to="/upload"
            className="mt-8 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-forest-500 hover:bg-forest-400 text-white font-semibold transition-colors"
          >
            <Camera className="w-5 h-5" />
            Add a Plant Now
          </Link>
        </div>
      </section>
    </div>
  );
}
