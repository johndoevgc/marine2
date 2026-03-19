import { useNavigate } from 'react-router-dom';
import { BarChart3, TrendingUp, PieChart as PieIcon, Activity } from 'lucide-react';
import {
  LineChart, Line, BarChart, Bar, AreaChart, Area, PieChart, Pie, Cell,
  XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer
} from 'recharts';
import { VESSELS } from '../data/vessels';
import { useToast } from '../components/Toast';

const monthlyThreats = [
  { month: 'Jan', threats: 12, mitigated: 10 },
  { month: 'Feb', threats: 18, mitigated: 15 },
  { month: 'Mar', threats: 9, mitigated: 9 },
  { month: 'Apr', threats: 22, mitigated: 18 },
  { month: 'May', threats: 15, mitigated: 14 },
  { month: 'Jun', threats: 27, mitigated: 21 },
  { month: 'Jul', threats: 7, mitigated: 6 },
];

const complianceData = VESSELS.map(v => ({ name: v.name.replace('VGC ', ''), score: v.compliance }));

const fuelData = [
  { month: 'Jan', consumption: 840 },
  { month: 'Feb', consumption: 760 },
  { month: 'Mar', consumption: 910 },
  { month: 'Apr', consumption: 830 },
  { month: 'May', consumption: 780 },
  { month: 'Jun', consumption: 860 },
  { month: 'Jul', consumption: 720 },
];

const threatTypes = [
  { name: 'ECDIS Attacks', value: 35, color: '#f87171' },
  { name: 'AIS Spoofing', value: 25, color: '#facc15' },
  { name: 'GPS Jamming', value: 20, color: '#fb923c' },
  { name: 'Network Breach', value: 15, color: '#a78bfa' },
  { name: 'Ransomware', value: 5, color: '#22d3ee' },
];

const speedHistory = [
  { time: '06:00', poseidon: 18.4, triton: 12.1, neptune: 0 },
  { time: '09:00', poseidon: 19.2, triton: 11.8, neptune: 2.1 },
  { time: '12:00', poseidon: 17.9, triton: 13.0, neptune: 0 },
  { time: '15:00', poseidon: 20.1, triton: 12.4, neptune: 3.5 },
  { time: '18:00', poseidon: 18.8, triton: 11.9, neptune: 0 },
  { time: '21:00', poseidon: 19.5, triton: 12.7, neptune: 1.8 },
];

function ChartCard({ title, subtitle, icon, onClick, children, span }) {
  return (
    <div className={`bg-slate-800 border border-slate-700 rounded-xl overflow-hidden ${span || ''}`}>
      <div onClick={onClick} className="flex items-center gap-2 px-4 py-3 border-b border-slate-700 cursor-pointer hover:bg-slate-700/30 transition-colors">
        <span className="text-cyan-400">{icon}</span>
        <div>
          <p className="text-white font-semibold text-sm">{title}</p>
          {subtitle && <p className="text-slate-500 text-xs">{subtitle}</p>}
        </div>
      </div>
      <div className="p-4" style={{ height: 260 }}>
        {children}
      </div>
    </div>
  );
}

