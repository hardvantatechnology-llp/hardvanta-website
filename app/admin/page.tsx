"use client";

import React, { useEffect, useState, useCallback, useMemo } from "react";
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
  Eye,
  EyeOff,
  Mail,
  KeyRound,
  RefreshCw,
  MessageSquareQuote,
  Search,
  Image as ImageIcon,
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
  | "testimonials"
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

const NAV_GROUPS: {
  heading: string;
  items: {
    id: TabId;
    label: string;
    icon: React.ComponentType<{ size?: number; className?: string }>;
  }[];
}[] = [
  {
    heading: "Website Content",
    items: [
      { id: "brand", label: "Brand & Navbar", icon: Building2 },
      { id: "hero", label: "Hero & Image", icon: Sparkles },
      { id: "about", label: "About Section", icon: LayoutDashboard },
      { id: "services", label: "Services", icon: Wrench },
      { id: "research", label: "Research", icon: FlaskConical },
      { id: "partners", label: "Our Partners", icon: Handshake },
      { id: "testimonials", label: "Testimonials", icon: MessageSquareQuote },
      { id: "team", label: "Team", icon: Users },
      { id: "industries_blog", label: "Industries & Blog", icon: FileText },
      { id: "cta", label: "CTA Banner", icon: Megaphone },
    ],
  },
  {
    heading: "Operations & Governance",
    items: [
      { id: "enquiries", label: "Enquiries Inbox", icon: Inbox },
      { id: "legal", label: "Legal & Policies", icon: Scale },
      { id: "admins", label: "Admin Access", icon: ShieldAlert },
    ],
  },
];

const ALL_TABS = NAV_GROUPS.flatMap((group) => group.items);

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
      <span className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">
        {label}
      </span>
      <input
        type={type}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        className="w-full min-h-[42px] px-3.5 py-2 text-base sm:text-sm text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-colors"
      />
    </label>
  );
}

function TextAreaField({
  label,
  value,
  onChange,
  rows = 3,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  rows?: number;
  placeholder?: string;
}) {
  return (
    <label className="block">
      <span className="block text-[11px] font-bold text-slate-600 uppercase tracking-wider mb-1.5">
        {label}
      </span>
      <textarea
        rows={rows}
        value={value}
        placeholder={placeholder}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3.5 py-2.5 text-base sm:text-sm text-slate-900 bg-white border border-slate-200 rounded-lg focus:outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-colors"
      />
    </label>
  );
}

