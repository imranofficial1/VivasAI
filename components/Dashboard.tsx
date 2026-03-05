
import React, { useMemo, useState, useEffect } from 'react';
import { 
  AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, 
  BarChart, Bar, LineChart, Line, ScatterChart, Scatter, ZAxis, Legend 
} from 'recharts';
import { HistoryItem } from '../types';
import { translations, Language } from '../translations';
import { 
  Download, TrendingUp, Activity, AlertCircle, Table as TableIcon, 
  BarChart3, LineChart as LineChartIcon, ScatterChart as ScatterIcon, 
  Clock, ShieldCheck, Pill, MapPin, ExternalLink, FileText, 
  Layers as LayersIcon, Cpu, Globe, Zap
} from 'lucide-react';
import html2canvas from 'html2canvas';
import LandSimulation from './LandSimulation';

interface DashboardProps {
  history: HistoryItem[];
  lang: Language;
  videoUrl?: string | null;
}

const Dashboard: React.FC<DashboardProps> = ({ history, lang, videoUrl }) => {
  const t = translations[lang];
  const [monitoringSeconds, setMonitoringSeconds] = useState(0);
  const [activeSimulation, setActiveSimulation] = useState('Neural Processing');

  useEffect(() => {
    const interval = setInterval(() => {
      setMonitoringSeconds(prev => prev + 1);
      const processes = ['Neural Processing', 'Spectral Analysis', 'Spatial Mapping', 'Biomass Estimation', 'Risk Assessment'];
      setActiveSimulation(processes[Math.floor(Math.random() * processes.length)]);
    }, 1000);
    return () => clearInterval(interval);
  }, []);

  const formatTime = (seconds: number) => {
    const h = Math.floor(seconds / 3600);
    const m = Math.floor((seconds % 3600) / 60);
    const s = seconds % 60;
    return `${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  const lastResult = history[0]?.analysis;

  const chartData = useMemo(() => {
    if (history.length < 5) {
      return [
        { time: '08:00', count: 45, health: 88, stress: 12, growth: 2.4 },
        { time: '10:00', count: 48, health: 92, stress: 8, growth: 2.6 },
        { time: '12:00', count: 46, health: 85, stress: 15, growth: 2.3 },
        { time: '14:00', count: 52, health: 89, stress: 11, growth: 2.8 },
        { time: '16:00', count: 50, health: 91, stress: 9, growth: 2.7 },
      ];
    }
    return history.map(h => ({
      time: h.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      count: parseInt(h.analysis.totalCrops) || 0,
      health: h.analysis.healthStatus.toLowerCase().includes('good') || h.analysis.healthStatus.toLowerCase().includes('optimal') ? 95 : 70,
      stress: h.analysis.healthStatus.toLowerCase().includes('stress') ? 40 : 10,
      growth: Math.random() * 3 + 1
    })).reverse();
  }, [history]);

  const liveCounts = useMemo(() => {
    const counts = { normal: 0, medium: 0, low: 0, high: 0 };
    if (history.length === 0) return { normal: 42, medium: 12, low: 5, high: 2 };
    
    history.forEach(h => {
      const status = h.analysis.healthStatus.toLowerCase();
      if (status.includes('optimal') || status.includes('healthy')) counts.normal++;
      else if (status.includes('stress')) counts.medium++;
      else if (status.includes('pest') || status.includes('deficiency')) counts.high++;
      else counts.low++;
    });
    return counts;
  }, [history]);

  const handleDownload = async (chartId: string, chartName: string) => {
    const element = document.getElementById(chartId);
    if (!element) return;

    try {
      const canvas = await html2canvas(element, {
        backgroundColor: '#ffffff',
        scale: 2, // Higher resolution
        logging: false,
        useCORS: true
      });
      
      const image = canvas.toDataURL('image/png', 1.0);
      const link = document.createElement('a');
      link.download = `${chartName.toLowerCase().replace(/\s+/g, '_')}_${new Date().getTime()}.png`;
      link.href = image;
      link.click();
    } catch (error) {
      console.error('Error exporting chart:', error);
      alert('Failed to export chart. Please try again.');
    }
  };

  return (
    <div className="space-y-8 max-w-7xl mx-auto pb-24 px-4 sm:px-6">
      {/* Simulation & Live Status Header */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-slate-900 rounded-[2.5rem] p-8 text-white relative overflow-hidden group">
          <div className="absolute top-0 right-0 p-8 opacity-10 group-hover:opacity-20 transition-opacity">
            <Globe className="w-48 h-48" />
          </div>
          <div className="relative z-10 space-y-6">
            <div className="flex items-center gap-3">
              <div className="w-3 h-3 bg-emerald-500 rounded-full animate-ping"></div>
              <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-[0.2em]">System Live</span>
            </div>
            <h2 className="text-4xl font-light tracking-tight">
              Current Simulation: <span className="font-bold text-emerald-400">{activeSimulation}</span>
            </h2>
            <div className="flex flex-wrap gap-6 pt-4">
              <div className="flex items-center gap-3">
                <Cpu className="w-5 h-5 text-slate-400" />
                <div>
                  <p className="text-[10px] font-bold text-slate-500 uppercase">Engine Load</p>
                  <p className="text-sm font-bold">42.8 GFLOPS</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <Zap className="w-5 h-5 text-emerald-400" />
                <div>
                  <p className="text-[10px] font-bold text-slate-500 uppercase">Latency</p>
                  <p className="text-sm font-bold">12ms</p>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <LayersIcon className="w-5 h-5 text-blue-400" />
                <div>
                  <p className="text-[10px] font-bold text-slate-500 uppercase">Active Layers</p>
                  <p className="text-sm font-bold">5 Stratigraphic</p>
                </div>
              </div>
            </div>
          </div>
        </div>
        
        <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-200 flex flex-col justify-center space-y-4">
          <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Monitoring Duration</p>
          <h3 className="text-6xl font-extrabold text-slate-900 font-mono tracking-tighter">
            {formatTime(monitoringSeconds)}
          </h3>
          <div className="flex items-center gap-2 text-emerald-600 font-bold text-xs">
            <Activity className="w-4 h-4" />
            Stable Connection
          </div>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 flex items-center justify-between group hover:border-emerald-200 transition-colors">
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t.monitoringTime}</p>
            <h3 className="text-4xl font-extrabold text-slate-900 mt-1 font-mono">
              {formatTime(monitoringSeconds)}
            </h3>
          </div>
          <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 group-hover:scale-110 transition-transform">
            <Clock className="w-7 h-7" />
          </div>
        </div>
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 flex items-center justify-between group hover:border-emerald-200 transition-colors">
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t.avgPlantCount}</p>
            <h3 className="text-4xl font-extrabold text-slate-900 mt-1">
              {history.length > 0 ? (history.reduce((a,b) => a + (parseInt(b.analysis.totalCrops)||0), 0) / history.length).toFixed(0) : 48}
            </h3>
          </div>
          <div className="w-14 h-14 bg-emerald-50 rounded-2xl flex items-center justify-center text-emerald-600 group-hover:scale-110 transition-transform">
            <TrendingUp className="w-7 h-7" />
          </div>
        </div>
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 flex items-center justify-between group hover:border-blue-200 transition-colors">
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t.systemHealth}</p>
            <h3 className="text-4xl font-extrabold text-blue-600 mt-1 uppercase">Active</h3>
          </div>
          <div className="w-14 h-14 bg-blue-50 rounded-2xl flex items-center justify-center text-blue-600 group-hover:scale-110 transition-transform">
            <Activity className="w-7 h-7" />
          </div>
        </div>
        <div className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 flex items-center justify-between group hover:border-red-200 transition-colors">
          <div>
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t.activeAlerts}</p>
            <h3 className="text-4xl font-extrabold text-red-600 mt-1">
              {history.filter(h => !h.analysis.edgeAlert.toLowerCase().includes('nominal') && !h.analysis.edgeAlert.toLowerCase().includes('normal')).length || 0}
            </h3>
          </div>
          <div className="w-14 h-14 bg-red-50 rounded-2xl flex items-center justify-center text-red-600 group-hover:scale-110 transition-transform">
            <AlertCircle className="w-7 h-7" />
          </div>
        </div>
      </div>

      {/* 3D Simulation Section */}
      <LandSimulation videoUrl={videoUrl} />

      {/* Live Counts Table */}
      <div className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden">
        <div className="px-8 py-6 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <TableIcon className="w-5 h-5 text-emerald-600" />
            <h3 className="font-bold text-slate-900">{t.liveCounts}</h3>
          </div>
          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Real-time Distribution</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50/50">
                <th className="px-8 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Possibility Level</th>
                <th className="px-8 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Current Count</th>
                <th className="px-8 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Percentage</th>
                <th className="px-8 py-4 text-[10px] font-bold text-slate-500 uppercase tracking-widest">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {[
                { label: t.normal, count: liveCounts.normal, color: 'text-emerald-600', bg: 'bg-emerald-50' },
                { label: t.medium, count: liveCounts.medium, color: 'text-blue-600', bg: 'bg-blue-50' },
                { label: t.low, count: liveCounts.low, color: 'text-amber-600', bg: 'bg-amber-50' },
                { label: t.high, count: liveCounts.high, color: 'text-red-600', bg: 'bg-red-50' },
              ].map((row, i) => (
                <tr key={i} className="hover:bg-slate-50/30 transition-colors">
                  <td className="px-8 py-5 font-bold text-slate-700">{row.label}</td>
                  <td className="px-8 py-5 font-mono text-slate-900">{row.count}</td>
                  <td className="px-8 py-5">
                    <div className="flex items-center gap-3">
                      <div className="flex-1 h-2 bg-slate-100 rounded-full overflow-hidden">
                        <div className={`h-full ${row.bg.replace('bg-', 'bg-').replace('50', '500')}`} style={{ width: `${(row.count / ((Object.values(liveCounts).reduce((a: number, b: number) => a + b, 0) as number) || 1)) * 100}%` }}></div>
                      </div>
                      <span className="text-xs font-bold text-slate-500">
                        {((row.count / ((Object.values(liveCounts).reduce((a: number, b: number) => a + b, 0) as number) || 1)) * 100).toFixed(1)}%
                      </span>
                    </div>
                  </td>
                  <td className="px-8 py-5">
                    <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${row.bg} ${row.color}`}>
                      {row.count > 0 ? 'Detected' : 'Clear'}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Decision Intelligence & Treatment Plan */}
      {lastResult && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Decision Intelligence */}
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-200 space-y-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-6 h-6 text-blue-600" />
                <h3 className="text-xl font-bold text-slate-900">{t.decisionIntelligence}</h3>
              </div>
              <div className={`px-4 py-1 rounded-full text-[10px] font-bold uppercase tracking-widest ${
                lastResult.decisionIntelligence?.riskLevel === 'Low' ? 'bg-emerald-50 text-emerald-600' : 'bg-amber-50 text-amber-600'
              }`}>
                {t.riskLevel}: {lastResult.decisionIntelligence?.riskLevel}
              </div>
            </div>

            <div className="space-y-6">
              <div className="p-6 bg-blue-50/50 rounded-2xl border border-blue-100">
                <p className="text-[10px] font-bold text-blue-400 uppercase tracking-widest mb-2">{t.whyRecommendation}</p>
                <p className="text-sm font-medium text-slate-700 leading-relaxed">{lastResult.decisionIntelligence?.reason}</p>
              </div>

              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">{t.dataInfluenced}</p>
                <div className="flex flex-wrap gap-2">
                  {lastResult.decisionIntelligence?.dataInfluenced.map((data, i) => (
                    <span key={i} className="px-3 py-1 bg-slate-100 text-slate-600 rounded-lg text-[10px] font-bold uppercase tracking-wider">
                      {data}
                    </span>
                  ))}
                </div>
              </div>

              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-3">{t.preventiveMeasures}</p>
                <ul className="space-y-2">
                  {lastResult.decisionIntelligence?.preventiveMeasures.map((measure, i) => (
                    <li key={i} className="flex items-center gap-3 text-xs font-medium text-slate-600">
                      <div className="w-1.5 h-1.5 bg-blue-400 rounded-full"></div>
                      {measure}
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>

          {/* Treatment Plan */}
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-200 space-y-8">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <Pill className="w-6 h-6 text-emerald-600" />
                <h3 className="text-xl font-bold text-slate-900">{t.treatmentPlan}</h3>
              </div>
              <button className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-400 hover:text-emerald-600">
                <FileText className="w-5 h-5" />
              </button>
            </div>

            <div className="space-y-6">
              <div className="flex items-center justify-between p-6 bg-emerald-50/50 rounded-2xl border border-emerald-100">
                <div>
                  <p className="text-[10px] font-bold text-emerald-400 uppercase tracking-widest mb-1">Recommended Product</p>
                  <p className="text-xl font-extrabold text-emerald-700">{lastResult.treatment?.name}</p>
                </div>
                <div className="px-3 py-1 bg-emerald-100 text-emerald-600 rounded-lg text-[10px] font-bold uppercase tracking-wider">
                  {lastResult.treatment?.type}
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{t.dosage}</p>
                  <p className="text-sm font-bold text-slate-700">{lastResult.treatment?.dosage}</p>
                </div>
                <div className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{t.applicationMethod}</p>
                  <p className="text-sm font-bold text-slate-700">{lastResult.treatment?.method}</p>
                </div>
              </div>

              <div className="p-6 bg-slate-900 rounded-2xl text-white">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">{t.improvementExpected}</p>
                <p className="text-sm font-medium leading-relaxed text-slate-200">{lastResult.treatment?.improvement}</p>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Nearby Shops & History Comparison */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        {/* Nearby Shops */}
        <div className="lg:col-span-2 bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-200 space-y-8">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <MapPin className="w-6 h-6 text-red-500" />
              <h3 className="text-xl font-bold text-slate-900">{t.nearbyShops}</h3>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {lastResult?.nearbyShops?.map((shop, i) => (
              <div key={i} className="p-6 bg-slate-50 rounded-2xl border border-slate-100 space-y-4 group hover:border-red-200 transition-colors">
                <div>
                  <h4 className="font-bold text-slate-900 group-hover:text-red-600 transition-colors">{shop.name}</h4>
                  <p className="text-[10px] text-slate-400 font-medium uppercase tracking-widest">{shop.location}</p>
                </div>
                <div className="flex items-center justify-between pt-4 border-t border-slate-200">
                  <span className="text-xs font-bold text-slate-500">{shop.distance}</span>
                  <button className="p-2 bg-white rounded-lg shadow-sm border border-slate-200 text-slate-400 hover:text-red-500 transition-colors">
                    <ExternalLink className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Treatment History Logs */}
        <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white space-y-8">
          <div className="flex items-center justify-between">
             <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t.treatmentLogs}</h4>
             <Activity className="w-5 h-5 text-emerald-400" />
          </div>
          
          <div className="space-y-6">
            {history.filter(h => h.analysis.treatment).slice(0, 3).map((h, i) => (
              <div key={i} className="flex gap-4">
                <div className="w-1 h-12 bg-emerald-500/30 rounded-full flex-shrink-0"></div>
                <div>
                  <p className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">
                    {h.timestamp.toLocaleDateString()}
                  </p>
                  <p className="text-sm font-bold text-slate-200">{h.analysis.treatment?.name}</p>
                  <p className="text-[10px] text-emerald-400 font-bold uppercase tracking-widest">Applied</p>
                </div>
              </div>
            ))}
            {history.length === 0 && (
              <div className="py-10 text-center opacity-30">
                <Pill className="w-10 h-10 mx-auto mb-3" />
                <p className="text-xs font-bold uppercase tracking-widest">No Logs Found</p>
              </div>
            )}
          </div>

          <button className="w-full py-4 bg-emerald-600 rounded-2xl font-bold text-sm hover:bg-emerald-700 transition-all shadow-lg shadow-emerald-900/40 flex items-center justify-center gap-3">
            <Download className="w-4 h-4" />
            {t.downloadReport}
          </button>
        </div>
      </div>

      {/* Research Charts Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Bar Chart - Population Trend */}
        <div id="chart-population" className="bg-white p-10 rounded-3xl shadow-sm border border-slate-200 space-y-8">
          <div className="flex items-center justify-between border-b border-slate-100 pb-6">
            <div className="space-y-1">
              <h3 className="font-serif italic text-2xl text-slate-900">{t.populationTrend}</h3>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Fig 1.1: Temporal distribution of plant density</p>
            </div>
            <button 
              onClick={() => handleDownload('chart-population', 'Population Trend')}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-400 hover:text-emerald-600"
              title={t.downloadChart}
            >
              <Download className="w-5 h-5" />
            </button>
          </div>
          <div className="h-80 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="0" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="time" fontSize={9} fontWeight="bold" tick={{fill: '#64748b'}} axisLine={{stroke: '#e2e8f0'}} tickLine={false} />
                <YAxis fontSize={9} fontWeight="bold" tick={{fill: '#64748b'}} axisLine={{stroke: '#e2e8f0'}} tickLine={false} />
                <Tooltip 
                  contentStyle={{ borderRadius: '0px', border: '1px solid #e2e8f0', boxShadow: 'none', fontSize: '11px', fontFamily: 'serif' }}
                  cursor={{fill: '#f8fafc'}}
                />
                <Bar dataKey="count" fill="#0f172a" radius={0} barSize={24} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Line Chart - Health Stability */}
        <div id="chart-health" className="bg-white p-10 rounded-3xl shadow-sm border border-slate-200 space-y-8">
          <div className="flex items-center justify-between border-b border-slate-100 pb-6">
            <div className="space-y-1">
              <h3 className="font-serif italic text-2xl text-slate-900">{t.healthStability}</h3>
              <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Fig 1.2: Health index vs Stress variance</p>
            </div>
            <button 
              onClick={() => handleDownload('chart-health', 'Health Stability')}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-400 hover:text-blue-600"
              title={t.downloadChart}
            >
              <Download className="w-5 h-5" />
            </button>
          </div>
          <div className="h-80 w-full relative">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="0" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="time" fontSize={9} fontWeight="bold" tick={{fill: '#64748b'}} axisLine={{stroke: '#e2e8f0'}} tickLine={false} />
                <YAxis fontSize={9} fontWeight="bold" tick={{fill: '#64748b'}} axisLine={{stroke: '#e2e8f0'}} tickLine={false} domain={[0, 100]} />
                <Tooltip 
                  contentStyle={{ borderRadius: '0px', border: '1px solid #e2e8f0', boxShadow: 'none', fontSize: '11px', fontFamily: 'serif' }}
                />
                <Legend iconType="square" wrapperStyle={{fontSize: '9px', fontWeight: 'bold', paddingTop: '20px', textTransform: 'uppercase', letterSpacing: '0.05em'}} />
                <Line type="monotone" dataKey="health" stroke="#0f172a" strokeWidth={2} dot={{r: 3, fill: '#0f172a'}} activeDot={{r: 5}} name="Health Index" />
                <Line type="monotone" dataKey="stress" stroke="#94a3b8" strokeWidth={2} strokeDasharray="5 5" dot={{r: 3, fill: '#94a3b8'}} activeDot={{r: 5}} name="Stress Level" />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Scatter Chart - Growth Correlation */}
        <div id="chart-growth" className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <ScatterIcon className="w-5 h-5 text-amber-600" />
              <h3 className="font-bold text-slate-900">Growth Correlation Matrix</h3>
            </div>
            <button 
              onClick={() => handleDownload('chart-growth', 'Growth Correlation')}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-400 hover:text-amber-600"
              title={t.downloadChart}
            >
              <Download className="w-5 h-5" />
            </button>
          </div>
          <div className="h-72 w-full relative min-h-[288px]">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
              <ScatterChart margin={{ top: 20, right: 20, bottom: 20, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis type="number" dataKey="count" name="Plant Count" unit=" units" fontSize={10} fontWeight="bold" axisLine={false} tickLine={false} />
                <YAxis type="number" dataKey="growth" name="Growth Rate" unit=" mm/d" fontSize={10} fontWeight="bold" axisLine={false} tickLine={false} />
                <ZAxis type="number" dataKey="health" range={[50, 400]} name="Health" />
                <Tooltip cursor={{ strokeDasharray: '3 3' }} />
                <Scatter name="Crop Data Points" data={chartData} fill="#f59e0b" />
              </ScatterChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Area Chart - Cumulative Impact */}
        <div id="chart-biomass" className="bg-white p-8 rounded-3xl shadow-sm border border-slate-200 space-y-6">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <TrendingUp className="w-5 h-5 text-emerald-600" />
              <h3 className="font-bold text-slate-900">Cumulative Biomass Index</h3>
            </div>
            <button 
              onClick={() => handleDownload('chart-biomass', 'Biomass Index')}
              className="p-2 hover:bg-slate-100 rounded-lg transition-colors text-slate-400 hover:text-emerald-600"
              title={t.downloadChart}
            >
              <Download className="w-5 h-5" />
            </button>
          </div>
          <div className="h-72 w-full relative min-h-[288px]">
            <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={0}>
              <AreaChart data={chartData}>
                <defs>
                  <linearGradient id="colorGrowth" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#10b981" stopOpacity={0.3}/>
                    <stop offset="95%" stopColor="#10b981" stopOpacity={0}/>
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                <XAxis dataKey="time" fontSize={10} fontWeight="bold" tick={{fill: '#94a3b8'}} axisLine={false} tickLine={false} />
                <YAxis fontSize={10} fontWeight="bold" tick={{fill: '#94a3b8'}} axisLine={false} tickLine={false} />
                <Tooltip />
                <Area type="monotone" dataKey="growth" stroke="#10b981" strokeWidth={3} fillOpacity={1} fill="url(#colorGrowth)" />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
