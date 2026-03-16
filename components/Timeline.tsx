import React from 'react';
import { LogEntry } from '../types';

interface TimelineProps {
  logs: LogEntry[];
}

export const Timeline: React.FC<TimelineProps> = ({ logs }) => {
  return (
    <div className="h-full flex flex-col">
      <h3 className="font-bold text-slate-800 mb-4 border-b pb-2 flex items-center gap-2">
         <span>İşlem Geçmişi</span>
         <span className="bg-slate-100 text-slate-500 px-2 py-0.5 rounded-full text-xs">{logs.length}</span>
      </h3>
      <div className="flex-grow overflow-y-auto space-y-4 pr-2 max-h-[300px] scrollbar-thin scrollbar-thumb-slate-200 scrollbar-track-transparent">
        {logs.length === 0 && (
           <div className="text-center py-10 text-slate-400 text-xs italic">Henüz bir işlem kaydı yok.</div>
        )}
        {logs.map((log) => (
          <div key={log.id} className="flex gap-3 relative">
             <div className="flex flex-col items-center">
                <div className="w-2 h-2 rounded-full bg-indigo-400 mt-1.5 ring-4 ring-indigo-50"></div>
                <div className="w-0.5 flex-grow bg-slate-100 my-1"></div>
             </div>
             <div className="pb-2">
                <div className="flex items-center gap-2 mb-0.5">
                   <span className="text-xs font-bold text-slate-700">{log.actor}</span>
                   <span className="text-[10px] text-slate-400">{log.timestamp.toLocaleTimeString()}</span>
                </div>
                <p className="text-xs text-slate-500">{log.action}</p>
             </div>
          </div>
        ))}
      </div>
    </div>
  );
};