import * as XLSX from 'xlsx';

export const QUESTIONS = [
  "Our work arrives with a level of detail and completeness that allows us to plan and commit to a known set of work for a time-boxed period (i.e., an iteration, or a short time in Kanban).",
  "Unplanned or urgent work does NOT frequently disrupt what the team is already working on.",
  "The PO and the team understand when new work should wait versus when it should interrupt current work.",
  "The way we currently plan work matches how our work actually flows day to day.",
  "Our team benefits from structuring our work into short-term goals and reviewing progress against them at a regular cadence.",
  "After backlog refinement or replenishment, our work items are relatively similar in size and effort, making them easier to plan together.",
  "Our board accurately reflects ALL the work the team is doing, including recurring work, interrupts and operational work.",
  "When we are overloaded, it is obvious and prompts a discussion about stopping or reprioritizing work. We work at a sustainable pace.",
  "Our collaboration with other teams helps us manage dependencies without causing frequent rework or delays.",
  "Overall, our current Agile ways of working helps us deliver predictably without excessive process overhead."
];

export const SHORT_QUESTIONS = [
  "Work arrives with enough detail to plan",
  "Unplanned work does NOT disrupt the team",
  "PO & team understand new work prioritization",
  "Planning matches how work actually flows",
  "Short-term goals add value",
  "Backlog items are similar in size",
  "Board accurately reflects all work",
  "Overload is visible and prompts discussion",
  "Cross-team collaboration manages dependencies",
  "Agile helps deliver predictably"
];


// Very basic heuristic theme parser based on the original JS mock
const THEME_KEYWORDS = {
  meetings: ['meeting', 'dsus', 'dsu', 'retro', 'overhead'],
  sustainment: ['kanban', 'sustainment', 'jira', 'adhoc', 'snap', 'incident'],
  po: [' po ', 'product owner', 'prioritize', 'priority'],
  planning: ['plan', 'planning', 'sprint', 'breakdown', 'size'],
  hybrid: ['waterfall', 'milestone', 'release', 'qa'],
  process: ['process', 'tool', 'board'],
};

function isUselessComment(text) {
  if (!text) return true;
  const lower = text.trim().toLowerCase();
  const uselessPhrases = ['n/a', 'none', 'nothing', 'no comment', 'already said', 'na', 'n/a.', 'none.', 'n a', 'nope'];
  if (uselessPhrases.includes(lower)) return true;
  if (lower.length < 5 && !lower.includes('good') && !lower.includes('bad') && !lower.includes('ok')) return true;
  return false;
}

function assignTheme(text) {
  if (!text) return null;
  const lower = text.toLowerCase();
  
  // Basic positive/negative checks
  if (lower.includes('good') || lower.includes('beneficial') || lower.includes('helpful') || lower.includes('works well') || lower.includes('great')) {
      if (!lower.includes('too many') && !lower.includes('heavy') && !lower.includes('waste')) {
           return 'positive';
      }
  }
  
  if (lower.includes('bad') || lower.includes('waste') || lower.includes('heavy') || lower.includes('worst') || lower.includes('burden')) {
      return 'negative';
  }

  for (const [theme, keywords] of Object.entries(THEME_KEYWORDS)) {
    if (keywords.some(kw => lower.includes(kw))) {
      return theme;
    }
  }
  return 'general'; // Default fallback theme
}


export async function processExcelData(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();

    reader.onload = (e) => {
      try {
        const data = e.target.result;
        const workbook = XLSX.read(data, { type: 'binary' });
        const firstSheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[firstSheetName];
        let json = XLSX.utils.sheet_to_json(worksheet, { defval: null });
        
        const processedData = processRawRows(json);
        resolve(processedData);
      } catch (error) {
        reject(error);
      }
    };

    reader.onerror = (error) => reject(error);
    reader.readAsBinaryString(file);
  });
}

