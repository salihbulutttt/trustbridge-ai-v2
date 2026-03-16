import React, { useState } from 'react';
import { BridgeState, UserRole, Bid, PropertyDetails } from '../types';

interface BiddingViewProps {
  bridge: BridgeState;
  handleBidSubmit: (bid: Bid) => void;
  isLoading: boolean;
  handleAnalyzeBids: () => void;
  analysis?: string;
  handleDownloadPDF: () => void;
}

export const BiddingView: React.FC<BiddingViewProps> = ({
  bridge,
  handleBidSubmit,
  isLoading,
  handleAnalyzeBids,
  analysis,
  handleDownloadPDF
}) => {
  const [contractor, setContractor] = useState('');
  const [share, setShare] = useState(40);
  const [months, setMonths] = useState(24);
  const [quality, setQuality] = useState('Lüks');
  const [terms, setTerms] = useState('');

  const isOwner = bridge.userRole === UserRole.OWNER;
  const isContractor = bridge.userRole === UserRole.CONTRACTOR;

  const onBidSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    handleBidSubmit({
      id: Math.random().toString(36).substr(2, 9),
      contractorName: contractor,
      sharePercent: share,
      durationMonths: months,
      qualityLevel: quality,
      additionalTerms: terms,
      timestamp: Date.now()
    });
    setContractor('');
    setTerms('');
  };

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col p-4 md:p-8">
       <div className="max-w-6xl mx-auto w-full space-y-8">
          {/* Header */}
          <div className="bg-slate-900 rounded-[2.5rem] p-8 md:p-12 text-white flex flex-col md:flex-row justify-between items-center gap-6 shadow-2xl relative overflow-hidden">
             <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 blur-[100px]"></div>
             <div className="relative z-10">
                <h1 className="text-4xl font-black tracking-tight mb-2">Proje İhale Paneli</h1>
                <p className="text-slate-400 font-bold uppercase tracking-widest text-xs flex items-center gap-2">
                   <span className="w-2 h-2 bg-emerald-500 rounded-full"></span> AKTİF İHALE: {bridge.projectName}
                </p>
             </div>
             <div className="flex items-center gap-4">
               {analysis && (
                 <button onClick={handleDownloadPDF} className="bg-white/10 hover:bg-white/20 px-6 py-4 rounded-3xl border border-white/10 backdrop-blur-md font-black text-xs transition-all flex items-center gap-2">
                   <span>📥</span> ANALİZ RAPORU
                 </button>
               )}
               <div className="bg-white/10 px-6 py-4 rounded-3xl border border-white/10 backdrop-blur-md">
                  <div className="text-[10px] font-black text-slate-500 uppercase mb-1">ERİŞİM KODU</div>
                  <div className="text-2xl font-black tracking-tighter">{bridge.id}</div>
               </div>
             </div>
          </div>

          <div id="printable-area" className="grid grid-cols-1 lg:grid-cols-12 gap-8">
             {/* Left Column: Proposals List */}
             <div className="lg:col-span-8 space-y-6">
                <div className="flex justify-between items-center px-4">
                   <h2 className="text-xl font-black text-slate-800 uppercase tracking-tight">Gelen Teklifler ({bridge.bids?.length || 0})</h2>
                   {isOwner && (bridge.bids?.length || 0) >= 2 && !analysis && (
                      <button onClick={handleAnalyzeBids} disabled={isLoading} className="bg-indigo-600 text-white px-6 py-3 rounded-2xl font-black text-xs hover:bg-indigo-700 shadow-xl transition-all">
                         {isLoading ? 'ANALİZ EDİLİYOR...' : 'AI KARŞILAŞTIRMA YAP'}
                      </button>
                   )}
                </div>

                {analysis && (
                   <div className="bg-indigo-900 text-white p-8 rounded-[2.5rem] shadow-2xl animate-fade-in border border-indigo-400/30 relative overflow-hidden">
                      <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-500/10 blur-[50px]"></div>
                      <div className="absolute top-8 right-8 bg-emerald-500 text-white w-12 h-12 rounded-full flex items-center justify-center text-2xl shadow-xl z-20">🤖</div>
                      <h3 className="text-lg font-black mb-4 flex items-center gap-2 relative z-10">
                         Yapay Zeka Teklif Analizi
                      </h3>
                      <div className="text-sm font-medium leading-relaxed opacity-90 whitespace-pre-wrap italic relative z-10 border-l-4 border-emerald-500/30 pl-6 py-2">
                         {analysis}
                      </div>

                      <div className="mt-10 pt-8 border-t border-white/10 relative z-10 text-center">
                         <div className="flex justify-center mb-4">
                            <div className="w-20 h-20 border-4 border-amber-400 rounded-full flex items-center justify-center rotate-12 bg-white flex-col scale-110 shadow-xl">
                               <div className="text-[7px] font-black text-amber-500 uppercase">TrustBridge</div>
                               <div className="text-[12px] font-black text-amber-600 uppercase">AI</div>
                               <div className="text-[7px] font-black text-amber-500 uppercase">VERIFIED</div>
                            </div>
                         </div>
                         <p className="text-[10px] text-indigo-300 font-black uppercase tracking-tight mb-2">⚠️ BU ANALİZ VE TEKLİF VERİLERİ 24 SAAT İÇİNDE SİLİNECEKTİR.</p>
                         <p className="text-[9px] text-indigo-400 italic">Kendi değerlendirme dosyanızı indirmeyi unutmayın.</p>
                      </div>
                   </div>
                )}

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                   {bridge.bids?.map((bid) => (
                      <div key={bid.id} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100 hover:shadow-xl transition-all group">
                         <div className="flex justify-between items-start mb-6">
                            <div>
                               <div className="text-lg font-black text-slate-800">{bid.contractorName}</div>
                               <div className="text-[10px] font-black text-slate-400">{new Date(bid.timestamp).toLocaleDateString('tr-TR')}</div>
                            </div>
                            <div className="bg-emerald-50 text-emerald-600 px-3 py-1 rounded-full text-[10px] font-black">DOĞRULANMIŞ</div>
                         </div>
                         <div className="grid grid-cols-2 gap-4 mb-6">
                            <div className="bg-slate-50 p-3 rounded-2xl">
                               <div className="text-[9px] font-black text-slate-400 uppercase">Paylaşım</div>
                               <div className="text-xl font-black text-indigo-600">%{bid.sharePercent}</div>
                            </div>
                            <div className="bg-slate-50 p-3 rounded-2xl">
                               <div className="text-[9px] font-black text-slate-400 uppercase">Süre</div>
                               <div className="text-xl font-black text-indigo-600">{bid.durationMonths} Ay</div>
                            </div>
                         </div>
                         <div className="space-y-2">
                            <div className="text-[9px] font-black text-slate-400 uppercase">Malzeme Kalitesi</div>
                            <div className="text-sm font-bold text-slate-700">{bid.qualityLevel}</div>
                         </div>
                         {bid.additionalTerms && (
                            <div className="mt-4 pt-4 border-t border-slate-50 text-[10px] text-slate-500 italic">
                               "{bid.additionalTerms}"
                            </div>
                         )}
                      </div>
                   ))}
                   {(!bridge.bids || bridge.bids.length === 0) && (
                      <div className="col-span-2 py-20 bg-white rounded-[3rem] border-2 border-dashed border-slate-200 text-center text-slate-400">
                         <div className="text-4xl mb-4 opacity-30">🏗️</div>
                         <div className="font-bold">Henüz teklif verilmedi.</div>
                      </div>
                   )}
                </div>
             </div>

             {/* Right Column: Actions */}
             <div className="lg:col-span-4 space-y-6">
                {/* Property Summary */}
                <div className="bg-white p-8 rounded-[2.5rem] shadow-xl border border-white">
                   <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Arsa Özeti</h3>
                   <div className="space-y-4">
                      <div className="text-lg font-black text-slate-800">{bridge.propertyDetails?.address}</div>
                      <div className="grid grid-cols-2 gap-3">
                         <div className="bg-slate-50 p-3 rounded-xl">
                            <div className="text-[8px] font-black text-slate-400 uppercase">Yüzölçümü</div>
                            <div className="text-xs font-black">{bridge.propertyDetails?.areaSize || '-'} m²</div>
                         </div>
                         <div className="bg-slate-50 p-3 rounded-xl">
                            <div className="text-[8px] font-black text-slate-400 uppercase">İmar Durumu</div>
                            <div className="text-xs font-black">{bridge.propertyDetails?.zoningStatus || '-'}</div>
                         </div>
                      </div>
                   </div>
                </div>

                {/* Contractor Form */}
                {isContractor && (
                   <div className="bg-white p-8 rounded-[2.5rem] shadow-2xl border-2 border-indigo-500 animate-fade-in-up">
                      <h3 className="text-xl font-black text-slate-800 mb-6">Teklifinizi Sunun</h3>
                      <form onSubmit={onBidSubmit} className="space-y-4">
                         <input required value={contractor} onChange={e => setContractor(e.target.value)} placeholder="Mütahhit Firma Adı" className="w-full p-4 bg-slate-50 border rounded-2xl outline-none focus:border-indigo-500 font-bold" />
                         <div className="grid grid-cols-2 gap-4">
                            <div>
                               <label className="text-[9px] font-black text-slate-400 uppercase ml-1">Arsa Sahibi Payı (%)</label>
                               <input type="number" required value={share} onChange={e => setShare(Number(e.target.value))} className="w-full p-4 bg-slate-50 border rounded-2xl outline-none focus:border-indigo-500 font-black" />
                            </div>
                            <div>
                               <label className="text-[9px] font-black text-slate-400 uppercase ml-1">Süre (Ay)</label>
                               <input type="number" required value={months} onChange={e => setMonths(Number(e.target.value))} className="w-full p-4 bg-slate-50 border rounded-2xl outline-none focus:border-indigo-500 font-black" />
                            </div>
                         </div>
                         <select value={quality} onChange={e => setQuality(e.target.value)} className="w-full p-4 bg-slate-50 border rounded-2xl outline-none font-bold">
                            <option>Standart</option>
                            <option>Lüks</option>
                            <option>Ultra Lüks</option>
                         </select>
                         <textarea value={terms} onChange={e => setTerms(e.target.value)} placeholder="Varsa ek şartlarınız..." className="w-full p-4 bg-slate-50 border rounded-2xl outline-none font-bold h-24 resize-none" />
                         <button disabled={isLoading} className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black shadow-xl hover:bg-indigo-700 transition-all active:scale-95">
                            {isLoading ? 'GÖNDERİLİYOR...' : 'RESMİ TEKLİFİ GÖNDER'}
                         </button>
                      </form>
                   </div>
                )}

                {isOwner && (
                   <div className="bg-indigo-600 p-8 rounded-[2.5rem] text-white shadow-xl">
                      <h3 className="text-[10px] font-black text-indigo-300 uppercase tracking-widest mb-4">Mütahhit Paneli Girişi</h3>
                      <p className="text-sm font-medium mb-6">Farklı mütahhitlerin teklif vermesi için bu kodu paylaşın.</p>
                      <div className="bg-white/10 p-4 rounded-2xl text-center text-2xl font-black mb-4">{bridge.id}</div>
                      <button className="w-full py-3 bg-white text-indigo-600 rounded-xl font-black text-xs">WhatsApp İle Paylaş</button>
                   </div>
                )}
             </div>
          </div>
       </div>
    </div>
  );
};
