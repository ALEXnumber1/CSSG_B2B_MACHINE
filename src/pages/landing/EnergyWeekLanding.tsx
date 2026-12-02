import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import type { Variants } from 'framer-motion';
import {
  ArrowRight, Loader2, ShieldCheck, PlaneLanding, Route, MonitorSmartphone, FileText, ClipboardCheck,
  Award, Building2, Users, Radio, ChevronDown, Check, Lock, CalendarDays,
} from 'lucide-react';
import { saveLead } from '../../lib/leads';
import { sendLeadNotification } from '../../lib/email';
import CookieConsent from '../../components/CookieConsent';
import IntelLayersMap from '../../components/IntelLayersMap';

// ─────────────────────────────────────────────────────────────
// Paid-traffic landing: Venezuela Energy Week 2027 delegation security package (EN).
// Standalone (no Navbar/footer, see isStandaloneLanding), one goal: the form.
// Message match with the ads: "security for your delegation at Venezuela Energy Week".
// The event is named descriptively; CSSG is the brand (no organizer logos, no "official").
// Conversion: GA4 `generate_lead` on submit + the /thank-you URL (noindex) for URL-based goals.
// UTM / gclid parameters are kept with the lead so the CRM shows which ad produced it.
// ─────────────────────────────────────────────────────────────

const EW_PATH = '/en/venezuela-energy-week-2027';
const EVENT_START = new Date('2027-02-22T00:00:00-04:00');
const FUENTE = 'lp_energy_week_en';
const SIZES = ['1–2 people', '3–5 people', '6–10 people', 'More than 10'];
const TRACKED = ['utm_source', 'utm_medium', 'utm_campaign', 'utm_term', 'utm_content', 'gclid', 'fbclid', 'li_fat_id'];

type GtagWindow = Window & { gtag?: (...args: unknown[]) => void; dataLayer?: unknown[] };

const fadeUp: Variants = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: 'easeOut' } },
};

const PROOF = [
  { big: '17+', label: 'years without a single security incident (since 2009)' },
  { big: '12+', label: 'years protecting G7 embassies in Caracas' },
  { big: 'ISO', label: '9001:2015 certified quality management' },
  { big: '24/7', label: 'CECOM command center in Caracas' },
];

const EXPOSURE = [
  { title: 'Arrival at Maiquetía', body: 'The airport reopened to commercial flights on 1 September 2026 with limited capacity. Terminals, car parks and the road to Caracas are where travelers get targeted, above all at night.' },
  { title: 'Visibility', body: 'Delegate badges, sponsor lists and branded vehicles tell anyone watching who is senior and where they will be.' },
  { title: 'Routine', body: 'The same hotel-to-venue route at the same time every day, plus dinners and evening events after dark.' },
  { title: 'Group size', body: 'A large delegation is slower to move and harder to keep low-profile. Protests or road closures near official venues add delays.' },
];

const PACKAGE = [
  { icon: ClipboardCheck, title: 'Pre-trip risk assessment', body: 'Hotel, venue, routes and an alternate for each, reviewed before you book flights. A written plan your security office can sign off.' },
  { icon: PlaneLanding, title: 'Meet and greet at Maiquetía', body: 'A named, pre-identified team waits for you inside the terminal. Armored or executive vehicles with vetted drivers.' },
  { icon: Route, title: 'Hotel and venue movements', body: 'Planned drop-off and pick-up points, varied departure times, and a plan for every movement after dark.' },
  { icon: MonitorSmartphone, title: 'Your own monitoring console', body: 'Follow your delegation live from CSSG’s CECOM on your own console, from headquarters or anywhere in the world.' },
  { icon: FileText, title: 'Daily risk bulletin at 06:30', body: 'In English, every morning: what changed overnight, protests, closures and incidents near your routes.' },
  { icon: ShieldCheck, title: 'Post-event report', body: 'Departure transfer planned with the same care, follow-up meetings assessed, and a trip report for your next visit.' },
];

const CECOM_BENEFITS = [
  'Watched 24/7 by analysts, every day of the event',
  'OSINT, HUMINT and SOCINT fused into one picture',
  'Route changes before your vehicle reaches a problem',
  'Your own console: follow the delegation from anywhere',
];