function processRawRows(rows) {
  const teamsMap = new Map();
  const allScores = Array(10).fill().map(() => []);
  const allComments = [];

  rows.forEach(row => {
    const teamId = row['Team ID'];
    if (!teamId) return;

    if (!teamsMap.has(teamId)) {
      teamsMap.set(teamId, {
        id: teamId,
        framework: row['Team Framework'] || 'Unknown',
        focus: row['Team Focus'] || 'Unknown',
        scoresRecord: Array(10).fill().map(() => []),
        n: 0
      });
    }

    const team = teamsMap.get(teamId);
    team.n += 1;

    // Collect scores
    let teamRowHasScores = false;
    for (let i = 0; i < 10; i++) {
      const q = QUESTIONS[i];
      const val = parseFloat(row[q]);
      if (!isNaN(val) && val >= 1 && val <= 5) {
        team.scoresRecord[i].push(val);
        allScores[i].push(val);
        teamRowHasScores = true;
      }
    }

    // Collect comments
    const comment1 = row['Please share your thoughts on our Agile ways of working. If we gave you a magic wand, what would you keep, and what would you change?'];
    const comment2 = row['Do you have any additional comments, questions, or suggestions?'];
    
    if (comment1 && String(comment1).trim() !== '') {
        const text = String(comment1).trim();
        if (!isUselessComment(text)) {
            allComments.push({ text, theme: assignTheme(text) });
        }
    }
    if (comment2 && String(comment2).trim() !== '') {
        const text = String(comment2).trim();
        if (!isUselessComment(text)) {
            allComments.push({ text, theme: assignTheme(text) });
        }
    }
  });

  // Calculate averages per team
  const teams = Array.from(teamsMap.values()).map(team => {
    const scores = team.scoresRecord.map(arr => {
      if (arr.length === 0) return 0;
      return arr.reduce((a, b) => a + b, 0) / arr.length;
    });
    const overall = scores.reduce((a, b) => a + b, 0) / (scores.filter(s => s > 0).length || 1);
    
    return {
      id: team.id,
      framework: team.framework,
      focus: team.focus,
      n: team.n,
      scores,
      scoresRecord: team.scoresRecord,
      overall
    };
  });

  // Calculate global averages by averaging team averages
  const globalAverages = calcGlobalAvg(teams);

  // Framework Averages
  const fwScrum = calcGroupAvg(teams, t => t.framework === 'Scrum');
  const fwKanban = calcGroupAvg(teams, t => t.framework === 'Kanban');
  const fcAudit = calcGroupAvg(teams, t => t.focus === 'Audit');
  const fcSustain = calcGroupAvg(teams, t => t.focus === 'Sustainment');

  // Distribution
  const distribution = calculateDistribution(rows);

  // Overall statistics processing
  let overallScore = 0;
  if(globalAverages.filter(a => a>0).length > 0) {
      overallScore = globalAverages.reduce((a,b)=>a+b,0) / globalAverages.filter(a=>a>0).length;
  }
  
  let lowestDimension = 5;
  let lowestDimensionIndex = 0;
  globalAverages.forEach((avg, i) => {
      if(avg > 0 && avg < lowestDimension) {
          lowestDimension = avg;
          lowestDimensionIndex = i;
      }
  });


  return {
    teams,
    globalAverages,
    comments: allComments,
    distribution,
    stats: {
      totalResponses: rows.length,
      totalTeams: teams.length,
      overallScore: overallScore,
      lowestDimension: lowestDimension,
      lowestDimensionIndex: lowestDimensionIndex,
      teamsAtRisk: teams.filter(t => t.overall > 0 && t.overall < 3.0).length,
    },
    frameworkAvgs: {
        Scrum: fwScrum,
        Kanban: fwKanban,
        Audit: fcAudit,
        Sustainment: fcSustain
    }
  };
}

function calcGlobalAvg(teams) {
    if (teams.length === 0) return Array(10).fill(0);
    const avgs = Array(10).fill(0);
    for (let i=0; i<10; i++) {
        let sum = 0;
        let count = 0;
        teams.forEach(t => {
            if (t.scores[i] > 0) {
                sum += t.scores[i];
                count++;
            }
        });
        avgs[i] = count > 0 ? sum/count : 0;
    }
    return avgs;
}

function calcGroupAvg(teams, filterFn) {
    const filtered = teams.filter(filterFn);
    if (filtered.length === 0) return Array(10).fill(0);
    const avgs = Array(10).fill(0);
    for (let i=0; i<10; i++) {
        let sum = 0;
        let count = 0;
        filtered.forEach(t => {
            if (t.scoresRecord[i] && t.scoresRecord[i].length > 0) {
                sum += t.scoresRecord[i].reduce((a, b) => a + b, 0);
                count += t.scoresRecord[i].length;
            }
        });
        avgs[i] = count > 0 ? sum/count : 0;
    }
    return avgs;
}

function calculateDistribution(rows) {
    const counts = {1:0, 2:0, 3:0, 4:0, 5:0};
    let totalQs = 0;
    rows.forEach(r => {
        QUESTIONS.forEach(q => {
            const val = parseInt(r[q]);
            if (val >= 1 && val <= 5) {
                counts[val]++;
                totalQs++;
            }
        })
    });
    
    return [5,4,3,2,1].map(star => ({
        star,
        count: counts[star],
        percentage: totalQs > 0 ? (counts[star] / totalQs) * 100 : 0
    }));
}
