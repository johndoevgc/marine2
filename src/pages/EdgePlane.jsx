import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Cpu, Radio, HardDrive, Shield, Zap, Activity, Server, Database,
  Wifi, WifiOff, ChevronRight, AlertTriangle, CheckCircle, Clock,
  Network, FileText, Filter, Lock, Eye
} from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, AreaChart, Area } from 'recharts';
import { VESSELS } from '../data/vessels';
import { useToast } from '../components/Toast';

const EDGE_AGENTS = VESSELS.map((v, i) => ({
  vessel: v,
  agentVersion: '2.4.1',
  uptime: ['99.8%', '98.1%', '72.3%', '99.9%', '94.6%', '99.7%', '61.4%', '99.5%'][i],
  bufferUsed: [12, 48, 87, 8, 34, 10, 91, 22][i],
  eventsPerMin: [142, 89, 0, 198, 67, 231, 14, 156][i],
  compressionRatio: [4.2, 3.8, 3.1, 4.7, 3.9, 4.5, 2.8, 4.1][i],
  lastSync: ['2m ago', '5m ago', '47m ago', '1m ago', '12m ago', '2m ago', '3h ago', '3m ago'][i],
  linkBw: ['VSAT 512k', 'VSAT 256k', 'Offline', '4G LTE', 'VSAT 512k', '4G LTE', 'Offline', 'VSAT 256k'][i],
  sensorFeeds: [
    ['SPAN/TAP', 'HOST', 'OT/ICS', 'AIS', 'USER'],
    ['SPAN/TAP', 'HOST', 'AIS'],
    ['HOST', 'OT/ICS'],
    ['SPAN/TAP', 'HOST', 'OT/ICS', 'AIS', 'USER', 'CFG'],
    ['SPAN/TAP', 'HOST', 'AIS', 'USER'],
    ['SPAN/TAP', 'HOST', 'OT/ICS', 'AIS', 'USER', 'CFG'],
    ['HOST', 'OT/ICS'],
    ['SPAN/TAP', 'HOST', 'AIS', 'USER'],
  ][i],
  edgeAlerts: [1, 3, 7, 0, 2, 0, 12, 1][i],
}));

const throughputData = [
  { time: '00:00', events: 8420, compressed: 2010 },
  { time: '04:00', events: 6100, compressed: 1450 },
  { time: '08:00', events: 11200, compressed: 2680 },
  { time: '12:00', events: 14500, compressed: 3450 },
  { time: '16:00', events: 13800, compressed: 3290 },
  { time: '20:00', events: 10900, compressed: 2600 },
  { time: '24:00', events: 9300, compressed: 2220 },
];

const bufferTrend = [
  { time: '00:00', used: 31 },
  { time: '04:00', used: 28 },
  { time: '08:00', used: 35 },
  { time: '12:00', used: 42 },
  { time: '16:00', used: 38 },
  { time: '20:00', used: 33 },
  { time: '24:00', used: 30 },
];

const PIPELINE_STAGES = [
  { key: 'sensor', label: 'Sensor Inputs', icon: <Radio className="w-4 h-4" />, desc: 'SPAN/TAP · HOST · OT/ICS · AIS · USER · CFG', color: 'text-blue-400', border: 'border-blue-400/30', bg: 'bg-blue-400/10' },
  { key: 'agent', label: 'Edge Collector Agent', icon: <Cpu className="w-4 h-4" />, desc: 'Aggregates all sensor feeds', color: 'text-cyan-400', border: 'border-cyan-400/30', bg: 'bg-cyan-400/10' },
  { key: 'parser', label: 'Parser + Normalizer', icon: <FileText className="w-4 h-4" />, desc: 'Schema validation & log normalization', color: 'text-purple-400', border: 'border-purple-400/30', bg: 'bg-purple-400/10' },
  { key: 'compress', label: 'Compression + Dedup', icon: <Filter className="w-4 h-4" />, desc: 'Prioritization & deduplication', color: 'text-orange-400', border: 'border-orange-400/30', bg: 'bg-orange-400/10' },
  { key: 'buffer', label: 'Encrypted Local Buffer', icon: <Lock className="w-4 h-4" />, desc: 'Store-and-forward queue (AES-256)', color: 'text-green-400', border: 'border-green-400/30', bg: 'bg-green-400/10' },
  { key: 'uplink', label: 'Low-BW Uplink', icon: <Wifi className="w-4 h-4" />, desc: 'VSAT / 4G LTE to cloud ingestion', color: 'text-yellow-400', border: 'border-yellow-400/30', bg: 'bg-yellow-400/10' },
];

