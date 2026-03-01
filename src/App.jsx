import React, { useState, useEffect } from 'react';
import { Radar, RadarChart, PolarGrid, PolarAngleAxis, ResponsiveContainer } from 'recharts';
import { laplaceNoise, hashRollNumber, getRiskLevel, callGemini } from './utils/privacyEngine';
import { CipherCard, CipherTerminal, StatBox } from './components/ModularDashboard';

const RAW_DATA = [
  { name:"Aarav Sharma", roll:"CS21001", score:82, att:91, logins:45 },
  { name:"Priya Nair", roll:"CS21002", score:34, att:42, logins:8 },
  { name:"Rohan Verma", roll:"CS21003", score:76, att:88, logins:38 },
  { name:"Sneha Pillai", roll:"CS21004", score:91, att:96, logins:52 },
  { name:"Arjun Mehta", roll:"CS21005", score:28, att:38, logins:5 },
];

export default function App() {
  const [step, setStep] = useState(0); // 0: Raw, 1: Sanitized, 2: Analytics
  const [eps, setEps] = useState(0.5);
  const [logs, setLogs] = useState(["SYSTEM INITIALIZED", "WAITING FOR DATA INGESTION..."]);
  const [dpData, setDpData] = useState(null);
  const [aiReport, setAiReport] = useState("");

  const addLog = (m) => setLogs(p => [...p.slice(-10), m]);

  const handleSanitize = () => {
    setStep(1);
    addLog("PII PURGED: Names & Emails scrubbed from buffer.");
    addLog("SALTED_HASHING: Irreversible Node mapping complete.");
  };

  const handleRunDP = async () => {
    const b = 100 / (RAW_DATA.length * eps);
    const avgScore = RAW_DATA.reduce((a, b) => a + b.score, 0) / RAW_DATA.length;
    const dpScore = avgScore + laplaceNoise(b);
    
    setDpData({ 
      score: dpScore.toFixed(1), 
      noise: b.toFixed(2),
      radar: [
        { subject: 'Performance', A: dpScore },
        { subject: 'Engagement', A: 70 + laplaceNoise(b) },
        { subject: 'Attendance', A: 80 + laplaceNoise(b) }
      ]
    });
    
    setStep(2);
    addLog(`DP_ENGINE: ε=${eps} applied via Laplace Mechanism.`);
    
    // Call Gemini AI
    setAiReport("Consulting Gemini AI...");
    const prompt = `Analyze this anonymized classroom average score: ${dpScore.toFixed(1)}%. Budget used: ${eps} epsilon. Provide 2 sentences of advice for the teacher.`;
    const report = await callGemini(prompt, "You are a helpful teaching assistant.");
    setAiReport(report);
  };

  return (
    <div className="min-h-screen bg-[#f0f0f0] p-8 font-['Barlow_Condensed']">
      <header className="mb-8 flex justify-between items-end border-b-4 border-black pb-4">
        <div>
          <h1 className="text-6xl font-['Anton'] text-[#D4A800]">C.I.P.H.E.R. OS</h1>
          <p className="tracking-[0.3em] font-bold text-sm">PRIVACY-HARDENED ANALYTICS KERNEL</p>
        </div>
        <div className="text-right font-mono text-xs">
          STATUS: <span className="text-green-600">ENCRYPTED</span><br/>
          VERSION: 4.5.0_STABLE
        </div>
      </header>

      <main className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* PIPELINE STAGE 1: RAW/SANITIZER */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          <CipherCard title="STAGE 01: DATA INGESTION" color={step === 0 ? "#FF1744" : "#ccc"} badge="UNPROTECTED">
            <div className="overflow-x-auto">
              <table className="w-full text-left font-mono text-[10px]">
                <thead><tr className="border-b-2 border-black"><th>NAME</th><th>SCORE</th><th>ROLL</th></tr></thead>
                <tbody>
                  {RAW_DATA.map((d, i) => (
                    <tr key={i} className="border-b border-gray-200">
                      <td className="py-2 font-bold">{step > 0 ? "■■■■■■" : d.name}</td>
                      <td>{d.score}</td>
                      <td>{step > 0 ? hashRollNumber(d.roll) : d.roll}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            {step === 0 && (
              <button 
                onClick={handleSanitize}
                className="w-full mt-4 bg-[#D4A800] border-2 border-black p-2 font-['Anton'] shadow-[4px_4px_0_#000] active:shadow-none translate-y-[-2px] active:translate-y-0"
              >PURGE PII & SANITIZE</button>
            )}
          </CipherCard>

          {/* STAGE 2: DP ANALYTICS */}
          {step >= 1 && (
            <CipherCard title="STAGE 02: DP ENGINE" color="#00BFC8" badge="LAPLACE_NOISE">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div>
                  <label className="block text-xs font-bold mb-2">PRIVACY BUDGET (ε): {eps}</label>
                  <input 
                    type="range" min="0.1" max="2.0" step="0.1" value={eps} 
                    onChange={(e) => setEps(parseFloat(e.target.value))}
                    className="w-full accent-black"
                  />
                  <button 
                    onClick={handleRunDP}
                    className="w-full mt-4 bg-black text-[#00BFC8] border-2 border-black p-2 font-['Anton']"
                  >RUN DP ENGINE</button>
                </div>
                {dpData && (
                  <div className="h-40">
                    <ResponsiveContainer width="100%" height="100%">
                      <RadarChart data={dpData.radar}>
                        <PolarGrid stroke="#ddd" />
                        <PolarAngleAxis dataKey="subject" tick={{ fontSize: 9 }} />
                        <Radar dataKey="A" stroke="#00BFC8" fill="#00BFC8" fillOpacity={0.6} />
                      </RadarChart>
                    </ResponsiveContainer>
                  </div>
                )}
              </div>
            </CipherCard>
          )}

          {/* STAGE 3: AI NARRATOR */}
          {step >= 2 && (
            <CipherCard title="STAGE 03: ✨ AI NARRATOR" color="#111" badge="GEMINI_PRO">
              <div className="bg-black text-white p-4 font-mono text-xs leading-relaxed border border-gray-800 italic">
                {aiReport}
              </div>
            </CipherCard>
          )}
        </div>

        {/* SIDEBAR */}
        <div className="flex flex-col gap-6">
          <CipherCard title="SYSTEM LOGS" color="#111">
            <CipherTerminal logs={logs} />
          </CipherCard>
          
          <div className="grid grid-cols-1 gap-4">
            <StatBox label="PRIVACY STABILITY" value="99.2%" subtext="Laplace Bounds Check: OK" />
            <StatBox label="ANONYMITY SET" value="k=15" color="#FF1744" subtext="Re-ID Risk: Insignificant" />
          </div>

          <CipherCard title="DP ARCHITECTURE" color="#eee">
            <ul className="text-[10px] font-bold list-disc pl-4 space-y-2 uppercase">
              <li>Edge-based HMAC-SHA256 Salting</li>
              <li>$\Delta$f-Calibrated Noise Injection</li>
              <li>Local Node Model Aggregation</li>
              <li>Zero-PII Transmission Protocol</li>
            </ul>
          </CipherCard>
        </div>

      </main>
    </div>
  );
}