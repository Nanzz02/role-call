# Role Call

Look up a job and see where it stands in the Indian job market, how sure we are, and where you could go next.

It covers 52 roles in 10 fields and adapts two marketing frameworks for careers:

- **BCG matrix:** hiring growth against the market, and number of openings. Roles land in Star, Rising Bet, Steady Earner or Specialise.
- **Ansoff matrix:** same or new field, and current or new skills. Moves are Go deeper, Switch field, Upskill or Reinvent.

## Run it

Download the repo and open `index.html` in a browser. There is no build step.

## Files

| File | What it does |
|---|---|
| `data/role-call-india.xlsx` | Data, scoring rules and sources |
| `tools/export_data.py` | Turns the workbook into `data.js` (needs `openpyxl`) |
| `score.js` | Scoring rules, with no page code |
| `gravity.js` | Physics for the falling tokens |
| `portal.js` | The zoom through the letter "o" |
| `app.js` | Search, fields, certificate, market floor and moves |

To change a rule, edit the yellow cells in the workbook, save it in Excel or Numbers (as .xlsx), then run `python3 tools/export_data.py`.

## Limits

- Openings are estimates from one job site on 26 December 2026. They miss campus, referral, freelance and government hiring.
- Growth covers one year and broad job families, so related roles share a figure.
- Skill gaps use US ratings, because no Indian equivalent was found.
- There is no pay data.

It describes typical jobs. It is not career advice.

## Sources

- [Shine.com](https://www.shine.com/) listings: openings, experience and skills. Only counts and summaries are stored.
- [foundit Insights Tracker](https://www.foundit.in/career-advice/wp-content/uploads/2026/07/foundit-Insights-Tracker-June26-Trends-2.pdf), June 2026, and [Naukri JobSpeak](https://www.infoedge.in/pdfs/News_Events_pdfs/Naukri-Jobspeak-November-2026.pdf), November 2026: hiring growth. Figures belong to their publishers.
- [ILO Working Paper 140 data](https://github.com/pgmyrek/2025_GenAI_scores_ISCO08): AI exposure, CC BY 4.0. This is an adaptation of a copyrighted work of the International Labour Organization (ILO). This adaptation has not been prepared, reviewed or endorsed by the ILO and should not be considered an official ILO adaptation. The ILO disclaims all responsibility for its content and accuracy. Responsibility rests solely with the author of the adaptation.
- This page includes information from the [O*NET 31.1 Database](https://www.onetcenter.org/database.html) by the U.S. Department of Labor, Employment and Training Administration (USDOL/ETA). Used under the CC BY 4.0 license.

This project is independent and not affiliated with any of these organisations.

## Missing a job?

[Open an issue](https://github.com/Nanzz02/role-call/issues) with the job title.
