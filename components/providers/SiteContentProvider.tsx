"use client";

import React, { createContext, useContext, useEffect, useState, useCallback } from "react";
import {
  getRedirectResult,
  onAuthStateChanged,
  sendEmailVerification,
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
  signInWithPopup,
  signInWithRedirect,
  signOut,
  type User,
} from "firebase/auth";
import { doc, getDoc, setDoc, serverTimestamp } from "firebase/firestore";
import { auth, db, googleProvider } from "@/lib/firebase";
import { handleFirestoreError, OperationType } from "@/lib/firestoreErrors";
import {
  DEFAULT_SITE_CONTENT,
  mergeSiteContent,
  type SiteContent,
} from "@/lib/siteContent";

const CACHE_KEY = "hardvanta_site_content_v1";
const OWNER_EMAIL = "hardvantatechnology@gmail.com";

interface SiteContentContextValue {
  content: SiteContent;
  loadingContent: boolean;
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  signingIn: boolean;
  authError: string | null;
  signInAdmin: () => Promise<void>;
  signInWithEmail: (email: string, password: string) => Promise<void>;
  sendResetPasswordEmail: (email: string) => Promise<boolean>;
  resendVerificationEmail: () => Promise<boolean>;
  refreshAdminSession: () => Promise<void>;
  signOutAdmin: () => Promise<void>;
  saveSiteContent: (next: SiteContent) => Promise<void>;
  resetSiteContent: () => Promise<void>;
  refreshContent: () => Promise<void>;
}

const SiteContentContext = createContext<SiteContentContextValue | null>(null);

class SiteErrorBoundary extends React.Component<
  { children: React.ReactNode },
  { hasError: boolean }
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  override render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex items-center justify-center bg-slate-50 p-6">
          <div className="max-w-md w-full bg-white border border-slate-200 rounded-2xl p-6 text-center shadow-sm">
            <h2 className="text-lg font-bold text-slate-900 mb-2">
              Something went wrong
            </h2>
            <p className="text-sm text-slate-600 mb-4">
              Please reload the page to restore your session.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="px-4 py-2 bg-slate-900 text-white text-sm font-semibold rounded-lg"
            >
              Reload Page
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

