import React, { useState, useMemo } from 'react';
import { Radar, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend,
  PointElement, LineElement, RadialLinearScale, Filler
} from 'chart.js';
import { QUESTIONS, SHORT_QUESTIONS } from '../../utils/dataProcessor';

ChartJS.register(
  CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend,
  PointElement, LineElement, RadialLinearScale, Filler
);

// Matching the mock colors
const TEAM_COLORS = [
  '#2D6A4F', // Green
  '#B07D2A', // Brown
  '#2C4BAA', // Blue
  '#8B2A6B'  // Purple (approx)
];

const LIGHT_COLORS = [
  'rgba(45, 106, 79, 0.2)',
  'rgba(176, 125, 42, 0.2)',
  'rgba(44, 75, 170, 0.2)',
  'rgba(139, 42, 107, 0.2)'
];

export default function CompareTeams({ data }) {
  const { teams, globalAverages } = data;
  
  const sortedTeams = useMemo(() => {
    return [...teams].sort((a,b) => {
      const numA = parseInt(a.id.replace(/\D/g, ''), 10) || 0;
      const numB = parseInt(b.id.replace(/\D/g, ''), 10) || 0;
      return numA - numB;
    });
  }, [teams]);
  
  // Start with top 4 or whatever default
  const [selectedIds, setSelectedIds] = useState(
    sortedTeams.slice(0, 4).map(t => t.id)
  );

  const toggleTeam = (id) => {
    if (selectedIds.includes(id)) {
      setSelectedIds(prev => prev.filter(x => x !== id));
    } else {
      if (selectedIds.length < 4) {
        setSelectedIds(prev => [...prev, id]);
      }
    }
  };

  const selectedTeams = useMemo(() => {
    return selectedIds.map(id => teams.find(t => t.id === id)).filter(Boolean);
  }, [selectedIds, teams]);

  // Quick picks
  const handleQuickPick = (type) => {
    let picks = [];
    const byScoreAsc = [...teams].sort((a,b) => a.overall - b.overall);
    const byScoreDesc = [...teams].sort((a,b) => b.overall - a.overall);
    
    if (type === 'Lowest 2') {
      picks = byScoreAsc.slice(0, 2).map(t => t.id);
    } else if (type === 'Top 3') {
      picks = byScoreDesc.slice(0, 3).map(t => t.id);
    } else if (type === 'Best vs worst (4)') {
      picks = [byScoreDesc[0].id, byScoreDesc[1].id, byScoreAsc[0].id, byScoreAsc[1].id];
    } else if (type === 'Lowest Scrum') {
      picks = byScoreAsc.filter(t => t.framework === 'Scrum').slice(0, 4).map(t => t.id);
    } else if (type === 'Lowest Kanban') {
      picks = byScoreAsc.filter(t => t.framework === 'Kanban').slice(0, 4).map(t => t.id);
    } else if (type === 'Lowest Sustainment') {
      picks = byScoreAsc.filter(t => t.focus === 'Sustainment').slice(0, 4).map(t => t.id);
    }
    setSelectedIds(picks);
  };

  // Math Helpers
  const formatDelta = (d) => {
    if (d > 0) return `+${d.toFixed(1)}`;
    if (d < 0) return d.toFixed(1);
    return '+0.0';
  };
  
  const getStatusTuple = (score) => {
    if (score < 3.0) return ['s-risk', 'At risk', 'bg-[#FAEAE6] text-[#C84B2F]'];
    if (score < 3.7) return ['s-developing', 'Developing', 'bg-[#FDF3DC] text-[#B07D2A]'];
    return ['s-strong', 'Strong', 'bg-[#EAF4EE] text-[#2D6A4F]'];
  };

  const overallGlobalAvg = globalAverages.reduce((a,b)=>a+b,0) / (globalAverages.filter(s=>s>0).length || 1);

  // Pre-calculate max and min for the selected group per question
  const groupQStats = useMemo(() => {
    const stats = Array(10).fill(null).map(() => ({ max: -1, min: 6 }));
    if (selectedTeams.length === 0) return stats;

    for (let i = 0; i < 10; i++) {
       selectedTeams.forEach(t => {
          const s = t.scores[i];
          if (s > stats[i].max) stats[i].max = s;
          if (s < stats[i].min) stats[i].min = s;
       });
    }
    return stats;
  }, [selectedTeams]);

  // Dimension Gaps calculations
  const dimensionGaps = useMemo(() => {
    if (selectedTeams.length < 1) return [];
    return Array(10).fill(0).map((_, i) => {
       const spread = groupQStats[i].max !== -1 ? groupQStats[i].max - groupQStats[i].min : 0;
       return { i, spread, scores: selectedTeams.map(t => t.scores[i]) };
    }).sort((a,b) => b.spread - a.spread);
  }, [groupQStats, selectedTeams]);

  // Chart Data
  const radarData = {
    labels: ['Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6', 'Q7', 'Q8', 'Q9', 'Q10'],
    datasets: selectedTeams.map((t, idx) => ({
      label: t.id,
      data: t.scores,
      backgroundColor: LIGHT_COLORS[idx],
      borderColor: TEAM_COLORS[idx],
      pointBackgroundColor: TEAM_COLORS[idx],
      pointBorderColor: '#fff',
      pointHoverBackgroundColor: '#fff',
      pointHoverBorderColor: TEAM_COLORS[idx],
      borderWidth: 2,
    }))
  };

  const radarOptions = {
    scales: {
      r: {
        angleLines: { display: true, color: '#EFEDE8' },
        grid: { color: '#EFEDE8' },
        pointLabels: { font: { size: 10 }, color: '#9B9890' },
        ticks: { min: 1, max: 5, stepSize: 1, display: false }
      }
    },
    plugins: { legend: { display: false } },
    maintainAspectRatio: false
  };

  const barData = {
    labels: ['Q1', 'Q2', 'Q3', 'Q4', 'Q5', 'Q6', 'Q7', 'Q8', 'Q9', 'Q10'],
    datasets: selectedTeams.map((t, idx) => ({
      label: t.id,
      data: t.scores,
      backgroundColor: TEAM_COLORS[idx],
      borderRadius: 4
    }))
  };

  const barOptions = {
    scales: {
      y: { min: 1, max: 5, ticks: { stepSize: 1, font: { size: 10 }, color: '#9B9890' }, grid: { color: '#EFEDE8' } },
      x: { ticks: { font: { size: 10 }, color: '#6B6963' }, grid: { display: false } }
    },
    plugins: { legend: { display: false } },
    maintainAspectRatio: false
  };

  // Coaching Takeaways Generation
  const generateTakeaways = () => {
    if (selectedTeams.length < 2) return null;
    
    // Top Divergence Takeaway
    const topGap = dimensionGaps[0];
    const topGapQIndex = topGap.i;
    const highestTeamIdx = selectedTeams.findIndex(t => t.scores[topGapQIndex] === groupQStats[topGapQIndex].max);
    const lowestTeamIdx = selectedTeams.findIndex(t => t.scores[topGapQIndex] === groupQStats[topGapQIndex].min);
    
    const highestTeam = selectedTeams[highestTeamIdx];
    const lowestTeam = selectedTeams[lowestTeamIdx];

    // Demographic pattern takeaway (Example: Scrum vs Kanban within selection)
    const scrumTeams = selectedTeams.filter(t => t.framework === 'Scrum');
    const sustainTeams = selectedTeams.filter(t => t.focus === 'Sustainment');
    let demoTakeaway = null;

    if (scrumTeams.length > 0 && scrumTeams.length < selectedTeams.length) {
       const scrumAvg = scrumTeams.reduce((a,b)=>a+b.overall, 0) / scrumTeams.length;
       const otherAvg = selectedTeams.filter(t => t.framework !== 'Scrum').reduce((a,b)=>a+b.overall, 0) / (selectedTeams.length - scrumTeams.length);
       if (Math.abs(scrumAvg - otherAvg) > 0.1) {
          const higher = scrumAvg > otherAvg ? 'Scrum' : 'Other';
          const hiScore = Math.max(scrumAvg, otherAvg);
          const loScore = Math.min(scrumAvg, otherAvg);
          demoTakeaway = `Within this selection, **${higher}** teams score higher on average (${hiScore.toFixed(2)} vs ${loScore.toFixed(2)}). Review whether framework choice is contributing to the performance gap.`;
       }
    }
    
    // Fallback if no framework gap
    if (!demoTakeaway) {
       demoTakeaway = `Consistency across frameworks is relatively stable in this selection. Focus interventions on the specific dimension gaps labeled "High" divergence.`;
    }

    return (
      <div className="flex flex-col gap-3">
         <div className="bg-[#FDF3DC] p-4 rounded-[12px] flex items-start gap-4 text-[13px] text-[#1A1917] leading-relaxed border border-[#E9CCA4]">
            <div className="w-6 h-6 rounded-full bg-[#D4832A]/20 text-[#D4832A] flex shrink-0 items-center justify-center font-bold">1</div>
            <div>
               Largest divergence is on <strong>Q{topGapQIndex+1} — {SHORT_QUESTIONS[topGapQIndex]}</strong> (gap of {topGap.spread.toFixed(1)}). {highestTeam.id} ({highestTeam.scores[topGapQIndex].toFixed(1)}) could act as a peer model for {lowestTeam.id} ({lowestTeam.scores[topGapQIndex].toFixed(1)}).
            </div>
         </div>
         <div className="bg-[#EAF4EE] p-4 rounded-[12px] flex items-start gap-4 text-[13px] text-[#1A1917] leading-relaxed border border-[#A7D1C0]">
            <div className="w-6 h-6 rounded-full bg-[#2D6A4F]/20 text-[#2D6A4F] flex shrink-0 items-center justify-center font-bold">2</div>
            <div dangerouslySetInnerHTML={{ __html: demoTakeaway.replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')}}></div>
         </div>
      </div>
    );
  };

  return (
    <div className="animate-in fade-in duration-500 max-w-[1200px] mx-auto p-7 pt-4 pb-24">
      
      <div className="mb-6">
        <h1 className="font-serif text-[32px] text-[#1A1917] font-normal leading-tight mx-0 mb-1">Team comparison</h1>
        <p className="text-[13px] text-[#6B6963] mx-0">Select 2-4 teams · radar overlay · dimension gaps · coaching takeaways</p>
      </div>

      {/* SELECTION WIDGET */}
      <div className="bg-white border border-[#DDDBD5] rounded-[16px] p-6 shadow-xs mb-6 mx-0">
         <div className="flex justify-between items-center mb-5">
            <div className="text-[11px] font-semibold tracking-[0.07em] text-[#9B9890] uppercase">Select teams (up to 4)</div>
            <button 
               onClick={() => setSelectedIds([])}
               className="text-[11px] px-3 py-1 bg-white border border-[#F1998E] text-[#C84B2F] rounded-full hover:bg-[#FAEAE6] transition-colors"
            >
               ✕ Clear all
            </button>
         </div>

         <div className="flex flex-wrap gap-2.5 mb-6 max-h-[160px] overflow-y-auto pr-2 pb-1">
            {sortedTeams.map(t => {
               const isSelected = selectedIds.includes(t.id);
               const idx = selectedIds.indexOf(t.id);
               const isMaxed = selectedIds.length >= 4 && !isSelected;
               const statusObj = getStatusTuple(t.overall);
               
               return (
                 <button
                   key={t.id}
                   disabled={isMaxed}
                   onClick={() => toggleTeam(t.id)}
                   className={`flex items-center gap-2 px-3 py-1.5 rounded-md border text-[12px] transition-all
                     ${isSelected ? 'text-white' : 'bg-white text-[#6B6963] hover:border-[#1D4E3F]'}
                     ${isMaxed ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}
                   `}
                   style={{
                     backgroundColor: isSelected ? TEAM_COLORS[idx] : undefined,
                     borderColor: isSelected ? TEAM_COLORS[idx] : '#DDDBD5'
                   }}
                 >
                   <div className={`w-3 h-3 rounded-sm border ${isSelected ? 'border-white/40 bg-white/20' : 'border-[#DDDBD5] bg-white'} flex items-center justify-center`}>
                      {isSelected && <div className="w-1.5 h-1.5 bg-white rounded-sm"></div>}
                   </div>
                   <span className={isSelected ? 'font-medium' : ''}>{t.id}</span>
                   <span className={`text-[10px] font-bold px-1 rounded ${isSelected ? 'bg-white/20 text-white' : (t.framework === 'Scrum' ? 'bg-[#E8F0FE] text-[#2C4BAA]' : 'bg-[#F0EAF8] text-[#5B2A8A]')}`}>
                     {t.framework.charAt(0)}
                   </span>
                   <span className={`text-[11px] font-medium ${isSelected ? 'text-white/80' : 'text-[#6B6963]'}`}>
                     {t.overall.toFixed(1)}
                   </span>
                   {!isSelected && statusObj[0] === 's-risk' && <span className="text-[#C84B2F] text-[10px]">▲</span>}
                   {!isSelected && statusObj[0] === 's-developing' && <span className="text-[#B07D2A] text-[10px]">▲</span>}
                 </button>
               )
            })}
         </div>

         <div className="flex items-center gap-2 border-t border-[#EFEDE8] pt-4">
            <span className="text-[12px] text-[#6B6963] font-medium mr-2">Quick picks:</span>
            {['Lowest 2', 'Top 3', 'Best vs worst (4)', 'Lowest Scrum', 'Lowest Kanban', 'Lowest Sustainment'].map(qp => (
              <button 
                 key={qp} 
                 onClick={() => handleQuickPick(qp)}
                 className="px-3 py-1 bg-white border border-[#DDDBD5] rounded-full text-[11px] text-[#6B6963] hover:border-[#9B9890] transition-colors"
              >
                {qp}
              </button>
            ))}
         </div>
      </div>


      {/* COLUMNS */}
      <div className="grid grid-cols-4 gap-4 mb-6 mx-0 min-h-[500px]">
         {selectedIds.map((id, colIdx) => {
            const team = teams.find(t => t.id === id);
            if (!team) return null;
            const vsOrgDelta = team.overall - overallGlobalAvg;
            const status = getStatusTuple(team.overall);
            const tColor = TEAM_COLORS[colIdx];

            return (
              <div key={team.id} className="bg-white border rounded-[16px] p-5 shadow-xs relative overflow-hidden" style={{ borderColor: '#DDDBD5' }}>
                 {/* Top thick border line colored by index */}
                 <div className="absolute top-0 left-0 right-0 h-[4px]" style={{ backgroundColor: tColor }}></div>
                 
                 <div className="flex justify-between items-start mb-2 mt-1">
                    <div>
                       <h3 className="font-serif text-[22px] font-bold text-[#1A1917] leading-none mb-2">{team.id}</h3>
                       <div className="flex gap-1">
                         <span className={`inline-block text-[9px] font-bold px-1.5 py-0.5 rounded ${team.framework === 'Scrum' ? 'bg-[#E8F0FE] text-[#2C4BAA]' : 'bg-[#F0EAF8] text-[#5B2A8A]'}`}>{team.framework}</span>
                         <span className={`inline-block text-[9px] font-bold px-1.5 py-0.5 rounded ${team.focus === 'Audit' ? 'bg-[#FEF3D0] text-[#7A5E10]' : 'bg-[#E8F4EE] text-[#235A2A]'}`}>{team.focus}</span>
                       </div>
                    </div>
                    <div className="text-right">
                       <div className="font-serif text-[28px] leading-none mb-1 text-[#1A1917]" style={{ color: tColor }}>{team.overall.toFixed(2)}</div>
                       <div className="text-[10px] text-[#9B9890]">/ 5.0</div>
                    </div>
                 </div>
                 
                 <div className="text-[10px] text-[#6B6963] mb-4">{team.n} responses</div>
                 
                 <div className="flex justify-between items-center mb-6 pb-4 border-b border-[#EFEDE8]">
                    <span className={`inline-block text-[10px] font-bold px-2 py-0.5 rounded-full ${status[2]}`}>{status[1]}</span>
                    <span className="text-[11px] font-bold" style={{ color: vsOrgDelta < 0 ? '#C84B2F' : '#2D6A4F' }}>
                      {formatDelta(vsOrgDelta)} vs org avg
                    </span>
                 </div>

                 {/* 10 Scores */}
                 <div className="space-y-4">
                    {team.scores.map((s, i) => {
                       const maxScore = groupQStats[i].max;
                       const minScore = groupQStats[i].min;
                       const isBest = s === maxScore;
                       const isWorst = s === minScore;
                       
                       // Only show arrows if there's actually a divergence (max !== min)
                       const showBest = isBest && (maxScore !== minScore);
                       const showWorst = isWorst && (maxScore !== minScore);
                       const gDelta = s - globalAverages[i];

                       return (
                         <div key={i} className="flex items-center gap-2">
                            <span className="text-[10px] text-[#9B9890] font-mono shrink-0 w-[18px]">Q{i+1}</span>
                            <div className="flex-1 h-[6px] bg-[#EFEDE8] rounded-full overflow-hidden shrink-0 max-w-[80px]">
                               <div className="h-full rounded-full" style={{ width: `${(s/5)*100}%`, backgroundColor: tColor }}></div>
                            </div>
                            <span className="text-[11px] font-bold w-[22px] text-right shrink-0" style={{ color: tColor }}>{s.toFixed(1)}</span>
                            
                            <div className="w-[12px] flex justify-center shrink-0">
                               {showBest && <span className="text-[10px] text-[#2D6A4F]">▲</span>}
                               {showWorst && <span className="text-[10px] text-[#C84B2F]">▼</span>}
                            </div>
                            
                            <span className="text-[10px] font-mono w-[28px] text-right shrink-0" style={{ color: gDelta < 0 ? '#C84B2F' : '#6B6963' }}>
                              {formatDelta(gDelta)}
                            </span>
                         </div>
                       )
                    })}
                 </div>

                 <div className="text-[9px] text-[#9B9890] mt-5 pt-3 border-t border-[#EFEDE8] text-center">
                    ▲ / ▼ best/worst in selection · delta vs org average
                 </div>

              </div>
            )
         })}
         
         {/* Blank placeholders if less than 4 */}
         {Array(4 - selectedIds.length).fill(0).map((_, i) => (
            <div key={`blank-${i}`} className="bg-[#EFEDE8]/30 border border-[#DDDBD5] border-dashed rounded-[16px] flex items-center justify-center p-5">
               <span className="text-[13px] text-[#9B9890]">Select up to {4 - selectedIds.length} more teams</span>
            </div>
         ))}
      </div>


      {/* CHARTS ROW */}
      <div className="grid grid-cols-2 gap-4 mb-6 mx-0">
          <div className="bg-white border border-[#DDDBD5] rounded-[16px] p-6 shadow-xs">
             <div className="text-[11px] font-semibold tracking-[0.07em] text-[#9B9890] uppercase mb-4">Radar Overlay</div>
             
             <div className="flex items-center gap-4 mb-6 flex-wrap">
                {selectedTeams.map((t, idx) => (
                   <div key={t.id} className="flex items-center gap-1.5 text-[12px] text-[#6B6963]">
                      <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: TEAM_COLORS[idx] }}></div>
                      {t.id}
                   </div>
                ))}
             </div>

             <div className="h-[280px] w-full">
                {selectedTeams.length > 0 ? (
                   <Radar data={radarData} options={radarOptions} />
                ) : (
                   <div className="h-full flex items-center justify-center text-[#9B9890] text-[13px]">No teams selected</div>
                )}
             </div>
          </div>

          <div className="bg-white border border-[#DDDBD5] rounded-[16px] p-6 shadow-xs">
             <div className="text-[11px] font-semibold tracking-[0.07em] text-[#9B9890] uppercase mb-4">Bar Chart — All Dimensions</div>
             
             <div className="flex items-center gap-4 mb-6 flex-wrap">
                {selectedTeams.map((t, idx) => (
                   <div key={t.id} className="flex items-center gap-1.5 text-[12px] text-[#6B6963]">
                      <div className="w-3 h-3 rounded-sm" style={{ backgroundColor: TEAM_COLORS[idx] }}></div>
                      {t.id}
                   </div>
                ))}
             </div>

             <div className="h-[280px] w-full">
                {selectedTeams.length > 0 ? (
                   <Bar data={barData} options={barOptions} />
                ) : (
                   <div className="h-full flex items-center justify-center text-[#9B9890] text-[13px]">No teams selected</div>
                )}
             </div>
          </div>
      </div>

      {/* FOOTER ROW: DIMENSION GAPS & TAKEAWAYS */}
      <div className="grid grid-cols-[1.2fr_1fr] gap-4 mx-0">
         <div className="bg-white border border-[#DDDBD5] rounded-[16px] p-6 shadow-xs">
             <div className="text-[11px] font-semibold tracking-[0.07em] text-[#9B9890] uppercase mb-2">Dimension Gaps — Sorted Largest First</div>
             <p className="text-[11px] text-[#9B9890] mb-6">Δ = spread between highest and lowest score in selection</p>

             <div className="flex flex-col">
                {selectedTeams.length > 0 ? dimensionGaps.map((gapObj) => {
                   const spreadText = `Δ ${gapObj.spread.toFixed(1)}`;
                   const badgeType = gapObj.spread >= 0.8 ? 'High' : (gapObj.spread >= 0.4 ? 'Mid' : 'Low');
                   const badgeColor = badgeType === 'High' ? 'text-[#C84B2F]' : (badgeType === 'Mid' ? 'text-[#B07D2A]' : 'text-[#9B9890]');

                   return (
                     <div key={gapObj.i} className="flex items-center gap-3 py-3 border-b border-[#EFEDE8]/60 last:border-0 hover:bg-[#F6F4EF] transition-colors -mx-2 px-2 rounded-md">
                        <span className="font-mono text-[11px] text-[#9B9890] w-6 shrink-0">Q{gapObj.i+1}</span>
                        <div className="text-[12px] text-[#6B6963] flex-1 leading-snug pr-4">{SHORT_QUESTIONS[gapObj.i]}</div>
                        
                        <div className="flex items-center gap-1.5 shrink-0 w-[120px] justify-end">
                          {gapObj.scores.map((s, idx) => (
                             <div key={idx} className="w-6 h-5 rounded-sm flex items-center justify-center text-[10px] font-bold text-white shadow-sm" style={{ backgroundColor: TEAM_COLORS[idx] }}>
                               {s.toFixed(1)}
                             </div>
                          ))}
                        </div>

                        <div className="w-[60px] flex items-center justify-end gap-1.5 shrink-0">
                           <span className="text-[11px] font-bold text-[#1A1917]">{spreadText}</span>
                           <span className={`text-[9px] font-medium ${badgeColor}`}>{badgeType}</span>
                        </div>
                     </div>
                   );
                }) : (
                   <div className="text-[#9B9890] text-[13px] py-4 text-center">No dimension data</div>
                )}
             </div>
         </div>

         <div className="bg-white border text-left border-[#DDDBD5] rounded-[16px] p-6 shadow-xs">
             <div className="text-[11px] font-semibold tracking-[0.07em] text-[#9B9890] uppercase mb-6">Coaching Takeaways</div>
             {generateTakeaways() || (
                <div className="text-[#9B9890] text-[13px] text-center">Select at least 2 teams to generate takeaways.</div>
             )}
         </div>
      </div>

    </div>
  );
}
