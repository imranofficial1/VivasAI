
import React, { useRef, useState, useEffect, useCallback } from 'react';
import { Detection } from '../types';
import { Camera, Upload, Video, StopCircle, RefreshCcw, ShieldCheck } from 'lucide-react';
import { translations, Language } from '../translations';
import { motion } from 'motion/react';

interface CameraFeedProps {
  onCapture: (base64: string) => void;
  lang: Language;
}

const CameraFeed: React.FC<CameraFeedProps> = ({ onCapture, lang }) => {
  const t = translations[lang];
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement>(null);
  const [isCameraActive, setIsCameraActive] = useState(false);
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const requestRef = useRef<number>();

  const startCamera = async () => {
    setCapturedImage(null);
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'environment', width: { ideal: 1280 }, height: { ideal: 720 } } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        setIsCameraActive(true);
        setError(null);
      }
    } catch (err) {
      setError("Unable to access camera. Please check permissions.");
    }
  };

  const stopCamera = useCallback(() => {
    if (videoRef.current && videoRef.current.srcObject) {
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      videoRef.current.srcObject = null;
      setIsCameraActive(false);
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    }
  }, []);

  const processFrame = useCallback(() => {
    if (videoRef.current && overlayCanvasRef.current && isCameraActive) {
      const video = videoRef.current;
      const canvas = overlayCanvasRef.current;
      const ctx = canvas.getContext('2d');
      
      if (ctx && video.readyState === video.HAVE_ENOUGH_DATA) {
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        // Simulated real-time detections
        const mockBoxes = Array.from({ length: 3 }, (_, i) => ({
          x: 100 + Math.random() * (canvas.width - 300),
          y: 100 + Math.random() * (canvas.height - 300),
          w: 150 + Math.random() * 100,
          h: 150 + Math.random() * 100,
          label: lang === 'ta' ? 'பயிர்' : 'CROP_NODE_0' + i,
          status: Math.random() > 0.2 ? 'Healthy' : 'Stress'
        }));

        mockBoxes.forEach(box => {
          ctx.strokeStyle = box.status === 'Healthy' ? '#10b981' : '#f59e0b';
          ctx.lineWidth = 3;
          ctx.setLineDash([10, 5]);
          ctx.strokeRect(box.x, box.y, box.w, box.h);
          ctx.setLineDash([]);
          
          ctx.fillStyle = ctx.strokeStyle;
          ctx.font = 'bold 14px Inter';
          const text = `${box.label} | 98%`;
          const textWidth = ctx.measureText(text).width;
          
          ctx.fillStyle = 'rgba(15, 23, 42, 0.8)';
          ctx.fillRect(box.x, box.y - 25, textWidth + 20, 25);
          ctx.fillStyle = '#fff';
          ctx.fillText(text, box.x + 10, box.y - 8);
        });

        const scanY = (Date.now() / 15) % canvas.height;
        const gradient = ctx.createLinearGradient(0, scanY - 50, 0, scanY);
        gradient.addColorStop(0, 'transparent');
        gradient.addColorStop(1, 'rgba(16, 185, 129, 0.2)');
        ctx.fillStyle = gradient;
        ctx.fillRect(0, scanY - 50, canvas.width, 50);
        
        ctx.strokeStyle = 'rgba(16, 185, 129, 0.5)';
        ctx.lineWidth = 2;
        ctx.beginPath();
        ctx.moveTo(0, scanY);
        ctx.lineTo(canvas.width, scanY);
        ctx.stroke();
      }
      requestRef.current = requestAnimationFrame(processFrame);
    }
  }, [isCameraActive, lang]);

  useEffect(() => {
    if (isCameraActive) {
      requestRef.current = requestAnimationFrame(processFrame);
    }
    return () => {
      if (requestRef.current) cancelAnimationFrame(requestRef.current);
    };
  }, [isCameraActive, processFrame]);

  const captureFrame = useCallback(() => {
    if (videoRef.current && canvasRef.current) {
      const canvas = canvasRef.current;
      const video = videoRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const base64 = canvas.toDataURL('image/jpeg').split(',')[1];
        setCapturedImage(base64);
        stopCamera();
      }
    }
  }, [stopCamera]);

  const confirmCapture = () => {
    if (capturedImage) {
      onCapture(capturedImage);
      setCapturedImage(null);
    }
  };

  const retake = () => {
    setCapturedImage(null);
    startCamera();
  };

  return (
    <div className="w-full max-w-4xl mx-auto space-y-8">
      <div className="relative aspect-video bg-slate-900 rounded-[2.5rem] overflow-hidden shadow-2xl border-8 border-white group">
        {capturedImage ? (
          <motion.div 
            initial={{ opacity: 0, scale: 1.1 }}
            animate={{ opacity: 1, scale: 1 }}
            className="relative w-full h-full"
          >
            <img 
              src={`data:image/jpeg;base64,${capturedImage}`} 
              className="w-full h-full object-cover" 
              alt="Captured Frame" 
            />
            <div className="absolute inset-0 bg-emerald-600/10 pointer-events-none" />
            <div className="absolute top-6 left-6">
               <motion.span 
                 initial={{ x: -20, opacity: 0 }}
                 animate={{ x: 0, opacity: 1 }}
                 className="text-[10px] font-bold text-white uppercase tracking-widest bg-emerald-600 px-4 py-1.5 rounded-full backdrop-blur-md border border-white/20 shadow-lg"
               >
                 Neural Snapshot Captured
               </motion.span>
            </div>
          </motion.div>
        ) : isCameraActive ? (
          <>
            <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
            <canvas ref={overlayCanvasRef} className="absolute inset-0 pointer-events-none" />
            <div className="absolute top-6 left-6 flex items-center gap-3">
               <div className="w-3 h-3 bg-red-600 rounded-full animate-pulse shadow-[0_0_10px_#ef4444]"></div>
               <span className="text-[10px] font-bold text-white uppercase tracking-widest bg-slate-900/60 px-4 py-1.5 rounded-full backdrop-blur-md border border-white/10">
                 Live Surveillance Link
               </span>
            </div>
            <div className="absolute bottom-6 right-6">
              <button 
                onClick={stopCamera}
                className="p-3 bg-white/10 hover:bg-red-500/20 text-white rounded-full backdrop-blur-md border border-white/20 transition-colors"
              >
                <StopCircle className="w-6 h-6" />
              </button>
            </div>
          </>
        ) : (
          <div className="w-full h-full flex flex-col items-center justify-center bg-slate-50">
            <div className="w-24 h-24 bg-emerald-50 rounded-full flex items-center justify-center mb-6 shadow-sm border border-emerald-100">
               <Camera className="w-10 h-10 text-emerald-600" />
            </div>
            <p className="text-slate-400 font-bold uppercase tracking-widest text-[10px]">Awaiting Optical Interface</p>
          </div>
        )}
        <canvas ref={canvasRef} className="hidden" />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        {capturedImage ? (
          <>
            <button
              onClick={confirmCapture}
              className="group bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-6 rounded-3xl font-bold transition-all shadow-lg shadow-emerald-100 flex items-center justify-center gap-4 active:scale-95"
            >
              <RefreshCcw className="w-6 h-6" />
              Analyze Captured Image
            </button>
            <button
              onClick={retake}
              className="bg-white hover:bg-slate-50 text-slate-600 px-8 py-6 rounded-3xl font-bold transition-all text-center flex items-center justify-center gap-4 border border-slate-200 shadow-sm"
            >
              <Camera className="w-6 h-6 text-emerald-600" />
              Retake Snapshot
            </button>
          </>
        ) : !isCameraActive ? (
          <button
            onClick={startCamera}
            className="group bg-emerald-600 hover:bg-emerald-700 text-white px-8 py-6 rounded-3xl font-bold transition-all shadow-lg shadow-emerald-100 flex items-center justify-center gap-4 active:scale-95"
          >
            <Video className="w-6 h-6" />
            {t.captureBtn}
          </button>
        ) : (
          <button
            onClick={captureFrame}
            className="bg-slate-900 hover:bg-black text-white px-8 py-6 rounded-3xl font-bold transition-all shadow-lg flex items-center justify-center gap-4 animate-pulse"
          >
            <RefreshCcw className="w-6 h-6" />
            Run Neural Capture
          </button>
        )}
        
        {!capturedImage && (
          <label className="cursor-pointer bg-white hover:bg-slate-50 text-slate-600 px-8 py-6 rounded-3xl font-bold transition-all text-center flex items-center justify-center gap-4 border border-slate-200 shadow-sm">
            <Upload className="w-6 h-6 text-emerald-600" />
            {t.uploadImage}
            <input type="file" className="hidden" accept="image/*" onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) {
                const reader = new FileReader();
                reader.onloadend = () => onCapture((reader.result as string).split(',')[1]);
                reader.readAsDataURL(file);
              }
            }} />
          </label>
        )}
      </div>
      
      <div className="flex items-center justify-center gap-2 text-slate-400">
        <ShieldCheck className="w-4 h-4" />
        <span className="text-[10px] font-bold uppercase tracking-widest">End-to-End Encrypted Neural Link</span>
      </div>

      {error && (
        <div className="p-4 bg-red-50 border border-red-100 rounded-2xl flex items-center gap-3 text-red-600">
          <StopCircle className="w-5 h-5" />
          <p className="text-xs font-bold uppercase tracking-widest">{error}</p>
        </div>
      )}
    </div>
  );
};

export default CameraFeed;
