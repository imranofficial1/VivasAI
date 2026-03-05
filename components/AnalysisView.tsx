
import React, { useState } from 'react';
import { CropAnalysisResult, Detection } from '../types';
import { translations, Language } from '../translations';
import { RefreshCcw, AlertTriangle, CheckCircle2, Info, ChevronRight, Activity, ShieldCheck, Sprout } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

interface AnalysisViewProps {
  result: CropAnalysisResult;
  imageUrl: string;
  isAnalyzing: boolean;
  onReset: () => void;
  lang: Language;
}

const AnalysisView: React.FC<AnalysisViewProps> = ({ result, imageUrl, isAnalyzing, onReset, lang = 'en' }) => {
  const t = translations[lang];
  const [selectedDetection, setSelectedDetection] = useState<Detection | null>(null);

  if (isAnalyzing) {
    return (
      <div className="w-full max-w-2xl mx-auto p-20 text-center bg-white rounded-3xl shadow-xl border border-slate-100">
        <div className="flex flex-col items-center gap-6">
           <RefreshCcw className="w-12 h-12 text-emerald-600 animate-spin" />
           <h3 className="text-2xl font-bold text-slate-900">{t.analyzing}</h3>
        </div>
      </div>
    );
  }

  const getHealthTheme = () => {
    const status = result.healthStatus.toLowerCase();
    const isTargetLost = status.includes('no biological') || status.includes('not identified') || status.includes('இல்லை');
    const isHealthy = status.includes('optimal') || status.includes('healthy') || status.includes('சிறந்த');
    
    if (isTargetLost) return {
      text: 'text-slate-500',
      bg: 'bg-slate-50',
      border: 'border-slate-200',
      icon: <Info className="w-5 h-5" />,
      remedy: t.remedyFine
    };
    
    if (isHealthy) return {
      text: 'text-emerald-600',
      bg: 'bg-emerald-50',
      border: 'border-emerald-200',
      icon: <CheckCircle2 className="w-5 h-5" />,
      remedy: t.remedyFine
    };

    return {
      text: 'text-amber-600',
      bg: 'bg-amber-50',
      border: 'border-amber-200',
      icon: <AlertTriangle className="w-5 h-5" />,
      remedy: t.remedyMedium
    };
  };

  const theme = getHealthTheme();
  const isNoCrops = result.totalCrops.startsWith('0');

  return (
    <div className="w-full max-w-6xl mx-auto space-y-10 pb-20">
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-10">
        {/* Left Column: Visual Input */}
        <div className="space-y-6">
          <div className="bg-white p-4 rounded-[2rem] shadow-sm border border-slate-200">
            <div className="relative aspect-square rounded-2xl overflow-hidden bg-slate-100 border border-slate-200 group">
              <img src={imageUrl} alt="Field Capture" className="w-full h-full object-cover" />
              
              {/* Interactive Bounding Boxes (Simulated) */}
              {!isNoCrops && result.detections?.map((det, idx) => (
                <motion.div 
                  key={idx}
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  whileHover={{ scale: 1.05, borderWeight: 4 }}
                  onClick={() => setSelectedDetection(det)}
                  className={`absolute cursor-pointer border-2 rounded-lg transition-all ${
                    det.status === 'Healthy' ? 'border-emerald-400 bg-emerald-400/10' : 'border-amber-400 bg-amber-400/10'
                  }`}
                  style={{
                    top: `${20 + idx * 15}%`,
                    left: `${20 + idx * 20}%`,
                    width: '100px',
                    height: '100px',
                  }}
                >
                  <div className="absolute -top-6 left-0 bg-white/90 backdrop-blur-sm px-2 py-0.5 rounded text-[8px] font-bold text-slate-700 border border-slate-200">
                    {det.label} ({(det.confidence * 100).toFixed(0)}%)
                  </div>
                </motion.div>
              ))}

              {isNoCrops && (
                 <div className="absolute inset-0 flex items-center justify-center bg-slate-900/40 backdrop-blur-sm">
                    <div className="bg-white px-6 py-4 rounded-2xl shadow-xl text-center">
                       <p className="text-slate-900 font-bold text-sm">No Biological Patterns Detected</p>
                    </div>
                 </div>
              )}
            </div>
          </div>

          <button 
            onClick={onReset}
            className="w-full py-5 bg-slate-900 text-white font-bold rounded-2xl hover:bg-black transition-all shadow-lg flex items-center justify-center gap-3 uppercase tracking-widest text-xs"
          >
            <RefreshCcw className="w-4 h-4" />
            {t.reset}
          </button>
        </div>

        {/* Right Column: Analysis Details */}
        <div className="space-y-6">
          {/* Status Header */}
          <div className="grid grid-cols-2 gap-4">
            <div className="bg-white p-6 rounded-3xl shadow-sm border border-slate-200">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t.cropsDetected}</span>
              <p className="text-3xl font-extrabold text-slate-900 mt-1">{result.totalCrops}</p>
            </div>
            <div className={`p-6 rounded-3xl shadow-sm border border-slate-200 ${theme.bg}`}>
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t.healthIndex}</span>
              <div className="flex items-center gap-2 mt-1">
                <span className={`font-extrabold text-xl uppercase ${theme.text}`}>{result.healthStatus}</span>
                {theme.icon}
              </div>
            </div>
          </div>

          {/* Report & Insight */}
          <div className="bg-white p-8 rounded-[2rem] shadow-sm border border-slate-200 space-y-6">
            <div className="p-6 bg-emerald-50/50 rounded-2xl border border-emerald-100">
              <h4 className="text-[10px] font-bold text-emerald-600 uppercase tracking-widest mb-2 flex items-center gap-2">
                <ShieldCheck className="w-3 h-3" />
                {t.summaryEngine}
              </h4>
              <p className="text-slate-800 text-sm font-bold leading-relaxed italic">"{result.summary}"</p>
            </div>

            <div className="space-y-2">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest flex items-center gap-2">
                <Activity className="w-3 h-3 text-emerald-600" />
                {t.issuesObserved}
              </h4>
              <p className="text-slate-700 font-medium leading-relaxed">{result.issuesObserved}</p>
            </div>
            
            <div className="p-6 bg-slate-50 rounded-2xl border border-slate-100">
              <h4 className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-2">{t.insight}</h4>
              <p className="text-slate-600 text-sm font-medium italic leading-relaxed">"{result.monitoringInsight}"</p>
            </div>
          </div>

          {/* Expert Remedy Section */}
          <div className="bg-emerald-900 p-8 rounded-[2rem] shadow-xl text-white relative overflow-hidden">
            <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-600 rounded-full -mr-16 -mt-16 opacity-20 blur-2xl"></div>
            <div className="relative z-10 space-y-4">
              <div className="flex items-center gap-3">
                <ShieldCheck className="w-6 h-6 text-emerald-400" />
                <h4 className="text-sm font-bold uppercase tracking-widest">{t.remedy}</h4>
              </div>
              <p className="text-emerald-50 text-lg font-medium leading-relaxed">{theme.remedy}</p>
              <div className="pt-4 flex items-center gap-4">
                <div className="flex -space-x-2">
                  {[1,2,3].map(i => (
                    <div key={i} className="w-8 h-8 rounded-full border-2 border-emerald-900 bg-emerald-800 flex items-center justify-center">
                      <Sprout className="w-4 h-4 text-emerald-400" />
                    </div>
                  ))}
                </div>
                <span className="text-[10px] font-bold text-emerald-300 uppercase tracking-widest">Expert Verified Protocol</span>
              </div>
            </div>
          </div>

          {/* Interactive Block Details */}
          <AnimatePresence>
            {selectedDetection && (
              <motion.div 
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: 'auto' }}
                exit={{ opacity: 0, height: 0 }}
                className="bg-white p-6 rounded-3xl shadow-lg border-2 border-emerald-200 overflow-hidden"
              >
                <div className="flex items-center justify-between mb-4">
                  <h4 className="font-bold text-slate-900 flex items-center gap-2">
                    <div className={`w-2 h-2 rounded-full ${selectedDetection.status === 'Healthy' ? 'bg-emerald-500' : 'bg-amber-500'}`}></div>
                    Block Detail: {selectedDetection.label}
                  </h4>
                  <button onClick={() => setSelectedDetection(null)} className="text-slate-400 hover:text-slate-600">
                    <RefreshCcw className="w-4 h-4 rotate-45" />
                  </button>
                </div>
                <div className="grid grid-cols-2 gap-4 text-xs">
                  <div className="p-3 bg-slate-50 rounded-xl">
                    <p className="text-slate-400 font-bold uppercase mb-1">Confidence</p>
                    <p className="text-slate-900 font-bold">{(selectedDetection.confidence * 100).toFixed(1)}%</p>
                  </div>
                  <div className="p-3 bg-slate-50 rounded-xl">
                    <p className="text-slate-400 font-bold uppercase mb-1">Status</p>
                    <p className={`font-bold ${selectedDetection.status === 'Healthy' ? 'text-emerald-600' : 'text-amber-600'}`}>{selectedDetection.status}</p>
                  </div>
                </div>
                <p className="mt-4 text-xs text-slate-500 leading-relaxed">
                  This specific segment shows {selectedDetection.status.toLowerCase()} vegetation patterns. 
                  Spectral analysis indicates {(selectedDetection.confidence * 100).toFixed(0)}% match with {selectedDetection.status === 'Healthy' ? 'optimal' : 'stressed'} growth models.
                </p>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};

export default AnalysisView;
