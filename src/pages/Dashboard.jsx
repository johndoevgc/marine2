import { useState, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { Ship, AlertTriangle, ShieldCheck, Zap, Bug, Plus, Minus, Crosshair, RefreshCw, Wind, Thermometer, Waves, Eye, Layers } from 'lucide-react';
import { VESSELS } from '../data/vessels';
import VesselModal from '../components/VesselModal';
import { useToast } from '../components/Toast';

const statusColor = (s) => s === 'secure' ? '#4ade80' : s === 'warning' ? '#facc15' : '#f87171';
const statusText = (s) => s === 'secure' ? 'text-green-400' : s === 'warning' ? 'text-yellow-400' : 'text-red-400';
const statusBadge = (s) => s === 'secure' ? 'bg-green-400/10 text-green-400 border-green-400/30' : s === 'warning' ? 'bg-yellow-400/10 text-yellow-400 border-yellow-400/30' : 'bg-red-400/10 text-red-400 border-red-400/30';

// Map: lat 30-65, lng -15 to 30 → percentage positions
function vesselToXY(lat, lng) {
  const x = ((lng + 15) / 45) * 100;
  const y = ((65 - lat) / 35) * 100;
  return { x: Math.max(2, Math.min(98, x)), y: Math.max(2, Math.min(98, y)) };
}

const ALERTS = [
  { id: 1, vessel: VESSELS[2], type: 'critical', msg: 'Cyber intrusion detected on ECDIS system' },
  { id: 2, vessel: VESSELS[1], type: 'warning', msg: 'AIS signal anomaly — possible spoofing' },
  { id: 3, vessel: VESSELS[6], type: 'critical', msg: 'Fuel system malfunction — low reserves' },
];

const WEATHER = [
  { icon: <Wind className="w-5 h-5" />, label: 'Wind Speed', value: '24 kn', sub: 'NW Gale Warning', color: 'text-blue-400' },
  { icon: <Thermometer className="w-5 h-5" />, label: 'Sea Temp', value: '14°C', sub: 'Atlantic N', color: 'text-orange-400' },
  { icon: <Waves className="w-5 h-5" />, label: 'Wave Height', value: '3.2 m', sub: 'Moderate swell', color: 'text-cyan-400' },
  { icon: <Eye className="w-5 h-5" />, label: 'Visibility', value: '8 nm', sub: 'Good', color: 'text-purple-400' },
];

const WEATHER_MINI = [
  { label: 'Pressure', value: '1013 hPa' },
  { label: 'Humidity', value: '78%' },
  { label: 'Cloud Cover', value: '65%' },
  { label: 'UV Index', value: '3 — Moderate' },
];

export default function Dashboard() {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [selectedVessel, setSelectedVessel] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [activeLayer, setActiveLayer] = useState('AIS');
  const alertRef = useRef(null);

  const secure = VESSELS.filter(v => v.status === 'secure').length;
  const warnings = VESSELS.filter(v => v.status === 'warning').length;
  const criticals = VESSELS.filter(v => v.status === 'critical').length;
  const avgSpeed = (VESSELS.reduce((a, v) => a + v.speed, 0) / VESSELS.length).toFixed(1);
  const avgCompliance = Math.round(VESSELS.reduce((a, v) => a + v.compliance, 0) / VESSELS.length);

  const kpis = [
    { icon: <Ship className="w-6 h-6" />, label: 'Total Vessels', value: VESSELS.length, sub: `${secure} secure`, color: 'text-cyan-400', bg: 'bg-cyan-400/10 border-cyan-400/30', nav: '/live-tracking' },
    { icon: <AlertTriangle className="w-6 h-6" />, label: 'Active Alerts', value: warnings + criticals, sub: `${criticals} critical`, color: 'text-red-400', bg: 'bg-red-400/10 border-red-400/30', nav: null, ref: alertRef },
    { icon: <ShieldCheck className="w-6 h-6" />, label: 'Compliance Rate', value: `${avgCompliance}%`, sub: 'Fleet average', color: 'text-green-400', bg: 'bg-green-400/10 border-green-400/30', nav: '/compliance' },
    { icon: <Zap className="w-6 h-6" />, label: 'Avg Speed', value: `${avgSpeed} kn`, sub: 'Fleet average', color: 'text-purple-400', bg: 'bg-purple-400/10 border-purple-400/30', nav: '/analytics' },
    { icon: <Bug className="w-6 h-6" />, label: 'Cyber Threats', value: 7, sub: '3 critical today', color: 'text-orange-400', bg: 'bg-orange-400/10 border-orange-400/30', nav: '/compliance' },
  ];

  const handleKpi = (kpi) => {
    if (kpi.nav) navigate(kpi.nav);
    else alertRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="p-6 space-y-6 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Fleet Dashboard</h1>
          <p className="text-slate-400 text-sm mt-0.5">Real-time cyber security monitoring across your fleet</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
          Live · {new Date().toLocaleTimeString()}
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {kpis.map((k, i) => (
          <div key={i} onClick={() => handleKpi(k)} className={`${k.bg} border rounded-xl p-4 cursor-pointer hover:scale-105 transition-transform`}>
            <div className={`${k.color} mb-3`}>{k.icon}</div>
            <p className={`${k.color} text-2xl font-bold`}>{k.value}</p>
            <p className="text-white text-sm font-medium mt-0.5">{k.label}</p>
            <p className="text-slate-400 text-xs mt-0.5">{k.sub}</p>
          </div>
        ))}
      </div>

      {/* Map + Alerts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Fleet Map */}
        <div className="lg:col-span-2 bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
          <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700">
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse" />
              <span className="text-white font-semibold text-sm">Fleet Map — Live</span>
            </div>
            <div className="flex items-center gap-1">
              {['AIS', 'RADAR', 'SAT'].map(l => (
                <button key={l} onClick={() => { setActiveLayer(l); addToast(`Switched to ${l} layer`, 'info'); }}
                  className={`px-2 py-1 rounded text-xs cursor-pointer transition-colors ${activeLayer === l ? 'bg-cyan-500 text-slate-900 font-semibold' : 'bg-slate-700 text-slate-400 hover:text-white'}`}>
                  {l}
                </button>
              ))}
            </div>
          </div>

          {/* Map SVG */}
          <div className="relative" style={{ height: 340 }}>
            <svg width="100%" height="100%" className="absolute inset-0" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #0c1a35 50%, #0a1628 100%)' }}>
              {/* Grid */}
              {[...Array(8)].map((_, i) => (
                <g key={i}>
                  <line x1={`${i * 14.28}%`} y1="0" x2={`${i * 14.28}%`} y2="100%" stroke="#1e293b" strokeWidth="1" />
                  <line x1="0" y1={`${i * 14.28}%`} x2="100%" y2={`${i * 14.28}%`} stroke="#1e293b" strokeWidth="1" />
                </g>
              ))}
              {/* Landmass silhouettes */}
              <ellipse cx="22%" cy="35%" rx="8%" ry="12%" fill="#1e2d3d" opacity="0.7" />
              <ellipse cx="55%" cy="50%" rx="12%" ry="8%" fill="#1e2d3d" opacity="0.7" />
              <ellipse cx="75%" cy="30%" rx="6%" ry="10%" fill="#1e2d3d" opacity="0.7" />
              <ellipse cx="12%" cy="20%" rx="5%" ry="7%" fill="#1e2d3d" opacity="0.6" />
              {/* Vessel dots */}
              {VESSELS.map(v => {
                const { x, y } = vesselToXY(v.lat, v.lng);
                const col = statusColor(v.status);
                return (
                  <g key={v.id} onClick={() => setSelectedVessel(v)} className="cursor-pointer" style={{ transform: `scale(${zoom})`, transformOrigin: `${x}% ${y}%` }}>
                    <circle cx={`${x}%`} cy={`${y}%`} r="10" fill={col} opacity="0.15" />
                    <circle cx={`${x}%`} cy={`${y}%`} r="5" fill={col} opacity="0.9" />
                    <circle cx={`${x}%`} cy={`${y}%`} r="5" fill="none" stroke={col} strokeWidth="1.5" opacity="0.6">
                      <animate attributeName="r" values="5;12;5" dur="2s" repeatCount="indefinite" />
                      <animate attributeName="opacity" values="0.6;0;0.6" dur="2s" repeatCount="indefinite" />
                    </circle>
                    <text x={`${x}%`} y={`${y + 5}%`} textAnchor="middle" fontSize="8" fill="#94a3b8" dy="10">{v.name.replace('VGC ', '')}</text>
                  </g>
                );
              })}
            </svg>

            {/* Map Controls */}
            <div className="absolute top-3 right-3 flex flex-col gap-1">
              {[
                { icon: <Plus className="w-3.5 h-3.5" />, action: () => setZoom(z => Math.min(z + 0.2, 2)) },
                { icon: <Minus className="w-3.5 h-3.5" />, action: () => setZoom(z => Math.max(z - 0.2, 0.5)) },
                { icon: <Crosshair className="w-3.5 h-3.5" />, action: () => { setZoom(1); addToast('Map centred', 'info'); } },
                { icon: <RefreshCw className="w-3.5 h-3.5" />, action: () => addToast('AIS data refreshed', 'success') },
              ].map((ctrl, i) => (
                <button key={i} onClick={ctrl.action} className="w-7 h-7 bg-slate-800/90 border border-slate-600 rounded text-slate-300 hover:text-cyan-400 hover:border-cyan-500/50 flex items-center justify-center cursor-pointer">
                  {ctrl.icon}
                </button>
              ))}
            </div>

            {/* Legend */}
            <div className="absolute bottom-3 left-3 bg-slate-900/80 border border-slate-700 rounded-lg px-3 py-2 flex items-center gap-3">
              {[['secure', '#4ade80', 'Secure'], ['warning', '#facc15', 'Warning'], ['critical', '#f87171', 'Critical']].map(([s, c, l]) => (
                <button key={s} onClick={() => addToast(`Filtering: ${l} vessels`, 'info')} className="flex items-center gap-1.5 cursor-pointer hover:opacity-80">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ background: c }} />
                  <span className="text-xs text-slate-300">{l}</span>
                </button>
              ))}
            </div>
          </div>
        </div>

        {/* Alerts Panel */}
        <div ref={alertRef} className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-700 flex items-center justify-between">
            <button onClick={() => alertRef.current?.scrollIntoView({ behavior: 'smooth' })} className="text-white font-semibold text-sm cursor-pointer hover:text-cyan-400">
              Alerts
            </button>
            <span className="bg-red-500/20 text-red-400 text-xs px-2 py-0.5 rounded-full border border-red-500/30 font-semibold">{ALERTS.length} Active</span>
          </div>
          <div className="p-3 space-y-2">
            {ALERTS.map(a => (
              <div key={a.id} onClick={() => setSelectedVessel(a.vessel)} className={`p-3 rounded-xl border cursor-pointer hover:scale-105 transition-transform ${a.type === 'critical' ? 'bg-red-400/5 border-red-400/20' : 'bg-yellow-400/5 border-yellow-400/20'}`}>
                <div className="flex items-center gap-2 mb-1">
                  <AlertTriangle className={`w-3.5 h-3.5 ${a.type === 'critical' ? 'text-red-400' : 'text-yellow-400'}`} />
                  <span className={`text-xs font-semibold uppercase ${a.type === 'critical' ? 'text-red-400' : 'text-yellow-400'}`}>{a.type}</span>
                </div>
                <p className="text-slate-200 text-sm font-medium">{a.vessel.name}</p>
                <p className="text-slate-400 text-xs mt-0.5 leading-snug">{a.msg}</p>
              </div>
            ))}
            <div className="mt-2 pt-2 border-t border-slate-700 space-y-1">
              <p className="text-slate-500 text-xs text-center">System Status</p>
              {['Firewall', 'IDS/IPS', 'Encryption'].map((s, i) => (
                <div key={s} className="flex items-center justify-between text-xs">
                  <span className="text-slate-400">{s}</span>
                  <span className={i === 0 ? 'text-green-400' : i === 1 ? 'text-green-400' : 'text-yellow-400'}>{i === 2 ? 'Partial' : 'Active'}</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Weather + Fleet Table */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Weather */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-700">
            <button onClick={() => navigate('/live-tracking')} className="text-white font-semibold text-sm cursor-pointer hover:text-cyan-400">
              Weather Conditions
            </button>
          </div>
          <div className="p-3 grid grid-cols-2 gap-2">
            {WEATHER.map((w, i) => (
              <div key={i} onClick={() => addToast(`AI Weather Analysis: ${w.label} is ${w.value} — ${w.sub}`, 'info')} className="bg-slate-700/50 rounded-xl p-3 cursor-pointer hover:bg-slate-700 transition-colors">
                <div className={`${w.color} mb-1.5`}>{w.icon}</div>
                <p className="text-white font-bold text-base">{w.value}</p>
                <p className="text-slate-400 text-xs">{w.label}</p>
                <p className="text-slate-500 text-xs">{w.sub}</p>
              </div>
            ))}
          </div>
          <div className="px-3 pb-3 grid grid-cols-2 gap-x-4 gap-y-1">
            {WEATHER_MINI.map((m, i) => (
              <div key={i} onClick={() => addToast(`${m.label}: ${m.value}`, 'info')} className="flex justify-between text-xs cursor-pointer hover:text-cyan-400 py-0.5">
                <span className="text-slate-400">{m.label}</span>
                <span className="text-slate-300">{m.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Fleet Table */}
        <div className="lg:col-span-2 bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-700">
            <button onClick={() => navigate('/live-tracking')} className="text-white font-semibold text-sm cursor-pointer hover:text-cyan-400">
              Fleet Overview
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-700">
                  {['Vessel', 'Type', 'Status', 'Speed', 'Compliance', 'ETA'].map(h => (
                    <th key={h} className="text-left text-slate-400 text-xs font-medium px-4 py-2">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {VESSELS.map(v => (
                  <tr key={v.id} onClick={() => setSelectedVessel(v)} className="border-b border-slate-700/50 hover:bg-slate-700/40 cursor-pointer transition-colors">
                    <td className="px-4 py-2.5 text-white font-medium">{v.name}</td>
                    <td className="px-4 py-2.5 text-slate-400">{v.type}</td>
                    <td className="px-4 py-2.5">
                      <span className={`px-2 py-0.5 rounded-full text-xs border font-medium ${statusBadge(v.status)}`}>
                        {v.status}
                      </span>
                    </td>
                    <td className="px-4 py-2.5 text-slate-300">{v.speed} kn</td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-slate-600 rounded-full overflow-hidden w-16">
                          <div className={`h-full rounded-full ${v.compliance >= 80 ? 'bg-green-400' : v.compliance >= 60 ? 'bg-yellow-400' : 'bg-red-400'}`} style={{ width: `${v.compliance}%` }} />
                        </div>
                        <span className={`text-xs ${v.compliance >= 80 ? 'text-green-400' : v.compliance >= 60 ? 'text-yellow-400' : 'text-red-400'}`}>{v.compliance}%</span>
                      </div>
                    </td>
                    <td className="px-4 py-2.5 text-slate-400 text-xs">{v.eta.split(' ')[0]}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      <VesselModal vessel={selectedVessel} onClose={() => setSelectedVessel(null)} />
    </div>
  );
}
