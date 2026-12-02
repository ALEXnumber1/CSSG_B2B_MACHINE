import { useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle2, CalendarDays, ArrowRight, FileText, Mail } from 'lucide-react';
import CookieConsent from '../../components/CookieConsent';

// Thank-you page of the Energy Week ads landing. noindex (postbuild isNoindex). Its URL is the
// one to use for URL-based conversion goals in Google Ads / LinkedIn / Meta.

const LANDING = '/en/venezuela-energy-week-2027';
const GUIDE = '/cecom-intel/venezuela-energy-week-2027-security';
const CALENDAR_URL = 'https://calendar.app.google/ZCLbjCCsbmYwMnEc6';

export default function EnergyWeekThankYou() {
  const navigate = useNavigate();
  const state = (useLocation().state || {}) as { nombre?: string; correo?: string };

  useEffect(() => {
    if (!state.correo) navigate(LANDING, { replace: true });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  if (!state.correo) return null;
  const firstName = state.nombre?.trim().split(/\s+/)[0] || '';

  return (
    <div className="min-h-screen bg-[#0B0B0F] text-white flex flex-col" lang="en">
      <header className="max-w-5xl w-full mx-auto px-5 h-20 flex items-center">
        <span className="flex items-center gap-2.5"><img src="/logo.webp" alt="CSSG" className="h-9 w-9 object-contain" width={36} height={36} /><span className="font-black tracking-widest text-sm text-white">CSSG <span className="text-[#EAB308]">GLOBAL</span></span></span>
      </header>
      <main className="flex-1 flex items-center">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.6 }} className="max-w-2xl mx-auto px-5 py-12 text-center">
          <CheckCircle2 className="w-16 h-16 text-emerald-400 mx-auto" />
          <h1 className="mt-6 text-3xl md:text-4xl font-black tracking-tight">{firstName ? `Thank you, ${firstName}.` : 'Thank you.'} Your request is in.</h1>
          <p className="mt-4 text-gray-400">
            A senior CSSG specialist will send your tailored Venezuela Energy Week package to <span className="text-white">{state.correo}</span> within 24 hours.
          </p>

          <div className="mt-10 grid gap-3 text-left">
            {[
              { icon: Mail, t: 'Check your inbox', b: 'A confirmation is on its way. If it is not there in a few minutes, look in spam or promotions.' },
              { icon: CalendarDays, t: 'Want to move faster?', b: 'Book a 30-minute call with a specialist and we will scope the package together.' },
              { icon: FileText, t: 'While you wait', b: 'Read our security plan for delegations attending the event.' },
            ].map(({ icon: Icon, t, b }) => (
              <div key={t} className="flex gap-4 rounded-2xl backdrop-blur-xl bg-white/5 border border-white/5 p-5">
                <Icon className="w-5 h-5 text-[#0EA5E9] shrink-0 mt-0.5" />
                <div><p className="font-bold">{t}</p><p className="text-sm text-gray-400 mt-1">{b}</p></div>
              </div>
            ))}
          </div>

          <div className="mt-8 flex flex-col sm:flex-row gap-3 justify-center">
            <motion.a href={CALENDAR_URL} target="_blank" rel="noopener noreferrer" whileHover={{ scale: 1.03 }}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-[#EAB308] to-[#FACC15] px-6 py-3.5 text-sm font-black uppercase tracking-wider text-black">
              Book a 30-minute call <ArrowRight className="w-4 h-4" />
            </motion.a>
            <a href={GUIDE} className="inline-flex items-center justify-center gap-2 rounded-xl border border-white/15 px-6 py-3.5 text-sm font-bold text-gray-200 hover:border-white/40 transition">
              Read the security plan
            </a>
          </div>
        </motion.div>
      </main>
      <CookieConsent />
    </div>
  );
}
