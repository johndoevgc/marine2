import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Server, Monitor, HardDrive, Wifi, Cpu, Shield, AlertTriangle,
  Network, Search, ChevronRight, Database, GitBranch, Activity,
  CheckCircle, Clock, RefreshCw
} from 'lucide-react';
import { VESSELS } from '../data/vessels';
import { useToast } from '../components/Toast';

const ASSET_TYPES = [
  { type: 'Navigation Systems', icon: <Monitor className="w-4 h-4" />, color: 'text-cyan-400', bg: 'bg-cyan-400/10 border-cyan-400/30' },
  { type: 'OT / ICS Devices', icon: <Cpu className="w-4 h-4" />, color: 'text-orange-400', bg: 'bg-orange-400/10 border-orange-400/30' },
  { type: 'Network Infrastructure', icon: <Network className="w-4 h-4" />, color: 'text-purple-400', bg: 'bg-purple-400/10 border-purple-400/30' },
  { type: 'Servers / Endpoints', icon: <Server className="w-4 h-4" />, color: 'text-green-400', bg: 'bg-green-400/10 border-green-400/30' },
  { type: 'Storage Systems', icon: <HardDrive className="w-4 h-4" />, color: 'text-blue-400', bg: 'bg-blue-400/10 border-blue-400/30' },
  { type: 'Comms / Satellite', icon: <Wifi className="w-4 h-4" />, color: 'text-yellow-400', bg: 'bg-yellow-400/10 border-yellow-400/30' },
];

const ASSETS = [
  { id: 'AST-001', name: 'ECDIS Primary', vessel: VESSELS[0], type: 'Navigation Systems', vendor: 'Furuno', model: 'FMD-3200', os: 'Windows 10', ip: '192.168.10.12', mac: 'A4:C3:F0:12:3E:77', lastSeen: '2m ago', riskScore: 18, status: 'healthy', vulns: 0, controls: ['Encrypted', 'Patched', 'Monitored'] },
  { id: 'AST-002', name: 'ECDIS Backup', vessel: VESSELS[0], type: 'Navigation Systems', vendor: 'JRC', model: 'JAN-9201', os: 'Windows 10', ip: '192.168.10.13', mac: 'A4:C3:F0:12:3E:78', lastSeen: '2m ago', riskScore: 22, status: 'healthy', vulns: 1, controls: ['Encrypted', 'Monitored'] },
  { id: 'AST-003', name: 'AIS Transponder', vessel: VESSELS[1], type: 'Navigation Systems', vendor: 'Garmin', model: 'AIS 800', os: 'Embedded', ip: '192.168.10.20', mac: 'B1:D2:E3:44:55:66', lastSeen: '5m ago', riskScore: 67, status: 'warning', vulns: 3, controls: ['Monitored'] },
  { id: 'AST-004', name: 'Engine Control PLC', vessel: VESSELS[2], type: 'OT / ICS Devices', vendor: 'Siemens', model: 'S7-1500', os: 'TIA Portal', ip: '10.0.5.4', mac: 'CC:1A:FA:88:99:AB', lastSeen: '47m ago', riskScore: 92, status: 'critical', vulns: 7, controls: [] },
  { id: 'AST-005', name: 'Bridge Workstation', vessel: VESSELS[3], type: 'Servers / Endpoints', vendor: 'Dell', model: 'OptiPlex 7090', os: 'Windows 11', ip: '192.168.1.101', mac: 'F0:1D:BC:22:33:44', lastSeen: '1m ago', riskScore: 12, status: 'healthy', vulns: 0, controls: ['Encrypted', 'Patched', 'EDR', 'Monitored'] },
  { id: 'AST-006', name: 'VSAT Modem', vessel: VESSELS[4], type: 'Comms / Satellite', vendor: 'KVH', model: 'V7-HTS', os: 'Embedded Linux', ip: '10.0.1.2', mac: '88:DC:96:A1:B2:C3', lastSeen: '12m ago', riskScore: 44, status: 'warning', vulns: 2, controls: ['Encrypted'] },
  { id: 'AST-007', name: 'Cargo Monitoring PLC', vessel: VESSELS[5], type: 'OT / ICS Devices', vendor: 'ABB', model: 'AC500', os: 'Embedded', ip: '10.0.6.8', mac: '74:FE:48:DC:ED:FA', lastSeen: '2m ago', riskScore: 9, status: 'healthy', vulns: 0, controls: ['Encrypted', 'Patched', 'Monitored'] },
  { id: 'AST-008', name: 'Firewall Gateway', vessel: VESSELS[6], type: 'Network Infrastructure', vendor: 'Palo Alto', model: 'PA-220', os: 'PAN-OS 11', ip: '10.0.0.1', mac: 'DE:AD:BE:EF:01:23', lastSeen: '3h ago', riskScore: 81, status: 'critical', vulns: 5, controls: ['Monitored'] },
  { id: 'AST-009', name: 'NAS Storage', vessel: VESSELS[7], type: 'Storage Systems', vendor: 'Synology', model: 'DS1821+', os: 'DSM 7.2', ip: '192.168.50.10', mac: '00:11:32:AB:CD:EF', lastSeen: '3m ago', riskScore: 29, status: 'healthy', vulns: 1, controls: ['Encrypted', 'Monitored'] },
  { id: 'AST-010', name: 'Radar Processor', vessel: VESSELS[0], type: 'Navigation Systems', vendor: 'Kongsberg', model: 'RADARpc', os: 'Linux', ip: '192.168.10.15', mac: '11:22:33:44:55:66', lastSeen: '2m ago', riskScore: 15, status: 'healthy', vulns: 0, controls: ['Encrypted', 'Patched', 'Monitored'] },
];

