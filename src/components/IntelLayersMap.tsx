import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { Globe2, Users, MessageSquare, Satellite, Navigation, Siren } from 'lucide-react';

// Venezuela intelligence-layers map for the Energy Week landing (EN).
// Outline: Natural Earth (public domain) projected to a 700×600 viewBox, x=(lon+73.6)*50, y=(12.4-lat)*50.
// No SIGINT: interception is not a service a private security firm can offer.

const VENEZUELA = 'M113.4 31.2 L112.0 43.0 L82.6 48.8 L99.0 71.5 L98.3 97.7 L76.3 126.7 L95.2 166.4 L116.8 163.1 L128.0 127.0 L112.5 109.4 L110.0 71.6 L172.2 51.2 L165.3 27.7 L182.8 11.9 L200.8 47.0 L235.9 47.8 L268.3 75.7 L270.3 92.3 L315.2 92.7 L368.6 87.6 L397.2 110.0 L435.5 116.1 L463.5 100.5 L464.1 87.9 L526.0 84.9 L586.0 84.2 L543.5 99.0 L560.6 122.6 L600.6 126.3 L638.5 150.9 L646.4 191.0 L672.5 189.9 L692.1 201.6 L652.5 231.0 L648.1 249.3 L665.2 267.8 L652.8 277.2 L622.0 285.2 L623.0 308.3 L609.5 322.0 L643.3 360.0 L649.9 374.1 L631.7 393.2 L575.7 411.9 L539.8 419.7 L525.3 431.5 L485.6 419.0 L448.6 412.6 L439.2 417.2 L461.6 430.1 L459.6 463.7 L466.5 495.1 L508.9 499.4 L511.6 510.0 L475.8 524.2 L470.0 545.4 L449.4 553.6 L412.3 565.2 L402.6 580.5 L363.7 583.8 L336.2 557.3 L320.9 507.5 L307.6 490.0 L289.5 479.0 L314.8 454.1 L313.1 442.9 L298.9 428.0 L288.8 394.8 L292.8 358.9 L303.9 342.2 L312.9 315.2 L295.2 306.6 L266.7 312.3 L230.7 309.7 L210.5 315.0 L175.3 272.0 L146.3 265.6 L82.0 270.4 L70.1 253.0 L57.8 248.8 L56.0 238.4 L62.0 219.9 L58.0 199.7 L47.0 188.7 L40.6 165.7 L14.8 162.4 L28.6 133.2 L34.7 97.5 L49.3 78.9 L68.6 64.6 L81.3 39.6 L113.4 31.2Z';

const CITIES = [
  { name: 'Caracas', x: 335, y: 96, main: true },
  { name: 'Maiquetía', x: 322, y: 91 },
  { name: 'Maracaibo', x: 98, y: 88 },
  { name: 'Valencia', x: 280, y: 112 },
  { name: 'Barquisimeto', x: 214, y: 116 },
  { name: 'Puerto La Cruz', x: 448, y: 109 },
  { name: 'Maturín', x: 521, y: 133 },
  { name: 'Ciudad Guayana', x: 547, y: 203 },
];

type Mark = { x: number; y: number };
interface Layer {
  id: string; label: string; full: string; icon: typeof Globe2; color: string; body: string;
  marks: Mark[]; routes?: string[];
}

