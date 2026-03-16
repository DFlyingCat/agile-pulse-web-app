import React, { useState, useMemo } from 'react';
import { QUESTIONS, SHORT_QUESTIONS } from '../../utils/dataProcessor';

export default function CoachBrief({ data }) {
  const { teams, globalAverages } = data;
  
  // Sort teams alphabetically or by some stable metric for the dropdown
  const sortedTeams = useMemo(() => {
    return [...teams].sort((a,b) => a.id.localeCompare(b.id));
  }, [teams]);
  
  const [selectedTeamId, setSelectedTeamId] = useState(sortedTeams[0]?.id);
  
  const currentIndex = sortedTeams.findIndex(t => t.id === selectedTeamId);
  const team = sortedTeams[currentIndex] || sortedTeams[0];
  
  if (!team) return null;

  const handleNext = () => {
    if (currentIndex < sortedTeams.length - 1) {
      setSelectedTeamId(sortedTeams[currentIndex + 1].id);
    }
  };

  const handlePrev = () => {
    if (currentIndex > 0) {
      setSelectedTeamId(sortedTeams[currentIndex - 1].id);
    }
  };

  // Status computation for Overall
  const getStatus = (score) => {
    if (score < 3.0) return { label: 'At risk', cls: 'bg-[#FAEAE6] text-[#C84B2F]' };
    if (score < 3.7) return { label: 'Developing', cls: 'bg-[#FDF3DC] text-[#B07D2A]' };
    return { label: 'Strong', cls: 'bg-[#EAF4EE] text-[#2D6A4F]' };
  };
  const status = getStatus(team.overall);
  
  const overallGlobalAvg = globalAverages.reduce((a,b)=>a+b,0) / (globalAverages.filter(s=>s>0).length || 1);
  const vsOrgDelta = team.overall - overallGlobalAvg;

  // Sorting for Strengths and Focus Areas
  const sortedScores = [...team.scores].map((s,i) => ({ s, i, q: QUESTIONS[i], shortQ: SHORT_QUESTIONS[i] })).sort((a,b) => b.s - a.s);
  const strengths = sortedScores.slice(0, 3);
  const focusAreas = sortedScores.slice(-3).reverse();

  // Profile data
  const sortedAllTeamsByScore = [...teams].sort((a,b) => b.overall - a.overall);
  const rank = sortedAllTeamsByScore.findIndex(t => t.id === team.id) + 1;

  // Delta helpers
  const formatDelta = (d) => {
    if (d > 0) return `+${d.toFixed(1)}`;
    if (d < 0) return d.toFixed(1);
    return '+0.0';
  };
  
  const getDeltaColor = (d) => {
    if (d >= 0.3) return '#2D6A4F'; // Green
    if (d <= -0.3) return '#C84B2F'; // Red
    return '#B07D2A'; // Amber
  };

  const getBarColor = (score) => {
    if (score < 2.5) return '#C84B2F';
    if (score < 3.0) return '#D4832A';
    if (score < 3.5) return '#B07D2A';
    if (score < 4.0) return '#5A9E72';
    return '#2D6A4F';
  };

  return (
    <div className="animate-in fade-in duration-500 max-w-[900px] mx-auto p-7 pt-4 pb-20">
      
      {/* Top action bar */}
      <div className="flex items-start justify-between mb-6">
        <div>
          <h1 className="font-serif text-[32px] text-[#1A1917] font-normal leading-tight mb-1">Coach brief cards</h1>
          <p className="text-[13px] text-[#6B6963]">One-page printable summary per team · scores, risks, strengths, and coaching actions</p>
        </div>
      </div>

      <div className="flex items-center gap-3 mb-6 bg-[#F6F4EF] p-3 rounded-lg border border-[#DDDBD5] print:hidden">
        <span className="text-[13px] text-[#6B6963] font-medium mr-1">Team:</span>
        <select 
           value={selectedTeamId}
           onChange={(e) => setSelectedTeamId(e.target.value)}
           className="px-3.5 py-1.5 text-[13px] font-sans border border-[#9B9890] rounded bg-white text-[#1A1917] outline-none hover:border-[#1D4E3F] focus:border-[#1D4E3F] w-[260px]"
        >
          {sortedTeams.map(t => (
            <option key={t.id} value={t.id}>{t.id} — {t.framework} · {t.focus} · {t.overall.toFixed(2)}</option>
          ))}
        </select>

        <button 
           onClick={() => window.print()}
           className="ml-2 px-4 py-1.5 bg-[#1D4E3F] text-white text-[13px] font-medium rounded-full hover:bg-[#153C30] transition-colors flex items-center gap-2"
        >
          <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M6 9V2h12v7M6 18H4a2 2 0 01-2-2v-5a2 2 0 012-2h16a2 2 0 012 2v5a2 2 0 01-2 2h-2"/><path d="M6 14h12v8H6z"/></svg>
          Print / Save PDF
        </button>

        <div className="flex items-center gap-2 ml-auto">
          <button onClick={handlePrev} disabled={currentIndex === 0} className="px-3 py-1 bg-white border border-[#DDDBD5] rounded-full text-[13px] hover:border-[#1D4E3F] disabled:opacity-50 disabled:cursor-not-allowed">←</button>
          <button onClick={handleNext} disabled={currentIndex === sortedTeams.length - 1} className="px-3 py-1 bg-white border border-[#DDDBD5] rounded-full text-[13px] hover:border-[#1D4E3F] disabled:opacity-50 disabled:cursor-not-allowed">→</button>
          <span className="text-[12px] text-[#6B6963] ml-2">Cycle all teams</span>
          <span className="text-[12px] text-[#9B9890] font-mono ml-3">{currentIndex + 1} of {sortedTeams.length}</span>
        </div>
      </div>

      {/* PRINTABLE CARD AREA */}
      <div className="bg-white border text-left border-[#DDDBD5] rounded-[16px] shadow-sm overflow-hidden print:shadow-none print:border-none">
        
        {/* Dark Header */}
        <div className="bg-[#1C202E] text-white px-8 py-8 relative">
           <div className="absolute top-6 right-8 text-[#9B9890] font-mono text-[10px]">Wave 1 · March 16, 2026</div>
           <div className="font-serif text-[18px] tracking-tight text-white mb-6">Agile<span className="text-[#9FE1CB]">Pulse</span></div>
           
           <h2 className="font-serif text-[38px] text-white leading-none mb-3">{team.id}</h2>
           
           <div className="flex gap-2 mb-8">
              <span className={`inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#3F5480] text-[#B5CBF8]`}>{team.framework}</span>
              <span className={`inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-[#464A57] text-[#D1D3DB]`}>{team.focus}</span>
              <span className={`inline-block text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${status.cls}`}>{status.label}</span>
           </div>

           <div className="grid grid-cols-3 gap-8 max-w-[600px]">
              <div>
                 <div className="text-[#9B9890] text-[10px] font-semibold tracking-widest uppercase mb-1">OVERALL SCORE</div>
                 <div className="flex items-baseline gap-1">
                    <span className="font-serif text-[42px] leading-none text-white">{team.overall.toFixed(2)}</span>
                    <span className="text-[#9B9890] text-[14px]">/5.0</span>
                 </div>
              </div>
              <div>
                 <div className="text-[#9B9890] text-[10px] font-semibold tracking-widest uppercase mb-1">VS ORG AVERAGE</div>
                 <div className="flex items-baseline gap-1">
                    <span className={`font-serif text-[42px] leading-none ${vsOrgDelta > 0 ? 'text-[#9FE1CB]' : vsOrgDelta < 0 ? 'text-[#F1998E]' : 'text-white'}`}>
                      {vsOrgDelta > 0 ? '+' : ''}{vsOrgDelta.toFixed(2)}
                    </span>
                 </div>
                 <div className="text-[#9B9890] text-[12px] mt-1">org avg {overallGlobalAvg.toFixed(2)}</div>
              </div>
              <div>
                 <div className="text-[#9B9890] text-[10px] font-semibold tracking-widest uppercase mb-1">RESPONSES</div>
                 <div className="flex items-baseline gap-1">
                    <span className="font-serif text-[42px] leading-none text-white">{team.n}</span>
                 </div>
                 <div className="text-[#9B9890] text-[12px] mt-1">team members</div>
              </div>
           </div>
        </div>

        {/* content body */}
        <div className="px-8 py-8">
          
          <div className="text-[10px] font-bold tracking-[0.08em] text-[#9B9890] uppercase mb-4 border-b border-[#EFEDE8] pb-2">DIAGNOSTIC SUMMARY</div>
          
          <p className="text-[13px] text-[#1A1917] leading-relaxed mb-6">
            This team is {status.label.toLowerCase()} with an overall score of {team.overall.toFixed(2)} ({vsOrgDelta > 0 ? '+' : ''}{vsOrgDelta.toFixed(2)} vs org average). Their greatest strength is in <strong>{strengths[0].shortQ}</strong> ({strengths[0].s.toFixed(1)}), and their most critical focus area is <strong>{focusAreas[0].shortQ}</strong> ({focusAreas[0].s.toFixed(1)}).
          </p>

          <div className="flex gap-12 mb-10">
            <div>
               <div className="text-[10px] font-semibold tracking-[0.06em] text-[#9B9890] uppercase mb-2">STRENGTHS</div>
               <div className="flex gap-2">
                 {strengths.map((s,i) => <span key={i} className="bg-[#EAF4EE] text-[#2D6A4F] text-[11px] font-bold px-2.5 py-1 rounded-md">Q{s.i+1}: {s.s.toFixed(1)}</span>)}
               </div>
            </div>
            <div>
               <div className="text-[10px] font-semibold tracking-[0.06em] text-[#9B9890] uppercase mb-2">FOCUS AREAS</div>
               <div className="flex gap-2">
                 {focusAreas.map((s,i) => <span key={i} className="bg-[#FAEAE6] text-[#C84B2F] text-[11px] font-bold px-2.5 py-1 rounded-md">Q{s.i+1}: {s.s.toFixed(1)}</span>)}
               </div>
            </div>
          </div>


          <div className="grid grid-cols-[1.5fr_1fr] gap-10 mb-8">
             
             {/* Left Col - Dimension Scores */}
             <div>
               <div className="text-[10px] font-bold tracking-[0.08em] text-[#9B9890] uppercase mb-1 border-b border-[#EFEDE8] pb-2 flex justify-between">
                 <span>DIMENSION SCORES</span>
                 <span className="text-[#DDDBD5] tracking-normal font-medium">DELTA VS ORG AVG →</span>
               </div>
               
               <div className="flex flex-col">
                 {team.scores.map((s, i) => {
                    const diff = s - globalAverages[i];
                    const isFocus = focusAreas.some(fa => fa.i === i);
                    const isStrength = strengths.some(st => st.i === i);
                    return (
                      <div key={i} className="flex items-center gap-3 py-3 border-b border-[#EFEDE8] last:border-0">
                        <span className="font-mono text-[10px] text-[#9B9890] w-4 shrink-0">Q{i+1}</span>
                        <div className="text-[11px] text-[#6B6963] flex-1 leading-snug">
                          {SHORT_QUESTIONS[i]}
                          {isFocus && <span className="ml-2 inline-block text-[8px] tracking-wider uppercase font-bold px-1.5 py-0.5 rounded bg-[#FAEAE6] text-[#C84B2F]">Focus</span>}
                          {isStrength && <span className="ml-2 inline-block text-[8px] tracking-wider uppercase font-bold px-1.5 py-0.5 rounded bg-[#EAF4EE] text-[#2D6A4F]">Strength</span>}
                        </div>
                        <div className="w-[60px] shrink-0 h-[6px] bg-[#EFEDE8] rounded-full overflow-hidden">
                           <div className="h-full rounded-full" style={{ width: `${(s/5)*100}%`, backgroundColor: getBarColor(s) }}></div>
                        </div>
                        <span className="text-[12px] font-bold w-6 text-right shrink-0" style={{ color: getBarColor(s) }}>{s.toFixed(1)}</span>
                        <span className="font-mono text-[11px] font-bold w-8 text-right shrink-0" style={{ color: getDeltaColor(diff) }}>{formatDelta(diff)}</span>
                      </div>
                    )
                 })}
               </div>
             </div>

             {/* Right Col - Profile & Notes */}
             <div>
                <div className="text-[10px] font-bold tracking-[0.08em] text-[#9B9890] uppercase mb-4 border-b border-[#EFEDE8] pb-2">TEAM PROFILE</div>
                
                <div className="flex justify-between items-center py-2.5 border-b border-[#EFEDE8] text-[12px]">
                   <span className="text-[#6B6963]">Framework</span>
                   <span className="font-bold text-[#1A1917]">{team.framework}</span>
                </div>
                <div className="flex justify-between items-center py-2.5 border-b border-[#EFEDE8] text-[12px]">
                   <span className="text-[#6B6963]">Focus</span>
                   <span className="font-bold text-[#1A1917]">{team.focus}</span>
                </div>
                <div className="flex justify-between items-center py-2.5 border-b border-[#EFEDE8] text-[12px]">
                   <span className="text-[#6B6963]">Responses</span>
                   <span className="font-bold text-[#1A1917]">{team.n} of team</span>
                </div>
                <div className="flex justify-between items-center py-2.5 border-b border-[#EFEDE8] text-[12px]">
                   <span className="text-[#6B6963]">Rank (of {teams.length})</span>
                   <span className="font-bold text-[#1A1917]">{rank}</span>
                </div>
                <div className="flex justify-between items-center py-2.5 border-b border-[#EFEDE8] text-[12px]">
                   <span className="text-[#6B6963]">Highest Q</span>
                   <span className="font-bold text-[#1A1917]">Q{strengths[0].i+1} — {strengths[0].s.toFixed(1)}</span>
                </div>
                <div className="flex justify-between items-center py-2.5 border-b border-[#EFEDE8] text-[12px]">
                   <span className="text-[#6B6963]">Lowest Q</span>
                   <span className="font-bold text-[#1A1917]">Q{focusAreas[0].i+1} — {focusAreas[0].s.toFixed(1)}</span>
                </div>

                <div className="text-[10px] font-bold tracking-[0.08em] text-[#9B9890] uppercase mt-8 mb-4 border-b border-[#EFEDE8] pb-2">COACH NOTES</div>
                <textarea 
                  className="w-full text-[12px] p-3 border border-[#DDDBD5] rounded-md bg-[#F6F4EF]/50 text-[#1A1917] outline-none focus:border-[#1D4E3F] resize-y min-h-[100px]"
                  placeholder="Add your coaching observations, session notes, or follow-up items here..."
                ></textarea>
             </div>

          </div>

          {/* Coaching Actions */}
          <div className="text-[10px] font-bold tracking-[0.08em] text-[#9B9890] uppercase mb-4 border-b border-[#EFEDE8] pb-2">RECOMMENDED COACHING ACTIONS</div>
          <ul className="list-none m-0 p-0">
             <li className="py-3 border-b border-[#EFEDE8] text-[12px] leading-relaxed flex gap-3 items-start">
               <div className="w-5 h-5 rounded-full bg-[#FAEAE6] text-[#C84B2F] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">1</div>
               <div>
                  <strong className="text-[10px] tracking-wider uppercase text-[#C84B2F] mr-2">URGENT</strong> 
                  Interrupt management is critical (Q2: {team.scores[1].toFixed(1)}). Run a dedicated session to establish WIP limits and explicit interrupt budgets before the next sprint.
               </div>
             </li>
             <li className="py-3 text-[12px] leading-relaxed flex gap-3 items-start">
               <div className="w-5 h-5 rounded-full bg-[#EAF4EE] text-[#2D6A4F] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">2</div>
               <div>
                  <strong className="text-[10px] tracking-wider uppercase text-[#2D6A4F] mr-2">REINFORCE</strong> 
                  Leverage strength in Q4 (Planning matches how work actually flows, score {team.scores[3].toFixed(1)}). Document what's working and share the practice with lower-scoring teams as a peer model.
               </div>
             </li>
          </ul>

        </div>

        {/* Print Footer */}
        <div className="hidden print:flex justify-between items-center px-8 py-4 bg-[#F6F4EF] text-[10px] text-[#9B9890]">
           <span>AgilePulse · Team Agility Assessment · Wave 1</span>
           <span>Confidential coaching document · March 16, 2026</span>
        </div>

      </div>
    </div>
  );
}
