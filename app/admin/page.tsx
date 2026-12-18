"use client";

import React, { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import {
  LayoutDashboard,
  Sparkles,
  FileText,
  Wrench,
  FlaskConical,
  Handshake,
  Users,
  Scale,
  Inbox,
  ShieldAlert,
  Save,
  RotateCcw,
  ExternalLink,
  LogOut,
  LogIn,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Megaphone,
  Building2,
} from "lucide-react";
import {
  collection,
  deleteDoc,
  doc,
  getDocs,
  limit,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
} from "firebase/firestore";
import { db } from "@/lib/firebase";
import { handleFirestoreError, OperationType } from "@/lib/firestoreErrors";
import { useSiteContent } from "@/components/providers/SiteContentProvider";
import type { SiteContent } from "@/lib/siteContent";

type TabId =
  | "brand"
  | "hero"
  | "about"
  | "services"
  | "research"
  | "partners"
  | "team"
  | "industries_blog"
  | "cta"
  | "legal"
  | "enquiries"
  | "admins";

interface ContactEnquiry {
  id: string;
  name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  status: "new" | "reviewed" | "archived";
  createdAt?: { toDate?: () => Date };
}

interface AdminRecord {
  uid: string;
  email: string;
  role: string;
}

const IMAGE_PRESETS = [
  { label: "Embedded Lab Workbench", url: "/images/hero-embedded-lab.jpg" },
  { label: "Multilayer PCB Macro", url: "/images/service-embedded-pcb.jpg" },
  { label: "Industrial IoT Facility", url: "/images/service-iot-industrial.jpg" },
  { label: "Edge AI Compute Rig", url: "/images/service-ai-systems.jpg" },
  { label: "Robotic Automation Lab", url: "/images/service-firmware-automation.jpg" },
];

const NAV_TABS: { id: TabId; label: string; icon: React.ComponentType<{ size?: number }> }[] = [
  { id: "brand", label: "Brand & Navbar", icon: Building2 },
  { id: "hero", label: "Hero & Image", icon: Sparkles },
  { id: "about", label: "About Section", icon: LayoutDashboard },
  { id: "services", label: "Services", icon: Wrench },
  { id: "research", label: "Research", icon: FlaskConical },
  { id: "partners", label: "Our Partners", icon: Handshake },
  { id: "team", label: "Team", icon: Users },
  { id: "industries_blog", label: "Industries & Blog", icon: FileText },
  { id: "cta", label: "CTA Banner", icon: Megaphone },
  { id: "legal", label: "Legal & Policies", icon: Scale },
  { id: "enquiries", label: "Enquiries Inbox", icon: Inbox },
  { id: "admins", label: "Admin Access", icon: ShieldAlert },
];

function InputField({
  label,
  value,
  onChange,
  placeholder,
  type = "text",
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  placeholder?: string;
  type?: string;
}) {
  return (
    <label className="block">
      <span className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
        {label}
      </span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15"
      />
    </label>
  );
}

function TextAreaField({
  label,
  value,
  onChange,
  rows = 3,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
}) {
  return (
    <label className="block">
      <span className="block text-xs font-bold text-slate-600 uppercase tracking-wider mb-1.5">
        {label}
      </span>
      <textarea
        rows={rows}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3.5 py-2.5 text-base sm:text-sm text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-500/15"
      />
    </label>
  );
}

export default function AdminPage() {
  const {
    content,
    user,
    authReady,
    isAdmin,
    signingIn,
    authError,
    signInAdmin,
    signOutAdmin,
    saveSiteContent,
    resetSiteContent,
  } = useSiteContent();

  const [activeTab, setActiveTab] = useState<TabId>("brand");
  const [editedDraft, setEditedDraft] = useState<SiteContent | null>(null);
  const draft = editedDraft ?? content;
  const setDraft = setEditedDraft;
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{ type: "success" | "error"; text: string } | null>(
    null
  );

  // Enquiries state
  const [enquiries, setEnquiries] = useState<ContactEnquiry[]>([]);
  const [loadingEnquiries, setLoadingEnquiries] = useState(false);
  const [testingEmail, setTestingEmail] = useState(false);
  const [emailStatusNote, setEmailStatusNote] = useState<string | null>(null);

  // Secondary admins state
  const [admins, setAdmins] = useState<AdminRecord[]>([]);
  const [newAdminUid, setNewAdminUid] = useState("");
  const [newAdminEmail, setNewAdminEmail] = useState("");

  const loadEnquiries = useCallback(async () => {
    if (!authReady || !isAdmin) return;
    setLoadingEnquiries(true);
    try {
      const q = query(
        collection(db, "contact_submissions"),
        orderBy("createdAt", "desc"),
        limit(50)
      );
      const snap = await getDocs(q);
      setEnquiries(
        snap.docs.map((d) => ({
          id: d.id,
          ...(d.data() as Omit<ContactEnquiry, "id">),
        }))
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, "contact_submissions");
    } finally {
      setLoadingEnquiries(false);
    }
  }, [authReady, isAdmin]);

  async function handleTestEmail() {
    setTestingEmail(true);
    setEmailStatusNote(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: "Hardvanta Admin Test",
          email: "hardvantatechnology@gmail.com",
          phone: "9170546395",
          subject: "Test Email Delivery Check",
          message:
            "This is a verification message sent from the Hardvanta Admin Panel to confirm contact form email delivery.",
          consentAccepted: true,
        }),
      });
      const data = (await res.json()) as {
        ok?: boolean;
        emailed?: boolean;
        provider?: string;
        needsActivation?: boolean;
        error?: string;
      };
      if (data.needsActivation) {
        setEmailStatusNote(
          "One-time activation link sent to hardvantatechnology@gmail.com! Open that email (check Spam/Promotions once) and click Activate Form."
        );
      } else if (data.ok && data.emailed) {
        setEmailStatusNote(
          `Test email delivered to hardvantatechnology@gmail.com via ${data.provider || "mail relay"}.`
        );
      } else {
        setEmailStatusNote(
          data.error || "Email delivery failed. Check SMTP_USER / SMTP_PASS or Resend settings."
        );
      }
    } catch {
      setEmailStatusNote("Network error testing email delivery.");
    } finally {
      setTestingEmail(false);
    }
  }

  const loadAdmins = useCallback(async () => {
    if (!authReady || !isAdmin) return;
    try {
      const q = query(collection(db, "admins"), limit(25));
      const snap = await getDocs(q);
      setAdmins(
        snap.docs.map((d) => ({
          uid: d.id,
          email: String(d.data().email || ""),
          role: String(d.data().role || "admin"),
        }))
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, "admins");
    }
  }, [authReady, isAdmin]);

  useEffect(() => {
    if (!authReady || !isAdmin) return;
    let active = true;

    if (activeTab === "enquiries") {
      const fetchEnquiries = async () => {
        try {
          const q = query(
            collection(db, "contact_submissions"),
            orderBy("createdAt", "desc"),
            limit(50)
          );
          const snap = await getDocs(q);
          if (active) {
            setEnquiries(
              snap.docs.map((d) => ({
                id: d.id,
                ...(d.data() as Omit<ContactEnquiry, "id">),
              }))
            );
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.LIST, "contact_submissions");
        }
      };
      void fetchEnquiries();
    }

    if (activeTab === "admins") {
      const fetchAdmins = async () => {
        try {
          const q = query(collection(db, "admins"), limit(25));
          const snap = await getDocs(q);
          if (active) {
            setAdmins(
              snap.docs.map((d) => ({
                uid: d.id,
                email: String(d.data().email || ""),
                role: String(d.data().role || "admin"),
              }))
            );
          }
        } catch (error) {
          handleFirestoreError(error, OperationType.LIST, "admins");
        }
      };
      void fetchAdmins();
    }

    return () => {
      active = false;
    };
  }, [activeTab, authReady, isAdmin]);

  async function handlePublish() {
    setSaving(true);
    setStatusMsg(null);
    try {
      await saveSiteContent(draft);
      setEditedDraft(null);
      setStatusMsg({
        type: "success",
        text: "All website changes published live.",
      });
    } catch (error) {
      setStatusMsg({
        type: "error",
        text:
          error instanceof Error
            ? error.message
            : "Failed to publish changes.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function handleReset() {
    setSaving(true);
    setStatusMsg(null);
    try {
      await resetSiteContent();
      setEditedDraft(null);
      setStatusMsg({
        type: "success",
        text: "Website content restored to defaults.",
      });
    } catch (error) {
      setStatusMsg({
        type: "error",
        text:
          error instanceof Error
            ? error.message
            : "Failed to reset content.",
      });
    } finally {
      setSaving(false);
    }
  }

  async function updateEnquiryStatus(
    id: string,
    status: "new" | "reviewed" | "archived"
  ) {
    try {
      await updateDoc(doc(db, "contact_submissions", id), { status });
      setEnquiries((prev) =>
        prev.map((item) => (item.id === id ? { ...item, status } : item))
      );
    } catch (error) {
      handleFirestoreError(error, OperationType.UPDATE, `contact_submissions/${id}`);
    }
  }

  async function removeEnquiry(id: string) {
    try {
      await deleteDoc(doc(db, "contact_submissions", id));
      setEnquiries((prev) => prev.filter((item) => item.id !== id));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `contact_submissions/${id}`);
    }
  }

  async function handleAddAdmin(e: React.FormEvent) {
    e.preventDefault();
    if (!user) return;
    const uid = newAdminUid.trim();
    const email = newAdminEmail.trim();
    if (!/^[a-zA-Z0-9_-]{3,128}$/.test(uid) || !email.includes("@")) {
      setStatusMsg({
        type: "error",
        text: "Enter a valid Firebase User UID and email address.",
      });
      return;
    }
    try {
      await setDoc(doc(db, "admins", uid), {
        email,
        role: "admin",
        addedByUid: user.uid,
        createdAt: serverTimestamp(),
      });
      setNewAdminUid("");
      setNewAdminEmail("");
      await loadAdmins();
      setStatusMsg({ type: "success", text: "Admin access granted." });
    } catch (error) {
      handleFirestoreError(error, OperationType.CREATE, `admins/${uid}`);
    }
  }

  async function handleRemoveAdmin(uid: string) {
    try {
      await deleteDoc(doc(db, "admins", uid));
      setAdmins((prev) => prev.filter((a) => a.uid !== uid));
    } catch (error) {
      handleFirestoreError(error, OperationType.DELETE, `admins/${uid}`);
    }
  }

  if (!authReady) {
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white border border-slate-200 rounded-2xl px-8 py-6 text-center shadow-xs">
          <div className="w-6 h-6 border-2 border-blue-600 border-t-transparent rounded-full animate-spin mx-auto mb-3" />
          <p className="text-sm font-semibold text-slate-700">
            Checking administrator session...
          </p>
        </div>
      </main>
    );
  }

  if (!user) {
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-8 text-center shadow-sm">
          <p className="text-xs font-extrabold tracking-[0.18em] uppercase text-blue-600 mb-3">
            Hardvanta Website CMS
          </p>
          <h1 className="text-2xl font-black text-slate-900 mb-3">
            Admin Panel Sign-In
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed mb-6">
            Sign in with your authorized Hardvanta Google account to edit
            website sections, hero imagery, partners, legal policies, and
            enquiries without touching code.
          </p>

          {authError && (
            <div className="mb-5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-left text-xs text-red-700 leading-relaxed flex items-start gap-2">
              <AlertCircle size={15} className="shrink-0 mt-0.5 text-red-600" />
              <span>{authError}</span>
            </div>
          )}

          <button
            type="button"
            disabled={signingIn}
            onClick={() => void signInAdmin()}
            className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 bg-slate-900 text-white text-sm font-bold rounded-xl hover:bg-blue-600 disabled:opacity-60 transition-colors cursor-pointer"
          >
            <LogIn size={16} />
            <span>{signingIn ? "Signing In..." : "Sign In with Google"}</span>
          </button>

          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
            <Link
              href="/"
              className="font-semibold text-slate-500 hover:text-slate-900"
            >
              ← Back to Website
            </Link>
            <a
              href="/admin"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 font-semibold text-blue-600 hover:underline"
            >
              <span>Open in New Tab</span>
              <ExternalLink size={12} />
            </a>
          </div>
        </div>
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-8 text-center shadow-sm">
          <h1 className="text-xl font-black text-slate-900 mb-2">
            Admin Access Required
          </h1>
          <p className="text-sm text-slate-600 mb-4">
            Signed in as <strong>{user.email}</strong>, which is not authorized
            as a website administrator.
          </p>
          <div className="flex items-center justify-center gap-3">
            <button
              type="button"
              onClick={() => void signOutAdmin()}
              className="px-4 py-2.5 bg-slate-900 text-white text-xs font-bold rounded-lg cursor-pointer"
            >
              Switch Account
            </button>
            <Link
              href="/"
              className="px-4 py-2.5 bg-slate-100 text-slate-700 text-xs font-bold rounded-lg"
            >
              Back to Site
            </Link>
          </div>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      {/* SIDEBAR */}
      <aside className="w-full lg:w-[270px] bg-white border-b lg:border-b-0 lg:border-r border-slate-200 shrink-0 flex flex-col">
        <div className="px-4 sm:px-5 py-3.5 sm:py-4 border-b border-slate-200 flex items-center justify-between gap-3">
          <div>
            <p className="text-[11px] font-extrabold tracking-widest uppercase text-blue-600">
              Hardvanta CMS
            </p>
            <h1 className="text-base font-black text-slate-900">
              Site Control Panel
            </h1>
          </div>
          <button
            type="button"
            onClick={() => void signOutAdmin()}
            className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-600 hover:text-red-600 cursor-pointer"
          >
            <LogOut size={13} />
            <span>Sign Out</span>
          </button>
        </div>

        <nav className="p-2.5 sm:p-3 flex lg:flex-col gap-1 overflow-x-auto">
          {NAV_TABS.map((tab) => {
            const Icon = tab.icon;
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`flex items-center gap-2.5 px-3.5 py-2.5 rounded-lg text-xs font-bold whitespace-nowrap transition-colors cursor-pointer ${
                  active
                    ? "bg-blue-50 text-blue-700"
                    : "text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                }`}
              >
                <Icon size={16} />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>

        <div className="mt-auto p-4 border-t border-slate-200 hidden lg:block">
          <p className="text-xs font-semibold text-slate-700 truncate">
            {user.email}
          </p>
          <button
            type="button"
            onClick={() => void signOutAdmin()}
            className="mt-2 inline-flex items-center gap-1.5 text-xs font-bold text-slate-500 hover:text-red-600 cursor-pointer"
          >
            <LogOut size={13} />
            Sign Out
          </button>
        </div>
      </aside>

      {/* MAIN WORKSPACE */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* TOP HEADER */}
        <header className="bg-white border-b border-slate-200 px-4 sm:px-6 py-3 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sticky top-0 z-20">
          <div className="text-xs font-medium text-slate-500">
            <span>Admin Panel</span>
            <span className="mx-2">/</span>
            <span className="font-bold text-slate-900">
              {NAV_TABS.find((t) => t.id === activeTab)?.label}
            </span>
          </div>

          <div className="flex flex-wrap items-center gap-2 sm:gap-2.5">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 whitespace-nowrap"
            >
              <span>View Site</span>
              <ExternalLink size={13} />
            </Link>

            <button
              type="button"
              onClick={() => void handleReset()}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 whitespace-nowrap cursor-pointer disabled:opacity-50"
            >
              <RotateCcw size={13} />
              <span>Reset Defaults</span>
            </button>

            <button
              type="button"
              onClick={() => void handlePublish()}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 whitespace-nowrap cursor-pointer disabled:opacity-50 flex-1 sm:flex-initial justify-center"
            >
              <Save size={14} />
              <span>{saving ? "Publishing..." : "Publish Changes"}</span>
            </button>
          </div>
        </header>

        {/* STATUS BANNER */}
        {statusMsg && (
          <div
            className={`mx-4 sm:mx-6 mt-4 sm:mt-5 px-4 py-3 rounded-xl border text-sm font-semibold flex items-center gap-2.5 ${
              statusMsg.type === "success"
                ? "bg-emerald-50 border-emerald-200 text-emerald-800"
                : "bg-red-50 border-red-200 text-red-800"
            }`}
          >
            {statusMsg.type === "success" ? (
              <CheckCircle2 size={16} />
            ) : (
              <AlertCircle size={16} />
            )}
            <span>{statusMsg.text}</span>
          </div>
        )}

        {/* FORM CONTENT */}
        <div className="p-4 sm:p-6 max-w-4xl w-full space-y-5 sm:space-y-6">
          {activeTab === "brand" && (
            <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-4">
              <h2 className="text-lg font-extrabold text-slate-900">
                Company Brand, Logo &amp; Contact Info
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputField
                  label="Navbar Brand Title"
                  value={draft.brand.companyName}
                  onChange={(v) =>
                    setDraft({ ...draft, brand: { ...draft.brand, companyName: v } })
                  }
                />
                <InputField
                  label="Registered Legal Entity Name"
                  value={draft.brand.legalEntityName}
                  onChange={(v) =>
                    setDraft({
                      ...draft,
                      brand: { ...draft.brand, legalEntityName: v },
                    })
                  }
                />
                <InputField
                  label="Navbar Subtitle"
                  value={draft.brand.subTitle}
                  onChange={(v) =>
                    setDraft({ ...draft, brand: { ...draft.brand, subTitle: v } })
                  }
                />
                <InputField
                  label="Footer Tagline"
                  value={draft.brand.tagline}
                  onChange={(v) =>
                    setDraft({ ...draft, brand: { ...draft.brand, tagline: v } })
                  }
                />
                <InputField
                  label="Logo Path or URL"
                  value={draft.brand.logoUrl}
                  onChange={(v) =>
                    setDraft({ ...draft, brand: { ...draft.brand, logoUrl: v } })
                  }
                />
                <InputField
                  label="Navbar CTA Label"
                  value={draft.brand.navbarCtaLabel}
                  onChange={(v) =>
                    setDraft({
                      ...draft,
                      brand: { ...draft.brand, navbarCtaLabel: v },
                    })
                  }
                />
                <InputField
                  label="Navbar CTA Link"
                  value={draft.brand.navbarCtaHref}
                  onChange={(v) =>
                    setDraft({
                      ...draft,
                      brand: { ...draft.brand, navbarCtaHref: v },
                    })
                  }
                />
                <InputField
                  label="Official Phone"
                  value={draft.brand.phone}
                  onChange={(v) =>
                    setDraft({ ...draft, brand: { ...draft.brand, phone: v } })
                  }
                />
                <InputField
                  label="Official Email"
                  value={draft.brand.email}
                  onChange={(v) =>
                    setDraft({ ...draft, brand: { ...draft.brand, email: v } })
                  }
                />
                <InputField
                  label="LinkedIn URL"
                  value={draft.brand.linkedinUrl}
                  onChange={(v) =>
                    setDraft({ ...draft, brand: { ...draft.brand, linkedinUrl: v } })
                  }
                />
              </div>
              <TextAreaField
                label="Registered Office Address"
                value={draft.brand.address}
                rows={2}
                onChange={(v) =>
                  setDraft({ ...draft, brand: { ...draft.brand, address: v } })
                }
              />
              <TextAreaField
                label="Footer Company Description"
                value={draft.brand.footerDescription}
                rows={2}
                onChange={(v) =>
                  setDraft({
                    ...draft,
                    brand: { ...draft.brand, footerDescription: v },
                  })
                }
              />
              <InputField
                label="Copyright Notice"
                value={draft.brand.copyrightText}
                onChange={(v) =>
                  setDraft({ ...draft, brand: { ...draft.brand, copyrightText: v } })
                }
              />
            </section>
          )}

          {activeTab === "hero" && (
            <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-4">
              <h2 className="text-lg font-extrabold text-slate-900">
                Hero Section &amp; Image
              </h2>
              <InputField
                label="Hero Kicker Tag"
                value={draft.hero.tag}
                onChange={(v) =>
                  setDraft({ ...draft, hero: { ...draft.hero, tag: v } })
                }
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <InputField
                  label="Headline Line 1"
                  value={draft.hero.headlinePrefix}
                  onChange={(v) =>
                    setDraft({
                      ...draft,
                      hero: { ...draft.hero, headlinePrefix: v },
                    })
                  }
                />
                <InputField
                  label="Headline Highlight"
                  value={draft.hero.headlineHighlight}
                  onChange={(v) =>
                    setDraft({
                      ...draft,
                      hero: { ...draft.hero, headlineHighlight: v },
                    })
                  }
                />
                <InputField
                  label="Headline Suffix"
                  value={draft.hero.headlineSuffix}
                  onChange={(v) =>
                    setDraft({
                      ...draft,
                      hero: { ...draft.hero, headlineSuffix: v },
                    })
                  }
                />
              </div>
              <TextAreaField
                label="Hero Description"
                value={draft.hero.description}
                onChange={(v) =>
                  setDraft({ ...draft, hero: { ...draft.hero, description: v } })
                }
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputField
                  label="Primary Button Label"
                  value={draft.hero.primaryCtaLabel}
                  onChange={(v) =>
                    setDraft({
                      ...draft,
                      hero: { ...draft.hero, primaryCtaLabel: v },
                    })
                  }
                />
                <InputField
                  label="Primary Button Link"
                  value={draft.hero.primaryCtaHref}
                  onChange={(v) =>
                    setDraft({
                      ...draft,
                      hero: { ...draft.hero, primaryCtaHref: v },
                    })
                  }
                />
                <InputField
                  label="Secondary Button Label"
                  value={draft.hero.secondaryCtaLabel}
                  onChange={(v) =>
                    setDraft({
                      ...draft,
                      hero: { ...draft.hero, secondaryCtaLabel: v },
                    })
                  }
                />
                <InputField
                  label="Secondary Button Link"
                  value={draft.hero.secondaryCtaHref}
                  onChange={(v) =>
                    setDraft({
                      ...draft,
                      hero: { ...draft.hero, secondaryCtaHref: v },
                    })
                  }
                />
              </div>
              <div className="pt-2 border-t border-slate-100 space-y-3">
                <InputField
                  label="Hero Image Path / URL"
                  value={draft.hero.imageUrl}
                  onChange={(v) =>
                    setDraft({ ...draft, hero: { ...draft.hero, imageUrl: v } })
                  }
                />
                <div className="flex flex-wrap gap-2">
                  {IMAGE_PRESETS.map((preset) => (
                    <button
                      key={preset.url}
                      type="button"
                      onClick={() =>
                        setDraft({
                          ...draft,
                          hero: { ...draft.hero, imageUrl: preset.url },
                        })
                      }
                      className="px-2.5 py-1 rounded-md text-xs font-semibold border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 text-slate-700 cursor-pointer"
                    >
                      {preset.label}
                    </button>
                  ))}
                </div>
                <InputField
                  label="Image Caption"
                  value={draft.hero.imageCaption}
                  onChange={(v) =>
                    setDraft({ ...draft, hero: { ...draft.hero, imageCaption: v } })
                  }
                />
              </div>
            </section>
          )}

          {activeTab === "about" && (
            <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-4">
              <h2 className="text-lg font-extrabold text-slate-900">
                About Section
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <InputField
                  label="Badge"
                  value={draft.about.badge}
                  onChange={(v) =>
                    setDraft({ ...draft, about: { ...draft.about, badge: v } })
                  }
                />
                <InputField
                  label="Heading Line 1"
                  value={draft.about.headingLine1}
                  onChange={(v) =>
                    setDraft({
                      ...draft,
                      about: { ...draft.about, headingLine1: v },
                    })
                  }
                />
                <InputField
                  label="Heading Highlight"
                  value={draft.about.headingHighlight}
                  onChange={(v) =>
                    setDraft({
                      ...draft,
                      about: { ...draft.about, headingHighlight: v },
                    })
                  }
                />
              </div>
              <TextAreaField
                label="Paragraph 1"
                value={draft.about.paragraph1}
                onChange={(v) =>
                  setDraft({ ...draft, about: { ...draft.about, paragraph1: v } })
                }
              />
              <TextAreaField
                label="Paragraph 2"
                value={draft.about.paragraph2}
                onChange={(v) =>
                  setDraft({ ...draft, about: { ...draft.about, paragraph2: v } })
                }
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputField
                  label="CTA Label"
                  value={draft.about.ctaLabel}
                  onChange={(v) =>
                    setDraft({ ...draft, about: { ...draft.about, ctaLabel: v } })
                  }
                />
                <InputField
                  label="CTA Link"
                  value={draft.about.ctaHref}
                  onChange={(v) =>
                    setDraft({ ...draft, about: { ...draft.about, ctaHref: v } })
                  }
                />
              </div>
              <div className="space-y-3 pt-2 border-t border-slate-100">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Core Capability Cards
                </p>
                {draft.about.features.map((feat, i) => (
                  <div
                    key={i}
                    className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-3.5 rounded-xl bg-slate-50 border border-slate-200"
                  >
                    <InputField
                      label={`Card ${i + 1} Title`}
                      value={feat.title}
                      onChange={(v) => {
                        const next = [...draft.about.features];
                        next[i] = { ...next[i], title: v };
                        setDraft({
                          ...draft,
                          about: { ...draft.about, features: next },
                        });
                      }}
                    />
                    <InputField
                      label={`Card ${i + 1} Subtitle`}
                      value={feat.subtitle}
                      onChange={(v) => {
                        const next = [...draft.about.features];
                        next[i] = { ...next[i], subtitle: v };
                        setDraft({
                          ...draft,
                          about: { ...draft.about, features: next },
                        });
                      }}
                    />
                  </div>
                ))}
              </div>
            </section>
          )}

          {activeTab === "services" && (
            <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-slate-900">
                  Services ({draft.services.items.length})
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      services: {
                        ...draft.services,
                        items: [
                          ...draft.services.items,
                          {
                            title: "New Engineering Service",
                            description: "Describe the deliverable and outcomes.",
                            image: "/images/service-embedded-pcb.jpg",
                          },
                        ],
                      },
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold cursor-pointer"
                >
                  <Plus size={14} /> Add Service
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputField
                  label="Section Tag"
                  value={draft.services.tag}
                  onChange={(v) =>
                    setDraft({
                      ...draft,
                      services: { ...draft.services, tag: v },
                    })
                  }
                />
                <InputField
                  label="Section Heading"
                  value={draft.services.heading}
                  onChange={(v) =>
                    setDraft({
                      ...draft,
                      services: { ...draft.services, heading: v },
                    })
                  }
                />
              </div>
              <div className="space-y-4">
                {draft.services.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-500">
                        Service #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            services: {
                              ...draft.services,
                              items: draft.services.items.filter((_, j) => j !== idx),
                            },
                          })
                        }
                        className="text-xs font-bold text-red-600 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 size={13} /> Remove
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <InputField
                        label="Title"
                        value={item.title}
                        onChange={(v) => {
                          const next = [...draft.services.items];
                          next[idx] = { ...next[idx], title: v };
                          setDraft({
                            ...draft,
                            services: { ...draft.services, items: next },
                          });
                        }}
                      />
                      <InputField
                        label="Image Path / URL"
                        value={item.image}
                        onChange={(v) => {
                          const next = [...draft.services.items];
                          next[idx] = { ...next[idx], image: v };
                          setDraft({
                            ...draft,
                            services: { ...draft.services, items: next },
                          });
                        }}
                      />
                    </div>
                    <TextAreaField
                      label="Description"
                      rows={2}
                      value={item.description}
                      onChange={(v) => {
                        const next = [...draft.services.items];
                        next[idx] = { ...next[idx], description: v };
                        setDraft({
                          ...draft,
                          services: { ...draft.services, items: next },
                        });
                      }}
                    />
                  </div>
                ))}
              </div>
            </section>
          )}

          {activeTab === "research" && (
            <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-slate-900">
                  Research Areas ({draft.research.items.length})
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      research: {
                        ...draft.research,
                        items: [
                          ...draft.research.items,
                          {
                            title: "New Research Focus",
                            description: "Describe research goals and impact.",
                            image: "/images/service-ai-systems.jpg",
                          },
                        ],
                      },
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold cursor-pointer"
                >
                  <Plus size={14} /> Add Research Area
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputField
                  label="Section Tag"
                  value={draft.research.tag}
                  onChange={(v) =>
                    setDraft({
                      ...draft,
                      research: { ...draft.research, tag: v },
                    })
                  }
                />
                <InputField
                  label="Section Heading"
                  value={draft.research.heading}
                  onChange={(v) =>
                    setDraft({
                      ...draft,
                      research: { ...draft.research, heading: v },
                    })
                  }
                />
              </div>
              <div className="space-y-4">
                {draft.research.items.map((item, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-500">
                        Research #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            research: {
                              ...draft.research,
                              items: draft.research.items.filter((_, j) => j !== idx),
                            },
                          })
                        }
                        className="text-xs font-bold text-red-600 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 size={13} /> Remove
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <InputField
                        label="Title"
                        value={item.title}
                        onChange={(v) => {
                          const next = [...draft.research.items];
                          next[idx] = { ...next[idx], title: v };
                          setDraft({
                            ...draft,
                            research: { ...draft.research, items: next },
                          });
                        }}
                      />
                      <InputField
                        label="Image Path / URL"
                        value={item.image}
                        onChange={(v) => {
                          const next = [...draft.research.items];
                          next[idx] = { ...next[idx], image: v };
                          setDraft({
                            ...draft,
                            research: { ...draft.research, items: next },
                          });
                        }}
                      />
                    </div>
                    <TextAreaField
                      label="Description"
                      rows={2}
                      value={item.description}
                      onChange={(v) => {
                        const next = [...draft.research.items];
                        next[idx] = { ...next[idx], description: v };
                        setDraft({
                          ...draft,
                          research: { ...draft.research, items: next },
                        });
                      }}
                    />
                  </div>
                ))}
              </div>
            </section>
          )}

          {activeTab === "partners" && (
            <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-slate-900">
                  Our Partners ({draft.partners.items.length})
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      partners: {
                        ...draft.partners,
                        items: [
                          ...draft.partners.items,
                          {
                            name: "New Partner Organization",
                            category: "Technology & Integration",
                            tier: "Strategic Partner",
                            description: "Joint hardware and deployment collaboration.",
                            website: "/contact",
                          },
                        ],
                      },
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold cursor-pointer"
                >
                  <Plus size={14} /> Add Partner
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <InputField
                  label="Section Tag"
                  value={draft.partners.tag}
                  onChange={(v) =>
                    setDraft({
                      ...draft,
                      partners: { ...draft.partners, tag: v },
                    })
                  }
                />
                <InputField
                  label="Heading Line 1"
                  value={draft.partners.headingLine1}
                  onChange={(v) =>
                    setDraft({
                      ...draft,
                      partners: { ...draft.partners, headingLine1: v },
                    })
                  }
                />
                <InputField
                  label="Heading Highlight"
                  value={draft.partners.headingHighlight}
                  onChange={(v) =>
                    setDraft({
                      ...draft,
                      partners: { ...draft.partners, headingHighlight: v },
                    })
                  }
                />
              </div>

              <TextAreaField
                label="Partners Intro Description"
                rows={2}
                value={draft.partners.description}
                onChange={(v) =>
                  setDraft({
                    ...draft,
                    partners: { ...draft.partners, description: v },
                  })
                }
              />

              <div className="space-y-4">
                {draft.partners.items.map((partner, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-500">
                        Partner #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            partners: {
                              ...draft.partners,
                              items: draft.partners.items.filter((_, j) => j !== idx),
                            },
                          })
                        }
                        className="text-xs font-bold text-red-600 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 size={13} /> Remove
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <InputField
                        label="Partner Name"
                        value={partner.name}
                        onChange={(v) => {
                          const next = [...draft.partners.items];
                          next[idx] = { ...next[idx], name: v };
                          setDraft({
                            ...draft,
                            partners: { ...draft.partners, items: next },
                          });
                        }}
                      />
                      <InputField
                        label="Category"
                        value={partner.category}
                        onChange={(v) => {
                          const next = [...draft.partners.items];
                          next[idx] = { ...next[idx], category: v };
                          setDraft({
                            ...draft,
                            partners: { ...draft.partners, items: next },
                          });
                        }}
                      />
                      <InputField
                        label="Tier / Role"
                        value={partner.tier}
                        onChange={(v) => {
                          const next = [...draft.partners.items];
                          next[idx] = { ...next[idx], tier: v };
                          setDraft({
                            ...draft,
                            partners: { ...draft.partners, items: next },
                          });
                        }}
                      />
                      <InputField
                        label="Website / Contact Link"
                        value={partner.website}
                        onChange={(v) => {
                          const next = [...draft.partners.items];
                          next[idx] = { ...next[idx], website: v };
                          setDraft({
                            ...draft,
                            partners: { ...draft.partners, items: next },
                          });
                        }}
                      />
                    </div>
                    <TextAreaField
                      label="Description"
                      rows={2}
                      value={partner.description}
                      onChange={(v) => {
                        const next = [...draft.partners.items];
                        next[idx] = { ...next[idx], description: v };
                        setDraft({
                          ...draft,
                          partners: { ...draft.partners, items: next },
                        });
                      }}
                    />
                  </div>
                ))}
              </div>
            </section>
          )}

          {activeTab === "team" && (
            <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-5">
              <div className="flex items-center justify-between">
                <h2 className="text-lg font-extrabold text-slate-900">
                  Team Members ({draft.team.members.length})
                </h2>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      team: {
                        ...draft.team,
                        members: [
                          ...draft.team.members,
                          {
                            name: "Team Member",
                            role: "Lead Engineer",
                            image: "/team/abhishek_patel.jpeg",
                            description: "Hardware and embedded firmware lead.",
                            linkedin: "",
                          },
                        ],
                      },
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-slate-900 text-white text-xs font-bold cursor-pointer"
                >
                  <Plus size={14} /> Add Member
                </button>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputField
                  label="Section Tag"
                  value={draft.team.badge}
                  onChange={(v) =>
                    setDraft({ ...draft, team: { ...draft.team, badge: v } })
                  }
                />
                <InputField
                  label="Section Heading"
                  value={draft.team.heading}
                  onChange={(v) =>
                    setDraft({ ...draft, team: { ...draft.team, heading: v } })
                  }
                />
              </div>
              <TextAreaField
                label="Section Description"
                rows={2}
                value={draft.team.description}
                onChange={(v) =>
                  setDraft({ ...draft, team: { ...draft.team, description: v } })
                }
              />
              <div className="space-y-4">
                {draft.team.members.map((member, idx) => (
                  <div
                    key={idx}
                    className="p-4 rounded-xl bg-slate-50 border border-slate-200 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-500">
                        Member #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            team: {
                              ...draft.team,
                              members: draft.team.members.filter((_, j) => j !== idx),
                            },
                          })
                        }
                        className="text-xs font-bold text-red-600 inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 size={13} /> Remove
                      </button>
                    </div>
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                      <InputField
                        label="Full Name"
                        value={member.name}
                        onChange={(v) => {
                          const next = [...draft.team.members];
                          next[idx] = { ...next[idx], name: v };
                          setDraft({
                            ...draft,
                            team: { ...draft.team, members: next },
                          });
                        }}
                      />
                      <InputField
                        label="Role / Title"
                        value={member.role}
                        onChange={(v) => {
                          const next = [...draft.team.members];
                          next[idx] = { ...next[idx], role: v };
                          setDraft({
                            ...draft,
                            team: { ...draft.team, members: next },
                          });
                        }}
                      />
                      <InputField
                        label="Photo Path / URL"
                        value={member.image}
                        onChange={(v) => {
                          const next = [...draft.team.members];
                          next[idx] = { ...next[idx], image: v };
                          setDraft({
                            ...draft,
                            team: { ...draft.team, members: next },
                          });
                        }}
                      />
                      <InputField
                        label="LinkedIn URL"
                        value={member.linkedin}
                        onChange={(v) => {
                          const next = [...draft.team.members];
                          next[idx] = { ...next[idx], linkedin: v };
                          setDraft({
                            ...draft,
                            team: { ...draft.team, members: next },
                          });
                        }}
                      />
                    </div>
                    <TextAreaField
                      label="Bio"
                      rows={2}
                      value={member.description}
                      onChange={(v) => {
                        const next = [...draft.team.members];
                        next[idx] = { ...next[idx], description: v };
                        setDraft({
                          ...draft,
                          team: { ...draft.team, members: next },
                        });
                      }}
                    />
                  </div>
                ))}
              </div>
            </section>
          )}

          {activeTab === "industries_blog" && (
            <div className="space-y-6">
              <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-4">
                <h2 className="text-lg font-extrabold text-slate-900">
                  Industries Page Copy
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <InputField
                    label="Eyebrow"
                    value={draft.industries.eyebrow}
                    onChange={(v) =>
                      setDraft({
                        ...draft,
                        industries: { ...draft.industries, eyebrow: v },
                      })
                    }
                  />
                  <InputField
                    label="Heading Line 1"
                    value={draft.industries.headingLine1}
                    onChange={(v) =>
                      setDraft({
                        ...draft,
                        industries: { ...draft.industries, headingLine1: v },
                      })
                    }
                  />
                  <InputField
                    label="Heading Highlight"
                    value={draft.industries.headingHighlight}
                    onChange={(v) =>
                      setDraft({
                        ...draft,
                        industries: { ...draft.industries, headingHighlight: v },
                      })
                    }
                  />
                </div>
                <TextAreaField
                  label="Industries Description"
                  rows={2}
                  value={draft.industries.description}
                  onChange={(v) =>
                    setDraft({
                      ...draft,
                      industries: { ...draft.industries, description: v },
                    })
                  }
                />
              </section>

              <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-4">
                <h2 className="text-lg font-extrabold text-slate-900">
                  Blog Featured Article &amp; Header
                </h2>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <InputField
                    label="Blog Eyebrow"
                    value={draft.blog.eyebrow}
                    onChange={(v) =>
                      setDraft({ ...draft, blog: { ...draft.blog, eyebrow: v } })
                    }
                  />
                  <InputField
                    label="Heading Prefix"
                    value={draft.blog.headingPrefix}
                    onChange={(v) =>
                      setDraft({
                        ...draft,
                        blog: { ...draft.blog, headingPrefix: v },
                      })
                    }
                  />
                  <InputField
                    label="Heading Highlight"
                    value={draft.blog.headingHighlight}
                    onChange={(v) =>
                      setDraft({
                        ...draft,
                        blog: { ...draft.blog, headingHighlight: v },
                      })
                    }
                  />
                </div>
                <InputField
                  label="Featured Article Title"
                  value={draft.blog.featured.title}
                  onChange={(v) =>
                    setDraft({
                      ...draft,
                      blog: {
                        ...draft.blog,
                        featured: { ...draft.blog.featured, title: v },
                      },
                    })
                  }
                />
                <TextAreaField
                  label="Featured Article Excerpt"
                  rows={2}
                  value={draft.blog.featured.excerpt}
                  onChange={(v) =>
                    setDraft({
                      ...draft,
                      blog: {
                        ...draft.blog,
                        featured: { ...draft.blog.featured, excerpt: v },
                      },
                    })
                  }
                />
              </section>
            </div>
          )}

          {activeTab === "cta" && (
            <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-4">
              <h2 className="text-lg font-extrabold text-slate-900">
                Bottom Call-to-Action Banner
              </h2>
              <InputField
                label="CTA Tag"
                value={draft.cta.tag}
                onChange={(v) =>
                  setDraft({ ...draft, cta: { ...draft.cta, tag: v } })
                }
              />
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <InputField
                  label="Heading Line 1"
                  value={draft.cta.headingLine1}
                  onChange={(v) =>
                    setDraft({ ...draft, cta: { ...draft.cta, headingLine1: v } })
                  }
                />
                <InputField
                  label="Heading Highlight"
                  value={draft.cta.headingHighlight}
                  onChange={(v) =>
                    setDraft({
                      ...draft,
                      cta: { ...draft.cta, headingHighlight: v },
                    })
                  }
                />
                <InputField
                  label="Heading Line 3"
                  value={draft.cta.headingLine3}
                  onChange={(v) =>
                    setDraft({ ...draft, cta: { ...draft.cta, headingLine3: v } })
                  }
                />
              </div>
              <TextAreaField
                label="Description"
                rows={2}
                value={draft.cta.description}
                onChange={(v) =>
                  setDraft({ ...draft, cta: { ...draft.cta, description: v } })
                }
              />
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputField
                  label="Primary CTA Label"
                  value={draft.cta.primaryCtaLabel}
                  onChange={(v) =>
                    setDraft({
                      ...draft,
                      cta: { ...draft.cta, primaryCtaLabel: v },
                    })
                  }
                />
                <InputField
                  label="Primary CTA Link"
                  value={draft.cta.primaryCtaHref}
                  onChange={(v) =>
                    setDraft({
                      ...draft,
                      cta: { ...draft.cta, primaryCtaHref: v },
                    })
                  }
                />
                <InputField
                  label="Secondary CTA Label"
                  value={draft.cta.secondaryCtaLabel}
                  onChange={(v) =>
                    setDraft({
                      ...draft,
                      cta: { ...draft.cta, secondaryCtaLabel: v },
                    })
                  }
                />
                <InputField
                  label="Secondary CTA Link"
                  value={draft.cta.secondaryCtaHref}
                  onChange={(v) =>
                    setDraft({
                      ...draft,
                      cta: { ...draft.cta, secondaryCtaHref: v },
                    })
                  }
                />
              </div>
            </section>
          )}

          {activeTab === "legal" && (
            <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-4">
              <h2 className="text-lg font-extrabold text-slate-900">
                Legal Entity, DPDP Compliance &amp; Policy Notices
              </h2>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <InputField
                  label="Registered Legal Entity Name"
                  value={draft.legal.entityLegalName}
                  onChange={(v) =>
                    setDraft({
                      ...draft,
                      legal: { ...draft.legal, entityLegalName: v },
                    })
                  }
                />
                <InputField
                  label="LLPIN / Registration Note"
                  value={draft.legal.llpinOrReg}
                  onChange={(v) =>
                    setDraft({
                      ...draft,
                      legal: { ...draft.legal, llpinOrReg: v },
                    })
                  }
                />
                <InputField
                  label="Exclusive Jurisdiction"
                  value={draft.legal.jurisdictionCity}
                  onChange={(v) =>
                    setDraft({
                      ...draft,
                      legal: { ...draft.legal, jurisdictionCity: v },
                    })
                  }
                />
                <InputField
                  label="Last Updated Date"
                  value={draft.legal.lastUpdatedDate}
                  onChange={(v) =>
                    setDraft({
                      ...draft,
                      legal: { ...draft.legal, lastUpdatedDate: v },
                    })
                  }
                />
                <InputField
                  label="Grievance Officer Name"
                  value={draft.legal.grievanceOfficerName}
                  onChange={(v) =>
                    setDraft({
                      ...draft,
                      legal: { ...draft.legal, grievanceOfficerName: v },
                    })
                  }
                />
                <InputField
                  label="Grievance Officer Email"
                  value={draft.legal.grievanceOfficerEmail}
                  onChange={(v) =>
                    setDraft({
                      ...draft,
                      legal: { ...draft.legal, grievanceOfficerEmail: v },
                    })
                  }
                />
              </div>
              <TextAreaField
                label="Registered Office Address"
                rows={2}
                value={draft.legal.registeredOffice}
                onChange={(v) =>
                  setDraft({
                    ...draft,
                    legal: { ...draft.legal, registeredOffice: v },
                  })
                }
              />
              <TextAreaField
                label="Privacy Compliance Statutory Note (DPDP Act 2023)"
                rows={2}
                value={draft.legal.privacyIntroNote}
                onChange={(v) =>
                  setDraft({
                    ...draft,
                    legal: { ...draft.legal, privacyIntroNote: v },
                  })
                }
              />
              <TextAreaField
                label="Commercial Contract / SOW Separation Clause"
                rows={2}
                value={draft.legal.termsDisclaimerNote}
                onChange={(v) =>
                  setDraft({
                    ...draft,
                    legal: { ...draft.legal, termsDisclaimerNote: v },
                  })
                }
              />
              <TextAreaField
                label="Engineering & Life-Safety Liability Disclaimer"
                rows={2}
                value={draft.legal.engineeringSafetyNote}
                onChange={(v) =>
                  setDraft({
                    ...draft,
                    legal: { ...draft.legal, engineeringSafetyNote: v },
                  })
                }
              />
              <TextAreaField
                label="Refund & Engagement Policy Clause"
                rows={2}
                value={draft.legal.refundEngagementNote}
                onChange={(v) =>
                  setDraft({
                    ...draft,
                    legal: { ...draft.legal, refundEngagementNote: v },
                  })
                }
              />
            </section>
          )}

          {activeTab === "enquiries" && (
            <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">
                    Contact Form Enquiries
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Enquiries are saved here and forwarded automatically to{" "}
                    <strong>hardvantatechnology@gmail.com</strong>.
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={testingEmail}
                    onClick={() => void handleTestEmail()}
                    className="px-3 py-1.5 rounded-lg bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
                  >
                    {testingEmail ? "Testing..." : "Send Test Email"}
                  </button>
                  <button
                    type="button"
                    onClick={() => void loadEnquiries()}
                    className="px-3 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                  >
                    Refresh
                  </button>
                </div>
              </div>

              {emailStatusNote && (
                <div className="p-3 rounded-xl bg-blue-50 border border-blue-200 text-xs font-medium text-blue-900 leading-relaxed">
                  {emailStatusNote}
                </div>
              )}

              {loadingEnquiries ? (
                <p className="text-sm text-slate-500">Loading enquiries...</p>
              ) : enquiries.length === 0 ? (
                <p className="text-sm text-slate-500 py-6 text-center border border-dashed border-slate-200 rounded-xl">
                  No contact enquiries submitted yet.
                </p>
              ) : (
                <div className="space-y-3">
                  {enquiries.map((item) => (
                    <div
                      key={item.id}
                      className="p-4 rounded-xl border border-slate-200 bg-slate-50 space-y-2"
                    >
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-sm font-extrabold text-slate-900">
                            {item.name} ·{" "}
                            <span className="font-medium text-slate-600">
                              {item.subject}
                            </span>
                          </p>
                          <p className="text-xs text-slate-500">
                            {item.email} · +91 {item.phone}
                          </p>
                        </div>
                        <div className="flex items-center gap-2">
                          <select
                            value={item.status}
                            onChange={(e) =>
                              void updateEnquiryStatus(
                                item.id,
                                e.target.value as ContactEnquiry["status"]
                              )
                            }
                            className="text-xs font-bold px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white text-slate-700"
                          >
                            <option value="new">New</option>
                            <option value="reviewed">Reviewed</option>
                            <option value="archived">Archived</option>
                          </select>
                          <button
                            type="button"
                            onClick={() => void removeEnquiry(item.id)}
                            className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                            aria-label="Delete enquiry"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </div>
                      <p className="text-sm text-slate-700 whitespace-pre-wrap">
                        {item.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {activeTab === "admins" && (
            <section className="bg-white border border-slate-200 rounded-2xl p-4 sm:p-6 space-y-5">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Authorized Website Administrators
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Primary Owner: <strong>hardvantatechnology@gmail.com</strong>{" "}
                  (always authorized). Your current UID:{" "}
                  <code className="font-mono bg-slate-100 px-1.5 py-0.5 rounded">
                    {user.uid}
                  </code>
                </p>
              </div>

              <form
                onSubmit={handleAddAdmin}
                className="grid grid-cols-1 md:grid-cols-3 gap-3 items-end p-4 rounded-xl bg-slate-50 border border-slate-200"
              >
                <InputField
                  label="Firebase User UID"
                  value={newAdminUid}
                  onChange={setNewAdminUid}
                  placeholder="e.g. abc123XYZ..."
                />
                <InputField
                  label="Verified Google Email"
                  type="email"
                  value={newAdminEmail}
                  onChange={setNewAdminEmail}
                  placeholder="colleague@hardvantatechnologies.in"
                />
                <button
                  type="submit"
                  className="w-full min-h-[44px] px-4 py-2.5 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-blue-600 cursor-pointer"
                >
                  Grant Admin Access
                </button>
              </form>

              <div className="space-y-2">
                {admins.length === 0 ? (
                  <p className="text-xs text-slate-500">
                    No secondary administrators added.
                  </p>
                ) : (
                  admins.map((a) => (
                    <div
                      key={a.uid}
                      className="flex items-center justify-between px-4 py-3 rounded-xl border border-slate-200"
                    >
                      <div>
                        <p className="text-sm font-bold text-slate-900">
                          {a.email}
                        </p>
                        <p className="text-xs font-mono text-slate-500">{a.uid}</p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleRemoveAdmin(a.uid)}
                        className="text-xs font-bold text-red-600 hover:underline cursor-pointer"
                      >
                        Revoke
                      </button>
                    </div>
                  ))
                )}
              </div>
            </section>
          )}
        </div>
      </div>
    </div>
  );
}
