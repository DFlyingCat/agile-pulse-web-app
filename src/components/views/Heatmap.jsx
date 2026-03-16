import React, { useState } from 'react';
import { SHORT_QUESTIONS, QUESTIONS } from '../../utils/dataProcessor';

function getColor(score) {
  if (score < 2.5) return 'bg-[#FCDAD5] text-[#8B2A1A]';
  if (score < 3.0) return 'bg-[#FDE8C8] text-[#7A4F0E]';
  if (score < 3.5) return 'bg-[#FEF3D0] text-[#7A5E10]';
  if (score < 4.0) return 'bg-[#D8EDD5] text-[#235A2A]';
  return 'bg-[#B8DFB5] text-[#1A4A1F]';
}

function getBarColor(score) {
  if (score < 2.5) return '#C84B2F';
  if (score < 3.0) return '#D4832A';
  if (score < 3.5) return '#B07D2A';
  if (score < 4.0) return '#5A9E72';
  return '#2D6A4F';
}

export default function Heatmap({ data }) {
  const [filterFw, setFilterFw] = useState('all');
  const [filterFc, setFilterFc] = useState('all');
  const [sortParam, setSortParam] = useState('overall');
  const [selectedTeam, setSelectedTeam] = useState(null);

  let displayTeams = [...data.teams];
  if (filterFw !== 'all') displayTeams = displayTeams.filter(t => t.framework === filterFw);
  if (filterFc !== 'all') displayTeams = displayTeams.filter(t => t.focus === filterFc);
  
  if (sortParam === 'overall') {
      displayTeams.sort((a,b) => b.overall - a.overall);
  } else {
      displayTeams.sort((a,b) => a.id.localeCompare(b.id));
  }

  const shortQHeaders = ['Q1\nWork arrival','Q2\nInterrupts','Q3\nPO align','Q4\nPlan fit','Q5\nGoals','Q6\nSizing','Q7\nBoard','Q8\nPace','Q9\nDeps','Q10\nOverall eff.','Overall'];

  return (
    <div className="animate-in fade-in duration-500 max-w-[1200px] mx-auto p-7 pt-4 pb-20">
      <div className="mb-6">
        <h1 className="font-serif text-3xl font-normal text-[#1A1917] mb-1">Team health heatmap</h1>
        <p className="text-[13px] text-[#6B6963]">All 34 teams · 10 dimensions · Click any cell for details</p>
      </div>

      <div className="flex flex-wrap gap-2 items-center mb-5">
        <span className="text-[12px] text-[#6B6963] font-medium mr-1">Framework:</span>
        {['all', 'Scrum', 'Kanban'].map(f => (
          <button key={f} onClick={() => setFilterFw(f)} className={`px-3.5 py-1.5 text-[12px] font-sans border rounded-full transition-colors ${filterFw === f ? 'bg-[#1D4E3F] border-[#1D4E3F] text-white' : 'bg-white border-[#DDDBD5] text-[#6B6963] hover:border-[#1D4E3F] hover:text-[#1D4E3F]'}`}>
            {f === 'all' ? 'All' : f}
          </button>
        ))}
        
        <span className="text-[12px] text-[#6B6963] font-medium ml-2 mr-1">Focus:</span>
        {['all', 'Audit', 'Sustainment'].map(f => (
          <button key={f} onClick={() => setFilterFc(f)} className={`px-3.5 py-1.5 text-[12px] font-sans border rounded-full transition-colors ${filterFc === f ? 'bg-[#1D4E3F] border-[#1D4E3F] text-white' : 'bg-white border-[#DDDBD5] text-[#6B6963] hover:border-[#1D4E3F] hover:text-[#1D4E3F]'}`}>
            {f === 'all' ? 'All' : f}
          </button>
        ))}

        <span className="text-[12px] text-[#6B6963] font-medium ml-2 mr-1">Sort:</span>
        {['overall', 'name'].map(f => (
          <button key={f} onClick={() => setSortParam(f)} className={`px-3.5 py-1.5 text-[12px] font-sans border rounded-full transition-colors ${sortParam === f ? 'bg-[#1D4E3F] border-[#1D4E3F] text-white' : 'bg-white border-[#DDDBD5] text-[#6B6963] hover:border-[#1D4E3F] hover:text-[#1D4E3F]'}`}>
            {f === 'overall' ? 'Overall' : 'Name'}
          </button>
        ))}
      </div>

      <div className="bg-white border border-[#DDDBD5] rounded-[16px] p-5">
        <div className="flex flex-wrap gap-3 mb-3">
           <div className="flex items-center gap-1.5 text-[11px] text-[#6B6963]"><span className="w-2.5 h-2.5 rounded-sm bg-[#FCDAD5]"></span>At risk (&lt;2.5)</div>
           <div className="flex items-center gap-1.5 text-[11px] text-[#6B6963]"><span className="w-2.5 h-2.5 rounded-sm bg-[#FDE8C8]"></span>Low (2.5–3.0)</div>
           <div className="flex items-center gap-1.5 text-[11px] text-[#6B6963]"><span className="w-2.5 h-2.5 rounded-sm bg-[#FEF3D0]"></span>Developing (3.0–3.5)</div>
           <div className="flex items-center gap-1.5 text-[11px] text-[#6B6963]"><span className="w-2.5 h-2.5 rounded-sm bg-[#D8EDD5]"></span>Good (3.5–4.0)</div>
           <div className="flex items-center gap-1.5 text-[11px] text-[#6B6963]"><span className="w-2.5 h-2.5 rounded-sm bg-[#B8DFB5]"></span>Strong (&gt;4.0)</div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full border-collapse text-[12px]">
            <thead>
              <tr>
                <th className="text-[10px] font-semibold tracking-[0.05em] text-[#9B9890] uppercase pb-2.5 text-left min-w-[110px]">Team</th>
                {shortQHeaders.map((q, i) => (
                  <th key={i} className="text-[10px] font-semibold tracking-[0.05em] text-[#9B9890] uppercase pb-2.5 text-center align-bottom px-1" style={{ minWidth: '52px', lineHeight: 1.3 }}>
                    {q.split('\n').map((line, j) => <React.Fragment key={j}>{line}<br/></React.Fragment>)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {displayTeams.map(t => (
                <tr key={t.id}>
                  <td className="py-0.5 px-0.5">
                    <span 
                      className="text-left py-1 text-[12px] font-medium text-[#1A1917] pr-2 whitespace-nowrap cursor-pointer hover:underline"
                      onClick={() => setSelectedTeam(t)}
                    >
                      {t.id} <span className={`inline-block text-[9px] font-bold px-1 py-0.5 rounded ml-1 ${t.framework === 'Scrum' ? 'bg-[#E8F0FE] text-[#2C4BAA]' : 'bg-[#F0EAF8] text-[#5B2A8A]'}`}>{t.framework[0]}</span>
                    </span>
                  </td>
                  {t.scores.map((s, i) => (
                    <td key={i} className="p-0.5 text-center">
                      <span 
                        className={`block rounded-md py-1.5 px-1 text-[11px] font-semibold cursor-pointer transition-transform hover:scale-[1.08] ${getColor(s)} shadow-sm inset-ring-black/10`} 
                        title={`Q${i+1}: ${QUESTIONS[i]}\nScore: ${s.toFixed(2)}`}
                        onClick={() => setSelectedTeam(t)}
                      >
                        {s.toFixed(1)}
                      </span>
                    </td>
                  ))}
                  <td className="p-0.5 text-center">
                    <span 
                        className={`block rounded-md py-1.5 px-1 text-[12px] font-bold cursor-pointer transition-transform hover:scale-[1.08] ${getColor(t.overall)} shadow-sm inset-ring-black/10`} 
                        onClick={() => setSelectedTeam(t)}
                      >
                      {t.overall.toFixed(2)}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* TEAM DETAIL MODAL SIMULATION */}
      {selectedTeam && (
        <div className="fixed inset-x-0 bottom-0 bg-white border-t-2 border-[#1D4E3F] shadow-[0_-10px_40px_rgba(0,0,0,0.1)] p-6 pb-8 z-50 animate-in slide-in-from-bottom max-h-[50vh] overflow-y-auto">
           <div className="max-w-[1200px] mx-auto relative">
              <button className="absolute right-0 top-0 text-[20px] text-[#9B9890] hover:text-[#1A1917]" onClick={() => setSelectedTeam(null)}>✕</button>
              
              <div className="mb-4">
                 <h2 className="font-serif text-2xl text-[#1A1917] mb-1">{selectedTeam.id}</h2>
                 <div className="flex gap-2 items-center">
                    <span className={`inline-block text-[10px] font-bold px-1.5 py-0.5 rounded ${selectedTeam.framework === 'Scrum' ? 'bg-[#E8F0FE] text-[#2C4BAA]' : 'bg-[#F0EAF8] text-[#5B2A8A]'}`}>{selectedTeam.framework}</span>
                    <span className={`inline-block text-[10px] font-bold px-1.5 py-0.5 rounded ${selectedTeam.focus === 'Audit' ? 'bg-[#FEF3D0] text-[#7A5E10]' : 'bg-[#E8F4EE] text-[#235A2A]'}`}>{selectedTeam.focus}</span>
                    <span className="text-[12px] text-[#6B6963] ml-1">{selectedTeam.n} responses · Overall: {selectedTeam.overall.toFixed(2)}/5.0</span>
                 </div>
              </div>

              <div className="grid grid-cols-2 gap-8">
                 <div>
                    {selectedTeam.scores.map((s, i) => (
                      <div key={i} className="flex items-center gap-2.5 py-1.5 border-b border-[#DDDBD5] last:border-0">
                        <span className="font-mono text-[11px] text-[#9B9890] w-5 shrink-0">Q{i+1}</span>
                        <span className="text-[12px] text-[#6B6963] flex-1 leading-snug">{SHORT_QUESTIONS[i]}</span>
                        <div className="w-[120px] shrink-0 h-2 bg-[#EFEDE8] rounded-full overflow-hidden">
                           <div className="h-full rounded-full" style={{ width: `${(s/5)*100}%`, backgroundColor: getBarColor(s) }}></div>
                        </div>
                        <span className="text-[13px] font-semibold w-8 text-right shrink-0" style={{ color: getBarColor(s) }}>{s.toFixed(1)}</span>
                      </div>
                    ))}
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div>
                       <div className="text-[11px] font-semibold tracking-[0.07em] text-[#9B9890] uppercase mb-3">Focus areas (lowest)</div>
                       <ul className="list-none p-0 m-0">
                          {selectedTeam.scores.map((s,i) => ({s, i})).sort((a,b)=>a.s-b.s).slice(0,3).map(obj => (
                             <li key={obj.i} className="py-2.5 border-b border-[#DDDBD5] flex gap-2.5 last:border-none">
                                <div className="w-5 h-5 rounded-full bg-[#FAEAE6] text-[#C84B2F] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">{obj.i+1}</div>
                                <div>
                                   <strong className="text-[12px] font-semibold">{SHORT_QUESTIONS[obj.i]}</strong><br/>
                                   <span className="text-[#6B6963] text-[11px]">Score: {obj.s.toFixed(1)}</span>
                                </div>
                             </li>
                          ))}
                       </ul>
                    </div>
                    <div>
                       <div className="text-[11px] font-semibold tracking-[0.07em] text-[#9B9890] uppercase mb-3">Strengths (highest)</div>
                       <ul className="list-none p-0 m-0">
                          {selectedTeam.scores.map((s,i) => ({s, i})).sort((a,b)=>b.s-a.s).slice(0,2).map(obj => (
                             <li key={obj.i} className="py-2.5 border-b border-[#DDDBD5] flex gap-2.5 last:border-none">
                                <div className="w-5 h-5 rounded-full bg-[#E8F2EE] text-[#1D4E3F] text-[10px] font-bold flex items-center justify-center shrink-0 mt-0.5">{obj.i+1}</div>
                                <div>
                                   <strong className="text-[12px] font-semibold">{SHORT_QUESTIONS[obj.i]}</strong><br/>
                                   <span className="text-[#6B6963] text-[11px]">Score: {obj.s.toFixed(1)}</span>
                                </div>
                             </li>
                          ))}
                       </ul>
                    </div>
                 </div>
              </div>

           </div>
        </div>
      )}
    </div>
  );
}
