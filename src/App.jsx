import React, { useState } from 'react';
import FileUpload from './components/FileUpload';
import Overview from './components/views/Overview';
import Heatmap from './components/views/Heatmap';
import QuestionsView from './components/views/Questions';
import CommentsView from './components/views/Comments';
import Insights from './components/views/Insights';
import CoachBrief from './components/views/CoachBrief';
import CompareTeams from './components/views/CompareTeams';
import { processExcelData } from './utils/dataProcessor';

function App() {
  const [data, setData] = useState(null);
  const [activeTab, setActiveTab] = useState('overview');

  const handleDataLoaded = async (file) => {
    try {
      const processedData = await processExcelData(file);
      setData(processedData);
    } catch (e) {
      throw e;
    }
  };

  const navTabs = [
    { id: 'overview', label: 'Overview' },
    { id: 'heatmap', label: 'Heatmap' },
    { id: 'questions', label: 'Questions' },
    { id: 'comments', label: 'Comments' },
    { id: 'insights', label: 'AI Insights' },
    { id: 'coach-brief', label: 'Coach Brief' },
    { id: 'compare', label: 'Compare Teams' }
  ];

  if (!data) {
    return (
      <div className="min-h-screen bg-[#F6F4EF] font-sans selection:bg-[#9FE1CB] selection:text-[#1D4E3F]">
         <nav className="bg-[#1D4E3F] text-white px-7 h-[54px] flex items-center justify-between sticky top-0 z-50">
           <div className="font-serif text-[20px] tracking-tight text-white">Agile<span className="text-[#9FE1CB]">Pulse</span></div>
           <div className="text-[12px] text-white/55 font-mono">Upload Data to Begin</div>
         </nav>
         <FileUpload onDataLoaded={handleDataLoaded} />
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F4EF] font-sans text-[#1A1917] selection:bg-[#9FE1CB] selection:text-[#1D4E3F]">
      <nav className="bg-[#1D4E3F] text-white px-7 h-[54px] flex items-center justify-between sticky top-0 z-50 shadow-sm">
        <div className="font-serif text-[20px] tracking-tight text-white flex items-center gap-6">
           <div>Agile<span className="text-[#9FE1CB]">Pulse</span></div>
           <div className="flex gap-0.5">
             {navTabs.map(tab => (
               <button
                 key={tab.id}
                 onClick={() => setActiveTab(tab.id)}
                 className={`px-3.5 py-1.5 rounded-md text-[13px] font-medium transition-colors ${activeTab === tab.id ? 'bg-white/10 text-white' : 'text-white/65 hover:text-white hover:bg-white/5'}`}
               >
                 {tab.label}
               </button>
             ))}
           </div>
        </div>
        <div className="text-[12px] text-white/55 font-mono">
           {data.stats.totalResponses} responses · {data.stats.totalTeams} teams · Processed Locally
           <button onClick={() => setData(null)} className="ml-4 underline hover:text-white transition-colors">Reset</button>
        </div>
      </nav>

      <main>
         {activeTab === 'overview' && <Overview data={data} />}
         {activeTab === 'heatmap' && <Heatmap data={data} />}
         {activeTab === 'questions' && <QuestionsView data={data} />}
         {activeTab === 'comments' && <CommentsView comments={data.comments} />}
         {activeTab === 'insights' && <Insights stats={data.stats} comments={data.comments} />}
         {activeTab === 'coach-brief' && <CoachBrief data={data} />}
         {activeTab === 'compare' && <CompareTeams data={data} />}
      </main>

    </div>
  );
}

export default App;
