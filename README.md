# Matter Lab

Matter Lab runs on Node.js 22 or 24. The aqueous bench uses a pinned WebAssembly build of IPhreeqc and its bundled `phreeqc.dat` database on the server. All calculations run locally to that server. Deployment requires no GPT service or API key.

```sh
npm ci
npm test
npm start
```

Open [Matter Lab](http://localhost:3000). Set `PORT` to use another port.

## Reproduce a bench run

1. Select carbon in the periodic-table stockroom. Add 1 mmol of sodium bicarbonate to the starting 1 kg water sample.
2. Set the temperature to 40 °C. Select calcium and add 1 mmol of calcium chloride. The notebook should show four snapshots and a final pH of about 7.9745.
3. Choose **Save run**, reload the page, and open **Archive**. Choose **Replay and verify**. Node rebuilds the PHREEQC input from the saved actions and runs a fresh solver instance.

Each saved record includes the ordered actions, model revision, solver build and database fingerprints, generated input fingerprint, and selected-output values for every step. Verification compares the input, provenance, and every numeric value at PHREEQC’s selected-output precision. The archive uses this browser profile and site origin.

## Supported experiments

The highlighted elements filter five soluble reagents: sodium chloride, sodium bicarbonate, calcium chloride, potassium chloride, and magnesium sulfate. Add 0.01–10 mmol per dose or set the solution temperature from 5–60 °C, for up to 32 actions. PHREEQC calculates aqueous equilibrium after each action. The model starts with pure water at 25 °C, assumes complete reagent dissolution, and excludes gas exchange and mineral precipitation. Readings include pH, temperature, ionic strength, and dissolved element totals.

The gas chamber uses ideal-gas equations to calculate pressure, density, and RMS molecular speed during a 20-second temperature ramp at fixed volume. Completed gas runs reopen from the same archive and export to CSV at one-second intervals.

## Node.js deployment

Deploy `package.json`, `package-lock.json`, `server.js`, `chemistry.js`, and `public/`. Install production dependencies with `npm ci --omit=dev` and start with `npm start`. The package includes the solver binary and database. The app listens on the assigned `PORT` and serves both the UI and the aqueous calculation endpoint.

[Hostinger Node.js deployment guide](https://www.hostinger.com/support/how-to-deploy-a-nodejs-website-in-hostinger/) · [USGS PHREEQC documentation](https://www.usgs.gov/software/phreeqc-version-3)
