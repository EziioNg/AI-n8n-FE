"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import {
  FilePlus2,
  TrendingUp,
  Clock,
  CheckCircle2,
  Zap,
  ArrowUpRight,
  Gamepad2,
} from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import StatusBadge from "@/components/ui/StatusBadge";
import Button from "@/components/ui/Button";
import { isAuthenticated, logout } from "@/lib/api/auth.api";
import {
  getBriefs,
  getBriefStats,
  Brief,
  BriefStats,
} from "@/lib/api/briefs.api";

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

export default function Dashboard() {
  const router = useRouter();
  const [briefs, setBriefs] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [isClient, setIsClient] = useState(false);

  useEffect(() => {
    // Mark as client-side after hydration
    setIsClient(true);

    // Redirect to login if not authenticated
    if (!isAuthenticated()) {
      router.push("/login");
      return;
    }

    // Fetch briefs and stats
    const fetchData = async () => {
      try {
        setLoading(true);
        setError(null);
        const [briefsData, statsData] = await Promise.all([
          getBriefs(),
          getBriefStats(),
        ]);
        setBriefs(briefsData);
        setStats(statsData);
      } catch (err) {
        setError("Failed to load briefs. Please try again.");
        console.error("Error fetching briefs:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, [router]);

  // Don't render until client-side hydration is complete
  if (!isClient) {
    return null;
  }

  const statCards = [
    {
      label: "Total Briefs",
      value: stats?.totalBriefs ?? 0,
      icon: Gamepad2,
      gradient: "from-accent-purple to-accent-purple-light",
      change: "+2 this week",
    },
    {
      label: "In Progress",
      value: stats?.inProgress ?? 0,
      icon: Clock,
      gradient: "from-accent-blue to-accent-blue-dark",
      change: "Active now",
    },
    {
      label: "Completed",
      value: stats?.completed ?? 0,
      icon: CheckCircle2,
      gradient: "from-accent-success to-emerald-400",
      change: "All time",
    },
    {
      label: "Success Rate",
      value: `${stats?.successRate ?? 0}%`,
      icon: TrendingUp,
      gradient: "from-amber-400 to-accent-warning",
      change: "Last 30 days",
    },
  ];

  const handleLogout = async () => {
    try {
      await logout();
      router.push("/login");
    } catch (error) {
      console.log(error);
    }
  };

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Hero Section */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold font-heading tracking-tight mb-2">
            Welcome back
            <span className="gradient-text ml-2">Commander</span> 👋
          </h1>
          <p className="text-text-secondary text-base max-w-lg">
            Create AI-powered marketing content for your games. Submit a brief,
            and let our n8n workflows generate compelling copy in minutes.
          </p>
        </div>
        <div className="flex flex-row gap-4">
          <Button size="lg" onClick={handleLogout}>
            Logout
          </Button>
          <Link href="/create">
            <Button size="lg">
              <FilePlus2 className="w-5 h-5" />
              Create New Brief
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {statCards.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <GlassCard
              key={stat.label}
              className={`opacity-0 animate-fade-in-up stagger-${index + 1}`}
              glow
            >
              <div className="flex items-start justify-between mb-3">
                <div
                  className={`w-10 h-10 rounded-xl bg-linear-to-br ${stat.gradient} flex items-center justify-center shadow-lg`}
                >
                  <Icon className="w-5 h-5 text-white" />
                </div>
                <span className="text-[11px] text-text-muted font-medium">
                  {stat.change}
                </span>
              </div>
              <p className="text-2xl font-bold font-heading text-text-primary">
                {stat.value}
              </p>
              <p className="text-xs text-text-secondary mt-0.5">{stat.label}</p>
            </GlassCard>
          );
        })}
      </div>

      {/* Recent Briefs */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold font-heading text-text-primary">
            Recent Briefs
          </h2>
          <span className="text-xs text-text-muted">{briefs.length} total</span>
        </div>

        {loading ? (
          <GlassCard hover={false} className="p-8 text-center">
            <p className="text-sm text-text-secondary">Loading briefs...</p>
          </GlassCard>
        ) : error ? (
          <GlassCard hover={false} className="p-8 text-center">
            <p className="text-sm text-accent-error">{error}</p>
          </GlassCard>
        ) : briefs.length === 0 ? (
          <GlassCard hover={false} className="p-8 text-center">
            <p className="text-sm text-text-secondary">
              No briefs yet. Create your first brief to get started!
            </p>
          </GlassCard>
        ) : (
          <GlassCard hover={false} className="p-0 overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-border-glass">
                    <th className="text-left py-3.5 px-5 text-xs font-semibold text-text-muted uppercase tracking-wider">
                      Game
                    </th>
                    <th className="text-left py-3.5 px-5 text-xs font-semibold text-text-muted uppercase tracking-wider">
                      Genre
                    </th>
                    <th className="text-left py-3.5 px-5 text-xs font-semibold text-text-muted uppercase tracking-wider">
                      Campaign
                    </th>
                    <th className="text-left py-3.5 px-5 text-xs font-semibold text-text-muted uppercase tracking-wider">
                      Platforms
                    </th>
                    <th className="text-left py-3.5 px-5 text-xs font-semibold text-text-muted uppercase tracking-wider">
                      Status
                    </th>
                    <th className="text-left py-3.5 px-5 text-xs font-semibold text-text-muted uppercase tracking-wider">
                      Date
                    </th>
                    <th className="text-right py-3.5 px-5 text-xs font-semibold text-text-muted uppercase tracking-wider">
                      Action
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border-glass">
                  {briefs.map((brief, index) => (
                    <tr
                      key={brief.id}
                      className={`hover:bg-bg-glass-hover transition-colors group opacity-0 animate-fade-in-up`}
                      style={{ animationDelay: `${0.1 + index * 0.05}s` }}
                    >
                      <td className="py-3.5 px-5">
                        <div className="flex items-center gap-3">
                          <div className="w-8 h-8 rounded-lg bg-linear-to-br from-accent-purple/20 to-accent-blue/20 flex items-center justify-center">
                            <Gamepad2 className="w-4 h-4 text-accent-purple-light" />
                          </div>
                          <span className="text-sm font-medium text-text-primary">
                            {brief.gameName}
                          </span>
                        </div>
                      </td>
                      <td className="py-3.5 px-5 text-sm text-text-secondary">
                        {brief.genre}
                      </td>
                      <td className="py-3.5 px-5 text-sm text-text-secondary">
                        {brief.campaignType}
                      </td>
                      <td className="py-3.5 px-5">
                        <div className="flex gap-1 flex-wrap">
                          {brief.platforms.map((p) => (
                            <span
                              key={p}
                              className="text-[10px] px-2 py-0.5 rounded-full bg-bg-glass border border-border-glass text-text-muted font-medium"
                            >
                              {p}
                            </span>
                          ))}
                        </div>
                      </td>
                      <td className="py-3.5 px-5">
                        <StatusBadge status={brief.status} />
                      </td>
                      <td className="py-3.5 px-5 text-sm text-text-muted">
                        {formatDate(brief.createdAt)}
                      </td>
                      <td className="py-3.5 px-5 text-right">
                        {brief.status === "completed" ? (
                          <Link href={`/result/${brief.id}`}>
                            <span className="inline-flex items-center gap-1 text-xs text-accent-purple-light hover:text-accent-purple transition-colors font-medium cursor-pointer group-hover:underline">
                              View
                              <ArrowUpRight className="w-3 h-3" />
                            </span>
                          </Link>
                        ) : (
                          <span className="text-xs text-text-muted">—</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </GlassCard>
        )}
      </div>
    </div>
  );
}
