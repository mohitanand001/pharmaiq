# NextGen

A light-only, browser-based pharmaceutical distributor inventory intelligence demo. The first workflow explores projected expiry exposure and compares transfer, transport and supplier-return alternatives.

## Run locally

Open `index.html` in a browser, or serve this directory with `python3 -m http.server 8000` and visit http://localhost:8000.

## Demo scope

- Synthetic Shree Pharma Distributors data, with a fixed as-of date of 01 July 2026.
- Download the [printable interview guide](output/pdf/nextgen-interview-guide.pdf) from the Interview guide page. Rebuild with `python3 scripts/build_interview_pdf.py` after editing the guide.
- Open the Interview guide for an opening pitch and 42 numbered questions with suggested answers and illustrative examples across seven sections.
- Start with a seven-chapter illustrated product tour covering the problem, challenges, approach and projected savings. Reopen it from the sidebar.
- Filter by warehouse and expiry horizon, inspect batches and compare independent what-if scenarios.
- Compare feasible options using adjustable financial, expiry, time, service and evidence weights. Scores and evidence assumptions are illustrative.
- Explore the shipment planner to compare qualified vehicle compartments, shared capacity and consolidated versus separate trip costs. All transport profiles are fictional.
- Save and review drafts in browser local storage. No stock is moved, orders placed or external systems contacted.
- Export the current filtered register as CSV.
- All calculations run in `engine.js`. Forecasts are simple illustrative daily rates, and options are evaluated independently. The fixture has no competing source batches. Real forecasting, global capacity allocation, authentication, ERP integration and GenAI are future work.
- Projected benefits are estimates, not realized savings. Costs and supplier terms are synthetic.

## Tests

Run `node --test tests/*.test.js` with Node.js 22 or newer.

## GitHub Pages

The workflow in `.github/workflows/pages.yml` tests and publishes only the static application files on pushes to `main`. In repository **Settings → Pages**, set the source to **GitHub Actions** if it is not already selected. No secrets or backend are required.
