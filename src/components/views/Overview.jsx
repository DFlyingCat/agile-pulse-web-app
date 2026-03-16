import React, { useState } from 'react';
import { Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend
} from 'chart.js';
import { SHORT_QUESTIONS } from '../../utils/dataProcessor';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

function getBarColor(score) {
  if (score < 2.5) return '#C84B2F';
  if (score < 3.0) return '#D4832A';
  if (score < 3.5) return '#B07D2A';
  if (score < 4.0) return '#5A9E72';
  return '#2D6A4F';
}

function getStatusTuple(score) {
  if (score < 3.0) return ['s-risk', 'At risk', 'bg-[#FAEAE6] text-[#C84B2F]'];
  if (score < 3.7) return ['s-developing', 'Developing', 'bg-[#FDF3DC] text-[#B07D2A]'];
  return ['s-strong', 'Strong', 'bg-[#EAF4EE] text-[#2D6A4F]'];
}

export default function Overview({ data }) {
  const { stats, distribution, teams, frameworkAvgs } = data;
  const [selectedTeam, setSelectedTeam] = useState(null);

  const sortedTeams = [...teams].sort((a,b) => b.overall - a.overall);

  const chartData = {
    labels: ['Scrum', 'Kanban', 'Audit', 'Sustainment'],
    datasets: [{
      data: [
         frameworkAvgs.Scrum.reduce((a,b)=>a+b,0)/10 || 0,
         frameworkAvgs.Kanban.reduce((a,b)=>a+b,0)/10 || 0,
         frameworkAvgs.Audit.reduce((a,b)=>a+b,0)/10 || 0,
         frameworkAvgs.Sustainment.reduce((a,b)=>a+b,0)/10 || 0
      ],
      backgroundColor: ['rgba(29,78,63,0.8)','rgba(176,125,42,0.8)','rgba(200,75,47,0.7)','rgba(91,158,114,0.8)'],
      borderRadius: 6
    }]
  };

  const chartOptions = {
    responsive: true,
    maintainAspectRatio: false,
    scales: {
      y: { min: 2.5, max: 4.5, ticks: { font: { size: 10 }, color: '#9B9890' }, grid: { color: '#DDDBD5' } },
      x: { ticks: { font: { size: 11 }, color: '#6B6963' }, grid: { display: false } }
    },
    plugins: { legend: { display: false } }
  };

  return (
    <div className="animate-in fade-in duration-500 max-w-[1200px] mx-auto p-7 pt-4 pb-24">
      <div className="mb-6">
        <h1 className="font-serif text-3xl font-normal text-[#1A1917] mb-1">Team Agility Assessment</h1>
        <p className="text-[13px] text-[#6B6963]">Overview · {stats.totalTeams} teams assessed · Scrum & Kanban · Audit & Sustainment</p>
      </div>

      {/* METRICS ROW */}
      <div className="grid grid-cols-4 gap-3 mb-6">
        <div className="bg-white border border-[#DDDBD5] rounded-[16px] p-4.5 shadow-xs">
          <div className="text-[11px] font-semibold tracking-[0.07em] text-[#9B9890] uppercase mb-1.5">Overall score</div>
          <div className="font-serif text-[30px] font-normal leading-none mb-1 text-[#1A1917]">{stats.overallScore.toFixed(2)}</div>
          <div className="text-[12px] text-[#6B6963] mb-1">out of 5.0</div>
          <span className={`inline-block text-[11px] font-semibold px-2 py-0.5 rounded-full mt-1 ${getStatusTuple(stats.overallScore)[2]}`}>
            {getStatusTuple(stats.overallScore)[1]}
          </span>
        </div>
        <div className="bg-white border border-[#DDDBD5] rounded-[16px] p-4.5 shadow-xs">
          <div className="text-[11px] font-semibold tracking-[0.07em] text-[#9B9890] uppercase mb-1.5">Total responses</div>
          <div className="font-serif text-[30px] font-normal leading-none mb-1 text-[#1A1917]">{stats.totalResponses}</div>
          <div className="text-[12px] text-[#6B6963] mb-1">across {stats.totalTeams} teams</div>
        </div>
        <div className="bg-white border border-[#DDDBD5] rounded-[16px] p-4.5 shadow-xs">
          <div className="text-[11px] font-semibold tracking-[0.07em] text-[#9B9890] uppercase mb-1.5">Teams at risk</div>
          <div className="font-serif text-[30px] font-normal leading-none mb-1 text-[#1A1917]">{stats.teamsAtRisk}</div>
          <div className="text-[12px] text-[#6B6963] mb-1">score below 3.0</div>
          <span className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded-full mt-1 bg-[#FAEAE6] text-[#C84B2F]">
            Need attention
          </span>
        </div>
        <div className="bg-white border border-[#DDDBD5] rounded-[16px] p-4.5 shadow-xs">
          <div className="text-[11px] font-semibold tracking-[0.07em] text-[#9B9890] uppercase mb-1.5">Lowest dimension</div>
          <div className="font-serif text-[24px] font-normal leading-none mb-1 text-[#1A1917] mt-1 line-clamp-1" title={`Q${stats.lowestDimensionIndex+1}`}>Q{stats.lowestDimensionIndex+1}</div>
          <div className="text-[12px] text-[#6B6963] mb-1">Avg {stats.lowestDimension.toFixed(2)}</div>
          <span className="inline-block text-[11px] font-semibold px-2 py-0.5 rounded-full mt-1 bg-[#FAEAE6] text-[#C84B2F]">
            Critical Focus
          </span>
        </div>
      </div>

      {/* GRID */}
      <div className="grid grid-cols-[1.5fr_1fr] gap-4 mb-4">
        
        {/* TEAM RANKINGS */}
        <div className="bg-white border border-[#DDDBD5] rounded-[16px] p-5 shadow-xs">
          <div className="text-[11px] font-semibold tracking-[0.07em] text-[#9B9890] uppercase mb-4">Team rankings (click to expand)</div>
          <div className="max-h-[540px] overflow-y-auto pr-2">
            {sortedTeams.map((t, i) => (
              <div 
                key={t.id} 
                className={`flex items-center gap-2.5 py-2 border-b border-[#DDDBD5] hover:bg-[#EFEDE8] hover:px-2 hover:-mx-2 rounded-lg transition-all cursor-pointer ${selectedTeam?.id === t.id ? 'bg-[#EFEDE8] px-2 -mx-2 border-transparent' : ''}`}
                onClick={() => setSelectedTeam(t)}
              >
                 <span className="font-mono text-[11px] text-[#9B9890] w-5 shrink-0">{i+1}</span>
                 <span className="flex-1 text-[13px] font-medium text-[#1A1917]">
                    {t.id}
                    <span className={`inline-block text-[10px] font-bold px-1.5 py-0.5 rounded ml-1.5 ${t.framework === 'Scrum' ? 'bg-[#E8F0FE] text-[#2C4BAA]' : 'bg-[#F0EAF8] text-[#5B2A8A]'}`}>{t.framework}</span>
                 </span>
                 <div className="w-[90px] h-1.5 bg-white border border-[#DDDBD5] rounded-full overflow-hidden shrink-0">
                    <div className="h-full rounded-full transition-all duration-500" style={{ width: `${(t.overall/5)*100}%`, backgroundColor: getBarColor(t.overall) }}></div>
                 </div>
                 <span className="text-[13px] font-bold w-10 text-right shrink-0" style={{ color: getBarColor(t.overall) }}>{t.overall.toFixed(2)}</span>
                 <div className="w-[72px] flex justify-end shrink-0">
                   <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full ${getStatusTuple(t.overall)[2]}`}>
                      {getStatusTuple(t.overall)[1]}
                   </span>
                 </div>
              </div>
            ))}
          </div>
        </div>

        {/* CHARTS */}
        <div className="flex flex-col gap-4">
          <div className="bg-white border border-[#DDDBD5] rounded-[16px] p-5 shadow-xs">
            <div className="text-[11px] font-semibold tracking-[0.07em] text-[#9B9890] uppercase mb-4">Score distribution — all responses</div>
            <div>
              {distribution.map(d => (
                <div key={d.star} className="flex items-center gap-2 mb-1.5 text-[12px]">
                   <span className="w-10 text-[#6B6963] font-mono text-[11px]">{d.star} ★</span>
                   <div className="flex-1 h-[18px] bg-[#EFEDE8] rounded overflow-hidden">
                      <div className="h-full rounded transition-all duration-500" style={{
                         width: `${d.percentage}%`, 
                         backgroundColor: d.star >= 4 ? '#5A9E72' : d.star === 3 ? '#B07D2A' : d.star === 2 ? '#C84B2F' : '#8B2A1A' 
                      }}></div>
                   </div>
                   <span className="w-14 text-right text-[#6B6963] text-[11px]">{d.count} ({Math.round(d.percentage)}%)</span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="bg-white border border-[#DDDBD5] rounded-[16px] p-5 shadow-xs">
             <div className="text-[11px] font-semibold tracking-[0.07em] text-[#9B9890] uppercase mb-4">Framework vs Focus comparison</div>
             <div className="h-[170px] relative w-full">
                <Bar data={chartData} options={chartOptions} />
             </div>
          </div>
        </div>

      </div>

      {/* TEAM DETAIL MODAL */}
      {selectedTeam && (
        <div className="animate-in slide-in-from-bottom duration-300 mt-2 bg-white border-2 border-[#1D4E3F] rounded-[16px] p-6 shadow-md relative">
           <button className="absolute right-5 top-5 text-[20px] text-[#9B9890] hover:text-[#1A1917] transition-colors" onClick={() => setSelectedTeam(null)}>✕</button>
           
           <div className="mb-6">
              <h2 className="font-serif text-2xl text-[#1A1917] mb-2">{selectedTeam.id}</h2>
              <div className="flex gap-2 items-center">
                 <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded ${selectedTeam.framework === 'Scrum' ? 'bg-[#E8F0FE] text-[#2C4BAA]' : 'bg-[#F0EAF8] text-[#5B2A8A]'}`}>{selectedTeam.framework}</span>
                 <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded ${selectedTeam.focus === 'Audit' ? 'bg-[#FEF3D0] text-[#7A5E10]' : 'bg-[#E8F4EE] text-[#235A2A]'}`}>{selectedTeam.focus}</span>
                 <span className="text-[12px] text-[#6B6963] ml-1">{selectedTeam.n} responses · Overall: {selectedTeam.overall.toFixed(2)}/5.0</span>
                 <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded ml-1 ${getStatusTuple(selectedTeam.overall)[2]}`}>
                    {getStatusTuple(selectedTeam.overall)[1]}
                 </span>
              </div>
           </div>

           <div className="mb-8">
              {selectedTeam.scores.map((s, i) => (
                <div key={i} className="flex items-center gap-3 py-2.5 border-b border-[#DDDBD5]/60 last:border-0 group hover:bg-[#F6F4EF] -mx-4 px-4 rounded-lg transition-colors">
                  <span className="font-mono text-[11px] text-[#9B9890] w-6 shrink-0">Q{i+1}</span>
                  <span className="text-[13px] text-[#6B6963] flex-1 leading-snug">{SHORT_QUESTIONS[i]}</span>
                  <div className="w-[140px] shrink-0 h-[7px] bg-[#EFEDE8] rounded-full overflow-hidden">
                     <div className="h-full rounded-full transition-all duration-700 ease-out" style={{ width: `${(s/5)*100}%`, backgroundColor: getBarColor(s) }}></div>
                  </div>
                  <span className="text-[13px] font-bold w-8 text-right shrink-0" style={{ color: getBarColor(s) }}>{s.toFixed(1)}</span>
                </div>
              ))}
           </div>

           <div className="grid grid-cols-2 gap-8">
              <div>
                 <div className="text-[11px] font-semibold tracking-[0.07em] text-[#9B9890] uppercase mb-4">Focus areas (lowest scores)</div>
                 <div className="flex flex-col gap-0 border-t border-[#DDDBD5]/60">
                    {selectedTeam.scores.map((s,i) => ({s, i})).sort((a,b)=>a.s-b.s).slice(0,3).map((obj, idx) => (
                       <div key={obj.i} className={`py-3 flex gap-3 ${idx < 2 ? 'border-b border-[#DDDBD5]/60' : ''}`}>
                          <div className="w-6 h-6 rounded-full bg-[#FAEAE6] text-[#C84B2F] text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">{obj.i+1}</div>
                          <div>
                             <strong className="text-[13px] font-semibold text-[#1A1917] block mb-0.5">{SHORT_QUESTIONS[obj.i]}</strong>
                             <span className="text-[#6B6963] text-[12px]">Score: {obj.s.toFixed(1)} · {obj.s < 3.0 ? 'At risk' : 'Needs attention'}</span>
                          </div>
                       </div>
                    ))}
                 </div>
              </div>
              <div>
                 <div className="text-[11px] font-semibold tracking-[0.07em] text-[#9B9890] uppercase mb-4">Strengths (highest scores)</div>
                 <div className="flex flex-col gap-0 border-t border-[#DDDBD5]/60">
                    {selectedTeam.scores.map((s,i) => ({s, i})).sort((a,b)=>b.s-a.s).slice(0,2).map((obj, idx) => (
                       <div key={obj.i} className={`py-3 flex gap-3 ${idx < 1 ? 'border-b border-[#DDDBD5]/60' : ''}`}>
                          <div className="w-6 h-6 rounded-full bg-[#EAF4EE] text-[#2D6A4F] text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">{obj.i+1}</div>
                          <div>
                             <strong className="text-[13px] font-semibold text-[#1A1917] block mb-0.5">{SHORT_QUESTIONS[obj.i]}</strong>
                             <span className="text-[#6B6963] text-[12px]">Score: {obj.s.toFixed(1)}</span>
                          </div>
                       </div>
                    ))}
                 </div>
              </div>
           </div>

        </div>
      )}
    </div>
  );
}