function formatEnquiryDate(createdAt?: { toDate?: () => Date }): string {
  if (!createdAt || typeof createdAt.toDate !== "function") return "Recent";
  try {
    return createdAt.toDate().toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    });
  } catch {
    return "Recent";
  }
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
    signInWithEmail,
    sendResetPasswordEmail,
    resendVerificationEmail,
    refreshAdminSession,
    signOutAdmin,
    saveSiteContent,
    resetSiteContent,
  } = useSiteContent();

  const [loginEmail, setLoginEmail] = useState("hardvantatechnology@gmail.com");
  const [loginPassword, setLoginPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [authNotice, setAuthNotice] = useState<string | null>(null);

  const [activeTab, setActiveTab] = useState<TabId>("brand");
  const [editedDraft, setEditedDraft] = useState<SiteContent | null>(null);
  const draft = editedDraft ?? content;
  const setDraft = setEditedDraft;
  const [saving, setSaving] = useState(false);
  const [statusMsg, setStatusMsg] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  // Enquiries state
  const [enquiries, setEnquiries] = useState<ContactEnquiry[]>([]);
  const [loadingEnquiries, setLoadingEnquiries] = useState(false);
  const [enquiryFilter, setEnquiryFilter] = useState<"all" | "new" | "reviewed" | "archived">(
    "all"
  );
  const [enquirySearch, setEnquirySearch] = useState("");
  const [testingEmail, setTestingEmail] = useState(false);
  const [emailStatusNote, setEmailStatusNote] = useState<string | null>(null);

  // Secondary admins state
  const [admins, setAdmins] = useState<AdminRecord[]>([]);
  const [newAdminUid, setNewAdminUid] = useState("");
  const [newAdminEmail, setNewAdminEmail] = useState("");

  const [heroImageBroken, setHeroImageBroken] = useState(false);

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
        const fsRes = await fetch(
          "https://formsubmit.co/ajax/hardvantatechnology@gmail.com",
          {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Accept: "application/json",
            },
            body: JSON.stringify({
              name: "Hardvanta Admin Test",
              email: "hardvantatechnology@gmail.com",
              phone: "+91 9170546395",
              subject: "Test Email Delivery Check",
              message:
                "Verification message sent from Hardvanta Admin Panel to confirm contact form email delivery.",
              _subject: "[Hardvanta Contact] Test Email Delivery Check",
              _template: "table",
              _captcha: "false",
            }),
          }
        );
        const fsData = (await fsRes.json().catch(() => ({}))) as {
          success?: string | boolean;
          message?: string;
        };
        const msgLower = String(fsData.message || "").toLowerCase();
        if (msgLower.includes("activation")) {
          setEmailStatusNote(
            "One-time activation link sent to hardvantatechnology@gmail.com! Check Gmail (including Spam/Promotions) and click Activate Form."
          );
        } else if (fsRes.ok && (fsData.success === "true" || fsData.success === true)) {
          setEmailStatusNote(
            "Test email delivered to hardvantatechnology@gmail.com via FormSubmit relay."
          );
        } else {
          setEmailStatusNote(
            fsData.message ||
              data.error ||
              "Add SMTP_USER and SMTP_PASS (Google App Password) in your hosting environment variables for instant Gmail delivery."
          );
        }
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
        setLoadingEnquiries(true);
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
        } finally {
          if (active) {
            setLoadingEnquiries(false);
          }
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

  const filteredEnquiries = useMemo(() => {
    const q = enquirySearch.trim().toLowerCase();
    return enquiries.filter((item) => {
      if (enquiryFilter !== "all" && item.status !== enquiryFilter) {
        return false;
      }
      if (!q) return true;
      return (
        item.name.toLowerCase().includes(q) ||
        item.email.toLowerCase().includes(q) ||
        item.subject.toLowerCase().includes(q) ||
        item.phone.toLowerCase().includes(q) ||
        item.message.toLowerCase().includes(q)
      );
    });
  }, [enquiries, enquiryFilter, enquirySearch]);

  const enquiryCounts = useMemo(
    () => ({
      all: enquiries.length,
      new: enquiries.filter((e) => e.status === "new").length,
      reviewed: enquiries.filter((e) => e.status === "reviewed").length,
      archived: enquiries.filter((e) => e.status === "archived").length,
    }),
    [enquiries]
  );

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
        text: error instanceof Error ? error.message : "Failed to publish changes.",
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
        text: error instanceof Error ? error.message : "Failed to reset content.",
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

  async function handleEmailSignInSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setAuthNotice(null);
    await signInWithEmail(loginEmail, loginPassword);
  }

  async function handlePasswordReset() {
    setAuthNotice(null);
    const ok = await sendResetPasswordEmail(loginEmail);
    if (ok) {
      setAuthNotice(
        `If an account exists for ${loginEmail.trim()}, a password setup/reset link has been sent. Check your inbox (and Spam/Promotions).`
      );
    }
  }

  async function handleResendVerification() {
    setAuthNotice(null);
    const ok = await resendVerificationEmail();
    if (ok) {
      setAuthNotice(
        "Verification email sent! Open the link in your inbox, then click 'I've Verified — Refresh'."
      );
    }
  }

  if (!authReady) {
    return (
      <main className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
        <div className="bg-white border border-slate-200 rounded-xl px-8 py-6 text-center">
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
      <main className="min-h-screen bg-slate-100 flex items-center justify-center p-4 sm:p-6 lg:p-10">
        <div className="max-w-4xl w-full bg-white border border-slate-200 rounded-2xl overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left Executive Context Panel */}
          <div className="lg:col-span-5 bg-slate-900 text-white p-7 sm:p-9 flex flex-col justify-between">
            <div>
              <p className="text-xs font-bold tracking-[0.18em] uppercase text-blue-400 mb-3">
                Hardvanta Technologies LLP
              </p>
              <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white leading-tight mb-4 text-balance">
                Website Content &amp; Operations Console
              </h1>
              <p className="text-sm text-slate-300 leading-relaxed">
                Manage homepage copy, engineering services, strategic partners,
                client testimonials, legal policies, and incoming client enquiries
                in one workspace.
              </p>
            </div>

            <div className="mt-8 pt-6 border-t border-slate-800 space-y-2 text-xs text-slate-400">
              <p className="font-semibold text-slate-200">
                Protected Administrative Access
              </p>
              <p>
                Authorized sessions enforce verified administrator identity and
                audit attribution on every published change.
              </p>
            </div>
          </div>

          {/* Right Form Panel */}
          <div className="lg:col-span-7 p-6 sm:p-9 flex flex-col justify-center">
            <div className="mb-6">
              <h2 className="text-xl font-black text-slate-900 mb-1">
                Administrator Sign-In
              </h2>
              <p className="text-sm text-slate-500">
                Enter your administrator credentials to unlock the CMS workspace.
              </p>
            </div>

            {authError && (
              <div className="mb-4 p-3.5 rounded-xl bg-red-50 border border-red-200 text-left text-xs text-red-700 leading-relaxed flex items-start gap-2">
                <AlertCircle size={15} className="shrink-0 mt-0.5 text-red-600" />
                <span>{authError}</span>
              </div>
            )}

            {authNotice && (
              <div className="mb-4 p-3.5 rounded-xl bg-emerald-50 border border-emerald-200 text-left text-xs text-emerald-800 leading-relaxed flex items-start gap-2">
                <CheckCircle2 size={15} className="shrink-0 mt-0.5 text-emerald-600" />
                <span>{authNotice}</span>
              </div>
            )}

            <form
              onSubmit={(e) => void handleEmailSignInSubmit(e)}
              className="space-y-4"
            >
              <label className="block text-left">
                <span className="block text-xs font-bold uppercase tracking-wider text-slate-600 mb-1.5">
                  Admin Email
                </span>
                <div className="relative">
                  <Mail
                    size={15}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                  />
                  <input
                    type="email"
                    autoComplete="email"
                    value={loginEmail}
                    onChange={(e) => setLoginEmail(e.target.value)}
                    placeholder="hardvantatechnology@gmail.com"
                    required
                    className="w-full min-h-[44px] pl-10 pr-3.5 py-2.5 text-base sm:text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
                  />
                </div>
              </label>

              <label className="block text-left">
                <div className="flex items-center justify-between mb-1.5">
                  <span className="block text-xs font-bold uppercase tracking-wider text-slate-600">
                    Password
                  </span>
                  <button
                    type="button"
                    disabled={signingIn}
                    onClick={() => void handlePasswordReset()}
                    className="text-xs font-semibold text-blue-600 hover:underline cursor-pointer disabled:opacity-50"
                  >
                    Forgot / Set Password?
                  </button>
                </div>
                <div className="relative">
                  <KeyRound
                    size={15}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                  />
                  <input
                    type={showPassword ? "text" : "password"}
                    autoComplete="current-password"
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter admin password"
                    required
                    className="w-full min-h-[44px] pl-10 pr-11 py-2.5 text-base sm:text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                  >
                    {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                  </button>
                </div>
              </label>

              <button
                type="submit"
                disabled={signingIn}
                className="w-full min-h-[46px] inline-flex items-center justify-center gap-2 px-5 py-3 bg-slate-900 text-white text-sm font-bold rounded-xl hover:bg-blue-600 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
              >
                <LogIn size={16} />
                <span>{signingIn ? "Signing In..." : "Sign In"}</span>
              </button>
            </form>

            <div className="my-5 flex items-center gap-3">
              <div className="h-px flex-1 bg-slate-200" />
              <span className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                or
              </span>
              <div className="h-px flex-1 bg-slate-200" />
            </div>

            <button
              type="button"
              disabled={signingIn}
              onClick={() => {
                setAuthNotice(null);
                void signInAdmin();
              }}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-white border border-slate-200 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-50 disabled:opacity-60 transition-colors cursor-pointer whitespace-nowrap"
            >
              <span>Continue with Google</span>
            </button>

            <div className="mt-6 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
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
        </div>
      </main>
    );
  }

  if (!user.emailVerified) {
    return (
      <main className="min-h-screen bg-slate-100 flex items-center justify-center p-4 sm:p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 text-center">
          <h1 className="text-xl font-black text-slate-900 mb-2">
            Verify Your Email Address
          </h1>
          <p className="text-sm text-slate-600 leading-relaxed mb-4">
            Signed in as <strong>{user.email}</strong>. Security rules require a
            verified email address before editing website content or viewing
            enquiries.
          </p>

          {authError && (
            <div className="mb-4 p-3 rounded-xl bg-red-50 border border-red-200 text-left text-xs text-red-700">
              {authError}
            </div>
          )}

          {authNotice && (
            <div className="mb-4 p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-left text-xs text-emerald-800">
              {authNotice}
            </div>
          )}

          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              disabled={signingIn}
              onClick={() => void handleResendVerification()}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-blue-600 text-white text-xs font-bold rounded-xl hover:bg-blue-700 disabled:opacity-60 cursor-pointer"
            >
              <Mail size={14} />
              <span>{signingIn ? "Sending..." : "Send Verification Email"}</span>
            </button>
            <button
              type="button"
              disabled={signingIn}
              onClick={() => void refreshAdminSession()}
              className="w-full min-h-[44px] inline-flex items-center justify-center gap-2 px-4 py-2.5 bg-slate-900 text-white text-xs font-bold rounded-xl hover:bg-slate-800 disabled:opacity-60 cursor-pointer"
            >
              <RefreshCw size={14} />
              <span>I&apos;ve Verified — Refresh Session</span>
            </button>
            <button
              type="button"
              onClick={() => void signOutAdmin()}
              className="w-full min-h-[40px] px-4 py-2 bg-slate-100 text-slate-700 text-xs font-bold rounded-xl hover:bg-slate-200 cursor-pointer"
            >
              Sign Out
            </button>
          </div>
        </div>
      </main>
    );
  }

  if (!isAdmin) {
    return (
      <main className="min-h-screen bg-slate-100 flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-8 text-center">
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

  const activeTabInfo = ALL_TABS.find((t) => t.id === activeTab);
  const hasUnsavedChanges = editedDraft !== null;

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col lg:flex-row">
      {/* SIDEBAR NAVIGATION */}
      <aside className="w-full lg:w-[264px] bg-slate-900 text-slate-300 border-b lg:border-b-0 lg:border-r border-slate-800 shrink-0 flex flex-col">
        <div className="px-5 py-4 border-b border-slate-800 flex items-center justify-between gap-3">
          <div className="min-w-0">
            <p className="text-[11px] font-bold tracking-[0.16em] uppercase text-blue-400">
              Hardvanta CMS
            </p>
            <h1 className="text-base font-black text-white truncate">
              Site Control Panel
            </h1>
          </div>
          <button
            type="button"
            onClick={() => void signOutAdmin()}
            className="lg:hidden inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-slate-700 text-xs font-bold text-slate-200 hover:bg-slate-800 cursor-pointer whitespace-nowrap shrink-0"
          >
            <LogOut size={13} />
            <span>Sign Out</span>
          </button>
        </div>

        <nav className="p-3 flex lg:flex-col gap-4 overflow-x-auto lg:overflow-y-auto">
          {NAV_GROUPS.map((group) => (
            <div key={group.heading} className="flex lg:flex-col gap-1 shrink-0">
              <p className="hidden lg:block px-3 pt-1 pb-1.5 text-[11px] font-bold uppercase tracking-wider text-slate-500">
                {group.heading}
              </p>
              {group.items.map((tab) => {
                const Icon = tab.icon;
                const active = activeTab === tab.id;
                let itemCount: number | null = null;
                if (tab.id === "services") itemCount = draft.services.items.length;
                if (tab.id === "research") itemCount = draft.research.items.length;
                if (tab.id === "partners") itemCount = draft.partners.items.length;
                if (tab.id === "testimonials") itemCount = draft.testimonials.items.length;
                if (tab.id === "team") itemCount = draft.team.members.length;
                if (tab.id === "enquiries" && enquiries.length > 0) {
                  itemCount = enquiries.length;
                }

                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => setActiveTab(tab.id)}
                    className={`flex items-center justify-between gap-2.5 px-3 py-2.5 rounded-lg text-xs font-semibold whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                      active
                        ? "bg-blue-600 text-white"
                        : "text-slate-300 hover:bg-slate-800/80 hover:text-white"
                    }`}
                  >
                    <span className="inline-flex items-center gap-2.5">
                      <Icon size={15} className="shrink-0" />
                      <span>{tab.label}</span>
                    </span>
                    {itemCount !== null && (
                      <span
                        className={`text-[11px] font-mono tabular-nums ${
                          active ? "text-blue-100" : "text-slate-500"
                        }`}
                      >
                        {itemCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          ))}
        </nav>

        <div className="mt-auto p-4 border-t border-slate-800 hidden lg:block">
          <p className="text-[11px] uppercase tracking-wider font-bold text-slate-500 mb-1">
            Signed In As
          </p>
          <p className="text-xs font-semibold text-slate-200 truncate">
            {user.email}
          </p>
          <button
            type="button"
            onClick={() => void signOutAdmin()}
            className="mt-3 w-full inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg border border-slate-700 text-xs font-bold text-slate-300 hover:text-white hover:bg-slate-800 cursor-pointer transition-colors"
          >
            <LogOut size={13} />
            <span>Sign Out</span>
          </button>
        </div>
      </aside>

      {/* MAIN WORKSPACE */}
      <div className="flex-1 min-w-0 flex flex-col">
        {/* TOP HEADER */}
        <header className="bg-white border-b border-slate-200 px-4 sm:px-6 lg:px-8 py-3.5 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 sticky top-0 z-20">
          <div className="flex items-center gap-2 text-xs font-medium text-slate-500 min-w-0">
            <span className="whitespace-nowrap">Admin Panel</span>
            <span aria-hidden="true">/</span>
            <span className="font-bold text-slate-900 truncate">
              {activeTabInfo?.label}
            </span>
            {hasUnsavedChanges && (
              <>
                <span className="text-slate-300" aria-hidden="true">
                  ·
                </span>
                <span className="text-amber-700 font-bold whitespace-nowrap">
                  Unsaved edits
                </span>
              </>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Link
              href="/"
              target="_blank"
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0"
            >
              <span>View Site</span>
              <ExternalLink size={13} />
            </Link>

            {hasUnsavedChanges && (
              <button
                type="button"
                onClick={() => setEditedDraft(null)}
                disabled={saving}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-600 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
              >
                Discard
              </button>
            )}

            <button
              type="button"
              onClick={() => void handleReset()}
              disabled={saving}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-xs font-bold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50"
            >
              <RotateCcw size={13} />
              <span>Reset Defaults</span>
            </button>

            <button
              type="button"
              onClick={() => void handlePublish()}
              disabled={saving}
              className="inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-lg bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-50 flex-1 sm:flex-initial"
            >
              <Save size={14} />
              <span>{saving ? "Publishing..." : "Publish Changes"}</span>
            </button>
          </div>
        </header>

        {/* WORKSPACE OVERVIEW STRIP */}
        <div className="px-4 sm:px-6 lg:px-8 pt-5">
          <div className="max-w-5xl w-full bg-white border border-slate-200 rounded-xl grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-slate-200 overflow-hidden">
            <button
              type="button"
              onClick={() => setActiveTab("services")}
              className="p-4 text-left hover:bg-slate-50/80 transition-colors cursor-pointer border-r border-slate-200 lg:border-r-0"
            >
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Services
              </p>
              <p className="mt-1 text-2xl font-black text-slate-900 tabular-nums">
                {draft.services.items.length}
              </p>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("partners")}
              className="p-4 text-left hover:bg-slate-50/80 transition-colors cursor-pointer"
            >
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Partners
              </p>
              <p className="mt-1 text-2xl font-black text-slate-900 tabular-nums">
                {draft.partners.items.length}
              </p>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("testimonials")}
              className="p-4 text-left hover:bg-slate-50/80 transition-colors cursor-pointer border-r border-slate-200 lg:border-r-0"
            >
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Testimonials
              </p>
              <p className="mt-1 text-2xl font-black text-slate-900 tabular-nums">
                {draft.testimonials.items.length}
              </p>
            </button>

            <button
              type="button"
              onClick={() => setActiveTab("enquiries")}
              className="p-4 text-left hover:bg-slate-50/80 transition-colors cursor-pointer"
            >
              <p className="text-[11px] font-bold uppercase tracking-wider text-slate-500">
                Team &amp; Inbox
              </p>
              <p className="mt-1 text-2xl font-black text-slate-900 tabular-nums">
                {draft.team.members.length}
                <span className="text-xs font-semibold text-slate-500 ml-2">
                  members
                </span>
              </p>
            </button>
          </div>
        </div>

        {/* STATUS BANNER */}
        {statusMsg && (
          <div className="px-4 sm:px-6 lg:px-8 pt-4">
            <div
              className={`max-w-5xl w-full px-4 py-3 rounded-xl border text-sm font-semibold flex items-center gap-2.5 ${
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
          </div>
        )}

        {/* FORM CONTENT */}
        <div className="p-4 sm:p-6 lg:p-8 max-w-5xl w-full space-y-6">
          {activeTab === "brand" && (
            <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-7 space-y-5">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Company Brand, Logo &amp; Contact Info
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Updates navigation branding, footer contact blocks, and legal
                  entity details site-wide.
                </p>
              </div>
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
            <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-7 space-y-5">
              <div>
                <h2 className="text-lg font-extrabold text-slate-900">
                  Hero Section &amp; Featured Visual
                </h2>
                <p className="text-xs text-slate-500 mt-1">
                  Controls the primary above-the-fold headline, CTA actions, and
                  hero showcase visual.
                </p>
              </div>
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
              <div className="pt-4 border-t border-slate-100 space-y-4">
                <div className="flex flex-col sm:flex-row gap-4 items-start">
                  <div className="w-full sm:w-52 aspect-video rounded-lg border border-slate-200 bg-slate-100 overflow-hidden shrink-0 flex items-center justify-center">
                    {!heroImageBroken && draft.hero.imageUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={draft.hero.imageUrl}
                        alt={draft.hero.imageAlt || "Hero preview"}
                        referrerPolicy="no-referrer"
                        onError={() => setHeroImageBroken(true)}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="flex flex-col items-center text-slate-400 text-xs gap-1">
                        <ImageIcon size={20} />
                        <span>No preview</span>
                      </div>
                    )}
                  </div>
                  <div className="flex-1 w-full space-y-3">
                    <InputField
                      label="Hero Image Path / URL"
                      value={draft.hero.imageUrl}
                      onChange={(v) => {
                        setHeroImageBroken(false);
                        setDraft({ ...draft, hero: { ...draft.hero, imageUrl: v } });
                      }}
                    />
                    <div className="flex flex-wrap gap-2">
                      {IMAGE_PRESETS.map((preset) => (
                        <button
                          key={preset.url}
                          type="button"
                          onClick={() => {
                            setHeroImageBroken(false);
                            setDraft({
                              ...draft,
                              hero: { ...draft.hero, imageUrl: preset.url },
                            });
                          }}
                          className="px-2.5 py-1.5 rounded-lg text-xs font-semibold border border-slate-200 bg-slate-50 hover:bg-blue-50 hover:border-blue-300 text-slate-700 cursor-pointer whitespace-nowrap"
                        >
                          {preset.label}
                        </button>
                      ))}
                    </div>
                  </div>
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
            <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-7 space-y-5">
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
              <div className="space-y-3 pt-4 border-t border-slate-100">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Core Capability Items
                </p>
                <div className="divide-y divide-slate-100 border border-slate-200 rounded-xl overflow-hidden">
                  {draft.about.features.map((feat, i) => (
                    <div
                      key={i}
                      className="grid grid-cols-1 sm:grid-cols-2 gap-3 p-4 bg-white"
                    >
                      <InputField
                        label={`Capability ${i + 1} Title`}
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
                        label={`Capability ${i + 1} Subtitle`}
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
              </div>
            </section>
          )}

          {activeTab === "services" && (
            <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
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
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-blue-600 cursor-pointer whitespace-nowrap"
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
              <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
                {draft.services.items.map((item, idx) => (
                  <div key={idx} className="p-4 sm:p-5 bg-white space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-500 tabular-nums">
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
                        className="text-xs font-bold text-red-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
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
            <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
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
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-blue-600 cursor-pointer whitespace-nowrap"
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
              <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
                {draft.research.items.map((item, idx) => (
                  <div key={idx} className="p-4 sm:p-5 bg-white space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-500 tabular-nums">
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
                        className="text-xs font-bold text-red-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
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
            <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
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
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-blue-600 cursor-pointer whitespace-nowrap"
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

              <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
                {draft.partners.items.map((partner, idx) => (
                  <div key={idx} className="p-4 sm:p-5 bg-white space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-500 tabular-nums">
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
                        className="text-xs font-bold text-red-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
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

          {activeTab === "testimonials" && (
            <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">
                    Client Testimonials ({draft.testimonials.items.length})
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Displayed on the homepage with client attribution and measured
                    engineering outcomes.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() =>
                    setDraft({
                      ...draft,
                      testimonials: {
                        ...draft.testimonials,
                        items: [
                          ...draft.testimonials.items,
                          {
                            clientName: "Client Name",
                            role: "Director of Engineering",
                            company: "Partner Organization",
                            sector: "Industrial IoT",
                            location: "Noida, India",
                            quote:
                              "Share what engineering challenge Hardvanta solved and how the collaboration performed.",
                            outcome: "Quantified project outcome or deployment speed",
                          },
                        ],
                      },
                    })
                  }
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-blue-600 cursor-pointer whitespace-nowrap"
                >
                  <Plus size={14} /> Add Testimonial
                </button>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <InputField
                  label="Section Kicker"
                  value={draft.testimonials.badge}
                  onChange={(v) =>
                    setDraft({
                      ...draft,
                      testimonials: { ...draft.testimonials, badge: v },
                    })
                  }
                />
                <InputField
                  label="Heading Line 1"
                  value={draft.testimonials.headingLine1}
                  onChange={(v) =>
                    setDraft({
                      ...draft,
                      testimonials: { ...draft.testimonials, headingLine1: v },
                    })
                  }
                />
                <InputField
                  label="Heading Highlight"
                  value={draft.testimonials.headingHighlight}
                  onChange={(v) =>
                    setDraft({
                      ...draft,
                      testimonials: {
                        ...draft.testimonials,
                        headingHighlight: v,
                      },
                    })
                  }
                />
              </div>

              <TextAreaField
                label="Section Subtitle"
                rows={2}
                value={draft.testimonials.description}
                onChange={(v) =>
                  setDraft({
                    ...draft,
                    testimonials: { ...draft.testimonials, description: v },
                  })
                }
              />

              <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
                {draft.testimonials.items.map((item, idx) => (
                  <div key={idx} className="p-4 sm:p-5 bg-white space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-500 tabular-nums">
                        Testimonial #{idx + 1}
                      </span>
                      <button
                        type="button"
                        onClick={() =>
                          setDraft({
                            ...draft,
                            testimonials: {
                              ...draft.testimonials,
                              items: draft.testimonials.items.filter(
                                (_, j) => j !== idx
                              ),
                            },
                          })
                        }
                        className="text-xs font-bold text-red-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
                      >
                        <Trash2 size={13} /> Remove
                      </button>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <InputField
                        label="Client Full Name"
                        value={item.clientName}
                        onChange={(v) => {
                          const next = [...draft.testimonials.items];
                          next[idx] = { ...next[idx], clientName: v };
                          setDraft({
                            ...draft,
                            testimonials: { ...draft.testimonials, items: next },
                          });
                        }}
                      />
                      <InputField
                        label="Role / Title"
                        value={item.role}
                        onChange={(v) => {
                          const next = [...draft.testimonials.items];
                          next[idx] = { ...next[idx], role: v };
                          setDraft({
                            ...draft,
                            testimonials: { ...draft.testimonials, items: next },
                          });
                        }}
                      />
                      <InputField
                        label="Company / Organization"
                        value={item.company}
                        onChange={(v) => {
                          const next = [...draft.testimonials.items];
                          next[idx] = { ...next[idx], company: v };
                          setDraft({
                            ...draft,
                            testimonials: { ...draft.testimonials, items: next },
                          });
                        }}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                      <InputField
                        label="Engineering Sector"
                        value={item.sector}
                        onChange={(v) => {
                          const next = [...draft.testimonials.items];
                          next[idx] = { ...next[idx], sector: v };
                          setDraft({
                            ...draft,
                            testimonials: { ...draft.testimonials, items: next },
                          });
                        }}
                      />
                      <InputField
                        label="Location"
                        value={item.location}
                        onChange={(v) => {
                          const next = [...draft.testimonials.items];
                          next[idx] = { ...next[idx], location: v };
                          setDraft({
                            ...draft,
                            testimonials: { ...draft.testimonials, items: next },
                          });
                        }}
                      />
                      <InputField
                        label="Measured Outcome"
                        value={item.outcome}
                        placeholder="e.g. 42% faster fault detection"
                        onChange={(v) => {
                          const next = [...draft.testimonials.items];
                          next[idx] = { ...next[idx], outcome: v };
                          setDraft({
                            ...draft,
                            testimonials: { ...draft.testimonials, items: next },
                          });
                        }}
                      />
                    </div>

                    <TextAreaField
                      label="Client Quote"
                      rows={3}
                      value={item.quote}
                      onChange={(v) => {
                        const next = [...draft.testimonials.items];
                        next[idx] = { ...next[idx], quote: v };
                        setDraft({
                          ...draft,
                          testimonials: { ...draft.testimonials, items: next },
                        });
                      }}
                    />
                  </div>
                ))}
              </div>
            </section>
          )}

          {activeTab === "team" && (
            <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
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
                  className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-blue-600 cursor-pointer whitespace-nowrap"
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
              <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
                {draft.team.members.map((member, idx) => (
                  <div key={idx} className="p-4 sm:p-5 bg-white space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-500 tabular-nums">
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
                        className="text-xs font-bold text-red-600 hover:underline inline-flex items-center gap-1 cursor-pointer"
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
              <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-7 space-y-4">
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

              <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-7 space-y-4">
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
            <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-7 space-y-4">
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
            <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-7 space-y-4">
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
            <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-7 space-y-5">
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <h2 className="text-lg font-extrabold text-slate-900">
                    Contact Form Enquiries
                  </h2>
                  <p className="text-xs text-slate-500 mt-0.5">
                    Enquiries are stored in Firestore and forwarded automatically
                    to <strong>hardvantatechnology@gmail.com</strong>.
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    disabled={testingEmail}
                    onClick={() => void handleTestEmail()}
                    className="px-3.5 py-2 rounded-lg bg-blue-600 text-white text-xs font-bold hover:bg-blue-700 disabled:opacity-60 cursor-pointer whitespace-nowrap"
                  >
                    {testingEmail ? "Testing..." : "Send Test Email"}
                  </button>
                  <button
                    type="button"
                    onClick={() => void loadEnquiries()}
                    className="px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer whitespace-nowrap"
                  >
                    Refresh
                  </button>
                </div>
              </div>

              {emailStatusNote && (
                <div className="p-3.5 rounded-xl bg-blue-50 border border-blue-200 text-xs font-medium text-blue-900 leading-relaxed">
                  {emailStatusNote}
                </div>
              )}

              {/* Search + Segmented Status Filter */}
              <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
                <div className="relative flex-1">
                  <Search
                    size={15}
                    className="absolute left-3.5 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
                  />
                  <input
                    type="search"
                    value={enquirySearch}
                    onChange={(e) => setEnquirySearch(e.target.value)}
                    placeholder="Search by name, email, phone, or subject..."
                    className="w-full min-h-[40px] pl-9 pr-3.5 py-2 text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-lg focus:outline-none focus:bg-white focus:border-blue-600"
                  />
                </div>

                <div className="flex items-center gap-1 p-1 bg-slate-100 rounded-lg overflow-x-auto">
                  {(["all", "new", "reviewed", "archived"] as const).map((status) => (
                    <button
                      key={status}
                      type="button"
                      onClick={() => setEnquiryFilter(status)}
                      className={`px-3 py-1.5 rounded-md text-xs font-bold capitalize whitespace-nowrap transition-colors cursor-pointer ${
                        enquiryFilter === status
                          ? "bg-white text-slate-900 shadow-xs"
                          : "text-slate-600 hover:text-slate-900"
                      }`}
                    >
                      {status}{" "}
                      <span className="ml-1 text-[11px] font-mono tabular-nums text-slate-400">
                        {enquiryCounts[status]}
                      </span>
                    </button>
                  ))}
                </div>
              </div>

              {loadingEnquiries ? (
                <div className="space-y-2.5">
                  {[0, 1, 2].map((row) => (
                    <div
                      key={row}
                      className="h-24 rounded-xl border border-slate-200 bg-slate-50 animate-pulse"
                    />
                  ))}
                </div>
              ) : filteredEnquiries.length === 0 ? (
                <div className="py-10 px-4 text-center border border-dashed border-slate-200 rounded-xl space-y-2">
                  <p className="text-sm font-semibold text-slate-700">
                    {enquiries.length === 0
                      ? "No contact enquiries submitted yet."
                      : "No enquiries match your current filter."}
                  </p>
                  {(enquiryFilter !== "all" || enquirySearch) && (
                    <button
                      type="button"
                      onClick={() => {
                        setEnquiryFilter("all");
                        setEnquirySearch("");
                      }}
                      className="px-3.5 py-1.5 rounded-lg border border-slate-200 text-xs font-bold text-slate-700 hover:bg-slate-50 cursor-pointer"
                    >
                      Clear Filters
                    </button>
                  )}
                </div>
              ) : (
                <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
                  {filteredEnquiries.map((item) => (
                    <div key={item.id} className="p-4 sm:p-5 bg-white space-y-2.5">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="text-sm font-extrabold text-slate-900">
                            {item.name}
                            <span className="mx-1.5 text-slate-300" aria-hidden="true">
                              ·
                            </span>
                            <span className="font-semibold text-slate-600">
                              {item.subject}
                            </span>
                          </p>
                          <p className="text-xs text-slate-500 mt-0.5 tabular-nums">
                            {item.email} · +91 {item.phone} ·{" "}
                            {formatEnquiryDate(item.createdAt)}
                          </p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          <select
                            aria-label={`Status for ${item.name}`}
                            value={item.status}
                            onChange={(e) =>
                              void updateEnquiryStatus(
                                item.id,
                                e.target.value as ContactEnquiry["status"]
                              )
                            }
                            className="text-xs font-bold px-2.5 py-1.5 rounded-lg border border-slate-200 bg-slate-50 text-slate-700 cursor-pointer"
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
                      <p className="text-sm text-slate-700 whitespace-pre-wrap leading-relaxed">
                        {item.message}
                      </p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          )}

          {activeTab === "admins" && (
            <section className="bg-white border border-slate-200 rounded-xl p-5 sm:p-7 space-y-5">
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
                  label="Verified Admin Email"
                  type="email"
                  value={newAdminEmail}
                  onChange={setNewAdminEmail}
                  placeholder="colleague@hardvantatechnologies.in"
                />
                <button
                  type="submit"
                  className="w-full min-h-[42px] px-4 py-2 rounded-lg bg-slate-900 text-white text-xs font-bold hover:bg-blue-600 cursor-pointer whitespace-nowrap"
                >
                  Grant Admin Access
                </button>
              </form>

              <div className="divide-y divide-slate-200 border border-slate-200 rounded-xl overflow-hidden">
                {admins.length === 0 ? (
                  <p className="p-4 text-xs text-slate-500">
                    No secondary administrators added.
                  </p>
                ) : (
                  admins.map((a) => (
                    <div
                      key={a.uid}
                      className="flex items-center justify-between px-4 py-3.5 bg-white"
                    >
                      <div className="min-w-0">
                        <p className="text-sm font-bold text-slate-900 truncate">
                          {a.email}
                        </p>
                        <p className="text-xs font-mono text-slate-500 truncate">
                          {a.uid}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => void handleRemoveAdmin(a.uid)}
                        className="text-xs font-bold text-red-600 hover:underline cursor-pointer shrink-0 ml-4"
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