const OPS = [
  { src: '/ops-cecom-caracas.webp', alt: 'CSSG CECOM operator tracking vehicles live near Maiquetía', title: 'CECOM, Caracas', body: 'An operator follows a transfer from Maiquetía live, vehicle by vehicle.' },
  { src: '/ops-airport-convoy.webp', alt: 'CSSG vehicles waiting for a delegation at a Venezuelan airport', title: 'Airport reception', body: 'Vehicles in position before the delegation lands.' },
  { src: '/ops-energy-site-convoy.webp', alt: 'CSSG convoy entering an energy facility in Venezuela', pos: '80% center', title: 'Energy site visit', body: 'A delegation convoy arriving at an industrial facility.' },
];

const STEPS = [
  { n: '01', title: 'Tell us dates and size', body: 'Two minutes: who is travelling, when, and where you are staying.' },
  { n: '02', title: 'Receive your tailored package', body: 'A senior specialist sends a proposal built around your delegation within 24 hours.' },
  { n: '03', title: 'Land with a plan', body: 'Routes, teams and contacts confirmed before departure, and CECOM watching every movement.' },
];

const WHY = [
  { icon: Award, title: 'Diplomatic standard', body: 'More than 12 years securing G7 embassies, with the same protocols applied to your delegation.' },
  { icon: Users, title: 'Low staff rotation', body: 'The best-paid security staff in Venezuela, so the people who know your plan stay on it.' },
  { icon: Building2, title: 'Local and international', body: 'Our own vetted teams in Caracas, an office in Miami and a technology alliance with Zentinel Global.' },
  { icon: Radio, title: 'One point of contact', body: 'A single specialist who knows where every member of the delegation is, around the clock.' },
];

const FAQS = [
  { q: 'Can the package cover a single executive?', a: 'Yes. It is fully customizable, from one executive to a full delegation, and from an airport transfer to cover for the whole week.' },
  { q: 'How do we follow our delegation in real time?', a: 'You receive your own access to a monitoring console connected to CSSG’s CECOM command center in Caracas, so your security office or headquarters can follow every movement live, from anywhere in the world.' },
  { q: 'How much does it cost?', a: 'It depends on the size of the delegation, the number of days and the vehicles required. A senior specialist sends a tailored proposal within 24 hours of your request, at no cost and with no obligation.' },
  { q: 'When should we book?', a: 'Before you book flights. Arrival times, the hotel and the routes are the first things to plan, and options shrink as the event approaches.' },
  { q: 'Do you cover follow-up meetings outside Caracas?', a: 'Yes. Meetings in the days after the event are assessed in the same plan. Caracas is covered by CSSG’s own teams; other regions with authorized partners.' },
  { q: 'Is our information kept confidential?', a: 'Yes. Itineraries and delegate details are handled under confidentiality and never shared with third parties. Ask for deletion at any time at gerencia@globalservices-ven.com.' },
];

function track(event: string, params: Record<string, unknown>) {
  try {
    const w = window as GtagWindow;
    w.gtag?.('event', event, params);
    w.dataLayer?.push({ event: `cssg_${event}`, ...params });
  } catch { /* analytics must never break the page */ }
}

