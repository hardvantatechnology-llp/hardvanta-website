import { NextRequest, NextResponse } from "next/server";
import nodemailer from "nodemailer";

const DEFAULT_RECIPIENT = "hardvantatechnology@gmail.com";
const INDIAN_PHONE_REGEX = /^[6-9]\d{9}$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const RATE_LIMIT_WINDOW_MS = 10 * 60 * 1000;
const RATE_LIMIT_MAX = 8;
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

const ALLOWED_STATIC_HOSTS = new Set([
  "hardvantatechnologies.in",
  "www.hardvantatechnologies.in",
  "localhost:3000",
  "127.0.0.1:3000",
]);

function getClientIp(req: NextRequest): string {
  const forwarded = req.headers.get("x-forwarded-for");
  if (forwarded) {
    return forwarded.split(",")[0].trim();
  }
  return req.headers.get("x-real-ip")?.trim() || "unknown";
}

function isRateLimited(ip: string): boolean {
  const now = Date.now();
  const entry = rateLimitMap.get(ip);
  if (!entry || now > entry.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + RATE_LIMIT_WINDOW_MS });
    return false;
  }
  if (entry.count >= RATE_LIMIT_MAX) {
    return true;
  }
  entry.count += 1;
  return false;
}

function stripHeaderControls(value: string): string {
  return value.replace(/[\r\n\0]+/g, " ").trim();
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function isAllowedOrigin(req: NextRequest): boolean {
  const origin = req.headers.get("origin");
  if (!origin) return true;
  try {
    const originHost = new URL(origin).host.toLowerCase();
    if (ALLOWED_STATIC_HOSTS.has(originHost) || originHost.endsWith(".run.app")) {
      return true;
    }
    const forwardedHost = (req.headers.get("x-forwarded-host") || "")
      .split(",")[0]
      .trim()
      .toLowerCase();
    const directHost = (req.headers.get("host") || "").split(",")[0].trim().toLowerCase();
    return (
      (Boolean(forwardedHost) && originHost === forwardedHost) ||
      (Boolean(directHost) && originHost === directHost)
    );
  } catch {
    return false;
  }
}

export async function GET() {
  const smtpConfigured = Boolean(
    process.env.SMTP_USER?.trim() && process.env.SMTP_PASS?.trim()
  );
  const resendConfigured = Boolean(process.env.RESEND_API_KEY?.trim());
  const activeProvider = smtpConfigured
    ? "smtp"
    : resendConfigured
      ? "resend"
      : "formsubmit";

  return NextResponse.json({
    smtpConfigured,
    resendConfigured,
    activeProvider,
  });
}

export async function POST(req: NextRequest) {
  if (!isAllowedOrigin(req)) {
    return NextResponse.json({ ok: false, error: "Invalid origin." }, { status: 403 });
  }

  const clientIp = getClientIp(req);
  if (isRateLimited(clientIp)) {
    return NextResponse.json(
      { ok: false, error: "Too many submissions. Please try again later." },
      { status: 429 }
    );
  }

  let body: Record<string, unknown>;
  try {
    const parsed: unknown = await req.json();
    if (!parsed || typeof parsed !== "object" || Array.isArray(parsed)) {
      return NextResponse.json({ ok: false, error: "Invalid payload." }, { status: 400 });
    }
    body = parsed as Record<string, unknown>;
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON body." }, { status: 400 });
  }

  // Honeypot check: automated bots filling hidden field are silently ignored
  if (typeof body.website === "string" && body.website.trim().length > 0) {
    return NextResponse.json({ ok: true, emailed: false });
  }

  if (
    typeof body.name !== "string" ||
    typeof body.email !== "string" ||
    typeof body.phone !== "string" ||
    typeof body.subject !== "string" ||
    typeof body.message !== "string" ||
    body.consentAccepted !== true
  ) {
    return NextResponse.json(
      { ok: false, error: "Missing or invalid form fields." },
      { status: 400 }
    );
  }

  const name = stripHeaderControls(body.name).slice(0, 120);
  const email = stripHeaderControls(body.email).slice(0, 160);
  const phone = body.phone.trim();
  const subject = stripHeaderControls(body.subject).slice(0, 200);
  const message = body.message.trim().slice(0, 3000);

  if (name.length < 2) {
    return NextResponse.json({ ok: false, error: "Invalid name." }, { status: 400 });
  }
  if (!EMAIL_REGEX.test(email)) {
    return NextResponse.json({ ok: false, error: "Invalid email address." }, { status: 400 });
  }
  if (!INDIAN_PHONE_REGEX.test(phone)) {
    return NextResponse.json({ ok: false, error: "Invalid Indian mobile number." }, { status: 400 });
  }
  if (subject.length < 1 || message.length < 5) {
    return NextResponse.json(
      { ok: false, error: "Subject and message are required." },
      { status: 400 }
    );
  }

  const recipient = (process.env.CONTACT_RECIPIENT_EMAIL || DEFAULT_RECIPIENT).trim();
  const emailSubject = `[Hardvanta Contact] ${subject} — ${name}`;
  const submittedAt = new Date().toISOString();

  const plainText = [
    "New Contact / Get In Touch Enquiry",
    "----------------------------------",
    `Name: ${name}`,
    `Email: ${email}`,
    `Phone: +91 ${phone}`,
    `Subject: ${subject}`,
    `DPDP Consent: Accepted`,
    `Submitted At: ${submittedAt}`,
    "",
    "Message:",
    message,
  ].join("\n");

  const htmlBody = `
    <div style="font-family: system-ui, -apple-system, sans-serif; color: #0f172a; max-width: 600px; margin: 0 auto; border: 1px solid #e2e8f0; border-radius: 12px; overflow: hidden;">
      <div style="background: #070b14; color: #ffffff; padding: 20px 24px;">
        <p style="margin: 0; font-size: 11px; letter-spacing: 0.16em; text-transform: uppercase; color: #38bdf8; font-weight: 700;">Hardvanta Technologies LLP</p>
        <h2 style="margin: 6px 0 0; font-size: 20px;">New Website Enquiry</h2>
      </div>
      <div style="padding: 24px; background: #ffffff; font-size: 14px; line-height: 1.6;">
        <table style="width: 100%; border-collapse: collapse; margin-bottom: 16px;">
          <tr><td style="padding: 6px 0; color: #64748b; width: 120px;"><strong>Name</strong></td><td style="padding: 6px 0;">${escapeHtml(name)}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;"><strong>Email</strong></td><td style="padding: 6px 0;">${escapeHtml(email)}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;"><strong>Phone</strong></td><td style="padding: 6px 0;">+91 ${escapeHtml(phone)}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;"><strong>Subject</strong></td><td style="padding: 6px 0;">${escapeHtml(subject)}</td></tr>
          <tr><td style="padding: 6px 0; color: #64748b;"><strong>DPDP Consent</strong></td><td style="padding: 6px 0;">Accepted (${escapeHtml(submittedAt)})</td></tr>
        </table>
        <div style="background: #f8fafc; border: 1px solid #e2e8f0; border-radius: 8px; padding: 14px;">
          <strong style="display: block; margin-bottom: 6px; color: #334155;">Message</strong>
          <div style="white-space: pre-wrap;">${escapeHtml(message)}</div>
        </div>
      </div>
    </div>
  `;

  // 1. Primary: Gmail / Custom SMTP (when SMTP_USER and SMTP_PASS are set)
  const smtpUser = process.env.SMTP_USER?.trim();
  const smtpPass = process.env.SMTP_PASS?.trim();
  const smtpHost = process.env.SMTP_HOST?.trim() || "smtp.gmail.com";
  const smtpPort = Number(process.env.SMTP_PORT || "465");

  if (smtpUser && smtpPass) {
    try {
      const transporter = nodemailer.createTransport({
        host: smtpHost,
        port: Number.isFinite(smtpPort) ? smtpPort : 465,
        secure: smtpPort === 465,
        auth: {
          user: smtpUser,
          pass: smtpPass,
        },
      });

      await transporter.sendMail({
        from: `"Hardvanta Website" <${smtpUser}>`,
        to: recipient,
        replyTo: email,
        subject: emailSubject,
        text: plainText,
        html: htmlBody,
      });

      return NextResponse.json({ ok: true, emailed: true, provider: "smtp" });
    } catch (error) {
      console.error("SMTP delivery failed:", error);
      return NextResponse.json(
        { ok: false, emailed: false, provider: "smtp", error: "SMTP email transport failed." },
        { status: 502 }
      );
    }
  }

  // 2. Secondary: Resend REST API (when RESEND_API_KEY is set)
  const resendKey = process.env.RESEND_API_KEY?.trim();
  if (resendKey) {
    try {
      const res = await fetch("https://api.resend.com/emails", {
        method: "POST",
        headers: {
          Authorization: `Bearer ${resendKey}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          from: "Hardvanta Website <onboarding@resend.dev>",
          to: [recipient],
          reply_to: email,
          subject: emailSubject,
          text: plainText,
          html: htmlBody,
        }),
      });
      if (!res.ok) {
        console.error("Resend delivery failed:", await res.text());
        return NextResponse.json(
          { ok: false, emailed: false, provider: "resend", error: "Resend API error." },
          { status: 502 }
        );
      }
      return NextResponse.json({ ok: true, emailed: true, provider: "resend" });
    } catch (error) {
      console.error("Resend request error:", error);
      return NextResponse.json(
        { ok: false, emailed: false, provider: "resend", error: "Resend request failed." },
        { status: 502 }
      );
    }
  }

  // 3. Zero-config fallback: FormSubmit relay directly to hardvantatechnology@gmail.com
  // Note: On the very first submission, FormSubmit sends a 1-click activation email to hardvantatechnology@gmail.com.
  try {
    const siteReferer =
      req.headers.get("origin") ||
      req.headers.get("referer") ||
      "https://hardvantatechnologies.in/";

    const formSubmitRes = await fetch(
      `https://formsubmit.co/ajax/${encodeURIComponent(recipient)}`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Accept: "application/json",
          Referer: siteReferer,
          Origin: siteReferer.replace(/\/$/, ""),
        },
        body: JSON.stringify({
          name,
          email,
          phone: `+91 ${phone}`,
          subject,
          message,
          _replyto: email,
          _subject: emailSubject,
          _template: "table",
          _captcha: "false",
        }),
      }
    );

    const data = (await formSubmitRes.json().catch(() => ({}))) as {
      success?: string | boolean;
      message?: string;
    };

    const needsActivation =
      typeof data.message === "string" &&
      data.message.toLowerCase().includes("activation");

    if (formSubmitRes.ok && (data.success === "true" || data.success === true || needsActivation)) {
      return NextResponse.json({
        ok: true,
        emailed: !needsActivation,
        provider: "formsubmit",
        needsActivation,
        detail: data.message || "",
      });
    }

    return NextResponse.json(
      {
        ok: false,
        emailed: false,
        provider: "formsubmit",
        error: data.message || "FormSubmit relay could not deliver message.",
      },
      { status: 502 }
    );
  } catch (error) {
    console.error("FormSubmit fallback error:", error);
    return NextResponse.json(
      {
        ok: false,
        emailed: false,
        provider: "formsubmit",
        error: "Unable to connect to email relay.",
      },
      { status: 502 }
    );
  }
}
