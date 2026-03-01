import React from 'react';

const BLK = "#111111";

/**
 * Neo-Brutalist Card
 */
export const CipherCard = ({ title, children, color = "#D4A800", badge }) => (
  <div className="border-[3px] border-black bg-white shadow-[6px_6px_0_#111] flex flex-col h-full">
    <div 
      className="border-b-[3px] border-black p-2 px-4 flex justify-between items-center"
      style={{ backgroundColor: color }}
    >
      <span className="font-['Anton'] text-sm tracking-widest uppercase">{title}</span>
      {badge && (
        <span className="font-mono text-[9px] bg-black text-white px-2 py-0.5">
          {badge}
        </span>
      )}
    </div>
    <div className="p-4 flex-1">
      {children}
    </div>
  </div>
);

/**
 * Live System Terminal
 */
export const CipherTerminal = ({ logs }) => {
  const scrollRef = React.useRef();
  
  React.useEffect(() => {
    if (scrollRef.current) scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
  }, [logs]);

  return (
    <div 
      ref={scrollRef}
      className="bg-black text-[#00FF41] p-3 font-mono text-[10px] h-40 overflow-y-auto border-2 border-black"
    >
      {logs.map((log, i) => (
        <div key={i} className="mb-1">
          <span className="opacity-40">{">"}</span> {log}
        </div>
      ))}
      <span className="animate-pulse">▮</span>
    </div>
  );
};

/**
 * DP Stat Box
 */
export const StatBox = ({ label, value, subtext, color = "#00BFC8" }) => (
  <div className="border-2 border-black p-4 text-center bg-white shadow-[4px_4px_0_#111] hover:shadow-none transition-all">
    <div className="text-4xl font-['Anton']" style={{ color }}>{value}</div>
    <div className="text-[10px] font-black uppercase tracking-widest text-gray-500">{label}</div>
    {subtext && <div className="text-[9px] font-mono mt-2 text-gray-400">{subtext}</div>}
  </div>
);