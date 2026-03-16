import React from 'react';
import { BridgeState } from '../types';

interface NDAViewProps {
  bridge: BridgeState;
  getNDAText: () => string;
  downloadTXT: () => void;
  handleNDAAccept: () => void;
  setCurrentView: (v: string) => void;
  setBridge: React.Dispatch<React.SetStateAction<BridgeState>>;
}

export const NDAView: React.FC<NDAViewProps> = ({
  bridge,
  getNDAText,
  downloadTXT,
  handleNDAAccept,
  setCurrentView,
  setBridge
}) => {
  return (
    <div className="min-h-screen bg-slate-50 py-10 px-4 flex justify-center">
       <div className="max-w-3xl w-full bg-white shadow-2xl rounded-2xl overflow-hidden border border-slate-200 animate-fade-in">
          <div className="bg-slate-900 p-6 flex justify-between items-center text-white">
             <h2 className="font-bold text-lg">Gizlilik Sözleşmesi (NDA)</h2>
             <div className="text-xs bg-slate-800 px-3 py-1 rounded-full">{bridge.id}</div>
          </div>
          <div className="p-8 space-y-6">
             <div className="bg-slate-50 p-6 rounded-xl border border-slate-200 font-mono text-xs h-96 overflow-y-auto whitespace-pre-wrap leading-relaxed shadow-inner">
                {getNDAText()}
             </div>
             <div className="flex gap-4"><button onClick={downloadTXT} className="flex-1 py-3 border rounded-lg font-bold text-sm hover:bg-slate-50">İndir (TXT)</button></div>
          </div>
          <div className="bg-slate-50 p-6 border-t flex gap-4">
             <button onClick={() => { setCurrentView('LANDING'); setBridge({id:'', active:false, termsAccepted: false}); }} className="px-6 py-3 text-slate-500 font-bold text-sm hover:text-slate-700">Reddet</button>
             <button onClick={handleNDAAccept} className="flex-grow px-6 py-3 bg-indigo-600 text-white rounded-xl font-bold hover:bg-indigo-700 transition-colors shadow-lg shadow-indigo-200">Onaylıyorum</button>
          </div>
       </div>
    </div>
  );
};