const GRAPH_NODES = [
  { id: 'nav', label: 'Navigation Systems', count: 4, x: 20, y: 25, color: '#22d3ee' },
  { id: 'ot', label: 'OT / ICS', count: 3, x: 70, y: 20, color: '#fb923c' },
  { id: 'net', label: 'Network', count: 5, x: 50, y: 50, color: '#a78bfa' },
  { id: 'ep', label: 'Endpoints', count: 6, x: 20, y: 70, color: '#4ade80' },
  { id: 'stor', label: 'Storage', count: 2, x: 75, y: 65, color: '#60a5fa' },
  { id: 'comms', label: 'Comms', count: 3, x: 45, y: 80, color: '#facc15' },
];

const GRAPH_EDGES = [
  { from: 'nav', to: 'net' }, { from: 'ot', to: 'net' }, { from: 'ep', to: 'net' },
  { from: 'stor', to: 'net' }, { from: 'comms', to: 'net' }, { from: 'nav', to: 'ot' },
];

const statusColor = (s) =>
  s === 'critical' ? 'text-red-400 bg-red-400/10 border-red-400/30'
    : s === 'warning' ? 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30'
    : 'text-green-400 bg-green-400/10 border-green-400/30';

const riskColor = (r) => r >= 80 ? 'text-red-400' : r >= 50 ? 'text-yellow-400' : 'text-green-400';

