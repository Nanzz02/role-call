# Role Call

Look up a role and see where it stands in the Indian job market (an adapted BCG matrix) and where you could go next (an adapted Ansoff matrix).

Open `index.html` in a browser. There is no build step.

| File | What it does |
|---|---|
| `data/role-call-india.xlsx` | Source data and scoring rules |
| `tools/export_data.py` | Turns the workbook into `data.js` (needs `openpyxl`) |
| `score.js` | Scoring rules, with no page code |
| `gravity.js` | Physics for the falling tokens |
| `portal.js` | The zoom through the letter "o" |
| `app.js` | Search, fields, certificate, market floor and moves |

To change a rule: edit the yellow cells in the workbook, save it in Excel or Numbers (exported as .xlsx), then run `python3 tools/export_data.py`.

Sources, licences and limits are listed on the page under "How this works". Check the terms for foundit, Naukri and Shine before a wide public launch.
