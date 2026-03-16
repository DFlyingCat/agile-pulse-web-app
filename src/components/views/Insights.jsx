import React from 'react';

export default function Insights({ stats, comments }) {
  return (
    <div className="animate-in fade-in duration-500 max-w-[1200px] mx-auto p-7 pt-4 pb-20">
      <div className="mb-6">
        <h1 className="font-serif text-3xl font-normal text-[#1A1917] mb-1">AI-generated insights & action plan</h1>
        <p className="text-[13px] text-[#6B6963]">Based on {stats.totalResponses} responses across {stats.totalTeams} teams · Diagnostic Phase</p>
      </div>

      <div className="bg-[#E8F2EE] border border-[#9FE1CB] rounded-[10px] p-4.5 mb-3">
        <div className="text-[11px] font-bold tracking-[0.06em] text-[#1D4E3F] uppercase mb-2 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[#1D4E3F]"></span>
          CRITICAL FINDING — UNPLANNED INTERRUPT MANAGEMENT
        </div>
        <div className="text-[13px] text-[#1A1917] leading-relaxed">
           Q2 ("Unplanned work does NOT disrupt the team") is the lowest-scoring dimension at 2.99, with TeamID#18 scoring just 2.6 and TeamID#21 at 2.8. This is systemic: 56% of all responses to Q2 were 1-3, indicating that interrupt management is failing across both Scrum and Kanban teams. Priority intervention: establish explicit interrupt policies and WIP limits before Wave 2.
        </div>
      </div>

      <div className="bg-[#E8F2EE] border border-[#9FE1CB] rounded-[10px] p-4.5 mb-3">
        <div className="text-[11px] font-bold tracking-[0.06em] text-[#1D4E3F] uppercase mb-2 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[#1D4E3F]"></span>
          PO ALIGNMENT IS THE BRIGHT SPOT
        </div>
        <div className="text-[13px] text-[#1A1917] leading-relaxed">
          Q3 ("PO and team understand when new work should wait") is the highest-scoring dimension at 3.83. This suggests PO relationships are generally functional. However, several free-text comments indicate PO priority changes are still creating mid-sprint disruption — meaning the understanding exists but isn't always being acted on. Coaching focus: translate PO alignment into protected sprint commitments.
        </div>
      </div>

      <div className="bg-[#E8F2EE] border border-[#9FE1CB] rounded-[10px] p-4.5 mb-3">
        <div className="text-[11px] font-bold tracking-[0.06em] text-[#1D4E3F] uppercase mb-2 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[#1D4E3F]"></span>
          SUSTAINMENT TEAMS ARE STRUGGLING WITH AGILE FIT
        </div>
        <div className="text-[13px] text-[#1A1917] leading-relaxed">
          The most common free-text theme is that agile frameworks — especially Scrum sprint cadences — don't fit sustainment/operational work. TeamID#18 (2.12 overall) and TeamID#6 (2.65) are both Kanban/Sustainment teams with the lowest scores. Multiple comments cite JIRA overhead, daily standup fatigue, and waterfall release calendars creating structural friction. Recommendation: run a Kanban vs Scrum fit assessment for all sustainment teams and consider lightweight Kanban-only model for purely operational work.
        </div>
      </div>

      <div className="bg-[#E8F2EE] border border-[#9FE1CB] rounded-[10px] p-4.5 mb-3">
        <div className="text-[11px] font-bold tracking-[0.06em] text-[#1D4E3F] uppercase mb-2 flex items-center gap-2">
          <span className="w-1.5 h-1.5 rounded-full bg-[#1D4E3F]"></span>
          MEETING OVERHEAD IS A WIDESPREAD SENTIMENT SIGNAL
        </div>
        <div className="text-[13px] text-[#1A1917] leading-relaxed">
          Across ~30 free-text responses, "too many meetings" appears as a distinct theme — DSUs, PI Planning, backlog refinement, and retros are all cited. This correlates with the 2.99 score on Q2 (interrupts) and 3.36 on Q10 (overall effectiveness). Coaches should audit ceremony load for high-risk teams and model right-sized cadences appropriate to team size and work type.
        </div>
      </div>

      <div className="bg-white border border-[#DDDBD5] rounded-[16px] p-5 mt-5 shadow-sm">
        <div className="text-[11px] font-semibold tracking-[0.07em] text-[#9B9890] uppercase mb-4">
          RECOMMENDED COACHING ACTIONS — PRIORITY ORDER
        </div>
        <ul className="list-none m-0 p-0">
          <li className="py-2.5 border-b border-[#DDDBD5] text-[13px] leading-relaxed flex gap-3">
            <div className="w-6 h-6 rounded-full bg-[#E8F2EE] text-[#1D4E3F] text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">1</div>
            <div><strong>Immediate:</strong> Run interrupt management workshops with TeamID#18, TeamID#6, and TeamID#21 — all scoring below 2.8 overall. Focus on WIP limits, interrupt budgets, and explicit "protect the sprint" agreements.</div>
          </li>
          <li className="py-2.5 border-b border-[#DDDBD5] text-[13px] leading-relaxed flex gap-3">
            <div className="w-6 h-6 rounded-full bg-[#E8F2EE] text-[#1D4E3F] text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">2</div>
            <div><strong>Short-term:</strong> Conduct a framework fit review for all Sustainment Kanban teams. 7+ teams have free-text comments questioning whether sprint cadences apply to their work type. Present a lightweight Kanban option.</div>
          </li>
          <li className="py-2.5 text-[13px] leading-relaxed flex gap-3 border-b border-[#DDDBD5]">
            <div className="w-6 h-6 rounded-full bg-[#E8F2EE] text-[#1D4E3F] text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">3</div>
            <div><strong>Short-term:</strong> Address ceremony fatigue org-wide. Propose a "meeting audit" retro format across all teams. Target: reduce DSU to 3x/week for teams with stable boards, and merge backlog refinement with planning where appropriate.</div>
          </li>
          <li className="py-2.5 text-[13px] leading-relaxed flex gap-3 border-b border-[#DDDBD5]">
             <div className="w-6 h-6 rounded-full bg-[#E8F2EE] text-[#1D4E3F] text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">4</div>
             <div><strong>Medium-term:</strong> Board accuracy (Q7, avg 3.67) is the second-strongest dimension but has high variance. Teams that score low here (below 3.2) likely have invisible work inflating actual WIP. Run a "board walk" session to surface untracked work.</div>
          </li>
          <li className="py-2.5 text-[13px] leading-relaxed flex gap-3 border-b border-[#DDDBD5]">
             <div className="w-6 h-6 rounded-full bg-[#E8F2EE] text-[#1D4E3F] text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">5</div>
             <div><strong>Medium-term:</strong> Leverage high performers (TeamID#27, TeamID#30, TeamID#29) as peer coaches. These teams score above 4.0 and have positive free-text comments. Arrange cross-team learning sessions or retro shadowing.</div>
          </li>
          <li className="py-2.5 text-[13px] leading-relaxed flex gap-3">
             <div className="w-6 h-6 rounded-full bg-[#E8F2EE] text-[#1D4E3F] text-[11px] font-bold flex items-center justify-center shrink-0 mt-0.5">6</div>
             <div><strong>Wave 2 design:</strong> Add a question specifically about PI Planning value and ceremony ROI, given the volume of feedback on this topic in free text. Consider a Net Promoter Score question to track overall agile satisfaction trend.</div>
          </li>
        </ul>
      </div>
    </div>
  );
}
