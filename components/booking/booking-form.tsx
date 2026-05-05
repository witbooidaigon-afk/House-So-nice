"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

import { bookingAddOns, bookingStatuses, brandName, pricingTiers } from "@/data/site";

import { BookingProgress } from "@/components/booking/booking-progress";
import { BookingStatusTracker } from "@/components/booking/booking-status-tracker";
import { BookingStep } from "@/components/booking/booking-step";
import { BookingSummary } from "@/components/booking/booking-summary";
import { PackageRecommendationCard } from "@/components/booking/package-recommendation-card";
import {
  BookingFormData,
  bookingSteps,
  initialBookingData,
} from "@/components/booking/types";
import { Button, buttonStyles } from "@/components/ui/button";
import { Chip } from "@/components/ui/chip";
import { Container } from "@/components/ui/container";
import { ArrowRightIcon } from "@/components/ui/icons";
import { Input, Textarea } from "@/components/ui/input";

function getTurnaroundLabel(urgency: BookingFormData["urgency"]) {
  if (urgency === "Rush 24h") {
    return "Fastest review + 24hr delivery target";
  }
  if (urgency === "Priority") {
    return "Priority handling + 24hr delivery";
  }

  return "Delivered within 24 hours";
}

function getStepReady(step: number, form: BookingFormData) {
  switch (step) {
    case 0:
      return Boolean((form.propertyAddress || form.propertyArea) && form.propertyType && form.bookingTiming && form.urgency);
    case 1:
      return Boolean(form.clientName && form.email && form.phone);
    case 2:
      return Boolean(form.occupancy);
    case 3:
      return Boolean(form.onsiteContact && (form.bookingTiming !== "Choose Date" || form.preferredDate));
    case 4:
      return true;
    case 5:
      return true;
    default:
      return false;
  }
}

function getBookingTimingPreference(form: BookingFormData) {
  return [form.bookingTiming, form.preferredDate, form.preferredWindow].filter(Boolean).join(" · ");
}

function getBookingNotes(form: BookingFormData) {
  const lines = [
    `Area / Suburb: ${form.propertyArea || "Not supplied"}`,
    `Urgency: ${form.urgency}`,
    `Primary phone: ${form.phone || "Not supplied"}`,
    `Agency / Brand: ${form.agency || "Not supplied"}`,
    `Bedrooms / Bathrooms: ${form.bedrooms || "?"} / ${form.bathrooms || "?"}`,
    `Square Footage: ${form.squareFootage || "Not supplied"}`,
    `Occupancy: ${form.occupancy}`,
    `Preferred Contact Method: ${form.preferredContactMethod}`,
    `On-site Contact: ${form.onsiteContact || "Not supplied"}`,
    `Book on behalf of client: ${form.bookForClient ? "Yes" : "No"}`,
    form.clientNameOnBehalf ? `Client Name (On Behalf): ${form.clientNameOnBehalf}` : "",
    form.additionalRecipients ? `Additional Recipients: ${form.additionalRecipients}` : "",
    form.accessNotes ? `Access Notes: ${form.accessNotes}` : "",
    form.securityInstructions ? `Security Instructions: ${form.securityInstructions}` : "",
    form.petWarnings ? `Pet Warnings: ${form.petWarnings}` : "",
    form.priorityRooms ? `Priority Rooms: ${form.priorityRooms}` : "",
    form.areasToAvoid ? `Areas To Avoid: ${form.areasToAvoid}` : "",
    form.requirements ? `Requirements: ${form.requirements}` : "",
  ].filter(Boolean);

  return lines.join("\n");
}

