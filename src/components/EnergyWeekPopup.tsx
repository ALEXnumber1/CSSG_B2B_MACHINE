import { useEffect, useRef, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { X, Radar, PlaneLanding, MonitorSmartphone, FileText, ArrowRight, CheckCircle2, Loader2 } from 'lucide-react';
import { saveLead } from '../lib/leads';
import { sendLeadNotification } from '../lib/email';
import { routeLanguage } from '../i18n';

// Venezuela Energy Week 2027 offer, shown once on arrival to international visitors.
// Who sees it: English pages, plus any page when the browser language is not Spanish, so the
// Venezuelan (Spanish-speaking) audience is never interrupted. Never shown to crawlers, the
// prerender (navigator.webdriver) or after the event. Closing it hides it for 7 days; sending
// the form hides it for good.

const STORAGE_KEY = 'cssg_vew27_popup';
const HIDE_DAYS = 7;
const DELAY_MS = 1000;
const EVENT_START = new Date('2027-02-22T00:00:00-04:00');
const EVENT_END =new Date('2027-02-26T00:00:00-04:00');
const GUIDE = '/cecom-intel/venezuela-energy-week-2027-security';
const EXCLUDED = /^\/(en\/venezuela-energy-week-2027|admin|intranet|portal-rrhh|streaming|quejas|politica-privacidad|terminos-condiciones)|\/(gracias|thank-you)$/;

const BENEFITS = [
  { icon: Radar, text: 'Fully customizable, from one executive to a full delegation' },
  { icon: PlaneLanding, text: 'Meet and greet at Maiquetía and vetted transfers' },
  { icon: MonitorSmartphone, text: 'Live monitoring on your own console, anywhere, 24/7' },
  { icon: FileText, text: 'Daily risk bulletin at 06:30, in English' },
];

const SIZES = ['1–2 people', '3–5 people', '6–10 people', 'More than 10'];

function rememberClosed() {
  try { if (localStorage.getItem(STORAGE_KEY) !== 'sent') localStorage.setItem(STORAGE_KEY, String(Date.now())); } catch { /* ignore */ }
}

function shouldShow(pathname: string): boolean {
  if (typeof window === 'undefined') return false;
  if (navigator.webdriver || /bot|crawl|spider|slurp|lighthouse|headless/i.test(navigator.userAgent)) return false;
  if (new Date() >= EVENT_END || EXCLUDED.test(pathname)) return false;
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === 'sent') return false;
    if (saved && Date.now() - Number(saved) < HIDE_DAYS * 86_400_000) return false;
  } catch { /* storage blocked: show it */ }
  const browserIsSpanish = (navigator.languages?.[0] || navigator.language || '').toLowerCase().startsWith('es');
  return routeLanguage(pathname) === 'en' || !browserIsSpanish;
}

