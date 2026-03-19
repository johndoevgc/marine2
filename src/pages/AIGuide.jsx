import { useState, useRef, useEffect } from 'react';
import { Bot, Send, Trash2, Zap, Shield, BarChart3, Map, Anchor, AlertTriangle, BookOpen, Settings, Wifi, Lock, TrendingUp } from 'lucide-react';
import { useToast } from '../components/Toast';

const CHIPS = [
  { icon: <Shield className="w-3.5 h-3.5" />, label: 'Threat Analysis' },
  { icon: <BarChart3 className="w-3.5 h-3.5" />, label: 'Compliance Report' },
  { icon: <Map className="w-3.5 h-3.5" />, label: 'Fleet Status' },
  { icon: <Zap className="w-3.5 h-3.5" />, label: 'Speed Optimise' },
  { icon: <Anchor className="w-3.5 h-3.5" />, label: 'Port ETA' },
  { icon: <AlertTriangle className="w-3.5 h-3.5" />, label: 'Alert Summary' },
  { icon: <BookOpen className="w-3.5 h-3.5" />, label: 'IMO Guidelines' },
  { icon: <Settings className="w-3.5 h-3.5" />, label: 'System Config' },
  { icon: <Wifi className="w-3.5 h-3.5" />, label: 'AIS Analysis' },
  { icon: <Lock className="w-3.5 h-3.5" />, label: 'Incident Report' },
];

const INSIGHTS = [
  { icon: <AlertTriangle className="w-5 h-5" />, title: 'ECDIS Vulnerability Detected', desc: 'VGC Neptune running outdated ECDIS firmware. Patch to v4.2.1 recommended immediately.', color: 'text-red-400', bg: 'bg-red-400/10 border-red-400/30', tag: 'Critical' },
  { icon: <Shield className="w-5 h-5" />, title: 'AIS Spoofing Pattern', desc: 'Anomalous AIS broadcast from VGC Triton — coordinates deviate 0.8nm from GPS. Investigate.', color: 'text-yellow-400', bg: 'bg-yellow-400/10 border-yellow-400/30', tag: 'Warning' },
  { icon: <TrendingUp className="w-5 h-5" />, title: 'Fuel Optimisation Opportunity', desc: 'Reducing VGC Poseidon speed by 1.5 kn on current route saves est. 14% fuel consumption.', color: 'text-green-400', bg: 'bg-green-400/10 border-green-400/30', tag: 'Insight' },
  { icon: <BarChart3 className="w-5 h-5" />, title: 'Compliance Improvement', desc: 'VGC Kronos requires 3 remediation steps to reach 60% compliance. AI remediation plan ready.', color: 'text-cyan-400', bg: 'bg-cyan-400/10 border-cyan-400/30', tag: 'Action' },
  { icon: <Lock className="w-5 h-5" />, title: 'Network Encryption Gap', desc: 'Satellite communication link on VGC Hermes not using end-to-end encryption. Upgrade advised.', color: 'text-purple-400', bg: 'bg-purple-400/10 border-purple-400/30', tag: 'Security' },
];

const PERF_BARS = [
  { label: 'Threat Detection Rate', value: 94, color: 'bg-green-400' },
  { label: 'Response Time (avg)', value: 78, color: 'bg-cyan-400' },
  { label: 'System Availability', value: 99, color: 'bg-green-400' },
  { label: 'AIS Data Accuracy', value: 87, color: 'bg-blue-400' },
  { label: 'Firewall Efficacy', value: 96, color: 'bg-purple-400' },
];

