import React from 'react';

interface AdminLoginViewProps {
  handleAdminLogin: (e: React.FormEvent) => void;
  adminUser: string;
  setAdminUser: (u: string) => void;
  adminPass: string;
  setAdminPass: (p: string) => void;
  setCurrentView: (v: string) => void;
}

export const AdminLoginView: React.FC<AdminLoginViewProps> = ({
  handleAdminLogin,
  adminUser,
  setAdminUser,
  adminPass,
  setAdminPass,
  setCurrentView
}) => {
  return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center p-4">
      <form onSubmit={handleAdminLogin} className="max-w-sm w-full bg-white rounded-2xl p-8 shadow-2xl">
        <div className="text-center mb-6">
           <div className="w-12 h-12 bg-slate-900 text-white rounded-lg mx-auto flex items-center justify-center font-bold text-xl mb-3">TB</div>
           <h2 className="text-xl font-black text-slate-900">Yönetici Girişi</h2>
        </div>
        <div className="space-y-4">
           <input type="text" placeholder="Kullanıcı Adı" value={adminUser} onChange={e => setAdminUser(e.target.value)} className="w-full p-3 border border-slate-300 rounded-lg outline-none focus:border-slate-900 text-black bg-white" />
           <input type="password" placeholder="Şifre" value={adminPass} onChange={e => setAdminPass(e.target.value)} className="w-full p-3 border border-slate-300 rounded-lg outline-none focus:border-slate-900 text-black bg-white" />
           <button type="submit" className="w-full py-3 bg-slate-900 text-white rounded-lg font-bold hover:bg-black transition-colors">Giriş Yap</button>
        </div>
        <button type="button" onClick={() => setCurrentView('LANDING')} className="w-full mt-4 text-xs text-slate-500 hover:underline">Ana Sayfaya Dön</button>
      </form>
    </div>
  );
};