export default function EnergyWeekPopup() {
  const { pathname } = useLocation();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({ nombre: '', correo: '', empresa: '', size: SIZES[0] });
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle');
  const firstField = useRef<HTMLInputElement>(null);
  const [daysLeft] = useState(() => Math.ceil((EVENT_START.getTime() - Date.now()) / 86_400_000));

  // Decide once per visit, on the page where the visitor lands.
  const [landingPath] = useState(pathname);
  useEffect(() => {
    if (!shouldShow(landingPath)) return;
    const timer = setTimeout(() => setOpen(true), DELAY_MS);
    return () => clearTimeout(timer);
  }, [landingPath]);

  useEffect(() => {
    if (!open) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') { setOpen(false); rememberClosed(); } };
    window.addEventListener('keydown', onKey);
    const focus = setTimeout(() => firstField.current?.focus(), 400);
    return () => { document.body.style.overflow = prevOverflow; window.removeEventListener('keydown', onKey); clearTimeout(focus); };
  }, [open]);

  function close() {
    setOpen(false);
    rememberClosed();
  }

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setStatus('loading');
    const mensaje = `Venezuela Energy Week 2027 package. Delegation: ${form.size}. Page: ${pathname}`;
    try {
      await saveLead({ nombre: form.nombre, correo: form.correo, empresa: form.empresa, mensaje, fuente: 'popup_energy_week', score: 70 });
      sendLeadNotification({ nombre: form.nombre, email: form.correo, empresa: form.empresa, fuente: 'popup_energy_week', mensaje }).catch(console.warn);
      try { localStorage.setItem(STORAGE_KEY, 'sent'); } catch { /* ignore */ }
      setStatus('success');
    } catch {
      setStatus('error');
    }
  }

  const input = 'w-full rounded-xl bg-white/[0.06] border border-white/10 px-4 py-3 text-sm text-white placeholder:text-gray-500 focus:outline-none focus:border-[#EAB308]/70 focus:ring-2 focus:ring-[#EAB308]/20 transition';

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          className="fixed inset-0 z-[1000] flex items-end sm:items-center justify-center sm:p-6"
          initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}
          lang="en"
        >
          <div className="absolute inset-0 bg-black/80 backdrop-blur-sm" onClick={close} aria-hidden="true" />

          {/* Animated gold → orange → sky border */}
          <motion.div
            className="relative w-full sm:max-w-4xl rounded-t-3xl sm:rounded-3xl p-[2px] shadow-[0_0_90px_rgba(234,179,8,0.35)]"
            style={{ backgroundImage: 'linear-gradient(120deg,#EAB308,#F97316,#0EA5E9,#EAB308)', backgroundSize: '300% 300%' }}
            initial={{ y: 60, scale: 0.96, opacity: 0, backgroundPosition: '0% 50%' }}
            animate={{ y: 0, scale: 1, opacity: 1, backgroundPosition: ['0% 50%', '100% 50%', '0% 50%'] }}
            exit={{ y: 40, scale: 0.97, opacity: 0 }}
            transition={{ type: 'spring', stiffness: 260, damping: 26, backgroundPosition: { duration: 6, repeat: Infinity, ease: 'linear' } }}
          >
          <div
            role="dialog" aria-modal="true" aria-labelledby="vew-title"
            className="relative w-full max-h-[90vh] overflow-y-auto rounded-t-3xl sm:rounded-3xl bg-[#0B0B0F] grid md:grid-cols-[1fr_1.1fr]"
          >
            <button onClick={close} aria-label="Close" className="absolute top-3 right-3 z-20 w-9 h-9 rounded-full bg-black/60 border border-white/15 text-gray-300 hover:text-white hover:border-white/40 flex items-center justify-center transition">
              <X className="w-4 h-4" />
            </button>

            {/* Visual panel */}
            <div className="relative min-h-[210px] md:min-h-full overflow-hidden">
              <img src="/energy-week-cecom-oil.webp" alt="CSSG's CECOM monitoring center beside oil rigs at sunset under the Venezuelan flag" className="absolute inset-0 w-full h-full object-cover" loading="eager" />
              <div className="absolute inset-0 bg-gradient-to-t from-[#0B0B0F] from-10% via-[#0B0B0F]/85 via-40% to-transparent to-70%" />
                            {/* Scan line over the command center */}
              <motion.div
                className="absolute left-0 right-0 h-16 bg-gradient-to-b from-transparent via-sky-400/25 to-transparent"
                animate={{ top: ['-15%', '100%'] }}
                transition={{ duration: 3.2, repeat: Infinity, ease: 'linear' }}
                aria-hidden="true"
              />
              <div className="absolute top-4 left-4 inline-flex items-center gap-2 rounded-md bg-red-600/90 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-white">
                <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" /> Live · CECOM 24/7
              </div>
              <div className="relative h-full p-6 md:p-8 flex flex-col justify-end">
                <div className="inline-flex w-fit items-center gap-2 rounded-full bg-black/60 border border-[#EAB308]/50 px-3 py-1.5 text-[10px] font-bold uppercase tracking-[0.18em] text-[#FACC15]">
                  <span className="relative flex h-2 w-2"><span className="absolute inline-flex h-full w-full rounded-full bg-[#EAB308] opacity-75 animate-ping" /><span className="relative inline-flex h-2 w-2 rounded-full bg-[#EAB308]" /></span>
                  Caracas · 22–25 Feb 2027
                </div>
                <div className="hidden md:block mt-4 [text-shadow:0_2px_16px_rgba(0,0,0,0.9)]">
                  <p className="text-lg font-bold text-white leading-tight">Attending Venezuela Energy Week 2027?</p>
                  <p className="mt-2 text-3xl font-black tracking-tight text-white leading-none">Delegation Security<br /><span className="text-[#EAB308]">Package by CSSG</span></p>
                </div>
                {daysLeft > 0 && (
                  <div className="mt-4 inline-flex w-fit items-baseline gap-2 rounded-xl bg-black/60 border border-white/10 px-4 py-2">
                    <span className="text-3xl md:text-4xl font-black tracking-tight text-transparent bg-clip-text bg-gradient-to-r from-[#FACC15] to-[#F97316]">{daysLeft}</span>
                    <span className="text-[10px] font-bold uppercase tracking-[0.18em] text-gray-300">days to plan<br />your delegation</span>
                  </div>
                )}
                <p className="hidden md:block mt-3 text-xs text-gray-300">Since 2009 without a single security incident · ISO 9001:2015</p>
              </div>
            </div>

            {/* Offer and form */}
            <div className="p-6 md:p-8">
              {status === 'success' ? (
                <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="h-full flex flex-col justify-center text-center py-8">
                  <CheckCircle2 className="w-14 h-14 text-emerald-400 mx-auto" />
                  <h2 className="mt-4 text-2xl font-black tracking-tight text-white">Request received</h2>
                  <p className="mt-2 text-gray-400 text-sm">A senior CSSG specialist will send your tailored Energy Week package within 24 hours.</p>
                  <a href={GUIDE} className="mt-6 inline-flex items-center justify-center gap-2 text-sm font-bold text-sky-400 hover:text-sky-300">
                    Read the Energy Week security plan <ArrowRight className="w-4 h-4" />
                  </a>
                </motion.div>
              ) : (
                <>
                  <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-sky-400">Exclusive package for delegations</p>
                  <h2 id="vew-title" className="mt-2 text-2xl md:text-3xl font-black tracking-tight text-white leading-tight">
                    Attending <span className="text-[#EAB308]">Venezuela Energy Week</span>? Get a security package built around your delegation.
                  </h2>
                  <p className="mt-3 text-sm text-gray-400">
                    Specialists on the ground in Caracas and a 24/7 monitoring center you can follow from your own console, anywhere in the world, in real time.
                  </p>

                  <ul className="mt-4 grid gap-2">
                    {BENEFITS.map(({ icon: Icon, text }) => (
                      <li key={text} className="flex items-start gap-3 text-sm text-gray-200">
                        <span className="mt-0.5 w-6 h-6 shrink-0 rounded-md bg-[#EAB308]/15 flex items-center justify-center"><Icon className="w-3.5 h-3.5 text-[#EAB308]" /></span>
                        {text}
                      </li>
                    ))}
                  </ul>

                  <form onSubmit={submit} className="mt-5 grid gap-3">
                    <div className="grid sm:grid-cols-2 gap-3">
                      <input ref={firstField} required className={input} placeholder="Full name" autoComplete="name" value={form.nombre} onChange={e => setForm({ ...form, nombre: e.target.value })} aria-label="Full name" />
                      <input required type="email" className={input} placeholder="Work email" autoComplete="email" value={form.correo} onChange={e => setForm({ ...form, correo: e.target.value })} aria-label="Work email" />
                    </div>
                    <div className="grid sm:grid-cols-2 gap-3">
                      <input required className={input} placeholder="Company" autoComplete="organization" value={form.empresa} onChange={e => setForm({ ...form, empresa: e.target.value })} aria-label="Company" />
                      <select className={input} value={form.size} onChange={e => setForm({ ...form, size: e.target.value })} aria-label="Delegation size">
                        {SIZES.map(s => <option key={s} value={s} className="bg-[#0B0B0F]">{s}</option>)}
                      </select>
                    </div>
                    <motion.button
                      type="submit" disabled={status === 'loading'}
                      whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}
                      className="mt-1 inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#EAB308] to-[#FACC15] px-6 py-3.5 text-sm font-black uppercase tracking-wider text-black shadow-[0_0_30px_rgba(234,179,8,0.45)] disabled:opacity-70"
                    >
                      {status === 'loading' ? <Loader2 className="w-4 h-4 animate-spin" /> : <>Get my Energy Week package <ArrowRight className="w-4 h-4" /></>}
                    </motion.button>
                    {status === 'error' && <p className="text-xs text-red-400">Something went wrong. Please write to gerencia@globalservices-ven.com.</p>}
                    <p className="text-[11px] text-gray-500">A senior specialist replies within 24 hours. No spam. <a href={GUIDE} className="text-sky-400 hover:text-sky-300 underline-offset-2 hover:underline">See the security plan</a></p>
                  </form>
                </>
              )}
            </div>
          </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