async function initiatePayfastPayment(form: BookingFormData): Promise<void> {
  const response = await fetch("/api/pay/initiate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      property_address: form.propertyAddress.trim(),
      property_type: form.propertyType,
      timing_preference: getBookingTimingPreference(form),
      client_name:
        form.bookForClient && form.clientNameOnBehalf
          ? `${form.clientName.trim()} (booking for ${form.clientNameOnBehalf.trim()})`
          : form.clientName.trim(),
      client_email: form.email.trim(),
      add_ons: form.addOns,
      notes: getBookingNotes(form),
    }),
  });

  if (!response.ok) {
    const payload = (await response.json().catch(() => null)) as { error?: string } | null;
    throw new Error(payload?.error ?? "Unable to initiate payment.");
  }

  const { payfastUrl, fields } = (await response.json()) as {
    payfastUrl: string;
    fields: Record<string, string>;
  };

  // Auto-submit a hidden form to Payfast — browser navigates away
  const pfForm = document.createElement("form");
  pfForm.method = "POST";
  pfForm.action = payfastUrl;

  Object.entries(fields).forEach(([key, value]) => {
    const input = document.createElement("input");
    input.type = "hidden";
    input.name = key;
    input.value = value;
    pfForm.appendChild(input);
  });

  document.body.appendChild(pfForm);
  pfForm.submit();
}

