
import React, { useState, useCallback, useEffect } from 'react';
import { AppTab, HistoryItem, CropAnalysisResult } from './types';
import CameraFeed from './components/CameraFeed';
import AnalysisView from './components/AnalysisView';
import Dashboard from './components/Dashboard';
import VideoMonitor from './components/VideoMonitor';
import VoiceAssistant from './components/VoiceAssistant';
import { analyzeCropLocally } from './services/localInferenceService';
import { analyzeCropWithGemini } from './services/geminiAnalysisService';
import { translations, Language } from './translations';
import { LayoutDashboard, Camera, History, Loader2, Upload, Image as ImageIcon, Leaf, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

const App: React.FC = () => {
  const [lang, setLang] = useState<Language>('en');
  const [activeTab, setActiveTab] = useState<AppTab>(AppTab.MONITOR);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [currentResult, setCurrentResult] = useState<CropAnalysisResult | null>(null);
  const [currentContent, setCurrentContent] = useState<{ url: string; type: 'image' | 'video' } | null>(null);
  const [history, setHistory] = useState<HistoryItem[]>(() => {
    const saved = localStorage.getItem('crop_history');
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        return parsed.map((item: any) => ({
          ...item,
          timestamp: new Date(item.timestamp)
        }));
      } catch (e) {
        return [];
      }
    }
    return [];
  });

  useEffect(() => {
    localStorage.setItem('crop_history', JSON.stringify(history));
  }, [history]);

  const t = translations[lang];

  const [videoInterval, setVideoInterval] = useState<NodeJS.Timeout | null>(null);

  const handleCapture = useCallback(async (data: string, type: 'image' | 'video' = 'image') => {
    setIsAnalyzing(true);
    const mimeType = type === 'video' ? 'video/mp4' : 'image/jpeg';
    const contentUrl = data.startsWith('blob:') || data.startsWith('data:') ? data : `data:${mimeType};base64,${data}`;

    // For images, we set content immediately. For videos, handleVideoUpload manages it.
    if (type === 'image') {
      setCurrentContent({ url: contentUrl, type });
    }
    setCurrentResult(null);

    try {
      let result: CropAnalysisResult;

      // Attempt Gemini analysis first, fallback to local if it fails or if it's a video (local is faster for video frames)
      if (type === 'image') {
        try {
          result = await analyzeCropWithGemini(data, mimeType, lang);
        } catch (geminiError) {
          console.warn("Gemini analysis failed, falling back to local inference", geminiError);
          result = await analyzeCropLocally(data, mimeType, lang);
        }
      } else {
        result = await analyzeCropLocally(data, mimeType, lang);
      }

      setCurrentResult(result);

      const newItem: HistoryItem = {
        id: Math.random().toString(36).substr(2, 9),
        timestamp: new Date(),
        contentUrl: contentUrl,
        type: type,
        analysis: result,
      };
      setHistory(prev => [newItem, ...prev]);
    } catch (error) {
      console.error(error);
      alert("Analysis Engine Error. Processing Failed.");
      setCurrentContent(null);
    } finally {
      setIsAnalyzing(false);
    }
  }, [lang]);

  const handleVideoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      if (videoInterval) clearInterval(videoInterval);

      const videoUrl = URL.createObjectURL(file);
      setCurrentContent({ url: videoUrl, type: 'video' });
      setIsAnalyzing(true);

      // Create a hidden video element for frame extraction
      const video = document.createElement('video');
      video.src = videoUrl;
      video.muted = true;
      video.playsInline = true;
      video.loop = true;

      video.onloadeddata = () => {
        video.play();

        let initialSaved = false;
        // Initial analysis
        const performAnalysis = async () => {
          const canvas = document.createElement('canvas');
          canvas.width = video.videoWidth || 640;
          canvas.height = video.videoHeight || 360;
          const ctx = canvas.getContext('2d');
          if (ctx) {
            ctx.drawImage(video, 0, 0);
            const base64 = canvas.toDataURL('image/jpeg').split(',')[1];
            const result = await analyzeCropLocally(base64, 'image/jpeg', lang);
            setCurrentResult(result);
            setIsAnalyzing(false);

            if (!initialSaved) {
              const newItem: HistoryItem = {
                id: Math.random().toString(36).substr(2, 9),
                timestamp: new Date(),
                contentUrl: videoUrl,
                type: 'video',
                analysis: result,
              };
              setHistory(prev => [newItem, ...prev]);
              initialSaved = true;
            }
          }
        };

        performAnalysis();

        // Regular interval analysis (Simulated Real-time)
        const interval = setInterval(performAnalysis, 3000);
        setVideoInterval(interval);
      };
    }
  };

  const handleReset = () => {
    if (videoInterval) clearInterval(videoInterval);
    setVideoInterval(null);
    setCurrentResult(null);
    setCurrentContent(null);
  };

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        const base64 = (reader.result as string).split(',')[1];
        handleCapture(base64, 'image');
      };
      reader.readAsDataURL(file);
    }
  };

  return (
    <div className="min-h-screen bg-[#f8fafc] flex flex-col text-slate-900 selection:bg-emerald-100 font-sans">
      {/* Background Image with Overlay */}
      <div className="fixed inset-0 z-0 pointer-events-none">
        <img
          src="https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&q=80&w=2000"
          alt="Field Background"
          className="w-full h-full object-cover opacity-[0.03] grayscale"
          referrerPolicy="no-referrer"
        />
        <div className="absolute inset-0 bg-gradient-to-b from-white via-transparent to-slate-50/50"></div>
      </div>

      {/* Professional Header */}
      <header className="bg-white/70 backdrop-blur-2xl border-b border-slate-200/60 sticky top-0 z-[60] shadow-sm">
        <div className="max-w-7xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="flex items-center gap-4">
            <div className="w-12 h-12 rounded-xl flex flex-shrink-0 items-center justify-center shadow-lg shadow-emerald-200/50 overflow-hidden bg-white">
              <img src="https://i.pinimg.com/474x/86/ac/cb/86accbea31b719dea35425f4e260b2c3.jpg" alt="VivasAI Logo" className="w-full h-full object-cover" />
            </div>
            <div>
              <h1 className="text-xl font-bold text-slate-900 tracking-tight leading-none">{t.title}</h1>
              <p className="text-[10px] font-semibold text-emerald-600 uppercase tracking-[0.2em] mt-1">AI for Every Farmer</p>
            </div>
          </div>

          <div className="flex items-center gap-4 sm:gap-8">
            <nav className="hidden md:flex items-center gap-1 bg-slate-100/50 p-1 rounded-xl border border-slate-200/50">
              <button
                onClick={() => setActiveTab(AppTab.DASHBOARD)}
                className={`flex items-center gap-2 px-5 py-2 rounded-lg text-xs font-bold transition-all ${activeTab === AppTab.DASHBOARD ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              >
                <LayoutDashboard className="w-4 h-4" />
                {t.dashboard}
              </button>
              <button
                onClick={() => setActiveTab(AppTab.MONITOR)}
                className={`flex items-center gap-2 px-5 py-2 rounded-lg text-xs font-bold transition-all ${activeTab === AppTab.MONITOR ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              >
                <Camera className="w-4 h-4" />
                {t.monitor}
              </button>
              <button
                onClick={() => setActiveTab(AppTab.HISTORY)}
                className={`flex items-center gap-2 px-5 py-2 rounded-lg text-xs font-bold transition-all ${activeTab === AppTab.HISTORY ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-500 hover:text-slate-700'}`}
              >
                <History className="w-4 h-4" />
                {t.history}
              </button>
            </nav>

            <div className="flex bg-slate-100/50 rounded-lg p-1 border border-slate-200/50">
              <button onClick={() => setLang('en')} className={`px-3 py-1 rounded text-[10px] font-bold transition-all ${lang === 'en' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-400'}`}>EN</button>
              <button onClick={() => setLang('ta')} className={`px-3 py-1 rounded text-[10px] font-bold transition-all ${lang === 'ta' ? 'bg-white text-emerald-600 shadow-sm' : 'text-slate-400'}`}>TA</button>
            </div>
          </div>
        </div>
      </header>

      <main className="flex-1 relative z-10 overflow-y-auto pt-6 sm:pt-12 px-4 sm:px-6">
        <AnimatePresence mode="wait" initial={false}>
          {activeTab === AppTab.DASHBOARD && (
            <motion.div
              key="dashboard"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
            >
              <Dashboard history={history} lang={lang} videoUrl={currentContent?.type === 'video' ? currentContent.url : null} />
            </motion.div>
          )}

          {activeTab === AppTab.MONITOR && (
            <motion.div
              key="monitor"
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.02 }}
              transition={{ duration: 0.3, ease: "easeOut" }}
              className="max-w-7xl mx-auto space-y-8 sm:space-y-12 pb-32"
            >
              <div className="text-center space-y-4 px-4">
                <h2 className="text-3xl sm:text-5xl font-extrabold text-slate-900 tracking-tight leading-tight">{t.welcome}</h2>
                <p className="text-slate-500 font-medium text-sm sm:text-lg max-w-2xl mx-auto">{t.welcomeSub}</p>
              </div>

              {!currentContent && !isAnalyzing ? (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  <div className="lg:col-span-8 space-y-8">
                    <CameraFeed onCapture={(b64) => handleCapture(b64, 'image')} lang={lang} />

                    <div className="flex flex-col sm:flex-row items-center justify-center gap-4 sm:gap-6">
                      <label className="w-full sm:w-auto group cursor-pointer bg-emerald-600 hover:bg-emerald-700 text-white px-6 sm:px-8 py-4 sm:py-5 rounded-2xl font-bold text-base sm:text-lg transition-all shadow-lg shadow-emerald-200/50 hover:-translate-y-1 active:scale-95 flex items-center justify-center gap-4">
                        <Upload className="w-5 h-5 sm:w-6 sm:h-6" />
                        {t.uploadVideo}
                        <input type="file" className="hidden" accept="video/*" onChange={handleVideoUpload} />
                      </label>

                      <label className="w-full sm:w-auto group cursor-pointer bg-white hover:bg-slate-50 text-slate-700 px-6 sm:px-8 py-4 sm:py-5 rounded-2xl font-bold text-base sm:text-lg transition-all shadow-md border border-slate-200 hover:-translate-y-1 active:scale-95 flex items-center justify-center gap-4">
                        <ImageIcon className="w-5 h-5 sm:w-6 sm:h-6 text-emerald-600" />
                        {t.uploadImage}
                        <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
                      </label>
                    </div>
                    <p className="text-center text-[10px] font-bold text-slate-400 uppercase tracking-widest">{t.videoSub}</p>
                  </div>

                  <div className="lg:col-span-4 space-y-8">
                    <div className="bg-slate-900 rounded-[2.5rem] p-8 text-white space-y-6 shadow-xl">
                      <div className="flex items-center gap-3">
                        <Loader2 className="w-5 h-5 text-emerald-400 animate-spin" />
                        <h3 className="font-bold text-sm uppercase tracking-widest">Simulation Engine</h3>
                      </div>
                      <div className="space-y-4">
                        <div className="space-y-2">
                          <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase">
                            <span>Neural Load</span>
                            <span>Idle</span>
                          </div>
                          <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                            <motion.div
                              animate={{ width: ['0%', '40%', '20%', '60%', '30%'] }}
                              transition={{ duration: 10, repeat: Infinity }}
                              className="h-full bg-emerald-500"
                            ></motion.div>
                          </div>
                        </div>
                        <div className="space-y-2">
                          <div className="flex justify-between text-[10px] font-bold text-slate-400 uppercase">
                            <span>Data Stream</span>
                            <span>Waiting</span>
                          </div>
                          <div className="h-1.5 w-full bg-slate-800 rounded-full overflow-hidden">
                            <motion.div
                              animate={{ width: ['0%', '20%', '10%', '40%', '15%'] }}
                              transition={{ duration: 8, repeat: Infinity }}
                              className="h-full bg-blue-500"
                            ></motion.div>
                          </div>
                        </div>
                      </div>
                      <p className="text-xs text-slate-400 italic leading-relaxed">
                        Ready for spatial analysis. Please provide a visual input to begin the stratigraphic simulation process.
                      </p>
                    </div>

                    <VoiceAssistant lang={lang} lastResult={history[0]?.analysis || null} />
                  </div>
                </div>
              ) : null}

              {isAnalyzing && (
                <div className="w-full max-w-2xl mx-auto p-12 sm:p-20 text-center bg-white rounded-[2.5rem] shadow-xl border border-slate-100 flex flex-col items-center gap-8">
                  <div className="relative">
                    <Loader2 className="w-16 h-16 sm:w-20 sm:h-20 text-emerald-600 animate-spin" />
                  </div>
                  <div className="space-y-2">
                    <h3 className="text-2xl sm:text-3xl font-bold text-slate-900">{t.analyzing}</h3>
                    <p className="text-slate-400 font-semibold uppercase tracking-widest text-[10px] sm:text-xs">{t.analyzingSub}</p>
                  </div>
                  <div className="w-full h-2 bg-slate-100 rounded-full overflow-hidden max-w-xs">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: '100%' }}
                      transition={{ duration: 2, repeat: Infinity }}
                      className="h-full bg-emerald-500"
                    ></motion.div>
                  </div>
                </div>
              )}

              {currentContent && currentResult && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
                  <div className="lg:col-span-8 space-y-8">
                    {currentContent.type === 'video' ? (
                      <VideoMonitor lang={lang} videoUrl={currentContent.url} result={currentResult} onReset={handleReset} />
                    ) : (
                      <AnalysisView lang={lang} result={currentResult} imageUrl={currentContent.url} isAnalyzing={isAnalyzing} onReset={handleReset} />
                    )}
                  </div>

                  <div className="lg:col-span-4 space-y-8">
                    <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-200 space-y-6">
                      <div className="flex items-center gap-3">
                        <Activity className="w-5 h-5 text-emerald-600" />
                        <h3 className="font-bold text-sm uppercase tracking-widest">Live Simulation</h3>
                      </div>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                          <span className="text-[10px] font-bold text-slate-400 uppercase">Confidence</span>
                          <span className="text-sm font-bold text-emerald-600">98.4%</span>
                        </div>
                        <div className="flex items-center justify-between p-4 bg-slate-50 rounded-2xl border border-slate-100">
                          <span className="text-[10px] font-bold text-slate-400 uppercase">Processing</span>
                          <span className="text-sm font-bold text-blue-600">Active</span>
                        </div>
                      </div>
                      <div className="pt-4 border-t border-slate-100">
                        <p className="text-[10px] font-bold text-slate-400 uppercase mb-2">Process Log</p>
                        <div className="space-y-2">
                          <div className="flex items-center gap-2 text-[10px] font-medium text-slate-500">
                            <div className="w-1 h-1 bg-emerald-500 rounded-full"></div>
                            Frame extracted successfully
                          </div>
                          <div className="flex items-center gap-2 text-[10px] font-medium text-slate-500">
                            <div className="w-1 h-1 bg-emerald-500 rounded-full"></div>
                            Spectral analysis complete
                          </div>
                          <div className="flex items-center gap-2 text-[10px] font-medium text-slate-500">
                            <div className="w-1 h-1 bg-blue-500 rounded-full animate-pulse"></div>
                            Updating stratigraphic layers...
                          </div>
                        </div>
                      </div>
                    </div>
                    <VoiceAssistant lang={lang} lastResult={currentResult} />
                  </div>
                </div>
              )}
            </motion.div>
          )}

          {activeTab === AppTab.HISTORY && (
            <motion.div
              key="history"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              transition={{ duration: 0.3, ease: "easeInOut" }}
              className="max-w-7xl mx-auto pb-32"
            >
              <div className="flex items-center justify-between mb-10">
                <h2 className="text-4xl font-extrabold text-slate-900 tracking-tight">{t.history}</h2>
                <div className="flex items-center gap-4">
                  <button
                    onClick={() => {
                      if (confirm(lang === 'ta' ? "வரலாற்றை அழிக்கவா?" : "Clear all history?")) {
                        setHistory([]);
                      }
                    }}
                    className="px-4 py-2 bg-red-50 text-red-600 rounded-full text-xs font-bold border border-red-100 hover:bg-red-100 transition-colors"
                  >
                    {lang === 'ta' ? "வரலாற்றை அழி" : "Clear History"}
                  </button>
                  <div className="px-4 py-2 bg-emerald-50 text-emerald-700 rounded-full text-xs font-bold border border-emerald-100">
                    {history.length} Records Found
                  </div>
                </div>
              </div>

              {history.length === 0 ? (
                <div className="bg-white p-24 text-center rounded-[2rem] border-2 border-dashed border-slate-200">
                  <p className="text-slate-400 font-bold text-xl uppercase tracking-widest">No Records Found</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
                  {history.map(item => (
                    <div key={item.id} className="bg-white rounded-3xl shadow-sm border border-slate-200 overflow-hidden group hover:shadow-xl transition-all duration-500 hover:-translate-y-1">
                      <div className="h-56 relative overflow-hidden">
                        {item.type === 'video' ? (
                          <div className="w-full h-full bg-slate-900 flex items-center justify-center">
                            <div className="w-12 h-12 bg-emerald-600 rounded-full flex items-center justify-center text-white shadow-lg">
                              <Upload className="w-6 h-6 rotate-90" />
                            </div>
                          </div>
                        ) : (
                          <img src={item.contentUrl} alt="Scan" className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105" />
                        )}
                        <div className="absolute top-4 right-4 px-3 py-1 bg-white/90 backdrop-blur-md rounded-full text-[10px] font-bold text-slate-700 shadow-sm">
                          {new Date(item.timestamp).toLocaleDateString()}
                        </div>
                      </div>
                      <div className="p-6 space-y-4">
                        <div className="flex items-center justify-between">
                          <span className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider ${item.analysis.healthStatus.toLowerCase().includes('optimal') || item.analysis.healthStatus.toLowerCase().includes('healthy')
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-100'
                              : 'bg-amber-50 text-amber-700 border border-amber-100'
                            }`}>
                            {item.analysis.healthStatus}
                          </span>
                          <span className="text-[10px] font-bold text-slate-400 uppercase">{item.type}</span>
                        </div>
                        <p className="text-sm text-slate-600 font-medium line-clamp-2 italic">"{item.analysis.monitoringInsight}"</p>
                        <button
                          onClick={() => {
                            setCurrentContent({ url: item.contentUrl, type: item.type });
                            setCurrentResult(item.analysis);
                            setActiveTab(AppTab.MONITOR);
                          }}
                          className="w-full py-3 bg-slate-50 hover:bg-emerald-600 hover:text-white text-slate-700 font-bold rounded-xl transition-all text-xs uppercase tracking-widest border border-slate-200"
                        >
                          View Detailed Report
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Mobile Bottom Navigation */}
      <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-white/80 backdrop-blur-2xl border-t border-slate-200 z-[100] px-6 py-4 flex items-center justify-between shadow-[0_-10px_20px_rgba(0,0,0,0.05)]">
        <button
          onClick={() => setActiveTab(AppTab.DASHBOARD)}
          className={`flex flex-col items-center gap-1 transition-all ${activeTab === AppTab.DASHBOARD ? 'text-emerald-600' : 'text-slate-400'}`}
        >
          <LayoutDashboard className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase tracking-widest">{t.dashboard.split(' ')[0]}</span>
        </button>
        <button
          onClick={() => setActiveTab(AppTab.MONITOR)}
          className={`flex flex-col items-center gap-1 transition-all ${activeTab === AppTab.MONITOR ? 'text-emerald-600' : 'text-slate-400'}`}
        >
          <div className={`p-3 rounded-full -mt-10 shadow-lg transition-all ${activeTab === AppTab.MONITOR ? 'bg-emerald-600 text-white shadow-emerald-200' : 'bg-white text-slate-400 border border-slate-200'}`}>
            <Camera className="w-6 h-6" />
          </div>
          <span className="text-[10px] font-bold uppercase tracking-widest mt-1">{t.monitor.split(' ')[0]}</span>
        </button>
        <button
          onClick={() => setActiveTab(AppTab.HISTORY)}
          className={`flex flex-col items-center gap-1 transition-all ${activeTab === AppTab.HISTORY ? 'text-emerald-600' : 'text-slate-400'}`}
        >
          <History className="w-6 h-6" />
          <span className="text-[10px] font-bold uppercase tracking-widest">{t.history.split(' ')[0]}</span>
        </button>
      </nav>

      <footer className="bg-white border-t border-slate-200 py-10 px-6 mt-auto pb-32 md:pb-10">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg flex items-center justify-center overflow-hidden bg-white">
              <img src="https://i.pinimg.com/474x/86/ac/cb/86accbea31b719dea35425f4e260b2c3.jpg" alt="VivasAI Logo" className="w-full h-full object-cover" />
            </div>
            <span className="font-bold text-slate-900">{t.title}</span>
          </div>
          <p className="text-slate-400 text-xs font-medium">{t.copyright} • {t.createdBy}</p>
          <div className="flex items-center gap-6">
            <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">Version 2.4.0</span>
            <div className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></div>
          </div>
        </div>
      </footer>
    </div>
  );
};

export default App;
