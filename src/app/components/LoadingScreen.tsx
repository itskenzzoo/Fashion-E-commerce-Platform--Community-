import { Sparkles } from 'lucide-react';
import logoImg from '../../assets/logo.png';

export function LoadingScreen() {
  return (
    <div className="min-h-screen bg-stone-900 flex flex-col items-center justify-center relative overflow-hidden px-4">
      {/* Decorative Blobs */}
      <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-pink-500 rounded-full blur-[120px] opacity-20 animate-pulse -translate-y-1/2 translate-x-1/2"></div>
      <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-amber-500 rounded-full blur-[120px] opacity-20 animate-pulse translate-y-1/2 -translate-x-1/2"></div>
      
      <div className="relative z-10 text-center flex flex-col items-center">
         <div className="relative">
            <img src={logoImg} alt="Logo" className="w-24 h-24 rounded-full mx-auto mb-8 shadow-2xl shadow-pink-500/50 animate-bounce" />
            <Sparkles className="w-8 h-8 text-amber-400 absolute -top-4 -right-4 animate-pulse" />
            <Sparkles className="w-6 h-6 text-pink-400 absolute bottom-4 -left-6 animate-pulse delay-75" />
         </div>
         <p className="text-pink-400 font-bold uppercase tracking-[0.3em] text-xs mb-4 animate-pulse">Loading Magic</p>
         <h1 className="text-2xl md:text-4xl font-display font-black text-white tracking-tight">Every Girl's Dream</h1>
      </div>
    </div>
  );
}