export function BookingForm() {
  const [step, setStep] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [form, setForm] = useState<BookingFormData>(initialBookingData);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const startingPrice = pricingTiers[0].price;
  const turnaroundLabel = useMemo(() => getTurnaroundLabel(form.urgency), [form.urgency]);
  const intentReady = getStepReady(0, form);
  const canContinue = getStepReady(step, form);
  const showRecommendation = step > 0 || intentReady;

  const updateField = <K extends keyof BookingFormData>(field: K, value: BookingFormData[K]) => {
    setForm((current) => ({ ...current, [field]: value }));
  };

  const toggleAddOn = (value: string) => {
    setForm((current) => {
      const exists = current.addOns.includes(value);
      return {
        ...current,
        addOns: exists ? current.addOns.filter((item) => item !== value) : [...current.addOns, value],
      };
    });
  };

  const recommendationCard = (
    <PackageRecommendationCard
      propertyType={form.propertyType}
      bookingTiming={form.bookingTiming}
      urgency={form.urgency}
      area={form.propertyArea || form.propertyAddress}
      startingPrice={startingPrice}
      turnaroundLabel={turnaroundLabel}
      selectedAddOns={form.addOns}
    />
  );

  const nextStep = () => {
    setStep((current) => Math.min(current + 1, bookingSteps.length - 1));
  };

  const previousStep = () => {
    setStep((current) => Math.max(current - 1, 0));
  };

  const handleSubmit = async () => {
    setSubmitError(null);
    setSubmitting(true);

    try {
      await initiatePayfastPayment(form);
      // Browser navigates to Payfast — component stays mounted during redirect
    } catch (error) {
      setSubmitError(error instanceof Error ? error.message : "Unable to initiate payment.");
      setSubmitting(false);
    }
  };

  return (
    <main className="pb-24 pt-32">
      <Container className="max-w-6xl">
        <header className="mb-12 max-w-3xl">
          <p className="mb-4 text-[10px] font-bold uppercase tracking-[0.3em] text-primary">
            Guided shoot booking
          </p>
          <h1 className="text-5xl font-black tracking-display text-on-surface md:text-6xl">
            Book fast. <br />
            <span className="text-primary">We guide the rest.</span>
          </h1>
          <p className="mt-4 max-w-2xl text-lg font-light text-on-surface-variant">
            Start with the property, the timing, and the urgency. Once we know the core job intent,
            {` ${brandName}`} guides the rest of the request with clear service fit, pricing
            guidance, and live status steps after confirmation.
          </p>
        </header>

        {submitted ? (
          <div className="space-y-8">
            <section className="paper-panel rounded-[2rem] p-8 sm:p-10">
              <p className="mb-3 text-[10px] font-bold uppercase tracking-[0.2em] text-primary">
                Request received
              </p>
              <h2 className="text-3xl font-bold tracking-display text-on-surface sm:text-4xl">
                Your booking request is in motion.
              </h2>
              <p className="mt-4 max-w-3xl text-base font-light leading-7 text-on-surface-variant">
                The booking is now in the live-status phase. From here, the experience shifts away
                from form filling and into clear progress visibility so clients can check what stage
                the job is in and what happens next.
              </p>
            </section>

            <BookingStatusTracker
              statuses={bookingStatuses}
              currentIndex={1}
              title="Live status flow"
              description="This is the post-booking tracker logic for the request. The current state moves from confirmation into review, assignment, scheduling, active shoot, editing, and delivery."
            />

            <BookingSummary form={form} startingPrice={startingPrice} turnaroundLabel={turnaroundLabel} />

            <div className="flex flex-col gap-4 sm:flex-row">
              <Link href="/tracking" className={buttonStyles("primary", "lg")}>
                Track Our Shoots
              </Link>
              <Link href="/booking" className={buttonStyles("ghost", "lg")}>
                Start Another Booking
              </Link>
            </div>
          </div>
        ) : (
          <>
            <BookingProgress currentStep={step} onJump={setStep} />

            <div className="grid grid-cols-1 gap-8 xl:grid-cols-[minmax(0,1fr)_340px]">
              <div className="space-y-10">
                {step === 0 ? (
                  <BookingStep
                    stepNumber={bookingSteps[0].short}
                    title="Booking intent"
                    description="Start with the job intent only. Once the property, timing, and urgency are clear, the service fit and starting price guidance appear automatically."
                  >
                    <div className="grid grid-cols-1 gap-x-12 gap-y-10 md:grid-cols-2">
                      <Input
                        label="Property Address"
                        placeholder="12 Main Rd, Knysna"
                        className="md:col-span-2"
                        value={form.propertyAddress}
                        onChange={(event) => updateField("propertyAddress", event.target.value)}
                      />
                      <Input
                        label="Area / Suburb"
                        placeholder="Leisure Isle, Knysna"
                        value={form.propertyArea}
                        onChange={(event) => updateField("propertyArea", event.target.value)}
                      />
                      <div>
                        <span className="mb-4 block text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant">
                          Property Type
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {(["Residential", "Commercial", "Industrial"] as const).map((value) => (
                            <Chip
                              key={value}
                              active={form.propertyType === value}
                              onClick={() => updateField("propertyType", value)}
                            >
                              {value}
                            </Chip>
                          ))}
                        </div>
                      </div>
                      <div>
                        <span className="mb-4 block text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant">
                          Desired Booking Timing
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {(["ASAP", "This Week", "Next Week", "Choose Date"] as const).map((value) => (
                            <Chip
                              key={value}
                              active={form.bookingTiming === value}
                              onClick={() => updateField("bookingTiming", value)}
                            >
                              {value}
                            </Chip>
                          ))}
                        </div>
                      </div>
                      <div className="md:col-span-2">
                        <span className="mb-4 block text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant">
                          Urgency
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {(["Standard", "Priority", "Rush 24h"] as const).map((value) => (
                            <Chip
                              key={value}
                              active={form.urgency === value}
                              onClick={() => updateField("urgency", value)}
                            >
                              {value}
                            </Chip>
                          ))}
                        </div>
                      </div>
                    </div>
                  </BookingStep>
                ) : null}

                {step === 1 ? (
                  <BookingStep
                    stepNumber={bookingSteps[1].short}
                    title="Property details"
                    description="Now that the intent is known, capture the property size and the primary booking contact. This keeps the next steps relevant instead of exposing a huge form all at once."
                  >
                    <div className="grid grid-cols-1 gap-x-12 gap-y-10 md:grid-cols-2">
                      <Input
                        label="Primary Contact Name"
                        placeholder="Julian Voss"
                        value={form.clientName}
                        onChange={(event) => updateField("clientName", event.target.value)}
                      />
                      <Input
                        label="Agency / Brand"
                        placeholder="House So Nice"
                        value={form.agency}
                        onChange={(event) => updateField("agency", event.target.value)}
                      />
                      <Input
                        label="Email Address"
                        type="email"
                        placeholder="julian@housesonice.com"
                        value={form.email}
                        onChange={(event) => updateField("email", event.target.value)}
                      />
                      <Input
                        label="Mobile Number"
                        type="tel"
                        placeholder="+27 82 000 0000"
                        value={form.phone}
                        onChange={(event) => updateField("phone", event.target.value)}
                      />
                      <Input
                        label="Total Bedrooms"
                        type="number"
                        placeholder="4"
                        value={form.bedrooms}
                        onChange={(event) => updateField("bedrooms", event.target.value)}
                      />
                      <Input
                        label="Total Bathrooms"
                        type="number"
                        placeholder="3"
                        value={form.bathrooms}
                        onChange={(event) => updateField("bathrooms", event.target.value)}
                      />
                      <Input
                        label="Square Footage (Est)"
                        className="md:col-span-2"
                        placeholder="2,400 sq ft"
                        value={form.squareFootage}
                        onChange={(event) => updateField("squareFootage", event.target.value)}
                      />
                      <div className="md:col-span-2">
                        <span className="mb-4 block text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant">
                          Booking on behalf of a client?
                        </span>
                        <div className="flex flex-wrap gap-2">
                          <Chip active={!form.bookForClient} onClick={() => updateField("bookForClient", false)}>
                            No
                          </Chip>
                          <Chip active={form.bookForClient} onClick={() => updateField("bookForClient", true)}>
                            Yes
                          </Chip>
                        </div>
                      </div>
                      {form.bookForClient ? (
                        <Input
                          label="Client Name"
                          className="md:col-span-2"
                          placeholder="Name of the client you are booking for"
                          value={form.clientNameOnBehalf}
                          onChange={(event) => updateField("clientNameOnBehalf", event.target.value)}
                        />
                      ) : null}
                    </div>
                  </BookingStep>
                ) : null}

                {step === 2 ? (
                  <BookingStep
                    stepNumber={bookingSteps[2].short}
                    title="Shoot readiness"
                    description="Keep this practical. The goal is to reduce on-site friction by collecting only the readiness details the team needs for a smooth shoot."
                  >
                    <div className="grid grid-cols-1 gap-x-12 gap-y-10 md:grid-cols-2">
                      <div className="md:col-span-2">
                        <span className="mb-4 block text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant">
                          Occupancy State
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {(["Vacant", "Occupied", "Staged"] as const).map((value) => (
                            <Chip
                              key={value}
                              active={form.occupancy === value}
                              onClick={() => updateField("occupancy", value)}
                            >
                              {value}
                            </Chip>
                          ))}
                        </div>
                      </div>
                      <Textarea
                        label="Access Notes"
                        placeholder="Gate codes, parking notes, concierge details, or handover instructions."
                        value={form.accessNotes}
                        onChange={(event) => updateField("accessNotes", event.target.value)}
                      />
                      <Textarea
                        label="Security Instructions"
                        placeholder="Security desk, estate access protocol, or arrival constraints."
                        value={form.securityInstructions}
                        onChange={(event) => updateField("securityInstructions", event.target.value)}
                      />
                      <Textarea
                        label="Pet Warnings"
                        placeholder="Anything the team should know about pets or restricted access areas."
                        value={form.petWarnings}
                        onChange={(event) => updateField("petWarnings", event.target.value)}
                      />
                      <Textarea
                        label="Priority Rooms"
                        placeholder="Rooms or hero spaces that matter most to the listing."
                        value={form.priorityRooms}
                        onChange={(event) => updateField("priorityRooms", event.target.value)}
                      />
                      <Textarea
                        label="Areas To Avoid"
                        className="md:col-span-2"
                        placeholder="Rooms, angles, or unfinished areas to avoid capturing."
                        value={form.areasToAvoid}
                        onChange={(event) => updateField("areasToAvoid", event.target.value)}
                      />
                    </div>
                  </BookingStep>
                ) : null}

                {step === 3 ? (
                  <BookingStep
                    stepNumber={bookingSteps[3].short}
                    title="Scheduling"
                    description="Once the intent and property fit are clear, scheduling becomes a much lighter step. This keeps the experience closer to a guided service request than a back-office admin form."
                  >
                    <div className="grid grid-cols-1 gap-x-12 gap-y-10 md:grid-cols-2">
                      <Input
                        label="Preferred Shoot Date"
                        type="date"
                        value={form.preferredDate}
                        onChange={(event) => updateField("preferredDate", event.target.value)}
                      />
                      <Input
                        label="On-site Contact"
                        placeholder="Site manager, listing agent, or host"
                        value={form.onsiteContact}
                        onChange={(event) => updateField("onsiteContact", event.target.value)}
                      />
                      <div>
                        <span className="mb-4 block text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant">
                          Preferred Window
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {(["Morning", "Midday", "Afternoon"] as const).map((value) => (
                            <Chip
                              key={value}
                              active={form.preferredWindow === value}
                              onClick={() => updateField("preferredWindow", value)}
                            >
                              {value}
                            </Chip>
                          ))}
                        </div>
                      </div>
                      <div>
                        <span className="mb-4 block text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant">
                          Preferred Contact Method
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {(["WhatsApp", "Email", "Phone"] as const).map((value) => (
                            <Chip
                              key={value}
                              active={form.preferredContactMethod === value}
                              onClick={() => updateField("preferredContactMethod", value)}
                            >
                              {value}
                            </Chip>
                          ))}
                        </div>
                      </div>
                      <Input
                        label="Additional Recipients"
                        className="md:col-span-2"
                        placeholder="Comma-separated emails or numbers for additional updates"
                        value={form.additionalRecipients}
                        onChange={(event) => updateField("additionalRecipients", event.target.value)}
                      />
                    </div>
                  </BookingStep>
                ) : null}

                {step === 4 ? (
                  <BookingStep
                    stepNumber={bookingSteps[4].short}
                    title="Specific requirements"
                    description="Optional features should support the flow, not crowd it. Add only what helps the team deliver the right result."
                  >
                    <div className="grid grid-cols-1 gap-x-12 gap-y-10">
                      <div>
                        <span className="mb-4 block text-[10px] font-bold uppercase tracking-[0.2em] text-on-surface-variant">
                          Add-ons and extras
                        </span>
                        <div className="flex flex-wrap gap-2">
                          {bookingAddOns.map((value) => (
                            <Chip
                              key={value}
                              active={form.addOns.includes(value)}
                              onClick={() => toggleAddOn(value)}
                            >
                              {value}
                            </Chip>
                          ))}
                        </div>
                      </div>
                      <Textarea
                        label="Anything else we should know?"
                        placeholder="Brand notes, listing priorities, staging notes, future add-ons, or extra service context."
                        value={form.requirements}
                        onChange={(event) => updateField("requirements", event.target.value)}
                      />
                    </div>
                  </BookingStep>
                ) : null}

                {step === 5 ? (
                  <div className="space-y-8">
                    <BookingStep
                      stepNumber={bookingSteps[5].short}
                      title="Review and confirm"
                      description="This is the final confidence check before the booking request is sent. The user should be able to review the request quickly, see the package guidance, and know exactly what happens after confirmation."
                    >
                      <BookingSummary form={form} startingPrice={startingPrice} turnaroundLabel={turnaroundLabel} />
                    </BookingStep>

                    <BookingStatusTracker
                      statuses={bookingStatuses}
                      currentIndex={0}
                      title="What happens after confirmation"
                      description="After you confirm, the experience switches from form mode into live status mode so clients can see what stage the request is in."
                    />
                  </div>
                ) : null}

                <div className="xl:hidden">
                {showRecommendation ? recommendationCard : null}
              </div>

                {submitError ? (
                  <p className="text-sm font-medium text-error">{submitError}</p>
                ) : null}

                <div className="flex items-center justify-between gap-4 pt-4">
                  <button
                    type="button"
                    className="text-xs font-bold uppercase tracking-[0.2em] text-on-surface-variant/60 hover:text-on-surface"
                    disabled={step === 0}
                    onClick={previousStep}
                  >
                    {step === 0 ? "Back" : `Back to ${bookingSteps[step - 1].label}`}
                  </button>

                  {step === bookingSteps.length - 1 ? (
                    <Button
                      size="lg"
                      disabled={submitting}
                      onClick={() => void handleSubmit()}
                      className={submitting ? "cursor-not-allowed opacity-70" : undefined}
                    >
                      {submitting ? "Redirecting to payment…" : "Pay R3,000 — Secure Checkout"}
                      <ArrowRightIcon className="h-4 w-4" />
                    </Button>
                  ) : (
                    <Button
                      size="lg"
                      disabled={!canContinue}
                      onClick={nextStep}
                      className={!canContinue ? "cursor-not-allowed opacity-60" : undefined}
                    >
                      Continue
                      <ArrowRightIcon className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>

              <div className="hidden xl:block">
                <div className="sticky top-28">{showRecommendation ? recommendationCard : null}</div>
              </div>
            </div>
          </>
        )}
      </Container>
    </main>
  );
}
