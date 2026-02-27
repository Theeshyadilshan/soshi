"use client";

import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  Cell,
  Legend,
  AreaChart,
  Area,
} from "recharts";
import {
  TrendingUp,
  Activity,
  History,
  Zap,
  BrainCircuit,
  Target,
  Settings2,
  RefreshCw,
  Check,
} from "lucide-react";
import { optimizeRecommendationWeights } from "@/actions/analytics/optimizer";

const AcceptanceRateGauge = ({ value }: { value: number }) => {
  const percentage = value * 100;
  return (
    <div className="relative flex flex-col items-center">
      <div className="relative size-40">
        <svg className="size-full" viewBox="0 0 100 100">
          <circle
            className="text-slate-200 dark:text-slate-800"
            strokeWidth="8"
            stroke="currentColor"
            fill="transparent"
            r="40"
            cx="50"
            cy="50"
          />
          <motion.circle
            className="text-indigo-500"
            strokeWidth="8"
            strokeDasharray={251.2}
            initial={{ strokeDashoffset: 251.2 }}
            animate={{ strokeDashoffset: 251.2 - (251.2 * percentage) / 100 }}
            transition={{ duration: 1.5, ease: "easeOut" }}
            strokeLinecap="round"
            stroke="currentColor"
            fill="transparent"
            r="40"
            cx="50"
            cy="50"
          />
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-3xl font-bold">{percentage.toFixed(1)}%</span>
          <span className="text-xs text-slate-500 uppercase font-medium">
            Acceptance
          </span>
        </div>
      </div>
    </div>
  );
};

const MetricCard = ({
  title,
  value,
  icon: Icon,
  description,
}: {
  title: string;
  value: string;
  icon: any;
  description: string;
}) => (
  <motion.div
    whileHover={{ y: -5 }}
    className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col gap-4"
  >
    <div className="flex justify-between items-start">
      <div className="p-3 bg-indigo-50 dark:bg-indigo-900/30 rounded-xl text-indigo-600 dark:text-indigo-400">
        <Icon size={24} />
      </div>
    </div>
    <div>
      <h3 className="text-slate-500 dark:text-slate-400 text-sm font-medium">
        {title}
      </h3>
      <div className="text-2xl font-bold mt-1">{value}</div>
      <p className="text-xs text-slate-400 mt-2 leading-relaxed">
        {description}
      </p>
    </div>
  </motion.div>
);

