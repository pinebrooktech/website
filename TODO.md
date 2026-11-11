# TODO: Compliance Review & Content Backlog

This document captures all pending compliance reviews, unanswered questions, TBD specifications, and content placeholders moved from the active DPDPA codebase prior to merging to `master`.

---

## 1. DPDPA FAQ Unanswered Questions (`/dpdpa/resources`)

These items were removed from the public FAQ section pending official legal and compliance review:

### 1.1 Penalties under DPDPA 2023
- **Question**: "What are the penalties?"
- **Guidance**: State statutory maximums from the Schedule to the Digital Personal Data Protection Act, 2023 without fear-based framing:
  - Up to ₹250 Crore: Failure to take reasonable security safeguards to prevent a personal data breach (Section 8(5)).
  - Up to ₹200 Crore: Failure to notify the Data Protection Board and affected Data Principals in the event of a breach (Section 8(6)).
  - Up to ₹200 Crore: Non-compliance with special obligations regarding children's personal data (Section 9).
  - Up to ₹150 Crore: Non-compliance with Significant Data Fiduciary (SDF) additional obligations (Section 10).
  - Up to ₹50 Crore: Non-compliance with other duties or general provisions of the Act.
  - Up to ₹10,000: Non-compliance by Data Principals with duties under Section 15.

### 1.2 Cross-Border Personal Data Transfers
- **Question**: "Can personal data be transferred outside India?"
- **Guidance**: Explain Section 16 mechanics:
  - Central Government "blacklisting" model: Cross-border transfers are permitted to all countries/territories unless explicitly restricted by government notification.
  - Interplay with sectoral regulations: Explicitly clarify that existing sectoral data localization mandates (e.g., RBI's directive on storage of payment system data, IRDAI guidelines, SEBI circulars) continue to apply in addition to DPDPA.

### 1.3 Personal Data Breach Response & CERT-In Intersection
- **Question**: "What happens in a data breach?"
- **Guidance**:
  - Section 8(6) statutory duty: The Data Fiduciary must notify the Data Protection Board of India (DPBI) and every affected Data Principal in the prescribed form and manner upon discovering a personal data breach.
  - Timeline & Process: Awaiting final timelines notified under the DPDP Rules.
  - Harmonization with CERT-In: Explain operational difference between cybersecurity incident reporting to CERT-In (under the 6-hour mandate for specified cyber incidents) and personal data breach reporting to the DPBI.

### 1.4 Implementation Timeline & Enforcement Phasing
- **Question**: "When do the duties apply?"
- **Guidance**: Provide the phased implementation schedule and transition timelines specified in the gazetted DPDP Rules, 2025.

### 1.5 CERT-In vs DPDPA Comparison Table Row
- **Metric**: Deadline for incident reporting.
- **Pending Review**:
  - CERT-In: 6 hours from noticing / being brought to notice of specified cyber security incidents.
  - DPDPA: Exact reporting window as finalized under the DPDP Rules.

---

## 2. Sector Pages Compliance Sign-off (`/dpdpa/industries`)

Under issue #25, the following sector templates are currently drafted but flagged as unreviewed (`indexed: false` in `src/components/dpdpa/sectors.ts`):

- [ ] **Healthcare (`/dpdpa/industries/healthcare`)**: Patient records, minor consent, emergency care exceptions, diagnostic lab pipelines.
- [ ] **EdTech & Education (`/dpdpa/industries/edtech`)**: Children's data obligations (Section 9), verifiable parental consent mechanisms, tracking/behavioral monitoring prohibitions.
- [ ] **E-commerce & Retail (`/dpdpa/industries/ecommerce`)**: Unbundled marketing consent, 3PL logistics/delivery partner data-sharing agreements, cart recovery retention limits.
- [ ] **SaaS & IT Services (`/dpdpa/industries/saas`)**: Dual fiduciary vs processor classification, sub-processor liability chains, enterprise audit SLAs.
- [ ] **BFSI**: Review against latest RBI/SEBI Master Directions on Information Security and Data Localization.

*Action*: Conduct compliance sign-off on legal assumptions, set `indexed: true`, and list URLs in `sitemap.ts`.

---

## 3. Organisation Size Guidance (`/dpdpa/organisations`)

Currently marked `index: false` pending legal confirmation of exemption scopes (#25, #41):

- [ ] **Startups & MSMEs**: Update statutory wording once notifications under Section 17(3) (exemptions for certain categories of fiduciaries including startups) are officially published.
- [ ] **Significant Data Fiduciaries (SDF)**: Define notification criteria, mandatory Data Protection Officer (DPO) residency requirement, Independent Data Auditor appointment, and Data Protection Impact Assessment (DPIA) cadences.

---

## 4. Professional Role Guides & Downloadable Assets (`/dpdpa/professionals`)

Currently marked `index: false` (#25, #42):

- [ ] Complete role descriptions for:
  - Compliance & Legal Counsel
  - IT, CISO & Security Engineers
  - Product & Engineering Leads
- [ ] Produce downloadable lead-magnet artifacts referenced in UI:
  - *The DPO's First 90 Days* (action checklist for newly designated privacy officers).
  - *Rights Requests, End to End* (intake-to-fulfillment SOP and templates for Data Principal access/correction/erasure).
  - *Breach Response Playbook* (first 24-hour incident response checklist and communications protocol).

---

## 5. Service Line FAQs Pending Legal Review

The following draft FAQs in service line pages require final legal counsel sign-off (#25):
- [ ] `src/app/dpdpa/services/consulting/page.tsx`: Gap assessment timelines, team commitment expectations, non-legal advice disclaimers.
- [ ] `src/app/dpdpa/services/implementation/page.tsx`: Existing tech stack compatibility, consent management platform (CMP) buy-vs-build recommendations.
- [ ] `src/app/dpdpa/services/governance/page.tsx`: Fractional DPO scope, quarterly review cadences, runbook rehearsal commitments.
