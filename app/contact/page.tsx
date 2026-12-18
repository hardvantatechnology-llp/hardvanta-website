"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { addDoc, collection, serverTimestamp } from "firebase/firestore";
import { X, CheckCircle2, ArrowRight } from "lucide-react";
import { db } from "@/lib/firebase";
import { handleFirestoreError, OperationType } from "@/lib/firestoreErrors";
import { useSiteContent } from "@/components/providers/SiteContentProvider";

const INDIAN_PHONE_REGEX = /^[6-9]\d{9}$/;

export default function ContactPage() {
  const router = useRouter();
  const { content } = useSiteContent();

  const [showPopup, setShowPopup] = useState(true);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [subject, setSubject] = useState("");
  const [message, setMessage] = useState("");
  const [honeypot, setHoneypot] = useState("");
  const [consentAccepted, setConsentAccepted] = useState(false);

  const [phoneError, setPhoneError] = useState("");
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [emailNotice, setEmailNotice] = useState("");

  useEffect(() => {
    document.body.style.overflow = showPopup ? "hidden" : "auto";
    return () => {
      document.body.style.overflow = "auto";
    };
  }, [showPopup]);

  function handlePhoneChange(e: React.ChangeEvent<HTMLInputElement>) {
    const digitsOnly = e.target.value.replace(/\D/g, "").slice(0, 10);
    setPhone(digitsOnly);

    if (digitsOnly.length === 0) {
      setPhoneError("");
    } else if (digitsOnly.length < 10) {
      setPhoneError("Phone number must be 10 digits");
    } else if (!INDIAN_PHONE_REGEX.test(digitsOnly)) {
      setPhoneError("Enter a valid Indian mobile number (must start with 6-9)");
    } else {
      setPhoneError("");
    }
  }

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setSubmitError("");

    const trimmedName = name.trim().slice(0, 120);
    const trimmedEmail = email.trim().slice(0, 160);
    const trimmedSubject = subject.trim().slice(0, 200);
    const trimmedMessage = message.trim().slice(0, 3000);

    if (trimmedName.length < 2) {
      setSubmitError("Please enter your full name.");
      return;
    }

    if (!INDIAN_PHONE_REGEX.test(phone)) {
      setPhoneError("Enter a valid 10-digit Indian mobile number");
      return;
    }

    if (trimmedMessage.length < 5) {
      setSubmitError("Please share at least a brief note about your project.");
      return;
    }

    if (!consentAccepted) {
      setSubmitError("Please accept the Privacy Policy & Terms before submitting.");
      return;
    }

    setSubmitting(true);
    setEmailNotice("");
    try {
      const [firestoreRes, apiRes] = await Promise.allSettled([
        addDoc(collection(db, "contact_submissions"), {
          name: trimmedName,
          email: trimmedEmail,
          phone,
          subject: trimmedSubject,
          message: trimmedMessage,
          status: "new",
          consentAccepted: true,
          createdAt: serverTimestamp(),
        }),
        fetch("/api/contact", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            name: trimmedName,
            email: trimmedEmail,
            phone,
            subject: trimmedSubject,
            message: trimmedMessage,
            consentAccepted: true,
            website: honeypot,
          }),
        }).then(async (res) => {
          const json = (await res.json().catch(() => ({}))) as {
            ok?: boolean;
            emailed?: boolean;
            provider?: string;
            needsActivation?: boolean;
            error?: string;
          };
          if (!res.ok) {
            throw new Error(json.error || `Email route failed (${res.status})`);
          }
          return json;
        }),
      ]);

      const firestoreOk = firestoreRes.status === "fulfilled";
      const apiPayload = apiRes.status === "fulfilled" ? apiRes.value : null;
      let emailed = Boolean(apiPayload?.emailed);
      let needsActivation = Boolean(apiPayload?.needsActivation);

      // If server SMTP/Resend isn't configured or relay asked for browser origin, send directly from browser via FormSubmit AJAX
      if (!emailed && !needsActivation) {
        try {
          const fsRes = await fetch(
            "https://formsubmit.co/ajax/hardvantatechnology@gmail.com",
            {
              method: "POST",
              headers: {
                "Content-Type": "application/json",
                Accept: "application/json",
              },
              body: JSON.stringify({
                name: trimmedName,
                email: trimmedEmail,
                phone: `+91 ${phone}`,
                subject: trimmedSubject,
                message: trimmedMessage,
                _replyto: trimmedEmail,
                _subject: `[Hardvanta Contact] ${trimmedSubject} — ${trimmedName}`,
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
            needsActivation = true;
          } else if (fsRes.ok && (fsData.success === "true" || fsData.success === true)) {
            emailed = true;
          }
        } catch {
          // Non-fatal; firestore submission still preserved
        }
      }

      if (firestoreOk || emailed || needsActivation) {
        if (needsActivation) {
          setEmailNotice(
            "One-time activation link sent to hardvantatechnology@gmail.com. Open Gmail (check Spam/Promotions once) and click Activate Form so every future submission arrives instantly."
          );
        } else if (!emailed) {
          setEmailNotice(
            "Your enquiry is saved in our Admin Enquiries Inbox. Direct email delivery requires configuring SMTP_USER / SMTP_PASS or clicking the FormSubmit activation link."
          );
        }
        setSubmitted(true);
      } else {
        try {
          handleFirestoreError(
            firestoreRes.reason,
            OperationType.CREATE,
            "contact_submissions"
          );
        } catch {
          setSubmitError(
            `Could not submit right now. Please email us directly at ${content.brand.email}.`
          );
        }
      }
    } finally {
      setSubmitting(false);
    }
  }

  function handleClose() {
    setShowPopup(false);
    if (window.history.length > 1) {
      router.back();
    } else {
      router.push("/");
    }
  }

  return (
    <main className="contact-page min-h-[100dvh] w-full">
      {showPopup && (
        <div className="fixed inset-0 z-[1000] bg-slate-950/65 backdrop-blur-xs overflow-y-auto flex items-start sm:items-center justify-center p-3 sm:p-6">
          <div className="relative w-full max-w-xl my-auto bg-white border border-slate-200 rounded-2xl shadow-2xl p-5 sm:p-8 md:p-9">
            <button
              type="button"
              onClick={handleClose}
              aria-label="Close contact form"
              className="absolute top-3.5 right-3.5 sm:top-5 sm:right-5 w-10 h-10 rounded-full bg-slate-100 hover:bg-slate-200 text-slate-700 flex items-center justify-center transition-colors cursor-pointer"
            >
              <X size={18} />
            </button>

            {submitted ? (
              <div className="text-center py-6 sm:py-8 flex flex-col items-center">
                <div className="w-14 h-14 rounded-2xl bg-blue-50 border border-blue-100 text-blue-600 flex items-center justify-center mb-4">
                  <CheckCircle2 size={28} />
                </div>

                <p className="text-xs font-extrabold uppercase tracking-[0.2em] text-blue-600 mb-2">
                  Message Sent
                </p>

                <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mb-3">
                  Thank You for Reaching Out!
                </h2>

                <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-md mb-4">
                  Your enquiry has been recorded. A member of{" "}
                  {content.brand.legalEntityName} will respond shortly.
                </p>

                {emailNotice && (
                  <p className="text-xs text-amber-800 bg-amber-50 border border-amber-200 rounded-lg px-3.5 py-2.5 max-w-md mb-6 leading-relaxed">
                    {emailNotice}
                  </p>
                )}

                <button
                  type="button"
                  onClick={handleClose}
                  className="w-full sm:w-auto min-h-[46px] px-7 py-3 rounded-xl bg-slate-900 hover:bg-blue-600 text-white text-sm font-bold transition-colors cursor-pointer"
                >
                  Back to Home
                </button>
              </div>
            ) : (
              <>
                <div className="pr-10">
                  <p className="text-[11px] sm:text-xs font-extrabold uppercase tracking-[0.18em] text-blue-600 mb-2">
                    CONTACT {content.brand.companyName}
                  </p>

                  <h1 className="text-xl sm:text-2xl md:text-3xl font-extrabold text-slate-900 tracking-tight leading-tight mb-2">
                    Let&apos;s Build Intelligent Solutions Together
                  </h1>

                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed mb-5 sm:mb-6">
                    Connect with {content.brand.legalEntityName} for Embedded
                    Systems, IoT Development, AI Solutions, Industrial
                    Automation, and Engineering Research.
                  </p>
                </div>

                <form className="space-y-3.5 sm:space-y-4" onSubmit={handleSubmit}>
                  <input
                    type="text"
                    name="website"
                    value={honeypot}
                    onChange={(e) => setHoneypot(e.target.value)}
                    tabIndex={-1}
                    autoComplete="off"
                    aria-hidden="true"
                    className="hidden"
                  />
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                    <label className="block">
                      <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                        Full Name
                      </span>
                      <input
                        type="text"
                        placeholder="Your Name"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                        maxLength={120}
                        required
                        className="w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-colors"
                      />
                    </label>

                    <label className="block">
                      <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                        Email Address
                      </span>
                      <input
                        type="email"
                        placeholder="you@company.com"
                        value={email}
                        onChange={(e) => setEmail(e.target.value)}
                        maxLength={160}
                        required
                        className="w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-colors"
                      />
                    </label>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                    <label className="block">
                      <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                        Mobile Number (+91)
                      </span>
                      <input
                        type="tel"
                        inputMode="numeric"
                        maxLength={10}
                        value={phone}
                        onChange={handlePhoneChange}
                        placeholder="10-digit mobile number"
                        required
                        className={`w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm text-slate-900 bg-slate-50 border rounded-xl focus:outline-none focus:bg-white focus:ring-2 transition-colors ${
                          phoneError
                            ? "border-red-500 focus:border-red-500 focus:ring-red-500/15"
                            : "border-slate-200 focus:border-blue-600 focus:ring-blue-600/15"
                        }`}
                      />
                      {phoneError && (
                        <span className="block mt-1 text-xs font-semibold text-red-600">
                          {phoneError}
                        </span>
                      )}
                    </label>

                    <label className="block">
                      <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                        Subject
                      </span>
                      <input
                        type="text"
                        placeholder="Project or Enquiry Topic"
                        value={subject}
                        onChange={(e) => setSubject(e.target.value)}
                        maxLength={200}
                        required
                        className="w-full min-h-[44px] px-3.5 py-2.5 text-base sm:text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-colors"
                      />
                    </label>
                  </div>

                  <label className="block">
                    <span className="block text-[11px] font-bold uppercase tracking-wider text-slate-600 mb-1">
                      Project Details
                    </span>
                    <textarea
                      placeholder="Tell us about your hardware, firmware, IoT, or AI requirements..."
                      rows={3}
                      value={message}
                      onChange={(e) => setMessage(e.target.value)}
                      maxLength={3000}
                      required
                      className="w-full px-3.5 py-2.5 text-base sm:text-sm text-slate-900 bg-slate-50 border border-slate-200 rounded-xl focus:outline-none focus:bg-white focus:border-blue-600 focus:ring-2 focus:ring-blue-600/15 transition-colors resize-y min-h-[96px]"
                    />
                  </label>

                  <label className="flex items-start gap-2.5 text-xs text-slate-600 leading-relaxed cursor-pointer pt-0.5">
                    <input
                      type="checkbox"
                      checked={consentAccepted}
                      onChange={(e) => setConsentAccepted(e.target.checked)}
                      required
                      className="mt-0.5 w-4 h-4 rounded border-slate-300 text-blue-600 shrink-0 cursor-pointer"
                    />
                    <span>
                      I consent to {content.brand.legalEntityName} processing my
                      contact details in accordance with the{" "}
                      <Link
                        href="/privacy"
                        target="_blank"
                        className="text-blue-600 underline font-medium"
                      >
                        Privacy Policy
                      </Link>{" "}
                      and{" "}
                      <Link
                        href="/terms"
                        target="_blank"
                        className="text-blue-600 underline font-medium"
                      >
                        Terms of Service
                      </Link>
                      .
                    </span>
                  </label>

                  {submitError && (
                    <p className="text-xs font-semibold text-red-600 bg-red-50 border border-red-200 rounded-lg px-3 py-2">
                      {submitError}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={submitting}
                    className="w-full min-h-[48px] inline-flex items-center justify-center gap-2 px-5 py-3 text-sm sm:text-base font-bold text-white rounded-xl bg-gradient-to-r from-[#12194f] to-[#2952e3] hover:opacity-95 disabled:opacity-60 transition-opacity cursor-pointer"
                  >
                    <span>{submitting ? "Sending..." : "Send Message"}</span>
                    {!submitting && <ArrowRight size={16} />}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      )}
    </main>
  );
}