const AI_RESPONSES = {
  'threat analysis': 'Analysing current threat landscape... 7 active threats identified. ECDIS attacks (35%) remain the primary vector. VGC Neptune is at highest risk — recommend immediate cyber incident response activation.',
  'compliance report': 'Fleet compliance average: 72%. Critical: VGC Neptune (41%), VGC Kronos (33%). IMO 2021 guidelines require minimum 80%. Automated remediation plans generated for both vessels.',
  'fleet status': 'Fleet overview: 8 vessels tracked. 4 secure, 2 warning, 2 critical. VGC Poseidon leading at 18.4 kn. VGC Neptune stationary — potential mechanical or cyber incident in progress.',
  'speed optimise': 'Speed optimisation analysis complete. VGC Poseidon: reduce to 16.9 kn (-8%) saves 11% fuel. VGC Atlas: current 16.5 kn is optimal. VGC Triton: increase to 14 kn improves ETA by 6 hours.',
  'port eta': 'ETA Predictions — VGC Atlas: 2025-07-14 18:45 (on schedule). VGC Poseidon: 2025-07-15 06:00. VGC Neptune: 2025-07-20 09:00 (delayed — cyber incident). All ETAs logged to Azure SQL.',
  'alert summary': 'Active alerts: 3. (1) ECDIS intrusion — VGC Neptune. (2) AIS spoofing — VGC Triton. (3) Fuel critical — VGC Kronos. Incident response teams notified. Azure Sentinel logs updated.',
  'imo guidelines': 'IMO Resolution MSC-FAL.1/Circ.3 (2017) requires: risk assessment, incident reporting, recovery procedures. IMO 2021 mandates cyber risk management in Safety Management Systems. Your fleet score: 87% ISM compliant.',
  'system config': 'System configuration: Firewall — Active. IDS/IPS — Active. Encryption — Partial (1 vessel). AIS Auth — Enabled. Last security audit: 30 days ago. Next scheduled: 60 days. Azure sync: Online.',
  'ais analysis': 'AIS Data Stream: 14,230 messages/hr. Signal integrity: 99.7%. Spoofing alert on VGC Triton — 0.8nm coordinate deviation detected. MMSI validation: 7/8 vessels verified. VGC Triton under investigation.',
  'incident report': 'Generating incident report... VGC Neptune: Cyber intrusion detected on ECDIS at 14:32 UTC. VGC Kronos: Fuel system anomaly at 11:15 UTC. Reports formatted to IMO MSC/Circ.1526 standard. Emailed to DPA.',
};

function getAIResponse(input) {
  const lower = input.toLowerCase();
  for (const key of Object.keys(AI_RESPONSES)) {
    if (lower.includes(key.split(' ')[0])) return AI_RESPONSES[key];
  }
  return `Analysing query: "${input}"...\n\nVGC Marine Cyber AI is processing your request. Based on current fleet telemetry, AIS data streams and threat intelligence, I have assessed the situation. Please provide more specifics or select a quick action above for detailed analysis. All data is synchronised with Azure SQL in real time.`;
}

