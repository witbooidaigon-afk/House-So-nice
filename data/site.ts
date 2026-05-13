export const brandName = "House So Nice";
export const brandTagline = "Premium property media for Knysna and the Garden Route.";

export const imageLibrary = {
  hero:
    "https://images.pexels.com/photos/36394726/pexels-photo-36394726.jpeg?cs=srgb&dl=pexels-jonathanborba-36394726.jpg&fm=jpg",
  livingRoom:
    "https://images.pexels.com/photos/20116484/pexels-photo-20116484.jpeg?cs=srgb&dl=pexels-stephanie-your-traveling-pen-pal-537689734-20116484.jpg&fm=jpg",
  kitchen:
    "https://images.pexels.com/photos/18470954/pexels-photo-18470954.jpeg?cs=srgb&dl=pexels-alan-antony-279974862-18470954.jpg&fm=jpg",
  openPlan:
    "https://images.pexels.com/photos/32025967/pexels-photo-32025967.jpeg?cs=srgb&dl=pexels-cmoon-32025967.jpg&fm=jpg",
  bedroom:
    "https://images.pexels.com/photos/35189672/pexels-photo-35189672.jpeg?cs=srgb&dl=pexels-ranamatloob567-35189672.jpg&fm=jpg",
  bathroom:
    "https://images.pexels.com/photos/31589131/pexels-photo-31589131.jpeg?cs=srgb&dl=pexels-lusterpix-31589131.jpg&fm=jpg",
  apartment:
    "https://images.pexels.com/photos/7534563/pexels-photo-7534563.jpeg?cs=srgb&dl=pexels-artbovich-7534563.jpg&fm=jpg",
  profile:
    "https://images.pexels.com/photos/33530480/pexels-photo-33530480.jpeg?cs=srgb&dl=pexels-lil_-gary-ramirez-2154995565-33530480.jpg&fm=jpg",
} as const;

export const siteNav = [
  { label: "Portfolio", href: "/portfolio" },
  { label: "Pricing", href: "/#pricing" },
  { label: "How It Works", href: "/how-it-works" },
] as const;

export const workflowItems = [
  {
    step: "1.",
    title: "Book",
    description: "Send through the property details and the date you need us on site.",
    icon: "calendar",
  },
  {
    step: "2.",
    title: "We Shoot",
    description: "Our photographer arrives on site, captures the property, and moves the shoot forward.",
    icon: "camera",
  },
  {
    step: "3.",
    title: "You Receive",
    description: "Edited images delivered fast. Live shoot-stage tracking arrives with the photographer app.",
    icon: "download",
  },
] as const;

export const workflowDetails = [
  {
    title: "Book your property shoot",
    description:
      "Choose your slot, add the property details, and tell us exactly what matters for the listing. The booking flow is designed for busy agents, hosts, and developers who need speed without losing polish.",
    bullets: [
      "Simple multi-step booking flow",
      "Property type, readiness, and scheduling captured up front",
      "Built for same-day or next-available coordination",
    ],
  },
  {
    title: "We dispatch and capture",
    description:
      "Once the booking is in, our photographer prepares and heads out. Live shoot-stage updates will flow through the tracking portal once the photographer-side app is connected — that layer is currently in development.",
    bullets: [
      "Clear status from booked to on-site to editing",
      "Shoot-stage visibility coming via the photographer app",
      "No heavy account setup required",
    ],
  },
  {
    title: "We edit and deliver",
    description:
      "After the shoot wraps, imagery moves into post-production. You will be contacted directly for delivery. The tracking portal will reflect delivery status once the live system is fully connected.",
    bullets: [
      "Fast turnaround workflow",
      "Premium real-estate photography standard",
      "Delivery status visible in the portal as tracking goes live",
    ],
  },
] as const;

