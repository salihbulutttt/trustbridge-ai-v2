import React from 'react';
import { DocType, DocumentState, LogEntry, VerificationStatus, BridgeState, UserRole, AgentInfo, SessionMode, MatchData } from '../types';
import { DocumentCard } from '../components/DocumentCard';
import { Timeline } from '../components/Timeline';

interface DashboardViewProps {
  bridge: BridgeState;
  inputProjectName: string;
  setInputProjectName: (v: string) => void;
  handleProjectNameSave: () => void;
  handleModeSelection: (mode: SessionMode) => void;
  sellerInfo: AgentInfo | null;
  buyerInfo: AgentInfo | null;
  selectRole: (role: UserRole) => void;
  handleUserInfoSubmit: (e: React.FormEvent) => void;
  sellerDoc: DocumentState;
  buyerDoc: DocumentState;
  handleDocUpload: (type: DocType, file: File) => void;
  handleDocDelete: (type: DocType) => void;
  isLoading: boolean;
  handlePrintNDA: () => void;
  remainingTime: string;
  copyCodeToClipboard: (text: string) => void;
  shareWhatsApp: () => void;
  runMatchAnalysis: () => void;
  matchData: MatchData | null;
  logs: LogEntry[];
  showReportModal: boolean;
  setShowReportModal: (b: boolean) => void;
  handleGenerateProofReport: () => void;
}

