import React, { useState } from 'react';
import { AdminConfig, PlanType } from '../types';

interface RequestCodeViewProps {
  setCurrentView: (view: string) => void;
  adminConfig: AdminConfig;
  myRequestId: string | null;
  isLoading: boolean;
  handleShopierRequest: (plan: PlanType, orderNumber: string) => void;
}

export const RequestCodeView: React.FC<RequestCodeViewProps> = ({
  setCurrentView,
  adminConfig,
  myRequestId,
  isLoading,
  handleShopierRequest
}) => {
  const [selectedPlan, setSelectedPlan] = useState<PlanType | null>(null);
  const [showShopierModal, setShowShopierModal] = useState(false);
  const [orderNumber, setOrderNumber] = useState('');

  const plans = [
    {
      type: PlanType.HOURLY,
      label: 'SAATLİK',
      price: '100',
      desc: 'Tekil veya hızlı mutabakatlar için ideal.',
      link: 'https://www.shopier.com/fidorax/44846416',
      color: 'indigo'
    },
    {
      type: PlanType.MONTHLY,
      label: 'AYLIK',
      price: '1.250',
      desc: 'Aktif emlakçılar için sınırsız kullanım.',
      link: 'https://www.shopier.com/fidorax/44846597',
      color: 'emerald'
    },
    {
      type: PlanType.YEARLY,
      label: 'YILLIK',
      price: '3.250',
      desc: 'Kurumsal ofisler için ekonomik çözüm.',
      link: 'https://www.shopier.com/fidorax/44846604',
      color: 'amber'
    }
  ];

  const currentPlanObj = plans.find(p => p.type === selectedPlan);

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlan || !orderNumber) return alert("Lütfen plan seçin ve sipariş numaranızı girin.");
    handleShopierRequest(selectedPlan, orderNumber);
    setShowShopierModal(false);
  };

  if (myRequestId) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white rounded-[2.5rem] shadow-2xl p-10 text-center animate-fade-in-up">
           <div className="text-6xl mb-6">⏳</div>
           <h2 className="text-2xl font-black text-slate-800 mb-4">Ödeme Onayı Bekleniyor</h2>
           <p className="text-slate-500 mb-8 leading-relaxed">
             Sipariş numaranız yöneticiye iletildi. Shopier ödemesi onaylandığında kodunuz bu ekranda otomatik olarak belirecektir.
           </p>
           <div className="bg-slate-50 p-4 rounded-2xl border border-slate-100 flex items-center justify-between mb-8">
              <span className="text-[10px] font-black text-slate-400 uppercase">İstek ID</span>
              <span className="font-mono text-xs font-bold text-slate-600">{myRequestId}</span>
           </div>
           <button onClick={() => setCurrentView('LANDING')} className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold shadow-xl">Ana Sayfaya Dön</button>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center p-4 overflow-y-auto py-12">
      <div className="max-w-5xl w-full">
        <button onClick={() => setCurrentView('LANDING')} className="text-xs font-black text-slate-400 mb-8 hover:text-indigo-600 flex items-center gap-2 transition-colors uppercase tracking-widest pl-2">
           <span>←</span> Geri Dön
        </button>
        
        <div className="text-center mb-12">
          <h2 className="text-4xl font-black text-slate-900 tracking-tight mb-3">Erişim Paketleri</h2>
          <p className="text-slate-500 font-medium max-w-lg mx-auto leading-relaxed">
            Güvenli protokolünüzü başlatmak için size en uygun paketi seçin. Ödeme sonrası anında kod talebi oluşturun.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {plans.map((p) => (
            <div key={p.type} className={`bg-white rounded-[2.5rem] p-8 shadow-xl border-2 transition-all hover:scale-[1.03] flex flex-col ${selectedPlan === p.type ? `border-${p.color}-500 shadow-${p.color}-100` : 'border-slate-100'}`}>
              <div className={`w-12 h-12 bg-${p.color}-50 text-${p.color}-600 rounded-2xl flex items-center justify-center text-2xl mb-6`}>
                 {p.type === PlanType.HOURLY ? '⌛' : p.type === PlanType.MONTHLY ? '📅' : '🏆'}
              </div>
              <h3 className="text-xl font-black text-slate-800 mb-2">{p.label}</h3>
              <p className="text-xs text-slate-500 mb-8 flex-grow leading-relaxed font-medium">{p.desc}</p>
              <div className="mb-8">
                <span className="text-4xl font-black text-slate-900">{p.price} TL</span>
                <span className="text-slate-400 font-bold text-xs ml-1">/ {p.type === PlanType.HOURLY ? 'saat' : p.type === PlanType.MONTHLY ? 'ay' : 'yıl'}</span>
              </div>
              <button 
                onClick={() => { setSelectedPlan(p.type); setShowShopierModal(true); }}
                className={`w-full py-4 rounded-2xl font-black text-xs uppercase tracking-widest transition-all ${p.type === PlanType.HOURLY ? 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-100 shadow-xl' : p.type === PlanType.MONTHLY ? 'bg-emerald-600 hover:bg-emerald-700 text-white shadow-emerald-100 shadow-xl' : 'bg-slate-900 hover:bg-slate-800 text-white shadow-slate-200 shadow-xl'}`}
              >
                HEMEN SATIN AL
              </button>
            </div>
          ))}
        </div>

        <div className="mt-16 bg-slate-900 p-8 rounded-[2.5rem] text-white flex flex-col md:flex-row items-center justify-between gap-8 shadow-2xl relative overflow-hidden group">
           <div className="absolute top-0 right-0 w-64 h-64 bg-indigo-500/10 blur-[80px] group-hover:bg-indigo-500/20 transition-all duration-700"></div>
           <div className="relative z-10">
              <h4 className="text-xl font-black mb-2 flex items-center gap-2"><span>🛡️</span> Kurumsal Destek</h4>
              <p className="text-slate-400 text-xs font-medium max-w-sm leading-relaxed">Shopier üzerinden 3D Secure güvencesiyle ödemenizi yapın. Ödeme sonunda oluşan sipariş kodunu sisteme girerek onay sürecini başlatın.</p>
           </div>
           <div className="relative z-10 flex gap-4">
              <div className="bg-white/10 px-4 py-2 rounded-xl flex items-center gap-2 grayscale opacity-50"><span className="text-xl">💳</span> Master/Visa</div>
           </div>
        </div>
      </div>

      {/* Shopier Payment Modal (Iframe) */}
      {showShopierModal && currentPlanObj && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-slate-900/40 backdrop-blur-md animate-fade-in">
          <div className="bg-white rounded-[3rem] w-full max-w-4xl h-[85vh] flex flex-col relative shadow-[0_50px_100px_-20px_rgba(0,0,0,0.5)] border-4 border-white overflow-hidden">
            
            {/* Modal Header */}
            <div className="p-6 border-b border-slate-100 flex justify-between items-center bg-slate-50">
               <div className="flex items-center gap-4">
                  <div className={`w-10 h-10 bg-white rounded-xl shadow-sm flex items-center justify-center text-xl`}>💳</div>
                  <div>
                    <h3 className="text-sm font-black text-slate-900 uppercase tracking-tight">Güvenli Ödeme Penceresi</h3>
                    <p className="text-[10px] text-slate-400 font-bold">{currentPlanObj.label} PAKET - {currentPlanObj.price} TL</p>
                  </div>
               </div>
               <button onClick={() => setShowShopierModal(false)} className="w-10 h-10 bg-white hover:bg-rose-50 rounded-full flex items-center justify-center transition-colors text-slate-400 hover:text-rose-500 shadow-sm border border-slate-100">✕</button>
            </div>

            {/* Iframe Area */}
            <div className="flex-grow relative bg-slate-100">
               <iframe 
                 src={currentPlanObj.link} 
                 className="w-full h-full border-none"
                 title="Shopier Ödeme"
               />
               
               {/* Fixed Post-Payment Form Overlay (Ideally this appears after they say "I paid") */}
               <div className="absolute bottom-6 left-1/2 -translate-x-1/2 w-full max-w-md px-4 pointer-events-none">
                  <div className="bg-slate-900 p-8 rounded-[2rem] shadow-2xl border-2 border-white/20 pointer-events-auto">
                     <h4 className="text-sm font-black text-white mb-4 text-center">ÖDEYİNCE BURAYA KODU GİRİN</h4>
                     <form onSubmit={onSubmit} className="flex flex-col gap-3">
                        <input 
                          required
                          value={orderNumber} 
                          onChange={e => setOrderNumber(e.target.value)} 
                          placeholder="Shopier Sipariş No / Dekont No" 
                          className="w-full p-4 bg-white/10 border border-white/20 rounded-2xl text-white font-bold text-center outline-none focus:border-indigo-400 placeholder-white/30" 
                        />
                        <button disabled={isLoading} className="w-full py-4 bg-indigo-500 hover:bg-indigo-400 text-white rounded-2xl font-black text-xs transition-shadow shadow-lg shadow-indigo-500/20 active:scale-95">
                           {isLoading ? 'GÖNDERİLİYOR...' : 'ÖDEMEYİ YAPTIM, ONAYLA'}
                        </button>
                     </form>
                  </div>
               </div>
            </div>
            
            <div className="p-4 bg-white border-t border-slate-50 flex items-center justify-center gap-4">
               <div className="flex items-center gap-2 opacity-30 grayscale scale-75">
                  <span className="text-xs font-black text-slate-500">SECURE PAYMENT POWERED BY</span>
                  <div className="text-lg font-black text-slate-900 italic">Shopier</div>
               </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
