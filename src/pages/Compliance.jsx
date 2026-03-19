import { useState } from 'react';
import { ShieldCheck, ShieldAlert, ShieldX, Download, FileText, CheckSquare, Square } from 'lucide-react';
import { VESSELS } from '../data/vessels';
import VesselModal from '../components/VesselModal';
import { useToast } from '../components/Toast';

const FILTERS = ['All', 'Secure', 'Warning', 'Critical'];

function statusIcon(s) {
  if (s === 'secure') return <ShieldCheck className="w-4 h-4 text-green-400" />;
  if (s === 'warning') return <ShieldAlert className="w-4 h-4 text-yellow-400" />;
  return <ShieldX className="w-4 h-4 text-red-400" />;
}

const statusBadge = (s) => s === 'secure' ? 'bg-green-400/10 text-green-400 border-green-400/30' : s === 'warning' ? 'bg-yellow-400/10 text-yellow-400 border-yellow-400/30' : 'bg-red-400/10 text-red-400 border-red-400/30';

const CHECKS = ['ECDIS', 'Firewall', 'AIS Auth', 'GPS Integrity', 'VPN'];

function getChecks(compliance) {
  const pass = Math.round((compliance / 100) * CHECKS.length);
  return CHECKS.map((c, i) => ({ name: c, pass: i < pass }));
}