export default function AssetInventory() {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [search, setSearch] = useState('');
  const [filterType, setFilterType] = useState('all');
  const [filterVessel, setFilterVessel] = useState('all');
  const [selectedAsset, setSelectedAsset] = useState(null);
  const [activeView, setActiveView] = useState('list');

  const filtered = ASSETS.filter(a => {
    const matchSearch = search === '' || a.name.toLowerCase().includes(search.toLowerCase()) || a.vessel.name.toLowerCase().includes(search.toLowerCase());
    const matchType = filterType === 'all' || a.type === filterType;
    const matchVessel = filterVessel === 'all' || a.vessel.name === filterVessel;
    return matchSearch && matchType && matchVessel;
  });

  const totalAssets = ASSETS.length;
  const criticalAssets = ASSETS.filter(a => a.status === 'critical').length;
  const totalVulns = ASSETS.reduce((s, a) => s + a.vulns, 0);
  const avgRisk = Math.round(ASSETS.reduce((s, a) => s + a.riskScore, 0) / ASSETS.length);

  const kpis = [
    { label: 'Total Assets', value: totalAssets, sub: 'Across fleet', color: 'text-cyan-400', bg: 'bg-cyan-400/10 border-cyan-400/30' },
    { label: 'Critical Risk Assets', value: criticalAssets, sub: 'Require immediate action', color: 'text-red-400', bg: 'bg-red-400/10 border-red-400/30' },
    { label: 'Open Vulnerabilities', value: totalVulns, sub: 'Unpatched CVEs', color: 'text-orange-400', bg: 'bg-orange-400/10 border-orange-400/30' },
    { label: 'Avg Asset Risk', value: avgRisk, sub: 'Fleet-wide score (0–100)', color: 'text-purple-400', bg: 'bg-purple-400/10 border-purple-400/30' },
  ];

  const svgWidth = 600, svgHeight = 300;
  const nodeX = (n) => (n.x / 100) * svgWidth;
  const nodeY = (n) => (n.y / 100) * svgHeight;

  return (
    <div className="p-6 space-y-6 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Asset Inventory</h1>
          <p className="text-slate-400 text-sm mt-0.5">Fleet asset graph · config discovery · controls verification · vulnerability tracking</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => { addToast('Asset discovery scan initiated across all vessels', 'info'); }}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg text-sm cursor-pointer transition-colors"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            Discover
          </button>
          <button
            onClick={() => navigate('/admin')}
            className="px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-slate-900 font-semibold rounded-lg text-sm cursor-pointer transition-colors"
          >
            Policy Admin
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

      {/* Asset Type Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 gap-3">
        {ASSET_TYPES.map(at => {
          const count = ASSETS.filter(a => a.type === at.type).length;
          return (
            <div
              key={at.type}
              onClick={() => setFilterType(filterType === at.type ? 'all' : at.type)}
              className={`${at.bg} border rounded-xl p-3 cursor-pointer transition-all hover:scale-105 ${filterType === at.type ? 'ring-1 ring-cyan-400' : ''}`}
            >
              <div className={`${at.color} mb-2`}>{at.icon}</div>
              <p className={`${at.color} text-xl font-bold`}>{count}</p>
              <p className="text-white text-xs font-medium mt-0.5 leading-tight">{at.type}</p>
            </div>
          );
        })}
      </div>

      {/* View toggle + filters */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div className="flex gap-1 bg-slate-800 border border-slate-700 rounded-xl p-1 w-fit">
          {['list', 'graph'].map(v => (
            <button
              key={v}
              onClick={() => setActiveView(v)}
              className={`px-4 py-1.5 rounded-lg text-sm font-medium capitalize cursor-pointer transition-colors ${
                activeView === v ? 'bg-cyan-500 text-slate-900' : 'text-slate-400 hover:text-white'
              }`}
            >
              {v === 'list' ? 'Asset List' : 'Asset Graph'}
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <div className="relative">
            <Search className="w-3.5 h-3.5 text-slate-500 absolute left-2.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              placeholder="Search assets…"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-lg pl-8 pr-3 py-1.5 w-44 focus:outline-none focus:border-cyan-500"
            />
          </div>
          <select
            value={filterVessel}
            onChange={e => setFilterVessel(e.target.value)}
            className="bg-slate-800 border border-slate-700 text-slate-200 text-xs rounded-lg px-2 py-1.5 cursor-pointer focus:outline-none focus:border-cyan-500"
          >
            <option value="all">All Vessels</option>
            {VESSELS.map(v => <option key={v.id} value={v.name}>{v.name}</option>)}
          </select>
        </div>
      </div>

      {activeView === 'list' && (
        <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-700">
                  {['Asset ID', 'Name', 'Vessel', 'Type', 'Vendor / Model', 'OS', 'IP', 'Risk', 'Status', 'Vulns', 'Last Seen'].map(h => (
                    <th key={h} className="text-left text-slate-400 text-xs font-medium px-4 py-2">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map(asset => (
                  <tr
                    key={asset.id}
                    onClick={() => setSelectedAsset(selectedAsset?.id === asset.id ? null : asset)}
                    className="border-b border-slate-700/50 hover:bg-slate-700/40 cursor-pointer transition-colors"
                  >
                    <td className="px-4 py-2.5 text-cyan-400 font-mono text-xs">{asset.id}</td>
                    <td className="px-4 py-2.5 text-white font-medium text-xs">{asset.name}</td>
                    <td className="px-4 py-2.5 text-slate-400 text-xs">{asset.vessel.name}</td>
                    <td className="px-4 py-2.5 text-slate-400 text-xs">{asset.type}</td>
                    <td className="px-4 py-2.5 text-slate-300 text-xs">{asset.vendor} {asset.model}</td>
                    <td className="px-4 py-2.5 text-slate-400 text-xs">{asset.os}</td>
                    <td className="px-4 py-2.5 text-slate-300 font-mono text-xs">{asset.ip}</td>
                    <td className="px-4 py-2.5">
                      <div className="flex items-center gap-1.5">
                        <div className="w-10 h-1.5 bg-slate-700 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full ${asset.riskScore >= 80 ? 'bg-red-400' : asset.riskScore >= 50 ? 'bg-yellow-400' : 'bg-green-400'}`} style={{ width: `${asset.riskScore}%` }} />
                        </div>
                        <span className={`text-xs font-semibold ${riskColor(asset.riskScore)}`}>{asset.riskScore}</span>
                      </div>
                    </td>
                    <td className="px-4 py-2.5">
                      <span className={`px-2 py-0.5 rounded-full text-xs border font-medium ${statusColor(asset.status)}`}>{asset.status}</span>
                    </td>
                    <td className="px-4 py-2.5">
                      <span className={`text-xs font-semibold ${asset.vulns > 0 ? 'text-red-400' : 'text-green-400'}`}>{asset.vulns}</span>
                    </td>
                    <td className="px-4 py-2.5 text-slate-500 text-xs">{asset.lastSeen}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {selectedAsset && (
            <div className="border-t border-slate-700 p-4 bg-slate-700/30">
              <div className="flex items-start justify-between mb-3">
                <div>
                  <p className="text-white font-semibold">{selectedAsset.id} — {selectedAsset.name}</p>
                  <p className="text-slate-400 text-xs mt-0.5">{selectedAsset.vendor} {selectedAsset.model} · {selectedAsset.os} · {selectedAsset.vessel.name}</p>
                </div>
                <button onClick={() => setSelectedAsset(null)} className="text-slate-500 hover:text-white cursor-pointer text-xs">✕</button>
              </div>
              <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 text-xs">
                <div><p className="text-slate-500">MAC Address</p><p className="text-slate-200 font-mono mt-0.5">{selectedAsset.mac}</p></div>
                <div><p className="text-slate-500">Risk Score</p><p className={`font-bold mt-0.5 ${riskColor(selectedAsset.riskScore)}`}>{selectedAsset.riskScore}/100</p></div>
                <div><p className="text-slate-500">Open Vulnerabilities</p><p className={`font-semibold mt-0.5 ${selectedAsset.vulns > 0 ? 'text-red-400' : 'text-green-400'}`}>{selectedAsset.vulns} CVEs</p></div>
                <div>
                  <p className="text-slate-500">Active Controls</p>
                  <div className="flex flex-wrap gap-1 mt-0.5">
                    {selectedAsset.controls.length > 0 ? selectedAsset.controls.map(c => (
                      <span key={c} className="px-1.5 py-0.5 bg-green-400/10 border border-green-400/20 text-green-300 rounded text-xs">{c}</span>
                    )) : <span className="text-red-400">None</span>}
                  </div>
                </div>
              </div>
              <div className="flex gap-2 mt-3">
                <button onClick={() => { addToast(`Vulnerability scan started for ${selectedAsset.name}`, 'info'); }} className="text-xs px-3 py-1 bg-orange-500/10 border border-orange-500/30 text-orange-400 rounded-lg cursor-pointer hover:bg-orange-500/20">Scan Vulns</button>
                <button onClick={() => { addToast(`Patch deployment queued for ${selectedAsset.name}`, 'success'); }} className="text-xs px-3 py-1 bg-green-500/10 border border-green-500/30 text-green-400 rounded-lg cursor-pointer hover:bg-green-500/20">Deploy Patch</button>
                <button onClick={() => { addToast(`${selectedAsset.name} isolated from network`, 'warning'); }} className="text-xs px-3 py-1 bg-red-500/10 border border-red-500/30 text-red-400 rounded-lg cursor-pointer hover:bg-red-500/20">Isolate</button>
              </div>
            </div>
          )}
        </div>
      )}

      {activeView === 'graph' && (
        <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-700 flex items-center gap-2">
            <GitBranch className="w-4 h-4 text-cyan-400" />
            <p className="text-white font-semibold text-sm">Asset Graph — Fleet Network Topology</p>
            <p className="text-slate-500 text-xs ml-auto">Click a node to filter assets</p>
          </div>
          <div className="p-4">
            <svg width="100%" viewBox={`0 0 ${svgWidth} ${svgHeight}`} className="overflow-visible">
              {/* Edges */}
              {GRAPH_EDGES.map((e, i) => {
                const from = GRAPH_NODES.find(n => n.id === e.from);
                const to = GRAPH_NODES.find(n => n.id === e.to);
                return (
                  <line
                    key={i}
                    x1={nodeX(from)} y1={nodeY(from)}
                    x2={nodeX(to)} y2={nodeY(to)}
                    stroke="#334155" strokeWidth="1.5" strokeDasharray="4 3"
                  />
                );
              })}
              {/* Nodes */}
              {GRAPH_NODES.map(node => (
                <g
                  key={node.id}
                  onClick={() => {
                    const nodeKeyword = node.label.split('/')[0].trim().toLowerCase();
                    const matchedType = ASSET_TYPES.find(at => at.type.toLowerCase().startsWith(nodeKeyword));
                    setFilterType(matchedType?.type || 'all');
                    setActiveView('list');
                    addToast(`Showing ${node.label} assets`, 'info');
                  }}
                  className="cursor-pointer"
                >
                  <circle cx={nodeX(node)} cy={nodeY(node)} r={22 + node.count * 2} fill={node.color} opacity="0.12" />
                  <circle cx={nodeX(node)} cy={nodeY(node)} r={18} fill={node.color} opacity="0.2" stroke={node.color} strokeWidth="1.5" />
                  <text x={nodeX(node)} y={nodeY(node) - 2} textAnchor="middle" fontSize="11" fontWeight="bold" fill={node.color}>{node.count}</text>
                  <text x={nodeX(node)} y={nodeY(node) + 34} textAnchor="middle" fontSize="9" fill="#94a3b8">{node.label}</text>
                </g>
              ))}
            </svg>
          </div>
          <div className="px-4 pb-4 grid grid-cols-2 lg:grid-cols-3 gap-3">
            {GRAPH_NODES.map(node => (
              <div key={node.id} className="flex items-center gap-2">
                <div className="w-3 h-3 rounded-full shrink-0" style={{ background: node.color }} />
                <span className="text-xs text-slate-400">{node.label}</span>
                <span className="text-xs font-semibold ml-auto" style={{ color: node.color }}>{node.count} assets</span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
