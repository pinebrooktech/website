export type Testimonial = { quote: string; name: string; role: string; place?: string; href?: string; initials: string };

export const TESTIMONIALS: Testimonial[] = [
  {
    quote: "PineBrook ran a full DPDPA check across our hospital and fixed the gaps in our Hospital Information System. Patient data is now protected.",
    name: "Uttara Care Hospital",
    role: "Pauri · DPDPA compliance",
    place: "Pauri",
    initials: "UC",
  },
  {
    quote: "PineBrook built our website with full compliance in place from the start, so we launched without a legal worry.",
    name: "ISSA Foundation",
    role: "issafoundation.co.in",
    href: "https://issafoundation.co.in",
    initials: "IF",
  },
];
