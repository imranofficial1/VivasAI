
import React, { useMemo } from 'react';
import { motion } from 'motion/react';
import { Layers, Database, Zap } from 'lucide-react';

interface Grass {
  id: number;
  x: number;
  y: number;
  z: number;
  active: boolean;
  height: number;
}

interface LandSimulationProps {
  videoUrl?: string | null;
}

const LandSimulation: React.FC<LandSimulationProps> = ({ videoUrl }) => {
  const layers = [
    { name: 'Atmosphere', color: 'rgba(59, 130, 246, 0.1)', borderColor: 'rgba(59, 130, 246, 0.4)', textColor: 'text-blue-400' },
    { name: 'Canopy', color: 'rgba(16, 185, 129, 0.1)', borderColor: 'rgba(16, 185, 129, 0.4)', textColor: 'text-emerald-400' },
    { name: 'Surface', color: 'rgba(245, 158, 11, 0.1)', borderColor: 'rgba(245, 158, 11, 0.4)', textColor: 'text-amber-400' },
    { name: 'Root Zone', color: 'rgba(139, 92, 246, 0.1)', borderColor: 'rgba(139, 92, 246, 0.4)', textColor: 'text-purple-400' },
    { name: 'Subsoil', color: 'rgba(107, 114, 128, 0.1)', borderColor: 'rgba(107, 114, 128, 0.4)', textColor: 'text-slate-400' }
  ];
  
  const grasses = useMemo(() => {
    const g: Grass[] = [];
    const count = Math.floor(Math.random() * 51) + 100; // 100 to 150
    for (let i = 0; i < count; i++) {
      g.push({
        id: i + 1,
        x: Math.random() * 90 + 5,
        y: Math.random() * 90 + 5,
        z: Math.floor(Math.random() * 5),
        active: Math.random() > 0.6,
        height: Math.random() * 20 + 10
      });
    }
    return g;
  }, []);

  return (
    <div className="bg-white rounded-[2.5rem] p-8 shadow-sm border border-slate-200 space-y-8 overflow-hidden">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-3">
          <Layers className="w-6 h-6 text-emerald-600" />
          <h3 className="text-xl font-bold text-slate-900">3D Stratigraphic Simulation</h3>
        </div>
        <div className="flex gap-4">
          <div className="flex items-center gap-2">
            <Database className="w-4 h-4 text-slate-400" />
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{layers.length} Layers</span>
          </div>
          <div className="flex items-center gap-2">
            <Zap className="w-4 h-4 text-emerald-500" />
            <span className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">{grasses.length} Grass Units</span>
          </div>
        </div>
      </div>

      <div className="relative h-[500px] w-full perspective-1000 flex items-center justify-center bg-slate-900 rounded-3xl overflow-hidden">
        {/* Red Simulation Overlay & Scanning Line */}
        <div className="absolute inset-0 bg-red-900/10 pointer-events-none z-10 overflow-hidden">
          <motion.div 
            animate={{ opacity: [0.1, 0.2, 0.1] }}
            transition={{ duration: 2, repeat: Infinity }}
            className="absolute inset-0 bg-red-600/5"
          />
          <motion.div
            animate={{ top: ['-10%', '110%'] }}
            transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
            className="absolute left-0 right-0 h-[2px] bg-red-500/50 shadow-[0_0_15px_rgba(239,68,68,0.8)] z-20"
          />
          {/* Grid Overlay */}
          <div className="absolute inset-0 opacity-10" style={{ backgroundImage: 'radial-gradient(circle, #ef4444 1px, transparent 1px)', backgroundSize: '30px 30px' }} />
        </div>

        {/* Background Video for Simulation */}
        {videoUrl ? (
          <video 
            src={videoUrl} 
            autoPlay 
            muted 
            loop 
            playsInline 
            className="absolute inset-0 w-full h-full object-cover opacity-50 grayscale contrast-125"
          />
        ) : (
          <div className="absolute inset-0 bg-gradient-to-br from-slate-900 to-slate-800 flex items-center justify-center">
            <p className="text-slate-500 text-xs font-bold uppercase tracking-widest">Waiting for visual input...</p>
          </div>
        )}

        <div className="relative w-full h-full preserve-3d rotate-x-60 -rotate-z-45 scale-75 md:scale-90">
          {/* Corner Connectors (Pillars) */}
          <div className="absolute inset-0 preserve-3d">
            {[
              { top: 0, left: 0 },
              { top: 0, right: 0 },
              { bottom: 0, left: 0 },
              { bottom: 0, right: 0 }
            ].map((pos, i) => (
              <div 
                key={i} 
                className="absolute w-[1px] bg-white/20" 
                style={{ 
                  ...pos, 
                  height: '400px', 
                  transform: 'translateZ(0px)',
                  transformOrigin: 'bottom'
                }} 
              />
            ))}
          </div>

          {layers.map((layer, idx) => (
            <motion.div
              key={layer.name}
              initial={{ opacity: 0, z: -200 }}
              animate={{ opacity: 1, z: idx * 100 }}
              transition={{ delay: idx * 0.1 }}
              className="absolute inset-0 border border-white/20 rounded-3xl flex items-center justify-center"
              style={{
                transform: `translateZ(${idx * 100}px)`,
                backgroundColor: layer.color,
                borderColor: layer.borderColor,
                backdropFilter: 'blur(1px)',
                boxShadow: '0 0 30px rgba(0,0,0,0.4)',
                backgroundImage: 'linear-gradient(to right, rgba(255,255,255,0.05) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.05) 1px, transparent 1px)',
                backgroundSize: '40px 40px'
              }}
            >
              <div className={`absolute top-4 left-4 text-[10px] font-bold uppercase tracking-widest ${layer.textColor} bg-slate-900/60 px-2 py-1 rounded border border-white/10`}>
                {layer.name} <span className="ml-2 opacity-50">LVL_{idx + 1}</span>
              </div>
              
              {/* Grass Boxes on this layer */}
              {grasses.filter(g => g.z === idx).map((g) => (
                <motion.div
                  key={g.id}
                  animate={{ 
                    scale: g.active ? [1, 1.05, 1] : 1,
                    borderColor: g.active ? ['rgba(239,68,68,0.3)', 'rgba(239,68,68,0.8)', 'rgba(239,68,68,0.3)'] : 'rgba(255,255,255,0.1)'
                  }}
                  transition={{ 
                    duration: 2, 
                    repeat: Infinity, 
                    delay: Math.random() * 2 
                  }}
                  className={`absolute border flex flex-col items-center justify-center`}
                  style={{ 
                    left: `${g.x}%`, 
                    top: `${g.y}%`,
                    width: '32px',
                    height: '32px',
                    backgroundColor: g.active ? 'rgba(239, 68, 68, 0.1)' : 'rgba(255, 255, 255, 0.02)',
                    transform: 'translateZ(15px)'
                  }}
                >
                  {/* Corner Brackets */}
                  <div className="absolute top-0 left-0 w-1 h-1 border-t border-l border-red-500" />
                  <div className="absolute top-0 right-0 w-1 h-1 border-t border-r border-red-500" />
                  <div className="absolute bottom-0 left-0 w-1 h-1 border-b border-l border-red-500" />
                  <div className="absolute bottom-0 right-0 w-1 h-1 border-b border-r border-red-500" />

                  <span className="absolute -top-5 text-[7px] font-mono font-bold text-red-400 bg-slate-900/80 px-1 rounded whitespace-nowrap border border-red-500/20 shadow-sm">
                    GRS_{g.id.toString().padStart(3, '0')}
                  </span>
                  
                  <div className={`w-[2px] h-4 rounded-full ${g.active ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.8)]' : 'bg-slate-500/20'}`} />
                  
                  {g.active && (
                    <div className="absolute -bottom-4 text-[5px] font-bold text-emerald-400 uppercase tracking-tighter">
                      ANALYZING...
                    </div>
                  )}
                </motion.div>
              ))}
            </motion.div>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
        {layers.map((layer, idx) => (
          <div key={idx} className="p-4 bg-slate-50 rounded-2xl border border-slate-100">
            <p className="text-[10px] font-bold text-slate-400 uppercase tracking-widest mb-1">Layer {idx + 1}</p>
            <p className="text-xs font-bold text-slate-700">{layer.name}</p>
            <div className="mt-2 h-1 w-full bg-slate-200 rounded-full overflow-hidden">
              <div className="h-full bg-emerald-500" style={{ width: `${Math.random() * 60 + 40}%` }}></div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

export default LandSimulation;