export const serviceCards = [
  {
    id: "real-estate-photography",
    label: "Live",
    title: "Real Estate Photography",
    description: "Wide-angle, HDR-processed architectural shots that command attention.",
    image: imageLibrary.livingRoom,
    availability: "Available now",
    detail:
      "This is our core service: premium property photography built for agents, hosts, developers, and sellers who need clean, high-end listing media fast.",
    bullets: [
      "Premium listing imagery with polished composition",
      "Designed for fast turnaround and strong conversion",
      "Ideal for real estate, Airbnb, and showcase properties",
    ],
    featured: true,
  },
  {
    id: "drone-media",
    label: "Coming Soon",
    title: "Drone Media",
    description: "Aerial coverage for premium exteriors, developments, and wide-site context.",
    image: imageLibrary.hero,
    availability: "Coming soon",
    detail:
      "Drone media is planned as an add-on for properties that benefit from aerial storytelling, exterior scale, and location context.",
    bullets: [
      "High-impact exterior coverage",
      "Better site context for larger properties",
      "Planned for future rollout",
    ],
    featured: false,
  },
  {
    id: "cinematic-tours",
    label: "Coming Soon",
    title: "Cinematic Tours",
    description: "Motion-led property storytelling for premium walkthrough presentation.",
    image: imageLibrary.openPlan,
    availability: "Coming soon",
    detail:
      "Cinematic tours are planned for clients who want a stronger motion-first presentation layer on top of still photography.",
    bullets: [
      "Property walkthrough storytelling",
      "Built for premium listing presentation",
      "Planned as a future service expansion",
    ],
    featured: false,
  },
] as const;

export const portfolioItems = [
  {
    title: "Twilight Exterior",
    alt: "Contemporary villa with pool at twilight.",
    image: imageLibrary.hero,
    location: "Knysna Heads, Knysna",
  },
  {
    title: "Kitchen Interior",
    alt: "Bright premium kitchen interior with polished cabinetry.",
    image: imageLibrary.kitchen,
    location: "Leisure Isle, Knysna",
  },
  {
    title: "Bedroom Suite",
    alt: "Warm modern bedroom with elegant lighting and wood finishes.",
    image: imageLibrary.bedroom,
    location: "Thesen Island, Knysna",
  },
  {
    title: "Spa Bathroom",
    alt: "Modern bathroom with freestanding tub and gold accents.",
    image: imageLibrary.bathroom,
    location: "Belvidere, Knysna",
  },
  {
    title: "Open Plan Living",
    alt: "Open-plan kitchen and living area with premium finishes.",
    image: imageLibrary.openPlan,
    location: "Sedgefield, Garden Route",
  },
  {
    title: "Executive Apartment",
    alt: "Luxury apartment interior with warm light and layered finishes.",
    image: imageLibrary.apartment,
    location: "Plettenberg Bay, Garden Route",
  },
] as const;

export const pricingTiers = [
  {
    name: "Real Estate Photography",
    price: "R3,000",
    cadence: "/shoot",
    features: [
      "Premium property photography",
      "Edited high-resolution image set",
      "Fast turnaround workflow",
      "Tracking access for shoot progress",
    ],
    cta: "Book Now",
    featured: true,
  },
] as const;

export const bookingAddOns = [
  "Twilight hero shots",
  "Detail vignettes",
  "Social crops",
  "Vertical framing",
  "Priority room list",
  "Multiple contact recipients",
] as const;

export const bookingStatuses = [
  "Request received",
  "Reviewing property details",
  "Shoot confirmed",
  "Photographer assigned",
  "Shoot scheduled",
  "Shoot in progress",
  "Editing in progress",
  "Delivered",
] as const;

export const trackingMenu = [
  { label: "Live Status", href: "/tracking", icon: "dashboard" },
  { label: "Book A Shoot", href: "/booking", icon: "photo-plus" },
  { label: "Need Help", href: "#", icon: "settings" },
] as const;

export const activeShoots: {
  project: string;
  title: string;
  location: string;
  status: string;
  detail: string;
  image: string;
  tone: "primary" | "muted";
}[] = [];

export const pastDeliveries = [
  {
    title: "Leisure Isle Retreat",
    when: "Delivered recently",
    image: imageLibrary.kitchen,
  },
  {
    title: "Thesen Island Home",
    when: "Delivered recently",
    image: imageLibrary.bedroom,
  },
  {
    title: "Knysna Heads Villa",
    when: "Delivered recently",
    image: imageLibrary.hero,
  },
  {
    title: "Plett Cliffside Apartment",
    when: "Delivered recently",
    image: imageLibrary.apartment,
  },
] as const;

export const footerLinks = [
  { label: "Portfolio", href: "/portfolio" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "Pricing", href: "/#pricing" },
  { label: "Contact Support", href: "#" },
] as const;
