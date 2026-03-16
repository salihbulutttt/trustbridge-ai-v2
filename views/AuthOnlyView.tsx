import React, { useState } from 'react';
import { BridgeState, UserRole, CustomerInfo, AuthorityScope, PropertyDetails } from '../types';
import { SignaturePad } from '../components/SignaturePad';

interface AuthOnlyViewProps {
  bridge: BridgeState;
  handleAuthSubmit: (owner: CustomerInfo, scope: AuthorityScope, property: PropertyDetails, expiry: number) => void;
  isLoading: boolean;
  copyCodeToClipboard: (text: string) => void;
  handleDownloadPDF: () => void;
}

export const AuthOnlyView: React.FC<AuthOnlyViewProps> = ({
  bridge,
  handleAuthSubmit,
  isLoading,
  copyCodeToClipboard,
  handleDownloadPDF
}) => {
  const [name, setName] = useState('');
  const [tc, setTc] = useState('');
  const [phone, setPhone] = useState('');
  const [sig, setSig] = useState('');
  
  const [address, setAddress] = useState('');
  const [duration, setDuration] = useState(7); // default 7 days
  
  const [scope, setScope] = useState<AuthorityScope>({
    listing: true,
    showing: true,
    marketing: false,
    negotiation: false
  });

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!sig) return alert("Lütfen imzanızı atın.");
    const expiry = Date.now() + (duration * 24 * 60 * 60 * 1000);
    handleAuthSubmit(
      { fullName: name, tcNo: tc, phone, signature: sig },
      scope,
      { address },
      expiry
    );
  };

  if (!bridge.ownerInfo) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-2xl w-full bg-white p-10 rounded-[3rem] shadow-2xl animate-fade-in-up border border-slate-100">
           <div className="flex items-center gap-4 mb-8">
              <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-3xl flex items-center justify-center text-3xl">🔑</div>
              <div>
                 <h2 className="text-3xl font-black text-slate-800 tracking-tight">Dijital Yetki Belgesi</h2>
                 <p className="text-sm text-slate-500 font-medium">Emlakçınıza süreli ve kapsamlı yetki tanımlayın.</p>
              </div>
           </div>
           
           <form onSubmit={onSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-8">
              <div className="space-y-5">
                 <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1">Mal Sahibi Bilgileri</h3>
                 <input required value={name} onChange={e => setName(e.target.value)} placeholder="Ad Soyad" className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-amber-400 rounded-2xl outline-none font-bold transition-all" />
                 <input required value={tc} onChange={e => setTc(e.target.value)} placeholder="TC Kimlik No" className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-amber-400 rounded-2xl outline-none font-bold transition-all" />
                 <input required value={phone} onChange={e => setPhone(e.target.value)} placeholder="Telefon" className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-amber-400 rounded-2xl outline-none font-bold transition-all" />
                 
                 <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1 pt-4">Mülk Adresi</h3>
                 <textarea required value={address} onChange={e => setAddress(e.target.value)} placeholder="Mülkün Açık Adresi" className="w-full p-4 bg-slate-50 border-2 border-transparent focus:border-amber-400 rounded-2xl outline-none font-bold transition-all h-24 resize-none" />
              </div>

              <div className="space-y-6">
                 <div>
                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1 mb-3">Yetki Süresi</h3>
                    <div className="grid grid-cols-3 gap-2">
                       {[3, 7, 30].map(d => (
                          <button key={d} type="button" onClick={() => setDuration(d)} className={`py-3 rounded-xl font-black text-xs border-2 transition-all ${duration === d ? 'bg-amber-500 border-amber-500 text-white shadow-lg shadow-amber-200' : 'bg-white border-slate-100 text-slate-400 hover:border-amber-200'}`}>
                             {d} GÜN
                          </button>
                       ))}
                    </div>
                 </div>

                 <div>
                    <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest pl-1 mb-3">Yetki Kapsamı</h3>
                    <div className="space-y-2">
                       {Object.keys(scope).map((k) => (
                          <label key={k} className="flex items-center gap-3 p-3 bg-slate-50 rounded-xl cursor-pointer hover:bg-slate-100 transition-colors">
                             <input type="checkbox" checked={(scope as any)[k]} onChange={(e) => setScope({...scope, [k]: e.target.checked})} className="w-5 h-5 accent-amber-500" />
                             <span className="text-xs font-bold text-slate-700 uppercase tracking-tight">{(k === 'listing' ? 'İlan Verme' : k === 'showing' ? 'Yer Gösterme' : k === 'marketing' ? 'Pazarlama' : 'Pazarlık Yetkisi')}</span>
                          </label>
                       ))}
                    </div>
                 </div>

                 <SignaturePad onSave={setSig} label="Mal Sahibi İmzası" />
              </div>

              <button disabled={isLoading} className="md:col-span-2 w-full py-5 bg-slate-900 text-amber-400 rounded-[2rem] font-black shadow-2xl hover:scale-[1.02] transition-all active:scale-95 text-lg">
                 {isLoading ? 'OLUŞTURULUYOR...' : 'YETKİ BELGESİNİ ONAYLA VE KOD ÜRET'}
              </button>
           </form>
        </div>
      </div>
    );
  }

  const isExpired = Date.now() > (bridge.expiryTime || 0);

  return (
    <div className="min-h-screen bg-slate-100 flex items-center justify-center p-4">
       <div className="max-w-4xl w-full">
          <div className="bg-white rounded-[3rem] shadow-2xl overflow-hidden border-4 border-white">
             <div className="bg-amber-500 p-8 text-white flex justify-between items-center">
                <div>
                   <h1 className="text-2xl font-black tracking-tight uppercase italic">Dijital Yetki Belgesi</h1>
                   <div className="text-[10px] text-amber-100 font-black tracking-widest mt-1 uppercase">Timed Digital Authorization Protocol</div>
                </div>
                <button onClick={handleDownloadPDF} className="bg-white/20 hover:bg-white/30 px-6 py-3 rounded-2xl font-black text-xs border border-white/20">📄 PDF İNDİR</button>
             </div>

             <div className="p-10 space-y-10 relative">
                <div id="printable-area" className="grid grid-cols-1 md:grid-cols-3 gap-10">
                   <div className="md:col-span-2 space-y-8">
                      <div className="bg-slate-50 p-6 rounded-[2rem] border border-slate-100">
                         <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Mal Sahibi & Onay</h3>
                         <div className="flex items-center gap-6">
                            <div>
                               <div className="text-2xl font-black text-slate-800">{bridge.ownerInfo.fullName}</div>
                               <div className="text-xs font-bold text-slate-400 mt-1">TC: {bridge.ownerInfo.tcNo} | Tel: {bridge.ownerInfo.phone}</div>
                            </div>
                            <div className="flex-grow flex justify-end">
                               <img src={bridge.ownerInfo.signature} className="h-16 opacity-80" alt="Owner Signature" />
                            </div>
                         </div>
                      </div>

                      <div className="grid grid-cols-2 gap-6">
                         <div className="p-5 bg-slate-900 text-white rounded-3xl">
                            <div className="text-[9px] font-black text-slate-500 uppercase tracking-widest mb-2">YETKİ DURUMU</div>
                            <div className={`text-xl font-black ${isExpired ? 'text-rose-500' : 'text-emerald-400'} flex items-center gap-2`}>
                               {isExpired ? 'SÜRESİ DOLDU' : 'AKTİF / GEÇERLİ'}
                               {!isExpired && <span className="w-3 h-3 bg-emerald-400 rounded-full animate-pulse"></span>}
                            </div>
                         </div>
                         <div className="p-5 bg-indigo-50 text-indigo-900 rounded-3xl border border-indigo-100">
                            <div className="text-[9px] font-black text-indigo-300 uppercase tracking-widest mb-2">SON GEÇERLİLİK</div>
                            <div className="text-xl font-black">{new Date(bridge.expiryTime || 0).toLocaleDateString('tr-TR')}</div>
                         </div>
                      </div>

                      <div className="p-8 border-2 border-slate-100 rounded-[2rem]">
                         <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">Yetki Kapsam Detayları</h3>
                         <div className="flex flex-wrap gap-3">
                            {bridge.authorityScope && Object.entries(bridge.authorityScope).map(([key, val]) => (
                               <div key={key} className={`px-4 py-2 rounded-full font-black text-[10px] uppercase tracking-wider ${val ? 'bg-emerald-50 text-emerald-600 border border-emerald-100' : 'bg-slate-50 text-slate-300 border border-slate-100 opacity-50'}`}>
                                  {val ? '✓' : '✗'} {(key === 'listing' ? 'İlan Verme' : key === 'showing' ? 'Yer Gösterme' : key === 'marketing' ? 'Pazarlama' : 'Pazarlık')}
                               </div>
                            ))}
                         </div>
                      </div>
                   </div>

                   <div className="bg-slate-50 p-8 rounded-[2.5rem] flex flex-col items-center justify-center text-center border-2 border-dashed border-slate-200">
                      <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">DİGİTAL ERİŞİM KODU</div>
                      <div className="text-4xl font-black text-slate-900 mb-8 tracking-tighter">{bridge.id}</div>
                      
                      <div className="w-32 h-32 bg-white rounded-2xl flex items-center justify-center mb-6 shadow-xl border border-slate-100">
                         <span className="text-4xl">📱</span>
                      </div>
                      <p className="text-[10px] font-bold text-slate-500 uppercase leading-relaxed">BU KODU EMLAKÇINIZLA PAYLAŞIN. SÜRE DOLDUĞUNDA YETKİ OTOMATİK OLARAK İPTAL OLUR.</p>
                      
                      <button onClick={() => copyCodeToClipboard(bridge.id)} className="mt-8 w-full py-4 bg-white border border-slate-200 rounded-2xl font-black text-xs hover:bg-slate-100 transition-all shadow-sm no-print">KODU KOPYALA</button>
                   </div>
                </div>

                <div className="pt-8 text-center space-y-4 relative border-t border-slate-100">
                   <div className="absolute -top-12 right-0 no-print">
                      <div className="w-24 h-24 border-4 border-amber-400 rounded-full flex items-center justify-center rotate-12 bg-white flex-col scale-110 shadow-xl">
                         <div className="text-[8px] font-black text-amber-500 uppercase">TrustBridge</div>
                         <div className="text-[14px] font-black text-amber-600 uppercase">AI</div>
                         <div className="text-[8px] font-black text-amber-500 uppercase">VERIFIED</div>
                      </div>
                   </div>
                   
                   <div className="text-[10px] text-slate-600 font-black uppercase tracking-tight mb-2">⚠️ BU BELGE VE VERİ GİZLİLİK GEREĞİ SİSTEMDEN 24 SAAT İÇİNDE SİLİNECEKTİR.</div>
                   
                   <div className="text-[9px] text-slate-400 max-w-2xl mx-auto leading-relaxed border border-dashed border-slate-200 p-4 rounded-xl">
                      Bu yetki belgesi TrustBridge AI tarafından mülk sahibinin dijital onayı ile oluşturulmuştur. 
                      Oturum ID: {bridge.id} | Zaman Damgası: {new Date().toLocaleString('tr-TR')}
                   </div>
                </div>
             </div>
          </div>
       </div>
    </div>
  );
};