export default function RecommendationDashboard({ data }: { data: any }) {
  const [isOptimizing, setIsOptimizing] = useState(false);
  const [optResult, setOptResult] = useState<{
    success: boolean;
    message: string;
    weights?: any;
  } | null>(null);

  const metrics = data?.metrics;

  const handleOptimize = async () => {
    setIsOptimizing(true);
    setOptResult(null);
    try {
      const result = await optimizeRecommendationWeights();
      setOptResult(result as any);
      if (result.success) {
        setTimeout(() => setOptResult(null), 5000);
      }
    } catch (error) {
      setOptResult({
        success: false,
        message: "Failed to connect to optimization engine.",
      });
    } finally {
      setIsOptimizing(false);
    }
  };

  if (!metrics) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <p className="text-slate-500">Loading intelligence data...</p>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-8">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-6">
        <div className="flex flex-col gap-2">
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <BrainCircuit className="text-indigo-500" />
            Recommendation Intelligence
          </h1>
          <p className="text-slate-500 max-w-2xl">
            Real-time analysis of the deep learning recommendation engine
            performance, tracking user semantic alignment and physiological
            weighting.
          </p>
        </div>

        <div className="flex flex-col items-end gap-3">
          <button
            onClick={handleOptimize}
            disabled={isOptimizing}
            className={`flex items-center gap-2 px-6 py-3 rounded-xl font-semibold transition-all shadow-lg active:scale-95 ${
              isOptimizing
                ? "bg-slate-100 text-slate-400 cursor-not-allowed"
                : "bg-indigo-600 text-white hover:bg-indigo-700 hover:shadow-indigo-200/50"
            }`}
          >
            {isOptimizing ? (
              <RefreshCw size={18} className="animate-spin" />
            ) : (
              <Settings2 size={18} />
            )}
            {isOptimizing ? "Optimizing Weights..." : "Optimize Engine"}
          </button>

          <AnimatePresence>
            {optResult && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: 10 }}
                className={`flex items-center gap-2 text-sm px-4 py-2 rounded-lg ${
                  optResult.success
                    ? "bg-emerald-50 text-emerald-600 border border-emerald-100"
                    : "bg-rose-50 text-rose-600 border border-rose-100"
                }`}
              >
                {optResult.success ? (
                  <Check size={16} />
                ) : (
                  <Activity size={16} />
                )}
                {optResult.message}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      {/* Weights Overview Row */}
      <div className="bg-slate-50 dark:bg-slate-800/50 p-6 rounded-2xl border border-dashed border-slate-200 dark:border-slate-700 grid grid-cols-1 md:grid-cols-3 gap-8">
        {[
          {
            label: "Last Hour Weight",
            val: metrics.weights?.lastHour ?? 0.5,
            desc: "Recent activity bias",
          },
          {
            label: "Weekly Weight",
            val: metrics.weights?.weekly ?? 0.3,
            desc: "Long-term routine bias",
          },
          {
            label: "Query Weight",
            val: metrics.weights?.query ?? 0.2,
            desc: "Direct intent bias",
          },
        ].map((w, i) => (
          <div key={i} className="flex flex-col gap-1">
            <div className="flex justify-between items-center text-sm">
              <span className="text-slate-500 font-medium">{w.label}</span>
              <span className="font-bold text-indigo-600">
                {(w.val * 100).toFixed(0)}%
              </span>
            </div>
            <div className="h-2 bg-slate-200 dark:bg-slate-700 rounded-full overflow-hidden">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${w.val * 100}%` }}
                className="h-full bg-indigo-500 rounded-full"
              />
            </div>
            <span className="text-[10px] text-slate-400 italic font-medium">
              {w.desc}
            </span>
          </div>
        ))}
      </div>

      {/* Top Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-slate-900 p-8 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800 flex flex-col items-center justify-center relative overflow-hidden group hover:shadow-md transition-all duration-300">
          <div className="absolute -top-10 -right-10 opacity-10 transition-opacity pointer-events-none">
            <Target size={200} className="text-indigo-500 rotate-12" />
          </div>
          <AcceptanceRateGauge value={metrics.acceptanceRate} />
          <p className="text-xs text-center text-slate-400 mt-6 italic relative z-10">
            "Clicked Recommended Videos / Total Recommendations Shown"
          </p>
        </div>

        <MetricCard
          title="Avg. Cosine Similarity"
          value={metrics.avgSimilarity.toFixed(3)}
          icon={Target}
          description="Semantic alignment between user query embeddings and content embeddings."
        />

        <MetricCard
          title="Recommendation CTR"
          value={`${(metrics.ctr * 100).toFixed(1)}%`}
          icon={Activity}
          description="Click-through rate relative to impressions delivery."
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mt-8">
        {/* CTR Trend Chart */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <TrendingUp size={20} className="text-indigo-500" />
              CTR Trend Analysis
            </h3>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={metrics.ctrData}>
                <defs>
                  <linearGradient id="colorCtr" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#6366f1" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#6366f1" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e2e8f0"
                  opacity={0.5}
                />
                <XAxis
                  dataKey="time"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#94a3b8", fontSize: 12 }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#94a3b8", fontSize: 12 }}
                  tickFormatter={(value) => value.toFixed(2)}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1e293b",
                    border: "none",
                    borderRadius: "12px",
                    color: "#fff",
                    boxShadow: "0 10px 15px -3px rgba(0, 0, 0, 0.1)",
                  }}
                  itemStyle={{ color: "#fff" }}
                  formatter={(value: any) => [
                    typeof value === "number" ? value.toFixed(2) : "0.00",
                    "CTR",
                  ]}
                />
                <Area
                  type="monotone"
                  dataKey="ctr"
                  stroke="#6366f1"
                  strokeWidth={3}
                  fillOpacity={1}
                  fill="url(#colorCtr)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Semantic Alignment Chart */}
        <div className="bg-white dark:bg-slate-900 p-6 rounded-2xl shadow-sm border border-slate-100 dark:border-slate-800">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold flex items-center gap-2">
              <History size={20} className="text-indigo-500" />
              Embedding Space Quality
            </h3>
          </div>
          <div className="h-[300px] w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={metrics.similarityData}>
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke="#e2e8f0"
                  opacity={0.5}
                />
                <XAxis
                  dataKey="time"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#94a3b8", fontSize: 12 }}
                />
                <YAxis
                  domain={[0.7, 1]}
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: "#94a3b8", fontSize: 12 }}
                  tickFormatter={(value) => value.toFixed(2)}
                />
                <Tooltip
                  contentStyle={{
                    backgroundColor: "#1e293b",
                    border: "none",
                    borderRadius: "12px",
                    color: "#fff",
                  }}
                  itemStyle={{ color: "#fff" }}
                  formatter={(value: any) => [
                    typeof value === "number" ? value.toFixed(2) : "0.00",
                    "Similarity",
                  ]}
                />
                <Line
                  type="stepAfter"
                  dataKey="score"
                  stroke="#10b981"
                  strokeWidth={3}
                  dot={{
                    r: 4,
                    fill: "#10b981",
                    strokeWidth: 2,
                    stroke: "#fff",
                  }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
