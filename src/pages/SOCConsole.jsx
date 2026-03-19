import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Shield, AlertTriangle, CheckCircle, Clock, Eye, Activity,
  User, Search, Filter, ChevronRight, Zap, Network, TrendingUp,
  MessageSquare, X, RefreshCw
} from 'lucide-react';
import {
  AreaChart, Area, LineChart, Line, XAxis, YAxis, CartesianGrid,
  Tooltip, ResponsiveContainer, BarChart, Bar
} from 'recharts';
import { VESSELS } from '../data/vessels';
import { useToast } from '../components/Toast';

const INCIDENTS = [
  { id: 'INC-0091', vessel: VESSELS[2], title: 'Cyber intrusion on ECDIS system', severity: 'critical', status: 'open', assignee: 'A. Chen', created: '2h ago', ttd: '14m', source: 'Edge Detection', mitre: 'T1190 — Exploit Public-Facing App' },
  { id: 'INC-0090', vessel: VESSELS[6], title: 'Fuel sensor data tampering detected', severity: 'critical', status: 'investigating', assignee: 'B. Patel', created: '3h ago', ttd: '22m', source: 'Anomaly Engine', mitre: 'T1565 — Data Manipulation' },
  { id: 'INC-0089', vessel: VESSELS[1], title: 'AIS signal anomaly — possible spoofing', severity: 'warning', status: 'investigating', assignee: 'C. Müller', created: '5h ago', ttd: '8m', source: 'Edge Detection', mitre: 'T1565.002 — Transmitted Data Manipulation' },
  { id: 'INC-0088', vessel: VESSELS[4], title: 'Unauthorised remote access attempt', severity: 'warning', status: 'contained', assignee: 'D. Rivera', created: '8h ago', ttd: '11m', source: 'UEBA', mitre: 'T1133 — External Remote Services' },
  { id: 'INC-0087', vessel: VESSELS[0], title: 'Malware signature on crew USB device', severity: 'warning', status: 'resolved', assignee: 'A. Chen', created: '1d ago', ttd: '19m', source: 'EDR Feed', mitre: 'T1091 — Replication Through Removable Media' },
  { id: 'INC-0086', vessel: VESSELS[3], title: 'VLAN boundary crossing — OT network', severity: 'critical', status: 'resolved', assignee: 'B. Patel', created: '1d ago', ttd: '6m', source: 'SPAN/TAP', mitre: 'T1021 — Remote Services' },
];

const UEBA_SIGNALS = [
  { user: 'Chief Engineer — Kronos', risk: 94, event: 'Accessing ECDIS configuration outside watch hours', time: '02:14', flag: 'Insider Risk' },
  { user: 'Deck Officer — Neptune', risk: 81, event: 'Multiple failed login attempts on Bridge systems', time: '14:37', flag: 'Brute Force' },
  { user: 'IT Admin — Triton', risk: 67, event: 'Bulk export of AIS log archive', time: '10:02', flag: 'Data Exfiltration' },
  { user: 'Cadet — Hermes', risk: 52, event: 'Installed unauthorized software', time: '16:45', flag: 'Policy Violation' },
];

const riskTrend = [
  { time: '00:00', risk: 42 },
  { time: '04:00', risk: 38 },
  { time: '08:00', risk: 61 },
  { time: '12:00', risk: 79 },
  { time: '16:00', risk: 85 },
  { time: '20:00', risk: 71 },
  { time: '24:00', risk: 68 },
];

const alertsByType = [
  { type: 'ECDIS', count: 14 },
  { type: 'AIS', count: 9 },
  { type: 'OT/ICS', count: 7 },
  { type: 'Network', count: 12 },
  { type: 'UEBA', count: 6 },
  { type: 'EDR', count: 4 },
];

const sevColor = (s) =>
  s === 'critical' ? 'text-red-400 bg-red-400/10 border-red-400/30'
    : s === 'warning' ? 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30'
    : 'text-green-400 bg-green-400/10 border-green-400/30';

const statusColor = (s) =>
  s === 'open' ? 'text-red-400 bg-red-400/10 border-red-400/30'
    : s === 'investigating' ? 'text-orange-400 bg-orange-400/10 border-orange-400/30'
    : s === 'contained' ? 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30'
    : 'text-green-400 bg-green-400/10 border-green-400/30';

const riskBand = (r) => r >= 80 ? 'text-red-400' : r >= 60 ? 'text-orange-400' : r >= 40 ? 'text-yellow-400' : 'text-green-400';