const LAYERS: Layer[] = [
  {
    id: 'osint', label: 'OSINT', full: 'Open-source intelligence', icon: Globe2, color: '#0EA5E9',
    body: 'Official sources, local and international media, advisories and public records, cross-checked and dated every day.',
    marks: [{ x: 335, y: 96 }, { x: 98, y: 88 }, { x: 280, y: 112 }, { x: 448, y: 109 }, { x: 547, y: 203 }, { x: 214, y: 116 }],
  },
  {
    id: 'humint', label: 'HUMINT', full: 'Human intelligence on the ground', icon: Users, color: '#EAB308',
    body: 'Our own field teams and a local network built over 17 years confirm on the ground what open sources only suggest.',
    marks: [{ x: 335, y: 96 }, { x: 322, y: 91 }, { x: 352, y: 104 }, { x: 280, y: 112 }, { x: 521, y: 133 }],
  },
  {
    id: 'socint', label: 'SOCINT', full: 'Social-media intelligence', icon: MessageSquare, color: '#A855F7',
    body: 'Real-time monitoring of social networks for protests, road closures and incidents near your routes and venues.',
    marks: [{ x: 340, y: 90 }, { x: 328, y: 102 }, { x: 290, y: 108 }, { x: 105, y: 95 }, { x: 455, y: 112 }],
  },
  {
    id: 'geoint', label: 'GEOINT', full: 'Geospatial intelligence', icon: Satellite, color: '#10B981',
    body: 'Routes, venues, hotels and safe points mapped and assessed, with an alternate for every movement.',
    marks: [{ x: 322, y: 91 }, { x: 335, y: 96 }],
    routes: ['M322 91 Q328 96 335 96', 'M335 96 Q300 104 280 112', 'M335 96 Q392 98 448 109'],
  },
  {
    id: 'tracking', label: 'LIVE', full: 'Live tracking from CECOM', icon: Navigation, color: '#34D399',
    body: 'Every vehicle of your delegation followed in real time from the CECOM, and on your own console wherever you are.',
    marks: [{ x: 328, y: 94 }, { x: 338, y: 98 }],
    routes: ['M322 91 Q328 96 335 96'],
  },
  {
    id: 'alerts', label: 'ALERTS', full: 'Incident alerts', icon: Siren, color: '#EF4444',
    body: 'Protests, closures or incidents near the delegation trigger an alert and, if needed, a change of route before you reach them.',
    marks: [{ x: 346, y: 88 }, { x: 300, y: 118 }, { x: 110, y: 80 }],
  },
];

