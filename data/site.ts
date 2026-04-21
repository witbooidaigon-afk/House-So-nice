export const brandName = "House So Nice";
export const brandTagline = "Premium property media delivered within 24 hours.";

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
    description: "Our team arrives, captures the property, and updates the live tracking portal.",
    icon: "camera",
  },
  {
    step: "3.",
    title: "You Receive",
    description: "Edited images are delivered fast, with tracking available while the job moves.",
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
      "Once the booking is in, the team prepares the shoot and heads out. During the job, your tracking access lets you see what stage the property is in and how the day’s field queue is moving.",
    bullets: [
      "Live shoot-stage visibility",
      "Clear status from booked to on-site to editing",
      "Practical updates without profile-heavy account setup",
    ],
  },
  {
    title: "We edit and deliver",
    description:
      "After the shoot, the imagery moves into post-production and delivery. The same tracking portal gives a clear sense of what is happening next so you are never left wondering where the job stands.",
    bullets: [
      "Fast turnaround workflow",
      "Premium real-estate photography standard",
      "Tracking-friendly delivery status for clients",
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
    alt: "Modern Brazilian villa with pool at twilight.",
    image: imageLibrary.hero,
    location: "Contemporary villa exterior",
  },
  {
    title: "Kitchen Interior",
    alt: "Bright premium kitchen interior with polished cabinetry.",
    image: imageLibrary.kitchen,
    location: "High-end kitchen interior",
  },
  {
    title: "Bedroom Suite",
    alt: "Warm modern bedroom with elegant lighting and wood finishes.",
    image: imageLibrary.bedroom,
    location: "Luxury bedroom suite",
  },
  {
    title: "Spa Bathroom",
    alt: "Modern bathroom with freestanding tub and gold accents.",
    image: imageLibrary.bathroom,
    location: "Premium bathroom detail",
  },
  {
    title: "Open Plan Living",
    alt: "Open-plan kitchen and living area with premium finishes.",
    image: imageLibrary.openPlan,
    location: "Open living and dining area",
  },
  {
    title: "Executive Apartment",
    alt: "Luxury apartment interior with warm light and layered finishes.",
    image: imageLibrary.apartment,
    location: "Executive apartment interior",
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

export const activeShoots = [
  {
    project: "Reference HSN-2048",
    title: "The Obsidian Villa",
    location: "Beverly Hills, CA",
    status: "Photographer On Site",
    detail: "Estimated wrap: 6:00 PM",
    image: imageLibrary.hero,
    tone: "primary",
  },
  {
    project: "Reference HSN-1981",
    title: "Skyline Penthouse",
    location: "New York, NY",
    status: "Editing In Progress",
    detail: "Delivery window: 12h remaining",
    image: imageLibrary.livingRoom,
    tone: "muted",
  },
] as const;

export const pastDeliveries = [
  {
    title: "Harbor Light Estates",
    when: "Delivered 2 days ago",
    image: imageLibrary.kitchen,
  },
  {
    title: "Modernist Loft #4",
    when: "Delivered 1 week ago",
    image: imageLibrary.bedroom,
  },
  {
    title: "Canyon Ridge Resort",
    when: "Delivered 2 weeks ago",
    image: imageLibrary.hero,
  },
  {
    title: "Executive Suite A",
    when: "Delivered 3 weeks ago",
    image: imageLibrary.apartment,
  },
] as const;

export const footerLinks = [
  { label: "Portfolio", href: "/portfolio" },
  { label: "How It Works", href: "/how-it-works" },
  { label: "Pricing", href: "/#pricing" },
  { label: "Contact Support", href: "#" },
] as const;
