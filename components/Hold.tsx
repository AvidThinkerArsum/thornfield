"use client";

// "Hold your date." A pencil-hold form over the lit barn, pre-filled from the checker.
// It checks names, email, date and head count in place, and submitting sends nothing
// anywhere: it thanks the couple by name and shows the request the venue would receive,
// beside (in concept mode) the vague email it replaces.

import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { useRef, useState } from "react";
import { CoverStage } from "@/components/stage/CoverStage";
import { Sample } from "@/components/ui/Sample";
import { Words } from "@/components/ui/Reveal";
import { useBooking } from "@/components/Booking";
import { useReferrer } from "@/components/People";
import { useLightPreset } from "@/lib/useLight";
import { DAY_NAMES, estimate, formatDate, money } from "@/lib/availability";
import { useAvailability } from "@/lib/useAvailability";
import { FEATURED } from "@/lib/day";
import { site, type Focus } from "@/lib/site";
import { clockLabel } from "@/lib/sun";

/** Framing for the lit barn above the form: the whole front, the peak to the lawn. */
const HOLD_FOCUS = { d: [1290, 810, 1] as Focus, m: [1290, 900, 1.12] as Focus };

const TOUR_AT = (() => {
  const [h, m] = site.tour.at.split(":").map(Number);
  return clockLabel(h * 60 + m);
})();

/** An obviously fake number in the venue's own area code. */
const PHONE_PLACEHOLDER = `(${site.phone.match(/\d{3}/)?.[0] ?? "555"}) 555-0100`;

type Sent = { names: string; email: string; phone: string; date: string; guests: number; tour: boolean; tourDay: string; note: string; referrer: string };

const field =
  "w-full min-h-[44px] rounded-xl border border-ink/15 bg-paper px-3.5 py-2.5 text-[15px] text-ink placeholder:text-ink/35 focus:border-ink/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-2 aria-[invalid=true]:border-rose";
const errorText = "mt-1.5 text-[12.5px] font-semibold text-rose";

type Errors = Partial<Record<"names" | "email" | "date" | "guests", string>>;

/** The first name of "Ava & Daniel" or "Ava Jones": who the thank-you is addressed to. */
function firstName(names: string) {
  return names.split(/\s*(?:&|\band\b|,|\+)\s*/i)[0].split(/\s+/)[0] || names;
}
const label = "mb-1.5 block text-[12px] font-bold uppercase tracking-[0.12em] text-ink/55";