export default function SOCConsole() {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [selectedInc, setSelectedInc] = useState(null);
  const [search, setSearch] = useState('');
  const [filterSev, setFilterSev] = useState('all');

  const open = INCIDENTS.filter(i => i.status === 'open' || i.status === 'investigating').length;
  const criticals = INCIDENTS.filter(i => i.severity === 'critical' && i.status !== 'resolved').length;
  const avgTtd = '13m';
  const riskScore = 71;

  const kpis = [
    { label: 'Open Incidents', value: open, sub: `${criticals} critical`, color: 'text-red-400', bg: 'bg-red-400/10 border-red-400/30' },
    { label: 'Fleet Risk Score', value: riskScore, sub: 'Aggregated — High', color: 'text-orange-400', bg: 'bg-orange-400/10 border-orange-400/30' },
    { label: 'Avg Time to Detect', value: avgTtd, sub: 'Last 24h', color: 'text-cyan-400', bg: 'bg-cyan-400/10 border-cyan-400/30' },
    { label: 'UEBA Signals', value: UEBA_SIGNALS.length, sub: 'Behavioural anomalies', color: 'text-purple-400', bg: 'bg-purple-400/10 border-purple-400/30' },
  ];

  const filtered = INCIDENTS.filter(inc => {
    const matchSearch = search === '' || inc.title.toLowerCase().includes(search.toLowerCase()) || inc.vessel.name.toLowerCase().includes(search.toLowerCase());
    const matchSev = filterSev === 'all' || inc.severity === filterSev;
    return matchSearch && matchSev;
  });

  return (
    <div className="p-6 space-y-6 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">SOC Analyst Console</h1>
          <p className="text-slate-400 text-sm mt-0.5">Real-time threat detection · incident triage · UEBA · risk scoring</p>
        </div>
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            Live · {new Date().toLocaleTimeString()}
          </div>
          <button
            onClick={() => { addToast('Threat intelligence feeds refreshed', 'success'); }}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg text-sm cursor-pointer transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Refresh
          </button>
          <button
            onClick={() => navigate('/incidents')}
            className="px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-slate-900 font-semibold rounded-lg text-sm cursor-pointer transition-colors"
          >
            Case Management
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k, i) => (
          <div key={i} onClick={() => addToast(`${k.label}: ${k.value} — ${k.sub}`, 'info')} className={`${k.bg} border rounded-xl p-4 cursor-pointer hover:scale-105 transition-transform`}>
            <p className={`${k.color} text-3xl font-bold`}>{k.value}</p>
            <p className="text-white text-sm font-medium mt-1">{k.label}</p>
            <p className="text-slate-400 text-xs mt-0.5">{k.sub}</p>
          </div>
        ))}
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-700">
            <TrendingUp className="w-4 h-4 text-red-400" />
            <div>
              <p className="text-white font-semibold text-sm">Fleet Risk Score Trend</p>
              <p className="text-slate-500 text-xs">Aggregated risk scoring (24h)</p>
            </div>
          </div>
          <div className="p-4" style={{ height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={riskTrend}>
                <defs>
                  <linearGradient id="riskGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#f87171" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#f87171" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="time" tick={{ fill: '#64748b', fontSize: 11 }} />
                <YAxis domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 11 }} />
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9' }} />
                <Area type="monotone" dataKey="risk" stroke="#f87171" strokeWidth={2} fill="url(#riskGrad)" name="Risk Score" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-700">
            <Activity className="w-4 h-4 text-orange-400" />
            <div>
              <p className="text-white font-semibold text-sm">Alerts by Source Type</p>
              <p className="text-slate-500 text-xs">Detection & correlation engine feed</p>
            </div>
          </div>
          <div className="p-4" style={{ height: 220 }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={alertsByType}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="type" tick={{ fill: '#64748b', fontSize: 11 }} />
                <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
                <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9' }} />
                <Bar dataKey="count" fill="#fb923c" radius={[3, 3, 0, 0]} name="Alerts" />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Incident Queue */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-700 flex items-center justify-between gap-3 flex-wrap">
          <div className="flex items-center gap-2">
            <Shield className="w-4 h-4 text-cyan-400" />
            <p className="text-white font-semibold text-sm">Incident Queue</p>
            <span className="text-xs text-slate-500">({filtered.length} incidents)</span>
          </div>
          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search incidents…"
                value={search}
                onChange={e => setSearch(e.target.value)}
                className="bg-slate-700 border border-slate-600 text-slate-200 text-xs rounded-lg pl-8 pr-3 py-1.5 w-44 focus:outline-none focus:border-cyan-500"
              />
            </div>
            <select
              value={filterSev}
              onChange={e => setFilterSev(e.target.value)}
              className="bg-slate-700 border border-slate-600 text-slate-200 text-xs rounded-lg px-2 py-1.5 cursor-pointer focus:outline-none focus:border-cyan-500"
            >
              <option value="all">All Severities</option>
              <option value="critical">Critical</option>
              <option value="warning">Warning</option>
            </select>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700">
                {['ID', 'Vessel', 'Title', 'Severity', 'Status', 'Assignee', 'TTD', 'Source', 'Created'].map(h => (
                  <th key={h} className="text-left text-slate-400 text-xs font-medium px-4 py-2">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(inc => (
                <tr
                  key={inc.id}
                  onClick={() => setSelectedInc(selectedInc?.id === inc.id ? null : inc)}
                  className="border-b border-slate-700/50 hover:bg-slate-700/40 cursor-pointer transition-colors"
                >
                  <td className="px-4 py-2.5 text-cyan-400 font-mono text-xs">{inc.id}</td>
                  <td className="px-4 py-2.5 text-slate-300 text-xs">{inc.vessel.name}</td>
                  <td className="px-4 py-2.5 text-white font-medium text-xs max-w-xs truncate">{inc.title}</td>
                  <td className="px-4 py-2.5">
                    <span className={`px-2 py-0.5 rounded-full text-xs border font-medium ${sevColor(inc.severity)}`}>{inc.severity}</span>
                  </td>
                  <td className="px-4 py-2.5">
                    <span className={`px-2 py-0.5 rounded-full text-xs border font-medium ${statusColor(inc.status)}`}>{inc.status}</span>
                  </td>
                  <td className="px-4 py-2.5 text-slate-400 text-xs">{inc.assignee}</td>
                  <td className="px-4 py-2.5 text-slate-300 text-xs">{inc.ttd}</td>
                  <td className="px-4 py-2.5 text-slate-400 text-xs">{inc.source}</td>
                  <td className="px-4 py-2.5 text-slate-500 text-xs">{inc.created}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {selectedInc && (
          <div className="border-t border-slate-700 p-4 bg-slate-700/30">
            <div className="flex items-start justify-between mb-3">
              <div>
                <p className="text-white font-semibold">{selectedInc.id} — {selectedInc.title}</p>
                <p className="text-slate-400 text-xs mt-0.5">{selectedInc.vessel.name} · {selectedInc.vessel.type}</p>
              </div>
              <button onClick={() => setSelectedInc(null)} className="text-slate-500 hover:text-white cursor-pointer">
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
              <div><p className="text-slate-500">MITRE ATT&CK</p><p className="text-cyan-300 mt-0.5">{selectedInc.mitre}</p></div>
              <div><p className="text-slate-500">Source</p><p className="text-slate-200 mt-0.5">{selectedInc.source}</p></div>
              <div><p className="text-slate-500">Assignee</p><p className="text-slate-200 mt-0.5">{selectedInc.assignee}</p></div>
              <div>
                <p className="text-slate-500">Actions</p>
                <div className="flex gap-2 mt-1">
                  <button onClick={() => { addToast(`${selectedInc.id} escalated to Tier 2`, 'warning'); setSelectedInc(null); }} className="px-2 py-1 bg-red-500/20 border border-red-500/30 text-red-400 rounded text-xs cursor-pointer hover:bg-red-500/30">Escalate</button>
                  <button onClick={() => { addToast(`${selectedInc.id} marked as contained`, 'success'); setSelectedInc(null); }} className="px-2 py-1 bg-green-500/20 border border-green-500/30 text-green-400 rounded text-xs cursor-pointer hover:bg-green-500/30">Contain</button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* UEBA */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-700 flex items-center gap-2">
          <User className="w-4 h-4 text-purple-400" />
          <p className="text-white font-semibold text-sm">Behavior / Insider-Risk Analytics (UEBA)</p>
        </div>
        <div className="divide-y divide-slate-700">
          {UEBA_SIGNALS.map((sig, i) => (
            <div key={i} onClick={() => addToast(`UEBA: ${sig.user} — Risk ${sig.risk}/100 — ${sig.event}`, 'warning')} className="px-4 py-3 flex items-center gap-4 cursor-pointer hover:bg-slate-700/40 transition-colors">
              <div className="flex-1 min-w-0">
                <p className="text-white text-sm font-medium truncate">{sig.user}</p>
                <p className="text-slate-400 text-xs mt-0.5 truncate">{sig.event}</p>
              </div>
              <span className="text-slate-500 text-xs shrink-0">{sig.time}</span>
              <span className="text-xs px-2 py-0.5 rounded-full border bg-purple-400/10 border-purple-400/30 text-purple-300 shrink-0">{sig.flag}</span>
              <div className="flex items-center gap-1.5 shrink-0">
                <div className="w-16 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                  <div className={`h-full rounded-full ${sig.risk >= 80 ? 'bg-red-400' : sig.risk >= 60 ? 'bg-orange-400' : 'bg-yellow-400'}`} style={{ width: `${sig.risk}%` }} />
                </div>
                <span className={`text-xs font-bold ${riskBand(sig.risk)}`}>{sig.risk}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
