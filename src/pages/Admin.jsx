import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  Settings, Users, Shield, Key, Bell, Send, Webhook, Mail, Ticket,
  CheckCircle, AlertTriangle, Clock, RefreshCw, Plus, X, ToggleLeft,
  ToggleRight, Database, Server, Radio, ChevronRight, Lock
} from 'lucide-react';
import { useToast } from '../components/Toast';
import { VESSELS } from '../data/vessels';

const ROLES = [
  { name: 'Fleet SOC Analyst', users: 4, permissions: ['View Incidents', 'Triage Alerts', 'View Assets', 'View Compliance'], color: 'text-cyan-400' },
  { name: 'Vessel IT Admin', users: 8, permissions: ['View Edge Agents', 'Push Config', 'View Assets', 'Manage Local Users'], color: 'text-purple-400' },
  { name: 'Compliance Officer', users: 2, permissions: ['View Compliance', 'Export Reports', 'View Assets', 'View Analytics'], color: 'text-green-400' },
  { name: 'Fleet Manager', users: 3, permissions: ['View Dashboard', 'View Analytics', 'View Compliance', 'View Incidents'], color: 'text-orange-400' },
  { name: 'Super Admin', users: 1, permissions: ['Full Access', 'Manage Roles', 'Manage Tenants', 'Manage Integrations'], color: 'text-red-400' },
];

const POLICIES = [
  { id: 'POL-001', name: 'OT Network Segmentation', category: 'Network', status: 'enforced', vessels: VESSELS.length, lastSync: '5m ago' },
  { id: 'POL-002', name: 'Edge Detection Rule Set v2.4', category: 'Detection', status: 'enforced', vessels: 6, lastSync: '2m ago' },
  { id: 'POL-003', name: 'USB Device Restriction', category: 'Endpoint', status: 'enforced', vessels: VESSELS.length, lastSync: '5m ago' },
  { id: 'POL-004', name: 'VSAT Traffic Encryption (TLS 1.3)', category: 'Comms', status: 'pending', vessels: 4, lastSync: '12m ago' },
  { id: 'POL-005', name: 'Patch Management — Critical CVEs', category: 'Patching', status: 'partial', vessels: 5, lastSync: '1h ago' },
  { id: 'POL-006', name: 'Crew Access Control List', category: 'Identity', status: 'enforced', vessels: VESSELS.length, lastSync: '5m ago' },
  { id: 'POL-007', name: 'ECDIS Backup Verification', category: 'Availability', status: 'enforced', vessels: VESSELS.length, lastSync: '5m ago' },
  { id: 'POL-008', name: 'Incident Escalation Procedure', category: 'Response', status: 'draft', vessels: 0, lastSync: 'Never' },
];

const CONFIG_DIST = [
  { vessel: VESSELS[0], status: 'synced', lastPush: '2m ago', version: 'v2.4.1', pending: 0 },
  { vessel: VESSELS[1], status: 'synced', lastPush: '5m ago', version: 'v2.4.1', pending: 0 },
  { vessel: VESSELS[2], status: 'failed', lastPush: '3h ago', version: 'v2.3.8', pending: 3 },
  { vessel: VESSELS[3], status: 'synced', lastPush: '1m ago', version: 'v2.4.1', pending: 0 },
  { vessel: VESSELS[4], status: 'pending', lastPush: '47m ago', version: 'v2.4.0', pending: 2 },
  { vessel: VESSELS[5], status: 'synced', lastPush: '2m ago', version: 'v2.4.1', pending: 0 },
  { vessel: VESSELS[6], status: 'failed', lastPush: '6h ago', version: 'v2.3.5', pending: 5 },
  { vessel: VESSELS[7], status: 'synced', lastPush: '3m ago', version: 'v2.4.1', pending: 0 },
];

