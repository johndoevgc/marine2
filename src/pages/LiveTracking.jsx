import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Radar, Database, Activity, Fuel, Plus, Minus, Crosshair, RefreshCw } from 'lucide-react';
import { LineChart, Line, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { VESSELS } from '../data/vessels';
import VesselModal from '../components/VesselModal';
import { useToast } from '../components/Toast';

const statusColor = (s) => s === 'secure' ? '#4ade80' : s === 'warning' ? '#facc15' : '#f87171';

function vesselToXY(lat, lng) {
  const x = ((lng + 15) / 45) * 100;
  const y = ((65 - lat) / 35) * 100;
  return { x: Math.max(2, Math.min(98, x)), y: Math.max(2, Math.min(98, y)) };
}

const speedData = VESSELS.map(v => ({ name: v.name.replace('VGC ', ''), speed: v.speed, fuel: v.fuel }));

const timelineData = [
  { t: '00:00', threats: 2, alerts: 1 },
  { t: '04:00', threats: 3, alerts: 2 },
  { t: '08:00', threats: 5, alerts: 3 },
  { t: '12:00', threats: 4, alerts: 2 },
  { t: '16:00', threats: 7, alerts: 4 },
  { t: '20:00', threats: 6, alerts: 3 },
  { t: '24:00', threats: 4, alerts: 2 },
];

const AIS_STATS = [
  { label: 'AIS Messages / hr', value: '14,230' },
  { label: 'Signal Strength', value: '98%' },
  { label: 'Last Sync', value: '0:12 ago' },
  { label: 'Active Transponders', value: '8 / 8' },
  { label: 'Spoofing Alerts', value: '1' },
  { label: 'Data Integrity', value: '99.7%' },
];

export default function LiveTracking() {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [selectedVessel, setSelectedVessel] = useState(null);
  const [zoom, setZoom] = useState(1);
  const [activeLayer, setActiveLayer] = useState('AIS');

  return (
    <div className="p-6 space-y-6 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Live Fleet Tracking</h1>
          <p className="text-slate-400 text-sm mt-0.5">Real-time vessel positions, AIS data and GPS feeds</p>
        </div>
        <div className="flex items-center gap-2 text-xs text-slate-400">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
          AIS Live · {new Date().toLocaleTimeString()}
        </div>
      </div>

      {/* Full Map */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700">
          <div className="flex items-center gap-2">
            <Radar className="w-4 h-4 text-cyan-400" />
            <span className="text-white font-semibold text-sm">Live Fleet Positions</span>
            <span className="text-xs text-slate-400">— {VESSELS.length} vessels tracked</span>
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

        <div className="relative" style={{ height: 420 }}>
          <svg width="100%" height="100%" className="absolute inset-0" style={{ background: 'linear-gradient(135deg, #0f172a 0%, #0c1a35 50%, #0a1628 100%)' }}>
            {[...Array(10)].map((_, i) => (
              <g key={i}>
                <line x1={`${i * 11}%`} y1="0" x2={`${i * 11}%`} y2="100%" stroke="#1e293b" strokeWidth="1" />
                <line x1="0" y1={`${i * 11}%`} x2="100%" y2={`${i * 11}%`} stroke="#1e293b" strokeWidth="1" />
              </g>
            ))}
            <ellipse cx="22%" cy="35%" rx="8%" ry="12%" fill="#1e2d3d" opacity="0.7" />
            <ellipse cx="55%" cy="50%" rx="12%" ry="8%" fill="#1e2d3d" opacity="0.7" />
            <ellipse cx="75%" cy="30%" rx="6%" ry="10%" fill="#1e2d3d" opacity="0.7" />
            <ellipse cx="12%" cy="20%" rx="5%" ry="7%" fill="#1e2d3d" opacity="0.6" />
            {/* Route lines */}
            {VESSELS.map((v, i) => {
              const { x, y } = vesselToXY(v.lat, v.lng);
              const next = VESSELS[(i + 1) % VESSELS.length];
              const { x: nx, y: ny } = vesselToXY(next.lat, next.lng);
              return <line key={v.id} x1={`${x}%`} y1={`${y}%`} x2={`${nx}%`} y2={`${ny}%`} stroke="#334155" strokeWidth="0.5" strokeDasharray="4 4" />;
            })}
            {VESSELS.map(v => {
              const { x, y } = vesselToXY(v.lat, v.lng);
              const col = statusColor(v.status);
              return (
                <g key={v.id} onClick={() => setSelectedVessel(v)} className="cursor-pointer">
                  <circle cx={`${x}%`} cy={`${y}%`} r="12" fill={col} opacity="0.1" />
                  <circle cx={`${x}%`} cy={`${y}%`} r="6" fill={col} opacity="0.95" />
                  <circle cx={`${x}%`} cy={`${y}%`} r="6" fill="none" stroke={col} strokeWidth="2" opacity="0.5">
                    <animate attributeName="r" values="6;16;6" dur="2.5s" repeatCount="indefinite" />
                    <animate attributeName="opacity" values="0.5;0;0.5" dur="2.5s" repeatCount="indefinite" />
                  </circle>
                  <text x={`${x}%`} y={`${y}%`} textAnchor="middle" fontSize="9" fill="#94a3b8" dy="20">{v.name.replace('VGC ', '')}</text>
                  <text x={`${x}%`} y={`${y}%`} textAnchor="middle" fontSize="7" fill="#64748b" dy="30">{v.speed}kn</text>
                </g>
              );
            })}
          </svg>

          <div className="absolute top-3 right-3 flex flex-col gap-1">
            {[
              { icon: <Plus className="w-3.5 h-3.5" />, action: () => setZoom(z => Math.min(z + 0.2, 2)) },
              { icon: <Minus className="w-3.5 h-3.5" />, action: () => setZoom(z => Math.max(z - 0.2, 0.5)) },
              { icon: <Crosshair className="w-3.5 h-3.5" />, action: () => { setZoom(1); addToast('Map centred', 'info'); } },
              { icon: <RefreshCw className="w-3.5 h-3.5" />, action: () => addToast('Positions refreshed', 'success') },
            ].map((ctrl, i) => (
              <button key={i} onClick={ctrl.action} className="w-7 h-7 bg-slate-800/90 border border-slate-600 rounded text-slate-300 hover:text-cyan-400 hover:border-cyan-500/50 flex items-center justify-center cursor-pointer">
                {ctrl.icon}
              </button>
            ))}
          </div>

          <div className="absolute bottom-3 left-3 bg-slate-900/80 border border-slate-700 rounded-lg px-3 py-2 flex items-center gap-3">
            {[['#4ade80', 'Secure'], ['#facc15', 'Warning'], ['#f87171', 'Critical']].map(([c, l]) => (
              <div key={l} className="flex items-center gap-1.5">
                <div className="w-2.5 h-2.5 rounded-full" style={{ background: c }} />
                <span className="text-xs text-slate-300">{l}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Data Panels */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* GPS Live Feed */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-700">
            <button onClick={() => addToast('Azure SQL Sync: GPS feed active — 8/8 vessels synced', 'success')} className="text-white font-semibold text-sm cursor-pointer hover:text-cyan-400 flex items-center gap-2">
              <Activity className="w-4 h-4 text-cyan-400" />
              GPS Live Feed
            </button>
          </div>
          <div className="p-3 space-y-2">
            {VESSELS.map(v => {
              const col = v.status === 'secure' ? 'text-green-400' : v.status === 'warning' ? 'text-yellow-400' : 'text-red-400';
              return (
                <div key={v.id} onClick={() => setSelectedVessel(v)} className="flex items-center justify-between bg-slate-700/40 rounded-lg px-3 py-2 cursor-pointer hover:bg-slate-700 transition-colors">
                  <div>
                    <p className="text-white text-xs font-medium">{v.name}</p>
                    <p className="text-slate-500 text-xs">{v.position}</p>
                  </div>
                  <div className="text-right">
                    <p className={`${col} text-xs font-semibold`}>{v.speed} kn</p>
                    <p className="text-slate-500 text-xs">{v.heading}°</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* AIS Data */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-700">
            <button onClick={() => addToast('Azure SQL Sync: AIS data stream active — 14,230 msg/hr', 'success')} className="text-white font-semibold text-sm cursor-pointer hover:text-cyan-400 flex items-center gap-2">
              <Database className="w-4 h-4 text-purple-400" />
              AIS Data Stream
            </button>
          </div>
          <div className="p-3 space-y-2">
            <div className="grid grid-cols-2 gap-2 mb-3">
              {AIS_STATS.map((s, i) => (
                <div key={i} onClick={() => addToast(`${s.label}: ${s.value}`, 'info')} className="bg-slate-700/40 rounded-lg px-3 py-2 cursor-pointer hover:bg-slate-700 transition-colors">
                  <p className="text-cyan-400 font-bold text-sm">{s.value}</p>
                  <p className="text-slate-400 text-xs mt-0.5">{s.label}</p>
                </div>
              ))}
            </div>
            <div className="border-t border-slate-700 pt-2 space-y-1.5">
              {VESSELS.slice(0, 4).map(v => (
                <div key={v.id} onClick={() => setSelectedVessel(v)} className="flex items-center justify-between cursor-pointer hover:text-cyan-400 py-0.5">
                  <span className="text-slate-400 text-xs">{v.name}</span>
                  <span className="text-xs text-slate-500">MMSI: 2358{v.id.toString().padStart(2, '0')}1</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Speed Chart */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-700">
            <button onClick={() => setSelectedVessel(VESSELS[0])} className="text-white font-semibold text-sm cursor-pointer hover:text-cyan-400 flex items-center gap-2">
              <Activity className="w-4 h-4 text-green-400" />
              Speed Overview
            </button>
          </div>
          <div className="p-3" style={{ height: 250 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={speedData} margin={{ top: 5, right: 5, bottom: 20, left: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 9 }} angle={-30} textAnchor="end" />
                <YAxis tick={{ fill: '#64748b', fontSize: 10 }} />
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9' }} />
                <Bar dataKey="speed" fill="#22d3ee" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Threat Timeline + Fuel Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-700">
            <span className="text-white font-semibold text-sm">24h Threat Timeline</span>
          </div>
          <div className="p-4" style={{ height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={timelineData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="t" tick={{ fill: '#64748b', fontSize: 10 }} />
                <YAxis tick={{ fill: '#64748b', fontSize: 10 }} />
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9' }} />
                <Line type="monotone" dataKey="threats" stroke="#f87171" strokeWidth={2} dot={false} />
                <Line type="monotone" dataKey="alerts" stroke="#facc15" strokeWidth={2} dot={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-700">
            <button onClick={() => addToast('AI Fuel Analysis: Fleet average 61% — 2 vessels below threshold', 'warning')} className="text-white font-semibold text-sm cursor-pointer hover:text-cyan-400 flex items-center gap-2">
              <Fuel className="w-4 h-4 text-orange-400" />
              Fleet Fuel Levels
            </button>
          </div>
          <div className="p-4" style={{ height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={speedData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="name" tick={{ fill: '#64748b', fontSize: 9 }} angle={-30} textAnchor="end" />
                <YAxis tick={{ fill: '#64748b', fontSize: 10 }} domain={[0, 100]} />
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9' }} />
                <Bar dataKey="fuel" fill="#fb923c" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <VesselModal vessel={selectedVessel} onClose={() => setSelectedVessel(null)} />
    </div>
  );
}
