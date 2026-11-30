# Matter Lab milestones

## M0. Gas chamber baseline verified

The default run heats 0.08 mol of dry air from 20 to 100 degrees Celsius in a sealed 2 L vessel. An independent SI calculation using PV = nRT agrees with the implementation at 0, 10, and 20 seconds within 0.0001 kPa. Pressures are 97.4954, 110.7985, and 124.1017 kPa. Model density stays at 1.1586 kg/m3. The earlier browser check confirmed that a saved run reopened after reload.

## M1. Verified aqueous experiments

Build the periodic-table stockroom and runtime bench. Start with dilution, titration, and precipitation. Use PHREEQC with a pinned thermodynamic database. Compare numerical results against USGS reference outputs and independent measurements where available. Check element and charge balances, apply metric-specific tolerances, flag unsupported conditions, and save the action log and model versions for replay.

[USGS PHREEQC examples](https://water.usgs.gov/water-resources/software/PHREEQC/documentation/phreeqc3-html/phreeqc3-62.htm)

**Implemented:** Stockroom dosing, dilution, equilibrium precipitation, and the fixed 25 °C HCl–NaOH titration support live measurement and browser archive replay. The titration has six standalone PHREEQC reference points, element and charge checks, and a saved dose curve. Calcite and gypsum precipitate or redissolve at thermodynamic equilibrium; calcite mass, element balance, and redissolution are checked against an independent batch reference. Nucleation, precipitation kinetics, and additional minerals remain open.

## M2. Achievements unlock validated combinations

- First Mix. Complete a supported dilution within its concentration tolerance. Unlock the titration challenge.
- Endpoint Found. Reach the specified pH within tolerance and save the dose curve. Unlock the precipitation challenge.
- Crystal Finder. Predict and observe a supported solid within the reference tolerance. Unlock its product card.
- Reproducible Result. Replay a saved run within the verification tolerances. Unlock run comparison and the market view for eligible outputs.

Unlocks persist with the experiment archive. Scientific targets determine progression.

The bench now derives First Mix and Endpoint Found from saved aqueous runs, including older records. First Mix checks sodium and chloride molalities after a NaCl dilution against the salt dose divided by the water mass, within 1e-10 mol/kg water. It unlocks the titration target. Endpoint Found requires a saved dose curve with a measured pH within 0.02 of the equivalence reference (6.98918). Free experimentation remains available throughout. A verified replay unlocks final-reading comparison. Endpoint Found unlocks Crystal Finder. A prediction made before dosing and saved with the two-step calcite reference batch unlocks its product card when the mineral matches and the amount is within 1e-11 mol of the batch reference. The card reports modeled yield and an unranked market status. Sourced market comparisons remain open.

## M3. Global market benchmark rankings

Rank verified outputs by USD per kilogram of the matching saleable grade. Add a separate batch benchmark estimate based on the modeled recovered product mass at that grade. For solutions, use a matching concentration and price basis. Rank only comparable products. Record material identity, grade, quote type, market, original currency and unit, source, and quote date. Display stale prices with their date. Keep unmatched products unranked and preserve a dated price snapshot with each saved comparison. Market changes affect rankings without changing unlocks.

Start with World Bank Pink Sheet monthly series and use LME benchmark data for matching metal grades where data rights permit. Commodity benchmarks describe a reference market. The batch estimate excludes operating and selling costs.

[World Bank commodity prices](https://www.worldbank.org/en/research/commodity-markets)
[London Metal Exchange official prices](https://www.lme.com/en/market-data/reports-and-data/lme-official-prices)

## First end-to-end acceptance test

Add a material to a running aqueous experiment, reproduce the result from the action log, earn the corresponding unlock once, and open its product card. Confirm that the card shows either a sourced and dated matching benchmark or an unranked status.

## M1a. Scientific beaker optics and contact effects

**Implemented initial inventory and inspection controls:** the complete periodic table is browsable with stocked elements highlighted, the stockroom exposes pure water and titration supplies, the bench records final element/species inventories, supported solutions carry a qualitative colorless label, and the beaker offers a white inspection backdrop. Spectral color, calibrated vessel geometry, turbidity, quantitative precipitation appearance, pour dynamics, and contact-time effects remain open below.

- Use a neutral viewing background and calibrated vessel geometry. Derive liquid height from volume and vessel cross-section. Show the meniscus, refraction, and graduations. Record vessel type and viewing conditions with reference samples.
- Give each periodic-table entry an appearance reference for documented forms. Store phase, allotrope, surface condition, and temperature with each reference. Elements with limited appearance data explicitly show that gap.
- Derive supported solution colors from dissolved species and their concentrations. Use measured absorption spectra and Beer-Lambert transmission for clear solutions within the validated range. Account for the optical path and lighting. Model scattering separately where measured turbidity data exists. Keep color qualitative or unspecified when the required data is absent.
- Separate the instant of contact, local mixing, and the final state. Animate the physical pour using vessel geometry. Use a calibrated mixing model for spatial plumes, and rate laws for timed changes. PHREEQC determines supported equilibrium states. Render solids, bubbles, and temperature changes from modeled phase amounts, gas release, and energy balances, with timing shown only when supported.
- Validate clear water and dilute salt as clear, a documented indicator transition against reference measurements, and a supported precipitate against its equilibrium solid mass. Check liquid height and appearance at multiple volumes and concentrations. A clear control should show no spurious color change, bubbles, or cloudiness. Visual effects do not earn achievements on their own.

[Beer-Lambert law](https://goldbook.iupac.org/terms/view/B00626)
[PHREEQC equilibrium phases](https://water.usgs.gov/water-resources/software/PHREEQC/documentation/phreeqc3-html/phreeqc3-13.htm)

## Version control and release standards

- Keep each commit focused on one change that can be reviewed and verified independently. Use an imperative subject that names the change, such as "Validate replay against saved solver output". Add a commit body when the reason, assumptions, or compatibility impact needs explanation.
- Commit source, tests, the dependency lockfile, and model documentation. Keep generated release ZIPs and installed dependencies outside Git history.
- Run a clean dependency install and npm test before packaging releases. Check scientific changes against documented reference cases and record the tolerance, solver version, and database version. Check changes to glassware and effects in a browser against the visual acceptance cases.
- Keep browser asset query versions synchronized with `package.json` before packaging so cached module combinations cannot cross release boundaries.
- Keep marketing assets marked `export-ignore` so deployment archives contain the application rather than promotional collateral.
- Package each release from an identified commit. Keep the release version, commit ID, and verification results together so the uploaded build can be reproduced.
