import React from 'react';
import { User } from 'firebase/auth';

interface LandingViewProps {
  currentUser: User | null;
  setCurrentView: (view: string) => void;
  showGuide: boolean;
  setShowGuide: (show: boolean) => void;
  email: string;
  setEmail: (email: string) => void;
  password: string;
  setPassword: (password: string) => void;
  isRegistering: boolean;
  setIsRegistering: (isReg: boolean) => void;
  authError: string;
  isLoading: boolean;
  handleEmailAuth: (e: React.FormEvent) => void;
  handleGoogleLogin: () => void;
  handleLogout: () => void;
  inputAccessCode: string;
  setInputAccessCode: (code: string) => void;
  inputInviteCode: string;
  setInputInviteCode: (code: string) => void;
  validateAndEnter: (code: string) => void;
}

export const LandingView: React.FC<LandingViewProps> = ({
  currentUser,
  setCurrentView,
  showGuide,
  setShowGuide,
  email,
  setEmail,
  password,
  setPassword,
  isRegistering,
  setIsRegistering,
  authError,
  isLoading,
  handleEmailAuth,
  handleGoogleLogin,
  handleLogout,
  inputAccessCode,
  setInputAccessCode,
  inputInviteCode,
  setInputInviteCode,
  validateAndEnter
}) => {
  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-slate-800 to-indigo-950 flex flex-col items-center justify-center p-4 relative overflow-hidden">
      {/* Animated Background Elements */}
      <div className="absolute top-0 left-0 w-full h-full overflow-hidden pointer-events-none">
         <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-indigo-600/20 rounded-full blur-[100px] animate-pulse"></div>
         <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-emerald-600/10 rounded-full blur-[100px] animate-pulse delay-1000"></div>
      </div>
      
      {/* Header / User Status */}
      <div className="absolute top-6 right-6 z-50">
         {currentUser && (
            <div className="flex items-center gap-3 bg-white/10 backdrop-blur-md px-4 py-2 rounded-full border border-white/20 shadow-xl transition hover:bg-white/20">
              <div className="flex flex-col text-right">
                 <span className="text-[9px] text-indigo-200 font-bold uppercase tracking-widest">Aktif Hesap</span>
                 <span className="text-sm text-white font-bold">{currentUser.email?.split('@')[0]}</span>
              </div>
              <button onClick={handleLogout} className="bg-rose-500/80 hover:bg-rose-600 text-white w-8 h-8 rounded-full flex items-center justify-center text-xs ml-2 transition-all" title="Çıkış Yap">✕</button>
            </div>
         )}
      </div>

      {/* Main Content */}
      <div className="max-w-5xl w-full z-10 flex flex-col md:flex-row gap-8 items-center justify-between">
          
          {/* Left Side: Branding */}
          <div className="text-center md:text-left md:flex-1 space-y-6">
             <div className="inline-flex items-center gap-3 bg-white/5 px-4 py-2 rounded-full border border-white/10 backdrop-blur-sm">
                <span className="w-2 h-2 bg-emerald-500 rounded-full animate-ping"></span>
                <span className="text-xs text-emerald-300 font-mono tracking-widest">SİSTEM ONLINE</span>
             </div>
             
             <div>
               <h1 className="text-5xl md:text-7xl font-black text-white tracking-tighter mb-2">
                  Trust<span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-cyan-400">Bridge</span>
               </h1>
               <p className="text-slate-400 text-lg md:text-xl font-light leading-relaxed max-w-lg">
                  Emlak sektöründe <strong className="text-slate-200">güven krizini</strong> bitiren yapay zeka destekli mutabakat platformu.
               </p>
             </div>

             <div className="flex flex-wrap gap-3 justify-center md:justify-start">
                <button onClick={() => setShowGuide(true)} className="px-5 py-3 rounded-xl bg-white/5 hover:bg-white/10 border border-white/10 text-slate-300 text-xs font-bold transition-all flex items-center gap-2">
                   <span className="bg-indigo-500 text-white w-5 h-5 rounded-full flex items-center justify-center">?</span>
                   Nasıl Çalışır?
                </button>
             </div>
             
             {/* Ephemeral Privacy Badge */}
             <div className="inline-block mt-4 p-4 rounded-xl bg-slate-900/50 border border-slate-700 backdrop-blur-sm max-w-sm text-left">
                <div className="flex items-center gap-3 mb-2">
                   <div className="w-8 h-8 rounded-full bg-amber-500/20 text-amber-400 flex items-center justify-center text-lg">⏳</div>
                   <span className="text-white font-black text-sm uppercase tracking-tight">Stateless "Ephemeral" Sistem</span>
                </div>
                <p className="text-[10px] text-slate-400 leading-relaxed">
                   Veri yükü ve yasal sorumluluk taşımıyoruz. Sisteme girilen tüm veriler ve oluşturulan belgeler <strong className="text-amber-400 uppercase">24 saat içinde</strong> kalıcı olarak imha edilir.
                </p>
             </div>
          </div>

          {/* Right Side: Action Cards */}
          <div className="relative">
             <div className="w-full md:w-[480px] bg-white/90 backdrop-blur-2xl rounded-[2.5rem] p-10 shadow-[0_22px_70px_4px_rgba(0,0,0,0.56)] border border-white/40 relative z-20">
                {!currentUser ? (
                   // LOGIN FORM
                   <div className="animate-fade-in space-y-8">
                      <div className="text-center">
                         <div className="inline-block p-3 rounded-2xl bg-indigo-50 text-indigo-600 mb-4">
                            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 11c0 3.517-1.009 6.799-2.753 9.571m-4.94-1.951A10.949 10.949 0 013.341 12m14.318 4.941A10.949 10.949 0 0116.659 12M12 7a4 4 0 110-8 4 4 0 010 8zm0 4.5l.01-.01" /></svg>
                         </div>
                         <h2 className="text-3xl font-black text-slate-800 tracking-tight">Hoş Geldiniz</h2>
                         <p className="text-sm text-slate-500 mt-2">Güvenli emlak dünyasının kapılarını aralayın.</p>
                      </div>
                      <form onSubmit={handleEmailAuth} className="space-y-5">
                         <div className="space-y-2">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">E-Posta Adresi</label>
                            <input required type="email" value={email} onChange={e => setEmail(e.target.value)} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl font-semibold text-slate-900 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all placeholder-slate-400 shadow-inner" placeholder="isim@sirket.com" />
                         </div>
                         <div className="space-y-2">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] ml-1">Parola</label>
                            <input required type="password" value={password} onChange={e => setPassword(e.target.value)} className="w-full p-4 bg-slate-50 border border-slate-200 rounded-2xl font-semibold text-slate-900 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all placeholder-slate-400 shadow-inner" placeholder="••••••••" />
                         </div>
                         {authError && <div className="p-4 bg-rose-50 text-rose-600 text-xs font-bold rounded-2xl border border-rose-100 flex items-center gap-2"><span>⚠️</span> {authError}</div>}
                         <button type="submit" disabled={isLoading} className="w-full py-4 bg-slate-900 hover:bg-slate-800 text-white rounded-2xl font-bold text-sm transition-all shadow-xl hover:shadow-indigo-500/20 active:scale-[0.98] flex items-center justify-center gap-2 group">
                            {isLoading ? <span className="animate-spin text-xl">⌛</span> : (
                               <>
                                 <span>{isRegistering ? 'HESAP OLUŞTUR' : 'GİRİŞ YAP'}</span>
                                 <span className="group-hover:translate-x-1 transition-transform">→</span>
                               </>
                            )}
                         </button>
                      </form>
                      <div className="pt-4 flex flex-col gap-4">
                         <div className="relative flex items-center py-2">
                            <div className="flex-grow border-t border-slate-100"></div>
                            <span className="flex-shrink-0 mx-4 text-slate-300 text-[10px] font-bold">VEYA</span>
                            <div className="flex-grow border-t border-slate-100"></div>
                         </div>
                         <button onClick={handleGoogleLogin} className="w-full py-4 bg-white border border-slate-200 hover:bg-slate-50 text-slate-700 rounded-2xl font-bold text-xs transition-all flex items-center justify-center gap-3 shadow-sm hover:shadow-md">
                            <img src="https://www.gstatic.com/firebasejs/ui/2.0.0/images/auth/google.svg" className="w-5 h-5" alt="Google" />
                            Google ile Devam Et
                         </button>
                         <button onClick={() => setIsRegistering(!isRegistering)} className="text-xs text-center text-slate-400 hover:text-indigo-600 font-bold transition-colors">
                            {isRegistering ? "Giriş Ekranına Dön" : "Henüz hesabınız yok mu? Hemen Katılın"}
                         </button>
                      </div>
                   </div>
                ) : (
                   // ACTION SELECTOR (Code Entry)
                   <div className="space-y-8 animate-fade-in">
                      <div className="text-center">
                         <h2 className="text-3xl font-black text-slate-800 tracking-tight">Erişim Paneli</h2>
                         <p className="text-sm text-slate-500 mt-2">Devam etmek için işlem kodunuzu kullanın.</p>
                      </div>

                      <div className="space-y-6">
                         {/* Tab 1: Access Code */}
                         <div className="p-6 bg-slate-50 rounded-[2rem] border border-slate-100 shadow-inner">
                            <label className="text-[11px] font-black text-slate-400 uppercase tracking-[0.2em] mb-4 block text-center">İşlem Başlatıcı Kodu</label>
                            <div className="flex flex-col gap-3">
                               <input type="text" placeholder="TB-XXXX-XXXX" value={inputAccessCode} onChange={e => setInputAccessCode(e.target.value)} className="w-full p-5 bg-white border border-slate-200 rounded-2xl font-mono text-center font-black text-2xl uppercase tracking-widest text-indigo-600 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none shadow-sm transition-all" />
                               <button onClick={() => validateAndEnter(inputAccessCode)} className="w-full py-4 bg-slate-900 text-white rounded-2xl font-bold hover:bg-indigo-600 transition-all shadow-lg active:scale-95">OTURUMU BAŞLAT</button>
                            </div>
                            <button onClick={() => setCurrentView('REQUEST_CODE')} className="w-full mt-4 py-3 text-indigo-500 hover:text-indigo-700 font-bold text-xs transition-colors flex items-center justify-center gap-2">
                               <span>💳</span> Yeni Kod Satın Al
                            </button>
                         </div>

                         <div className="relative flex items-center py-2">
                            <div className="flex-grow border-t border-slate-100"></div>
                            <span className="flex-shrink-0 mx-4 text-slate-300 text-[10px] font-bold">DAVET EDİLDİYSENİZ</span>
                            <div className="flex-grow border-t border-slate-100"></div>
                         </div>

                         {/* Tab 2: Invite Code */}
                         <div className="flex gap-3">
                            <input type="text" placeholder="DAVET KODU" value={inputInviteCode} onChange={e => setInputInviteCode(e.target.value)} className="flex-1 p-4 bg-slate-50 border border-slate-200 rounded-2xl font-mono text-center font-bold text-lg uppercase text-slate-700 focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all" />
                            <button onClick={() => validateAndEnter(inputInviteCode)} className="bg-indigo-600 text-white px-8 rounded-2xl font-bold hover:bg-slate-900 transition-all shadow-lg shadow-indigo-200 active:scale-95 text-sm">GİR</button>
                         </div>
                      </div>
                   </div>
                )}
             </div>
             
             {/* GİZLİ YÖNETİCİ GİRİŞİ (KUTUNUN ALTINDA) */}
             <div className="mt-8 flex justify-center opacity-20 hover:opacity-100 transition-opacity duration-500">
                 <button 
                   onClick={() => setCurrentView('ADMIN_LOGIN')}
                   className="text-2xl filter grayscale hover:grayscale-0 transition-all transform hover:scale-110 p-2 cursor-pointer outline-none"
                   title="Yönetici Girişi"
                 >
                   🔑
                 </button>
             </div>
          </div>
      </div>

      {/* Info Modal */}
      {showGuide && (
         <div className="fixed inset-0 z-[100] flex justify-center items-start md:items-center p-4 bg-slate-900/95 backdrop-blur-md animate-fade-in overflow-y-auto">
            <div className="bg-white rounded-2xl md:rounded-3xl max-w-5xl w-full p-5 md:p-8 relative shadow-2xl my-auto">
               <button onClick={() => setShowGuide(false)} className="absolute top-4 right-4 md:top-6 md:right-6 w-8 h-8 md:w-10 md:h-10 bg-slate-100 rounded-full flex items-center justify-center hover:bg-rose-100 text-slate-500 hover:text-rose-600 font-bold transition-colors z-50">✕</button>

               <div className="text-center mb-6 md:mb-10 mt-2">
                  <h2 className="text-2xl md:text-3xl font-black text-slate-800 mb-2">Sistem Nasıl Çalışır?</h2>
                  <p className="text-slate-500 text-xs md:text-sm">TrustBridge AI, iki farklı mod ile güvenli emlak süreçleri sunar.</p>
               </div>

               {/* GLOBAL PAYMENT INFO */}
               <div className="mb-6 md:mb-8 bg-slate-50 p-4 md:p-6 rounded-2xl border border-slate-200 text-center">
                  <span className="text-2xl md:text-3xl block mb-2">💳</span>
                  <h3 className="font-bold text-slate-900 mb-1 text-sm md:text-base">Tek Seferlik İşlem Kodu</h3>
                  <p className="text-[10px] md:text-xs text-slate-500 max-w-2xl mx-auto">Sistemi kullanmak için taraflardan sadece birinin <strong>Tek Seferlik İşlem Kodu</strong> satın alması yeterlidir. Kod sahibi, süreci başlatır ve diğer tarafı davet eder.</p>
               </div>

               <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-8 mb-6 md:mb-8">
                  {/* MUTUAL MODE INFO */}
                  <div className="bg-indigo-50/50 p-5 md:p-8 rounded-2xl md:rounded-3xl border border-indigo-100 hover:shadow-lg transition-shadow">
                     <div className="flex items-center gap-3 md:gap-4 mb-4 md:mb-6">
                        <div className="w-10 h-10 md:w-12 md:h-12 bg-indigo-600 rounded-xl flex items-center justify-center text-xl md:text-2xl shadow-lg shadow-indigo-200">🤝</div>
                        <h3 className="text-lg md:text-xl font-black text-slate-800">Karşılıklı Mutabakat</h3>
                     </div>
                     <ul className="space-y-3 md:space-y-4">
                        <li className="flex gap-3 text-xs md:text-sm text-slate-700">
                           <span className="font-bold text-indigo-600 bg-white w-5 h-5 md:w-6 md:h-6 rounded-full flex items-center justify-center shadow-sm border border-indigo-100 text-[10px] md:text-xs shrink-0">1</span>
                           <span>Satıcı veya Alıcı tarafı ödeme yaparak <strong>Erişim Kodu</strong> satın alır.</span>
                        </li>
                        <li className="flex gap-3 text-xs md:text-sm text-slate-700">
                           <span className="font-bold text-indigo-600 bg-white w-5 h-5 md:w-6 md:h-6 rounded-full flex items-center justify-center shadow-sm border border-indigo-100 text-[10px] md:text-xs shrink-0">2</span>
                           <span>Kodu alan taraf, sistemin ürettiği <strong>Davet Kodu</strong>'nu karşı tarafa iletir. Diğer taraf ödeme yapmadan bu kodla giriş yapar.</span>
                        </li>
                        <li className="flex gap-3 text-xs md:text-sm text-slate-700">
                           <span className="font-bold text-indigo-600 bg-white w-5 h-5 md:w-6 md:h-6 rounded-full flex items-center justify-center shadow-sm border border-indigo-100 text-[10px] md:text-xs shrink-0">3</span>
                           <span>Belgeler yüklenir, yapay zeka analiz eder ve eşleşme (match) sağlanır.</span>
                        </li>
                     </ul>
                  </div>

                  {/* SINGLE MODE INFO */}
                  <div className="bg-emerald-50/50 p-5 md:p-8 rounded-2xl md:rounded-3xl border border-emerald-100 hover:shadow-lg transition-shadow">
                     <div className="flex items-center gap-3 md:gap-4 mb-4 md:mb-6">
                        <div className="w-10 h-10 md:w-12 md:h-12 bg-emerald-500 rounded-xl flex items-center justify-center text-xl md:text-2xl shadow-lg shadow-emerald-200">🛡️</div>
                        <div className="flex flex-col">
                           <h3 className="text-lg md:text-xl font-black text-slate-800">Tek Taraflı Onay</h3>
                           <span className="text-[9px] bg-emerald-200 text-emerald-800 px-2 py-0.5 rounded-full w-fit font-bold">YENİ ÖZELLİK</span>
                        </div>
                     </div>
                     <ul className="space-y-3 md:space-y-4">
                        <li className="flex gap-3 text-xs md:text-sm text-slate-700">
                           <span className="font-bold text-emerald-600 bg-white w-5 h-5 md:w-6 md:h-6 rounded-full flex items-center justify-center shadow-sm border border-emerald-100 text-[10px] md:text-xs shrink-0">1</span>
                           <span>Ödeme yaparak <strong>Tek Seferlik İşlem Kodu</strong> alırsınız.</span>
                        </li>
                        <li className="flex gap-3 text-xs md:text-sm text-slate-700">
                           <span className="font-bold text-emerald-600 bg-white w-5 h-5 md:w-6 md:h-6 rounded-full flex items-center justify-center shadow-sm border border-emerald-100 text-[10px] md:text-xs shrink-0">2</span>
                           <span>Karşı taraf olmadan, sadece kendi belgenizi sisteme yüklersiniz.</span>
                        </li>
                        <li className="flex gap-3 text-xs md:text-sm text-slate-700">
                           <span className="font-bold text-emerald-600 bg-white w-5 h-5 md:w-6 md:h-6 rounded-full flex items-center justify-center shadow-sm border border-emerald-100 text-[10px] md:text-xs shrink-0">3</span>
                           <span>Yapay zeka analizinden sonra hassas verileri gizlenmiş <strong>"Teyitli Bilgi Formu"</strong> alırsınız.</span>
                        </li>
                     </ul>
                  </div>
               </div>

               {/* PRIVACY FOOTER */}
               <div className="bg-slate-900 text-white p-4 md:p-6 rounded-2xl flex items-center gap-3 md:gap-4 shadow-xl">
                  <div className="text-2xl md:text-3xl">🔒</div>
                  <div>
                     <h4 className="font-bold text-base md:text-lg mb-1">Veri Güvenliği Taahhüdü</h4>
                     <p className="text-[10px] md:text-xs text-slate-400">TrustBridge AI, yüklenen hiçbir belgeyi veritabanında saklamaz. Tüm analizler anlık olarak RAM üzerinde yapılır ve oturum kapandığında veriler imha edilir. Gizlilik politikamız gereği üçüncü şahıslarla veri paylaşılmaz.</p>
                  </div>
               </div>

            </div>
         </div>
      )}
    </div>
  );
};