const INTEGRATIONS = [
  { name: 'Splunk SIEM', type: 'SIEM', icon: <Database className="w-4 h-4" />, status: true, endpoint: 'splunk.vgcmarine.com:8088', events: '14.2k/day', color: 'text-orange-400 bg-orange-400/10 border-orange-400/30' },
  { name: 'ServiceNow', type: 'Ticketing', icon: <Ticket className="w-4 h-4" />, status: true, endpoint: 'vgcmarine.service-now.com', events: '34 tickets/week', color: 'text-green-400 bg-green-400/10 border-green-400/30' },
  { name: 'PagerDuty', type: 'Alerting', icon: <Bell className="w-4 h-4" />, status: true, endpoint: 'api.pagerduty.com', events: '7 pages/day', color: 'text-cyan-400 bg-cyan-400/10 border-cyan-400/30' },
  { name: 'Microsoft Sentinel', type: 'SIEM', icon: <Shield className="w-4 h-4" />, status: false, endpoint: 'sentinel.azure.com', events: '—', color: 'text-blue-400 bg-blue-400/10 border-blue-400/30' },
  { name: 'Email (SMTP)', type: 'Email', icon: <Mail className="w-4 h-4" />, status: true, endpoint: 'smtp.vgcmarine.com:587', events: '22 alerts/day', color: 'text-purple-400 bg-purple-400/10 border-purple-400/30' },
  { name: 'Slack Webhook', type: 'Webhook', icon: <Webhook className="w-4 h-4" />, status: true, endpoint: 'hooks.slack.com/…', events: '48 notifications/day', color: 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30' },
  { name: 'Jira', type: 'Ticketing', icon: <Ticket className="w-4 h-4" />, status: false, endpoint: 'vgcmarine.atlassian.net', events: '—', color: 'text-blue-400 bg-blue-400/10 border-blue-400/30' },
  { name: 'Generic Webhook', type: 'Webhook', icon: <Send className="w-4 h-4" />, status: false, endpoint: 'Not configured', events: '—', color: 'text-slate-400 bg-slate-400/10 border-slate-400/30' },
];

const policyStatusColor = (s) =>
  s === 'enforced' ? 'text-green-400 bg-green-400/10 border-green-400/30'
    : s === 'pending' ? 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30'
    : s === 'partial' ? 'text-orange-400 bg-orange-400/10 border-orange-400/30'
    : 'text-slate-400 bg-slate-400/10 border-slate-400/30';

const cfgStatusColor = (s) =>
  s === 'synced' ? 'text-green-400 bg-green-400/10 border-green-400/30'
    : s === 'failed' ? 'text-red-400 bg-red-400/10 border-red-400/30'
    : 'text-yellow-400 bg-yellow-400/10 border-yellow-400/30';

export default function Admin() {
  const navigate = useNavigate();
  const { addToast } = useToast();
  const [activeTab, setActiveTab] = useState('policies');
  const [integrations, setIntegrations] = useState(INTEGRATIONS);

  const tabs = [
    { key: 'policies', label: 'Policies & Config' },
    { key: 'roles', label: 'Roles & Users' },
    { key: 'integrations', label: 'Integrations' },
    { key: 'config-dist', label: 'Config Distribution' },
  ];

  const synced = CONFIG_DIST.filter(c => c.status === 'synced').length;
  const failed = CONFIG_DIST.filter(c => c.status === 'failed').length;
  const activeIntegrations = integrations.filter(i => i.status).length;
  const enforcedPolicies = POLICIES.filter(p => p.status === 'enforced').length;

  const kpis = [
    { label: 'Enforced Policies', value: `${enforcedPolicies}/${POLICIES.length}`, sub: 'Fleet-wide', color: 'text-green-400', bg: 'bg-green-400/10 border-green-400/30' },
    { label: 'Config Sync', value: `${synced}/${CONFIG_DIST.length}`, sub: `${failed} failed`, color: synced === CONFIG_DIST.length ? 'text-green-400' : 'text-yellow-400', bg: synced === CONFIG_DIST.length ? 'bg-green-400/10 border-green-400/30' : 'bg-yellow-400/10 border-yellow-400/30' },
    { label: 'Active Integrations', value: `${activeIntegrations}/${integrations.length}`, sub: 'SIEM · Ticketing · Webhooks', color: 'text-cyan-400', bg: 'bg-cyan-400/10 border-cyan-400/30' },
    { label: 'Total Roles', value: ROLES.length, sub: `${ROLES.reduce((s, r) => s + r.users, 0)} users assigned`, color: 'text-purple-400', bg: 'bg-purple-400/10 border-purple-400/30' },
  ];

  const toggleIntegration = (idx) => {
    const updated = [...integrations];
    updated[idx] = { ...updated[idx], status: !updated[idx].status };
    setIntegrations(updated);
    addToast(`${updated[idx].name} ${updated[idx].status ? 'enabled' : 'disabled'}`, updated[idx].status ? 'success' : 'warning');
  };

  return (
    <div className="p-6 space-y-6 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Admin & Configuration</h1>
          <p className="text-slate-400 text-sm mt-0.5">Policy management · roles & access · integrations · sensor config distribution</p>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => { addToast('Config pushed to all online vessels', 'success'); }}
            className="flex items-center gap-1.5 px-3 py-2 bg-slate-700 hover:bg-slate-600 text-slate-200 rounded-lg text-sm cursor-pointer transition-colors"
          >
            <Send className="w-3.5 h-3.5" />
            Push All
          </button>
          <button
            onClick={() => navigate('/edge-plane')}
            className="px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-slate-900 font-semibold rounded-lg text-sm cursor-pointer transition-colors"
          >
            Edge Plane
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

      {/* Tabs */}
      <div className="flex gap-1 bg-slate-800 border border-slate-700 rounded-xl p-1 w-fit overflow-x-auto">
        {tabs.map(tab => (
          <button
            key={tab.key}
            onClick={() => setActiveTab(tab.key)}
            className={`px-4 py-1.5 rounded-lg text-sm font-medium whitespace-nowrap cursor-pointer transition-colors ${
              activeTab === tab.key ? 'bg-cyan-500 text-slate-900' : 'text-slate-400 hover:text-white'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Policies & Config */}
      {activeTab === 'policies' && (
        <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-700 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-cyan-400" />
              <p className="text-white font-semibold text-sm">Security Policies</p>
            </div>
            <button
              onClick={() => addToast('New policy template opened', 'info')}
              className="flex items-center gap-1 text-xs px-3 py-1 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 rounded-lg cursor-pointer hover:bg-cyan-500/20"
            >
              <Plus className="w-3 h-3" />
              New Policy
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-700">
                  {['Policy ID', 'Name', 'Category', 'Status', 'Vessels Applied', 'Last Sync', 'Actions'].map(h => (
                    <th key={h} className="text-left text-slate-400 text-xs font-medium px-4 py-2">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {POLICIES.map(p => (
                  <tr key={p.id} className="border-b border-slate-700/50 hover:bg-slate-700/40 transition-colors">
                    <td className="px-4 py-2.5 text-cyan-400 font-mono text-xs">{p.id}</td>
                    <td className="px-4 py-2.5 text-white font-medium text-xs">{p.name}</td>
                    <td className="px-4 py-2.5 text-slate-400 text-xs">{p.category}</td>
                    <td className="px-4 py-2.5">
                      <span className={`px-2 py-0.5 rounded-full text-xs border font-medium ${policyStatusColor(p.status)}`}>{p.status}</span>
                    </td>
                    <td className="px-4 py-2.5 text-slate-300 text-xs">{p.vessels}/{VESSELS.length}</td>
                    <td className="px-4 py-2.5 text-slate-500 text-xs">{p.lastSync}</td>
                    <td className="px-4 py-2.5">
                      <div className="flex gap-2">
                        <button onClick={() => addToast(`Policy ${p.id} pushed to fleet`, 'success')} className="text-xs px-2 py-0.5 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 rounded cursor-pointer hover:bg-cyan-500/20">Push</button>
                        <button onClick={() => addToast(`Policy ${p.id} opened for editing`, 'info')} className="text-xs px-2 py-0.5 bg-slate-700 border border-slate-600 text-slate-300 rounded cursor-pointer hover:bg-slate-600">Edit</button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Roles & Users */}
      {activeTab === 'roles' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {ROLES.map((role, i) => (
            <div key={i} onClick={() => addToast(`Role: ${role.name} — ${role.users} users`, 'info')} className="bg-slate-800 border border-slate-700 rounded-xl p-4 cursor-pointer hover:border-slate-600 transition-colors">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2">
                  <Key className={`w-4 h-4 ${role.color}`} />
                  <p className="text-white font-semibold text-sm">{role.name}</p>
                </div>
                <span className={`text-xs font-semibold px-2 py-0.5 rounded-full bg-slate-700 ${role.color}`}>{role.users} users</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {role.permissions.map(p => (
                  <span key={p} className="text-xs px-2 py-0.5 bg-slate-700 text-slate-300 rounded-full border border-slate-600">{p}</span>
                ))}
              </div>
              <div className="flex gap-2 mt-3">
                <button onClick={e => { e.stopPropagation(); addToast(`Managing users for ${role.name}`, 'info'); }} className="text-xs px-2 py-1 bg-slate-700 border border-slate-600 text-slate-300 rounded cursor-pointer hover:bg-slate-600">
                  <Users className="w-3 h-3 inline mr-1" />Manage Users
                </button>
                <button onClick={e => { e.stopPropagation(); addToast(`Editing permissions for ${role.name}`, 'info'); }} className="text-xs px-2 py-1 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 rounded cursor-pointer hover:bg-cyan-500/20">Edit Permissions</button>
              </div>
            </div>
          ))}
          <button onClick={() => addToast('New role creation wizard opened', 'info')} className="bg-slate-800/50 border border-dashed border-slate-600 rounded-xl p-4 flex items-center justify-center gap-2 text-slate-500 hover:text-slate-300 hover:border-slate-500 cursor-pointer transition-colors">
            <Plus className="w-4 h-4" />
            <span className="text-sm">Add New Role</span>
          </button>
        </div>
      )}

      {/* Integrations */}
      {activeTab === 'integrations' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
          {integrations.map((intg, i) => (
            <div key={i} className={`border rounded-xl p-4 transition-all ${intg.status ? 'bg-slate-800 border-slate-700' : 'bg-slate-800/50 border-slate-700/50'}`}>
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2">
                  <div className={`${intg.color} p-2 rounded-lg border`}>{intg.icon}</div>
                  <div>
                    <p className={`text-sm font-semibold ${intg.status ? 'text-white' : 'text-slate-500'}`}>{intg.name}</p>
                    <p className="text-slate-500 text-xs">{intg.type}</p>
                  </div>
                </div>
                <button onClick={() => toggleIntegration(i)} className="cursor-pointer text-slate-400 hover:text-white transition-colors">
                  {intg.status ? <ToggleRight className="w-6 h-6 text-cyan-400" /> : <ToggleLeft className="w-6 h-6" />}
                </button>
              </div>
              <div className="space-y-1.5 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Endpoint</span>
                  <span className={`font-mono ${intg.status ? 'text-slate-300' : 'text-slate-600'} truncate max-w-[200px]`}>{intg.endpoint}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Volume</span>
                  <span className={intg.status ? 'text-slate-300' : 'text-slate-600'}>{intg.events}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Status</span>
                  <span className={intg.status ? 'text-green-400' : 'text-slate-600'}>{intg.status ? 'Connected' : 'Disabled'}</span>
                </div>
              </div>
              {intg.status && (
                <div className="flex gap-2 mt-3">
                  <button onClick={() => addToast(`Testing ${intg.name} connection…`, 'info')} className="text-xs px-2 py-1 bg-slate-700 border border-slate-600 text-slate-300 rounded cursor-pointer hover:bg-slate-600">Test</button>
                  <button onClick={() => addToast(`${intg.name} configuration opened`, 'info')} className="text-xs px-2 py-1 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 rounded cursor-pointer hover:bg-cyan-500/20">Configure</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Config Distribution */}
      {activeTab === 'config-dist' && (
        <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
          <div className="px-4 py-3 border-b border-slate-700 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Radio className="w-4 h-4 text-cyan-400" />
              <p className="text-white font-semibold text-sm">Policy & Sensor Config Distribution</p>
            </div>
            <button
              onClick={() => addToast('Bulk config sync initiated for all vessels', 'success')}
              className="flex items-center gap-1 text-xs px-3 py-1 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 rounded-lg cursor-pointer hover:bg-cyan-500/20"
            >
              <Send className="w-3 h-3" />
              Sync All
            </button>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-sm">
              <thead>
                <tr className="border-b border-slate-700">
                  {['Vessel', 'Type', 'Sync Status', 'Agent Version', 'Last Push', 'Pending Updates', 'Actions'].map(h => (
                    <th key={h} className="text-left text-slate-400 text-xs font-medium px-4 py-2">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {CONFIG_DIST.map((cfg, i) => (
                  <tr key={i} className="border-b border-slate-700/50 hover:bg-slate-700/40 transition-colors">
                    <td className="px-4 py-2.5 text-white font-medium text-xs">{cfg.vessel.name}</td>
                    <td className="px-4 py-2.5 text-slate-400 text-xs">{cfg.vessel.type}</td>
                    <td className="px-4 py-2.5">
                      <span className={`px-2 py-0.5 rounded-full text-xs border font-medium ${cfgStatusColor(cfg.status)}`}>{cfg.status}</span>
                    </td>
                    <td className="px-4 py-2.5 text-slate-300 font-mono text-xs">{cfg.version}</td>
                    <td className="px-4 py-2.5 text-slate-500 text-xs">{cfg.lastPush}</td>
                    <td className="px-4 py-2.5">
                      <span className={`text-xs font-semibold ${cfg.pending > 0 ? 'text-orange-400' : 'text-green-400'}`}>
                        {cfg.pending > 0 ? `${cfg.pending} pending` : 'Up to date'}
                      </span>
                    </td>
                    <td className="px-4 py-2.5">
                      <button onClick={() => addToast(`Config push queued for ${cfg.vessel.name}`, 'success')} className="text-xs px-2 py-0.5 bg-cyan-500/10 border border-cyan-500/30 text-cyan-400 rounded cursor-pointer hover:bg-cyan-500/20">Push</button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
