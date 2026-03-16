import React, { useState } from 'react';

const THEMES = {
  'all': 'All comments',
  'negative': 'Resistance / negative',
  'positive': 'Positive / endorsing',
  'meetings': 'Meeting overload',
  'sustainment': 'Sustainment fit',
  'hybrid': 'Agile/waterfall hybrid',
  'po': 'PO engagement',
  'planning': 'Planning challenges',
  'process': 'Process improvement',
  'general': 'General / other'
};

export default function CommentsView({ comments }) {
  const [activeTheme, setActiveTheme] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredComments = comments.filter(c => {
    const themeMatch = activeTheme === 'all' || c.theme === activeTheme;
    const textMatch = !searchQuery || c.text.toLowerCase().includes(searchQuery.toLowerCase());
    return themeMatch && textMatch;
  });

  return (
    <div className="animate-in fade-in duration-500 max-w-[1200px] mx-auto p-7 pt-4">
      <div className="mb-6">
        <h1 className="font-serif text-3xl font-normal text-[#1A1917] mb-1">Voice of the teams</h1>
        <p className="text-[13px] text-[#6B6963]">{comments.length} free-text responses · Anonymised · Search or filter by theme</p>
      </div>

      <div className="bg-white border border-[#DDDBD5] rounded-[16px] p-5">
        <div className="text-[11px] font-semibold tracking-[0.07em] text-[#9B9890] uppercase mb-4">Filter by theme</div>
        
        <div className="flex flex-wrap gap-2 mb-4">
          {Object.entries(THEMES).map(([k, v]) => {
            const count = k === 'all' ? comments.length : comments.filter(c => c.theme === k).length;
            if (count === 0 && k !== 'all') return null;
            return (
              <button 
                key={k}
                onClick={() => setActiveTheme(k)}
                className={`px-3.5 py-1.5 text-[12px] font-sans border rounded-full transition-colors ${activeTheme === k ? 'bg-[#1D4E3F] border-[#1D4E3F] text-white' : 'bg-[#EFEDE8] border-[#DDDBD5] text-[#6B6963] hover:bg-[#1D4E3F] hover:border-[#1D4E3F] hover:text-white'}`}
              >
                {v} {k !== 'all' ? `(${count})` : ''}
              </button>
            )
          })}
        </div>

        <input 
          type="text"
          placeholder="Search comments..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full px-3.5 py-2.5 bg-[#F6F4EF] border border-[#DDDBD5] rounded-[10px] text-[13px] font-sans text-[#1A1917] outline-none focus:border-[#1D4E3F] mb-3 transition-colors placeholder:text-[#9B9890]"
        />
        
        <div className="text-[12px] text-[#9B9890] mb-2.5">
          Showing {filteredComments.length} of {comments.length} comments
        </div>

        <div className="max-h-[420px] overflow-y-auto pr-2">
          {filteredComments.map((c, i) => (
             <div key={i} className={`py-3 border-b border-[#DDDBD5] last:border-b-0 pl-3 border-l-4 ${c.theme === 'positive' ? 'border-l-[#2D6A4F]' : c.theme === 'negative' ? 'border-l-[#C84B2F]' : 'border-l-[#B07D2A]'}`}>
               <div className="text-[13px] leading-relaxed text-[#1A1917]">{c.text}</div>
               <div className="text-[11px] text-[#9B9890] mt-1.5 font-mono uppercase">{c.theme.replace('_', ' ')}</div>
             </div>
          ))}
          {filteredComments.length === 0 && (
            <div className="text-center py-8 text-[#9B9890] text-[13px]">No comments found matching your filters.</div>
          )}
        </div>
      </div>
    </div>
  );
}
