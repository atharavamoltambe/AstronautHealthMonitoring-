import React from 'react';

export default function BottomStatusBar({ stormActive }) {
  return (
    <footer className="h-7 border-t border-zinc-800 bg-zinc-950 px-4 flex items-center justify-between text-[11px] font-mono text-zinc-500 shrink-0 select-none overflow-x-auto whitespace-nowrap">
      <div className="flex items-center space-x-3">
        <span>DECISION ENGINE: NASA-STD-3001 ACTIVE</span>
        <span className="text-zinc-800">|</span>
        <span>LOCAL INFERENCE: LLAMA 3.2</span>
        <span className="text-zinc-800">|</span>
        <span className="flex items-center space-x-1.5">
          <span className={`w-1.5 h-1.5 inline-block ${stormActive ? 'bg-red-500' : 'bg-emerald-500/70'}`}></span>
          <span>TELEMETRY STREAM: CONNECTED</span>
        </span>
      </div>
      <div className="hidden md:block text-zinc-600 tabular-nums">
        RLS: VERIFIED // SYS-CONSOLE v2.4
      </div>
    </footer>
  );
}