export default function EnergyWeekLanding() {
  const navigate = useNavigate();
  const [form, setForm] = useState({ nombre: '', correo: '', empresa: '', telefono: '', size: SIZES[1] });
  const [status, setStatus] = useState<'idle' | 'loading' | 'error'>('idle');
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [daysLeft] = useState(() => Math.ceil((EVENT_START.getTime() - Date.now()) / 86_400_000));
  const attribution = useRef('');
  const started = useRef(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    attribution.current = TRACKED.filter(k => params.get(k)).map(k => `${k}=${params.get(k)}`).join(' · ');
  }, []);

  const set = (k: keyof typeof form) => (e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    if (!started.current) { started.current = true; track('form_start', { form: FUENTE }); }
    setForm({ ...form, [k]: e.target.value });
  };

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus('loading');
    const mensaje = [
      `Landing Energy Week 2027 (Ads). Delegation: ${form.size}.`,
      form.telefono && `Phone/WhatsApp: ${form.telefono}.`,
      attribution.current && `Source: ${attribution.current}`,
    ].filter(Boolean).join(' ');
    try {
      await saveLead({ nombre: form.nombre, correo: form.correo, empresa: form.empresa, telefono: form.telefono || undefined, mensaje, fuente: FUENTE, score: 75 });
      sendLeadNotification({ nombre: form.nombre, email: form.correo, empresa: form.empresa, telefono: form.telefono || undefined, fuente: FUENTE, mensaje }).catch(console.warn);
      try { localStorage.setItem('cssg_vew27_popup', 'sent'); } catch { /* ignore */ }
      track('generate_lead', { form: FUENTE, delegation_size: form.size, currency: 'USD', value: 1 });
      navigate(`${EW_PATH}/thank-you`, { state: { nombre: form.nombre, correo: form.correo } });
    } catch {
      setStatus('error');
    }
  }

  const toForm = (where: string) => {
    track('cta_click', { location: where });
    document.getElementById('request')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  };

  const input = 'w-full rounded-xl bg-white/[0.06] border border-white/10 px-4 py-3 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-[#EAB308]/70 focus:ring-2 focus:ring-[#EAB308]/20 transition';

  return (
    <div className="min-h-screen bg-[#0B0B0F] text-white overflow-x-hidden" lang="en">
      {/* Top bar */}
      <header className="absolute top-0 inset-x-0 z-30">
        <div className="max-w-7xl mx-auto px-5 md:px-8 h-16 md:h-20 flex items-center justify-between">
          <span className="flex items-center gap-2.5"><img src="/logo.webp" alt="CSSG" className="h-9 w-9 object-contain" width={36} height={36} /><span className="font-black tracking-widest text-sm text-white">CSSG <span className="text-[#EAB308]">GLOBAL</span></span></span>
          <button onClick={() => toForm('header')} className="hidden sm:inline-flex items-center gap-2 rounded-full border border-[#EAB308]/60 bg-black/40 backdrop-blur px-4 py-2 text-xs font-bold uppercase tracking-wider text-[#FACC15] hover:bg-[#EAB308] hover:text-black transition">
            Get my package <ArrowRight className="w-3.5 h-3.5" />
          </button>
        </div>
      </header>

      {/* Hero + form */}
      <section className="relative min-h-[100svh] flex items-center pt-24 pb-16 md:pt-28">
        <img src="/energy-week-hero-convoy.webp" srcSet="/energy-week-hero-convoy-960.webp 960w, /energy-week-hero-convoy.webp 2400w" sizes="100vw" alt="CSSG protection team and vehicles at an oil field at sunset" fetchPriority="high" className="absolute inset-0 w-full h-full object-cover object-[35%_center]" />
        <div className="absolute inset-0 bg-[#0B0B0F]/25" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#0B0B0F]/90 via-[#0B0B0F]/45 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 h-40 bg-gradient-to-b from-transparent to-[#0B0B0F]" />

        <div className="relative w-full max-w-7xl mx-auto px-5 md:px-8 grid lg:grid-cols-[1.15fr_1fr] gap-10 lg:gap-14 items-center">
          <motion.div initial="hidden" animate="visible" variants={fadeUp} className="[text-shadow:0_2px_18px_rgba(0,0,0,0.85)]">
            <div className="flex flex-wrap gap-2">
              <span className="inline-flex items-center gap-2 rounded-full bg-black/60 border border-[#EAB308]/50 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.16em] text-[#FACC15]">
                <CalendarDays className="w-3.5 h-3.5" /> Caracas · 22–25 Feb 2027
              </span>
              {daysLeft > 0 && (
                <span className="inline-flex items-center gap-2 rounded-full bg-red-600/90 px-3 py-1.5 text-[11px] font-black uppercase tracking-[0.16em] text-white">
                  <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" /> {daysLeft} days to plan
                </span>
              )}
            </div>
            <h1 className="mt-5 text-4xl sm:text-5xl lg:text-6xl font-black tracking-tight leading-[1.05]">
              Security for your delegation at <span className="text-[#EAB308]">Venezuela Energy Week 2027</span>
            </h1>
            <p className="mt-5 text-lg text-gray-200 max-w-xl">
              A package built around your team: specialists on the ground in Caracas and a 24/7 monitoring center you follow from your own console, anywhere in the world, in real time.
            </p>
            <ul className="mt-6 grid sm:grid-cols-2 gap-2.5 max-w-xl">
              {['Meet and greet inside Maiquetía', 'Armored or executive vehicles', 'Live monitoring on your console', 'Daily 06:30 risk bulletin in English'].map(t => (
                <li key={t} className="flex items-center gap-2.5 text-sm text-gray-100">
                  <span className="w-5 h-5 rounded-full bg-emerald-500/20 flex items-center justify-center shrink-0"><Check className="w-3 h-3 text-emerald-400" /></span>{t}
                </li>
              ))}
            </ul>
            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-3 text-xs text-gray-300">
              <span className="inline-flex items-center gap-2"><img src="/iso-9001-badge-cropped.webp" alt="ISO 9001:2015" className="h-9 w-auto" width={36} height={36} loading="lazy" /> ISO 9001:2015</span>
              <span>17+ years without an incident</span>
              <span>12+ years with G7 embassies</span>
              <span className="font-bold text-sky-300">OSINT · HUMINT · SOCINT</span>
            </div>
          </motion.div>

          {/* Form card */}
          <motion.div id="request" initial={{ opacity: 0, y: 30 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6, delay: 0.15 }}
            className="relative rounded-3xl p-[2px] shadow-[0_0_80px_rgba(234,179,8,0.25)] scroll-mt-24"
            style={{ backgroundImage: 'linear-gradient(130deg,#EAB308,#F97316,#0EA5E9)' }}>
            <div className="rounded-3xl bg-[#0B0B0F]/95 backdrop-blur-xl p-6 md:p-8">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-sky-400">Free tailored proposal · 24 h</p>
              <h2 className="mt-2 text-2xl font-black tracking-tight">Get your delegation package</h2>
              <p className="mt-1.5 text-sm text-gray-400">No cost, no obligation. A senior specialist replies within 24 hours.</p>
              <form onSubmit={submit} className="mt-5 grid gap-3">
                <input required className={input} placeholder="Full name" autoComplete="name" value={form.nombre} onChange={set('nombre')} aria-label="Full name" />
                <input required type="email" className={input} placeholder="Work email" autoComplete="email" value={form.correo} onChange={set('correo')} aria-label="Work email" />
                <input required className={input} placeholder="Company" autoComplete="organization" value={form.empresa} onChange={set('empresa')} aria-label="Company" />
                <div className="grid sm:grid-cols-2 gap-3">
                  <select className={input} value={form.size} onChange={set('size')} aria-label="Delegation size">
                    {SIZES.map(s => <option key={s} value={s} className="bg-[#0B0B0F]">{s}</option>)}
                  </select>
                  <input type="tel" className={input} placeholder="WhatsApp (optional)" autoComplete="tel" value={form.telefono} onChange={set('telefono')} aria-label="Phone or WhatsApp (optional)" />
                </div>
                <motion.button type="submit" disabled={status === 'loading'} whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                  className="mt-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#EAB308] to-[#FACC15] px-6 py-4 text-sm font-black uppercase tracking-wider text-black shadow-[0_0_30px_rgba(234,179,8,0.45)] disabled:opacity-70">
                  {status === 'loading' ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Get my Energy Week package <ArrowRight className="w-4 h-4" /></>}
                </motion.button>
                {status === 'error' && <p className="text-xs text-red-400">Something went wrong. Please write to gerencia@globalservices-ven.com.</p>}
                <p className="flex items-center gap-1.5 text-[11px] text-gray-500"><Lock className="w-3 h-3" /> Confidential. Never shared with third parties.</p>
              </form>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Proof strip */}
      <section className="border-y border-white/5 bg-white/[0.02]">
        <div className="max-w-7xl mx-auto px-5 md:px-8 py-8 grid grid-cols-2 md:grid-cols-4 gap-6">
          {PROOF.map(p => (
            <div key={p.label}>
              <p className="text-3xl md:text-4xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-[#FACC15] to-[#F97316]">{p.big}</p>
              <p className="mt-1 text-xs md:text-sm text-gray-400">{p.label}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Exposure */}
      <section className="max-w-7xl mx-auto px-5 md:px-8 py-20">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-60px' }} variants={fadeUp} className="max-w-2xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-sky-400">The risk</p>
          <h2 className="mt-2 text-3xl md:text-4xl font-black tracking-tight">A delegation is most exposed where it is most visible</h2>
          <p className="mt-3 text-gray-400">The conference hall is the easy part. The risk sits in the movements around it.</p>
        </motion.div>
        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {EXPOSURE.map((x, i) => (
            <motion.div key={x.title} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} transition={{ delay: i * 0.05 }}
              className="rounded-2xl backdrop-blur-xl bg-white/5 border border-white/5 p-6">
              <p className="text-sm font-black text-[#EAB308]">0{i + 1}</p>
              <h3 className="mt-2 font-bold text-white">{x.title}</h3>
              <p className="mt-2 text-sm text-gray-400">{x.body}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Package */}
      <section className="bg-[#030305] border-y border-white/5">
        <div className="max-w-7xl mx-auto px-5 md:px-8 py-20">
          <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-60px' }} variants={fadeUp} className="max-w-2xl">
            <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-sky-400">The package</p>
            <h2 className="mt-2 text-3xl md:text-4xl font-black tracking-tight">Everything your delegation needs, from landing to departure</h2>
            <p className="mt-3 text-gray-400">Fully customizable: take the whole package or only the parts you need.</p>
          </motion.div>
          <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {PACKAGE.map(({ icon: Icon, title, body }) => (
              <motion.div key={title} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} whileHover={{ y: -4 }}
                className="rounded-2xl backdrop-blur-xl bg-white/5 border border-white/5 hover:border-[#EAB308]/30 p-6 transition-colors">
                <span className="w-11 h-11 rounded-xl bg-[#EAB308]/15 flex items-center justify-center"><Icon className="w-5 h-5 text-[#EAB308]" /></span>
                <h3 className="mt-4 font-bold text-white">{title}</h3>
                <p className="mt-2 text-sm text-gray-400">{body}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Real operations */}
      <section className="max-w-7xl mx-auto px-5 md:px-8 pt-20">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-60px' }} variants={fadeUp} className="max-w-2xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-sky-400">Real operations, not stock photos</p>
          <h2 className="mt-2 text-3xl md:text-4xl font-black tracking-tight">This is how we move people in Venezuela today</h2>
        </motion.div>
        <div className="mt-8 grid md:grid-cols-3 gap-4">
          {OPS.map(o => (
            <motion.figure key={o.src} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} whileHover={{ y: -4 }}
              className="group relative rounded-2xl overflow-hidden border border-white/10 bg-white/5">
              <img src={o.src} alt={o.alt} loading="lazy" style={{ objectPosition: (o as { pos?: string }).pos }} className="w-full aspect-[4/3] object-cover transition-transform duration-700 group-hover:scale-105" />
              <figcaption className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/90 via-black/60 to-transparent p-4 pt-12">
                <p className="text-sm font-bold text-white">{o.title}</p>
                <p className="text-xs text-gray-300 mt-0.5">{o.body}</p>
              </figcaption>
            </motion.figure>
          ))}
        </div>
      </section>

      {/* CECOM: benefits + intelligence-layers map */}
      <section className="max-w-7xl mx-auto px-5 md:px-8 py-20">
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-60px' }} variants={fadeUp} className="max-w-3xl">
          <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-sky-400">The CECOM · what sets it apart</p>
          <h2 className="mt-2 text-3xl md:text-4xl font-black tracking-tight">One live map of Venezuela, every intelligence layer, on your own console</h2>
          <p className="mt-4 text-gray-400">Most providers send a driver and a phone number. CSSG’s CECOM command center in Caracas fuses open sources, its own people on the ground and social-media monitoring into one live picture, and gives your security office its own access to it, from headquarters or from anywhere in the world.</p>
        </motion.div>
        <div className="mt-8 grid sm:grid-cols-2 lg:grid-cols-4 gap-3">
          {CECOM_BENEFITS.map(t => (
            <div key={t} className="flex items-start gap-3 rounded-2xl backdrop-blur-xl bg-white/5 border border-white/5 p-4 text-sm text-gray-200">
              <Check className="w-4 h-4 mt-0.5 text-emerald-400 shrink-0" />{t}
            </div>
          ))}
        </div>
        <motion.div initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-60px' }} variants={fadeUp} className="mt-10">
          <IntelLayersMap />
        </motion.div>
        <div className="mt-10 text-center">
          <button onClick={() => toForm('console')} className="inline-flex items-center gap-2 rounded-xl bg-[#0EA5E9] hover:bg-sky-400 px-6 py-3.5 text-sm font-bold text-black transition">
            Include console access in my package <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Steps */}
      <section className="bg-[#030305] border-y border-white/5">
        <div className="max-w-7xl mx-auto px-5 md:px-8 py-20">
          <h2 className="text-3xl md:text-4xl font-black tracking-tight max-w-2xl">Three steps, and your plan is ready before you fly</h2>
          <div className="mt-10 grid md:grid-cols-3 gap-4">
            {STEPS.map(s => (
              <motion.div key={s.n} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="rounded-2xl backdrop-blur-xl bg-white/5 border border-white/5 p-6">
                <p className="text-4xl font-black text-transparent bg-clip-text bg-gradient-to-r from-sky-400 to-[#0EA5E9]">{s.n}</p>
                <h3 className="mt-3 font-bold">{s.title}</h3>
                <p className="mt-2 text-sm text-gray-400">{s.body}</p>
              </motion.div>
            ))}
          </div>
        </div>
      </section>

      {/* Why CSSG */}
      <section className="max-w-7xl mx-auto px-5 md:px-8 py-20">
        <h2 className="text-3xl md:text-4xl font-black tracking-tight max-w-2xl">Why delegations choose CSSG</h2>
        <div className="mt-10 grid sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {WHY.map(({ icon: Icon, title, body }) => (
            <motion.div key={title} initial="hidden" whileInView="visible" viewport={{ once: true }} variants={fadeUp} className="rounded-2xl backdrop-blur-xl bg-white/5 border border-white/5 p-6">
              <Icon className="w-6 h-6 text-[#0EA5E9]" />
              <h3 className="mt-4 font-bold">{title}</h3>
              <p className="mt-2 text-sm text-gray-400">{body}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* FAQ */}
      <section className="bg-[#030305] border-y border-white/5">
        <div className="max-w-3xl mx-auto px-5 md:px-8 py-20">
          <h2 className="text-3xl md:text-4xl font-black tracking-tight">Frequently asked questions</h2>
          <div className="mt-8 grid gap-3">
            {FAQS.map((f, i) => (
              <div key={f.q} className="rounded-2xl bg-white/5 border border-white/5">
                <button onClick={() => setOpenFaq(openFaq === i ? null : i)} aria-expanded={openFaq === i}
                  className="w-full flex items-center justify-between gap-4 text-left px-5 py-4 font-bold text-white">
                  {f.q}<ChevronDown className={`w-4 h-4 shrink-0 text-gray-400 transition-transform ${openFaq === i ? 'rotate-180' : ''}`} />
                </button>
                <motion.div initial={false} animate={{ height: openFaq === i ? 'auto' : 0, opacity: openFaq === i ? 1 : 0 }} className="overflow-hidden">
                  <p className="px-5 pb-5 text-sm text-gray-400">{f.a}</p>
                </motion.div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="max-w-4xl mx-auto px-5 md:px-8 py-20 text-center">
        <h2 className="text-3xl md:text-5xl font-black tracking-tight">Plan your delegation’s security <span className="text-[#EAB308]">before you book flights</span></h2>
        <p className="mt-4 text-gray-400">Free tailored proposal within 24 hours. No obligation.</p>
        <motion.button onClick={() => toForm('final')} whileHover={{ scale: 1.03 }} whileTap={{ scale: 0.98 }}
          className="mt-8 inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-[#EAB308] to-[#FACC15] px-8 py-4 text-sm font-black uppercase tracking-wider text-black shadow-[0_0_30px_rgba(234,179,8,0.45)]">
          Get my Energy Week package <ArrowRight className="w-4 h-4" />
        </motion.button>
      </section>

      <footer className="border-t border-white/5 pb-24 sm:pb-0">
        <div className="max-w-7xl mx-auto px-5 md:px-8 py-8 flex flex-col md:flex-row gap-3 justify-between text-xs text-gray-500">
          <p>© {new Date().getFullYear()} Company of Security and Service Global C.A. · RIF J-29782024-8 · Caracas, Venezuela</p>
          <p className="flex gap-4"><a href="/en" className="hover:text-gray-300">cssg-global.com</a><a href="/politica-privacidad" className="hover:text-gray-300">Privacy</a></p>
        </div>
      </footer>

      {/* Mobile sticky CTA */}
      <div className="sm:hidden fixed bottom-0 inset-x-0 z-40 p-3 bg-[#0B0B0F]/95 backdrop-blur border-t border-white/10">
        <button onClick={() => toForm('sticky_mobile')} className="w-full inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#EAB308] to-[#FACC15] py-3.5 text-sm font-black uppercase tracking-wider text-black">
          Get my package in 24 h <ArrowRight className="w-4 h-4" />
        </button>
      </div>

      <CookieConsent />
    </div>
  );
}
