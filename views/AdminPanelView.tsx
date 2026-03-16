import React from 'react';
import { AccessRequest, BridgeState, AdminConfig, PlanType } from '../types';

interface AdminPanelViewProps {
  adminRequests: AccessRequest[];
  adminSessions: BridgeState[];
  adminConfig: AdminConfig;
  lastGeneratedCode: string | null;
  setLastGeneratedCode: (c: string | null) => void;
  isGeneratingCode: boolean;
  approveRequest: (id: string, plan: PlanType) => void;
  generateManualSession: () => void;
  deleteSession: (id: string) => void;
  copyCodeToClipboard: (c: string) => void;
  shareWhatsAppManual: (c: string) => void;
  setCurrentView: (v: string) => void;
  handleConfigSave: (e: React.FormEvent) => void;
}

export const AdminPanelView: React.FC<AdminPanelViewProps> = ({
  adminRequests,
  adminSessions,
  adminConfig,
  lastGeneratedCode,
  setLastGeneratedCode,
  isGeneratingCode,
  approveRequest,
  generateManualSession,
  deleteSession,
  copyCodeToClipboard,
  shareWhatsAppManual,
  setCurrentView,
  handleConfigSave
}) => {
  const pendingRequests = adminRequests.filter((r) => r.status === 'PENDING');

  const getPlanLabel = (p?: PlanType) => {
    switch(p) {
      case PlanType.HOURLY: return 'SAATLİK (100 TL)';
      case PlanType.MONTHLY: return 'AYLIK (1.250 TL)';
      case PlanType.YEARLY: return 'YILLIK (3.250 TL)';
      default: return 'BELİRSİZ';
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex justify-between items-center mb-10 bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
          <div className="flex items-center gap-4">
             <div className="w-12 h-12 bg-indigo-600 rounded-2xl flex items-center justify-center text-white text-2xl shadow-lg shadow-indigo-100 italic">TB</div>
             <div>
                <h1 className="text-2xl font-black text-slate-900 tracking-tight">Merkezi Yönetim Sistemi</h1>
                <p className="text-xs text-slate-400 font-bold uppercase tracking-widest mt-0.5">TrustBridge AI Admin Dashboard</p>
             </div>
          </div>
          <button onClick={() => setCurrentView('LANDING')} className="bg-rose-50 hover:bg-rose-100 text-rose-600 px-6 py-3 rounded-2xl font-black text-xs transition-all uppercase tracking-widest border border-rose-100">GÜVENLİ ÇIKIŞ</button>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mb-10">
           
           {/* PANEL 1: SHOPIER ONAYLARI */}
           <div className="lg:col-span-4 bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100 flex flex-col min-h-[500px]">
              <div className="flex items-center justify-between mb-8">
                 <h3 className="font-black text-slate-800 text-lg flex items-center gap-2">
                    <span>💳</span> Shopier Onayları
                 </h3>
                 <span className="bg-amber-100 text-amber-700 w-8 h-8 rounded-full flex items-center justify-center font-black text-xs animate-pulse">{pendingRequests.length}</span>
              </div>
              
              <div className="space-y-4 flex-grow overflow-y-auto pr-2 custom-scrollbar">
                {pendingRequests.length === 0 ? (
                  <div className="flex flex-col items-center justify-center py-20 text-center opacity-30 grayscale">
                    <span className="text-4xl mb-3">📭</span>
                    <p className="text-xs font-bold text-slate-500">Bekleyen istek bulunmuyor.</p>
                  </div>
                ) : pendingRequests.map((req) => (
                  <div key={req.id} className="group bg-slate-50 border border-slate-100 p-5 rounded-3xl hover:bg-white hover:shadow-xl hover:border-indigo-200 transition-all duration-300">
                    <div className="flex justify-between items-center mb-3">
                       <span className="text-[10px] font-black text-slate-400 uppercase tracking-tighter">İSTEK ID: {req.id}</span>
                       <span className="px-2 py-0.5 bg-indigo-100 text-indigo-700 text-[9px] font-black rounded-lg">PENDING</span>
                    </div>
                    
                    <div className="mb-4">
                       <div className="text-[10px] font-black text-slate-400 uppercase mb-1">PAKET TÜRÜ</div>
                       <div className="text-xs font-black text-slate-900">{getPlanLabel(req.planType)}</div>
                    </div>

                    <div className="mb-4">
                       <div className="text-[10px] font-black text-slate-400 uppercase mb-1">SİPARİŞ / DEKONT NO</div>
                       <div className="text-sm font-black text-indigo-600 bg-indigo-50 p-2 rounded-xl border border-indigo-100 break-all">{req.orderNumber}</div>
                    </div>

                    <div className="mb-5 flex items-center gap-2">
                       <div className="w-6 h-6 bg-slate-200 rounded-full flex items-center justify-center text-[10px]">👤</div>
                       <div className="text-[10px] font-bold text-slate-500 truncate">{req.userEmail}</div>
                    </div>

                    <button 
                      onClick={() => approveRequest(req.id, req.planType || PlanType.HOURLY)} 
                      className="w-full bg-emerald-500 hover:bg-emerald-600 text-white py-4 rounded-2xl text-[10px] font-black uppercase tracking-widest transition-all shadow-lg shadow-emerald-100"
                    >
                      ÖDEMEYİ ONAYLA VE KOD ÜRET
                    </button>
                  </div>
                ))}
              </div>
           </div>

           {/* PANEL 2: MANUEL KOD ÜRETİMİ */}
           <div className="lg:col-span-4 bg-white p-8 rounded-[2.5rem] shadow-sm border border-slate-100">
              <div className="flex items-center gap-2 mb-8">
                <h3 className="font-black text-slate-800 text-lg">🔧 Manuel Yönetim</h3>
              </div>
              
              {!lastGeneratedCode ? (
                <div className="space-y-6">
                  <p className="text-xs text-slate-400 font-medium leading-relaxed">Sistem dışı veya özel durumlar için 1 saatlik hızlı erişim kodu üretebilirsiniz.</p>
                  <button 
                    disabled={isGeneratingCode} 
                    onClick={generateManualSession} 
                    className="w-full py-16 border-4 border-dashed border-slate-100 hover:border-indigo-400 hover:bg-indigo-50 rounded-[2rem] text-slate-300 hover:text-indigo-600 transition-all flex flex-col items-center justify-center gap-4 group"
                  >
                    <div className="w-16 h-16 bg-slate-50 group-hover:bg-indigo-600 group-hover:text-white rounded-full flex items-center justify-center text-3xl transition-all">＋</div>
                    <span className="text-xs font-black uppercase tracking-widest">{isGeneratingCode ? 'ÜRETİLİYOR...' : 'YENİ KOD ÜRET'}</span>
                  </button>
                </div>
              ) : (
                <div className="space-y-6 text-center animate-fade-in">
                   <div className="inline-block px-4 py-1 bg-emerald-100 text-emerald-700 text-[10px] font-black rounded-full uppercase tracking-widest mb-2">BAŞARIYLA ÜRETİLDİ</div>
                   <div className="text-4xl font-mono font-black text-slate-900 tracking-tighter bg-slate-50 p-6 rounded-3xl border border-slate-100 shadow-inner select-all uppercase">
                      {lastGeneratedCode}
                   </div>
                   <div className="grid grid-cols-2 gap-3">
                      <button onClick={() => copyCodeToClipboard(lastGeneratedCode)} className="bg-white border-2 border-slate-100 text-slate-600 py-4 rounded-2xl text-[10px] font-black hover:bg-slate-50 transition-all uppercase tracking-widest">KOPYALA</button>
                      <button onClick={() => shareWhatsAppManual(lastGeneratedCode)} className="bg-emerald-500 text-white py-4 rounded-2xl text-[10px] font-black hover:bg-emerald-600 transition-all shadow-lg shadow-emerald-100 uppercase tracking-widest">WHATSAPP</button>
                   </div>
                   <button onClick={() => setLastGeneratedCode(null)} className="text-[10px] text-slate-400 font-bold uppercase hover:text-indigo-600 transition-colors">TÜMÜNÜ TEMİZLE</button>
                </div>
              )}
           </div>

           {/* PANEL 3: BİLGİ DUVARI & AYARLAR */}
           <div className="lg:col-span-4 bg-slate-900 p-8 rounded-[2.5rem] text-white shadow-2xl relative overflow-hidden">
              <div className="absolute top-0 right-0 w-48 h-48 bg-indigo-500/20 blur-[100px]"></div>
              <h3 className="font-black text-lg mb-8 flex items-center gap-2"><span>⚙️</span> Sistem Parametreleri</h3>
              
              <form onSubmit={handleConfigSave} className="space-y-6 relative z-10">
                <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">BANKA HESAP ADI</label>
                   <input name="accountName" defaultValue={adminConfig.accountName} className="w-full p-4 bg-white/10 border border-white/20 rounded-2xl text-sm font-bold placeholder-white/20 outline-none focus:border-indigo-400 transition-all" />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">IBAN NUMARASI</label>
                   <input name="iban" defaultValue={adminConfig.iban} className="w-full p-4 bg-white/10 border border-white/20 rounded-2xl text-xs font-mono font-bold placeholder-white/20 outline-none focus:border-indigo-400 transition-all" />
                </div>
                <div className="space-y-2">
                   <label className="text-[10px] font-black text-slate-500 uppercase tracking-widest ml-1">FİX ÜCRET (TL)</label>
                   <input name="feeAmount" defaultValue={adminConfig.feeAmount} className="w-full p-4 bg-white/10 border border-white/20 rounded-2xl text-sm font-bold placeholder-white/20 outline-none focus:border-indigo-400 transition-all" />
                </div>
                <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-500 text-white py-5 rounded-2xl font-black text-xs transition-all shadow-xl shadow-indigo-950 uppercase tracking-widest">PARAMETRELERİ GÜNCELLE</button>
              </form>
           </div>
        </div>

        {/* ALT LİSTE: OTURUM TAKİBİ */}
        <div className="bg-white p-10 rounded-[3rem] shadow-sm border border-slate-100">
           <div className="flex items-center justify-between mb-8">
              <h3 className="font-black text-slate-800 text-xl tracking-tight">Aktif Veri Kanalları</h3>
              <div className="flex items-center gap-2">
                 <span className="w-3 h-3 bg-emerald-500 rounded-full animate-ping"></span>
                 <span className="text-[10px] font-black text-slate-400 uppercase tracking-widest">Sistem Canlı Takip</span>
              </div>
           </div>
           
           <div className="overflow-x-auto">
              <table className="w-full text-left">
                 <thead>
                    <tr className="text-slate-400 text-[10px] font-black uppercase tracking-widest border-b border-slate-50">
                       <th className="pb-6 pl-4 font-black">Erişim Kodu</th>
                       <th className="pb-6 px-4">Oluşturulma</th>
                       <th className="pb-6 px-4">Kalan Süre / Durum</th>
                       <th className="pb-6 px-4">Proje İsmi</th>
                       <th className="pb-6 px-4">Mod</th>
                       <th className="pb-6 px-4 text-right pr-4">İşlem</th>
                    </tr>
                 </thead>
                 <tbody className="divide-y divide-slate-50">
                    {adminSessions.length === 0 ? (
                       <tr><td colSpan={6} className="py-20 text-center text-xs font-bold text-slate-300 italic">Aktif oturum bulunmuyor.</td></tr>
                    ) : adminSessions.map((s) => {
                       const isStarted = !!s.startTime;
                       const isExpired = s.expiryTime ? s.expiryTime < Date.now() : false;
                       return (
                        <tr key={s.id} className="group hover:bg-slate-50/50 transition-all duration-300">
                           <td className="py-6 pl-4">
                              <div className="flex items-center gap-3">
                                 <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
                                 <span className="font-mono font-black text-slate-900 uppercase tracking-wider">{s.id}</span>
                              </div>
                           </td>
                           <td className="py-6 px-4 text-xs font-bold text-slate-500">{s.createdDate ? new Date(s.createdDate).toLocaleString('tr-TR') : '-'}</td>
                           <td className="py-6 px-4">
                               {isStarted ? (
                                   isExpired ? <span className="text-[10px] font-black text-rose-500 bg-rose-50 px-2 py-1 rounded-lg uppercase">SÜRE DOLDU</span> : <span className="text-[10px] font-black text-emerald-600 bg-emerald-50 px-2 py-1 rounded-lg uppercase animate-pulse">AKTİF OTURUM</span>
                               ) : (
                                   <span className="text-[10px] font-black text-slate-400 bg-slate-100 px-2 py-1 rounded-lg uppercase tracking-tighter">İLK GİRİŞ BEKLENİYOR</span>
                               )}
                           </td>
                           <td className="py-6 px-4 text-xs font-black text-slate-700">{s.projectName || '---'}</td>
                           <td className="py-6 px-4">
                              <span className={`px-2 py-1 rounded-lg text-[9px] font-black uppercase tracking-wider ${s.sessionMode ? 'bg-indigo-50 text-indigo-700' : 'bg-slate-100 text-slate-400'}`}>
                                 {s.sessionMode || 'BELİRSİZ'}
                              </span>
                           </td>
                           <td className="py-6 px-4 text-right pr-4">
                              <button 
                                onClick={() => deleteSession(s.id)} 
                                className="bg-rose-50 hover:bg-rose-500 text-rose-500 hover:text-white w-10 h-10 rounded-xl transition-all flex items-center justify-center text-xs font-black border border-rose-100 shadow-sm"
                                title="Oturumu Sonlandır"
                              >
                                ✕
                              </button>
                           </td>
                        </tr>
                    )})}
                 </tbody>
              </table>
           </div>
        </div>
      </div>
    </div>
  );
};
