"use client";

import { useState, use, useEffect } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Copy,
  Check,
  RefreshCw,
  Download,
  Megaphone,
  MessageSquare,
  FileText,
  Mail,
  Film,
  Gamepad2,
  Calendar,
  Tag,
  Monitor,
  Sparkles,
  AlertCircle,
} from "lucide-react";
import GlassCard from "@/components/ui/GlassCard";
import Button from "@/components/ui/Button";
import StatusBadge from "@/components/ui/StatusBadge";
import { getContent } from "@/lib/api/briefs.api";

const tabs = [
  { id: "adCopy", label: "Ad Copy", icon: Megaphone },
  { id: "socialPosts", label: "Social Posts", icon: MessageSquare },
  { id: "blogArticle", label: "Blog Article", icon: FileText },
  { id: "emailCopy", label: "Email", icon: Mail },
  { id: "videoScript", label: "Video Script", icon: Film },
];

function formatDate(dateString) {
  return new Date(dateString).toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });
}

function CopyButton({ text }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      onClick={handleCopy}
      className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-200 border
        ${
          copied
            ? "bg-accent-success/15 border-accent-success/30 text-accent-success"
            : "bg-bg-glass border-border-glass text-text-muted hover:text-text-secondary hover:border-border-glass-hover"
        }`}
    >
      {copied ? (
        <>
          <Check className="w-3 h-3" />
          Copied!
        </>
      ) : (
        <>
          <Copy className="w-3 h-3" />
          Copy
        </>
      )}
    </button>
  );
}

function EmptyTab({ title = "No content available" }) {
  return (
    <GlassCard className="py-16">
      <div className="flex flex-col items-center text-center">
        <FileText className="w-10 h-10 text-text-muted mb-4" />

        <h3 className="text-lg font-semibold text-text-primary">{title}</h3>

        <p className="mt-2 text-sm text-text-muted max-w-md">
          This content was not requested in the brief or hasn&apos;t been
          generated yet.
        </p>
      </div>
    </GlassCard>
  );
}

function AdCopyTab({ data }) {
  if (!data.length) {
    return <EmptyTab />;
  }

  return (
    <div className="space-y-4">
      {data.map((ad, index) => (
        <GlassCard
          key={index}
          className="opacity-0 animate-fade-in-up"
          style={{ animationDelay: `${index * 0.1}s` }}
        >
          <div className="flex items-start justify-between mb-3">
            <div>
              <span className="text-[10px] uppercase tracking-wider text-text-muted font-semibold">
                {ad.platform}
              </span>
              <h4 className="text-base font-bold font-heading text-text-primary mt-0.5">
                {ad.title}
              </h4>
            </div>
            <CopyButton text={`${ad.title}\n\n${ad.body}\n\n${ad.cta}`} />
          </div>
          <p className="text-sm text-text-secondary leading-relaxed mb-3">
            {ad.body}
          </p>
          <div className="flex items-center gap-2">
            <span className="text-[10px] text-text-muted uppercase tracking-wider">
              CTA:
            </span>
            <span className="text-xs font-semibold gradient-text">
              {ad.cta}
            </span>
          </div>
        </GlassCard>
      ))}
    </div>
  );
}

function SocialPostsTab({ data }) {
  const platformColors = {
    "Twitter/X": "from-sky-400 to-blue-500",
    Instagram: "from-pink-500 to-purple-500",
    LinkedIn: "from-blue-600 to-blue-700",
    Facebook: "from-blue-500 to-blue-600",
    TikTok: "from-pink-500 to-cyan-400",
  };

  if (!data.length) {
    return <EmptyTab />;
  }

  return (
    <div className="space-y-4">
      {data.map((post, index) => (
        <GlassCard
          key={index}
          className="opacity-0 animate-fade-in-up"
          style={{ animationDelay: `${index * 0.1}s` }}
        >
          <div className="flex items-start justify-between mb-3">
            <div className="flex items-center gap-2">
              <div
                className={`w-7 h-7 rounded-lg bg-linear-to-br ${
                  platformColors[post.platform] || "from-gray-500 to-gray-600"
                } flex items-center justify-center`}
              >
                <MessageSquare className="w-3.5 h-3.5 text-white" />
              </div>
              <span className="text-sm font-semibold text-text-primary">
                {post.platform}
              </span>
            </div>
            <CopyButton text={post.content} />
          </div>
          <div className="bg-bg-glass rounded-xl p-4 border border-border-glass">
            <p className="text-sm text-text-secondary leading-relaxed whitespace-pre-line">
              {post.content}
            </p>
          </div>
        </GlassCard>
      ))}
    </div>
  );
}

function BlogArticleTab({ data }) {
  if (!data) {
    return <EmptyTab />;
  }

  return (
    <div className="space-y-4 opacity-0 animate-fade-in-up">
      <GlassCard>
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-lg font-bold font-heading text-text-primary">
              {data.title}
            </h3>
            <p className="text-sm text-accent-purple-light mt-1 italic">
              {data.excerpt}
            </p>
          </div>
          <CopyButton
            text={`${data.title}\n\n${data.excerpt}\n\n${data.body}`}
          />
        </div>
        <div className="border-t border-border-glass pt-4">
          <div className="prose prose-sm prose-invert max-w-none">
            {data.body.split("\n\n").map((paragraph, i) => {
              if (paragraph.startsWith("## ")) {
                return (
                  <h3
                    key={i}
                    className="text-base font-bold font-heading text-text-primary mt-6 mb-2"
                  >
                    {paragraph.replace("## ", "")}
                  </h3>
                );
              }
              if (paragraph.startsWith("- ")) {
                return (
                  <ul key={i} className="space-y-1 my-3">
                    {paragraph.split("\n").map((item, j) => (
                      <li
                        key={j}
                        className="text-sm text-text-secondary leading-relaxed pl-1"
                      >
                        {item.replace("- ", "• ")}
                      </li>
                    ))}
                  </ul>
                );
              }
              return (
                <p
                  key={i}
                  className="text-sm text-text-secondary leading-relaxed mb-3"
                >
                  {paragraph}
                </p>
              );
            })}
          </div>
        </div>
      </GlassCard>
    </div>
  );
}

function EmailTab({ data }) {
  if (!data) {
    return <EmptyTab />;
  }

  return (
    <div className="space-y-4 opacity-0 animate-fade-in-up">
      <GlassCard>
        <div className="flex items-start justify-between mb-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-text-muted uppercase tracking-wider">
                Subject:
              </span>
              <span className="text-sm font-semibold text-text-primary">
                {data.subject}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <span className="text-[10px] text-text-muted uppercase tracking-wider">
                Preview:
              </span>
              <span className="text-xs text-text-secondary">
                {data.preview}
              </span>
            </div>
          </div>
          <CopyButton text={`Subject: ${data.subject}\n\n${data.body}`} />
        </div>
        <div className="bg-bg-glass rounded-xl p-6 border border-border-glass mt-4">
          <div className="whitespace-pre-line text-sm text-text-secondary leading-relaxed">
            {data.body}
          </div>
        </div>
      </GlassCard>
    </div>
  );
}

function VideoScriptTab({ data }) {
  if (!data) {
    return <EmptyTab />;
  }

  return (
    <div className="space-y-4 opacity-0 animate-fade-in-up">
      <GlassCard>
        <div className="flex items-start justify-between mb-4">
          <div>
            <h3 className="text-base font-bold font-heading text-text-primary">
              {data.title}
            </h3>
            <span className="text-xs text-text-muted">
              Duration: {data.duration}
            </span>
          </div>
          <CopyButton
            text={`${data.title}\nDuration: ${data.duration}\n\n${data.script}`}
          />
        </div>
        <div className="bg-bg-glass rounded-xl p-5 border border-border-glass">
          <pre className="whitespace-pre-wrap text-sm text-text-secondary leading-relaxed font-sans">
            {data.script}
          </pre>
        </div>
      </GlassCard>
    </div>
  );
}

export default function ResultDetail({ params }) {
  const { id } = use(params);
  const router = useRouter();
  const [activeTab, setActiveTab] = useState("adCopy");
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    // console.log("Result page mounted, fetching content for briefId:", id);
    const fetchContent = async () => {
      try {
        // console.log("API call: GET /content/", id);
        const data = await getContent(id);
        // console.log("API response received:", data);
        setResult(data);
        setLoading(false);
      } catch (err) {
        // console.error("API error:", err);
        setError(err.message || "Failed to load content");
        setLoading(false);
      }
    };

    fetchContent();
  }, [id]);

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] animate-fade-in">
        <GlassCard className="text-center max-w-md">
          <div className="flex flex-col items-center gap-4">
            <RefreshCw className="w-8 h-8 text-accent-purple animate-spin" />
            <h2 className="text-lg font-bold font-heading text-text-primary">
              Loading Content
            </h2>
            <p className="text-sm text-text-secondary">
              Fetching your generated content...
            </p>
          </div>
        </GlassCard>
      </div>
    );
  }

  if (error || !result) {
    return (
      <div className="flex items-center justify-center min-h-[60vh] animate-fade-in">
        <GlassCard className="text-center max-w-md">
          <div className="relative w-16 h-16 mx-auto mb-6">
            <div className="absolute inset-0 rounded-2xl bg-linear-to-br from-accent-error to-red-600 opacity-20 animate-pulse-glow blur-xl" />
            <div className="relative w-16 h-16 rounded-2xl bg-linear-to-br from-accent-error to-red-600 flex items-center justify-center shadow-2xl shadow-accent-error/30">
              <AlertCircle className="w-8 h-8 text-white" />
            </div>
          </div>
          <h2 className="text-lg font-bold font-heading text-text-primary mb-2">
            Content Not Found
          </h2>
          <p className="text-sm text-text-secondary mb-4">
            {error ||
              "This brief result doesn't exist or is still being processed."}
          </p>
          <Link href="/">
            <Button variant="secondary">
              <ArrowLeft className="w-4 h-4" />
              Back to Dashboard
            </Button>
          </Link>
        </GlassCard>
      </div>
    );
  }

  const content = result.content;

  // const renderTabContent = () => {
  //   switch (activeTab) {
  //     case "adCopy":
  //       return <AdCopyTab data={content.adCopy} />;
  //     case "socialPosts":
  //       return <SocialPostsTab data={content.socialPosts} />;
  //     case "blogArticle":
  //       return <BlogArticleTab data={content.blogArticle} />;
  //     case "emailCopy":
  //       return <EmailTab data={content.emailCopy} />;
  //     case "videoScript":
  //       return <VideoScriptTab data={content.videoScript} />;
  //     default:
  //       return null;
  //   }
  // };

  const renderTabContent = () => {
    switch (activeTab) {
      case "adCopy":
        return hasContent(content.adCopy) ? (
          <AdCopyTab data={content.adCopy} />
        ) : (
          <EmptyTab />
        );

      case "socialPosts":
        return hasContent(content.socialPosts) ? (
          <SocialPostsTab data={content.socialPosts} />
        ) : (
          <EmptyTab />
        );

      case "blogArticle":
        return hasContent(content.blogArticle) ? (
          <BlogArticleTab data={content.blogArticle} />
        ) : (
          <EmptyTab />
        );

      case "emailCopy":
        return hasContent(content.emailCopy) ? (
          <EmailTab data={content.emailCopy} />
        ) : (
          <EmptyTab />
        );

      case "videoScript":
        return hasContent(content.videoScript) ? (
          <VideoScriptTab data={content.videoScript} />
        ) : (
          <EmptyTab />
        );

      default:
        return <EmptyTab />;
    }
  };

  const hasContent = (data) => {
    if (data == null) return false;

    if (Array.isArray(data)) {
      return data.length > 0;
    }

    if (typeof data === "object") {
      return Object.keys(data).length > 0;
    }

    return true;
  };

  const handleExportJson = () => {
    if (!result || !result.content) return;

    const exportData = {
      metadata: {
        exportedAt: new Date().toISOString(),
        formatVersion: "1.0",
      },
      brief: {
        id: result.id,
        briefId: result.briefId,
        gameName: result.gameName,
        genre: result.genre,
        platforms: result.platforms,
        status: result.status,
        createdAt: result.createdAt,
        campaignType: result.campaignType,
        completedAt: result.completedAt,
      },
      content: {
        adCopy: result.content.adCopy || [],
        socialPosts: result.content.socialPosts || [],
        blogArticle: result.content.blogArticle || null,
        emailCopy: result.content.emailCopy || null,
        videoScript: result.content.videoScript || null,
      },
    };

    const jsonString = JSON.stringify(exportData, null, 2);
    const blob = new Blob([jsonString], { type: "application/json" });
    const url = URL.createObjectURL(blob);

    const sanitizedGameName = result.gameName
      .toLowerCase()
      .replace(/[^a-z0-9]/g, "-")
      .replace(/-+/g, "-")
      .replace(/^-|-$/g, "");
    const filename = sanitizedGameName
      ? `${sanitizedGameName}-content.json`
      : "game-content.json";

    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="animate-fade-in space-y-6">
      {/* Header */}
      <div>
        <Link
          href="/"
          className="inline-flex items-center gap-1.5 text-xs text-text-muted hover:text-text-secondary transition-colors mb-4"
        >
          <ArrowLeft className="w-3.5 h-3.5" />
          Back to Dashboard
        </Link>

        <GlassCard
          hover={false}
          className="opacity-0 animate-fade-in-up stagger-1"
        >
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 rounded-2xl bg-linear-to-br from-accent-purple to-accent-blue flex items-center justify-center shadow-xl shadow-accent-purple/20">
                <Gamepad2 className="w-7 h-7 text-white" />
              </div>
              <div>
                <div className="flex items-center gap-3 mb-1">
                  <h1 className="text-xl font-bold font-heading text-text-primary">
                    {result.gameName}
                  </h1>
                  <StatusBadge status={result.status} />
                </div>
                <div className="flex items-center gap-4 text-xs text-text-muted">
                  <span className="flex items-center gap-1">
                    <Tag className="w-3 h-3" />
                    {result.genre}
                  </span>
                  <span className="flex items-center gap-1">
                    <Monitor className="w-3 h-3" />
                    {result.platforms.join(", ")}
                  </span>
                  <span className="flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    {formatDate(result.createdAt)}
                  </span>
                  <span className="flex items-center gap-1">
                    <Sparkles className="w-3 h-3" />
                    {result.campaignType}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex items-center gap-2">
              <Button variant="secondary" size="sm" onClick={handleExportJson}>
                <Download className="w-3.5 h-3.5" />
                Export
              </Button>
            </div>
          </div>
        </GlassCard>
      </div>

      {/* Tabs */}
      <div className="opacity-0 animate-fade-in-up stagger-2">
        <div className="flex items-center gap-1 p-1 glass rounded-xl w-fit">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2 px-4 py-2 rounded-lg text-xs font-medium transition-all duration-200
                  ${
                    isActive
                      ? "bg-linear-to-r from-accent-purple/20 to-accent-purple-light/10 text-text-primary shadow-sm"
                      : "text-text-muted hover:text-text-secondary"
                  }`}
              >
                <Icon
                  className={`w-3.5 h-3.5 ${isActive ? "text-accent-purple-light" : ""}`}
                />
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Tab Content */}
      <div className="opacity-0 animate-fade-in-up stagger-3" key={activeTab}>
        {renderTabContent()}
      </div>
    </div>
  );
}
