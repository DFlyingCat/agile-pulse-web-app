import React, { useState, useEffect, useRef } from 'react';
import { Radar, Bar } from 'react-chartjs-2';
import {
  Chart as ChartJS, RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend
} from 'chart.js';
import { SHORT_QUESTIONS, QUESTIONS } from '../../utils/dataProcessor';

ChartJS.register(RadialLinearScale, PointElement, LineElement, Filler, Tooltip, Legend);

function getBarColor(score) {
  if (score < 2.5) return '#C84B2F';
  if (score < 3.0) return '#D4832A';
  if (score < 3.5) return '#B07D2A';
  if (score < 4.0) return '#5A9E72';
  return '#2D6A4F';
}

export default function QuestionsView({ data }) {
  const [filter, setFilter] = useState('all');
  const [scores, setScores] = useState([]);

  useEffect(() => {
    if (filter === 'all') setScores(data.globalAverages);
    else if (filter === 'Scrum') setScores(data.frameworkAvgs.Scrum);
    else if (filter === 'Kanban') setScores(data.frameworkAvgs.Kanban);
    else if (filter === 'Audit') setScores(data.frameworkAvgs.Audit);
    else if (filter === 'Sustainment') setScores(data.frameworkAvgs.Sustainment);
  }, [filter, data]);

  const radarData = {
    labels: SHORT_QUESTIONS.map((_,i) => `Q${i+1}`),
    datasets: [{
      label: 'Score',
      data: scores,
      backgroundColor: 'rgba(29,78,63,0.12)',
      borderColor: '#1D4E3F',
      borderWidth: 2,
      pointBackgroundColor: '#1D4E3F',
      pointRadius: 3,
    }]
  };

  const radarOptions = {
    responsive: true, maintainAspectRatio: false,
    scales: {
      r: { 
        min: 1, max: 5, 
        ticks: { stepSize: 1, font: { size: 10 }, color: '#9B9890' }, 
        grid: { color: '#DDDBD5' }, 
        angleLines: { color: '#DDDBD5' }, 
        pointLabels: { font: { size: 11 }, color: '#6B6963' } 
      }
    },
    plugins: { legend: { display: false } }
  };

  const fwData = {
    labels: SHORT_QUESTIONS.map((_,i) => `Q${i+1}`),
    datasets: [
      { label: 'Scrum', data: data.frameworkAvgs.Scrum, backgroundColor: 'rgba(29,78,63,0.75)', borderRadius: 4 },
      { label: 'Kanban', data: data.frameworkAvgs.Kanban, backgroundColor: 'rgba(176,125,42,0.75)', borderRadius: 4 }
    ]
  };

  const fwOptions = {
    responsive: true, maintainAspectRatio: false,
    scales: {
      y: { min: 1, max: 5, ticks: { font: { size: 11 }, color: '#9B9890' }, grid: { color: '#DDDBD5' } },
      x: { ticks: { font: { size: 11 }, color: '#6B6963' }, grid: { display: false } }
    },
    plugins: { legend: { display: true, labels: { boxWidth: 10, padding: 16, font: { size: 11 }, color: '#6B6963' } } }
  };

  return (
    <div className="animate-in fade-in duration-500 max-w-[1200px] mx-auto p-7 pt-4">
      <div className="mb-6">
        <h1 className="font-serif text-3xl font-normal text-[#1A1917] mb-1">Question-by-question analysis</h1>
        <p className="text-[13px] text-[#6B6963]">All 10 Likert questions · Scored 1–5 · Filter by framework or team focus</p>
      </div>

      <div className="flex flex-wrap gap-2 items-center mb-5">
        <span className="text-[12px] text-[#6B6963] font-medium mr-1">Show:</span>
        {['all', 'Scrum', 'Kanban', 'Audit', 'Sustainment'].map(f => (
          <button 
            key={f} 
            onClick={() => setFilter(f)}
            className={`px-3.5 py-1.5 text-[12px] font-sans border rounded-full transition-colors ${filter === f ? 'bg-[#1D4E3F] border-[#1D4E3F] text-white' : 'bg-white border-[#DDDBD5] text-[#6B6963] hover:border-[#1D4E3F] hover:text-[#1D4E3F]'}`}
          >
            {f === 'all' ? 'All teams' : `${f} only`}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-4 mb-4">
        {/* Q BARS */}
        <div className="bg-white border border-[#DDDBD5] rounded-[16px] p-5">
          <div className="text-[11px] font-semibold tracking-[0.07em] text-[#9B9890] uppercase mb-4">Question scores (avg)</div>
          <div>
            {scores.map((s, i) => (
              <div key={i} className="flex items-center gap-2.5 py-2 border-b border-[#DDDBD5] last:border-0">
                <span className="font-mono text-[11px] text-[#9B9890] w-5 shrink-0">Q{i+1}</span>
                <span className="text-[12px] text-[#6B6963] flex-1 leading-snug">{SHORT_QUESTIONS[i]}</span>
                <div className="w-[120px] shrink-0 h-2 bg-[#EFEDE8] rounded-full overflow-hidden">
                   <div className="h-full rounded-full transition-all duration-500" style={{ width: `${(s/5)*100}%`, backgroundColor: getBarColor(s) }}></div>
                </div>
                <span className="text-[13px] font-semibold w-8 text-right shrink-0" style={{ color: getBarColor(s) }}>{s.toFixed(2)}</span>
              </div>
            ))}
          </div>
        </div>

        {/* RADAR */}
        <div className="bg-white border border-[#DDDBD5] rounded-[16px] p-5">
           <div className="text-[11px] font-semibold tracking-[0.07em] text-[#9B9890] uppercase mb-4">Radar chart — all dimensions</div>
           <div className="h-[300px] relative w-full">
              <Radar data={radarData} options={radarOptions} />
           </div>
        </div>
      </div>

      <div className="bg-white border border-[#DDDBD5] rounded-[16px] p-5 mb-4">
        <div className="text-[11px] font-semibold tracking-[0.07em] text-[#9B9890] uppercase mb-4">Framework comparison — question by question</div>
        <div className="h-[240px] relative w-full">
           <Bar data={fwData} options={fwOptions} />
        </div>
      </div>

    </div>
  );
}