const EDGE_RULES = [
  { id: 'ER-001', name: 'AIS Signal Anomaly', severity: 'critical', hits: 14, status: 'active', lastHit: '3m ago' },
  { id: 'ER-002', name: 'ECDIS Unauthorized Access', severity: 'critical', hits: 7, status: 'active', lastHit: '47m ago' },
  { id: 'ER-003', name: 'OT Protocol Deviation', severity: 'warning', hits: 31, status: 'active', lastHit: '12m ago' },
  { id: 'ER-004', name: 'Crew USB Mass Storage', severity: 'warning', hits: 9, status: 'active', lastHit: '2h ago' },
  { id: 'ER-005', name: 'Satellite Link Interruption', severity: 'info', hits: 22, status: 'active', lastHit: '18m ago' },
  { id: 'ER-006', name: 'VLAN Boundary Crossing', severity: 'critical', hits: 3, status: 'active', lastHit: '1h ago' },
];

const sevColor = (s) => s === 'critical' ? 'text-red-400 bg-red-400/10 border-red-400/30' : s === 'warning' ? 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30' : 'text-blue-400 bg-blue-400/10 border-blue-400/30';
const agentStatusColor = (a) => {
  if (a.vessel.status === 'critical' || a.bufferUsed > 80) return 'border-red-500/40 bg-red-500/5';
  if (a.vessel.status === 'warning' || a.bufferUsed > 40) return 'border-yellow-500/40 bg-yellow-500/5';
  return 'border-slate-700 bg-slate-800';
};

