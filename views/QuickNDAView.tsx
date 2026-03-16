import React, { useState } from 'react';
import { BridgeState, UserRole, AgentInfo } from '../types';
import { SignaturePad } from '../components/SignaturePad';

interface QuickNDAViewProps {
  bridge: BridgeState;
  handleNDASubmit: (info: AgentInfo) => void;
  isLoading: boolean;
  copyCodeToClipboard: (text: string) => void;
  shareWhatsApp: () => void;
  handleDownloadPDF: () => void;
}

export const QuickNDAView: React.FC<QuickNDAViewProps> = ({
  bridge,
  handleNDASubmit,
  isLoading,
  copyCodeToClipboard,
  shareWhatsApp,
  handleDownloadPDF
}) => {
  const [name, setName] = useState('');
  const [license, setLicense] = useState('');
  const [company, setCompany] = useState('');
  const [sig, setSig] = useState('');
  const [topic, setTopic] = useState(bridge.projectName || '');

  const isSeller = bridge.userRole === UserRole.SELLER_AGENT;
  const myInfo = isSeller ? bridge.sellerInfo : bridge.buyerInfo;

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sig) return alert("Lütfen imzanızı atın.");
    handleNDASubmit({ fullName: name, licenseNo: license, agencyName: company, signature: sig });
  };

  if (!myInfo) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white p-10 rounded-[2.5rem] shadow-2xl animate-fade-in-up">
           <div className="w-16 h-16 bg-indigo-100 text-indigo-600 rounded-2xl flex items-center justify-center text-3xl mb-6">🛡️</div>
           <h2 className="text-2xl font-black text-slate-800 mb-2">Hızlı NDA Girişi</h2>
           <p className="text-sm text-slate-500 mb-8">Gizlilik sözleşmesini dijital olarak imzalamak için bilgilerinizi girin.</p>
           
           <form onSubmit={onSubmit} className="space-y-4">
              <input required value={name} onChange={e => setName(e.target.value)} placeholder="Ad Soyad" className="w-full p-4 bg-slate-50 border rounded-2xl outline-none focus:border-indigo-500 font-bold" />
              <input required value={license} onChange={e => setLicense(e.target.value)} placeholder="TC / Lisans No" className="w-full p-4 bg-slate-50 border rounded-2xl outline-none focus:border-indigo-500 font-bold" />
              <input required value={company} onChange={e => setCompany(e.target.value)} placeholder="Şirket Ünvanı" className="w-full p-4 bg-slate-50 border rounded-2xl outline-none focus:border-indigo-500 font-bold" />
              <SignaturePad onSave={setSig} label="Dijital İmzanız" />
              <button disabled={isLoading} className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black shadow-xl hover:bg-indigo-700 transition-all active:scale-95">
                 {isLoading ? 'Kaydediliyor...' : 'İMZALA VE DEVAM ET'}
              </button>
           </form>
        </div>
      </div>
    );
  }

  const otherInfo = isSeller ? bridge.buyerInfo : bridge.sellerInfo;

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
       <div className="max-w-4xl w-full">
          <div className="bg-white rounded-[2.5rem] shadow-2xl overflow-hidden">
             <div className="bg-slate-900 p-8 text-white flex justify-between items-center">
                <div>
                   <h1 className="text-2xl font-black tracking-tight uppercase">Gizlilik Sözleşmesi (NDA)</h1>
                   <div className="text-[10px] text-slate-500 font-bold tracking-widest mt-1">DİJİTAL MÜHÜRLÜ - GÜVENLİ PROTOKOL</div>
                </div>
                <button onClick={handleDownloadPDF} className="bg-white/10 hover:bg-white/20 px-6 py-3 rounded-xl font-black text-xs transition-all border border-white/10 flex items-center gap-2">
                    📥 PDF İNDİR
                </button>
             </div>

             <div className="p-10 space-y-8">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                   <div className={`p-6 rounded-3xl border-2 ${isSeller ? 'border-indigo-500 bg-indigo-50/10' : 'border-slate-100'}`}>
                      <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Taraf A (Satıcı/Paylaşan)</h3>
                      {bridge.sellerInfo ? (
                         <div className="space-y-4">
                            <div className="text-xl font-black text-slate-800">{bridge.sellerInfo.fullName}</div>
                            <div className="bg-white p-4 rounded-2xl border border-slate-100 flex items-center justify-center h-20">
                               <img src={bridge.sellerInfo.signature} className="max-h-full" alt="Signature A" />
                            </div>
                         </div>
                      ) : (
                         <div className="h-32 flex items-center justify-center border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 font-bold text-xs italic animate-pulse">Bekleniyor...</div>
                      )}
                   </div>

                   <div className={`p-6 rounded-3xl border-2 ${!isSeller ? 'border-indigo-500 bg-indigo-50/10' : 'border-slate-100'}`}>
                      <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Taraf B (Alıcı/Görüşen)</h3>
                      {bridge.buyerInfo ? (
                         <div className="space-y-4">
                            <div className="text-xl font-black text-slate-800">{bridge.buyerInfo.fullName}</div>
                            <div className="bg-white p-4 rounded-2xl border border-slate-100 flex items-center justify-center h-20">
                               <img src={bridge.buyerInfo.signature} className="max-h-full" alt="Signature B" />
                            </div>
                         </div>
                      ) : (
                         <div className="h-32 flex items-center justify-center border-2 border-dashed border-slate-200 rounded-2xl text-slate-400 font-bold text-xs italic animate-pulse">Bekleniyor...</div>
                      )}
                   </div>
                </div>

                {!otherInfo && (
                   <div className="bg-slate-50 p-8 rounded-[2rem] text-center border border-slate-200">
                      <div className="text-xs font-black text-slate-400 uppercase mb-4 tracking-widest">DİĞER TARAFI DAVET EDİN</div>
                      <div className="text-3xl font-black text-indigo-600 mb-6">{bridge.id}</div>
                      <div className="flex gap-3 max-w-sm mx-auto">
                         <button onClick={() => copyCodeToClipboard(bridge.id)} className="flex-1 py-3 bg-white border border-slate-200 rounded-xl font-bold text-xs">Kodu Kopyala</button>
                         <button onClick={shareWhatsApp} className="flex-1 py-3 bg-emerald-500 text-white rounded-xl font-bold text-xs shadow-lg shadow-emerald-100">WhatsApp</button>
                      </div>
                   </div>
                )}

                <div className="bg-slate-900/5 p-6 rounded-2xl border border-slate-200">
                   <h4 className="text-[10px] font-black text-slate-500 uppercase mb-2 tracking-widest">SÖZLEŞME KONUSU</h4>
                   <p className="text-sm font-bold text-slate-700 italic">"Bu oturum kapsamında taraflar arasında konuşulacak ve paylaşılacak tüm ticari veriler, projeler ve fiyatlandırma bilgileri 2 yıl süreyle gizli tutulacaktır."</p>
                </div>

                <div className="pt-8 text-center space-y-4 relative border-t border-slate-100 mt-8">
                   <div className="absolute -top-12 right-0 no-print">
                      <div className="w-24 h-24 border-4 border-amber-400 rounded-full flex items-center justify-center rotate-12 bg-white flex-col scale-110 shadow-xl">
                         <div className="text-[8px] font-black text-amber-500 uppercase">TrustBridge</div>
                         <div className="text-[14px] font-black text-amber-600 uppercase">AI</div>
                         <div className="text-[8px] font-black text-amber-500 uppercase">VERIFIED</div>
                      </div>
                   </div>
                   
                   <div className="text-[10px] text-slate-600 font-black uppercase tracking-tight mb-2">⚠️ BU BELGE VE VERİ GİZLİLİK GEREĞİ SİSTEMDEN 24 SAAT İÇİNDE SİLİNECEKTİR.</div>
                   
                   <div className="text-[9px] text-slate-400 max-w-2xl mx-auto leading-relaxed border border-dashed border-slate-200 p-4 rounded-xl">
                      Bu protokol TrustBridge AI mühürleme teknolojisi ile tarafların dijital rızası üzerine oluşturulmuştur. 
                      Oturum ID: {bridge.id} | Zaman Damgası: {new Date().toLocaleString('tr-TR')}
                   </div>
                </div>
             </div>
          </div>
       </div>
    </div>
  );
};
