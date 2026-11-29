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

**Add water** mixes 1–1000 g of pure water at 25 °C into the current solution. To check dilution, add 1 mmol of sodium chloride to the starting water, then add 1000 g of water. Sodium and chloride each fall from approximately 1.000 to 0.5000 mmol/kg water. The automated mass-balance check allows an absolute difference of 10⁻¹⁰ mol/kg water. The notebook and saved readings show the dissolved totals. [PHREEQC mixing documentation](https://water.usgs.gov/water-resources/software/PHREEQC/documentation/phreeqc3-html/phreeqc3-27.htm)

The gas chamber uses ideal-gas equations to calculate pressure, density, and RMS molecular speed during a 20-second temperature ramp at fixed volume. Completed gas runs reopen from the same archive and export to CSV at one-second intervals.

## Deploy to Hostinger

In hPanel, create a **Web App**, choose **Upload your files**, and select the release ZIP. You can also connect this repository. Use these settings for either source.

| hPanel setting | Value |
| --- | --- |
| Framework preset | Other |
| Node.js version | 24.x |
| Package manager | npm |
| Root directory | Project root (contains `package.json`) |
| Build command | None |
| Output directory | Leave empty |
| Entry file | `server.js` |

Hostinger installs the locked dependency during deployment. Node serves the frontend and `/api/aqueous` from the same origin on its assigned port. The application requires no custom environment variables. PHREEQC reads its bundled thermodynamic reference file. Experiment records use browser local storage, so a local preview and a deployed domain have separate archives.

To recreate an upload from a release commit, run `git archive --format=zip --output=matter-lab-hostinger.zip HEAD` at that commit. To check the deployment in a browser, run the dilution example, save it, reload, and choose **Archive → Replay and verify**. The two-action example should verify three snapshots.

[Hostinger Node.js deployment guide](https://www.hostinger.com/support/how-to-deploy-a-nodejs-website-in-hostinger/) · [USGS PHREEQC documentation](https://www.usgs.gov/software/phreeqc-version-3)
