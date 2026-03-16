import React from 'react';
import { DocType, DocumentState, VerificationStatus } from '../types';

interface DocumentCardProps {
  type: DocType;
  title: string;
  description: string;
  state: DocumentState;
  onUpload: (file: File) => void;
  isLoading: boolean;
  disabled?: boolean;
  viewerName?: string;
  privacyMode?: boolean;
  onDelete?: () => void;
}

export const DocumentCard: React.FC<DocumentCardProps> = ({
  type,
  title,
  description,
  state,
  onUpload,
  isLoading,
  disabled = false,
  viewerName,
  privacyMode = false,
  onDelete
}) => {
  const isVerified = state.isVerified;
  const hasAnalysis = !!state.analysis;

  // Visual classes based on status
  const borderColor = isVerified ? 'border-emerald-200' : 'border-slate-200';
  const bgColor = isVerified ? 'bg-emerald-50/30' : 'bg-white';
  const icon = isVerified ? '✓' : (type === DocType.SELLER_AUTH ? '🏠' : '💼');

  return (
    <div className={`relative w-full rounded-xl border-2 ${borderColor} ${bgColor} p-6 transition-all duration-300 shadow-sm hover:shadow-md overflow-hidden group`}>
      
      {/* Header */}
      <div className="flex justify-between items-start mb-4">
        <div className="flex items-center gap-3">
          <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-xl font-bold ${isVerified ? 'bg-emerald-500 text-white' : 'bg-slate-100 text-slate-500'}`}>
            {icon}
          </div>
          <div>
            <h3 className="font-bold text-slate-800 text-sm md:text-base">{title}</h3>
            <p className="text-[10px] md:text-xs text-slate-500">{description}</p>
          </div>
        </div>
        {isVerified && (
          <div className="bg-emerald-100 text-emerald-700 px-2 py-1 rounded text-[10px] font-bold uppercase flex items-center gap-1">
            <span className="w-2 h-2 bg-emerald-500 rounded-full animate-pulse"></span>
            Doğrulandı
          </div>
        )}
      </div>

      {/* Content Area */}
      <div className="relative min-h-[160px] flex flex-col justify-center">
        
        {/* Upload State (Empty) */}
        {!hasAnalysis && !isLoading && !disabled && (
           <label className="flex flex-col items-center justify-center w-full h-32 border-2 border-dashed border-slate-300 rounded-xl cursor-pointer hover:bg-slate-50 hover:border-indigo-400 transition-colors group-hover:border-indigo-300">
             <div className="flex flex-col items-center justify-center pt-5 pb-6">
                <p className="mb-2 text-2xl text-slate-400 group-hover:text-indigo-500 group-hover:scale-110 transition-transform">📤</p>
                <p className="text-xs text-slate-500 font-bold">Belge Yükle</p>
                <p className="text-[9px] text-slate-400 mt-1">PDF, JPG, PNG (Max 10MB)</p>
             </div>
             <input type="file" className="hidden" accept="image/*,.pdf" onChange={(e) => e.target.files?.[0] && onUpload(e.target.files[0])} />
           </label>
        )}

        {/* Loading State */}
        {isLoading && !hasAnalysis && (
          <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/80 backdrop-blur-sm z-10">
            <div className="w-10 h-10 border-4 border-indigo-200 border-t-indigo-600 rounded-full animate-spin mb-3"></div>
            <p className="text-xs font-bold text-indigo-600 animate-pulse">Yapay Zeka Analiz Ediyor...</p>
            <p className="text-[9px] text-slate-400 mt-1">İmza kontrolü ve metin analizi yapılıyor</p>
          </div>
        )}

        {/* Disabled / Locked State (Privacy Mode) */}
        {disabled && !hasAnalysis && (
           <div className="flex flex-col items-center justify-center h-32 bg-slate-50 rounded-xl border border-slate-100">
              <span className="text-3xl grayscale opacity-30 mb-2">🔒</span>
              <p className="text-xs text-slate-400 font-bold">Bekleniyor</p>
           </div>
        )}

        {/* Verified / Analyzed State */}
        {hasAnalysis && state.analysis && (
          <div className="space-y-4 animate-fade-in">
            
            {/* Analysis Metrics */}
            <div className="grid grid-cols-2 gap-2">
               <div className={`p-2 rounded border ${state.analysis.signatureChecked ? 'bg-emerald-50 border-emerald-100' : 'bg-rose-50 border-rose-100'}`}>
                  <div className="text-[9px] uppercase font-bold text-slate-400">İmza</div>
                  <div className={`text-xs font-bold ${state.analysis.signatureChecked ? 'text-emerald-700' : 'text-rose-700'}`}>
                    {state.analysis.signatureChecked ? 'Tespit Edildi' : 'Bulunamadı'}
                  </div>
               </div>
                <div className={`p-2 rounded border ${state.analysis.legitimacyScore > 70 ? 'bg-indigo-50 border-indigo-100' : 'bg-orange-50 border-orange-100'}`}>
                  <div className="text-[9px] uppercase font-bold text-slate-400">Güven Skoru</div>
                  <div className={`text-xs font-bold ${state.analysis.legitimacyScore > 70 ? 'text-indigo-700' : 'text-orange-700'}`}>
                    %{state.analysis.legitimacyScore}/100
                  </div>
               </div>
               <div className={`p-2 rounded border col-span-2 ${state.analysis.riskScore < 30 ? 'bg-emerald-50 border-emerald-100' : state.analysis.riskScore < 60 ? 'bg-amber-50 border-amber-100' : 'bg-rose-50 border-rose-100'}`}>
                  <div className="flex justify-between items-center mb-1">
                    <div className="text-[9px] uppercase font-bold text-slate-400">Yapay Zeka Risk Analizi</div>
                    <div className={`text-[9px] font-black px-1.5 py-0.5 rounded ${state.analysis.riskScore < 30 ? 'bg-emerald-500 text-white' : state.analysis.riskScore < 60 ? 'bg-amber-500 text-white' : 'bg-rose-500 text-white'}`}>
                      {state.analysis.riskScore < 30 ? 'DÜŞÜK' : state.analysis.riskScore < 60 ? 'ORTA' : 'YÜKSEK'}
                    </div>
                  </div>
                  <div className="w-full bg-slate-200 h-1.5 rounded-full overflow-hidden mb-1">
                    <div className={`h-full transition-all duration-1000 ${state.analysis.riskScore < 30 ? 'bg-emerald-500' : state.analysis.riskScore < 60 ? 'bg-amber-500' : 'bg-rose-500'}`} style={{ width: `${state.analysis.riskScore}%` }}></div>
                  </div>
                  <p className="text-[9px] font-bold text-slate-600 line-clamp-1 italic">"{state.analysis.riskComments}"</p>
               </div>
            </div>

            {/* AI Summary */}
            <div className="bg-slate-50 p-3 rounded-lg border border-slate-200">
              <p className="text-[10px] font-bold text-slate-400 uppercase mb-1">AI Özeti</p>
              <p className="text-xs text-slate-700 leading-relaxed italic">"{state.analysis.summary}"</p>
            </div>
            
            {/* Preview (Blurred if privacy mode) */}
            <div className="relative group/preview mt-2">
               {privacyMode ? (
                  <div className="w-full h-24 bg-slate-200 rounded-lg flex items-center justify-center relative overflow-hidden cursor-help">
                     <div className="absolute inset-0 bg-slate-800/20 backdrop-blur-md z-10 flex flex-col items-center justify-center transition-opacity opacity-100 active:opacity-0">
                        <span className="text-2xl mb-1">🙈</span>
                        <span className="text-[9px] font-bold text-white bg-slate-900/50 px-2 py-1 rounded">Gizli İçerik - Basılı Tut</span>
                     </div>
                     {state.previewUrl && <img src={state.previewUrl} className="absolute w-full h-full object-cover" alt="Doc" />}
                  </div>
               ) : (
                  <div className="relative w-full h-32 bg-slate-100 rounded-lg overflow-hidden border border-slate-200">
                     {state.previewUrl && <img src={state.previewUrl} className="w-full h-full object-contain" alt="Preview" />}
                     {onDelete && (
                        <button onClick={onDelete} className="absolute top-2 right-2 bg-rose-500 text-white w-6 h-6 rounded flex items-center justify-center text-xs hover:bg-rose-600 transition-colors shadow-sm">✕</button>
                     )}
                  </div>
               )}
            </div>

          </div>
        )}

      </div>
    </div>
  );
};