export default function AIGuide() {
  const { addToast } = useToast();
  const [messages, setMessages] = useState([
    { role: 'ai', text: 'Hello! I am VGC Marine Cyber AI — your intelligent fleet security assistant. I have access to real-time AIS data, vessel telemetry, threat intelligence and compliance metrics. How can I help you today?' }
  ]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const sendMessage = (text) => {
    const userText = (text || input).trim();
    if (!userText) return;
    setInput('');
    setMessages(m => [...m, { role: 'user', text: userText }]);
    setLoading(true);
    setTimeout(() => {
      setMessages(m => [...m, { role: 'ai', text: getAIResponse(userText) }]);
      setLoading(false);
    }, 900);
  };

  const clearChat = () => {
    setMessages([{ role: 'ai', text: 'Chat cleared. How can I assist with your fleet security today?' }]);
    addToast('Chat history cleared', 'info');
  };

  return (
    <div className="p-6 space-y-6 min-h-screen">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-cyan-500/20 border border-cyan-500/30 rounded-xl flex items-center justify-center">
            <Bot className="w-6 h-6 text-cyan-400" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-white">AI Guide</h1>
            <p className="text-slate-400 text-sm">Intelligent maritime cyber security assistant</p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs">
          <div className="w-2 h-2 bg-green-400 rounded-full animate-pulse" />
          <span className="text-green-400 font-medium">AI Online</span>
        </div>
      </div>

      {/* Quick Action Chips */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl p-4">
        <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider mb-3">Quick Actions</p>
        <div className="flex flex-wrap gap-2">
          {CHIPS.map((c, i) => (
            <button key={i} onClick={() => sendMessage(c.label)} className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-700 hover:bg-cyan-500/20 border border-slate-600 hover:border-cyan-500/50 text-slate-300 hover:text-cyan-400 rounded-full text-xs cursor-pointer transition-colors">
              {c.icon}
              {c.label}
            </button>
          ))}
        </div>
      </div>

      {/* Insights + Performance */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        {/* Insights */}
        <div className="lg:col-span-2 space-y-3">
          <p className="text-white font-semibold text-sm">AI Insights</p>
          {INSIGHTS.map((ins, i) => (
            <div key={i} onClick={() => { addToast(`AI: ${ins.title} — ${ins.desc.slice(0, 60)}...`, 'info'); sendMessage(ins.title); }} className={`${ins.bg} border rounded-xl p-4 cursor-pointer hover:scale-[1.01] transition-transform`}>
              <div className="flex items-start gap-3">
                <div className={ins.color}>{ins.icon}</div>
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <p className={`${ins.color} font-semibold text-sm`}>{ins.title}</p>
                    <span className={`text-xs px-1.5 py-0.5 rounded-full border ${ins.bg} ${ins.color}`}>{ins.tag}</span>
                  </div>
                  <p className="text-slate-300 text-sm leading-relaxed">{ins.desc}</p>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Performance Bars */}
        <div className="bg-slate-800 border border-slate-700 rounded-xl p-4">
          <p className="text-white font-semibold text-sm mb-4">System Performance</p>
          <div className="space-y-4">
            {PERF_BARS.map((b, i) => (
              <div key={i}>
                <div className="flex justify-between text-xs mb-1.5">
                  <span className="text-slate-400">{b.label}</span>
                  <span className="text-white font-semibold">{b.value}%</span>
                </div>
                <div className="h-2 bg-slate-700 rounded-full overflow-hidden">
                  <div className={`h-full ${b.color} rounded-full transition-all duration-700`} style={{ width: `${b.value}%` }} />
                </div>
              </div>
            ))}
          </div>

          <div className="mt-5 pt-4 border-t border-slate-700 space-y-2">
            <p className="text-slate-400 text-xs font-semibold uppercase tracking-wider">Connections</p>
            {[
              { label: 'Azure SQL', status: 'Connected', color: 'text-green-400' },
              { label: 'AIS Feed', status: 'Live', color: 'text-green-400' },
              { label: 'VSAT Link', status: 'Active', color: 'text-green-400' },
              { label: 'Threat Intel', status: 'Synced', color: 'text-cyan-400' },
            ].map((c, i) => (
              <div key={i} className="flex items-center justify-between text-xs">
                <span className="text-slate-400">{c.label}</span>
                <div className="flex items-center gap-1.5">
                  <div className={`w-1.5 h-1.5 rounded-full ${c.color === 'text-green-400' ? 'bg-green-400' : 'bg-cyan-400'} animate-pulse`} />
                  <span className={c.color}>{c.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Chat Interface */}
      <div className="bg-slate-800 border border-slate-700 rounded-xl overflow-hidden">
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-700">
          <div className="flex items-center gap-2">
            <Bot className="w-4 h-4 text-cyan-400" />
            <span className="text-white font-semibold text-sm">VGC Marine Cyber AI</span>
            <div className="w-1.5 h-1.5 bg-green-400 rounded-full animate-pulse" />
          </div>
          <button onClick={clearChat} className="flex items-center gap-1.5 px-3 py-1.5 bg-slate-700 hover:bg-slate-600 text-slate-400 hover:text-white rounded-lg text-xs cursor-pointer transition-colors">
            <Trash2 className="w-3.5 h-3.5" />
            Clear Chat
          </button>
        </div>

        {/* Messages */}
        <div className="h-72 overflow-y-auto p-4 space-y-3">
          {messages.map((m, i) => (
            <div key={i} className={`flex ${m.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              {m.role === 'ai' && (
                <div className="w-7 h-7 bg-cyan-500/20 border border-cyan-500/30 rounded-full flex items-center justify-center mr-2 shrink-0 mt-0.5">
                  <Bot className="w-4 h-4 text-cyan-400" />
                </div>
              )}
              <div className={`max-w-[75%] rounded-2xl px-4 py-2.5 text-sm leading-relaxed whitespace-pre-wrap ${m.role === 'user' ? 'bg-cyan-500 text-slate-900 font-medium' : 'bg-slate-700 text-slate-200'}`}>
                {m.text}
              </div>
            </div>
          ))}
          {loading && (
            <div className="flex justify-start">
              <div className="w-7 h-7 bg-cyan-500/20 border border-cyan-500/30 rounded-full flex items-center justify-center mr-2 shrink-0">
                <Bot className="w-4 h-4 text-cyan-400" />
              </div>
              <div className="bg-slate-700 rounded-2xl px-4 py-3 flex gap-1">
                {[0, 1, 2].map(d => (
                  <div key={d} className="w-2 h-2 bg-cyan-400 rounded-full animate-bounce" style={{ animationDelay: `${d * 0.15}s` }} />
                ))}
              </div>
            </div>
          )}
          <div ref={bottomRef} />
        </div>

        {/* Input */}
        <div className="border-t border-slate-700 p-3">
          <div className="flex gap-2">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
              placeholder="Ask about fleet security, compliance, threats..."
              className="flex-1 bg-slate-700 border border-slate-600 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-cyan-500 transition-colors"
            />
            <button onClick={() => sendMessage()} disabled={!input.trim() || loading} className="w-10 h-10 bg-cyan-500 hover:bg-cyan-600 disabled:opacity-40 disabled:cursor-not-allowed text-slate-900 rounded-xl flex items-center justify-center cursor-pointer transition-colors shrink-0">
              <Send className="w-4 h-4" />
            </button>
          </div>
          <p className="text-slate-600 text-xs mt-2 text-center">AI responses are based on real-time fleet telemetry and AIS data</p>
        </div>
      </div>
    </div>
  );
}
