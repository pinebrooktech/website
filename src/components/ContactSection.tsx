"use client";

import React, { useState, useRef, useEffect, useMemo } from "react";
import { motion, AnimatePresence } from "motion/react";
import { Mail, MapPin, Calendar, Check, Loader2, ChevronDown, Search, ArrowRight, ArrowUpRight, Clock } from "lucide-react";
import Link from "next/link";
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

  return (
    <div className="relative overflow-hidden bg-brand-surface min-h-screen">
      {/* Background Decor */}
      <div className="absolute inset-0 bg-[linear-gradient(rgba(255,255,255,0.02)_1px,transparent_1px),linear-gradient(90deg,rgba(255,255,255,0.02)_1px,transparent_1px)] bg-[size:32px_32px] pointer-events-none" />
      <div className="absolute top-20 left-1/2 -translate-x-1/2 w-[900px] h-[400px] rounded-full bg-brand-primary/10 blur-[150px] pointer-events-none" />

      <div className="container relative z-10 mx-auto max-w-7xl px-6 pt-32 pb-24">
        {/* Breadcrumb Navigation */}
        <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-xs font-mono text-brand-text-muted">
          <Link href="/" className="hover:text-brand-primary transition-colors">Home</Link>
          <span>/</span>
          <span className="text-white">Contact</span>
        </nav>

        {/* Header section */}
        <div className="text-center max-w-3xl mx-auto mb-16">
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5 }}
            className="text-4xl sm:text-5xl md:text-6xl font-display font-bold text-white tracking-tight mb-6"
          >
            <span className="bg-gradient-to-r from-white via-brand-accent to-brand-secondary bg-clip-text text-transparent">
              Contact PineBrook
            </span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.5, delay: 0.1 }}
            className="text-lg md:text-xl text-brand-text-muted leading-relaxed"
          >
            Connect with our technology leadership to explore custom AI solutions, Global Capability Centres, and strategic operational consulting.
          </motion.p>
        </div>

        {/* Main Grid: Contact Channels + Direct Form */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start mb-20">
          
          {/* Left Column: Direct Action & Information Cards */}
          <div className="lg:col-span-5 flex flex-col gap-6">
            
            {/* Discovery Call Card */}
            <div className="p-8 rounded-2xl bg-brand-surface-container border border-brand-border/80 shadow-xl hover:border-brand-primary/40 transition-all">
              <div className="flex items-center gap-3 mb-4">
                <div className="w-12 h-12 rounded-xl bg-brand-primary/10 border border-brand-primary/20 flex items-center justify-center text-brand-primary">
                  <Calendar className="w-6 h-6" />
                </div>
                <div>
                  <h2 className="text-lg font-display font-semibold text-white">Direct Advisory Call</h2>
                  <span className="text-xs text-brand-text-muted">30-min Executive Discussion</span>
                </div>
              </div>
              <p className="text-sm text-brand-text-muted mb-6 leading-relaxed">
                Speak directly with veteran GCC architects and technology strategists to review your current bottlenecks and growth roadmap.
              </p>
              <button
                onClick={openCal}
                data-cal-link="pinebrook"
                data-cal-config='{"layout":"month_view"}'
                className="w-full py-3.5 px-6 rounded-xl bg-brand-primary text-white font-semibold text-sm hover:bg-brand-primary/90 transition-all flex items-center justify-center gap-2 shadow-[0_0_20px_rgba(0,122,255,0.3)] hover:shadow-[0_0_30px_rgba(0,122,255,0.5)] cursor-pointer"
              >
                <span>Schedule Discovery Call</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

            {/* Direct Channels */}
            <div className="p-8 rounded-2xl bg-brand-surface-low border border-brand-border/60 shadow-lg space-y-6">
              <h2 className="text-base font-display font-semibold text-white">Direct Communication</h2>
              
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-white/[0.03] border border-white/10 flex items-center justify-center shrink-0 text-brand-secondary">
                  <Mail className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs text-brand-text-muted block">Email Inquiries</span>
                  <a href="mailto:info@pinebrooktechnologies.com" className="text-sm font-medium text-white hover:text-brand-primary transition-colors">
                    info@pinebrooktechnologies.com
                  </a>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-white/[0.03] border border-white/10 flex items-center justify-center shrink-0 text-brand-secondary">
                  <MapPin className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs text-brand-text-muted block">Headquarters</span>
                  <p className="text-sm font-medium text-white/90 leading-relaxed">
                    518, 519 CPL-1 Tower, 43-A, IT Park,<br />
                    Dehradun, Uttarakhand, India 248001
                  </p>
                </div>
              </div>

              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-lg bg-white/[0.03] border border-white/10 flex items-center justify-center shrink-0 text-brand-secondary">
                  <Clock className="w-5 h-5" />
                </div>
                <div>
                  <span className="text-xs text-brand-text-muted block">Operating Hours</span>
                  <p className="text-sm font-medium text-white/90">
                    24/7 Managed Operations &amp; Support
                  </p>
                </div>
              </div>
            </div>

            {/* Map Embed */}
            <div className="rounded-2xl border border-brand-border overflow-hidden h-48 bg-brand-surface-container/40">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m14!1m8!1m3!1d539.9770747203743!2d78.0880842!3d30.3653618!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x3908d76678504689%3A0x2568cd7dfedfd167!2sPineBrook%20Technologies!5e1!3m2!1sen!2sin!4v1783490942652!5m2!1sen!2sin"
                width="100%"
                height="100%"
                style={{ border: 0 }}
                allowFullScreen={true}
                loading="lazy"
                referrerPolicy="strict-origin-when-cross-origin"
                title="PineBrook Technologies Office Map"
                className="w-full h-full block opacity-85 hover:opacity-100 transition-opacity"
              />
            </div>
          </div>

          {/* Right Column: Embedded Contact Form */}
          <div className="lg:col-span-7 p-8 sm:p-10 rounded-3xl bg-brand-surface-container border border-brand-border shadow-2xl relative">
            <div className="mb-8">
              <h2 className="text-2xl sm:text-3xl font-display font-bold text-white mb-2">Send an Inquiry</h2>
              <p className="text-sm text-brand-text-muted">
                Fill out the details below and an executive partner will reach out within 24 business hours.
              </p>
            </div>

            {status === "success" ? (
              <motion.div
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                className="py-16 text-center flex flex-col items-center justify-center"
              >
                <div className="w-16 h-16 rounded-full bg-brand-secondary/10 border border-brand-secondary/30 flex items-center justify-center mb-6">
                  <Check className="w-8 h-8 text-brand-secondary" />
                </div>
                <h3 className="text-2xl font-display font-semibold text-white mb-3">Message Received</h3>
                <p className="text-brand-text-muted text-sm max-w-md mb-8">
                  Thank you for reaching out. A PineBrook senior partner will review your inquiry and connect with you shortly.
                </p>
                <button
                  onClick={() => {
                    setStatus("idle");
                    setFormData({ firstName: "", lastName: "", company: "", location: "", email: "", phone: "", message: "" });
                  }}
                  className="px-6 py-2.5 rounded-lg bg-white/10 text-white hover:bg-white/20 text-sm font-medium transition-colors cursor-pointer"
                >
                  Send Another Inquiry
                </button>
              </motion.div>
            ) : (
              <form onSubmit={handleSubmit} className="space-y-5">
                {/* First and Last Name */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-brand-text-muted mb-1.5">First Name *</label>
                    <input
                      type="text"
                      name="firstName"
                      value={formData.firstName}
                      onChange={handleChange}
                      onBlur={() => handleBlur("firstName")}
                      placeholder="John"
                      className={"w-full px-4 py-3 bg-brand-surface-low border " + (errors.firstName ? "border-red-500/60" : "border-white/10 focus:border-brand-primary") + " rounded-xl text-white placeholder-brand-text-muted/40 text-sm outline-none transition-colors"}
                    />
                    {errors.firstName && <p className="text-xs text-red-400 mt-1">{errors.firstName}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-brand-text-muted mb-1.5">Last Name</label>
                    <input
                      type="text"
                      name="lastName"
                      value={formData.lastName}
                      onChange={handleChange}
                      placeholder="Doe"
                      className="w-full px-4 py-3 bg-brand-surface-low border border-white/10 focus:border-brand-primary rounded-xl text-white placeholder-brand-text-muted/40 text-sm outline-none transition-colors"
                    />
                  </div>
                </div>

                {/* Company and Location */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-brand-text-muted mb-1.5">Company Name *</label>
                    <input
                      type="text"
                      name="company"
                      value={formData.company}
                      onChange={handleChange}
                      onBlur={() => handleBlur("company")}
                      placeholder="Acme Corp"
                      className={"w-full px-4 py-3 bg-brand-surface-low border " + (errors.company ? "border-red-500/60" : "border-white/10 focus:border-brand-primary") + " rounded-xl text-white placeholder-brand-text-muted/40 text-sm outline-none transition-colors"}
                    />
                    {errors.company && <p className="text-xs text-red-400 mt-1">{errors.company}</p>}
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-brand-text-muted mb-1.5">Location</label>
                    <input
                      type="text"
                      name="location"
                      value={formData.location}
                      onChange={handleChange}
                      placeholder="e.g. New York / London"
                      className="w-full px-4 py-3 bg-brand-surface-low border border-white/10 focus:border-brand-primary rounded-xl text-white placeholder-brand-text-muted/40 text-sm outline-none transition-colors"
                    />
                  </div>
                </div>

                {/* Phone & Country Selector */}
                <div>
                  <label className="block text-xs font-medium text-brand-text-muted mb-1.5">Phone Number *</label>
                  <div className="flex gap-2">
                    <div className="relative">
                      <button
                        type="button"
                        onClick={() => setShowCountryDropdown(!showCountryDropdown)}
                        className="flex items-center gap-1.5 px-3 py-3 bg-brand-surface-low border border-white/10 hover:border-white/20 text-white rounded-xl text-sm transition-all outline-none h-[48px] cursor-pointer"
                      >
                        <span className="text-lg leading-none">{selectedCountry.flag}</span>
                        <span className="text-xs font-mono text-brand-text-muted">{selectedCountry.dialCode}</span>
                        <ChevronDown className="w-3.5 h-3.5 text-brand-text-muted" />
                      </button>

                      <AnimatePresence>
                        {showCountryDropdown && (
                          <>
                            <div className="fixed inset-0 z-40" onClick={() => setShowCountryDropdown(false)} />
                            <motion.div
                              initial={{ opacity: 0, y: 10 }}
                              animate={{ opacity: 1, y: 0 }}
                              exit={{ opacity: 0, y: 10 }}
                              className="absolute left-0 bottom-full mb-2 z-50 w-64 bg-[#0c0f17] border border-white/10 rounded-xl shadow-2xl p-2 flex flex-col gap-2"
                            >
                              <div className="relative flex items-center bg-white/[0.03] border border-white/10 rounded-lg px-2.5 py-1.5">
                                <Search className="w-4 h-4 text-brand-text-muted mr-2" />
                                <input
                                  ref={searchInputRef}
                                  type="text"
                                  placeholder="Search country..."
                                  value={searchQuery}
                                  onChange={(e) => setSearchQuery(e.target.value)}
                                  className="bg-transparent border-none text-white text-xs w-full focus:outline-none placeholder-brand-text-muted"
                                />
                              </div>
                              <div className="max-h-48 overflow-y-auto custom-scrollbar flex flex-col gap-0.5 pr-1">
                                {filteredCountries.map((c) => (
                                  <button
                                    key={c.code + "-" + c.dialCode}
                                    type="button"
                                    onClick={() => selectCountry(c)}
                                    className="w-full px-3 py-2 text-left text-xs text-white hover:bg-white/10 flex items-center gap-2.5 rounded-lg transition-colors cursor-pointer"
                                  >
                                    <span>{c.flag}</span>
                                    <span className="flex-1 truncate">{c.name}</span>
                                    <span className="text-[10px] text-brand-text-muted font-mono">{c.dialCode}</span>
                                  </button>
                                ))}
                              </div>
                            </motion.div>
                          </>
                        )}
                      </AnimatePresence>
                    </div>

                    <div className="flex-1">
                      <input
                        type="tel"
                        name="phone"
                        value={formData.phone}
                        onChange={handleChange}
                        onBlur={() => handleBlur("phone")}
                        placeholder={selectedCountry.placeholder}
                        className={"w-full px-4 py-3 bg-brand-surface-low border " + (errors.phone ? "border-red-500/60" : "border-white/10 focus:border-brand-primary") + " rounded-xl text-white placeholder-brand-text-muted/40 text-sm outline-none transition-colors h-[48px]"}
                      />
                    </div>
                  </div>
                  {errors.phone && <p className="text-xs text-red-400 mt-1">{errors.phone}</p>}
                </div>

                {/* Email Address */}
                <div>
                  <label className="block text-xs font-medium text-brand-text-muted mb-1.5">Work Email Address</label>
                  <input
                    type="email"
                    name="email"
                    value={formData.email}
                    onChange={handleChange}
                    onBlur={() => handleBlur("email")}
                    placeholder="john@company.com"
                    className={"w-full px-4 py-3 bg-brand-surface-low border " + (errors.email ? "border-red-500/60" : "border-white/10 focus:border-brand-primary") + " rounded-xl text-white placeholder-brand-text-muted/40 text-sm outline-none transition-colors"}
                  />
                  {errors.email && <p className="text-xs text-red-400 mt-1">{errors.email}</p>}
                </div>

                {/* Message / Needs */}
                <div>
                  <label className="block text-xs font-medium text-brand-text-muted mb-1.5">How can we help you?</label>
                  <textarea
                    name="message"
                    rows={4}
                    value={formData.message}
                    onChange={handleChange}
                    placeholder="Tell us about your team requirements, technology roadmap, or automation objectives..."
                    className="w-full px-4 py-3 bg-brand-surface-low border border-white/10 focus:border-brand-primary rounded-xl text-white placeholder-brand-text-muted/40 text-sm outline-none transition-colors resize-none"
                  />
                </div>

                {status === "error" && (
                  <p className="text-xs text-red-400 bg-red-950/20 border border-red-500/20 p-3 rounded-lg">
                    {errorMessage}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={status === "submitting"}
                  className="w-full py-4 rounded-xl bg-brand-primary hover:bg-brand-primary/90 text-white font-semibold text-sm transition-all duration-300 shadow-[0_0_20px_rgba(0,122,255,0.3)] hover:shadow-[0_0_30px_rgba(0,122,255,0.5)] disabled:opacity-50 flex items-center justify-center gap-2 cursor-pointer"
                >
                  {status === "submitting" ? (
                    <>
                      <Loader2 className="w-5 h-5 animate-spin" />
                      <span>Sending Inquiry...</span>
                    </>
                  ) : (
                    <span>Submit Inquiry</span>
                  )}
                </button>
              </form>
            )}
          </div>
        </div>

        {/* Hierarchy Section: Direct Links to Other Main Pages */}
        <div className="pt-16 border-t border-brand-border">
          <div className="text-center mb-10">
            <span className="eyebrow text-xs text-brand-secondary block mb-2">EXPLORE PINEBROOK</span>
            <h2 className="text-2xl sm:text-3xl font-display font-semibold text-white">
              Discover Our Capabilities &amp; Vision
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Link
              href="/capabilities"
              className="p-6 rounded-2xl bg-brand-surface-container border border-white/10 hover:border-brand-primary/50 transition-all duration-300 group flex flex-col justify-between"
            >
              <div>
                <span className="eyebrow text-[10px] text-brand-primary block mb-2">01 / PILLARS</span>
                <h3 className="text-lg font-display font-semibold text-white mb-2 group-hover:text-brand-primary transition-colors flex items-center justify-between">
                  Capabilities
                  <ArrowUpRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                </h3>
                <p className="text-xs text-brand-text-muted leading-relaxed">
                  Strategic digital advisory, Global Capability Centre (GCC), and business productivity engineering.
                </p>
              </div>
              <span className="text-xs text-brand-primary font-medium mt-6 inline-block">Explore Capabilities →</span>
            </Link>

            <Link
              href="/industries"
              className="p-6 rounded-2xl bg-brand-surface-container border border-white/10 hover:border-brand-primary/50 transition-all duration-300 group flex flex-col justify-between"
            >
              <div>
                <span className="eyebrow text-[10px] text-brand-primary block mb-2">02 / VERTICALS</span>
                <h3 className="text-lg font-display font-semibold text-white mb-2 group-hover:text-brand-primary transition-colors flex items-center justify-between">
                  Industries
                  <ArrowUpRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                </h3>
                <p className="text-xs text-brand-text-muted leading-relaxed">
                  Built for financial services, healthcare analytics, manufacturing, pharma distribution, and mid-market leaders.
                </p>
              </div>
              <span className="text-xs text-brand-primary font-medium mt-6 inline-block">Explore Industries →</span>
            </Link>

            <Link
              href="/mission"
              className="p-6 rounded-2xl bg-brand-surface-container border border-white/10 hover:border-brand-primary/50 transition-all duration-300 group flex flex-col justify-between"
            >
              <div>
                <span className="eyebrow text-[10px] text-brand-primary block mb-2">03 / STORY</span>
                <h3 className="text-lg font-display font-semibold text-white mb-2 group-hover:text-brand-primary transition-colors flex items-center justify-between">
                  Our Mission
                  <ArrowUpRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                </h3>
                <p className="text-xs text-brand-text-muted leading-relaxed">
                  Redefining global delivery with high-altitude regional talent in Uttarakhand and world-class enterprise governance.
                </p>
              </div>
              <span className="text-xs text-brand-primary font-medium mt-6 inline-block">Explore Mission →</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
