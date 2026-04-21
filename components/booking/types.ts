export type PropertyType = "Residential" | "Commercial" | "Industrial";
export type BookingTiming = "ASAP" | "This Week" | "Next Week" | "Choose Date";
export type Urgency = "Standard" | "Priority" | "Rush 24h";
export type Occupancy = "Vacant" | "Occupied" | "Staged";
export type PreferredWindow = "Morning" | "Midday" | "Afternoon";
export type ContactMethod = "WhatsApp" | "Email" | "Phone";

export type BookingFormData = {
  propertyAddress: string;
  propertyArea: string;
  propertyType: PropertyType;
  bookingTiming: BookingTiming;
  urgency: Urgency;
  clientName: string;
  email: string;
  phone: string;
  agency: string;
  bookForClient: boolean;
  clientNameOnBehalf: string;
  bedrooms: string;
  bathrooms: string;
  squareFootage: string;
  occupancy: Occupancy;
  accessNotes: string;
  securityInstructions: string;
  petWarnings: string;
  priorityRooms: string;
  areasToAvoid: string;
  preferredDate: string;
  preferredWindow: PreferredWindow;
  onsiteContact: string;
  preferredContactMethod: ContactMethod;
  additionalRecipients: string;
  addOns: string[];
  requirements: string;
};

export const bookingSteps = [
  { label: "Booking Intent", short: "01", title: "Booking intent" },
  { label: "Property Details", short: "02", title: "Property details" },
  { label: "Shoot Readiness", short: "03", title: "Shoot readiness" },
  { label: "Scheduling", short: "04", title: "Scheduling" },
  { label: "Specific Requirements", short: "05", title: "Specific requirements" },
  { label: "Review & Confirm", short: "06", title: "Review and confirm" },
] as const;

export const initialBookingData: BookingFormData = {
  propertyAddress: "",
  propertyArea: "",
  propertyType: "Residential",
  bookingTiming: "ASAP",
  urgency: "Standard",
  clientName: "",
  email: "",
  phone: "",
  agency: "",
  bookForClient: false,
  clientNameOnBehalf: "",
  bedrooms: "4",
  bathrooms: "3",
  squareFootage: "2,400 sq ft",
  occupancy: "Staged",
  accessNotes: "",
  securityInstructions: "",
  petWarnings: "",
  priorityRooms: "",
  areasToAvoid: "",
  preferredDate: "",
  preferredWindow: "Morning",
  onsiteContact: "",
  preferredContactMethod: "WhatsApp",
  additionalRecipients: "",
  addOns: ["Twilight hero shots", "Social crops"],
  requirements: "",
};