export default function Compliance() {
  const { addToast } = useToast();
  const [filter, setFilter] = useState('All');
  const [selected, setSelected] = useState([]);
  const [selectedVessel, setSelectedVessel] = useState(null);

  const filtered = filter === 'All' ? VESSELS : VESSELS.filter(v => v.status === filter.toLowerCase());
  const avgCompliance = Math.round(VESSELS.reduce((a, v) => a + v.compliance, 0) / VESSELS.length);

  const toggleSelect = (id) => setSelected(s => s.includes(id) ? s.filter(x => x !== id) : [...s, id]);
  const toggleAll = () => setSelected(selected.length === filtered.length ? [] : filtered.map(v => v.id));

  const handleExportExcel = () => addToast('Exporting compliance report as Excel...', 'success');
  const handleExportPDF = () => addToast('Generating compliance PDF report...', 'success');

  return (
    <div className="p-6 space-y-6 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Compliance</h1>
          <p className="text-slate-400 text-sm mt-0.5">IMO & cyber security compliance monitoring</p>
        </div>
        <div className="flex items-center gap-2">
          <button onClick={handleExportExcel} className="flex items-center gap-1.5 px-3 py-2 bg-green-600 hover:bg-green-700 text-white rounded-lg text-sm cursor-pointer transition-colors font-medium">
            <Download className="w-4 h-4" />
            Export Excel
          </button>
          <button onClick={handleExportPDF} className="flex items-center gap-1.5 px-3 py-2 bg-red-600 hover:bg-red-700 text-white rounded-lg text-sm cursor-pointer transition-colors font-medium">
            <FileText className="w-4 h-4" />
            Export PDF
          </button>
        </div>
      </div>

      {/* Score Bar */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-5">
        <div className="flex items-center justify-between mb-3">
          <div>
            <p className="text-white font-semibold">Fleet Compliance Score</p>
            <p className="text-slate-400 text-sm">Average across all 8 vessels</p>
          </div>
          <p className={`text-4xl font-bold ${avgCompliance >= 80 ? 'text-green-400' : avgCompliance >= 60 ? 'text-yellow-400' : 'text-red-400'}`}>{avgCompliance}%</p>
        </div>
        <div className="h-3 bg-slate-700 rounded-full overflow-hidden">
          <div className={`h-full rounded-full transition-all duration-700 ${avgCompliance >= 80 ? 'bg-green-400' : avgCompliance >= 60 ? 'bg-yellow-400' : 'bg-red-400'}`} style={{ width: `${avgCompliance}%` }} />
        </div>
        <div className="grid grid-cols-3 gap-4 mt-4">
          {[
            { label: 'Secure Vessels', value: VESSELS.filter(v => v.status === 'secure').length, color: 'text-green-400' },
            { label: 'Warnings', value: VESSELS.filter(v => v.status === 'warning').length, color: 'text-yellow-400' },
            { label: 'Critical', value: VESSELS.filter(v => v.status === 'critical').length, color: 'text-red-400' },
          ].map((s, i) => (
            <div key={i} className="text-center">
              <p className={`${s.color} text-2xl font-bold`}>{s.value}</p>
              <p className="text-slate-400 text-xs">{s.label}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2">
        {FILTERS.map(f => (
          <button key={f} onClick={() => setFilter(f)} className={`px-4 py-2 rounded-lg text-sm font-medium cursor-pointer transition-colors ${filter === f ? 'bg-cyan-500 text-slate-900' : 'bg-slate-800 border border-slate-700 text-slate-400 hover:text-white'}`}>
            {f}
          </button>
        ))}
        {selected.length > 0 && (
          <div className="ml-auto">
            <button onClick={() => addToast(`Running compliance check for ${selected.length} vessel(s)...`, 'info')} className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-slate-300 rounded-lg text-sm cursor-pointer transition-colors">
              Run Check ({selected.length})
            </button>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-700 bg-slate-900/50">
                <th className="px-4 py-3 text-left">
                  <button onClick={toggleAll} className="cursor-pointer text-slate-400 hover:text-white">
                    {selected.length === filtered.length && filtered.length > 0 ? <CheckSquare className="w-4 h-4 text-cyan-400" /> : <Square className="w-4 h-4" />}
                  </button>
                </th>
                {['Vessel', 'Type', 'Status', 'Score', 'ECDIS', 'Firewall', 'AIS Auth', 'GPS', 'VPN', 'Captain'].map(h => (
                  <th key={h} className="text-left text-slate-400 text-xs font-medium px-3 py-3">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.map(v => {
                const checks = getChecks(v.compliance);
                const isSelected = selected.includes(v.id);
                return (
                  <tr key={v.id} onClick={() => setSelectedVessel(v)} className={`border-b border-slate-700/50 cursor-pointer transition-colors ${isSelected ? 'bg-cyan-500/5' : 'hover:bg-slate-700/40'}`}>
                    <td className="px-4 py-3" onClick={e => { e.stopPropagation(); toggleSelect(v.id); }}>
                      {isSelected ? <CheckSquare className="w-4 h-4 text-cyan-400" /> : <Square className="w-4 h-4 text-slate-600" />}
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        {statusIcon(v.status)}
                        <span className="text-white font-medium">{v.name}</span>
                      </div>
                    </td>
                    <td className="px-3 py-3 text-slate-400 text-xs">{v.type}</td>
                    <td className="px-3 py-3">
                      <span className={`px-2 py-0.5 rounded-full text-xs border font-medium ${statusBadge(v.status)}`}>{v.status}</span>
                    </td>
                    <td className="px-3 py-3">
                      <div className="flex items-center gap-2">
                        <div className="w-14 h-1.5 bg-slate-600 rounded-full overflow-hidden">
                          <div className={`h-full rounded-full ${v.compliance >= 80 ? 'bg-green-400' : v.compliance >= 60 ? 'bg-yellow-400' : 'bg-red-400'}`} style={{ width: `${v.compliance}%` }} />
                        </div>
                        <span className={`text-xs ${v.compliance >= 80 ? 'text-green-400' : v.compliance >= 60 ? 'text-yellow-400' : 'text-red-400'}`}>{v.compliance}%</span>
                      </div>
                    </td>
                    {checks.map((c, i) => (
                      <td key={i} className="px-3 py-3 text-center">
                        <span className={`text-xs font-semibold ${c.pass ? 'text-green-400' : 'text-red-400'}`}>{c.pass ? '✓' : '✗'}</span>
                      </td>
                    ))}
                    <td className="px-3 py-3 text-slate-400 text-xs whitespace-nowrap">{v.captain.replace('Capt. ', '')}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        <div className="px-4 py-3 border-t border-slate-700 flex items-center justify-between">
          <p className="text-slate-500 text-xs">Showing {filtered.length} of {VESSELS.length} vessels</p>
          <div className="flex gap-2">
            <button onClick={handleExportExcel} className="flex items-center gap-1 px-3 py-1.5 bg-green-600/20 border border-green-600/40 text-green-400 rounded-lg text-xs cursor-pointer hover:bg-green-600/30 transition-colors">
              <Download className="w-3 h-3" /> Excel
            </button>
            <button onClick={handleExportPDF} className="flex items-center gap-1 px-3 py-1.5 bg-red-600/20 border border-red-600/40 text-red-400 rounded-lg text-xs cursor-pointer hover:bg-red-600/30 transition-colors">
              <FileText className="w-3 h-3" /> PDF
            </button>
          </div>
        </div>
      </div>

      {/* Compliance Detail Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {[
          { label: 'IMO 2021 Compliance', value: '87%', color: 'text-cyan-400', bg: 'bg-cyan-400/10 border-cyan-400/30', detail: '7 of 8 vessels compliant' },
          { label: 'NIST Framework', value: '79%', color: 'text-purple-400', bg: 'bg-purple-400/10 border-purple-400/30', detail: 'Identify & Protect phases complete' },
          { label: 'ISM Code', value: '94%', color: 'text-green-400', bg: 'bg-green-400/10 border-green-400/30', detail: 'Annual audit passed' },
          { label: 'Data Protection', value: '91%', color: 'text-orange-400', bg: 'bg-orange-400/10 border-orange-400/30', detail: 'GDPR controls in place' },
        ].map((c, i) => (
          <div key={i} onClick={() => addToast(`${c.label}: ${c.value} — ${c.detail}`, 'info')} className={`${c.bg} border rounded-xl p-4 cursor-pointer hover:scale-105 transition-transform`}>
            <p className={`${c.color} text-2xl font-bold`}>{c.value}</p>
            <p className="text-white text-sm font-medium mt-1">{c.label}</p>
            <p className="text-slate-400 text-xs mt-0.5">{c.detail}</p>
          </div>
        ))}
      </div>

      <VesselModal vessel={selectedVessel} onClose={() => setSelectedVessel(null)} />
    </div>
  );
}
