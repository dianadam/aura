import React, { useState, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Camera, Upload, Sparkles, RefreshCw, ChevronRight, Info, ShieldCheck } from 'lucide-react';
import { analyzeAura, AuraResult } from './lib/auraService';

export default function App() {
  const [image, setImage] = useState<string | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<AuraResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [isCameraOpen, setIsCameraOpen] = useState(false);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        processImage(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const startCamera = async () => {
    try {
      setIsCameraOpen(true);
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' } });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
    } catch (err) {
      setError("Gagal mengakses kamera. Pastikan izin diberikan.");
      setIsCameraOpen(false);
    }
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      ctx?.drawImage(videoRef.current, 0, 0);
      const dataUrl = canvas.toDataURL('image/jpeg');
      
      // Stop camera
      const stream = videoRef.current.srcObject as MediaStream;
      stream.getTracks().forEach(track => track.stop());
      
      setImage(dataUrl);
      setIsCameraOpen(false);
      processImage(dataUrl);
    }
  };

  const processImage = async (base64: string) => {
    setIsAnalyzing(true);
    setError(null);
    setResult(null);
    try {
      const data = await analyzeAura(base64);
      setResult(data);
    } catch (err) {
      setError("Gagal menganalisis aura. Coba lagi nanti.");
      console.error(err);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const reset = () => {
    setImage(null);
    setResult(null);
    setError(null);
    setIsCameraOpen(false);
  };

  return (
    <div className="min-h-screen relative overflow-hidden font-sans">
      {/* Background Aura Effect */}
      <div 
        className="fixed inset-0 aura-gradient transition-all duration-1000 pointer-events-none"
        style={{ '--aura-color': result?.primaryColor || '#6366f1' } as any}
      />

      <main className="relative z-10 max-w-2xl mx-auto px-6 py-12 md:py-20">
        {/* Header */}
        <header className="text-center mb-12">
          <motion.div
            initial={{ opacity: 0, y: -20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs font-medium text-indigo-300 mb-4"
          >
            <Sparkles size={14} />
            <span>AI-POWERED INSIGHT</span>
          </motion.div>
          <motion.h1 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-5xl md:text-6xl font-display font-light tracking-tight mb-4"
          >
            Aura<span className="font-semibold text-white">Lens</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ delay: 0.1 }}
            className="text-slate-400 text-lg max-w-md mx-auto"
          >
            Temukan spektrum energi Anda melalui analisis visual yang jujur dan mendalam.
          </motion.p>
        </header>

        <AnimatePresence mode="wait">
          {!image && !isCameraOpen && (
            <motion.div
              key="upload"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.95 }}
              className="glass-card p-8 md:p-12 text-center"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button
                  onClick={startCamera}
                  className="flex flex-col items-center justify-center gap-4 p-8 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/20 transition-all group"
                >
                  <div className="w-16 h-16 rounded-full bg-indigo-500/20 flex items-center justify-center text-indigo-400 group-hover:scale-110 transition-transform">
                    <Camera size={32} />
                  </div>
                  <div className="text-left">
                    <h3 className="font-semibold text-white">Ambil Foto</h3>
                    <p className="text-sm text-slate-400">Gunakan kamera depan</p>
                  </div>
                </button>

                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="flex flex-col items-center justify-center gap-4 p-8 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/5 hover:border-white/20 transition-all group"
                >
                  <div className="w-16 h-16 rounded-full bg-emerald-500/20 flex items-center justify-center text-emerald-400 group-hover:scale-110 transition-transform">
                    <Upload size={32} />
                  </div>
                  <div className="text-left">
                    <h3 className="font-semibold text-white">Unggah Foto</h3>
                    <p className="text-sm text-slate-400">Pilih dari galeri Anda</p>
                  </div>
                </button>
              </div>

              <input 
                type="file" 
                ref={fileInputRef} 
                onChange={handleFileUpload} 
                accept="image/*" 
                className="hidden" 
              />

              <div className="mt-8 flex items-center justify-center gap-6 text-xs text-slate-500">
                <div className="flex items-center gap-1">
                  <ShieldCheck size={14} />
                  <span>Privasi Terjamin</span>
                </div>
                <div className="flex items-center gap-1">
                  <Info size={14} />
                  <span>Tanpa Gimmick</span>
                </div>
              </div>
            </motion.div>
          )}

          {isCameraOpen && (
            <motion.div
              key="camera"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="glass-card overflow-hidden relative"
            >
              <video 
                ref={videoRef} 
                autoPlay 
                playsInline 
                className="w-full aspect-[3/4] object-cover"
              />
              <div className="absolute bottom-8 left-0 right-0 flex justify-center gap-4">
                <button 
                  onClick={() => setIsCameraOpen(false)}
                  className="px-6 py-3 rounded-full bg-black/50 backdrop-blur-md text-white border border-white/10"
                >
                  Batal
                </button>
                <button 
                  onClick={capturePhoto}
                  className="w-16 h-16 rounded-full bg-white flex items-center justify-center text-black shadow-xl hover:scale-110 transition-transform"
                >
                  <div className="w-12 h-12 rounded-full border-2 border-black/10" />
                </button>
              </div>
            </motion.div>
          )}

          {isAnalyzing && (
            <motion.div
              key="analyzing"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="glass-card p-12 text-center"
            >
              <div className="relative w-32 h-32 mx-auto mb-8">
                <motion.div 
                  animate={{ rotate: 360 }}
                  transition={{ duration: 4, repeat: Infinity, ease: "linear" }}
                  className="absolute inset-0 rounded-full border-2 border-dashed border-indigo-500/30"
                />
                <motion.div 
                  animate={{ scale: [1, 1.2, 1] }}
                  transition={{ duration: 2, repeat: Infinity }}
                  className="absolute inset-4 rounded-full bg-indigo-500/20 blur-xl"
                />
                <div className="absolute inset-0 flex items-center justify-center">
                  <RefreshCw className="animate-spin text-indigo-400" size={32} />
                </div>
              </div>
              <h2 className="text-2xl font-display font-medium text-white mb-2">Membaca Spektrum...</h2>
              <p className="text-slate-400">Menganalisis frekuensi visual dan energi Anda.</p>
            </motion.div>
          )}

          {result && (
            <motion.div
              key="result"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              className="space-y-6"
            >
              <div className="glass-card p-8 relative overflow-hidden">
                {/* Result Header */}
                <div className="flex flex-col md:flex-row gap-8 items-center mb-8">
                  <div className="relative">
                    <div 
                      className="w-32 h-32 rounded-full blur-2xl absolute inset-0 opacity-50"
                      style={{ backgroundColor: result.primaryColor }}
                    />
                    <div 
                      className="w-32 h-32 rounded-full border-4 border-white/10 relative z-10 flex items-center justify-center overflow-hidden"
                    >
                      <img src={image!} alt="Captured" className="w-full h-full object-cover grayscale opacity-50" />
                      <div 
                        className="absolute inset-0 mix-blend-color"
                        style={{ backgroundColor: result.primaryColor }}
                      />
                    </div>
                  </div>
                  
                  <div className="text-center md:text-left flex-1">
                    <h2 className="text-sm font-medium text-slate-400 uppercase tracking-widest mb-1">Warna Dominan</h2>
                    <h3 className="text-4xl font-display font-bold text-white mb-2" style={{ color: result.primaryColor }}>
                      {result.colorName}
                    </h3>
                    <div className="flex flex-wrap justify-center md:justify-start gap-2">
                      {result.traits.map((trait, i) => (
                        <span key={i} className="px-3 py-1 rounded-full bg-white/5 border border-white/10 text-xs text-slate-300">
                          {trait}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Insight Section */}
                <div className="space-y-6">
                  <div className="p-6 rounded-2xl bg-white/5 border border-white/5">
                    <h4 className="text-xs font-semibold text-indigo-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                      <Sparkles size={14} />
                      Soul Insight
                    </h4>
                    <p className="text-lg text-slate-200 leading-relaxed italic">
                      "{result.insight}"
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                      <span className="text-[10px] text-slate-500 uppercase block mb-1">Kehadiran</span>
                      <span className="text-sm text-white font-medium">{result.vibe}</span>
                    </div>
                    <div className="p-4 rounded-xl bg-white/5 border border-white/5">
                      <span className="text-[10px] text-slate-500 uppercase block mb-1">Intensitas Energi</span>
                      <div className="flex items-center gap-2">
                        <div className="flex-1 h-1.5 bg-white/10 rounded-full overflow-hidden">
                          <motion.div 
                            initial={{ width: 0 }}
                            animate={{ width: `${result.intensity * 10}%` }}
                            className="h-full bg-indigo-500"
                          />
                        </div>
                        <span className="text-xs text-white">{result.intensity}/10</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>

              <button
                onClick={reset}
                className="w-full py-4 rounded-2xl bg-white text-black font-semibold flex items-center justify-center gap-2 hover:bg-slate-200 transition-colors"
              >
                <RefreshCw size={18} />
                Analisis Ulang
              </button>
            </motion.div>
          )}

          {error && (
            <motion.div
              key="error"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="glass-card p-8 text-center border-red-500/20"
            >
              <p className="text-red-400 mb-4">{error}</p>
              <button onClick={reset} className="text-white underline text-sm">Coba Lagi</button>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Footer */}
        <footer className="mt-20 text-center text-slate-600 text-sm">
          <p>© 2026 AuraLens AI. Interpretasi berbasis visi komputer.</p>
        </footer>
      </main>
    </div>
  );
}
