import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  Title,
  Tooltip,
  Legend,
  PointElement,
  LineElement,
} from "chart.js";
import { Bar, Doughnut, Line } from "react-chartjs-2";
import { Leaf, Loader2, TrendingUp, MapPin, Sprout, Award } from "lucide-react";
import { supabase } from "@/lib/supabase";
import type { Plant } from "@/types";

ChartJS.register(
  CategoryScale,
  LinearScale,
  BarElement,
  ArcElement,
  PointElement,
  LineElement,
  Title,
  Tooltip,
  Legend
);

const PALETTE = [
  "#468246", "#346734", "#67a267", "#9a7f4e", "#ae955c",
  "#2a522a", "#93c393", "#7f6641", "#bfa977", "#234123",
  "#ddbc6a", "#5a8a3f",
];

export default function Dashboard() {
  const [plants, setPlants] = useState<Plant[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase
      .from("plants")
      .select("*")
      .order("added_at", { ascending: true })
      .then(({ data, error }) => {
        if (!error && data) setPlants(data);
        setLoading(false);
      });
  }, []);

  const stats = useMemo(() => {
    const speciesMap = new Map<string, number>();
    plants.forEach((p) => {
      speciesMap.set(p.scientific_name, (speciesMap.get(p.scientific_name) ?? 0) + 1);
    });
    const speciesCount = speciesMap.size;
    const totalPlants = plants.length;
    const avgConfidence =
      totalPlants > 0
        ? Math.round(
            (plants.reduce((sum, p) => sum + p.confidence, 0) / totalPlants) * 100
          )
        : 0;

    // Last 7 days trend
    const days: string[] = [];
    const counts: number[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      const label = d.toLocaleDateString(undefined, { month: "short", day: "numeric" });
      days.push(label);
      const dayStart = new Date(d);
      dayStart.setHours(0, 0, 0, 0);
      const dayEnd = new Date(d);
      dayEnd.setHours(23, 59, 59, 999);
      counts.push(
        plants.filter((p) => {
          const t = new Date(p.added_at).getTime();
          return t >= dayStart.getTime() && t <= dayEnd.getTime();
        }).length
      );
    }

    // Top species (bar)
    const sortedSpecies = [...speciesMap.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 8);

    // Species distribution (doughnut) — top 6 + "other"
    const topSpecies = [...speciesMap.entries()]
      .sort((a, b) => b[1] - a[1])
      .slice(0, 6);
    const otherCount = totalPlants - topSpecies.reduce((s, [, c]) => s + c, 0);
    const doughnutData = topSpecies.map(([, c]) => c);
    const doughnutLabels = topSpecies.map(([n]) => n);
    if (otherCount > 0) {
      doughnutLabels.push("Other");
      doughnutData.push(otherCount);
    }

    return {
      speciesCount,
      totalPlants,
      avgConfidence,
      days,
      counts,
      sortedSpecies,
      doughnutLabels,
      doughnutData,
    };
  }, [plants]);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-32">
        <Loader2 className="w-8 h-8 text-forest-500 animate-spin" />
      </div>
    );
  }

  if (plants.length === 0) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-20 text-center">
        <Leaf className="w-12 h-12 text-forest-300 mx-auto mb-4" />
        <h1 className="font-display text-2xl font-semibold text-forest-900">
          No data yet
        </h1>
        <p className="text-forest-600 mt-1">
          Add some plants to see biodiversity statistics here.
        </p>
        <Link
          to="/upload"
          className="mt-6 inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-forest-600 hover:bg-forest-500 text-white font-semibold transition-colors"
        >
          Add a Plant
        </Link>
      </div>
    );
  }

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 animate-fade-in">
      <div className="mb-8">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-forest-900">
          Biodiversity Dashboard
        </h1>
        <p className="mt-2 text-forest-700">
          An overview of the plants documented on campus.
        </p>
      </div>

      {/* Stat cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {[
          { icon: Leaf, label: "Total plants", value: stats.totalPlants, color: "forest" },
          { icon: Sprout, label: "Unique species", value: stats.speciesCount, color: "sand" },
          { icon: Award, label: "Avg. confidence", value: `${stats.avgConfidence}%`, color: "forest" },
          { icon: MapPin, label: "Mapped locations", value: stats.totalPlants, color: "sand" },
        ].map((s) => {
          const Icon = s.icon;
          return (
            <div
              key={s.label}
              className="bg-white rounded-2xl border border-sand-200 shadow-sm p-5"
            >
              <div className="flex items-center justify-between">
                <div
                  className={`w-10 h-10 rounded-xl flex items-center justify-center ${
                    s.color === "forest" ? "bg-forest-100" : "bg-sand-100"
                  }`}
                >
                  <Icon
                    className={`w-5 h-5 ${
                      s.color === "forest" ? "text-forest-600" : "text-sand-700"
                    }`}
                  />
                </div>
              </div>
              <p className="font-display text-2xl font-semibold text-forest-900 mt-3">
                {s.value}
              </p>
              <p className="text-forest-600 text-sm">{s.label}</p>
            </div>
          );
        })}
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Trend */}
        <div className="bg-white rounded-2xl border border-sand-200 shadow-sm p-6">
          <div className="flex items-center gap-2 mb-4">
            <TrendingUp className="w-5 h-5 text-forest-500" />
            <h2 className="font-display text-lg font-semibold text-forest-900">
              Sightings — last 7 days
            </h2>
          </div>
          <Line
            data={{
              labels: stats.days,
              datasets: [
                {
                  label: "Plants added",
                  data: stats.counts,
                  borderColor: "#468246",
                  backgroundColor: "rgba(70,130,70,0.15)",
                  fill: true,
                  tension: 0.35,
                  pointBackgroundColor: "#346734",
                  pointRadius: 4,
                },
              ],
            }}
            options={{
              responsive: true,
              plugins: { legend: { display: false } },
              scales: {
                y: { beginAtZero: true, ticks: { precision: 0 } },
              },
            }}
          />
        </div>

        {/* Species distribution */}
        <div className="bg-white rounded-2xl border border-sand-200 shadow-sm p-6">
          <h2 className="font-display text-lg font-semibold text-forest-900 mb-4">
            Species distribution
          </h2>
          <div className="flex items-center justify-center">
            <Doughnut
              data={{
                labels: stats.doughnutLabels,
                datasets: [
                  {
                    data: stats.doughnutData,
                    backgroundColor: PALETTE.slice(0, stats.doughnutData.length),
                    borderWidth: 2,
                    borderColor: "#fff",
                  },
                ],
              }}
              options={{
                responsive: true,
                plugins: {
                  legend: {
                    position: "bottom",
                    labels: { boxWidth: 12, font: { size: 11 } },
                  },
                },
              }}
            />
          </div>
        </div>

        {/* Top species bar */}
        <div className="bg-white rounded-2xl border border-sand-200 shadow-sm p-6 lg:col-span-2">
          <h2 className="font-display text-lg font-semibold text-forest-900 mb-4">
            Most documented species
          </h2>
          <Bar
            data={{
              labels: stats.sortedSpecies.map(([name]) => name),
              datasets: [
                {
                  label: "Count",
                  data: stats.sortedSpecies.map(([, c]) => c),
                  backgroundColor: "#468246",
                  borderRadius: 6,
                },
              ],
            }}
            options={{
              responsive: true,
              plugins: { legend: { display: false } },
              scales: {
                y: { beginAtZero: true, ticks: { precision: 0 } },
              },
            }}
          />
        </div>
      </div>
    </div>
  );
}