export function Hold() {
  const reduce = useReducedMotion();
  const light = useLightPreset("firstDance", true);
  const { date, setDate, guests, setGuests, tour, setTour, note, setNote } = useBooking();
  const referrer = useReferrer();
  const [sent, setSent] = useState<Sent | null>(null);
  const [names, setNames] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [errors, setErrors] = useState<Errors>({});
  // The head count as typed (so "1" on the way to "120" isn't snapped to the minimum);
  // it follows the slider above whenever that moves.
  const [guestText, setGuestText] = useState(String(guests));
  const [seenGuests, setSeenGuests] = useState(guests);
  if (seenGuests !== guests) {
    setSeenGuests(guests);
    setGuestText(String(guests));
  }
  const formRef = useRef<HTMLFormElement>(null);
  const P = site.pricing;
  const [tourDay, setTourDay] = useState<string>(site.tour.nights[Math.floor(site.tour.nights.length / 2)]);
  const avail = useAvailability();
  const entry = avail?.lookup(date);
  const est = entry ? estimate(entry, guests) : null;
  const vagueDate = `${FEATURED.month.toLowerCase()} ${FEATURED.day}`;

  function validate(): Errors {
    const out: Errors = {};
    if (!names.trim()) out.names = "Tell us who's getting married.";
    if (!email.trim()) out.email = "We need an email to reply to.";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) out.email = "That email doesn't look right. Check for a typo?";
    if (!date) out.date = "Pick a date, even a rough one.";
    const n = Number(guestText);
    if (!guestText.trim() || !Number.isFinite(n)) out.guests = "Roughly how many guests?";
    else if (n < P.minGuests || n > P.maxGuests) out.guests = `We host ${P.minGuests} to ${P.maxGuests} guests.`;
    return out;
  }

  function submit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const found = validate();
    setErrors(found);
    const first = (Object.keys(found) as (keyof Errors)[])[0];
    if (first) {
      // Take the visitor to the first thing that needs fixing.
      formRef.current?.querySelector<HTMLElement>(`[data-field="${first}"]`)?.focus();
      return;
    }
    // Nothing is sent anywhere: the request is only shown back, here.
    setSent({
      names: names.trim(),
      email: email.trim(),
      phone: phone.trim(),
      date,
      guests: Number(guestText),
      tour,
      tourDay,
      note: note.trim(),
      referrer,
    });
  }

  /** Clears a field's error as soon as it's edited. */
  const clear = (k: keyof Errors) => errors[k] && setErrors((e) => ({ ...e, [k]: undefined }));

  const sentEst = sent && entry ? estimate(entry, sent.guests) : null;
  const request = sent ? (
    <motion.div
      key="sent"
      initial={reduce ? false : { opacity: 0, y: 14 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5 }}
      className="rounded-[24px] bg-paper p-6 text-ink shadow-[0_30px_80px_-30px_rgba(0,0,0,0.7)] sm:p-8"
      role="status"
    >
      <p className="display text-[2.1rem] leading-tight sm:text-[2.4rem]">
        Thanks, {firstName(sent.names)}. <em className="text-ink-2">We&apos;ll reply within one business day.</em>
      </p>
      <p className="mt-3 text-[14.5px] leading-relaxed text-ink/75">
        {entry?.state === "open" ? (
          <>
            {formatDate(sent.date, { weekday: "long", month: "long", day: "numeric", year: "numeric" })} is penciled in for you for {site.holdDays} days, free.
          </>
        ) : (
          <>We&apos;ll come back to you about {formatDate(sent.date, { weekday: "long", month: "long", day: "numeric", year: "numeric" })} with what&apos;s open nearby.</>
        )}{" "}
        {sent.tour ? `See you ${sent.tourDay} at ${TOUR_AT} for the tour.` : null} The reply comes to {sent.email}.
      </p>
      <p className="eyebrow mt-6 text-rose">The request {site.ownersShort} would get</p>
      <p className="mt-2 text-[15px] font-bold">
        Hold {entry ? DAY_NAMES[entry.day] : formatDate(sent.date, { weekday: "long" })}, {formatDate(sent.date, { month: "long", day: "numeric", year: "numeric" })}
      </p>
      <dl className="mt-5 grid grid-cols-2 gap-x-6 gap-y-3 text-[14px]">
        <div>
          <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink/45">From</dt>
          <dd className="font-semibold">{sent.names || "(no names given)"}</dd>
        </div>
        <div>
          <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink/45">Reply to</dt>
          <dd className="truncate font-semibold">{sent.email || "(no email given)"}</dd>
        </div>
        <div>
          <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink/45">Date status</dt>
          <dd className="font-semibold">{entry ? (entry.state === "open" ? `Open: hold for ${site.holdDays} days` : entry.state === "held" ? "Held: add to the waitlist" : "Booked: offer alternatives") : "Weekday: midweek pricing"}</dd>
        </div>
        <div>
          <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink/45">Guests</dt>
          <dd className="font-semibold tabular-nums">{sent.guests}</dd>
        </div>
        <div>
          <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink/45">Their estimate</dt>
          <dd className="font-semibold tabular-nums">
            {sentEst ? money(sentEst.total) : "n/a"}
            <Sample />
          </dd>
        </div>
        <div>
          <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink/45">Tour</dt>
          <dd className="font-semibold">{sent.tour ? `${sent.tourDay}, ${TOUR_AT}` : "Not yet"}</dd>
        </div>
        <div className="col-span-2">
          <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink/45">Found us via</dt>
          <dd className="font-semibold">{sent.referrer}</dd>
        </div>
        {sent.note ? (
          <div className="col-span-2">
            <dt className="text-[11px] font-bold uppercase tracking-[0.14em] text-ink/45">Note</dt>
            <dd className="font-medium">{sent.note}</dd>
          </div>
        ) : null}
      </dl>
      <p className="mt-6 rounded-xl bg-ink/[0.05] px-4 py-3 text-[12.5px] leading-relaxed text-ink/65">
        Nothing was sent: {site.name} is a sample venue and this page is a demo. On a real site this lands in the owners&apos; inbox, already answered as far as it can be.
      </p>
      <button type="button" onClick={() => setSent(null)} className="mt-3 min-h-[44px] text-[13px] font-bold text-ink/60 underline decoration-ink/30 underline-offset-4 hover:text-ink">
        Edit the request
      </button>
    </motion.div>
  ) : null;

  return (
    <section id="hold" data-tone="dark" aria-labelledby="hold-title" className="relative isolate overflow-hidden bg-ink text-linen">
      {/* the barn, lit, at the hour you'd come and see it; the form sits over its lawn */}
      <div aria-hidden className="relative h-[52vh] min-h-[340px] sm:h-[58vh] sm:min-h-[420px]">
        <CoverStage light={light} focus={HOLD_FOCUS} />
        <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(31,58,46,0.6)_0%,rgba(31,58,46,0)_20%,rgba(31,58,46,0)_52%,rgba(31,58,46,0.85)_82%,#1f3a2e_100%)]" />
      </div>
      <div className="relative mx-auto -mt-[14vh] grid max-w-[1320px] gap-10 px-5 pb-20 sm:-mt-[18vh] sm:px-10 sm:pb-28 lg:grid-cols-[0.9fr_1.1fr] lg:gap-14">
        <div>
          <p className="eyebrow text-amber">Pencil it in</p>
          <h2 id="hold-title" className="display mt-4 text-[3rem] leading-[0.95] sm:text-[4.6rem]">
            <Words text="Hold your date" /> <Words italic={`for ${site.holdDays} days.`} delay={0.2} />
          </h2>
          <p className="mt-6 max-w-[440px] text-[16px] leading-relaxed text-linen/80">
            Names, a date and a rough head count. We pencil it in free while you talk it over, and if you tick the tour box we&apos;ll walk you through your own run of show at {TOUR_AT}.
            <Sample /> The form already has what you picked in the calendar.
          </p>
          <ol className="mt-6 max-w-[440px] space-y-2 text-[14px] text-linen/75">
            <li className="flex gap-3">
              <span className="display w-5 shrink-0 text-amber">1</span>A reply from {site.ownersShort} within one business day.
            </li>
            <li className="flex gap-3">
              <span className="display w-5 shrink-0 text-amber">2</span>Your date held {site.holdDays} days, no card, no deposit.
            </li>
            <li className="flex gap-3">
              <span className="display w-5 shrink-0 text-amber">3</span>A first draft of your run of show after the tour.
            </li>
          </ol>

          {site.showConceptBanner ? (
            <div className="mt-10 max-w-[460px]">
              <p className="eyebrow text-[0.6rem] text-linen/50">What it replaces</p>
              <div className="mt-3 rounded-[18px] border border-linen/15 bg-[#183126]/90 p-5 font-mono text-[13px] leading-relaxed text-linen/70 backdrop-blur-sm">
                <p className="text-linen/45">Subject:</p>
                <p className="text-linen/90">is {vagueDate} free? how much?</p>
                <p className="mt-3">hi!! is {vagueDate} free for a wedding? how much is it? thanks</p>
                <p className="mt-3 text-[11.5px] text-linen/40">Sent to ten venues. No year, no guest count, no budget, no phone. Two days of back-and-forth before anyone knows anything.</p>
              </div>
            </div>
          ) : null}
        </div>

        <div className="min-w-0">
          <AnimatePresence mode="wait" initial={false}>
            {sent ? (
              request
            ) : (
              <motion.form
                key="form"
                initial={reduce ? false : { opacity: 0, y: 14 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                ref={formRef}
                onSubmit={submit}
                noValidate
                aria-label="Hold your date"
                className="rounded-[24px] bg-paper p-5 text-ink shadow-[0_30px_80px_-30px_rgba(0,0,0,0.7)] sm:p-8"
              >
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="sm:col-span-2">
                    <label htmlFor="names" className={label}>
                      Your names
                    </label>
                    <input
                      id="names"
                      name="names"
                      data-field="names"
                      autoComplete="name"
                      required
                      placeholder="Alex & Sam"
                      value={names}
                      onChange={(e) => {
                        setNames(e.target.value);
                        clear("names");
                      }}
                      aria-invalid={!!errors.names}
                      aria-describedby={errors.names ? "names-error" : undefined}
                      className={field}
                    />
                    {errors.names ? (
                      <p id="names-error" className={errorText}>
                        {errors.names}
                      </p>
                    ) : null}
                  </div>
                  <div>
                    <label htmlFor="email" className={label}>
                      Email
                    </label>
                    <input
                      id="email"
                      name="email"
                      data-field="email"
                      type="email"
                      autoComplete="email"
                      required
                      placeholder="you@example.com"
                      value={email}
                      onChange={(e) => {
                        setEmail(e.target.value);
                        clear("email");
                      }}
                      aria-invalid={!!errors.email}
                      aria-describedby={errors.email ? "email-error" : undefined}
                      className={field}
                    />
                    {errors.email ? (
                      <p id="email-error" className={errorText}>
                        {errors.email}
                      </p>
                    ) : null}
                  </div>
                  <div>
                    <label htmlFor="phone" className={label}>
                      Phone <span className="normal-case tracking-normal text-ink/35">(optional)</span>
                    </label>
                    <input id="phone" name="phone" type="tel" autoComplete="tel" placeholder={PHONE_PLACEHOLDER} value={phone} onChange={(e) => setPhone(e.target.value)} className={field} />
                  </div>
                  <div>
                    <label htmlFor="hold-date" className={label}>
                      Date
                    </label>
                    <input
                      id="hold-date"
                      data-field="date"
                      type="date"
                      required
                      value={date}
                      onChange={(e) => {
                        if (e.target.value) setDate(e.target.value);
                        clear("date");
                      }}
                      aria-invalid={!!errors.date}
                      aria-describedby={errors.date ? "date-error" : "date-status"}
                      className={`${field} tabular-nums`}
                    />
                    {errors.date ? (
                      <p id="date-error" className={errorText}>
                        {errors.date}
                      </p>
                    ) : null}
                    <p id="date-status" className="mt-1.5 text-[12px] font-semibold text-ink/55">
                      {!avail ? (
                        "\u00a0"
                      ) : entry ? (
                        <>
                          {DAY_NAMES[entry.day]}: {entry.state === "open" ? <span className="text-sage">open</span> : entry.state === "held" ? "held (join the list)" : <span className="text-rose">booked</span>}
                        </>
                      ) : (
                        "A weekday: midweek pricing"
                      )}
                    </p>
                  </div>
                  <div>
                    <label htmlFor="hold-guests" className={label}>
                      Guests
                    </label>
                    <input
                      id="hold-guests"
                      data-field="guests"
                      type="number"
                      inputMode="numeric"
                      required
                      min={P.minGuests}
                      max={P.maxGuests}
                      value={guestText}
                      onChange={(e) => {
                        const v = e.target.value;
                        setGuestText(v);
                        clear("guests");
                        const n = Number(v);
                        // keep the estimate (and the slider above) in step while it's in range
                        if (v && n >= P.minGuests && n <= P.maxGuests) {
                          setSeenGuests(n);
                          setGuests(n);
                        }
                      }}
                      aria-invalid={!!errors.guests}
                      aria-describedby={errors.guests ? "guests-error" : undefined}
                      className={`${field} tabular-nums`}
                    />
                    {errors.guests ? (
                      <p id="guests-error" className={errorText}>
                        {errors.guests}
                      </p>
                    ) : null}
                    <p className="mt-1.5 text-[12px] font-semibold text-ink/55 tabular-nums">
                      Estimate {est ? money(est.total) : "n/a"}
                      <Sample />
                    </p>
                  </div>
                  <div className="sm:col-span-2">
                    <label className="flex min-h-[44px] cursor-pointer items-start gap-3 rounded-xl border border-ink/12 p-3.5">
                      <input type="checkbox" checked={tour} onChange={(e) => setTour(e.target.checked)} className="mt-0.5 h-5 w-5 shrink-0 accent-[#1f3a2e]" />
                      <span className="text-[14px] leading-snug">
                        <strong className="font-bold">Add an evening tour.</strong> <span className="text-ink/65">{site.tour.minutes} minutes at {TOUR_AT}, hayloft to terrace, in the order your day would run.</span>
                      </span>
                    </label>
                    {tour ? (
                      <div className="mt-2 flex flex-wrap gap-1.5" role="group" aria-label="Tour evening">
                        {site.tour.nights.map((d) => (
                          <button
                            key={d}
                            type="button"
                            aria-pressed={tourDay === d}
                            onClick={() => setTourDay(d)}
                            className={`min-h-[44px] rounded-full px-4 py-2 text-[13px] font-semibold ${tourDay === d ? "bg-ink text-linen" : "bg-ink/[0.06] text-ink/70"}`}
                          >
                            {d}
                          </button>
                        ))}
                      </div>
                    ) : null}
                  </div>
                  <div className="sm:col-span-2">
                    <label htmlFor="note" className={label}>
                      Anything we should know <span className="normal-case tracking-normal text-ink/35">(optional)</span>
                    </label>
                    <textarea id="note" name="note" rows={2} placeholder="Our dog is in the wedding party." value={note} onChange={(e) => setNote(e.target.value)} className={field} />
                  </div>
                </div>
                <button type="submit" className="mt-5 flex w-full items-center justify-center gap-2 rounded-full bg-ink px-6 py-4 text-[15px] font-bold text-linen transition hover:bg-ink-2">
                  Hold my date for {site.holdDays} days <span aria-hidden>→</span>
                </button>
                <p className="mt-3 text-center text-[12px] text-ink/50">
                  Free, no card. {site.ownersShort} reply within one business day.
                  <Sample /> This demo sends nothing.
                </p>
              </motion.form>
            )}
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
