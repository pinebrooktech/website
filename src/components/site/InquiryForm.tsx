"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";
import { Check, Loader2 } from "lucide-react";
import { Button, Checkbox, Field, Input, Select, Textarea } from "@/components/ui";
import { INLINE_INQUIRY_EVENT, INLINE_INQUIRY_ID } from "@/contexts/inquiry-ids";
import { useInquiryModal } from "@/contexts/InquiryModalContext";
import { COUNTRIES, type Country } from "@/lib/countries";
import "./site.css";

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const PHONE_CHARS_REGEX = /^[0-9\s\-()]+$/;

/** What someone can pick when the page gave no topic. A topic a page passes to openModal() replaces this list. */
const TOPICS = ["Discovery call", "Global Capability Centre", "Digital Advisory", "Productivity Engineering", "DPDPA compliance", "Something else"];

type Values = { firstName: string; lastName: string; company: string; location: string; email: string; phone: string; message: string; topic: string };
type Errors = Partial<Record<"firstName" | "company" | "email" | "phone", string>>;
const EMPTY: Values = { firstName: "", lastName: "", company: "", location: "", email: "", phone: "", message: "", topic: "" };

function validate(field: keyof Errors, value: string, country: Country): string {
  const v = value.trim();
  switch (field) {
    case "firstName":
      if (!v) return "First name is required";
      return v.length < 2 ? "First name must be at least 2 characters" : "";
    case "company":
      return v ? "" : "Company name is required";
    case "email":
      if (!v) return "Work email is required";
      return EMAIL_REGEX.test(v) ? "" : "Please enter a valid email address";
    case "phone": {
      if (!v) return "Phone number is required";
      if (!PHONE_CHARS_REGEX.test(v)) return "Phone number can only contain digits, spaces, hyphens and parentheses";
      const digits = v.replace(/\D/g, "");
      if (country.code === "IN") return digits.length !== 10 || !/^[6-9]/.test(digits) ? "Invalid format for India (10 digits starting with 6-9)" : "";
      if (country.code === "US" || country.code === "CA") return digits.length !== 10 ? "Invalid format for US and Canada (10 digits)" : "";
      return digits.length < 6 || digits.length > 15 ? "Invalid format (must be 6 to 15 digits)" : "";
    }
  }
}

/**
 * The website's one inquiry form. InquiryDialog shows it in a dialog; /contact shows it inline (variant "inline", which also answers Get in Touch
 * by scrolling to itself instead of opening a dialog over its own form). It posts to /api/inquire; the JSON is the same for both.
 * `topic` presets what the inquiry is about; `details` (readiness results, say) travel with it.
 */
