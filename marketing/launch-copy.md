# MATTERLAB v1.3.0 launch copy

Live product: <https://lab.michitai.com/>
Release: **v1.3.0** (`80f601e`)

## Release headline options

1. **MATTERLAB v1.3.0 makes the final beaker inspectable**
2. **Run the experiment. Keep the evidence.**
3. **Aqueous experiments now end with an auditable inventory**
4. **The virtual bench now reports what is in the beaker**

## Release summary

MATTERLAB v1.3.0 adds a final beaker inventory to the aqueous bench. Each calculated run now reports the materials added, final element totals, solvent water mass, and positive-equilibrium species reported by PHREEQC. Saved runs retain the reporting-input fingerprint, so archive replay can check both the readings and the final contents.

The release also expands the periodic-table stockroom. The complete table is browsable, stocked elements remain highlighted, and the supply view includes pure water plus the fixed-protocol titration stocks. A qualitative colorless indicator and white inspection backdrop make the current solution state easier to review without overstating what the model knows.

## Short announcement

**MATTERLAB v1.3.0 is live.** The aqueous bench now reports final element totals, equilibrium species, solvent water mass, and materials added for every run. Saved experiments keep the reporting-input fingerprint and can be replayed against fresh solver output. The periodic-table stockroom is also fully browsable, with stocked reagents highlighted and a white beaker-inspection backdrop available.

Open the live bench: <https://lab.michitai.com/>

## Long-form announcement

A virtual chemistry bench should not hide the calculation behind the beaker.

MATTERLAB v1.3.0 makes the final state of an aqueous experiment inspectable. After dispensing reagents, diluting, heating, or titrating, users can review the materials added, final element totals in moles, solvent water mass, and positive-equilibrium species reported by PHREEQC. The inventory is saved with the run and checked during archive replay along with the solver, database, generated input, and step-by-step readings.

The stockroom also becomes easier to explore. The complete periodic table is browsable, elements represented in the supply cabinet remain highlighted, and the supply list includes pure water and the fixed-protocol acid–base titration stocks. The beaker now carries a qualitative colorless label for the currently supported stock solutions, plus a white backdrop for visual inspection.

The scientific boundaries remain explicit. MATTERLAB does not yet calculate spectral color, turbidity, precipitation appearance, gas exchange, or mineral precipitation. The current release is a focused, verifiable equilibrium and titration bench—not a replacement for laboratory measurement or process design.

Try it at <https://lab.michitai.com/>.

## Social posts

### LinkedIn — product-led

A chemistry simulation can be visually polished and still hide the most important part: the calculation.

MATTERLAB v1.3.0 takes the opposite approach. The aqueous bench now reports the final beaker inventory—materials added, element totals, solvent water mass, and positive-equilibrium species calculated through PHREEQC. Saved runs retain solver, database, input, and reporting fingerprints, then replay against fresh solver output.

It is a small release with a clear principle: a virtual bench should show its work.

Live bench: https://lab.michitai.com/

### LinkedIn — education-led

Students often see a titration curve before they can inspect the assumptions behind it.

MATTERLAB’s browser-based aqueous bench keeps the action sequence, pH readings, ionic strength, final species inventory, and model provenance together. In v1.3.0, learners can also browse the complete periodic-table stockroom and inspect the final contents of the beaker after each saved experiment.

Useful for pre-lab, demonstrations, and post-lab review where reproducibility matters.

Try the HCl–NaOH titration: https://lab.michitai.com/

### X / short post

MATTERLAB v1.3.0: the aqueous bench now reports final element totals, equilibrium species, solvent mass, and added materials—and archive replay checks the inventory as well as the readings.

Run the experiment. Keep the evidence.
https://lab.michitai.com/

### Release-note post

New in MATTERLAB v1.3.0:

- final beaker inventory with materials, element totals, solvent water, and equilibrium species
- inventory and reporting-input verification during archive replay
- fully browsable periodic-table stockroom
- pure water and titration supplies in the stockroom catalog
- qualitative colorless status and white inspection backdrop

https://lab.michitai.com/

## Email / newsletter copy

### Subject options

- MATTERLAB v1.3.0: inspect what is in the beaker
- New: replayable chemistry runs with final species inventories
- A virtual chemistry bench that shows its work

### Email body

Hello,

MATTERLAB v1.3.0 is now available at lab.michitai.com.

This release makes aqueous experiments easier to inspect after the final calculation. The bench now lists materials added, final element totals, solvent water mass, and positive-equilibrium species reported by PHREEQC. When a run is saved, that inventory is stored with the solver and input provenance; replay checks both the step-by-step readings and the final contents.

The periodic-table stockroom is also fully browsable, with stocked elements highlighted and pure water and titration supplies included in the catalog.

If you teach or train aqueous equilibrium, titration, dilution, or scientific recordkeeping, start with the fixed HCl–NaOH titration and use **Archive → Replay and verify** after saving the run.

Open MATTERLAB: https://lab.michitai.com/

## Outreach snippets

### Instructor outreach

I built MATTERLAB as a solver-backed browser bench for chemistry teaching. It is not a fixed animation: students choose actions, PHREEQC calculates aqueous equilibrium, and the saved record can be replayed against fresh solver output. The new v1.3.0 release adds final species and element inventories, making it useful for discussing what “equilibrium composition” means after a titration or dilution. The live bench is at https://lab.michitai.com/.

### STEM coordinator outreach

MATTERLAB is a browser-based chemistry bench that lets learners explore dilution, temperature, titration, and gas laws without consumables or a local install. Its distinguishing feature is evidence: every run keeps the ordered actions, readings, assumptions, and solver provenance together. You can try it directly at https://lab.michitai.com/.

### Water-training outreach

MATTERLAB is a small, transparent aqueous-equilibrium sandbox for training concepts such as pH, dilution, ionic strength, dissolved element totals, and speciation. It uses a pinned PHREEQC engine/database and now reports final equilibrium species inventories. It is scoped for concept training rather than treatment-plant or compliance modeling. The live bench is at https://lab.michitai.com/.

## Advertisement copy blocks

### 25 words

Solver-backed chemistry in the browser. Dispense, dilute, heat, and titrate; inspect the final beaker; replay saved runs against fresh solver output.

### 50 words

MATTERLAB is a virtual chemistry bench built for inspection. PHREEQC calculates aqueous equilibrium after each action, while the notebook preserves readings, assumptions, solver provenance, and final species inventories. Save a run, return later, and replay it against fresh solver output. Open the live bench at lab.michitai.com.

### 90 words

Most chemistry simulations show the result. MATTERLAB also preserves the evidence. In the aqueous bench, users dispense stocked reagents, dilute with pure water, adjust temperature, or run a fixed HCl–NaOH titration. PHREEQC calculates equilibrium after each action, and v1.3.0 reports final element totals, solvent water mass, and positive-equilibrium species. Saved runs retain action, solver, database, input, and reporting fingerprints for replay verification. The gas chamber adds an ideal-gas thermodynamics exercise with CSV export. MATTERLAB is browser-based, self-contained, and explicit about its model boundaries. Try it at lab.michitai.com.

## Pull quotes

- “A chemistry bench that shows its work.”
- “Run the experiment. Keep the evidence.”
- “Every reading keeps its assumptions attached.”
- “Built for inspection, not just illustration.”
- “The final beaker is part of the record.”

## Do not say

- “Accurate for all chemistry”
- “A replacement for laboratory experiments”
- “PHREEQC-certified”
- “Suitable for compliance, safety sign-off, or process design”
- “AI-powered”
- “Unlimited reagents”
- “Spectrally accurate solution color”