export const DashboardView: React.FC<DashboardViewProps> = ({
  bridge,
  inputProjectName,
  setInputProjectName,
  handleProjectNameSave,
  handleModeSelection,
  sellerInfo,
  buyerInfo,
  selectRole,
  handleUserInfoSubmit,
  sellerDoc,
  buyerDoc,
  handleDocUpload,
  handleDocDelete,
  isLoading,
  handlePrintNDA,
  remainingTime,
  copyCodeToClipboard,
  shareWhatsApp,
  runMatchAnalysis,
  matchData,
  logs,
  showReportModal,
  setShowReportModal,
  handleGenerateProofReport
}) => {
  if (!bridge.projectName) {
    return (
       <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
          <div className="max-w-md w-full bg-white p-8 rounded-2xl shadow-xl animate-fade-in-up">
             <h2 className="text-2xl font-black text-slate-800 mb-2">Proje Tanımla</h2>
             <input autoFocus type="text" value={inputProjectName} onChange={e => setInputProjectName(e.target.value)} placeholder="Örn: Vadi İstanbul A Blok" className="w-full p-4 border-2 border-slate-200 rounded-xl mb-4 font-bold text-lg text-black bg-white focus:border-indigo-500 outline-none" />
             <button onClick={handleProjectNameSave} className="w-full bg-indigo-600 text-white py-4 rounded-xl font-bold shadow-lg hover:bg-indigo-700 transition-colors">Devam Et</button>
          </div>
       </div>
    );
  }

  if (!bridge.sessionMode) {
    return (
       <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
          <div className="max-w-4xl w-full bg-white p-8 rounded-3xl shadow-xl animate-fade-in-up">
             <h2 className="text-3xl font-black text-slate-800 mb-2 text-center">İşlem Türünü Seçin</h2>
             <p className="text-center text-slate-500 mb-10">Lütfen yapmak istediğiniz işlemi seçiniz.</p>
             
             <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {/* 1. Mutual */}
                <button onClick={() => handleModeSelection(SessionMode.MUTUAL)} className="group relative bg-white border-2 border-slate-100 hover:border-indigo-500 rounded-[2rem] p-6 transition-all hover:shadow-2xl text-left flex flex-col h-full">
                   <div className="absolute top-0 right-0 bg-indigo-100 text-indigo-700 text-[9px] font-black px-4 py-1.5 rounded-bl-[1.5rem] rounded-tr-[1.8rem] uppercase tracking-widest">KLASİK</div>
                   <div className="w-12 h-12 bg-indigo-50 text-indigo-600 rounded-2xl flex items-center justify-center text-2xl mb-5 group-hover:scale-110 transition-transform">🤝</div>
                   <h3 className="text-lg font-black text-slate-900 mb-2">Karşılıklı Mutabakat</h3>
                   <p className="text-[11px] text-slate-500 leading-relaxed font-medium flex-grow italic">Alıcı ve Satıcı tarafları sisteme dahil olur, belgeler karşılıklı teyit edilir.</p>
                </button>
                
                {/* 2. Single */}
                <button onClick={() => handleModeSelection(SessionMode.SINGLE)} className="group relative bg-white border-2 border-slate-100 hover:border-emerald-500 rounded-[2rem] p-6 transition-all hover:shadow-2xl text-left flex flex-col h-full">
                   <div className="absolute top-0 right-0 bg-emerald-100 text-emerald-700 text-[9px] font-black px-4 py-1.5 rounded-bl-[1.5rem] rounded-tr-[1.8rem] uppercase tracking-widest">TEKLİ</div>
                   <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center text-2xl mb-5 group-hover:scale-110 transition-transform">🛡️</div>
                   <h3 className="text-lg font-black text-slate-900 mb-2">Tek Taraflı Onay</h3>
                   <p className="text-[11px] text-slate-500 leading-relaxed font-medium flex-grow italic">Karşı taraf olmadan belgenizi yükleyip AI mühürlü form oluşturun.</p>
                </button>

                {/* 3. Showing */}
                <button onClick={() => handleModeSelection(SessionMode.SHOWING)} className="group relative bg-white border-2 border-slate-100 hover:border-amber-500 rounded-[2rem] p-6 transition-all hover:shadow-2xl text-left flex flex-col h-full">
                   <div className="absolute top-0 right-0 bg-amber-100 text-amber-700 text-[9px] font-black px-4 py-1.5 rounded-bl-[1.5rem] rounded-tr-[1.8rem] uppercase tracking-widest">SAHA</div>
                   <div className="w-12 h-12 bg-amber-50 text-amber-600 rounded-2xl flex items-center justify-center text-2xl mb-5 group-hover:scale-110 transition-transform">📍</div>
                   <h3 className="text-lg font-black text-slate-900 mb-2">Yer Gösterme</h3>
                   <p className="text-[11px] text-slate-500 leading-relaxed font-medium flex-grow italic">Dijital imza ve GPS mühürlü yer gösterme tutanağı oluşturun.</p>
                </button>

                {/* 4. Quick NDA */}
                <button onClick={() => handleModeSelection(SessionMode.QUICK_NDA)} className="group relative bg-white border-2 border-slate-100 hover:border-rose-500 rounded-[2rem] p-6 transition-all hover:shadow-2xl text-left flex flex-col h-full">
                   <div className="absolute top-0 right-0 bg-rose-100 text-rose-700 text-[9px] font-black px-4 py-1.5 rounded-bl-[1.5rem] rounded-tr-[1.8rem] uppercase tracking-widest">HIZLI</div>
                   <div className="w-12 h-12 bg-rose-50 text-rose-600 rounded-2xl flex items-center justify-center text-2xl mb-5 group-hover:scale-110 transition-transform">📄</div>
                   <h3 className="text-lg font-black text-slate-900 mb-2">Sadece NDA</h3>
                   <p className="text-[11px] text-slate-500 leading-relaxed font-medium flex-grow italic">Belge yüklemeden sadece gizlilik sözleşmesi imzalayıp mühürleyin.</p>
                </button>

                {/* 5. Auth Only */}
                <button onClick={() => handleModeSelection(SessionMode.AUTH_ONLY)} className="group relative bg-white border-2 border-slate-100 hover:border-blue-500 rounded-[2rem] p-6 transition-all hover:shadow-2xl text-left flex flex-col h-full">
                   <div className="absolute top-0 right-0 bg-blue-100 text-blue-700 text-[9px] font-black px-4 py-1.5 rounded-bl-[1.5rem] rounded-tr-[1.8rem] uppercase tracking-widest">RESMİ</div>
                   <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center text-2xl mb-5 group-hover:scale-110 transition-transform">🔑</div>
                   <h3 className="text-lg font-black text-slate-900 mb-2">Dijital Yetki</h3>
                   <p className="text-[11px] text-slate-500 leading-relaxed font-medium flex-grow italic">Mülk sahipleri için süreli ve kapsamlı dijital yetki belgesi.</p>
                </button>

                {/* 6. Bidding */}
                <button onClick={() => handleModeSelection(SessionMode.BIDDING)} className="group relative bg-white border-2 border-slate-100 hover:border-slate-800 rounded-[2rem] p-6 transition-all hover:shadow-2xl text-left flex flex-col h-full">
                   <div className="absolute top-0 right-0 bg-slate-200 text-slate-800 text-[9px] font-black px-4 py-1.5 rounded-bl-[1.5rem] rounded-tr-[1.8rem] uppercase tracking-widest">İHALE</div>
                   <div className="w-12 h-12 bg-slate-100 text-slate-800 rounded-2xl flex items-center justify-center text-2xl mb-5 group-hover:scale-110 transition-transform">🏗️</div>
                   <h3 className="text-lg font-black text-slate-900 mb-2">Proje İhale</h3>
                   <p className="text-[11px] text-slate-500 leading-relaxed font-medium flex-grow italic">Arsa sahipleri için mütahhitlerden teklif toplama ve AI karşılaştırma.</p>
                </button>
             </div>
          </div>
       </div>
    );
  }

  if (!bridge.userRole) {
    const isSellerTaken = !!sellerInfo;
    const isBuyerTaken = !!buyerInfo;
    return (
       <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
          <div className="max-w-lg w-full bg-white p-8 rounded-2xl shadow-xl text-center animate-fade-in-up">
             <h2 className="text-2xl font-black text-slate-800 mb-2">Tarafınızı Seçin</h2>
             <p className="text-xs text-slate-400 mb-6 font-bold uppercase tracking-wider">{bridge.sessionMode === SessionMode.SINGLE ? 'TEK TARAFLI MOD' : 'KARŞILIKLI MOD'}</p>
             <div className="grid grid-cols-2 gap-4">
                <button disabled={isSellerTaken} onClick={() => selectRole(UserRole.SELLER_AGENT)} className={`p-6 border-2 rounded-xl transition-all group ${isSellerTaken ? 'bg-slate-100 border-slate-200 opacity-60 cursor-not-allowed' : 'border-slate-100 hover:border-indigo-500 hover:bg-indigo-50'}`}>
                   <div className="text-4xl mb-2">🏠</div>
                   <div className="font-bold text-slate-800">{isSellerTaken ? 'DOLU' : 'Satıcı Tarafı'}</div>
                </button>
                <button disabled={isBuyerTaken} onClick={() => selectRole(UserRole.BUYER_AGENT)} className={`p-6 border-2 rounded-xl transition-all group ${isBuyerTaken ? 'bg-slate-100 border-slate-200 opacity-60 cursor-not-allowed' : 'border-slate-100 hover:border-indigo-500 hover:bg-indigo-50'}`}>
                   <div className="text-4xl mb-2">💼</div>
                   <div className="font-bold text-slate-800">{isBuyerTaken ? 'DOLU' : 'Alıcı Tarafı'}</div>
                </button>
             </div>
          </div>
       </div>
    );
  }

  const myInfo = bridge.userRole === UserRole.SELLER_AGENT ? sellerInfo : buyerInfo;
  
  if (!myInfo) {
    return (
       <div className="min-h-screen bg-slate-50 flex items-center justify-center p-4">
          <div className="max-w-lg w-full bg-white p-8 rounded-2xl shadow-xl animate-fade-in-up">
             <h2 className="text-xl font-black text-slate-800 mb-6">Kimlik Doğrulama</h2>
             <form onSubmit={handleUserInfoSubmit} className="space-y-4">
                <input required name="fullName" className="w-full p-3 border rounded-lg outline-none focus:border-indigo-500 text-black bg-white" placeholder="Ad Soyad" />
                <input required name="licenseNo" className="w-full p-3 border rounded-lg outline-none focus:border-indigo-500 text-black bg-white" placeholder="Lisans No" />
                <input required name="agencyName" className="w-full p-3 border rounded-lg outline-none focus:border-indigo-500 text-black bg-white" placeholder="Firma Adı" />
                <button type="submit" className="w-full bg-slate-900 text-white py-4 rounded-xl font-bold shadow-lg hover:bg-indigo-600 transition-colors">Giriş Yap</button>
             </form>
          </div>
       </div>
    );
  }

  const amISeller = bridge.userRole === UserRole.SELLER_AGENT;
  const myDoc = amISeller ? sellerDoc : buyerDoc;
  const otherDoc = amISeller ? buyerDoc : sellerDoc;
  const myDocType = amISeller ? DocType.SELLER_AUTH : DocType.BUYER_DEMAND;
  const bothVerified = sellerDoc.isVerified && buyerDoc.isVerified;

  const handleDownloadPDF = async () => {
    const element = document.getElementById('printable-report-area-content');
    if (!element) return;

    try {
      // Hide buttons temporarily
      const noPrintElements = document.querySelectorAll('.no-print');
      noPrintElements.forEach(el => (el as HTMLElement).style.display = 'none');

      const canvas = await (window as any).html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });

      const imgData = canvas.toDataURL('image/png');
      const { jsPDF } = (window as any).jspdf;
      const pdf = new jsPDF('p', 'mm', 'a4');
      const imgProps = pdf.getImageProperties(imgData);
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (imgProps.height * pdfWidth) / imgProps.width;

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`TrustBridge_Report_${bridge.id}.pdf`);

      noPrintElements.forEach(el => (el as HTMLElement).style.display = '');
    } catch (error) {
      console.error('PDF error:', error);
      alert('PDF oluşturulurken bir hata oluştu.');
    }
  };
  
  return (
    <div className="min-h-screen bg-slate-100 flex flex-col">
       <div className="bg-white border-b border-slate-200 sticky top-0 z-40 shadow-sm">
          <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
             <div className="flex items-center gap-4">
                <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center font-bold text-white shadow-lg shadow-indigo-200">TB</div>
                <div>
                   <h1 className="font-bold text-slate-800 leading-tight">{bridge.projectName}</h1>
                   <span className="text-[9px] font-bold text-slate-400 uppercase tracking-wider">{bridge.sessionMode === SessionMode.SINGLE ? 'Tek Taraflı Doğrulama' : 'Karşılıklı Mutabakat'}</span>
                </div>
             </div>
             <div className="flex items-center gap-4">
                {bridge.sessionMode === SessionMode.MUTUAL && (
                   <button onClick={handlePrintNDA} className="hidden md:flex bg-slate-800 hover:bg-slate-900 text-indigo-300 px-3 py-2 rounded-lg font-bold text-xs items-center gap-2 transition-colors border border-slate-700">
                      <span className="text-lg">📄</span> Sözleşme
                   </button>
                )}
                <div className="px-4 py-2 bg-slate-100 rounded-lg font-mono font-bold text-lg text-slate-700 border border-slate-200">{remainingTime}</div>
                
                {bridge.sessionMode === SessionMode.MUTUAL && (
                   <>
                   <button onClick={() => copyCodeToClipboard(bridge.id)} className="bg-slate-200 text-slate-700 px-3 py-2 rounded-lg font-bold text-xs hover:bg-slate-300 transition-colors" title="Kodu Kopyala">📋</button>
                   <button onClick={shareWhatsApp} className="bg-emerald-500 hover:bg-emerald-600 text-white px-4 py-2 rounded-lg font-bold text-xs transition-colors shadow-lg shadow-emerald-200">DAVET ET</button>
                   </>
                )}
             </div>
          </div>
       </div>

       <div className="flex-grow p-4 md:p-8 max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className={`${bridge.sessionMode === SessionMode.SINGLE ? 'lg:col-span-6 lg:col-start-4' : 'lg:col-span-4'} flex flex-col gap-6`}>
             <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                <h3 className="font-bold text-slate-800 text-sm mb-2">👤 Benim Bilgilerim</h3>
                <div className="text-xs text-slate-600">
                   <div>{myInfo.fullName}</div>
                   <div>{myInfo.agencyName}</div>
                </div>
             </div>
             <div className="flex-grow">
                <DocumentCard 
                   type={myDocType}
                   title={amISeller ? "Satış Yetki Belgesi" : "Alım Talep Yazısı"}
                   description={amISeller ? "Mülk sahibi imzalı yetki belgesi." : "Alıcı imzalı talep formu."}
                   state={myDoc}
                   onUpload={(f) => handleDocUpload(myDocType, f)}
                   isLoading={isLoading}
                   viewerName={bridge.sessionMode === SessionMode.MUTUAL && otherDoc.isVerified ? (amISeller ? buyerInfo?.fullName : sellerInfo?.fullName) : 'Gizli'}
                   onDelete={() => handleDocDelete(myDocType)}
                />
                
                {bridge.sessionMode === SessionMode.SINGLE && myDoc.isVerified && (
                   <button 
                     onClick={handleGenerateProofReport}
                     className="w-full mt-4 py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl font-bold shadow-lg shadow-emerald-200 transition-all flex items-center justify-center gap-2 animate-bounce-short"
                   >
                     <span className="text-xl">🛡️</span> TEYİTLİ FORM OLUŞTUR
                   </button>
                )}
             </div>
          </div>

          {bridge.sessionMode === SessionMode.MUTUAL && (
              <div className="lg:col-span-4 flex flex-col gap-6">
                  <div className="bg-slate-900 rounded-xl p-6 text-white shadow-lg relative overflow-hidden">
                     <div className="relative z-10">
                        <h3 className="font-bold text-lg mb-1">Yapay Zeka Mutabakatı</h3>
                        {sellerDoc.isVerified && buyerDoc.isVerified ? (
                           !matchData ? (
                              <button onClick={runMatchAnalysis} disabled={isLoading} className="w-full py-3 bg-emerald-500 rounded-lg font-bold text-sm mt-4 hover:bg-emerald-400 transition-colors">
                                 {isLoading ? '...' : 'Mutabakatı Başlat'}
                              </button>
                           ) : (
                              <div className="bg-slate-800 rounded-lg p-4 border border-slate-700 mt-4 animate-fade-in">
                                 <div className="flex justify-between items-end mb-2">
                                    <span className="text-xs font-bold uppercase text-slate-400">Uyum</span>
                                    <span className="text-3xl font-black text-emerald-400">%{matchData.score}</span>
                                 </div>
                                 <p className="text-xs text-slate-300 border-t border-slate-700 pt-2">{matchData.details}</p>
                              </div>
                           )
                        ) : (
                           <div className="bg-slate-800/50 rounded-lg p-3 text-center border border-slate-700 border-dashed mt-4">
                              <span className="text-xs text-slate-500 font-bold uppercase">Bekleniyor...</span>
                           </div>
                        )}
                     </div>
                  </div>
                  <div className="bg-white p-6 rounded-xl shadow-sm border border-slate-200 flex-grow">
                     <Timeline logs={logs} />
                  </div>
              </div>
          )}

          {bridge.sessionMode === SessionMode.MUTUAL && (
             <div className="lg:col-span-4 flex flex-col gap-6">
                <div className="bg-white p-4 rounded-xl shadow-sm border border-slate-200">
                   <h3 className="font-bold text-slate-800 text-sm mb-2">🤝 Karşı Taraf</h3>
                   {amISeller ? (
                      buyerInfo ? (
                         <div className="text-xs text-slate-600">
                            <div>{buyerInfo.fullName}</div>
                            <div>{buyerInfo.agencyName}</div>
                         </div>
                      ) : <div className="text-xs text-slate-400 italic">Bekleniyor...</div>
                   ) : (
                      sellerInfo ? (
                         <div className="text-xs text-slate-600">
                            <div>{sellerInfo.fullName}</div>
                            <div>{sellerInfo.agencyName}</div>
                         </div>
                      ) : <div className="text-xs text-slate-400 italic">Bekleniyor...</div>
                   )}
                </div>
                <div className="flex-grow">
                   <DocumentCard 
                      type={amISeller ? DocType.BUYER_DEMAND : DocType.SELLER_AUTH}
                      title={amISeller ? "Alıcı Talep Yazısı" : "Satış Yetki Belgesi"}
                      description={bothVerified ? "Kilidi açmak için basılı tutun." : "Karşı tarafın belgesi bekleniyor."}
                      state={otherDoc}
                      onUpload={() => {}} 
                      isLoading={false}
                      disabled={!bothVerified} 
                      viewerName={myInfo.fullName}
                      privacyMode={true} 
                   />
                </div>
             </div>
          )}
       </div>

       {/* --- REPORT MODAL --- */}
       {showReportModal && myDoc.analysis && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/95 backdrop-blur-sm animate-fade-in">
              <style>{`
                @media print {
                  body * {
                    visibility: hidden;
                  }
                  #printable-report-area, #printable-report-area * {
                    visibility: visible;
                  }
                  #printable-report-area {
                    position: fixed;
                    left: 0;
                    top: 0;
                    width: 100%;
                    height: 100%;
                    margin: 0;
                    padding: 0;
                    background: white;
                    box-shadow: none;
                    z-index: 9999;
                  }
                  .no-print {
                    display: none !important;
                  }
                }
              `}</style>

              <div id="printable-report-area" className="relative bg-white w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-xl shadow-2xl flex flex-col">
                  <div className="p-6 border-b border-slate-200 flex justify-between items-center bg-slate-50 no-print">
                      <h3 className="text-lg font-black text-slate-800">Teyitli Bilgi Formu Önizleme</h3>
                      <div className="flex gap-2">
                          <button onClick={handleDownloadPDF} className="bg-emerald-600 text-white px-4 py-2 rounded-lg font-bold text-xs hover:bg-emerald-700 transition-colors flex items-center gap-2">
                             <span>📥</span> PDF İndir
                          </button>
                          <button onClick={() => window.print()} className="bg-slate-800 text-white px-4 py-2 rounded-lg font-bold text-xs hover:bg-black transition-colors">Yazdır</button>
                          <button onClick={() => setShowReportModal(false)} className="bg-rose-100 text-rose-600 px-4 py-2 rounded-lg font-bold text-xs hover:bg-rose-200 transition-colors">Kapat</button>
                      </div>
                  </div>
                  <div id="printable-report-area-content" className="p-10 relative overflow-hidden bg-white print:p-0">
                      <div className="absolute inset-0 pointer-events-none z-0 opacity-[0.03]" style={{backgroundImage: 'repeating-linear-gradient(45deg, transparent, transparent 40px, #000 40px, #000 80px)'}}></div>
                      <div className="absolute inset-0 z-0 flex flex-wrap content-center justify-center opacity-10 pointer-events-none overflow-hidden">
                         {[...Array(20)].map((_,i) => (<div key={i} className="text-2xl font-black text-slate-900 -rotate-45 m-10">TRUSTBRIDGE ONAYLI</div>))}
                      </div>
                      <div className="relative z-10">
                          <div className="flex justify-between items-end border-b-4 border-slate-900 pb-6 mb-8">
                              <div>
                                  <div className="text-4xl font-black text-slate-900 mb-2">TRUSTBRIDGE AI</div>
                                  <div className="text-sm font-bold text-slate-500 uppercase tracking-widest">Doğrulanmış Belge Raporu</div>
                              </div>
                              <div className="text-right">
                                  <div className="text-xs text-slate-400 font-mono mb-1">RAPOR ID: {bridge.id}</div>
                                  <div className="text-xs text-slate-400 font-mono">{new Date().toLocaleString('tr-TR')}</div>
                              </div>
                          </div>
                          <div className="bg-emerald-50 border border-emerald-100 p-4 rounded-lg flex items-center gap-4 mb-8">
                              <div className="w-12 h-12 bg-emerald-500 rounded-full flex items-center justify-center text-white text-2xl font-bold">✓</div>
                              <div>
                                  <h4 className="text-emerald-800 font-black text-lg">BELGE DOĞRULANDI</h4>
                                  <p className="text-emerald-600 text-xs font-medium">Bu belge TrustBridge AI algoritmaları tarafından analiz edilmiş ve meşruiyet kriterlerini karşılamıştır.</p>
                              </div>
                          </div>
                          <div className="grid grid-cols-12 gap-8 mb-8">
                              <div className="col-span-8">
                                  <h5 className="font-bold text-slate-800 uppercase tracking-wider text-xs border-b mb-3 pb-1">AI Analiz Özeti</h5>
                                  <p className="text-sm text-slate-700 leading-relaxed font-medium bg-slate-50 p-4 rounded-lg border border-slate-100">"{myDoc.analysis.summary}"</p>
                                  <div className="mt-4 grid grid-cols-4 gap-4">
                                      <div className="bg-slate-50 p-3 rounded border border-slate-100"><span className="block text-[10px] text-slate-400 uppercase font-bold">İmza Kontrolü</span><span className="text-emerald-600 font-bold text-sm">{myDoc.analysis.signatureChecked ? 'MEVCUT' : 'EKSİK'}</span></div>
                                      <div className="bg-slate-50 p-3 rounded border border-slate-100"><span className="block text-[10px] text-slate-400 uppercase font-bold">Resmi Mühür</span><span className="text-emerald-600 font-bold text-sm">{myDoc.analysis.stampChecked ? 'MEVCUT' : 'EKSİK'}</span></div>
                                      <div className="bg-slate-50 p-3 rounded border border-slate-100"><span className="block text-[10px] text-slate-400 uppercase font-bold">Güven Skoru</span><span className="text-indigo-600 font-bold text-sm">%{myDoc.analysis.legitimacyScore}/100</span></div>
                                      <div className={`p-3 rounded border ${myDoc.analysis.riskScore > 60 ? 'bg-rose-50 border-rose-100' : 'bg-emerald-50 border-emerald-100'}`}>
                                          <span className="block text-[10px] text-slate-400 uppercase font-bold">Risk Puanı</span>
                                          <span className={`font-black text-sm ${myDoc.analysis.riskScore > 60 ? 'text-rose-600' : 'text-emerald-600'}`}>%{myDoc.analysis.riskScore}</span>
                                       </div>
                                  </div>
                                  {myDoc.analysis.riskComments && (
                                      <div className="mt-4 p-4 bg-rose-50/50 border border-rose-100 rounded-lg">
                                         <h6 className="text-[10px] font-black text-rose-800 uppercase mb-1">Risk Analiz Notları</h6>
                                         <p className="text-xs text-rose-700 font-medium leading-relaxed italic">"{myDoc.analysis.riskComments}"</p>
                                      </div>
                                   )}
                              </div>
                              <div className="col-span-4">
                                  <h5 className="font-bold text-slate-800 uppercase tracking-wider text-xs border-b mb-3 pb-1">İbraz Eden</h5>
                                  <div className="text-sm text-slate-600"><div className="font-bold">{myInfo.fullName}</div><div>{myInfo.agencyName}</div><div className="text-xs text-slate-400 mt-1">Lisans: {myInfo.licenseNo}</div></div>
                              </div>
                          </div>
                          <div className="mb-4">
                              <h5 className="font-bold text-slate-800 uppercase tracking-wider text-xs border-b mb-3 pb-1">Belge Önizlemesi (Gizlenmiş)</h5>
                              <div className="relative w-full aspect-[4/3] bg-slate-100 rounded-lg overflow-hidden border border-slate-200">
                                  {myDoc.previewUrl && <img src={myDoc.previewUrl} className="w-full h-full object-contain filter blur-[6px] opacity-80" alt="Blurred Doc" />}
                                  <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/20"><div className="bg-slate-900/80 text-white px-6 py-3 rounded-full font-black text-sm uppercase tracking-widest shadow-xl backdrop-blur-md mb-2">Hassas Veriler Gizlenmiştir</div><div className="text-xs font-bold text-slate-800 bg-white/80 px-3 py-1 rounded">TC Kimlik, Adres ve Şirket Ünvanı Maskelenmiştir</div></div>
                              </div>
                          </div>
                          <div className="text-center border-t border-slate-200 pt-6 mt-6 relative">
                              <div className="absolute -top-12 right-0 no-print">
                                 <div className="w-24 h-24 border-4 border-amber-400 rounded-full flex items-center justify-center rotate-12 bg-white flex-col scale-110 shadow-xl">
                                    <div className="text-[8px] font-black text-amber-500 uppercase">TrustBridge</div>
                                    <div className="text-[14px] font-black text-amber-600 uppercase">AI</div>
                                    <div className="text-[8px] font-black text-amber-500 uppercase">VERIFIED</div>
                                 </div>
                              </div>
                              <p className="text-[10px] text-slate-600 font-black max-w-2xl mx-auto mb-2 uppercase tracking-tight">⚠️ BU BELGE VE VERİ GİZLİLİK GEREĞİ SİSTEMDEN 24 SAAT İÇİNDE SİLİNECEKTİR.</p>
                              <p className="text-[10px] text-slate-400 font-medium max-w-2xl mx-auto mb-4 italic">Kendi kopyanızı dijital kasanıza veya cihazınıza kaydettiğinizden emin olun.</p>
                              
                              <div className="bg-slate-900 border border-slate-800 p-4 rounded-xl text-left shadow-2xl">
                                  <h6 className="font-black text-[10px] text-indigo-400 uppercase mb-2">YASAL UYARI VE SORUMLULUK REDDİ BEYANI</h6>
                                  <p className="text-[8px] text-slate-400 leading-normal text-justify leading-relaxed">
                                      İşbu "Teyitli Bilgi Formu", TrustBridge AI yapay zeka algoritmaları tarafından, kullanıcı tarafından beyan edilen belgelerin dijital analizi neticesinde oluşturulmuş bir ön bilgilendirme raporudur. Bu rapor, resmi bir bilirkişi raporu, ekspertiz raporu veya hukuki geçerliliği olan bir resmi evrak niteliği taşımamaktadır. TrustBridge AI, yüklenen belgelerin orijinalliğini, sahteciliğini veya hukuki geçerliliğini %100 garanti etmez. Bu raporun kullanımından doğabilecek maddi veya manevi zararlardan, ticari kayıplardan veya hukuki ihtilaflardan TrustBridge AI sorumlu tutulamaz. Taraflar, asıl belgeleri fiziki ortamda kontrol etmekle ve resmi kurumlardan teyit etmekle yükümlüdür. Bu belge sadece bir ön teyit ve bilgilendirme aracıdır.
                                  </p>
                              </div>
                          </div>
                      </div>
                  </div>
              </div>
          </div>
       )}
    </div>
  );
};
