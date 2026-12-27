"use client";

import React, { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  CreditCard,
  Download,
  ExternalLink,
  Eye,
  History,
  Image as ImageIcon,
  Inbox,
  Lock,
  LogOut,
  MapPin,
  Monitor,
  Plus,
  RefreshCw,
  Save,
  Send,
  Smartphone,
  Sparkles,
  Trash2,
  Upload,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import type {
  CateringInquiry,
  ContactInquiry,
  HiringApplication,
  MenuCategory,
  MenuItem,
  PrivateEventInquiry,
  PromotionItem,
  SiteContent,
  VerifiedReview,
} from "@/lib/types";
import { ImagePickerField } from "./ImagePickerField";
import { CustomersCrmTab } from "./CustomersCrmTab";
import { CateringOrdersTab } from "./CateringOrdersTab";

function syncLocationMenuPrice(
  menuItems: SiteContent["menuItems"],
  itemId: string,
  locationSlug: string,
  price: number
): SiteContent["menuItems"] {
  return menuItems.map((item) =>
    item.id === itemId
      ? {
          ...item,
          basePrice: locationSlug === "times-square" ? price : item.basePrice,
          locationPrices: {
            ...(item.locationPrices || {}),
            [locationSlug]: price,
          },
        }
      : item
  );
}

type TabId =
  | "brand"
  | "locations"
  | "menu"
  | "promotions"
  | "catering-social"
  | "catering-orders"
  | "media"
  | "inquiries"
  | "customers"
  | "history";

interface AuthStatus {
  authenticated: boolean;
  isDefaultDevPassword: boolean;
  productionConfigured: boolean;
  emailNotificationsConfigured: boolean;
  isEphemeralServerless?: boolean;
}

interface SnapshotSummary {
  id: string;
  createdAt: string;
  note: string;
  version: number;
}

interface UploadedFileSummary {
  filename: string;
  url: string;
  sizeBytes: number;
  uploadedAt: string;
  isBuiltIn?: boolean;
}

export function AdminDashboardClient({
  initialAuth,
}: {
  initialAuth: AuthStatus;
}) {
  const [auth, setAuth] = useState<AuthStatus>(initialAuth);
  const [password, setPassword] = useState("");
  const [loginError, setLoginError] = useState("");
  const [loggingIn, setLoggingIn] = useState(false);

  const [draft, setDraft] = useState<SiteContent | null>(null);
  const [published, setPublished] = useState<SiteContent | null>(null);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [statusMessage, setStatusMessage] = useState<string>("");
  const [dirty, setDirty] = useState(false);

  const [activeTab, setActiveTab] = useState<TabId>("brand");
  const [selectedLocSlug, setSelectedLocSlug] = useState("times-square");
  const [showPreview, setShowPreview] = useState(true);
  const [previewDevice, setPreviewDevice] = useState<"desktop" | "mobile">(
    "desktop"
  );
  const [previewRoute, setPreviewRoute] = useState("/");
  const [previewKey, setPreviewKey] = useState(1);

  const [uploads, setUploads] = useState<UploadedFileSummary[]>([]);
  const [snapshots, setSnapshots] = useState<SnapshotSummary[]>([]);
  const [inquiries, setInquiries] = useState<CateringInquiry[]>([]);
  const [privateEvents, setPrivateEvents] = useState<PrivateEventInquiry[]>([]);
  const [hiringApps, setHiringApps] = useState<HiringApplication[]>([]);
  const [contactMsgs, setContactMsgs] = useState<ContactInquiry[]>([]);
  const [publishNote, setPublishNote] = useState("");

  const loadWorkspace = useCallback(async () => {
    setLoading(true);
    try {
      const [
        contentRes,
        uploadsRes,
        historyRes,
        inquiriesRes,
        privateRes,
        hiringRes,
        contactRes,
      ] = await Promise.all([
        fetch("/api/cms/content"),
        fetch("/api/cms/upload"),
        fetch("/api/cms/history"),
        fetch("/api/catering-inquiry"),
        fetch("/api/private-event-inquiry"),
        fetch("/api/hiring-application"),
        fetch("/api/contact"),
      ]);

      if (contentRes.ok) {
        const cData = (await contentRes.json()) as {
          draft: SiteContent;
          published: SiteContent;
        };
        setDraft(cData.draft);
        setPublished(cData.published);
        setDirty(false);
      }
      if (uploadsRes.ok) {
        const uData = (await uploadsRes.json()) as {
          files: UploadedFileSummary[];
        };
        setUploads(uData.files);
      }
      if (historyRes.ok) {
        const hData = (await historyRes.json()) as {
          snapshots: SnapshotSummary[];
        };
        setSnapshots(hData.snapshots);
      }
      if (inquiriesRes.ok) {
        const iData = (await inquiriesRes.json()) as {
          inquiries: CateringInquiry[];
        };
        setInquiries(iData.inquiries);
      }
      if (privateRes.ok) {
        const pData = (await privateRes.json()) as {
          inquiries: PrivateEventInquiry[];
        };
        setPrivateEvents(pData.inquiries);
      }
      if (hiringRes.ok) {
        const haData = (await hiringRes.json()) as {
          applications: HiringApplication[];
        };
        setHiringApps(haData.applications);
      }
      if (contactRes.ok) {
        const cmData = (await contactRes.json()) as {
          inquiries: ContactInquiry[];
        };
        setContactMsgs(cmData.inquiries);
      }
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (auth.authenticated) {
      loadWorkspace();
    }
  }, [auth.authenticated, loadWorkspace]);

  const updateDraft = (updater: (prev: SiteContent) => SiteContent) => {
    setDraft((prev) => {
      if (!prev) return prev;
      setDirty(true);
      return updater(prev);
    });
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoggingIn(true);
    setLoginError("");
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ password }),
      });
      if (!res.ok) {
        setLoginError("Incorrect password. Please try again.");
      } else {
        const statusRes = await fetch("/api/auth/status");
        const statusData = (await statusRes.json()) as AuthStatus;
        setAuth(statusData);
        setPassword("");
      }
    } catch {
      setLoginError("Unable to sign in right now.");
    } finally {
      setLoggingIn(false);
    }
  };

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setAuth((prev) => ({ ...prev, authenticated: false }));
    setDraft(null);
  };

  const handleSaveDraft = async (): Promise<boolean> => {
    if (!draft) return false;
    setSaving(true);
    setStatusMessage("");
    try {
      const res = await fetch("/api/cms/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ content: draft }),
      });
      if (!res.ok) {
        setStatusMessage("Error saving draft.");
        return false;
      }
      const data = (await res.json()) as { draft: SiteContent };
      setDraft(data.draft);
      setDirty(false);
      setPreviewKey((k) => k + 1);
      setStatusMessage("Draft saved. Preview refreshed.");
      return true;
    } catch {
      setStatusMessage("Network error while saving draft.");
      return false;
    } finally {
      setSaving(false);
    }
  };

  const handlePublish = async () => {
    if (!draft) return;
    if (dirty) {
      const savedOk = await handleSaveDraft();
      if (!savedOk) return;
    }
    setPublishing(true);
    setStatusMessage("");
    try {
      const res = await fetch("/api/cms/publish", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          note: publishNote || "Published from Admin CMS",
          content: draft,
        }),
      });
      if (!res.ok) {
        setStatusMessage("Error publishing updates.");
        return;
      }
      const data = (await res.json()) as { published: SiteContent };
      setPublished(data.published);
      setDraft(data.published);
      setDirty(false);
      setPublishNote("");
      setPreviewKey((k) => k + 1);
      const histRes = await fetch("/api/cms/history");
      if (histRes.ok) {
        const hData = (await histRes.json()) as {
          snapshots: SnapshotSummary[];
        };
        setSnapshots(hData.snapshots);
      }
      setStatusMessage(
        `Published live (Version ${data.published.version}). Backup snapshot created.`
      );
    } catch {
      setStatusMessage("Network error while publishing.");
    } finally {
      setPublishing(false);
    }
  };

  const handleRestoreSnapshot = async (snapshotId: string) => {
    const res = await fetch("/api/cms/history", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ snapshotId }),
    });
    if (res.ok) {
      const data = (await res.json()) as { draft: SiteContent };
      setDraft(data.draft);
      setDirty(false);
      setPreviewKey((k) => k + 1);
      setStatusMessage(
        "Snapshot restored to Draft. Preview it, then click Publish Live when ready."
      );
    }
  };

  const handleImportBackup = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const text = await file.text();
      const res = await fetch("/api/cms/backup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: text,
      });
      if (res.ok) {
        const data = (await res.json()) as { draft: SiteContent };
        setDraft(data.draft);
        setDirty(false);
        setPreviewKey((k) => k + 1);
        setStatusMessage(
          "Backup imported into Draft. Review the preview before publishing live."
        );
      } else {
        setStatusMessage("Invalid backup JSON file.");
      }
    } catch {
      setStatusMessage("Could not read backup file.");
    } finally {
      e.target.value = "";
    }
  };

  // Login screen
  if (!auth.authenticated) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF7F2] px-4 py-12">
        <div className="w-full max-w-md border border-[#D8CFC0] bg-white p-8 shadow-sm">
          <div className="flex items-center gap-3">
            <img
              src="/assets/brand/logo.png"
              alt="Emperor Dumpling Logo"
              className="h-12 w-12 shrink-0 rounded-full object-contain"
            />
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-[0.18em] text-[#8B1E1E]">
                Emperor Dumpling
              </p>
              <h1 className="font-serif-display text-2xl font-semibold text-[#1C1917]">
                Website Manager Sign In
              </h1>
            </div>
          </div>

          {auth.isDefaultDevPassword && (
            <div className="mt-5 border border-[#B88E44] bg-[#FAF3E3] p-3.5 text-xs text-[#7C591A]">
              <strong>Local Development Mode:</strong> No{" "}
              <code>ADMIN_PASSWORD</code> environment variable is set yet, so
              the temporary local password is{" "}
              <code>emperor-admin-local</code>. Set{" "}
              <code>ADMIN_PASSWORD</code> and <code>SESSION_SECRET</code> before
              launching live.
            </div>
          )}

          <form onSubmit={handleLogin} className="mt-6 space-y-4">
            <div>
              <label
                htmlFor="admin-password"
                className="block text-xs font-semibold uppercase tracking-wider text-[#1C1917]"
              >
                Manager Password
              </label>
              <input
                id="admin-password"
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="focus-ring mt-1.5 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3.5 py-2.5 text-sm text-[#1C1917]"
              />
            </div>
            {loginError && (
              <p className="text-xs font-medium text-[#8B1E1E]">{loginError}</p>
            )}
            <button
              type="submit"
              disabled={loggingIn}
              className="w-full bg-[#8B1E1E] py-3 text-xs font-semibold uppercase tracking-[0.16em] text-white transition hover:bg-[#6C1414] disabled:opacity-60"
            >
              {loggingIn ? "Signing In..." : "Open Content Dashboard"}
            </button>
          </form>

          <div className="mt-6 border-t border-[#EFE8DC] pt-4 text-center text-xs text-[#78716C]">
            <Link href="/" className="underline hover:text-[#1C1917]">
              Return to Public Website
            </Link>
          </div>
        </div>
      </div>
    );
  }

  if (loading || !draft) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#FAF7F2] text-sm text-[#57534E]">
        Loading Emperor Dumpling CMS...
      </div>
    );
  }

  const activeLocation =
    draft.locations.find((l) => l.slug === selectedLocSlug) ||
    draft.locations[0];

  const previewUrl = `/api/cms/preview?path=${encodeURIComponent(
    previewRoute
  )}&v=${previewKey}`;

  const tabs: Array<{ id: TabId; label: string; icon: React.ReactNode }> = [
    {
      id: "brand",
      label: "Brand & Homepage",
      icon: <Sparkles className="h-4 w-4" />,
    },
    {
      id: "locations",
      label: "Locations (5)",
      icon: <MapPin className="h-4 w-4" />,
    },
    {
      id: "menu",
      label: "Menu & Pricing",
      icon: <UtensilsCrossed className="h-4 w-4" />,
    },
    {
      id: "promotions",
      label: "Promotions",
      icon: <Sparkles className="h-4 w-4" />,
    },
    {
      id: "catering-social",
      label: "Catering, Social & Reviews",
      icon: <Send className="h-4 w-4" />,
    },
    ...(process.env.NEXT_PUBLIC_ENABLE_STRIPE_CATERING === "true"
      ? [
          {
            id: "catering-orders" as TabId,
            label: "Stripe Orders",
            icon: <CreditCard className="h-4 w-4" />,
          },
        ]
      : []),
    {
      id: "media",
      label: `Media (${uploads.length})`,
      icon: <ImageIcon className="h-4 w-4" />,
    },
    {
      id: "inquiries",
      label: `Inbox (${
        inquiries.length +
        privateEvents.length +
        hiringApps.length +
        contactMsgs.length
      })`,
      icon: <Inbox className="h-4 w-4" />,
    },
    {
      id: "customers",
      label: "Customers (CSV)",
      icon: <Users className="h-4 w-4" />,
    },
    {
      id: "history",
      label: "History & Backup",
      icon: <History className="h-4 w-4" />,
    },
  ];

  return (
    <div className="min-h-screen bg-[#F5F0E7] text-[#1C1917]">
      {/* Top CMS Bar */}
      <header className="sticky top-0 z-40 border-b border-[#D8CFC0] bg-[#1C1917] px-4 py-3 text-white sm:px-6">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <img
              src={draft.settings.logoUrl || "/assets/brand/logo.png"}
              alt={draft.settings.logoAlt || "Emperor Dumpling"}
              className="h-10 w-10 shrink-0 rounded-full object-contain"
            />
            <div>
              <h1 className="text-sm font-semibold tracking-wide">
                Emperor Dumpling · Website Manager
              </h1>
              <p className="text-[11px] text-[#A8A29E]">
                Live Version v{published?.version || 1} ·{" "}
                {dirty ? (
                  <span className="text-[#F5B041]">Unsaved draft edits</span>
                ) : (
                  <span className="text-[#82E0AA]">Draft saved</span>
                )}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setShowPreview((p) => !p)}
              className="inline-flex items-center gap-1.5 border border-[#44403C] bg-[#292524] px-3 py-2 text-xs font-medium text-[#E7E0D6] hover:border-[#B88E44]"
            >
              <Eye className="h-3.5 w-3.5" />
              {showPreview ? "Hide Preview" : "Show Preview"}
            </button>

            <button
              type="button"
              onClick={handleSaveDraft}
              disabled={saving}
              className="inline-flex items-center gap-1.5 border border-[#B88E44] bg-transparent px-3.5 py-2 text-xs font-semibold text-[#FAF3E3] hover:bg-[#B88E44] hover:text-[#1C1917] disabled:opacity-60"
            >
              <Save className="h-3.5 w-3.5" />
              {saving ? "Saving..." : "Save Draft"}
            </button>

            <button
              type="button"
              onClick={handlePublish}
              disabled={publishing}
              className="inline-flex items-center gap-1.5 bg-[#8B1E1E] px-4 py-2 text-xs font-semibold uppercase tracking-wider text-white hover:bg-[#A62626] disabled:opacity-60"
            >
              <Send className="h-3.5 w-3.5" />
              {publishing ? "Publishing..." : "Publish Live"}
            </button>

            <a
              href="/api/cms/preview?disable=1&path=/"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 border border-[#44403C] px-3 py-2 text-xs text-[#D6CFC5] hover:text-white"
            >
              View Live
              <ExternalLink className="h-3 w-3" />
            </a>

            <button
              type="button"
              onClick={handleLogout}
              title="Sign Out"
              className="inline-flex items-center gap-1 border border-[#44403C] px-2.5 py-2 text-xs text-[#D6CFC5] hover:text-white"
            >
              <LogOut className="h-3.5 w-3.5" />
            </button>
          </div>
        </div>

        {statusMessage && (
          <div className="mt-2 border-t border-[#2E2A27] pt-2 text-xs text-[#D4AF6A]">
            {statusMessage}
          </div>
        )}
      </header>

      <div className="flex flex-col lg:flex-row">
        {/* Sidebar Tabs */}
        <aside className="border-b border-[#D8CFC0] bg-white lg:min-h-[calc(100vh-64px)] lg:w-64 lg:shrink-0 lg:border-b-0 lg:border-r">
          <nav className="flex overflow-x-auto p-2 lg:flex-col lg:space-y-1 lg:p-3">
            {tabs.map((tab) => {
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex shrink-0 items-center gap-2.5 px-3 py-2.5 text-left text-xs font-semibold transition ${
                    active
                      ? "bg-[#8B1E1E] text-white"
                      : "text-[#44403C] hover:bg-[#FAF7F2] hover:text-[#1C1917]"
                  }`}
                >
                  {tab.icon}
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </nav>
        </aside>

        {/* Main Editor Workspace */}
        <main className="min-w-0 flex-1 p-4 sm:p-6">
          {(auth.isEphemeralServerless || !auth.productionConfigured) && (
            <div className="mb-6 space-y-3">
              {auth.isEphemeralServerless && (
                <div className="flex items-start gap-3 border border-[#8B1E1E]/40 bg-[#FDF2F2] p-4 text-sm text-[#7A1818]">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
                  <div>
                    <p className="font-semibold">
                      Database Not Connected Yet
                    </p>
                    <p className="mt-1 text-xs leading-relaxed">
                      Connect a PostgreSQL database (Vercel → Storage → Neon
                      Postgres) so edits published here update the live site
                      immediately and persist across deployments.
                    </p>
                  </div>
                </div>
              )}
              {!auth.productionConfigured && (
                <div className="flex items-start gap-3 border border-[#B88E44] bg-[#FAF3E3] p-4 text-sm text-[#6B4E16]">
                  <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0" />
                  <div>
                    <p className="font-semibold">
                      Admin Environment Setup Notice
                    </p>
                    <p className="mt-1 text-xs leading-relaxed">
                      Make sure <code>ADMIN_PASSWORD</code>,{" "}
                      <code>SESSION_SECRET</code>, <code>RESEND_API_KEY</code>,
                      and <code>CATERING_NOTIFICATION_EMAIL</code> are set in
                      your hosting dashboard environment settings.
                    </p>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* TAB: BRAND & HOMEPAGE */}
          {activeTab === "brand" && (
            <div className="space-y-6">
              <div className="border border-[#D8CFC0] bg-white p-6 space-y-5">
                <h2 className="font-serif-display text-2xl font-semibold">
                  Brand Identity, Logo & SEO
                </h2>
                <ImagePickerField
                  label="Official Brand Logo"
                  value={draft.settings.logoUrl}
                  onChange={(url) =>
                    updateDraft((d) => ({
                      ...d,
                      settings: { ...d.settings, logoUrl: url },
                    }))
                  }
                  uploadedFiles={uploads}
                  onUploaded={(f) =>
                    setUploads((u) => [
                      {
                        ...f,
                        sizeBytes: 0,
                        uploadedAt: new Date().toISOString(),
                      },
                      ...u,
                    ])
                  }
                  helperText="Upload your official PNG, SVG, or WebP logo."
                />
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider">
                      General Contact Email
                    </label>
                    <input
                      type="email"
                      value={draft.settings.generalEmail}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          settings: {
                            ...d.settings,
                            generalEmail: e.target.value,
                          },
                        }))
                      }
                      placeholder="e.g., hello@emperor-dumpling.com"
                      className="mt-1 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider">
                      Copyright Notice
                    </label>
                    <input
                      type="text"
                      value={draft.settings.copyrightText}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          settings: {
                            ...d.settings,
                            copyrightText: e.target.value,
                          },
                        }))
                      }
                      className="mt-1 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider">
                    Homepage SEO Title
                  </label>
                  <input
                    type="text"
                    value={draft.settings.defaultSeoTitle}
                    onChange={(e) =>
                      updateDraft((d) => ({
                        ...d,
                        settings: {
                          ...d.settings,
                          defaultSeoTitle: e.target.value,
                        },
                      }))
                    }
                    className="mt-1 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider">
                    Homepage SEO Meta Description
                  </label>
                  <textarea
                    rows={2}
                    value={draft.settings.defaultSeoDescription}
                    onChange={(e) =>
                      updateDraft((d) => ({
                        ...d,
                        settings: {
                          ...d.settings,
                          defaultSeoDescription: e.target.value,
                        },
                      }))
                    }
                    className="mt-1 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider">
                    Google Analytics 4 Measurement ID (e.g. G-XXXXXXXXXX)
                  </label>
                  <input
                    type="text"
                    placeholder="G-XXXXXXXXXX (optional)"
                    value={draft.settings.googleAnalyticsId || ""}
                    onChange={(e) =>
                      updateDraft((d) => ({
                        ...d,
                        settings: {
                          ...d.settings,
                          googleAnalyticsId: e.target.value,
                        },
                      }))
                    }
                    className="mt-1 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="border border-[#D8CFC0] bg-white p-6 space-y-5">
                <h2 className="font-serif-display text-2xl font-semibold">
                  Homepage Sections & Photography
                </h2>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider">
                    Hero Headline
                  </label>
                  <input
                    type="text"
                    value={draft.homepage.heroHeadline}
                    onChange={(e) =>
                      updateDraft((d) => ({
                        ...d,
                        homepage: {
                          ...d.homepage,
                          heroHeadline: e.target.value,
                        },
                      }))
                    }
                    className="mt-1 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider">
                    Hero Supporting Text
                  </label>
                  <textarea
                    rows={2}
                    value={draft.homepage.heroSubheadline}
                    onChange={(e) =>
                      updateDraft((d) => ({
                        ...d,
                        homepage: {
                          ...d.homepage,
                          heroSubheadline: e.target.value,
                        },
                      }))
                    }
                    className="mt-1 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm"
                  />
                </div>
                <ImagePickerField
                  label="Hero Food Photography"
                  value={draft.homepage.heroImageUrl}
                  onChange={(url) =>
                    updateDraft((d) => ({
                      ...d,
                      homepage: { ...d.homepage, heroImageUrl: url },
                    }))
                  }
                  uploadedFiles={uploads}
                  onUploaded={(f) =>
                    setUploads((u) => [
                      {
                        ...f,
                        sizeBytes: 0,
                        uploadedAt: new Date().toISOString(),
                      },
                      ...u,
                    ])
                  }
                />
                <ImagePickerField
                  label="Our Housemade Difference Photo"
                  value={draft.homepage.housemadeImageUrl}
                  onChange={(url) =>
                    updateDraft((d) => ({
                      ...d,
                      homepage: { ...d.homepage, housemadeImageUrl: url },
                    }))
                  }
                  uploadedFiles={uploads}
                  onUploaded={(f) =>
                    setUploads((u) => [
                      {
                        ...f,
                        sizeBytes: 0,
                        uploadedAt: new Date().toISOString(),
                      },
                      ...u,
                    ])
                  }
                />
                <ImagePickerField
                  label="Lunch Specials Section Photo"
                  value={draft.homepage.lunchImageUrl}
                  onChange={(url) =>
                    updateDraft((d) => ({
                      ...d,
                      homepage: { ...d.homepage, lunchImageUrl: url },
                    }))
                  }
                  uploadedFiles={uploads}
                  onUploaded={(f) =>
                    setUploads((u) => [
                      {
                        ...f,
                        sizeBytes: 0,
                        uploadedAt: new Date().toISOString(),
                      },
                      ...u,
                    ])
                  }
                />
                <ImagePickerField
                  label="Homepage Catering Photo"
                  value={draft.homepage.cateringImageUrl}
                  onChange={(url) =>
                    updateDraft((d) => ({
                      ...d,
                      homepage: { ...d.homepage, cateringImageUrl: url },
                    }))
                  }
                  uploadedFiles={uploads}
                  onUploaded={(f) =>
                    setUploads((u) => [
                      {
                        ...f,
                        sizeBytes: 0,
                        uploadedAt: new Date().toISOString(),
                      },
                      ...u,
                    ])
                  }
                />
              </div>
            </div>
          )}

          {/* TAB: LOCATIONS (STRICTLY ISOLATED PER LOCATION) */}
          {activeTab === "locations" && (
            <div className="space-y-6">
              <div className="flex flex-wrap gap-2">
                {draft.locations.map((loc) => (
                  <button
                    key={loc.slug}
                    type="button"
                    onClick={() => setSelectedLocSlug(loc.slug)}
                    className={`px-4 py-2 text-xs font-semibold ${
                      loc.slug === activeLocation.slug
                        ? "bg-[#1C1917] text-white"
                        : "border border-[#D8CFC0] bg-white text-[#44403C]"
                    }`}
                  >
                    {loc.name}
                  </button>
                ))}
              </div>

              <div className="border border-[#D8CFC0] bg-white p-6 space-y-5">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#EFE8DC] pb-3">
                  <div>
                    <h2 className="font-serif-display text-2xl font-semibold">
                      {activeLocation.name} Settings
                    </h2>
                    <p className="text-xs text-[#78716C]">
                      Changes here only affect {activeLocation.name} (/locations/
                      {activeLocation.slug}).
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() =>
                      setPreviewRoute(`/locations/${activeLocation.slug}`)
                    }
                    className="text-xs font-semibold text-[#8B1E1E] underline"
                  >
                    Preview This Location Page
                  </button>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider">
                      Street Address
                    </label>
                    <input
                      type="text"
                      value={activeLocation.address}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          locations: d.locations.map((l) =>
                            l.slug === activeLocation.slug
                              ? { ...l, address: e.target.value }
                              : l
                          ),
                        }))
                      }
                      className="mt-1 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider">
                      ZIP Code (Optional)
                    </label>
                    <input
                      type="text"
                      value={activeLocation.zipCode}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          locations: d.locations.map((l) =>
                            l.slug === activeLocation.slug
                              ? { ...l, zipCode: e.target.value }
                              : l
                          ),
                        }))
                      }
                      placeholder="e.g., 10036"
                      className="mt-1 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider">
                      Operating Hours
                    </label>
                    <input
                      type="text"
                      value={activeLocation.hours}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          locations: d.locations.map((l) =>
                            l.slug === activeLocation.slug
                              ? { ...l, hours: e.target.value }
                              : l
                          ),
                        }))
                      }
                      placeholder="e.g., Daily 11:00 AM – 10:00 PM"
                      className="mt-1 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider">
                      Holiday Hours Override
                    </label>
                    <input
                      type="text"
                      value={activeLocation.holidayHours}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          locations: d.locations.map((l) =>
                            l.slug === activeLocation.slug
                              ? { ...l, holidayHours: e.target.value }
                              : l
                          ),
                        }))
                      }
                      placeholder="Optional holiday schedule"
                      className="mt-1 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider">
                      Phone Number
                    </label>
                    <input
                      type="text"
                      value={activeLocation.phone}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          locations: d.locations.map((l) =>
                            l.slug === activeLocation.slug
                              ? { ...l, phone: e.target.value }
                              : l
                          ),
                        }))
                      }
                      placeholder="(212) 000-0000"
                      className="mt-1 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider">
                      Store Email Address
                    </label>
                    <input
                      type="email"
                      value={activeLocation.email}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          locations: d.locations.map((l) =>
                            l.slug === activeLocation.slug
                              ? { ...l, email: e.target.value }
                              : l
                          ),
                        }))
                      }
                      placeholder="store@emperor-dumpling.com"
                      className="mt-1 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider">
                      2nd Catering Notification Email
                    </label>
                    <input
                      type="email"
                      value={activeLocation.secondaryEmail || ""}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          locations: d.locations.map((l) =>
                            l.slug === activeLocation.slug
                              ? { ...l, secondaryEmail: e.target.value }
                              : l
                          ),
                        }))
                      }
                      placeholder="owner-or-manager@emperor-dumpling.com"
                      className="mt-1 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider">
                    Online Ordering Link (Toast / FrontEats)
                  </label>
                  <input
                    type="url"
                    value={activeLocation.orderingUrl}
                    onChange={(e) =>
                      updateDraft((d) => ({
                        ...d,
                        locations: d.locations.map((l) =>
                          l.slug === activeLocation.slug
                            ? { ...l, orderingUrl: e.target.value }
                            : l
                        ),
                      }))
                    }
                    className="mt-1 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm"
                  />
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider">
                      Location Catering Link (Optional)
                    </label>
                    <input
                      type="url"
                      value={activeLocation.cateringUrl}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          locations: d.locations.map((l) =>
                            l.slug === activeLocation.slug
                              ? { ...l, cateringUrl: e.target.value }
                              : l
                          ),
                        }))
                      }
                      className="mt-1 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider">
                      Google Maps Directions URL
                    </label>
                    <input
                      type="url"
                      value={activeLocation.mapsDirectionsUrl}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          locations: d.locations.map((l) =>
                            l.slug === activeLocation.slug
                              ? { ...l, mapsDirectionsUrl: e.target.value }
                              : l
                          ),
                        }))
                      }
                      className="mt-1 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm"
                    />
                  </div>
                  <div className="sm:col-span-2">
                    <label className="block text-xs font-semibold uppercase tracking-wider">
                      Google Review Page Link (e.g., Google Business / g.page review URL)
                    </label>
                    <input
                      type="url"
                      value={activeLocation.googleReviewUrl || ""}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          locations: d.locations.map((l) =>
                            l.slug === activeLocation.slug
                              ? { ...l, googleReviewUrl: e.target.value }
                              : l
                          ),
                        }))
                      }
                      className="mt-1 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm"
                    />
                  </div>
                </div>

                <ImagePickerField
                  label={`${activeLocation.name} Storefront Photo`}
                  value={activeLocation.storePhotoUrl}
                  onChange={(url) =>
                    updateDraft((d) => ({
                      ...d,
                      locations: d.locations.map((l) =>
                        l.slug === activeLocation.slug
                          ? { ...l, storePhotoUrl: url }
                          : l
                      ),
                    }))
                  }
                  uploadedFiles={uploads}
                  onUploaded={(f) =>
                    setUploads((u) => [
                      {
                        ...f,
                        sizeBytes: 0,
                        uploadedAt: new Date().toISOString(),
                      },
                      ...u,
                    ])
                  }
                />

                {/* Location Lunch Box Pricing */}
                <div className="border-t border-[#EFE8DC] pt-4">
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="font-serif-display text-xl font-semibold">
                      {activeLocation.name} Lunch Box & Special Pricing
                    </h3>
                    <label className="flex items-center gap-2 text-xs font-medium">
                      <input
                        type="checkbox"
                        checked={activeLocation.lunchBoxPricing.confirmed}
                        onChange={(e) =>
                          updateDraft((d) => ({
                            ...d,
                            locations: d.locations.map((l) =>
                              l.slug === activeLocation.slug
                                ? {
                                    ...l,
                                    lunchBoxPricing: {
                                      ...l.lunchBoxPricing,
                                      confirmed: e.target.checked,
                                    },
                                    lunchSpecial: {
                                      ...l.lunchSpecial,
                                      confirmed: e.target.checked,
                                    },
                                  }
                                : l
                            ),
                          }))
                        }
                      />
                      Pricing confirmed for publication
                    </label>
                  </div>

                  <div className="mt-3 grid gap-4 sm:grid-cols-4">
                    {(["classic", "deluxe", "ultimate"] as const).map(
                      (tier) => (
                        <div key={tier}>
                          <label className="block text-xs font-semibold uppercase tracking-wider">
                            {tier} ($)
                          </label>
                          <input
                            type="number"
                            step="0.01"
                            value={activeLocation.lunchBoxPricing[tier]}
                            onChange={(e) => {
                              const nextPrice = Number(e.target.value) || 0;
                              updateDraft((d) => ({
                                ...d,
                                locations: d.locations.map((l) =>
                                  l.slug === activeLocation.slug
                                    ? {
                                        ...l,
                                        lunchBoxPricing: {
                                          ...l.lunchBoxPricing,
                                          [tier]: nextPrice,
                                        },
                                      }
                                    : l
                                ),
                                menuItems: syncLocationMenuPrice(
                                  d.menuItems,
                                  `item-${tier}-lunch-box`,
                                  activeLocation.slug,
                                  nextPrice
                                ),
                              }));
                            }}
                            className="mt-1 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm"
                          />
                        </div>
                      )
                    )}
                    <div>
                      <label className="block text-xs font-semibold uppercase tracking-wider">
                        Lunch Special ($)
                      </label>
                      <input
                        type="number"
                        step="0.01"
                        value={activeLocation.lunchSpecial.price}
                        onChange={(e) => {
                          const nextPrice = Number(e.target.value) || 0;
                          updateDraft((d) => ({
                            ...d,
                            locations: d.locations.map((l) =>
                              l.slug === activeLocation.slug
                                ? {
                                    ...l,
                                    lunchSpecial: {
                                      ...l.lunchSpecial,
                                      price: nextPrice,
                                    },
                                  }
                                : l
                            ),
                            menuItems: syncLocationMenuPrice(
                              d.menuItems,
                              "item-lunch-special",
                              activeLocation.slug,
                              nextPrice
                            ),
                          }));
                        }}
                        className="mt-1 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm"
                      />
                    </div>
                  </div>
                </div>

                <div className="grid gap-4 border-t border-[#EFE8DC] pt-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider">
                      Verified Nearby Landmarks (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={activeLocation.nearbyLandmarks.join(", ")}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          locations: d.locations.map((l) =>
                            l.slug === activeLocation.slug
                              ? {
                                  ...l,
                                  nearbyLandmarks: e.target.value
                                    .split(",")
                                    .map((s) => s.trim())
                                    .filter(Boolean),
                                }
                              : l
                          ),
                        }))
                      }
                      placeholder="Only add verified landmarks or transit stops"
                      className="mt-1 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider">
                      Location Intro Paragraph
                    </label>
                    <textarea
                      rows={4}
                      value={activeLocation.introParagraph || ""}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          locations: d.locations.map((l) =>
                            l.slug === activeLocation.slug
                              ? { ...l, introParagraph: e.target.value }
                              : l
                          ),
                        }))
                      }
                      placeholder="Short branch-specific intro displayed under the address"
                      className="mt-1 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider">
                      Location SEO Title
                    </label>
                    <input
                      type="text"
                      value={activeLocation.seoTitle}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          locations: d.locations.map((l) =>
                            l.slug === activeLocation.slug
                              ? { ...l, seoTitle: e.target.value }
                              : l
                          ),
                        }))
                      }
                      className="mt-1 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm"
                    />
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* TAB: MENU & PRICING */}
          {activeTab === "menu" && (
            <div className="space-y-6">
              {/* Categories Editor */}
              <div className="border border-[#D8CFC0] bg-white p-6">
                <div className="flex items-center justify-between border-b border-[#EFE8DC] pb-3">
                  <h2 className="font-serif-display text-2xl font-semibold">
                    Menu Categories
                  </h2>
                  <button
                    type="button"
                    onClick={() => {
                      const newCat: MenuCategory = {
                        id: `cat-${Date.now()}`,
                        name: "New Seasonal Category",
                        slug: `seasonal-${Date.now()}`,
                        description: "Describe this category.",
                        imageUrl: "",
                        imageAlt: "Category photograph",
                        visible: true,
                        sortOrder: draft.categories.length + 1,
                      };
                      updateDraft((d) => ({
                        ...d,
                        categories: [...d.categories, newCat],
                      }));
                    }}
                    className="inline-flex items-center gap-1.5 bg-[#1C1917] px-3 py-2 text-xs font-semibold text-white"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Category
                  </button>
                </div>
                <div className="mt-4 space-y-4">
                  {draft.categories.map((cat) => (
                    <div
                      key={cat.id}
                      className="border border-[#E4DBCD] bg-[#FAF7F2] p-4 space-y-3"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <input
                          type="text"
                          value={cat.name}
                          onChange={(e) =>
                            updateDraft((d) => ({
                              ...d,
                              categories: d.categories.map((c) =>
                                c.id === cat.id
                                  ? { ...c, name: e.target.value }
                                  : c
                              ),
                            }))
                          }
                          className="border border-[#D8CFC0] bg-white px-3 py-1.5 font-semibold text-sm"
                        />
                        <div className="flex items-center gap-3">
                          <label className="flex items-center gap-1.5 text-xs">
                            <input
                              type="checkbox"
                              checked={cat.visible}
                              onChange={(e) =>
                                updateDraft((d) => ({
                                  ...d,
                                  categories: d.categories.map((c) =>
                                    c.id === cat.id
                                      ? { ...c, visible: e.target.checked }
                                      : c
                                  ),
                                }))
                              }
                            />
                            Visible
                          </label>
                          <button
                            type="button"
                            onClick={() =>
                              updateDraft((d) => ({
                                ...d,
                                categories: d.categories.filter(
                                  (c) => c.id !== cat.id
                                ),
                              }))
                            }
                            className="text-xs text-[#8B1E1E] hover:underline"
                          >
                            Remove
                          </button>
                        </div>
                      </div>
                      <input
                        type="text"
                        value={cat.description}
                        onChange={(e) =>
                          updateDraft((d) => ({
                            ...d,
                            categories: d.categories.map((c) =>
                              c.id === cat.id
                                ? { ...c, description: e.target.value }
                                : c
                            ),
                          }))
                        }
                        className="w-full border border-[#D8CFC0] bg-white px-3 py-1.5 text-xs"
                      />
                      <ImagePickerField
                        label={`${cat.name} Category Photo`}
                        value={cat.imageUrl}
                        onChange={(url) =>
                          updateDraft((d) => ({
                            ...d,
                            categories: d.categories.map((c) =>
                              c.id === cat.id ? { ...c, imageUrl: url } : c
                            ),
                          }))
                        }
                        uploadedFiles={uploads}
                        onUploaded={(f) =>
                          setUploads((u) => [
                            {
                              ...f,
                              sizeBytes: 0,
                              uploadedAt: new Date().toISOString(),
                            },
                            ...u,
                          ])
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>

              {/* Add-ons Editor */}
              <div className="border border-[#D8CFC0] bg-white p-6">
                <h2 className="font-serif-display text-2xl font-semibold">
                  Lunch Box Add-Ons
                </h2>
                <div className="mt-4 grid gap-3 sm:grid-cols-2">
                  {draft.addons.map((addon) => (
                    <div
                      key={addon.id}
                      className="flex items-center gap-2 border border-[#E4DBCD] bg-[#FAF7F2] p-3"
                    >
                      <input
                        type="text"
                        value={addon.name}
                        onChange={(e) =>
                          updateDraft((d) => ({
                            ...d,
                            addons: d.addons.map((a) =>
                              a.id === addon.id
                                ? { ...a, name: e.target.value }
                                : a
                            ),
                          }))
                        }
                        className="min-w-0 flex-1 border border-[#D8CFC0] bg-white px-2.5 py-1.5 text-sm"
                      />
                      <input
                        type="number"
                        step="0.01"
                        value={addon.price}
                        onChange={(e) =>
                          updateDraft((d) => ({
                            ...d,
                            addons: d.addons.map((a) =>
                              a.id === addon.id
                                ? { ...a, price: Number(e.target.value) || 0 }
                                : a
                            ),
                          }))
                        }
                        className="w-20 border border-[#D8CFC0] bg-white px-2 py-1.5 text-sm"
                      />
                      <label className="text-[11px]">
                        <input
                          type="checkbox"
                          checked={addon.confirmed}
                          onChange={(e) =>
                            updateDraft((d) => ({
                              ...d,
                              addons: d.addons.map((a) =>
                                a.id === addon.id
                                  ? { ...a, confirmed: e.target.checked }
                                  : a
                              ),
                            }))
                          }
                        />{" "}
                        OK
                      </label>
                    </div>
                  ))}
                </div>
              </div>

              {/* Menu Items Editor */}
              <div className="border border-[#D8CFC0] bg-white p-6">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE8DC] pb-3">
                  <div>
                    <h2 className="font-serif-display text-2xl font-semibold">
                      Menu Items ({draft.menuItems.length})
                    </h2>
                    <p className="text-xs text-[#78716C]">
                      Add verified items from your restaurant menus with food
                      photos and optional per-location prices.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const newItem: MenuItem = {
                        id: `item-${Date.now()}`,
                        categoryId:
                          draft.categories[0]?.id || "cat-dumplings",
                        name: "New Menu Item",
                        description: "Verified menu description.",
                        imageUrl: "",
                        imageAlt: "Emperor Dumpling dish",
                        basePrice: 0,
                        locationPrices: {},
                        availableAtLocations: [],
                        tags: ["Housemade"],
                        visible: true,
                        sortOrder: draft.menuItems.length + 1,
                      };
                      updateDraft((d) => ({
                        ...d,
                        menuItems: [newItem, ...d.menuItems],
                      }));
                    }}
                    className="inline-flex items-center gap-1.5 bg-[#8B1E1E] px-4 py-2 text-xs font-semibold text-white"
                  >
                    <Plus className="h-3.5 w-3.5" /> Add Menu Item
                  </button>
                </div>

                <div className="mt-4 space-y-4">
                  {draft.menuItems.map((item) => (
                    <div
                      key={item.id}
                      className="border border-[#E4DBCD] bg-[#FAF7F2] p-4 space-y-3"
                    >
                      <div className="grid gap-3 sm:grid-cols-3">
                        <input
                          type="text"
                          value={item.name}
                          onChange={(e) =>
                            updateDraft((d) => ({
                              ...d,
                              menuItems: d.menuItems.map((m) =>
                                m.id === item.id
                                  ? { ...m, name: e.target.value }
                                  : m
                              ),
                            }))
                          }
                          placeholder="Item Name"
                          className="border border-[#D8CFC0] bg-white px-3 py-1.5 text-sm font-semibold"
                        />
                        <select
                          value={item.categoryId}
                          onChange={(e) =>
                            updateDraft((d) => ({
                              ...d,
                              menuItems: d.menuItems.map((m) =>
                                m.id === item.id
                                  ? { ...m, categoryId: e.target.value }
                                  : m
                              ),
                            }))
                          }
                          className="border border-[#D8CFC0] bg-white px-3 py-1.5 text-sm"
                        >
                          {draft.categories.map((c) => (
                            <option key={c.id} value={c.id}>
                              {c.name}
                            </option>
                          ))}
                        </select>
                        <div className="flex items-center gap-2">
                          <input
                            type="number"
                            step="0.01"
                            value={item.basePrice ?? ""}
                            onChange={(e) =>
                              updateDraft((d) => ({
                                ...d,
                                menuItems: d.menuItems.map((m) =>
                                  m.id === item.id
                                    ? {
                                        ...m,
                                        basePrice:
                                          e.target.value === ""
                                            ? null
                                            : Number(e.target.value),
                                      }
                                    : m
                                ),
                              }))
                            }
                            placeholder="Base Price ($)"
                            className="w-24 border border-[#D8CFC0] bg-white px-2.5 py-1.5 text-sm"
                          />
                          <input
                            type="text"
                            value={item.priceDisplay || ""}
                            onChange={(e) =>
                              updateDraft((d) => ({
                                ...d,
                                menuItems: d.menuItems.map((m) =>
                                  m.id === item.id
                                    ? { ...m, priceDisplay: e.target.value }
                                    : m
                                ),
                              }))
                            }
                            placeholder="Display e.g. $17.95 (M) / $22.95 (L)"
                            className="min-w-0 flex-1 border border-[#D8CFC0] bg-white px-2.5 py-1.5 text-xs"
                          />
                          <label className="flex items-center gap-1 text-xs">
                            <input
                              type="checkbox"
                              checked={item.visible}
                              onChange={(e) =>
                                updateDraft((d) => ({
                                  ...d,
                                  menuItems: d.menuItems.map((m) =>
                                    m.id === item.id
                                      ? { ...m, visible: e.target.checked }
                                      : m
                                  ),
                                }))
                              }
                            />
                            Show
                          </label>
                          <button
                            type="button"
                            onClick={() =>
                              updateDraft((d) => ({
                                ...d,
                                menuItems: d.menuItems.filter(
                                  (m) => m.id !== item.id
                                ),
                              }))
                            }
                            aria-label="Delete item"
                            className="ml-auto text-[#8B1E1E] hover:opacity-70"
                          >
                            <Trash2 className="h-4 w-4" />
                          </button>
                        </div>
                      </div>

                      <textarea
                        rows={2}
                        value={item.description}
                        onChange={(e) =>
                          updateDraft((d) => ({
                            ...d,
                            menuItems: d.menuItems.map((m) =>
                              m.id === item.id
                                ? { ...m, description: e.target.value }
                                : m
                            ),
                          }))
                        }
                        placeholder="Verified description..."
                        className="w-full border border-[#D8CFC0] bg-white px-3 py-1.5 text-xs"
                      />

                      <ImagePickerField
                        label="Dish Photo"
                        value={item.imageUrl}
                        onChange={(url) =>
                          updateDraft((d) => ({
                            ...d,
                            menuItems: d.menuItems.map((m) =>
                              m.id === item.id ? { ...m, imageUrl: url } : m
                            ),
                          }))
                        }
                        uploadedFiles={uploads}
                        onUploaded={(f) =>
                          setUploads((u) => [
                            {
                              ...f,
                              sizeBytes: 0,
                              uploadedAt: new Date().toISOString(),
                            },
                            ...u,
                          ])
                        }
                      />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}

          {/* TAB: PROMOTIONS */}
          {activeTab === "promotions" && (
            <div className="border border-[#D8CFC0] bg-white p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE8DC] pb-4">
                <div>
                  <h2 className="font-serif-display text-2xl font-semibold">
                    Scheduled Promotions & Seasonal Offers
                  </h2>
                  <p className="text-xs text-[#57534E]">
                    Promotions appear cleanly at the top of the homepage and
                    automatically disappear after their End Date (New York time).
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => {
                    const promo: PromotionItem = {
                      id: `promo-${Date.now()}`,
                      title: "New Seasonal Offer",
                      subtitle: "Details here.",
                      categoryLabel: "Holiday Special",
                      badgeText: "Limited Time",
                      imageUrl: "",
                      imageAlt: "Promotion image",
                      priceHighlight: "",
                      ctaLabel: "Order Online",
                      ctaUrl: "/menu",
                      startDate: new Date().toISOString().slice(0, 10),
                      endDate: "2027-01-31",
                      locationSlug: "all",
                      active: true,
                    };
                    updateDraft((d) => ({
                      ...d,
                      promotions: [promo, ...d.promotions],
                    }));
                  }}
                  className="inline-flex items-center gap-1.5 bg-[#8B1E1E] px-4 py-2 text-xs font-semibold text-white"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Promotion
                </button>
              </div>

              <div className="space-y-4">
                {draft.promotions.map((promo) => (
                  <div
                    key={promo.id}
                    className="border border-[#E4DBCD] bg-[#FAF7F2] p-4 space-y-3"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <label className="flex items-center gap-2 text-xs font-semibold">
                        <input
                          type="checkbox"
                          checked={promo.active}
                          onChange={(e) =>
                            updateDraft((d) => ({
                              ...d,
                              promotions: d.promotions.map((p) =>
                                p.id === promo.id
                                  ? { ...p, active: e.target.checked }
                                  : p
                              ),
                            }))
                          }
                        />
                        Enabled (shows between Start and End Date)
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          updateDraft((d) => ({
                            ...d,
                            promotions: d.promotions.filter(
                              (p) => p.id !== promo.id
                            ),
                          }))
                        }
                        className="text-xs text-[#8B1E1E] underline"
                      >
                        Delete Promo
                      </button>
                    </div>

                    <div className="grid gap-3 sm:grid-cols-2">
                      <input
                        type="text"
                        value={promo.title}
                        onChange={(e) =>
                          updateDraft((d) => ({
                            ...d,
                            promotions: d.promotions.map((p) =>
                              p.id === promo.id
                                ? { ...p, title: e.target.value }
                                : p
                            ),
                          }))
                        }
                        placeholder="Promo Title"
                        className="border border-[#D8CFC0] bg-white px-3 py-2 text-sm font-semibold"
                      />
                      <input
                        type="text"
                        value={promo.badgeText}
                        onChange={(e) =>
                          updateDraft((d) => ({
                            ...d,
                            promotions: d.promotions.map((p) =>
                              p.id === promo.id
                                ? { ...p, badgeText: e.target.value }
                                : p
                            ),
                          }))
                        }
                        placeholder="Badge (e.g., Student Discount)"
                        className="border border-[#D8CFC0] bg-white px-3 py-2 text-sm"
                      />
                      <div>
                        <label className="block text-[11px] font-semibold uppercase">
                          Start Date
                        </label>
                        <input
                          type="date"
                          value={promo.startDate}
                          onChange={(e) =>
                            updateDraft((d) => ({
                              ...d,
                              promotions: d.promotions.map((p) =>
                                p.id === promo.id
                                  ? { ...p, startDate: e.target.value }
                                  : p
                              ),
                            }))
                          }
                          className="mt-1 w-full border border-[#D8CFC0] bg-white px-3 py-1.5 text-sm"
                        />
                      </div>
                      <div>
                        <label className="block text-[11px] font-semibold uppercase">
                          Auto-Expire End Date
                        </label>
                        <input
                          type="date"
                          value={promo.endDate}
                          onChange={(e) =>
                            updateDraft((d) => ({
                              ...d,
                              promotions: d.promotions.map((p) =>
                                p.id === promo.id
                                  ? { ...p, endDate: e.target.value }
                                  : p
                              ),
                            }))
                          }
                          className="mt-1 w-full border border-[#D8CFC0] bg-white px-3 py-1.5 text-sm"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: CATERING, SOCIAL & REVIEWS */}
          {activeTab === "catering-social" && (
            <div className="space-y-6">
              <div className="border border-[#D8CFC0] bg-white p-6 space-y-4">
                <h2 className="font-serif-display text-2xl font-semibold">
                  Catering Settings
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-semibold uppercase">
                      External Catering Link (e.g., ezCater / Toast Catering)
                    </label>
                    <input
                      type="url"
                      value={draft.catering.externalCateringUrl}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          catering: {
                            ...d.catering,
                            externalCateringUrl: e.target.value,
                          },
                        }))
                      }
                      placeholder="https://..."
                      className="mt-1 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase">
                      External Button Label
                    </label>
                    <input
                      type="text"
                      value={draft.catering.externalCateringLabel}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          catering: {
                            ...d.catering,
                            externalCateringLabel: e.target.value,
                          },
                        }))
                      }
                      className="mt-1 w-full border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm"
                    />
                  </div>
                </div>
                <ImagePickerField
                  label="Catering Page Hero Photo"
                  value={draft.catering.heroImageUrl}
                  onChange={(url) =>
                    updateDraft((d) => ({
                      ...d,
                      catering: { ...d.catering, heroImageUrl: url },
                    }))
                  }
                  uploadedFiles={uploads}
                  onUploaded={(f) =>
                    setUploads((u) => [
                      {
                        ...f,
                        sizeBytes: 0,
                        uploadedAt: new Date().toISOString(),
                      },
                      ...u,
                    ])
                  }
                />
              </div>

              <div className="border border-[#D8CFC0] bg-white p-6 space-y-4">
                <h2 className="font-serif-display text-2xl font-semibold">
                  Social Media Channels
                </h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <input
                    type="text"
                    value={draft.social.instagramHandle}
                    onChange={(e) =>
                      updateDraft((d) => ({
                        ...d,
                        social: { ...d.social, instagramHandle: e.target.value },
                      }))
                    }
                    placeholder="Instagram Handle"
                    className="border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm"
                  />
                  <input
                    type="url"
                    value={draft.social.instagramUrl}
                    onChange={(e) =>
                      updateDraft((d) => ({
                        ...d,
                        social: { ...d.social, instagramUrl: e.target.value },
                      }))
                    }
                    placeholder="Instagram Profile URL"
                    className="border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    value={draft.social.tiktokHandle}
                    onChange={(e) =>
                      updateDraft((d) => ({
                        ...d,
                        social: { ...d.social, tiktokHandle: e.target.value },
                      }))
                    }
                    placeholder="TikTok Handle"
                    className="border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm"
                  />
                  <input
                    type="url"
                    value={draft.social.tiktokUrl}
                    onChange={(e) =>
                      updateDraft((d) => ({
                        ...d,
                        social: { ...d.social, tiktokUrl: e.target.value },
                      }))
                    }
                    placeholder="TikTok Profile URL"
                    className="border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm"
                  />
                  <input
                    type="text"
                    value={draft.social.rednoteHandle}
                    onChange={(e) =>
                      updateDraft((d) => ({
                        ...d,
                        social: { ...d.social, rednoteHandle: e.target.value },
                      }))
                    }
                    placeholder="RedNote Handle"
                    className="border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm"
                  />
                  <input
                    type="url"
                    value={draft.social.rednoteUrl}
                    onChange={(e) =>
                      updateDraft((d) => ({
                        ...d,
                        social: { ...d.social, rednoteUrl: e.target.value },
                      }))
                    }
                    placeholder="RedNote Profile URL"
                    className="border border-[#D8CFC0] bg-[#FAF7F2] px-3 py-2 text-sm"
                  />
                </div>
              </div>

              <div className="border border-[#D8CFC0] bg-white p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h2 className="font-serif-display text-2xl font-semibold">
                      Verified Guest Reviews
                    </h2>
                    <p className="text-xs text-[#57534E]">
                      Section stays hidden on the public website until enabled
                      with real verified reviews.
                    </p>
                  </div>
                  <label className="flex items-center gap-2 text-xs font-semibold">
                    <input
                      type="checkbox"
                      checked={draft.reviews.enabled}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          reviews: { ...d.reviews, enabled: e.target.checked },
                        }))
                      }
                    />
                    Show Reviews on Homepage
                  </label>
                </div>

                <button
                  type="button"
                  onClick={() => {
                    const rev: VerifiedReview = {
                      id: `rev-${Date.now()}`,
                      authorName: "Verified Customer",
                      locationName: "Times Square",
                      quote: "",
                      sourceLabel: "Verified Review",
                      dateLabel: "2026",
                    };
                    updateDraft((d) => ({
                      ...d,
                      reviews: {
                        ...d.reviews,
                        items: [...d.reviews.items, rev],
                      },
                    }));
                  }}
                  className="inline-flex items-center gap-1.5 border border-[#1C1917] px-3 py-2 text-xs font-semibold"
                >
                  <Plus className="h-3.5 w-3.5" /> Add Verified Review
                </button>

                {draft.reviews.items.map((rev) => (
                  <div
                    key={rev.id}
                    className="grid gap-2 border border-[#E4DBCD] bg-[#FAF7F2] p-3 sm:grid-cols-3"
                  >
                    <input
                      type="text"
                      value={rev.authorName}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          reviews: {
                            ...d.reviews,
                            items: d.reviews.items.map((r) =>
                              r.id === rev.id
                                ? { ...r, authorName: e.target.value }
                                : r
                            ),
                          },
                        }))
                      }
                      placeholder="Reviewer Name"
                      className="border border-[#D8CFC0] bg-white px-2.5 py-1.5 text-xs"
                    />
                    <input
                      type="text"
                      value={rev.locationName}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          reviews: {
                            ...d.reviews,
                            items: d.reviews.items.map((r) =>
                              r.id === rev.id
                                ? { ...r, locationName: e.target.value }
                                : r
                            ),
                          },
                        }))
                      }
                      placeholder="Location"
                      className="border border-[#D8CFC0] bg-white px-2.5 py-1.5 text-xs"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        updateDraft((d) => ({
                          ...d,
                          reviews: {
                            ...d.reviews,
                            items: d.reviews.items.filter(
                              (r) => r.id !== rev.id
                            ),
                          },
                        }))
                      }
                      className="text-right text-xs text-[#8B1E1E] underline"
                    >
                      Delete
                    </button>
                    <textarea
                      rows={2}
                      value={rev.quote}
                      onChange={(e) =>
                        updateDraft((d) => ({
                          ...d,
                          reviews: {
                            ...d.reviews,
                            items: d.reviews.items.map((r) =>
                              r.id === rev.id
                                ? { ...r, quote: e.target.value }
                                : r
                            ),
                          },
                        }))
                      }
                      placeholder="Exact verified guest quote..."
                      className="border border-[#D8CFC0] bg-white px-2.5 py-1.5 text-xs sm:col-span-3"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* TAB: MEDIA LIBRARY */}
          {activeTab === "media" && (
            <div className="border border-[#D8CFC0] bg-white p-6 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE8DC] pb-4">
                <div>
                  <h2 className="font-serif-display text-2xl font-semibold">
                    Uploaded Logo & Food Photography
                  </h2>
                  <p className="text-xs text-[#57534E]">
                    Images are stored on your server and immediately selectable
                    across Homepage, Menu, and Locations.
                  </p>
                </div>
                <label className="inline-flex cursor-pointer items-center gap-1.5 bg-[#8B1E1E] px-4 py-2 text-xs font-semibold text-white hover:bg-[#6C1414]">
                  <Upload className="h-3.5 w-3.5" />
                  Upload Image
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={async (e) => {
                      const file = e.target.files?.[0];
                      if (!file) return;
                      const fd = new FormData();
                      fd.append("file", file);
                      const res = await fetch("/api/cms/upload", {
                        method: "POST",
                        body: fd,
                      });
                      if (res.ok) {
                        const listRes = await fetch("/api/cms/upload");
                        const listData = (await listRes.json()) as {
                          files: UploadedFileSummary[];
                        };
                        setUploads(listData.files);
                      }
                      e.target.value = "";
                    }}
                  />
                </label>
              </div>

              {uploads.length === 0 ? (
                <p className="py-10 text-center text-sm text-[#78716C]">
                  No images uploaded yet. Upload your Emperor Dumpling logo,
                  food dishes, and store photos above.
                </p>
              ) : (
                <div className="grid gap-4 sm:grid-cols-3 lg:grid-cols-4">
                  {uploads.map((f) => (
                    <div
                      key={f.filename}
                      className="border border-[#E4DBCD] bg-[#FAF7F2] p-2"
                    >
                      <img
                        src={f.url}
                        alt={f.filename}
                        className="aspect-4/3 w-full bg-white object-cover"
                      />
                      <p className="mt-2 truncate text-xs font-medium">
                        {f.filename}
                      </p>
                      <div className="mt-2 flex items-center justify-between text-[11px]">
                        <button
                          type="button"
                          onClick={() => navigator.clipboard?.writeText(f.url)}
                          className="text-[#1C1917] underline"
                        >
                          Copy URL
                        </button>
                        {!f.isBuiltIn ? (
                          <button
                            type="button"
                            onClick={async () => {
                              await fetch(
                                `/api/cms/upload?filename=${encodeURIComponent(
                                  f.filename
                                )}`,
                                { method: "DELETE" }
                              );
                              setUploads((u) =>
                                u.filter((x) => x.filename !== f.filename)
                              );
                            }}
                            className="text-[#8B1E1E] underline"
                          >
                            Delete
                          </button>
                        ) : (
                          <span className="text-[#78716C]">Studio Asset</span>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* TAB: UNIFIED INBOX */}
          {activeTab === "inquiries" && (
            <div className="space-y-6">
              <div className="border border-[#D8CFC0] bg-white p-6 space-y-4">
                <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#EFE8DC] pb-4">
                  <div>
                    <h2 className="font-serif-display text-2xl font-semibold">
                      Catering, Private Events, Hiring &amp; Contact Inbox
                    </h2>
                    <p className="text-xs text-[#57534E]">
                      Email notifications:{" "}
                      {auth.emailNotificationsConfigured
                        ? "Active — emailing fredc280@gmail.com, diwash.karki017@gmail.com"
                        : "Saved in Admin Inbox (add RESEND_API_KEY in Vercel to also email fredc280@gmail.com & diwash.karki017@gmail.com)"}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={loadWorkspace}
                    className="inline-flex items-center gap-1 border border-[#D8CFC0] px-3 py-1.5 text-xs"
                  >
                    <RefreshCw className="h-3 w-3" /> Refresh
                  </button>
                </div>

                {/* Catering */}
                <h3 className="pt-2 text-xs font-bold uppercase tracking-wider text-[#8B1E1E]">
                  Catering Inquiries ({inquiries.length})
                </h3>
                {inquiries.length === 0 ? (
                  <p className="text-xs text-[#78716C]">
                    No catering inquiries received yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {inquiries.map((inq) => (
                      <div
                        key={inq.id}
                        className="border border-[#E4DBCD] bg-[#FAF7F2] p-4 text-sm"
                      >
                        <div className="flex flex-wrap justify-between gap-2">
                          <p className="font-semibold text-[#1C1917]">
                            {inq.customerName}{" "}
                            {inq.companyName ? `· ${inq.companyName}` : ""}
                          </p>
                          <span className="text-xs text-[#78716C]">
                            {new Date(inq.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#44403C]">
                          Email: {inq.email} · Phone: {inq.phone} · Guests:{" "}
                          {inq.guestCount} · Service:{" "}
                          {inq.serviceType || "Flexible"} · Event:{" "}
                          {inq.eventDateTime}
                        </p>
                        <p className="mt-1 text-xs font-medium text-[#8B1E1E]">
                          Preferred Location: {inq.preferredLocationName}
                        </p>
                        {inq.notes && (
                          <p className="mt-2 border-t border-[#E4DBCD] pt-2 text-xs text-[#44403C]">
                            {inq.notes}
                          </p>
                        )}
                        {inq.emailStatusNote && (
                          <p
                            className={`mt-2 text-[11px] font-medium ${
                              inq.emailDispatched
                                ? "text-[#1D4730]"
                                : "text-[#7C591A]"
                            }`}
                          >
                            {inq.emailStatusNote}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* 8th Ave Private Parties */}
                <h3 className="border-t border-[#EFE8DC] pt-4 text-xs font-bold uppercase tracking-wider text-[#8B1E1E]">
                  8th Ave Private Party Requests ({privateEvents.length})
                </h3>
                {privateEvents.length === 0 ? (
                  <p className="text-xs text-[#78716C]">
                    No private event bookings yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {privateEvents.map((pe) => (
                      <div
                        key={pe.id}
                        className="border border-[#E4DBCD] bg-[#FAF7F2] p-4 text-sm"
                      >
                        <div className="flex flex-wrap justify-between gap-2">
                          <p className="font-semibold text-[#1C1917]">
                            {pe.customerName} · {pe.occasion}
                          </p>
                          <span className="text-xs text-[#78716C]">
                            {new Date(pe.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#44403C]">
                          Email: {pe.email} · Phone: {pe.phone} · Guests:{" "}
                          {pe.guestCount} · Event: {pe.eventDateTime}
                        </p>
                        {pe.notes && (
                          <p className="mt-2 border-t border-[#E4DBCD] pt-2 text-xs text-[#44403C]">
                            {pe.notes}
                          </p>
                        )}
                        {pe.emailStatusNote && (
                          <p
                            className={`mt-2 text-[11px] font-medium ${
                              pe.emailDispatched
                                ? "text-[#1D4730]"
                                : "text-[#7C591A]"
                            }`}
                          >
                            {pe.emailStatusNote}
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Hiring Applications */}
                <h3 className="border-t border-[#EFE8DC] pt-4 text-xs font-bold uppercase tracking-wider text-[#8B1E1E]">
                  Job Applications ({hiringApps.length})
                </h3>
                {hiringApps.length === 0 ? (
                  <p className="text-xs text-[#78716C]">
                    No job applications yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {hiringApps.map((app) => (
                      <div
                        key={app.id}
                        className="border border-[#E4DBCD] bg-[#FAF7F2] p-4 text-sm"
                      >
                        <div className="flex flex-wrap justify-between gap-2">
                          <p className="font-semibold text-[#1C1917]">
                            {app.fullName} — {app.position}
                          </p>
                          <span className="text-xs text-[#78716C]">
                            {new Date(app.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#44403C]">
                          Email: {app.email} · Phone: {app.phone} · Availability:{" "}
                          {app.availability}
                        </p>
                        <p className="mt-1 text-xs font-medium text-[#8B1E1E]">
                          Location: {app.preferredLocationName}
                        </p>
                        {app.experience && (
                          <p className="mt-2 border-t border-[#E4DBCD] pt-2 text-xs text-[#44403C]">
                            {app.experience}
                          </p>
                        )}
                        {app.resumeUrl && (
                          <a
                            href={app.resumeUrl}
                            className="mt-2 inline-flex items-center gap-1 text-xs font-semibold text-[#8B1E1E] underline"
                          >
                            <Download className="h-3.5 w-3.5" /> Download Resume (
                            {app.resumeFilename})
                          </a>
                        )}
                      </div>
                    ))}
                  </div>
                )}

                {/* Contact Messages */}
                <h3 className="border-t border-[#EFE8DC] pt-4 text-xs font-bold uppercase tracking-wider text-[#8B1E1E]">
                  Contact Us Messages ({contactMsgs.length})
                </h3>
                {contactMsgs.length === 0 ? (
                  <p className="text-xs text-[#78716C]">
                    No contact messages yet.
                  </p>
                ) : (
                  <div className="space-y-3">
                    {contactMsgs.map((cm) => (
                      <div
                        key={cm.id}
                        className="border border-[#E4DBCD] bg-[#FAF7F2] p-4 text-sm"
                      >
                        <div className="flex flex-wrap justify-between gap-2">
                          <p className="font-semibold text-[#1C1917]">
                            {cm.subject} — {cm.name}
                          </p>
                          <span className="text-xs text-[#78716C]">
                            {new Date(cm.createdAt).toLocaleString()}
                          </span>
                        </div>
                        <p className="mt-1 text-xs text-[#44403C]">
                          Email: {cm.email}
                          {cm.phone ? ` · Phone: ${cm.phone}` : ""} · Store:{" "}
                          {cm.preferredLocationName}
                        </p>
                        <p className="mt-2 border-t border-[#E4DBCD] pt-2 text-xs text-[#44403C]">
                          {cm.message}
                        </p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB: STRIPE CATERING ORDERS & CONFIG */}
          {activeTab === "catering-orders" && (
            <CateringOrdersTab draft={draft} updateDraft={updateDraft} />
          )}

          {/* TAB: CUSTOMERS CRM (CSV) */}
          {activeTab === "customers" && (
            <CustomersCrmTab
              isEphemeralServerless={auth.isEphemeralServerless}
            />
          )}

          {/* TAB: HISTORY & BACKUP */}
          {activeTab === "history" && (
            <div className="space-y-6">
              <div className="border border-[#D8CFC0] bg-white p-6 space-y-4">
                <h2 className="font-serif-display text-2xl font-semibold">
                  Backup & Restoration
                </h2>
                <p className="text-sm text-[#57534E]">
                  Download a complete JSON backup of your website content
                  before major edits, or restore from a saved backup file.
                </p>
                <div className="flex flex-wrap gap-3">
                  <a
                    href="/api/cms/backup"
                    className="inline-flex items-center gap-2 bg-[#1C1917] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-white"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download JSON Backup
                  </a>
                  <label className="inline-flex cursor-pointer items-center gap-2 border border-[#1C1917] px-4 py-2.5 text-xs font-semibold uppercase tracking-wider text-[#1C1917]">
                    <Upload className="h-3.5 w-3.5" />
                    Import Backup into Draft
                    <input
                      type="file"
                      accept="application/json"
                      className="hidden"
                      onChange={handleImportBackup}
                    />
                  </label>
                </div>
                <div className="border-t border-[#EFE8DC] pt-4 text-xs leading-relaxed text-[#57534E]">
                  <p className="font-semibold text-[#1C1917]">
                    Backup Instructions:
                  </p>
                  <p className="mt-1">
                    1. Click <strong>Download JSON Backup</strong> monthly or
                    before large seasonal menu updates. 2. Also back up your
                    server&apos;s <code>DATA_DIR/uploads</code> folder to keep
                    copies of uploaded photos. 3. To roll back, either click{" "}
                    <strong>Restore to Draft</strong> on any snapshot below or
                    import a saved JSON file, verify in Preview, and click{" "}
                    <strong>Publish Live</strong>.
                  </p>
                </div>
              </div>

              <div className="border border-[#D8CFC0] bg-white p-6 space-y-4">
                <h2 className="font-serif-display text-2xl font-semibold">
                  Publish Update History
                </h2>
                {snapshots.length === 0 ? (
                  <p className="text-sm text-[#78716C]">
                    No publish history snapshots yet. A snapshot is saved
                    automatically each time you click Publish Live.
                  </p>
                ) : (
                  <div className="divide-y divide-[#EFE8DC]">
                    {snapshots.map((snap) => (
                      <div
                        key={snap.id}
                        className="flex flex-wrap items-center justify-between gap-3 py-3 text-sm"
                      >
                        <div>
                          <p className="font-medium text-[#1C1917]">
                            Version v{snap.version} — {snap.note}
                          </p>
                          <p className="text-xs text-[#78716C]">
                            {new Date(snap.createdAt).toLocaleString()}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => handleRestoreSnapshot(snap.id)}
                          className="border border-[#1C1917] px-3 py-1.5 text-xs font-semibold text-[#1C1917] hover:bg-[#1C1917] hover:text-white"
                        >
                          Restore to Draft
                        </button>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}
        </main>

        {/* Live Interactive Desktop & Mobile Preview Pane */}
        {showPreview && (
          <aside className="border-t border-[#D8CFC0] bg-[#EAE3D7] p-4 lg:w-[460px] lg:shrink-0 lg:border-l lg:border-t-0 xl:w-[540px]">
            <div className="sticky top-20 flex flex-col gap-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex items-center gap-1 bg-white p-1 border border-[#D8CFC0]">
                  <button
                    type="button"
                    onClick={() => setPreviewDevice("desktop")}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold ${
                      previewDevice === "desktop"
                        ? "bg-[#1C1917] text-white"
                        : "text-[#57534E]"
                    }`}
                  >
                    <Monitor className="h-3.5 w-3.5" /> Desktop
                  </button>
                  <button
                    type="button"
                    onClick={() => setPreviewDevice("mobile")}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 text-xs font-semibold ${
                      previewDevice === "mobile"
                        ? "bg-[#1C1917] text-white"
                        : "text-[#57534E]"
                    }`}
                  >
                    <Smartphone className="h-3.5 w-3.5" /> Mobile
                  </button>
                </div>

                <select
                  aria-label="Preview page"
                  value={previewRoute}
                  onChange={(e) => setPreviewRoute(e.target.value)}
                  className="border border-[#D8CFC0] bg-white px-2.5 py-1.5 text-xs text-[#1C1917]"
                >
                  <option value="/">Homepage (/)</option>
                  <option value="/menu">Menu (/menu)</option>
                  <option value="/locations">Locations (/locations)</option>
                  <option value="/locations/times-square">
                    Times Square
                  </option>
                  <option value="/locations/herald-square">
                    Herald Square
                  </option>
                  <option value="/locations/chelsea">Chelsea</option>
                  <option value="/locations/midtown-east">Midtown East</option>
                  <option value="/locations/upper-east-side">
                    Upper East Side
                  </option>
                  <option value="/catering">Catering (/catering)</option>
                  <option value="/our-story">Our Story</option>
                </select>

                <button
                  type="button"
                  onClick={() => setPreviewKey((k) => k + 1)}
                  title="Refresh preview"
                  className="border border-[#D8CFC0] bg-white p-1.5 text-[#44403C] hover:text-[#1C1917]"
                >
                  <RefreshCw className="h-3.5 w-3.5" />
                </button>
              </div>

              <div className="flex justify-center overflow-hidden border border-[#CBBFA9] bg-white">
                <iframe
                  key={previewKey}
                  src={previewUrl}
                  title="Emperor Dumpling Draft Preview"
                  className={`h-[75vh] bg-white transition-all ${
                    previewDevice === "mobile"
                      ? "w-[390px] border-x border-[#D8CFC0]"
                      : "w-full"
                  }`}
                />
              </div>
              <p className="text-[11px] text-[#57534E]">
                Click <strong>Save Draft</strong> to reflect changes in this
                preview. Click <strong>Publish Live</strong> to make them
                public.
              </p>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}
