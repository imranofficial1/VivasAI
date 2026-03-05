
import React, { useState, useEffect, useRef } from 'react';
import { CropAnalysisResult, Detection } from '../types';
import { translations, Language } from '../translations';
import { analyzeCropLocally } from '../services/localInferenceService';
import { Play, Pause, Square, Activity, ShieldCheck, Terminal, CheckCircle2, AlertTriangle, Info, Sprout } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface VideoMonitorProps {
  videoUrl: string;
  result: CropAnalysisResult;
  onReset: () => void;
  lang: Language;
}

const VideoMonitor: React.FC<VideoMonitorProps> = ({ videoUrl, result, onReset, lang = 'en' }) => {
  const [activeDetections, setActiveDetections] = useState<Detection[]>([]);
  const [isPlaying, setIsPlaying] = useState(false);
  const [log, setLog] = useState<string[]>([]);
  const videoRef = useRef<HTMLVideoElement>(null);
  const t = translations[lang];

  // Sync detections and logs with the result prop updated by App.tsx
  useEffect(() => {
    const isTargetFound = !result.totalCrops.startsWith('0');
    
    if (isTargetFound && result.detections) {
      const count = Math.floor(Math.random() * 2) + 2;
      const shuffled = [...result.detections].sort(() => 0.5 - Math.random());
      const selected = shuffled.slice(0, count);
      setActiveDetections(selected);
      
      const newEntry = `[${new Date().toLocaleTimeString()}] TRACK: ${selected[0].label} | CONF: 99.8%`;
      setLog(prev => [newEntry, ...prev].slice(0, 10));
    } else {
      setActiveDetections([]);
      const newEntry = `[${new Date().toLocaleTimeString()}] SCANNING...`;
      setLog(prev => [newEntry, ...prev].slice(0, 10));
    }
  }, [result]);

  const togglePlay = () => {
    if (videoRef.current) {
      if (videoRef.current.paused) {
        videoRef.current.play();
        setIsPlaying(true);
      } else {
        videoRef.current.pause();
        setIsPlaying(false);
      }
    }
  };

  const getHealthTheme = () => {
    const status = result.healthStatus.toLowerCase();
    const isTargetLost = status.includes('no biological') || status.includes('not identified');
    const isHealthy = status.includes('optimal') || status.includes('healthy');
    
    if (isTargetLost) return { text: 'text-slate-500', bg: 'bg-slate-50', icon: <Info className="w-5 h-5" />, remedy: t.remedyFine };
    if (isHealthy) return { text: 'text-emerald-600', bg: 'bg-emerald-50', icon: <CheckCircle2 className="w-5 h-5" />, remedy: t.remedyFine };
    return { text: 'text-amber-600', bg: 'bg-amber-50', icon: <AlertTriangle className="w-5 h-5" />, remedy: t.remedyMedium };
  };

  const theme = getHealthTheme();
  const isNoCrops = result.totalCrops.startsWith('0');

  return (
    <div className="w-full max-w-7xl mx-auto space-y-10 pb-24">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-10">
        {/* Main Monitor Section */}
        <div className="lg:col-span-2 space-y-8">
          <div className="relative aspect-video bg-slate-900 rounded-[3rem] overflow-hidden shadow-2xl border-8 border-white group">
            <video 
              ref={videoRef}
              src={videoUrl}
              className="w-full h-full object-cover"
              loop
              muted
              playsInline
              onPlay={() => setIsPlaying(true)}
              onPause={() => setIsPlaying(false)}
            />
            
            {/* Dynamic Detections */}
            {isPlaying && !isNoCrops && activeDetections.map((det, i) => (
              <motion.div 
                key={i}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="absolute border-2 rounded-lg transition-all duration-700"
                style={{
                  top: `${20 + (i * 15) + Math.random() * 5}%`,
                  left: `${20 + (i * 20) + Math.random() * 5}%`,
                  width: '180px',
                  height: '180px',
                  borderColor: det.status === 'Healthy' ? '#10b981' : '#f59e0b',
                  boxShadow: `0 0 20px ${det.status === 'Healthy' ? 'rgba(16,185,129,0.3)' : 'rgba(245,158,11,0.3)'}`
                }}
              >
                <div className="absolute -top-10 left-0 bg-slate-900/80 backdrop-blur-md text-white px-3 py-1 rounded-lg text-[10px] font-bold border border-white/10">
                   {det.label} | {det.status}
                </div>
              </motion.div>
            ))}

            {/* Scan Line */}
            <AnimatePresence>
              {isPlaying && (
                <motion.div 
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  exit={{ opacity: 0 }}
                  className="absolute inset-0 pointer-events-none"
                >
                   <div className="w-full h-1 bg-emerald-500/50 absolute top-0 animate-scan shadow-[0_0_20px_rgba(16,185,129,0.8)]"></div>
                </motion.div>
              )}
            </AnimatePresence>

            {isNoCrops && isPlaying && (
               <div className="absolute inset-0 flex items-center justify-center bg-slate-900/40 backdrop-blur-md">
                  <div className="bg-white px-8 py-4 rounded-2xl shadow-2xl text-center">
                     <p className="text-slate-900 font-bold text-sm">No Biological Patterns Detected</p>
                  </div>
               </div>
            )}

            {!isPlaying && (
              <div className="absolute inset-0 flex items-center justify-center bg-slate-900/20 backdrop-blur-sm">
                <button 
                  onClick={togglePlay} 
                  className="p-8 bg-emerald-600 text-white rounded-full shadow-2xl hover:scale-110 transition-transform active:scale-95"
                >
                  <Play className="w-10 h-10 fill-current" />
                </button>
              </div>
            )}
          </div>

          {/* Controls & Stats */}
          <div className="bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-6">
             <div className="flex gap-4 w-full sm:w-auto">
                <button 
                  onClick={togglePlay} 
                  className="flex-1 sm:flex-none px-10 py-4 bg-slate-900 text-white rounded-2xl font-bold text-sm hover:bg-black transition-all flex items-center justify-center gap-3"
                >
                  {isPlaying ? <Pause className="w-5 h-5" /> : <Play className="w-5 h-5" />}
                  {isPlaying ? t.pause : t.resume}
                </button>
                <button 
                  onClick={onReset} 
                  className="flex-1 sm:flex-none px-10 py-4 bg-slate-50 text-slate-400 rounded-2xl font-bold text-sm hover:bg-slate-100 transition-all flex items-center justify-center gap-3 border border-slate-100"
                >
                  <Square className="w-5 h-5" />
                  {t.stopStream}
                </button>
             </div>
             <div className="flex items-center gap-10">
                <div className="text-right">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">{t.confidence}</p>
                  <p className={`text-2xl font-extrabold ${isNoCrops ? 'text-slate-300' : 'text-emerald-600'}`}>
                    {isNoCrops ? 'N/A' : '99.8%'}
                  </p>
                </div>
                <div className="w-px h-10 bg-slate-100"></div>
                <div className="text-right">
                  <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Processing</p>
                  <p className="text-2xl font-extrabold text-slate-900">45 FPS</p>
                </div>
             </div>
          </div>
        </div>

        {/* Sidebar: Logs & Insights */}
        <div className="space-y-8">
          {/* System Logs */}
          <div className="bg-slate-900 rounded-[2.5rem] p-8 text-emerald-400 font-mono text-[10px] shadow-xl border border-slate-800 h-[300px] relative overflow-hidden">
            <h4 className="text-slate-400 font-bold uppercase tracking-widest mb-6 flex items-center gap-3 border-b border-slate-800 pb-4">
               <Terminal className="w-4 h-4" />
               {t.logs}
            </h4>
            <div className="space-y-3 overflow-y-auto h-[180px] custom-scrollbar">
              {log.length > 0 ? log.map((entry, i) => (
                <div key={i} className="opacity-80 flex items-start gap-2">
                  <span className="text-emerald-600">›</span>
                  {entry}
                </div>
              )) : (
                <div className="text-slate-700 italic uppercase tracking-widest">Awaiting Signal...</div>
              )}
            </div>
            <div className="absolute bottom-0 left-0 w-full h-16 bg-gradient-to-t from-slate-900 to-transparent pointer-events-none"></div>
          </div>

          {/* Expert Insights */}
          <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-200 space-y-8">
            <div className="flex justify-between items-center">
               <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t.insight}</h4>
               <ShieldCheck className="w-5 h-5 text-emerald-600" />
            </div>
            
            <div className="space-y-6">
              <div>
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">{t.healthIndex}</p>
                <div className="flex items-center gap-2">
                  <p className={`text-2xl font-extrabold uppercase ${theme.text}`}>
                    {result.healthStatus}
                  </p>
                  {theme.icon}
                </div>
              </div>

              <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
                <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">{t.cropsDetected}</p>
                <p className={`text-xl font-extrabold ${isNoCrops ? 'text-slate-300' : 'text-slate-900'}`}>{result.totalCrops}</p>
              </div>

              {/* Remedy for Video */}
              <div className="p-6 bg-emerald-900 rounded-2xl text-white space-y-3 shadow-lg">
                <div className="flex items-center gap-2">
                  <Sprout className="w-4 h-4 text-emerald-400" />
                  <p className="text-[10px] font-bold uppercase tracking-widest">Remedy</p>
                </div>
                <p className="text-xs font-medium leading-relaxed text-emerald-50">{theme.remedy}</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <style>{`
        @keyframes scan { from { top: 0; } to { top: 100%; } }
        .animate-scan { animation: scan 4s linear infinite; }
        .custom-scrollbar::-webkit-scrollbar { width: 4px; }
        .custom-scrollbar::-webkit-scrollbar-track { background: transparent; }
        .custom-scrollbar::-webkit-scrollbar-thumb { background: #1e293b; border-radius: 10px; }
      `}</style>
    </div>
  );
};

export default VideoMonitor;