export default function Analytics() {
  const navigate = useNavigate();
  const { addToast } = useToast();

  const kpis = [
    { label: 'Total Threats', value: '110', sub: '+12% vs last month', color: 'text-red-400', bg: 'bg-red-400/10 border-red-400/30' },
    { label: 'Threats Mitigated', value: '93', sub: '84.5% mitigation rate', color: 'text-green-400', bg: 'bg-green-400/10 border-green-400/30' },
    { label: 'Avg Compliance', value: `${Math.round(VESSELS.reduce((a, v) => a + v.compliance, 0) / VESSELS.length)}%`, sub: 'Fleet average', color: 'text-cyan-400', bg: 'bg-cyan-400/10 border-cyan-400/30' },
    { label: 'Fleet Uptime', value: '99.2%', sub: 'Last 30 days', color: 'text-purple-400', bg: 'bg-purple-400/10 border-purple-400/30' },
  ];

  return (
    <div className="p-6 space-y-6 min-h-screen">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Analytics</h1>
          <p className="text-slate-400 text-sm mt-0.5">Fleet performance metrics, threat analysis and compliance trends</p>
        </div>
        <button onClick={() => navigate('/compliance')} className="px-4 py-2 bg-cyan-500 hover:bg-cyan-600 text-slate-900 font-semibold rounded-lg text-sm cursor-pointer transition-colors">
          View Compliance
        </button>
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {kpis.map((k, i) => (
          <div key={i} onClick={() => addToast(`AI Analysis: ${k.label} — ${k.value} (${k.sub})`, 'info')} className={`${k.bg} border rounded-xl p-4 cursor-pointer hover:scale-105 transition-transform`}>
            <p className={`${k.color} text-3xl font-bold`}>{k.value}</p>
            <p className="text-white text-sm font-medium mt-1">{k.label}</p>
            <p className="text-slate-400 text-xs mt-0.5">{k.sub}</p>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <ChartCard
          title="Monthly Cyber Threats"
          subtitle="Detected vs mitigated"
          icon={<Activity className="w-4 h-4" />}
          onClick={() => addToast('AI Analysis: June peak at 27 threats — 6 unmitigated incidents logged', 'warning')}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={monthlyThreats}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9' }} />
              <Legend wrapperStyle={{ color: '#94a3b8', fontSize: '12px' }} />
              <Bar dataKey="threats" fill="#f87171" radius={[3, 3, 0, 0]} name="Detected" />
              <Bar dataKey="mitigated" fill="#4ade80" radius={[3, 3, 0, 0]} name="Mitigated" />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Threat Type Distribution"
          subtitle="Breakdown by attack vector"
          icon={<PieIcon className="w-4 h-4" />}
          onClick={() => addToast('AI Analysis: ECDIS attacks are the dominant threat vector at 35%', 'warning')}
        >
          <ResponsiveContainer width="100%" height="100%">
            <PieChart>
              <Pie data={threatTypes} cx="50%" cy="50%" outerRadius={90} dataKey="value" label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`} labelLine={false} fontSize={9}>
                {threatTypes.map((entry, i) => <Cell key={i} fill={entry.color} />)}
              </Pie>
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9' }} />
            </PieChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Vessel Compliance Scores"
          subtitle="Current compliance by vessel"
          icon={<BarChart3 className="w-4 h-4" />}
          onClick={() => addToast('AI Analysis: 2 vessels below 50% compliance — immediate action required', 'warning')}
        >
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={complianceData} layout="vertical">
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis type="number" domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 10 }} />
              <YAxis type="category" dataKey="name" tick={{ fill: '#64748b', fontSize: 10 }} width={60} />
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9' }} />
              <Bar dataKey="score" fill="#22d3ee" radius={[0, 3, 3, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </ChartCard>

        <ChartCard
          title="Fuel Consumption Trend"
          subtitle="Monthly fleet fuel usage (MT)"
          icon={<TrendingUp className="w-4 h-4" />}
          onClick={() => addToast('AI Fuel Analysis: July shows 16% improvement vs peak March consumption', 'success')}
        >
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={fuelData}>
              <defs>
                <linearGradient id="fuelGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#fb923c" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#fb923c" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="month" tick={{ fill: '#64748b', fontSize: 11 }} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9' }} />
              <Area type="monotone" dataKey="consumption" stroke="#fb923c" strokeWidth={2} fill="url(#fuelGrad)" name="Fuel (MT)" />
            </AreaChart>
          </ResponsiveContainer>
        </ChartCard>
      </div>

      {/* Speed History */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
        <div onClick={() => addToast('AI Speed Analysis: VGC Poseidon averaging 19.0 kn — optimal for route efficiency', 'info')} className="flex items-center gap-2 px-4 py-3 border-b border-slate-700 cursor-pointer hover:bg-slate-700/30 transition-colors">
          <Activity className="w-4 h-4 text-green-400" />
          <div>
            <p className="text-white font-semibold text-sm">Speed History — Key Vessels (24h)</p>
            <p className="text-slate-500 text-xs">Poseidon · Triton · Neptune</p>
          </div>
        </div>
        <div className="p-4" style={{ height: 240 }}>
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={speedHistory}>
              <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
              <XAxis dataKey="time" tick={{ fill: '#64748b', fontSize: 11 }} />
              <YAxis tick={{ fill: '#64748b', fontSize: 11 }} />
              <Tooltip contentStyle={{ backgroundColor: '#1e293b', border: '1px solid #334155', borderRadius: '8px', color: '#f1f5f9' }} />
              <Legend wrapperStyle={{ color: '#94a3b8', fontSize: '12px' }} />
              <Line type="monotone" dataKey="poseidon" stroke="#22d3ee" strokeWidth={2} dot={false} name="Poseidon" />
              <Line type="monotone" dataKey="triton" stroke="#a78bfa" strokeWidth={2} dot={false} name="Triton" />
              <Line type="monotone" dataKey="neptune" stroke="#f87171" strokeWidth={2} dot={false} name="Neptune" />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
