"use client";
import { ConsentNotice } from "./ConsentNotice";
import { CrossNav } from "./CrossNav";

import React, { useState, useRef, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Mail, MapPin, Calendar, Check, Loader2, ChevronDown, Search, ArrowRight, Clock } from "lucide-react";
import { COUNTRIES, Country } from "../lib/countries";
import { openCal } from "../hooks/useCal";
import { useInquiryModal } from "../contexts/InquiryModalContext";

const EMAIL_REGEX = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;
const PHONE_CHARS_REGEX = /^[0-9\s\-()]+$/;

export function ContactSection() {
  const { showToast } = useInquiryModal();
  const [formData, setFormData] = useState({ firstName: "", lastName: "", company: "", location: "", email: "", phone: "", message: "" });
  const [errors, setErrors] = useState({ firstName: "", lastName: "", company: "", location: "", email: "", phone: "" });
  const [touched, setTouched] = useState({ firstName: false, lastName: false, company: false, location: false, email: false, phone: false });
  const [status, setStatus] = useState<"idle" | "submitting" | "success" | "error">("idle");
  const [consent, setConsent] = useState(false);
  const [consentError, setConsentError] = useState(false);
  const [errorMessage, setErrorMessage] = useState("");

  const defaultCountry = useMemo(() => COUNTRIES.find((c) => c.code === "IN") || COUNTRIES[0], []);
  const [selectedCountry, setSelectedCountry] = useState<Country>(defaultCountry);
  const [showCountryDropdown, setShowCountryDropdown] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");

  const searchInputRef = useRef<HTMLInputElement>(null);

  const filteredCountries = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    if (!q) return COUNTRIES;
    return COUNTRIES.filter(
      (c) =>
        c.name.toLowerCase().includes(q) ||
        c.dialCode.includes(q) ||
        c.code.toLowerCase().includes(q)
    );
  }, [searchQuery]);

  useEffect(() => {
    if (showCountryDropdown) {
      setTimeout(() => searchInputRef.current?.focus(), 50);
    } else {
      setSearchQuery("");
    }
  }, [showCountryDropdown]);

  const validateField = (fieldName: string, value: string, currentCountry = selectedCountry) => {
    let error = "";
    if (fieldName === "firstName") {
      if (!value.trim()) error = "First name is required";
      else if (value.trim().length < 2) error = "First name must be at least 2 characters";
    } else if (fieldName === "company") {
      if (!value.trim()) error = "Company name is required";
    } else if (fieldName === "email") {
      if (value.trim() && !EMAIL_REGEX.test(value)) {
        error = "Please enter a valid email address";
      }
    } else if (fieldName === "phone") {
      if (!value.trim()) {
        error = "Phone number is required";
      } else {
        const cleanVal = value.trim();
        if (!PHONE_CHARS_REGEX.test(cleanVal)) {
          error = "Phone number can only contain digits and valid punctuation";
        } else {
          const digits = cleanVal.replace(/\D/g, "");
          if (currentCountry.code === "IN") {
            if (digits.length !== 10 || !/^[6-9]/.test(digits)) {
              error = "Invalid format for India (10 digits starting with 6-9)";
            }
          } else if (currentCountry.code === "US" || currentCountry.code === "CA") {
            if (digits.length !== 10) {
              error = "Invalid format for US/Canada (10 digits)";
            }
          } else if (digits.length < 6 || digits.length > 15) {
            error = "Invalid format (must be 6 to 15 digits)";
          }
        }
      }
    }
    return error;
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (touched[name as keyof typeof touched]) {
      const error = validateField(name, value);
      setErrors((prev) => ({ ...prev, [name]: error }));
    }
  };

  const handleBlur = (field: keyof typeof touched) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
    const error = validateField(field, formData[field as keyof typeof formData]);
    setErrors((prev) => ({ ...prev, [field]: error }));
  };

  const selectCountry = (country: Country) => {
    setSelectedCountry(country);
    setShowCountryDropdown(false);
    if (formData.phone) {
      const error = validateField("phone", formData.phone, country);
      setErrors((prev) => ({ ...prev, phone: error }));
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!consent) { setConsentError(true); return; }

    const fNameError = validateField("firstName", formData.firstName);
    const companyError = validateField("company", formData.company);
    const emailError = validateField("email", formData.email);
    const phoneError = validateField("phone", formData.phone);

    setErrors({
      firstName: fNameError,
      lastName: "",
      company: companyError,
      location: "",
      email: emailError,
      phone: phoneError,
    });

    setTouched({ firstName: true, lastName: true, company: true, location: true, email: true, phone: true });

    if (fNameError || companyError || emailError || phoneError) return;

    setStatus("submitting");
    try {
      const payload = {
        firstname: formData.firstName.trim(),
        lastname: formData.lastName.trim(),
        companyName: formData.company.trim(),
        location: formData.location.trim() || formData.message.trim(),
        email: formData.email.trim(),
        phoneExtension: selectedCountry.dialCode,
        phoneNumber: formData.phone.trim(),
      };

      const response = await fetch("/api/inquire", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        let msg = "Failed to submit inquiry";
        try {
          const data = await response.json();
          msg = data.message || msg;
        } catch (_) {}
        throw new Error(msg);
      }

      showToast("PineBrook team will reach out to you shortly.");
      setStatus("success");
    } catch (err: any) {
      setStatus("error");
      setErrorMessage(err.message || "Something went wrong. Please try again.");
    }
  };

  const label = "mb-1.5 block text-sm font-medium text-lt-ink";
  const field =
    "w-full rounded-xl border bg-white px-4 py-3 text-base text-lt-ink outline-none transition-colors placeholder:text-slate-400 focus:border-brand-primary focus:ring-2 focus:ring-brand-primary/20";
  const border = (bad: string) => (bad ? "border-red-500" : "border-lt-edge");
  const errCls = "mt-1 text-xs text-red-600";
  const iconBox = "flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-lt-rule bg-lt-alt text-brand-primary";

  return (
    <>
      <div className="min-h-screen bg-lt-surface">
        <div className="mx-auto max-w-7xl px-6 pb-24 pt-36 md:pt-44">
          {/* Header */}
          <header className="mx-auto mb-16 max-w-3xl text-center">
            <h1 className="m-0 mb-6 font-display text-4xl font-bold tracking-tight text-lt-ink sm:text-5xl md:text-6xl">Contact PineBrook</h1>
            <p className="m-0 text-lg leading-relaxed text-lt-muted md:text-xl">
              Connect with our technology leadership to explore custom AI solutions, Global Capability Centres, and strategic operational consulting.
            </p>
          </header>

          <div className="grid grid-cols-1 items-start gap-8 lg:grid-cols-12">
            {/* Left column */}
            <div className="flex flex-col gap-6 lg:col-span-5">
              <div className="rounded-3xl border border-lt-rule bg-white p-8">
                <div className="mb-4 flex items-center gap-4">
                  <div className={iconBox}>
                    <Calendar className="h-6 w-6" aria-hidden="true" />
                  </div>
                  <div>
                    <h2 className="m-0 font-display text-lg font-medium leading-tight text-lt-ink">Direct Advisory Call</h2>
                    <p className="m-0 font-display text-lg font-medium leading-tight text-lt-ink">30-min Executive Discussion</p>
                  </div>
                </div>
                <p className="m-0 mb-6 text-base leading-relaxed text-lt-muted">
                  Speak directly with veteran GCC architects and technology strategists to review your current bottlenecks and growth roadmap.
                </p>
                <button
                  type="button"
                  onClick={openCal}
                  data-cal-link="pinebrook"
                  data-cal-config='{"layout":"month_view"}'
                  className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand-primary px-6 py-4 text-base font-semibold text-white transition-colors hover:bg-lt-link focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary"
                >
                  Schedule Discovery Call
                  <ArrowRight className="h-4 w-4" aria-hidden="true" />
                </button>
              </div>

              <div className="flex flex-col gap-6 rounded-3xl border border-lt-rule bg-white p-8">
                <h2 className="m-0 font-display text-xl font-medium text-lt-ink">Direct Communication</h2>

                <div className="flex items-start gap-4">
                  <div className={iconBox}>
                    <Mail className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <span className="block text-sm text-lt-muted">Email Inquiries</span>
                    <a href="mailto:info@pinebrooktechnologies.com" className="text-lg font-medium text-lt-link hover:underline">
                      info@pinebrooktechnologies.com
                    </a>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className={iconBox}>
                    <MapPin className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <span className="block text-sm text-lt-muted">Headquarters</span>
                    <p className="m-0 text-base font-medium leading-relaxed text-lt-ink">
                      518, 519 CPL-1 Tower, 43-A, IT Park,
                      <br />
                      Dehradun, Uttarakhand, India 248001
                    </p>
                  </div>
                </div>

                <div className="flex items-start gap-4">
                  <div className={iconBox}>
                    <Clock className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <span className="block text-sm text-lt-muted">Operating Hours</span>
                    <p className="m-0 text-base font-medium text-lt-ink">24/7 Managed Operations and Support</p>
                  </div>
                </div>
              </div>

              <div className="h-56 overflow-hidden rounded-3xl border border-lt-rule bg-lt-alt">
                <iframe
                  src="https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d539.9770747203743!2d78.0880842!3d30.3653618!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3908d76678504689%3A0x2568cd7dfedfd167!2sPineBrook%20Technologies!5e1!3m2!1sen!2sin!4v1783490942652!5m2!1sen!2sin"
                  width="100%"
                  height="100%"
                  style={{ border: 0 }}
                  allowFullScreen={true}
                  loading="lazy"
                  referrerPolicy="strict-origin-when-cross-origin"
                  title="PineBrook Technologies Office Map"
                  className="block h-full w-full"
                />
              </div>
            </div>

            {/* Right column: form */}
            <div className="rounded-3xl border border-lt-rule bg-white p-8 sm:p-10 lg:col-span-7">
              <div className="mb-8">
                <h2 className="m-0 mb-2 font-display text-2xl font-bold text-lt-ink sm:text-3xl">Send an Inquiry</h2>
                <p className="m-0 text-base text-lt-muted">Fill out the details below and an executive partner will reach out within 24 business hours.</p>
              </div>

              {status === "success" ? (
                <div role="status" className="flex flex-col items-center justify-center py-16 text-center">
                  <div className="mb-6 flex h-16 w-16 items-center justify-center rounded-full border border-lt-rule bg-lt-alt">
                    <Check className="h-8 w-8 text-brand-primary" aria-hidden="true" />
                  </div>
                  <h3 className="m-0 mb-3 font-display text-2xl font-medium text-lt-ink">Message received</h3>
                  <p className="m-0 mb-8 max-w-md text-base text-lt-muted">
                    Thank you for reaching out. A PineBrook senior partner will review your inquiry and connect with you shortly.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setStatus("idle");
                      setFormData({ firstName: "", lastName: "", company: "", location: "", email: "", phone: "", message: "" });
                    }}
                    className="cursor-pointer rounded-lg border border-lt-edge bg-white px-6 py-2.5 text-sm font-medium text-lt-ink transition-colors hover:bg-lt-alt"
                  >
                    Send another inquiry
                  </button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} noValidate className="flex flex-col gap-5">
                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-first" className={label}>First Name *</label>
                      <input id="contact-first" type="text" name="firstName" autoComplete="given-name" value={formData.firstName} onChange={handleChange} onBlur={() => handleBlur("firstName")} aria-invalid={!!errors.firstName} className={`${field} ${border(errors.firstName)}`} />
                      {errors.firstName && <p className={errCls}>{errors.firstName}</p>}
                    </div>
                    <div>
                      <label htmlFor="contact-last" className={label}>Last Name</label>
                      <input id="contact-last" type="text" name="lastName" autoComplete="family-name" value={formData.lastName} onChange={handleChange} className={`${field} border-lt-edge`} />
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                    <div>
                      <label htmlFor="contact-company" className={label}>Company Name *</label>
                      <input id="contact-company" type="text" name="company" autoComplete="organization" value={formData.company} onChange={handleChange} onBlur={() => handleBlur("company")} aria-invalid={!!errors.company} className={`${field} ${border(errors.company)}`} />
                      {errors.company && <p className={errCls}>{errors.company}</p>}
                    </div>
                    <div>
                      <label htmlFor="contact-location" className={label}>Location</label>
                      <input id="contact-location" type="text" name="location" value={formData.location} onChange={handleChange} placeholder="e.g. London, UK" className={`${field} border-lt-edge`} />
                    </div>
                  </div>

                  <div className="flex gap-3">
                    <div className="relative">
                      <span id="contact-cc-label" className={label}>Country code *</span>
                      <button
                        type="button"
                        aria-labelledby="contact-cc-label"
                        aria-haspopup="listbox"
                        aria-expanded={showCountryDropdown}
                        onClick={() => setShowCountryDropdown(!showCountryDropdown)}
                        className="flex h-[50px] cursor-pointer items-center gap-2 rounded-xl border border-lt-edge bg-white px-3 text-base text-lt-ink outline-none transition-colors hover:border-brand-primary focus-visible:ring-2 focus-visible:ring-brand-primary/30"
                      >
                        <span className="text-lg leading-none">{selectedCountry.flag}</span>
                        <span className="font-mono text-sm">{selectedCountry.dialCode}</span>
                        <ChevronDown className="h-4 w-4 text-lt-muted" aria-hidden="true" />
                      </button>

                      <AnimatePresence>
                        {showCountryDropdown && (
                          <>
                            <div className="fixed inset-0 z-40" onClick={() => setShowCountryDropdown(false)} />
                            <motion.div
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: 10 }}
                              className="absolute bottom-full left-0 z-50 mb-2 flex w-72 flex-col gap-2 rounded-xl border border-lt-edge bg-white p-2 shadow-[0_16px_48px_rgba(11,19,38,0.16)]"
                            >
                              <div className="flex items-center rounded-lg border border-lt-rule bg-lt-surface px-2.5 py-1.5">
                                <Search className="mr-2 h-4 w-4 text-lt-muted" aria-hidden="true" />
                                <input
                                  ref={searchInputRef}
                                  type="text"
                                  placeholder="Search country..."
                                  aria-label="Search country"
                                  value={searchQuery}
                                  onChange={(e) => setSearchQuery(e.target.value)}
                                  className="w-full border-none bg-transparent text-sm text-lt-ink placeholder:text-slate-400 focus:outline-none"
                                />
                              </div>
                              <div className="custom-scrollbar flex max-h-48 flex-col gap-0.5 overflow-y-auto pr-1">
                                {filteredCountries.map((c) => (
                                  <button
                                    key={c.code + "-" + c.dialCode}
                                    type="button"
                                    onClick={() => selectCountry(c)}
                                    className="flex w-full cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-left text-sm text-lt-ink transition-colors hover:bg-lt-alt"
                                  >
                                    <span>{c.flag}</span>
                                    <span className="flex-1 truncate">{c.name}</span>
                                    <span className="font-mono text-xs text-lt-muted">{c.dialCode}</span>
                                  </button>
                                ))}
                              </div>
                            </motion.div>
                          </>
                        )}
                      </AnimatePresence>
                    </div>

                    <div className="min-w-0 flex-1">
                      <label htmlFor="contact-phone" className={label}>Phone Number *</label>
                      <input id="contact-phone" type="tel" name="phone" autoComplete="tel-national" value={formData.phone} onChange={handleChange} onBlur={() => handleBlur("phone")} placeholder={selectedCountry.placeholder} aria-invalid={!!errors.phone} className={`${field} h-[50px] ${border(errors.phone)}`} />
                    </div>
                  </div>
                  {errors.phone && <p className={`${errCls} -mt-3`}>{errors.phone}</p>}

                  <div>
                    <label htmlFor="contact-email" className={label}>Work Email Address</label>
                    <input id="contact-email" type="email" name="email" autoComplete="email" value={formData.email} onChange={handleChange} onBlur={() => handleBlur("email")} placeholder="you@company.com" aria-invalid={!!errors.email} className={`${field} ${border(errors.email)}`} />
                    {errors.email && <p className={errCls}>{errors.email}</p>}
                  </div>

                  <div>
                    <label htmlFor="contact-message" className={label}>How can we help you?</label>
                    <textarea
                      id="contact-message"
                      name="message"
                      rows={5}
                      value={formData.message}
                      onChange={handleChange}
                      placeholder="Tell us about your team requirements, technology roadmap, or automation objectives..."
                      className={`${field} resize-none border-lt-edge`}
                    />
                  </div>

                  <ConsentNotice tone="light" id="contact-consent" checked={consent} onChange={(v) => { setConsent(v); if (v) setConsentError(false); }} error={consentError} />

                  {status === "error" && (
                    <p role="alert" className="m-0 rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
                      {errorMessage}
                    </p>
                  )}

                  <button
                    type="submit"
                    disabled={status === "submitting"}
                    className="flex w-full cursor-pointer items-center justify-center gap-2 rounded-xl bg-brand-primary py-4 text-base font-semibold text-white transition-colors hover:bg-lt-link focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-brand-primary disabled:opacity-60"
                  >
                    {status === "submitting" ? (
                      <>
                        <Loader2 className="h-5 w-5 animate-spin" aria-hidden="true" />
                        <span>Sending inquiry...</span>
                      </>
                    ) : (
                      <>
                        <span>Submit Inquiry</span>
                        <ArrowRight className="h-4 w-4" aria-hidden="true" />
                      </>
                    )}
                  </button>
                </form>
              )}
            </div>
          </div>
        </div>
      </div>

      <CrossNav
        title="Discover our capabilities and vision"
        items={[
          { href: "/capabilities", title: "Capabilities", body: "Strategic digital advisory, Global Capability Centre (GCC), and business productivity engineering.", cta: "Explore Capabilities" },
          { href: "/industries", title: "Industries", body: "Built for financial services, healthcare analytics, manufacturing, pharma distribution, and mid-market leaders.", cta: "Explore Industries" },
          { href: "/mission", title: "Our Mission", body: "Redefining global delivery with high-altitude regional talent in Uttarakhand and world-class enterprise governance.", cta: "Explore Mission" },
        ]}
      />
    </>
  );
}
