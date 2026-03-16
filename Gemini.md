# Agile Pulse - Developer & AI Handoff Guide

## Project Overview
**Agile Pulse** is a React-based web application designed to ingest organizational agility assessments (via Excel `.xlsx` or `.csv`) and render complex diagnostic dashboards. It processes raw Likert-scale responses, filters qualitative comments, and calculates multi-dimensional scores across Teams, Frameworks (e.g., Scrum, Kanban), and Focus Areas (e.g., Audit, Sustainment).

## Technology Stack
- **Framework**: React 18+ built with Vite
- **Styling**: Tailwind CSS (heavy use of custom hex codes rather than standard Tailwind palette)
- **Charts**: `react-chartjs-2` & `chart.js` (Bar, Radar, Scatter, etc.)
- **Data Parsing**: `xlsx` library for ingesting spreadsheet uploads

## Core Architecture & Data Flow
1. **Upload & Parsing (`FileUpload.jsx` & `dataProcessor.js`)**
   - The app boots to an upload screen.
   - `processExcelData(file)` handles the file reading.
   - **Data Structure**: The app expects rows formatted with Team IDs, Frameworks, Focus Areas, and 10 specific Likert-scale (1-5) questions, followed by qualitative comments.
   - **Data Validation**: Zeroes, empties, and NaN values are ignored when computing averages (`val >= 1 && val <= 5`).

2. **The App State (`App.jsx`)**
   - `data` object is held in `App.jsx` and passed down to all route components.
   - Tab routing is handled by local state (`activeTab`), not a router like `react-router`.

3. **Views (`src/components/views/`)**
   - `Overview.jsx`: Global metrics, Score Distribution (clustered bar), Framework Comparison, and a clickable Team Rankings list that opens a detailed Team Modal.
   - `Heatmap.jsx` & `Questions.jsx`: Deep dives into specific question performance.
   - `Comments.jsx`: Qualitative feedback.
   - `Insights.jsx`: A heavily formatted AI-style summary view identifying critical findings and prioritized coaching actions.
   - `CoachBrief.jsx`: A 1-page printable snapshot for a specific team, featuring Top 3 Strengths, Bottom 3 Focus Areas, rank, and coaching actions. Designed with `print:hidden` media queries to act as a clean PDF export.
   - `CompareTeams.jsx`: An intensive diagnostic view allowing the selection of 2-4 teams. Features overlay Radar charts, absolute divergence gap calculations, and relative Best (▲) / Worst (▼) markers.

## ⚠️ Critical Math & Calculation Rules
During development, explicit rules were established for how averages are calculated to strictly match manual Excel reporting:

1. **Global Averages (Unweighted)**
   - The *Overall Global Average* and the *Global Average per Question* are computed as the **average of the team averages** (unweighted). We don't pool all 500 individual responses together; we calculate each team's average, and then average the 34 teams. 
   - *Reference*: `calcGlobalAvg(teams)` in `dataProcessor.js`.

2. **Group/Framework Averages (Weighted)**
   - When slicing the data by Framework (e.g., "Scrum only") or Focus Area (e.g., "Audit only"), the app computes a **true mathematical average of all underlying individual responses** that match the filter. 
   - *Reference*: `calcGroupAvg(teams, filterFn)` in `dataProcessor.js` utilizes `t.scoresRecord` (arrays of every individual raw score) rather than the aggregated team average.

3. **Qualitative Filtering**
   - `dataProcessor.js` includes a custom heuristic `isUselessComment(text)`.
   - It forcefully strips out non-valuable comments like "N/A", "already said", "none", or phrases under 10 characters before they reach the UI or the theme parser.

## Design System & CSS Considerations
The UI relies on a specific "Premium/Printable" aesthetic. Do not replace these hex colors with generic Tailwind colors (e.g., use `#1D4E3F` instead of `emerald-800`).
- **Backgrounds**: Off-white/cream `#F6F4EF`, bright white `#FFFFFF`.
- **Primary Accents**: Deep Pine Green `#1D4E3F`, Mint `#9FE1CB`.
- **Text**: Off-Black `#1A1917`, Muted Gray `#6B6963`, Light Border/Text `#DDDBD5`, Mono labels `#9B9890`.

### Status Badges & RAG (Red/Amber/Green) Colors
- **Strong (>= 3.7)**: Text `#2D6A4F` / BG `#EAF4EE`
- **Developing (< 3.7 & >= 3.0)**: Text `#B07D2A` / BG `#FDF3DC`
- **At Risk (< 3.0)**: Text `#C84B2F` / BG `#FAEAE6`

## Future Development Notes
- **AI Processing**: Currently, `Insights.jsx` is highly static to match a specific mock. If wiring this to a real LLM backend in the future, ensure the output maps perfectly to the specific "Critical Finding" and "Priority Coaching Action" layout expectations.
- **Exporting**: Users expect UI layouts to remain intact when hitting `Cmd+P`. Component layouts (like `CoachBrief.jsx`) use `print:shadow-none` and `print:border-none` to format cleanly for PDFs. Always test new views with print preview.
