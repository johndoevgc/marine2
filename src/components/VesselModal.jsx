import { X, Shield, MapPin, Compass, Zap, User, CheckCircle, Clock, Droplets, Activity, Map, FileText, History, MessageSquare } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useToast } from './Toast';

const statusColor = (s) =>
  s === 'secure' ? 'text-green-400' : s === 'warning' ? 'text-yellow-400' : 'text-red-400';
const statusBg = (s) =>
  s === 'secure' ? 'bg-green-400/10 border-green-400/30' : s === 'warning' ? 'bg-yellow-400/10 border-yellow-400/30' : 'bg-red-400/10 border-red-400/30';

export default function VesselModal({ vessel, onClose }) {
  const navigate = useNavigate();
  const { addToast } = useToast();

  if (!vessel) return null;

  const nav = (path) => { onClose(); navigate(path); };

  const cards = [
    {
      icon: <Shield className="w-5 h-5" />,
      label: 'Status',
      value: vessel.status.charAt(0).toUpperCase() + vessel.status.slice(1),
      color: statusColor(vessel.status),
      bg: statusBg(vessel.status),
      onClick: () => nav('/live-tracking'),
    },
    {
      icon: <MapPin className="w-5 h-5" />,
      label: 'Position',
      value: vessel.position,
      color: 'text-cyan-400',
      bg: 'bg-cyan-400/10 border-cyan-400/30',
      onClick: () => nav('/live-tracking'),
    },
    {
      icon: <Compass className="w-5 h-5" />,
      label: 'Heading',
      value: `${vessel.heading}°`,
      color: 'text-blue-400',
      bg: 'bg-blue-400/10 border-blue-400/30',
      onClick: () => nav('/live-tracking'),
    },
    {
      icon: <Zap className="w-5 h-5" />,
      label: 'Speed',
      value: `${vessel.speed} kn`,
      color: 'text-purple-400',
      bg: 'bg-purple-400/10 border-purple-400/30',
      onClick: () => nav('/analytics'),
    },
    {
      icon: <User className="w-5 h-5" />,
      label: 'Captain',
      value: vessel.captain,
      color: 'text-orange-400',
      bg: 'bg-orange-400/10 border-orange-400/30',
      onClick: () => addToast(`Message sent to ${vessel.captain}`, 'success'),
    },
    {
      icon: <CheckCircle className="w-5 h-5" />,
      label: 'Compliance',
      value: `${vessel.compliance}%`,
      color: vessel.compliance >= 80 ? 'text-green-400' : vessel.compliance >= 60 ? 'text-yellow-400' : 'text-red-400',
      bg: vessel.compliance >= 80 ? 'bg-green-400/10 border-green-400/30' : vessel.compliance >= 60 ? 'bg-yellow-400/10 border-yellow-400/30' : 'bg-red-400/10 border-red-400/30',
      onClick: () => nav('/compliance'),
    },
    {
      icon: <Clock className="w-5 h-5" />,
      label: 'ETA',
      value: vessel.eta,
      color: 'text-teal-400',
      bg: 'bg-teal-400/10 border-teal-400/30',
      onClick: () => addToast(`Azure SQL Voyages: ETA ${vessel.eta}`, 'info'),
    },
    {
      icon: <Droplets className="w-5 h-5" />,
      label: 'Fuel',
      value: `${vessel.fuel}%`,
      color: vessel.fuel > 50 ? 'text-green-400' : vessel.fuel > 30 ? 'text-yellow-400' : 'text-red-400',
      bg: vessel.fuel > 50 ? 'bg-green-400/10 border-green-400/30' : vessel.fuel > 30 ? 'bg-yellow-400/10 border-yellow-400/30' : 'bg-red-400/10 border-red-400/30',
      onClick: () => addToast(`AI Fuel Analysis: ${vessel.fuel}% — ${vessel.status === 'critical' ? 'Critical — refuel immediately' : vessel.fuel < 50 ? 'Below optimal — schedule refuel' : 'Levels nominal'}`, vessel.fuel > 50 ? 'success' : vessel.fuel > 30 ? 'warning' : 'warning'),
    },
  ];

  const actions = [
    { icon: <Activity className="w-4 h-4" />, label: 'AI Analysis', onClick: () => addToast(`AI analysing ${vessel.name}...`, 'info') },
    { icon: <Map className="w-4 h-4" />, label: 'Track on Map', onClick: () => nav('/live-tracking') },
    { icon: <FileText className="w-4 h-4" />, label: 'View Compliance', onClick: () => nav('/compliance') },
    { icon: <History className="w-4 h-4" />, label: 'Voyage History', onClick: () => addToast(`Loading voyage history for ${vessel.name}`, 'info') },
    { icon: <MessageSquare className="w-4 h-4" />, label: 'Send Message', onClick: () => addToast(`Message sent to ${vessel.captain}`, 'success') },
  ];

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="absolute inset-0 bg-black/60 backdrop-blur-sm" />
      <div
        className="relative bg-slate-900 border border-slate-700 rounded-2xl w-full max-w-2xl shadow-2xl overflow-hidden"
        onClick={e => e.stopPropagation()}
      >
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b border-slate-700 bg-slate-800/60">
          <div className="flex items-center gap-3">
            <div className={`w-3 h-3 rounded-full ${vessel.status === 'secure' ? 'bg-green-400' : vessel.status === 'warning' ? 'bg-yellow-400' : 'bg-red-400'} shadow-lg`} />
            <div>
              <h2 className="text-white font-bold text-lg leading-tight">{vessel.name}</h2>
              <p className="text-slate-400 text-sm">{vessel.type}</p>
            </div>
          </div>
          <button onClick={onClose} className="text-slate-400 hover:text-white cursor-pointer p-1.5 rounded-lg hover:bg-slate-700 transition-colors">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Stat Cards */}
        <div className="p-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-6">
            {cards.map((card, i) => (
              <div
                key={i}
                onClick={card.onClick}
                className={`border rounded-xl p-3 cursor-pointer hover:scale-105 transition-transform ${card.bg}`}
              >
                <div className={`${card.color} mb-1.5`}>{card.icon}</div>
                <p className="text-slate-400 text-xs mb-0.5">{card.label}</p>
                <p className={`${card.color} font-semibold text-sm leading-tight`}>{card.value}</p>
              </div>
            ))}
          </div>

          {/* Compliance bar */}
          <div className="mb-6">
            <div className="flex justify-between text-xs text-slate-400 mb-1">
              <span>Compliance Score</span>
              <span>{vessel.compliance}%</span>
            </div>
            <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
              <div
                className={`h-full rounded-full transition-all ${vessel.compliance >= 80 ? 'bg-green-400' : vessel.compliance >= 60 ? 'bg-yellow-400' : 'bg-red-400'}`}
                style={{ width: `${vessel.compliance}%` }}
              />
            </div>
          </div>

          {/* Action Buttons */}
          <div className="flex flex-wrap gap-2">
            {actions.map((a, i) => (
              <button
                key={i}
                onClick={a.onClick}
                className="flex items-center gap-1.5 px-3 py-2 bg-slate-700 hover:bg-cyan-500/20 border border-slate-600 hover:border-cyan-500/50 text-slate-300 hover:text-cyan-400 rounded-lg text-sm cursor-pointer transition-colors"
              >
                {a.icon}
                {a.label}
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
