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
2. Set the temperature to 40 °C. Select calcium and add 1 mmol of calcium chloride. The notebook should show four snapshots and a final pH of about 7.7924. The final inventory should also report about 1.598e-5 mol of calcite precipitate.
3. Choose **Save run**, reload the page, and open **Archive**. Choose **Replay and verify**. Node rebuilds the PHREEQC input from the saved actions and runs a fresh solver instance.

Each saved record includes the ordered actions, model revision, solver build and database fingerprints, generated input fingerprint, and selected-output values for every step. Verification compares the input, provenance, and every numeric value at PHREEQC’s selected-output precision. The archive uses this browser profile and site origin.

## Supported experiments

The periodic-table stockroom highlights the elements represented in the supply cabinet, while the complete table remains browsable. The supplies are five soluble reagents—sodium chloride, sodium bicarbonate, calcium chloride, potassium chloride, and magnesium sulfate—plus pure water and the fixed-protocol titration stocks. Add 0.01–10 mmol per reagent dose, add 1–1000 g of water, or set the solution temperature from 5–60 °C, for up to 32 actions. PHREEQC calculates aqueous equilibrium after each action. The model starts with pure water at 25 °C and represents reagent doses as their dissolved stoichiometric formulas. The vessel is closed to gas exchange. Calcite and gypsum can precipitate or redissolve at thermodynamic equilibrium; other minerals, nucleation, and precipitation kinetics are outside the validated model. Readings include pH, temperature, ionic strength, and dissolved element totals.

The **In the beaker** panel reconciles the final run inventory. It lists the materials added, dissolved element totals in moles, solvent water mass, precipitated calcite or gypsum, and positive-equilibrium aqueous species reported by PHREEQC. Species below 1e-6 mol remain available under the trace-species control. Saved archives retain the inventory and the reporting-input fingerprint, so replay checks both the readings and the final contents. When 1 mmol of sodium bicarbonate and 1 mmol of calcium chloride equilibrate in the starting water at 25 °C, an independent batch PHREEQC calculation predicts 6.9075e-6 mol of calcite; the regression suite checks that mass, its element balance, and redissolution after dilution. The bench labels the currently supported stock solutions as colorless and shows a qualitative white precipitate indicator when an equilibrium solid is present. It does not yet calculate spectral color, turbidity, particle size, or quantitative optical appearance. A white viewing backdrop is available for visual inspection.

**Add water** mixes 1–1000 g of pure water at 25 °C into the current solution. To check dilution, add 1 mmol of sodium chloride to the starting water, then add 1000 g of water. Sodium and chloride each fall from approximately 1.000 to 0.5000 mmol/kg water. The automated mass-balance check allows an absolute difference of 10⁻¹⁰ mol/kg water. The notebook and saved readings show the dissolved totals. [PHREEQC mixing documentation](https://water.usgs.gov/water-resources/software/PHREEQC/documentation/phreeqc3-html/phreeqc3-27.htm)

The gas chamber uses ideal-gas equations to calculate pressure, density, and RMS molecular speed during a 20-second temperature ramp at fixed volume. Completed gas runs reopen from the same archive and export to CSV at one-second intervals.

### Acid–base titration

On a fresh bench, choose **Start acid–base titration**. The sample contains 2.500 mmol HCl in a nominal 25.00 mL. Dispense 0.100 M NaOH in measured increments and follow the pH curve. For readings just before, at, and after equivalence, dispense 24.90 mL, then 0.10 mL twice. The notebook records cumulative volume, and the archive reconstructs the curve from the saved doses and solver snapshots.

The closed, isothermal model assigns 1 g of carrier water per nominal mL to each stock at 25 °C. It includes titrant dilution and ion activities. Stoichiometric equivalence is at 25.00 mL. The live plot marks this volume even when a dose skips it. Only the dots represent calculated samples.

The regression compares six pH values to standalone USGS PHREEQC 3.8.6-17100 within 10⁻⁸ pH units. The reference deck in `test/titration-reference.pqi` equilibrates the full inventory independently at each cumulative dose using the same pinned `phreeqc.dat`. Each snapshot must conserve sodium and chloride within 10⁻¹¹ mol and have a charge residual below 10⁻¹¹ equivalents. At equivalence the computed pH is 6.9892. A separate check uses a ±0.05 pH window around the approximately neutral endpoint observed in HCl–NaOH titrations. [USGS PHREEQC release](https://www.usgs.gov/software/phreeqc-version-3) · [Metrohm experimental endpoint](https://www.metrohm.cn/en/applications/application-notes/aa-t-001-100/an-t-236.html)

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

Hostinger installs the locked dependency during deployment. Node serves the frontend and `/api/aqueous` from the same origin on its assigned port. The application requires no custom environment variables. PHREEQC reads its bundled thermodynamic reference file. Experiment records use browser local storage, so a local preview and a deployed domain have separate archives. Static assets use release-versioned URLs and ETag revalidation so browsers and the Hostinger CDN do not retain stale module combinations after a deployment.

To recreate an upload from a release commit, run `git archive --format=zip --output=matter-lab-hostinger.zip HEAD` at that commit. The archive excludes the repository's marketing collateral through `.gitattributes`. To check the deployment in a browser, run the dilution example, save it, reload, and choose **Archive → Replay and verify**. The two-action example should verify three snapshots.

[Hostinger Node.js deployment guide](https://www.hostinger.com/support/how-to-deploy-a-nodejs-website-in-hostinger/) · [USGS PHREEQC documentation](https://www.usgs.gov/software/phreeqc-version-3)