export default function EdgePlane() {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [selectedAgent, setSelectedAgent] = useState(null);
  const [activeTab, setActiveTab] = useState('agents');

  const onlineAgents = EDGE_AGENTS.filter(a => a.vessel.status !== 'critical' && a.bufferUsed < 90).length;
  const totalAlerts = EDGE_AGENTS.reduce((s, a) => s + a.edgeAlerts, 0);
  const avgBuffer = Math.round(EDGE_AGENTS.reduce((s, a) => s + a.bufferUsed, 0) / EDGE_AGENTS.length);
  const totalEventsMin = EDGE_AGENTS.reduce((s, a) => s + a.eventsPerMin, 0);

  const kpis = [
    { label: 'Edge Agents', value: `${onlineAgents}/${EDGE_AGENTS.length}`, sub: 'Online / Total', color: 'text-cyan-400', bg: 'bg-cyan-400/10 border-cyan-400/30' },
    { label: 'Edge Alerts', value: totalAlerts, sub: 'Pending escalation', color: 'text-red-400', bg: 'bg-red-400/10 border-red-400/30' },
    { label: 'Avg Buffer Used', value: `${avgBuffer}%`, sub: 'Fleet store-and-forward', color: 'text-orange-400', bg: 'bg-orange-400/10 border-orange-400/30' },
    { label: 'Events / Min', value: totalEventsMin.toLocaleString(), sub: 'Aggregated fleet rate', color: 'text-green-400', bg: 'bg-green-400/10 border-green-400/30' },
  ];

  return (
    <div className="p-6 space-y-6 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Vessel Edge Plane</h1>
          <p className="text-slate-400 text-sm mt-0.5">Edge collector agents · local parsing · encrypted store-and-forward · edge detection</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-2 text-xs text-slate-400">
            <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
            Live · {new Date().toLocaleTimeString()}
          </div>
          <button
            onClick={() => { addToast('Policy config pushed to all online agents', 'success'); }}
            className="px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-slate-900 font-semibold rounded-lg text-sm cursor-pointer transition-colors"
          >
            Push Config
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

      {/* Pipeline Architecture */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
        <div className="px-4 py-3 border-b border-slate-700 flex items-center gap-2">
          <Network className="w-4 h-4 text-cyan-400" />
          <p className="text-white font-semibold text-sm">Edge Data Pipeline</p>
          <span className="text-slate-500 text-xs ml-auto">Per-vessel architecture</span>
        </div>
        <div className="p-4 overflow-x-auto">
          <div className="flex items-center gap-2 min-w-max">
            {PIPELINE_STAGES.map((stage, i) => (
              <div key={stage.key} className="flex items-center gap-2">
                <div
                  onClick={() => addToast(`${stage.label}: ${stage.desc}`, 'info')}
                  className={`${stage.bg} ${stage.border} border rounded-xl p-3 w-40 cursor-pointer hover:scale-105 transition-transform`}
                >
                  <div className={`${stage.color} mb-2`}>{stage.icon}</div>
                  <p className="text-white text-xs font-semibold leading-tight">{stage.label}</p>
                  <p className="text-slate-500 text-xs mt-1 leading-tight">{stage.desc}</p>
                </div>
                {i < PIPELINE_STAGES.length - 1 && (
                  <ChevronRight className="w-4 h-4 text-slate-600 shrink-0" />
                )}
              </div>
            ))}
            <div className="flex items-center gap-2">
              <div className="h-px w-6 border-t border-dashed border-slate-600" />
              <div
                onClick={() => navigate('/analytics')}
                className="bg-cyan-400/10 border border-cyan-400/30 rounded-xl p-3 w-40 cursor-pointer hover:scale-105 transition-transform"
              >
                <Server className="w-4 h-4 text-cyan-400 mb-2" />
                <p className="text-white text-xs font-semibold leading-tight">Cloud Ingestion Gateway</p>
                <p className="text-slate-500 text-xs mt-1 leading-tight">Fleet Control Plane</p>
              </div>
            </div>
          </div>
          {/* Detection branch */}
          <div className="mt-3 ml-[11.5rem] flex items-center gap-2">
            <div className="w-px h-4 border-l border-dashed border-slate-600 ml-20" />
          </div>
          <div className="flex items-center gap-2 mt-0 ml-[11.5rem]">
            <div className="w-20 h-px border-t border-dashed border-slate-600 ml-12" />
            <div
              onClick={() => addToast('Edge Detection Rules: 6 active rules running locally on vessel', 'info')}
              className="bg-red-400/10 border border-red-400/30 rounded-xl p-3 w-44 cursor-pointer hover:scale-105 transition-transform"
            >
              <Eye className="w-4 h-4 text-red-400 mb-2" />
              <p className="text-white text-xs font-semibold leading-tight">Edge Detection Rules</p>
              <p className="text-slate-500 text-xs mt-1 leading-tight">Priority alerts → cloud</p>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-800 border border-slate-700 rounded-xl p-1 w-fit">
        {['agents', 'rules', 'throughput'].map(tab => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium capitalize cursor-pointer transition-colors ${
              activeTab === tab ? 'bg-cyan-500 text-slate-900' : 'text-slate-400 hover:text-white'
            }`}
          >
            {tab === 'agents' ? 'Edge Agents' : tab === 'rules' ? 'Detection Rules' : 'Throughput'}
          </button>
        ))}
      </div>

      {activeTab === 'agents' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 xl:grid-cols-4 gap-4">
          {EDGE_AGENTS.map((agent, i) => (
            <div
              key={i}
              onClick={() => setSelectedAgent(selectedAgent?.vessel.id === agent.vessel.id ? null : agent)}
              className={`border rounded-xl p-4 cursor-pointer transition-all hover:scale-105 ${agentStatusColor(agent)}`}
            >
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="text-white text-sm font-semibold">{agent.vessel.name}</p>
                  <p className="text-slate-500 text-xs">{agent.vessel.type}</p>
                </div>
                {agent.eventsPerMin === 0 ? (
                  <WifiOff className="w-4 h-4 text-red-400" />
                ) : (
                  <Wifi className="w-4 h-4 text-green-400" />
                )}
              </div>
              <div className="space-y-2">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Buffer Used</span>
                  <span className={agent.bufferUsed > 80 ? 'text-red-400 font-semibold' : agent.bufferUsed > 50 ? 'text-yellow-400' : 'text-green-400'}>{agent.bufferUsed}%</span>
                </div>
                <div className="h-1.5 bg-slate-700 rounded-full overflow-hidden">
                  <div
                    className={`h-full rounded-full ${agent.bufferUsed > 80 ? 'bg-red-400' : agent.bufferUsed > 50 ? 'bg-yellow-400' : 'bg-green-400'}`}
                    style={{ width: `${agent.bufferUsed}%` }}
                  />
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Events/min</span>
                  <span className="text-slate-300">{agent.eventsPerMin}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Last Sync</span>
                  <span className="text-slate-300">{agent.lastSync}</span>
                </div>
                <div className="flex justify-between text-xs">
                  <span className="text-slate-400">Link</span>
                  <span className={agent.linkBw === 'Offline' ? 'text-red-400' : 'text-cyan-400'}>{agent.linkBw}</span>
                </div>
                {agent.edgeAlerts > 0 && (
                  <div className="flex items-center gap-1.5 pt-1">
                    <AlertTriangle className="w-3 h-3 text-red-400" />
                    <span className="text-red-400 text-xs font-semibold">{agent.edgeAlerts} edge alert{agent.edgeAlerts > 1 ? 's' : ''}</span>
                  </div>
                )}
              </div>
              {selectedAgent?.vessel.id === agent.vessel.id && (
                <div className="mt-3 pt-3 border-t border-slate-700 space-y-1.5">
                  <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Sensor Feeds</p>
                  <div className="flex flex-wrap gap-1">
                    {agent.sensorFeeds.map(f => (
                      <span key={f} className="text-xs px-2 py-0.5 rounded-full bg-cyan-500/10 border border-cyan-500/20 text-cyan-300">{f}</span>
                    ))}
                  </div>
                  <div className="flex justify-between text-xs pt-1">
                    <span className="text-slate-400">Compression</span>
                    <span className="text-purple-400">{agent.compressionRatio}× ratio</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Uptime</span>
                    <span className="text-green-400">{agent.uptime}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-400">Agent Version</span>
                    <span className="text-slate-300">v{agent.agentVersion}</span>
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {activeTab === 'rules' && (
        <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-700 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Eye className="w-4 h-4 text-cyan-400" />
              <p className="text-white font-semibold text-sm">Edge Detection Rules</p>
            </div>
            <button
              onClick={() => addToast('Rule deployment triggered — syncing to all online agents', 'success')}
              className="text-xs px-3 py-1 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 rounded-lg cursor-pointer hover:bg-cyan-500/20"
            >
              Deploy Rules
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-700">
                  {['Rule ID', 'Name', 'Severity', 'Hits (24h)', 'Last Hit', 'Status'].map(h => (
                    <th key={h} className="text-left text-slate-400 text-xs font-medium px-4 py-2">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {EDGE_RULES.map(r => (
                  <tr key={r.id} onClick={() => addToast(`Rule ${r.id}: ${r.name} — ${r.hits} hits in 24h`, 'info')} className="border-b border-slate-700/50 hover:bg-slate-700/40 cursor-pointer transition-colors">
                    <td className="px-4 py-2.5 text-cyan-400 font-mono text-xs">{r.id}</td>
                    <td className="px-4 py-2.5 text-white font-medium">{r.name}</td>
                    <td className="px-4 py-2.5">
                      <span className={`px-2 py-0.5 rounded-full text-xs border font-medium ${sevColor(r.severity)}`}>{r.severity}</span>
                    </td>
                    <td className="px-4 py-2.5 text-slate-300">{r.hits}</td>
                    <td className="px-4 py-2.5 text-slate-400 text-xs">{r.lastHit}</td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-1.5">
                        <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
                        <span className="text-green-400 text-xs">Active</span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeTab === 'throughput' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-700">
              <Activity className="w-4 h-4 text-cyan-400" />
              <div>
                <p className="text-white font-semibold text-sm">Fleet Event Throughput</p>
                <p className="text-slate-500 text-xs">Raw events vs after compression (24h)</p>
              </div>
            </div>
            <div className="p-4" style={{ height: 260 }}>
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={throughputData}>
                  <defs>
                    <linearGradient id="evGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                    </linearGradient>
                    <linearGradient id="cmpGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#4ade80" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#4ade80" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="time" tick={{ fill: '#64748b', fontSize: 11 }} />
                  <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
                  <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9' }} />
                  <Area type="monotone" dataKey="events" stroke="#22d3ee" strokeWidth={2} fill="url(#evGrad)" name="Raw Events" />
                  <Area type="monotone" dataKey="compressed" stroke="#4ade80" strokeWidth={2} fill="url(#cmpGrad)" name="After Compression" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
            <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-700">
              <Database className="w-4 h-4 text-orange-400" />
              <div>
                <p className="text-white font-semibold text-sm">Fleet Buffer Utilisation</p>
                <p className="text-slate-500 text-xs">Average encrypted store-and-forward usage (24h)</p>
              </div>
            </div>
            <div className="p-4" style={{ height: 260 }}>
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={bufferTrend}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="time" tick={{ fill: '#64748b', fontSize: 11 }} />
                  <YAxis unit="%" tick={{ fill: '#64748b', fontSize: 11 }} />
                  <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9' }} />
                  <Line type="monotone" dataKey="used" stroke="#fb923c" strokeWidth={2} dot={false} name="Buffer Used %" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