export function SiteContentProvider({ children }: { children: React.ReactNode }) {
  const [content, setContent] = useState<SiteContent>(DEFAULT_SITE_CONTENT);
  const [loadingContent, setLoadingContent] = useState(false);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [signingIn, setSigningIn] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);

  const refreshContent = useCallback(async () => {
    setLoadingContent(true);
    try {
      const ref = doc(db, "site_sections", "main");
      const snap = await getDoc(ref);
      if (snap.exists()) {
        const merged = mergeSiteContent(snap.data() as Partial<SiteContent>);
        setContent(merged);
        try {
          window.localStorage.setItem(CACHE_KEY, JSON.stringify(merged));
        } catch {
          // Ignore storage quota errors
        }
      }
    } catch (err) {
      console.warn("Using default site content:", err);
    } finally {
      setLoadingContent(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const hydrate = async () => {
      try {
        const raw = window.localStorage.getItem(CACHE_KEY);
        if (raw && active) {
          const parsed = JSON.parse(raw) as Partial<SiteContent>;
          setContent(mergeSiteContent(parsed));
        }
      } catch {
        // Ignore invalid cache
      }

      try {
        const ref = doc(db, "site_sections", "main");
        const snap = await getDoc(ref);
        if (snap.exists() && active) {
          const merged = mergeSiteContent(snap.data() as Partial<SiteContent>);
          setContent(merged);
          try {
            window.localStorage.setItem(CACHE_KEY, JSON.stringify(merged));
          } catch {
            // Ignore storage quota errors
          }
        }
      } catch (err) {
        console.warn("Using default site content:", err);
      }
    };

    void hydrate();
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    // Never leave the Admin UI trapped in "Checking administrator session..."
    const fallbackTimer = window.setTimeout(() => {
      if (active) {
        setAuthReady(true);
      }
    }, 1800);

    // Handle redirect sign-in completion if popup fell back to redirect
    void getRedirectResult(auth).catch((err) => {
      if (!active) return;
      const msg = err instanceof Error ? err.message : "Authentication redirect failed.";
      setAuthError(msg);
      setAuthReady(true);
    });

    const unsubscribe = onAuthStateChanged(
      auth,
      async (nextUser) => {
        if (!active) return;
        window.clearTimeout(fallbackTimer);
        setUser(nextUser);

        if (!nextUser || !nextUser.emailVerified) {
          setIsAdmin(false);
          setAuthReady(true);
          return;
        }

        if (nextUser.email?.toLowerCase() === OWNER_EMAIL) {
          setIsAdmin(true);
          setAuthReady(true);
          return;
        }

        try {
          const adminSnap = await Promise.race([
            getDoc(doc(db, "admins", nextUser.uid)),
            new Promise<null>((resolve) => window.setTimeout(() => resolve(null), 3500)),
          ]);
          if (active) {
            setIsAdmin(Boolean(adminSnap && adminSnap.exists()));
          }
        } catch {
          if (active) {
            setIsAdmin(false);
          }
        } finally {
          if (active) {
            setAuthReady(true);
          }
        }
      },
      (error) => {
        if (!active) return;
        window.clearTimeout(fallbackTimer);
        setAuthError(error.message || "Unable to verify session.");
        setIsAdmin(false);
        setAuthReady(true);
      }
    );

    return () => {
      active = false;
      window.clearTimeout(fallbackTimer);
      unsubscribe();
    };
  }, []);

  const evaluateUserAdmin = useCallback(async (nextUser: User | null): Promise<boolean> => {
    if (!nextUser || !nextUser.emailVerified) {
      return false;
    }

    if (nextUser.email?.toLowerCase() === OWNER_EMAIL) {
      return true;
    }

    try {
      const adminSnap = await Promise.race([
        getDoc(doc(db, "admins", nextUser.uid)),
        new Promise<null>((resolve) => window.setTimeout(() => resolve(null), 3500)),
      ]);
      return Boolean(adminSnap && adminSnap.exists());
    } catch {
      return false;
    }
  }, []);

  const signInWithEmail = useCallback(
    async (emailInput: string, passwordInput: string) => {
      const email = emailInput.trim();
      const password = passwordInput;
      if (!email || !password) {
        setAuthError("Please enter both your admin email and password.");
        return;
      }

      setSigningIn(true);
      setAuthError(null);
      try {
        await signInWithEmailAndPassword(auth, email, password);
      } catch (error) {
        const code =
          typeof error === "object" && error !== null && "code" in error
            ? String((error as { code?: unknown }).code)
            : "";

        if (code === "auth/operation-not-allowed") {
          setAuthError(
            "Email/Password sign-in is not enabled in Firebase Authentication yet. Enable it in Firebase Console (project gen-lang-client-0592806076) -> Authentication -> Sign-in method -> Email/Password."
          );
        } else if (
          code === "auth/invalid-credential" ||
          code === "auth/wrong-password" ||
          code === "auth/user-not-found" ||
          code === "auth/invalid-email"
        ) {
          setAuthError(
            "Invalid email or password. Ensure your admin user has a password in Firebase Console -> Authentication -> Users, or click 'Forgot / Set Password' below."
          );
        } else if (code === "auth/too-many-requests") {
          setAuthError(
            "Too many failed attempts. Please wait a few minutes or reset your password."
          );
        } else if (code === "auth/user-disabled") {
          setAuthError("This administrator account has been disabled.");
        } else if (code === "auth/network-request-failed") {
          setAuthError("Network error contacting Firebase Authentication. Please try again.");
        } else {
          setAuthError(
            error instanceof Error ? error.message : "Failed to sign in with email and password."
          );
        }
      } finally {
        setSigningIn(false);
      }
    },
    []
  );

  const sendResetPasswordEmail = useCallback(async (emailInput: string) => {
    const email = emailInput.trim();
    if (!email || !email.includes("@")) {
      setAuthError("Enter a valid admin email address first.");
      return false;
    }

    setSigningIn(true);
    setAuthError(null);
    try {
      await sendPasswordResetEmail(auth, email);
      return true;
    } catch (error) {
      const code =
        typeof error === "object" && error !== null && "code" in error
          ? String((error as { code?: unknown }).code)
          : "";

      if (code === "auth/operation-not-allowed") {
        setAuthError(
          "Email/Password sign-in is not enabled in Firebase Authentication yet. Enable it in Firebase Console -> Authentication -> Sign-in method."
        );
      } else if (code === "auth/invalid-email") {
        setAuthError("Please enter a valid email address.");
      } else if (code === "auth/too-many-requests") {
        setAuthError("Too many reset requests. Please wait a few minutes and try again.");
      } else {
        setAuthError(
          error instanceof Error ? error.message : "Unable to send password reset email."
        );
      }
      return false;
    } finally {
      setSigningIn(false);
    }
  }, []);

  const resendVerificationEmail = useCallback(async () => {
    const current = auth.currentUser;
    if (!current) {
      setAuthError("Sign in first to verify your email address.");
      return false;
    }
    setSigningIn(true);
    setAuthError(null);
    try {
      await sendEmailVerification(current);
      return true;
    } catch (error) {
      setAuthError(
        error instanceof Error ? error.message : "Failed to send verification email."
      );
      return false;
    } finally {
      setSigningIn(false);
    }
  }, []);

  const refreshAdminSession = useCallback(async () => {
    const current = auth.currentUser;
    if (!current) return;
    setSigningIn(true);
    setAuthError(null);
    try {
      await current.reload();
      await current.getIdToken(true);
      const updated = auth.currentUser;
      setUser(updated);
      const allowed = await evaluateUserAdmin(updated);
      setIsAdmin(allowed);
    } catch (error) {
      setAuthError(
        error instanceof Error ? error.message : "Unable to refresh administrator session."
      );
    } finally {
      setSigningIn(false);
    }
  }, [evaluateUserAdmin]);

  const signInAdmin = useCallback(async () => {
    setSigningIn(true);
    setAuthError(null);
    try {
      await signInWithPopup(auth, googleProvider);
    } catch (error) {
      const code =
        typeof error === "object" && error !== null && "code" in error
          ? String((error as { code?: unknown }).code)
          : "";

      if (
        code === "auth/popup-blocked" ||
        code === "auth/operation-not-supported-in-this-environment"
      ) {
        try {
          await signInWithRedirect(auth, googleProvider);
          return;
        } catch (redirectError) {
          setAuthError(
            redirectError instanceof Error
              ? redirectError.message
              : "Sign-in redirect failed. Try opening Admin Panel in a new tab."
          );
        }
      } else if (code === "auth/popup-closed-by-user") {
        setAuthError(
          "Sign-in popup was closed before completing. If your browser blocks popups in this preview frame, open the Admin Panel in a new tab."
        );
      } else if (code === "auth/unauthorized-domain") {
        setAuthError(
          `This domain (${window.location.hostname}) is not authorized in Firebase Authentication yet. Add "${window.location.hostname}" in Firebase Console (project gen-lang-client-0592806076) -> Authentication -> Settings -> Authorized domains.`
        );
      } else {
        setAuthError(
          error instanceof Error ? error.message : "Failed to sign in with Google."
        );
      }
    } finally {
      setSigningIn(false);
    }
  }, []);

  const signOutAdmin = useCallback(async () => {
    setAuthError(null);
    await signOut(auth);
  }, []);

  const saveSiteContent = useCallback(async (next: SiteContent) => {
    const currentUser = auth.currentUser;
    if (!currentUser) {
      throw new Error("Admin sign-in is required to save changes.");
    }

    const payload = {
      brand: next.brand,
      hero: next.hero,
      about: next.about,
      services: next.services,
      research: next.research,
      partners: next.partners,
      team: next.team,
      testimonials: next.testimonials,
      industries: next.industries,
      blog: next.blog,
      cta: next.cta,
      legal: next.legal,
      updatedAt: serverTimestamp(),
      updatedByUid: currentUser.uid,
    };

    const path = "site_sections/main";
    try {
      await setDoc(doc(db, "site_sections", "main"), payload);
      setContent(next);
      try {
        window.localStorage.setItem(CACHE_KEY, JSON.stringify(next));
      } catch {
        // Ignore storage quota errors
      }
    } catch (error) {
      handleFirestoreError(error, OperationType.WRITE, path);
    }
  }, []);

  const resetSiteContent = useCallback(async () => {
    await saveSiteContent(DEFAULT_SITE_CONTENT);
  }, [saveSiteContent]);

  return (
    <SiteErrorBoundary>
      <SiteContentContext.Provider
        value={{
          content,
          loadingContent,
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
          refreshContent,
        }}
      >
        {children}
      </SiteContentContext.Provider>
    </SiteErrorBoundary>
  );
}

export function useSiteContent(): SiteContentContextValue {
  const ctx = useContext(SiteContentContext);
  if (!ctx) {
    return {
      content: DEFAULT_SITE_CONTENT,
      loadingContent: false,
      user: null,
      authReady: true,
      isAdmin: false,
      signingIn: false,
      authError: null,
      signInAdmin: async () => {},
      signInWithEmail: async () => {},
      sendResetPasswordEmail: async () => false,
      resendVerificationEmail: async () => false,
      refreshAdminSession: async () => {},
      signOutAdmin: async () => {},
      saveSiteContent: async () => {},
      resetSiteContent: async () => {},
      refreshContent: async () => {},
    };
  }
  return ctx;
}
