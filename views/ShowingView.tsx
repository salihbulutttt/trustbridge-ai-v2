import React, { useState } from 'react';
import { BridgeState, UserRole, AgentInfo, CustomerInfo, PropertyDetails } from '../types';
import { SignaturePad } from '../components/SignaturePad';

interface ShowingViewProps {
  bridge: BridgeState;
  handleAgentSubmit: (info: AgentInfo, property: PropertyDetails) => void;
  handleCustomerSubmit: (info: CustomerInfo) => void;
  isLoading: boolean;
  copyCodeToClipboard: (text: string) => void;
  shareWhatsApp: () => void;
  handleDownloadPDF: () => void;
}

export const ShowingView: React.FC<ShowingViewProps> = ({
  bridge,
  handleAgentSubmit,
  handleCustomerSubmit,
  isLoading,
  copyCodeToClipboard,
  shareWhatsApp,
  handleDownloadPDF
}) => {
  const [agentName, setAgentName] = useState('');
  const [agencyName, setAgencyName] = useState('');
  const [licenseNo, setLicenseNo] = useState('');
  const [agentSignature, setAgentSignature] = useState('');
  
  const [address, setAddress] = useState('');
  const [titleDeed, setTitleDeed] = useState('');
  const [price, setPrice] = useState('');

  const [customerName, setCustomerName] = useState('');
  const [customerTC, setCustomerTC] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerSignature, setCustomerSignature] = useState('');

  const isAgent = bridge.userRole === UserRole.AGENT;
  const isCustomer = bridge.userRole === UserRole.CUSTOMER;

  const onAgentFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!agentSignature) return alert("Lütfen imzanızı atın.");
    handleAgentSubmit(
      { fullName: agentName, agencyName, licenseNo, signature: agentSignature },
      { address, titleDeedInfo: titleDeed, price }
    );
  };

  const onCustomerFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerSignature) return alert("Lütfen imzanızı atın.");
    handleCustomerSubmit({ fullName: customerName, tcNo: customerTC, phone: customerPhone, signature: customerSignature });
  };

  // 1. AGENT INPUT PHASE
  if (isAgent && !bridge.agentInfo) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-2xl w-full bg-white p-8 rounded-[2.5rem] shadow-2xl animate-fade-in-up">
           <h2 className="text-3xl font-black text-slate-800 mb-2">Yer Gösterme Bilgileri</h2>
           <p className="text-sm text-slate-500 mb-8">Lütfe mülk ve danışman bilgilerini eksiksiz doldurun.</p>
           
           <form onSubmit={onAgentFormSubmit} className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="space-y-4">
                 <h3 className="font-bold text-slate-400 text-[10px] uppercase tracking-widest">Danışman Bilgileri</h3>
                 <input required value={agentName} onChange={e => setAgentName(e.target.value)} placeholder="Ad Soyad" className="w-full p-3 bg-slate-50 border rounded-xl outline-none focus:border-indigo-500" />
                 <input required value={agencyName} onChange={e => setAgencyName(e.target.value)} placeholder="Firma Adı" className="w-full p-3 bg-slate-50 border rounded-xl outline-none focus:border-indigo-500" />
                 <input required value={licenseNo} onChange={e => setLicenseNo(e.target.value)} placeholder="Taşınmaz Tic. Yetki No" className="w-full p-3 bg-slate-50 border rounded-xl outline-none focus:border-indigo-500" />
              </div>
              <div className="space-y-4">
                 <h3 className="font-bold text-slate-400 text-[10px] uppercase tracking-widest">Mülk Bilgileri</h3>
                 <textarea required value={address} onChange={e => setAddress(e.target.value)} placeholder="Tam Adres" className="w-full p-3 bg-slate-50 border rounded-xl outline-none focus:border-indigo-500 h-[100px] resize-none" />
                 <input value={titleDeed} onChange={e => setTitleDeed(e.target.value)} placeholder="Ada / Parsel (Opsiyonel)" className="w-full p-3 bg-slate-50 border rounded-xl outline-none focus:border-indigo-500" />
                 <input value={price} onChange={e => setPrice(e.target.value)} placeholder="İstenen Fiyat" className="w-full p-3 bg-slate-50 border rounded-xl outline-none focus:border-indigo-500" />
              </div>
              <div className="md:col-span-2">
                 <SignaturePad onSave={setAgentSignature} label="Danışman Dijital İmzası" />
              </div>
              <button disabled={isLoading} className="md:col-span-2 w-full py-4 bg-slate-900 text-white rounded-2xl font-black shadow-xl hover:bg-slate-800 transition-all active:scale-95">
                 {isLoading ? 'Kaydediliyor...' : 'BİLGİLERİ KAYDET VE KATILIM KODU ÜRET'}
              </button>
           </form>
        </div>
      </div>
    );
  }

  // 2. WAITING FOR CUSTOMER (AGENT VIEW)
  if (isAgent && bridge.agentInfo && !bridge.customerInfo) {
    return (
       <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white p-10 rounded-[2.5rem] shadow-2xl text-center animate-fade-in-up">
             <div className="w-20 h-20 bg-indigo-100 text-indigo-600 rounded-full flex items-center justify-center text-4xl mx-auto mb-6">📝</div>
             <h2 className="text-2xl font-black text-slate-800 mb-2">Müşteri Bekleniyor</h2>
             <p className="text-sm text-slate-500 mb-8">Lütfen aşağıdaki kodu müşterinize gönderin.</p>
             
             <div className="bg-slate-50 p-6 rounded-3xl border border-dashed border-slate-200 mb-6">
                <div className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-2">DAVET KODU</div>
                <div className="text-3xl font-black text-indigo-600 tracking-tighter mb-4">{bridge.id}</div>
                <div className="flex gap-2">
                   <button onClick={() => copyCodeToClipboard(bridge.id)} className="flex-1 py-3 bg-white border border-slate-200 rounded-xl font-bold text-xs hover:bg-slate-50 transition-colors">Kodu Kopyala</button>
                   <button onClick={shareWhatsApp} className="flex-1 py-3 bg-emerald-500 text-white rounded-xl font-bold text-xs hover:bg-emerald-600 transition-colors shadow-lg shadow-emerald-100">WhatsApp</button>
                </div>
             </div>
             
             <div className="flex items-center justify-center gap-2 text-indigo-500 animate-pulse font-bold text-xs">
                <span className="w-2 h-2 bg-indigo-500 rounded-full"></span> Müşteri girişi bekleniyor...
             </div>
          </div>
       </div>
    );
  }

  // 3. CUSTOMER INPUT PHASE
  if (isCustomer && !bridge.customerInfo) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
        <div className="max-w-md w-full bg-white p-8 rounded-[2.5rem] shadow-2xl animate-fade-in-up">
           <h2 className="text-2xl font-black text-slate-800 mb-1">Müşteri Onayı</h2>
           <p className="text-xs text-slate-500 mb-6 font-bold uppercase tracking-wider text-indigo-500">Yer Gösterme Belgesi Onayı</p>
           
           <div className="bg-slate-900 p-4 rounded-2xl mb-6 text-white">
              <div className="text-[9px] font-black text-slate-500 uppercase">GÖSTERİLEN MÜLK</div>
              <div className="text-sm font-bold mt-1 line-clamp-2">{bridge.propertyDetails?.address}</div>
           </div>

           <form onSubmit={onCustomerFormSubmit} className="space-y-4">
              <input required value={customerName} onChange={e => setCustomerName(e.target.value)} placeholder="Ad Soyad" className="w-full p-4 bg-slate-50 border rounded-xl outline-none focus:border-indigo-500 font-bold" />
              <div className="grid grid-cols-2 gap-3">
                 <input required value={customerTC} onChange={e => setCustomerTC(e.target.value)} placeholder="TC Kimlik No" className="w-full p-4 bg-slate-50 border rounded-xl outline-none focus:border-indigo-500 font-bold" />
                 <input required value={customerPhone} onChange={e => setCustomerPhone(e.target.value)} placeholder="Telefon" className="w-full p-4 bg-slate-50 border rounded-xl outline-none focus:border-indigo-500 font-bold" />
              </div>
              <SignaturePad onSave={setCustomerSignature} label="Müşteri Dijital İmzası" />
              <button disabled={isLoading} className="w-full py-4 bg-indigo-600 text-white rounded-2xl font-black shadow-xl hover:bg-indigo-700 transition-all active:scale-95">
                 {isLoading ? 'Onaylanıyor...' : 'BELGEYİ DİJİTAL İMZALAYIN'}
              </button>
           </form>
        </div>
      </div>
    );
  }

  // 4. SHARED FINAL DASHBOARD (SHOWING REPORT)
  if (bridge.agentInfo && bridge.customerInfo) {
    const hash = bridge.id + (bridge.agentInfo.licenseNo || '') + (bridge.customerInfo.tcNo || '');
    return (
       <div className="min-h-screen bg-slate-100 flex flex-col p-4 md:p-8">
          <div className="max-w-4xl mx-auto w-full">
             <div className="bg-white rounded-[2.5rem] shadow-2xl overflow-hidden border border-white">
                <div className="bg-slate-900 p-8 text-white flex justify-between items-center">
                   <div>
                      <h1 className="text-2xl font-black tracking-tight">YER GÖSTERME TUTANAĞI</h1>
                      <div className="text-[10px] text-slate-500 font-bold tracking-widest mt-1">DİJİTAL MÜHÜRLÜ - GÜVENLİ BELGE</div>
                   </div>
                   <button onClick={handleDownloadPDF} className="bg-white/10 hover:bg-white/20 px-6 py-3 rounded-xl font-black text-xs transition-all border border-white/10 flex items-center gap-2">
                       <span>📄</span> PDF OLARAK İNDİR
                   </button>
                </div>
                
                <div id="printable-area" className="p-10 bg-white space-y-10 relative">
                   <div className="absolute inset-0 pointer-events-none opacity-[0.03] select-none text-[8rem] font-black text-slate-900 rotate-12 flex items-center justify-center">DIGITAL</div>
                   
                   <div className="grid grid-cols-1 md:grid-cols-2 gap-10">
                      <div>
                         <h3 className="text-[10px] font-black text-indigo-500 uppercase tracking-widest border-b border-indigo-50 pb-2 mb-4">🏠 MÜLK VE TİCARİ BİLGİLER</h3>
                         <div className="space-y-4">
                            <div><label className="block text-[9px] text-slate-400 font-black uppercase">Adres</label><p className="font-black text-slate-800">{bridge.propertyDetails?.address}</p></div>
                            <div className="grid grid-cols-2 gap-4">
                               <div><label className="block text-[9px] text-slate-400 font-black uppercase">Ada / Parsel</label><p className="font-bold text-slate-700">{bridge.propertyDetails?.titleDeedInfo || '-'}</p></div>
                               <div><label className="block text-[9px] text-slate-400 font-black uppercase">İstenen Fiyat</label><p className="font-bold text-slate-700">{bridge.propertyDetails?.price || '-'}</p></div>
                            </div>
                         </div>
                      </div>
                      <div className="bg-slate-50 p-6 rounded-3xl border border-slate-100">
                         <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-slate-200 pb-2 mb-4">🔒 GÜVENLİK VE MÜHÜR</h3>
                         <div className="space-y-4">
                            <div><label className="block text-[9px] text-slate-400 font-black uppercase">Oturum ID</label><p className="font-mono text-xs font-bold text-slate-800">{bridge.id}</p></div>
                            <div><label className="block text-[9px] text-slate-400 font-black uppercase">İşlem Tarihi</label><p className="font-bold text-slate-700">{new Date(bridge.showingDate || Date.now()).toLocaleString('tr-TR')}</p></div>
                            <div><label className="block text-[9px] text-slate-400 font-black uppercase">GPS Konumu</label><p className="font-bold text-indigo-600 text-xs">{bridge.gpsLocation || 'Konum Paylaşılmadı'}</p></div>
                         </div>
                      </div>
                   </div>

                   <div className="grid grid-cols-1 md:grid-cols-2 gap-10 pt-6">
                      <div className="p-6 border-2 border-slate-100 rounded-3xl">
                         <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-widest mb-4">EMLAK DANIŞMANI</h3>
                         <div className="mb-6">
                            <div className="text-lg font-black text-slate-800">{bridge.agentInfo.fullName}</div>
                            <div className="text-xs text-slate-500 font-bold">{bridge.agentInfo.agencyName}</div>
                            <div className="text-[10px] text-slate-400 mt-1">Lisans: {bridge.agentInfo.licenseNo}</div>
                         </div>
                         <div className="bg-white p-4 rounded-2xl border border-slate-100 flex items-center justify-center">
                            <img src={bridge.agentInfo.signature} className="max-h-[100px]" alt="Agent Signature" />
                         </div>
                      </div>
                      <div className="p-6 border-2 border-indigo-50 rounded-3xl bg-indigo-50/20">
                         <h3 className="text-[10px] font-black text-indigo-300 uppercase tracking-widest mb-4">MÜŞTERİ</h3>
                         <div className="mb-6">
                            <div className="text-lg font-black text-slate-800">{bridge.customerInfo.fullName}</div>
                            <div className="text-xs text-slate-500 font-bold">{bridge.customerInfo.phone}</div>
                            <div className="text-[10px] text-slate-400 mt-1">TC: {bridge.customerInfo.tcNo?.replace(/(\d{3})\d{5}(\d{3})/, "$1*****$2")}</div>
                         </div>
                         <div className="bg-white p-4 rounded-2xl border border-indigo-100 flex items-center justify-center">
                            <img src={bridge.customerInfo.signature} className="max-h-[100px]" alt="Customer Signature" />
                         </div>
                      </div>
                   </div>

                   <div className="pt-8 text-center space-y-4 relative">
                      <div className="absolute -top-12 right-0 no-print">
                         <div className="w-24 h-24 border-4 border-amber-400 rounded-full flex items-center justify-center rotate-12 bg-white flex-col scale-110 shadow-xl">
                            <div className="text-[8px] font-black text-amber-500 uppercase">TrustBridge</div>
                            <div className="text-[14px] font-black text-amber-600 uppercase">AI</div>
                            <div className="text-[8px] font-black text-amber-500 uppercase">VERIFIED</div>
                         </div>
                      </div>
                      
                      <div className="text-[10px] text-slate-600 font-black uppercase tracking-tight mb-2">⚠️ BU BELGE VE VERİ GİZLİLİK GEREĞİ SİSTEMDEN 24 SAAT İÇİNDE SİLİNECEKTİR.</div>
                      
                      <div className="text-[8px] text-slate-400 max-w-2xl mx-auto leading-relaxed italic">
                         Bu belge TrustBridge AI platformu üzerinden dijital olarak oluşturulmuş ve mühürlenmiştir. Tarafların beyan ettiği bilgiler ve dijital imzalar, 5070 sayılı Elektronik İmza Kanunu kapsamında hukuki delil niteliği taşır. Yer gösterme işlemi mülk sahibinin bilgisi dahilinde gerçekleşmiş olup, müşterinin emlakçıyı devre dışı bırakarak mülkü satın alması durumunda cezai şartlar geçerlidir.
                      </div>
                      <div className="inline-block px-4 py-1 bg-emerald-50 text-emerald-600 text-[9px] font-black rounded-full border border-emerald-100 uppercase tracking-widest">
                         Dijital Doğrulama Onaylandı
                      </div>
                   </div>
                </div>
             </div>
          </div>
       </div>
    );
  }

  return null;
};
