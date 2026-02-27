import RecommendationDashboard from "@/components/analytics/RecommendationDashboard";
import { Metadata } from "next";
import { getRecommendationAnalytics } from "@/actions/analytics";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "Recommendation Analytics | Soshi",
  description:
    "Detailed performance metrics for Soshi's recommendation engine.",
};

export default async function RecommendationAnalyticsPage() {
  const data = await getRecommendationAnalytics();

  return (
    <div className="min-h-screen bg-slate-50 dark:bg-black">
      <RecommendationDashboard data={data} />
    </div>
  );
}