export default function IntelLayersMap() {
  const [active, setActive] = useState<string[]>(['osint', 'humint', 'socint', 'tracking']);
  const [focus, setFocus] = useState<string>('humint');
  const toggle = (id: string) => {
    setFocus(id);
    setActive(a => (a.includes(id) ? a.filter(x => x !== id) : [...a, id]));
  };
  const shown = LAYERS.filter(l => active.includes(l.id));
  const info = LAYERS.find(l => l.id === focus) ?? LAYERS[0];

  return (
    <div className="grid lg:grid-cols-[1.25fr_1fr] gap-8 items-center">
      {/* Map */}
      <div className="relative rounded-3xl border border-white/10 bg-[#030305] overflow-hidden">
        <div className="absolute inset-0 opacity-30" style={{ backgroundImage: 'linear-gradient(rgba(14,165,233,.12) 1px,transparent 1px),linear-gradient(90deg,rgba(14,165,233,.12) 1px,transparent 1px)', backgroundSize: '32px 32px' }} />
        <div className="absolute top-4 left-4 z-10 inline-flex items-center gap-2 rounded-md bg-red-600/90 px-2.5 py-1 text-[10px] font-black uppercase tracking-[0.2em] text-white">
          <span className="h-1.5 w-1.5 rounded-full bg-white animate-pulse" /> CECOM · Live
        </div>
        <div className="absolute top-4 right-4 z-10 text-[10px] font-mono text-sky-300/80 text-right leading-relaxed">
          LAYERS {shown.length}/{LAYERS.length}<br />VENEZUELA · 24/7
        </div>
        <svg viewBox="0 0 700 600" className="relative w-full h-auto" role="img" aria-label="Map of Venezuela with CSSG intelligence layers: OSINT, HUMINT, SOCINT, GEOINT, live tracking and alerts">
          <defs>
            <radialGradient id="ven-glow" cx="48%" cy="20%" r="70%">
              <stop offset="0%" stopColor="#0EA5E9" stopOpacity="0.25" />
              <stop offset="100%" stopColor="#0EA5E9" stopOpacity="0.03" />
            </radialGradient>
          </defs>
          <path d={VENEZUELA} fill="url(#ven-glow)" stroke="#0EA5E9" strokeOpacity="0.7" strokeWidth="1.6" strokeLinejoin="round" />
          <motion.circle cx={335} cy={96} r={30} fill="none" stroke="#0EA5E9" strokeOpacity={0.5}
            animate={{ r: [12, 70], opacity: [0.7, 0] }} transition={{ duration: 2.6, repeat: Infinity, ease: 'easeOut' }} />

          <AnimatePresence>
            {shown.map(l => (
              <motion.g key={l.id} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: 0.35 }}>
                {l.routes?.map(d => (
                  <motion.path key={d} d={d} fill="none" stroke={l.color} strokeWidth="3" strokeLinecap="round" strokeDasharray="6 6"
                    initial={{ pathLength: 0 }} animate={{ pathLength: 1 }} transition={{ duration: 1.2 }} />
                ))}
                {l.marks.map((m, i) => (
                  <g key={i}>
                    <motion.circle cx={m.x} cy={m.y} fill={l.color} fillOpacity={0.25}
                      animate={{ r: [4, 14, 4] }} transition={{ duration: 2.4, repeat: Infinity, delay: i * 0.3 }} />
                    <circle cx={m.x} cy={m.y} r={3.5} fill={l.color} />
                  </g>
                ))}
              </motion.g>
            ))}
          </AnimatePresence>

          {CITIES.map(c => (
            <g key={c.name}>
              {!c.main && <circle cx={c.x} cy={c.y} r={2} fill="#E5E7EB" />}
              <text x={c.x + (c.name === 'Maiquetía' ? -8 : 8)} y={c.y + (c.name === 'Maiquetía' ? -8 : 16)} textAnchor={c.name === 'Maiquetía' ? 'end' : 'start'}
                fill={c.main ? '#FFFFFF' : '#9CA3AF'} fontSize={c.main ? 15 : 11} fontWeight={c.main ? 800 : 500} fontFamily="Inter, sans-serif">{c.name}</text>
            </g>
          ))}
          <text x={360} y={360} fill="#4B5563" fontSize="13" fontFamily="Inter, sans-serif" letterSpacing="6">VENEZUELA</text>
        </svg>
      </div>

      {/* Layer controls */}
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-sky-400">Intelligence layers · tap to toggle</p>
        <div className="mt-4 grid grid-cols-2 sm:grid-cols-3 gap-2">
          {LAYERS.map(l => {
            const on = active.includes(l.id);
            const Icon = l.icon;
            return (
              <motion.button key={l.id} type="button" onClick={() => toggle(l.id)} aria-pressed={on} whileTap={{ scale: 0.96 }}
                className={`flex items-center gap-2 rounded-xl border px-3 py-2.5 text-left text-xs font-black tracking-wider transition ${on ? 'bg-white/10 text-white' : 'bg-white/[0.03] text-gray-500 border-white/5'}`}
                style={on ? { borderColor: `${l.color}99`, boxShadow: `0 0 18px ${l.color}33` } : undefined}>
                <Icon className="w-4 h-4 shrink-0" style={{ color: on ? l.color : undefined }} />{l.label}
              </motion.button>
            );
          })}
        </div>
        <AnimatePresence mode="wait">
          <motion.div key={info.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }}
            className="mt-5 rounded-2xl backdrop-blur-xl bg-white/5 border border-white/5 p-5">
            <p className="text-sm font-black" style={{ color: info.color }}>{info.label} · <span className="text-white">{info.full}</span></p>
            <p className="mt-2 text-sm text-gray-400">{info.body}</p>
          </motion.div>
        </AnimatePresence>
        <ul className="mt-5 grid gap-2 text-sm text-gray-300">
          {LAYERS.map(l => (
            <li key={l.id} className="flex gap-2"><span className="font-black w-16 shrink-0" style={{ color: l.color }}>{l.label}</span><span className="text-gray-400">{l.full}</span></li>
          ))}
        </ul>
      </div>
    </div>
  );
}