export function InquiryForm({
  variant = "dialog",
  topic: presetTopic = "",
  details = null,
  onDone,
}: {
  variant?: "dialog" | "inline";
  topic?: string;
  details?: Record<string, unknown> | null;
  /** Called by the "Close" button on the confirmation. */
  onDone?: () => void;
}) {
  const { showToast, setSubmitted, hasSubmitted } = useInquiryModal();
  const inline = variant === "inline";
  const [values, setValues] = useState<Values>({ ...EMPTY, topic: presetTopic });
  const [errors, setErrors] = useState<Errors>({});
  const [consent, setConsent] = useState(false);
  const [consentError, setConsentError] = useState(false);
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [problem, setProblem] = useState("");
  const [preset, setPreset] = useState({ topic: presetTopic, details });
  const india = useMemo(() => COUNTRIES.find((c) => c.code === "IN") ?? COUNTRIES[0], []);
  const [country, setCountry] = useState<Country>(india);
  const root = useRef<HTMLDivElement>(null);
  const first = useRef<HTMLInputElement>(null);

  // In a dialog, focus lands on the first field once the dialog is open.
  useEffect(() => {
    if (inline) return;
    const timer = window.setTimeout(() => first.current?.focus(), 60);
    return () => window.clearTimeout(timer);
  }, [inline]);

  // Inline: Get in Touch and "request" buttons elsewhere on the page hand over a topic and details here.
  useEffect(() => {
    if (!inline) return;
    const onInline = (event: Event) => {
      const next = (event as CustomEvent<{ topic: string; details: Record<string, unknown> | null }>).detail;
      setPreset({ topic: next.topic, details: next.details });
      setValues((v) => ({ ...v, topic: next.topic || v.topic }));
    };
    window.addEventListener(INLINE_INQUIRY_EVENT, onInline);
    return () => window.removeEventListener(INLINE_INQUIRY_EVENT, onInline);
  }, [inline]);

  const set = (field: keyof Values, value: string) => {
    setValues((v) => ({ ...v, [field]: value }));
    if (field in errors) setErrors((e) => ({ ...e, [field]: validate(field as keyof Errors, value, country) }));
  };
  const blur = (field: keyof Errors) => setErrors((e) => ({ ...e, [field]: validate(field, values[field], country) }));
  const pickCountry = (code: string) => {
    const next = COUNTRIES.find((c) => c.code === code) ?? india;
    setCountry(next);
    if (values.phone) setErrors((e) => ({ ...e, phone: validate("phone", values.phone, next) }));
  };

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    const found: Errors = {
      firstName: validate("firstName", values.firstName, country),
      company: validate("company", values.company, country),
      email: validate("email", values.email, country),
      phone: validate("phone", values.phone, country),
    };
    setErrors(found);
    setConsentError(!consent);
    if (!consent || Object.values(found).some(Boolean)) {
      const bad = root.current?.querySelector<HTMLElement>('[aria-invalid="true"]');
      bad?.focus();
      return;
    }
    setStatus("submitting");
    try {
      const body = {
        firstname: values.firstName.trim(),
        lastname: values.lastName.trim(),
        companyName: values.company.trim(),
        // The server keeps no separate message field: what the person wrote goes where Location goes when that is empty.
        location: values.location.trim() || values.message.trim(),
        email: values.email.trim(),
        phoneExtension: country.dialCode,
        phoneNumber: values.phone.trim(),
        topic: preset.topic || values.topic,
        form: preset.details ? "readiness-booking" : inline ? "contact" : "inquiry",
        page: window.location.pathname,
        consent: true,
        ...(preset.details ? { details: preset.details } : {}),
      };
      const response = await fetch("/api/inquire", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) });
      if (!response.ok) {
        let message = "Failed to submit inquiry";
        try {
          message = (await response.json()).message || message;
        } catch {}
        throw new Error(message);
      }
      setSubmitted();
      showToast("PineBrook team will reach out to you shortly.");
      setStatus("success");
    } catch (error) {
      setStatus("error");
      setProblem(error instanceof Error && error.message ? error.message : "Something went wrong. Please try again.");
    }
  };

  const reset = () => {
    setValues({ ...EMPTY, topic: preset.topic });
    setErrors({});
    setConsent(false);
    setStatus("idle");
  };

  // A person who already sent one in the last day sees the confirmation in the dialog instead of a second form.
  if (status === "success" || (hasSubmitted && !inline)) {
    return (
      <div className="site-form__done" role="status" id={inline ? INLINE_INQUIRY_ID : undefined}>
        <span className="site-form__tick" aria-hidden="true"><Check size={28} /></span>
        <h3 className="site-form__done-title">Inquiry Received</h3>
        <p className="site-form__done-text">A PineBrook partner will contact you shortly.</p>
        {inline ? (
          <Button variant="secondary" onClick={reset}>Send Another Inquiry</Button>
        ) : (
          <Button variant="secondary" onClick={onDone}>Close</Button>
        )}
      </div>
    );
  }

  const ids = inline ? "inline" : "dialog";
  return (
    <div ref={root} id={inline ? INLINE_INQUIRY_ID : undefined} className="site-form">
      <form onSubmit={submit} noValidate className="site-form__grid">
        {preset.topic ? (
          <p className="site-form__topic site-form__wide">
            About <strong>{preset.topic}</strong>
            {preset.details ? <span> · Your readiness answers and scores are sent with this request, so we can prepare.</span> : null}
          </p>
        ) : (
          <Select label="Topic" fieldClassName="site-form__wide" value={values.topic} onChange={(e) => set("topic", e.target.value)}>
            <option value="">Choose a topic (optional)</option>
            {TOPICS.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </Select>
        )}

        <Input
          ref={first}
          label="First Name *"
          name="firstName"
          autoComplete="given-name"
          required
          value={values.firstName}
          error={errors.firstName}
          onChange={(e) => set("firstName", e.target.value)}
          onBlur={() => blur("firstName")}
          id={`${ids}-first`}
        />
        <Input label="Last Name" name="lastName" autoComplete="family-name" value={values.lastName} onChange={(e) => set("lastName", e.target.value)} id={`${ids}-last`} />
        <Input
          label="Company Name *"
          name="company"
          autoComplete="organization"
          required
          value={values.company}
          error={errors.company}
          onChange={(e) => set("company", e.target.value)}
          onBlur={() => blur("company")}
          id={`${ids}-company`}
        />
        <Input label="Location" name="location" autoComplete="address-level2" placeholder="e.g. London, UK" value={values.location} onChange={(e) => set("location", e.target.value)} id={`${ids}-location`} />

        <Field label="Phone Number *" error={errors.phone} id={`${ids}-phone`} className="site-form__wide">
          {(control) => (
            <div className="site-form__phone">
              <Select aria-label="Country code" name="country" value={country.code} onChange={(e) => pickCountry(e.target.value)} autoComplete="country">
                {COUNTRIES.map((c) => (
                  <option key={c.code} value={c.code}>{`${c.name} (${c.dialCode})`}</option>
                ))}
              </Select>
              <input
                {...control}
                className="ui-input"
                type="tel"
                name="phone"
                inputMode="tel"
                autoComplete="tel-national"
                required
                placeholder={country.placeholder}
                value={values.phone}
                onChange={(e) => set("phone", e.target.value)}
                onBlur={() => blur("phone")}
              />
            </div>
          )}
        </Field>

        <Input
          label="Work Email Address *"
          name="email"
          type="email"
          autoComplete="email"
          required
          placeholder="you@company.com"
          value={values.email}
          error={errors.email}
          onChange={(e) => set("email", e.target.value)}
          onBlur={() => blur("email")}
          fieldClassName="site-form__wide"
          id={`${ids}-email`}
        />
        <Textarea
          label="How can we help you?"
          name="message"
          rows={4}
          placeholder="Tell us about your team requirements, technology roadmap or automation objectives."
          value={values.message}
          onChange={(e) => set("message", e.target.value)}
          fieldClassName="site-form__wide"
          id={`${ids}-message`}
        />

        <div className="site-form__wide site-form__consent">
          <Checkbox
            name="consent"
            required
            checked={consent}
            aria-invalid={consentError || undefined}
            onChange={(e) => {
              setConsent(e.target.checked);
              if (e.target.checked) setConsentError(false);
            }}
            label={
              <span>
                I agree to PineBrook using these details as per{" "}
                <Link href="/privacy" target="_blank" rel="noopener noreferrer" className="site-link">Privacy Policy</Link>.
              </span>
            }
          />
          {consentError ? <p className="ui-field__error" role="alert">Please tick the box so we can use your details to reply.</p> : null}
        </div>

        {status === "error" ? <p role="alert" className="site-form__problem site-form__wide">{problem}</p> : null}

        <div className="site-form__wide site-form__submit">
          <Button type="submit" size="lg" disabled={status === "submitting"} icon={status === "submitting" ? <Loader2 size={18} className="site-spin" /> : undefined}>
            {status === "submitting" ? "Sending..." : "Send Inquiry"}
          </Button>
        </div>
      </form>
    </div>
  );
}
