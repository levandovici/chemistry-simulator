# MATTERLAB vertical marketing kit

Live product: <https://lab.michitai.com/>
Current release referenced by this kit: **v1.3.0** (`80f601e`)

## Core positioning

**MATTERLAB is a solver-backed virtual chemistry bench for experiments that need to be inspected, repeated, and verified.**

It is not a generic animation or a chatbot wrapper. Aqueous readings are calculated on the server with a pinned WebAssembly build of IPhreeqc and the bundled `phreeqc.dat` thermodynamic database. Each run keeps the ordered actions, readings, model revision, solver and database fingerprints, generated-input fingerprint, and final beaker inventory. A saved aqueous run can be replayed and checked against the saved solver output.

## Simple narrative

> Run the experiment. Keep the evidence.

MATTERLAB lets learners and trainees manipulate a chemistry bench in the browser while preserving the scientific chain of custody behind every reading. The interface shows the action log, numerical result, equilibrium inventory, model assumptions, and replay status together, making the difference between an illustrative simulation and a verifiable calculation explicit.

## Approved proof points

Use these claims with the precise qualifiers shown.

- **PHREEQC-backed aqueous equilibrium:** The aqueous bench uses a pinned WebAssembly build of IPhreeqc and `phreeqc.dat` on the server.
- **Reference-checked titration:** Six HCl–NaOH titration pH values are regression-tested against standalone USGS PHREEQC 3.8.6-17100 within 10⁻⁸ pH units.
- **Replayable records:** Saved aqueous runs include the ordered actions, readings, model revision, engine/database fingerprints, generated-input fingerprint, and final inventory. Replay compares the saved record with a fresh solver run.
- **Inspectable final contents:** v1.3.0 reports materials added, final element totals, solvent water mass, and positive-equilibrium species.
- **Browser-based bench:** The aqueous bench, ideal-gas chamber, notebook, archive, and gas-run CSV export run in the browser. Experiment records use browser local storage for the current site origin.
- **Self-contained deployment:** Node.js 22 or 24 serves the application. It requires no GPT service or external AI API key.

## Honest boundaries

Do not position MATTERLAB as a replacement for laboratory validation, chemical safety review, analytical measurement, process design, or compliance software. The current aqueous model starts with pure water, assumes complete reagent dissolution, excludes gas exchange and mineral precipitation, supports a limited reagent cabinet, and provides qualitative rather than spectral color. The gas chamber uses ideal-gas equations and does not simulate reactions or real-gas effects.

## Message hierarchy

1. **Credibility:** calculations expose model, solver, database, and action provenance.
2. **Learning by doing:** users dispense, dilute, heat, titrate, and run gas experiments rather than watching a fixed animation.
3. **Repeatability:** saved runs can be re-opened and replayed against fresh solver output.
4. **Low-friction access:** browser-based, self-contained, and deployable as a small Node application.

## Brand voice

Precise, calm, transparent, and laboratory-minded. Prefer verbs such as *measure, calculate, inspect, save, replay,* and *verify*. Avoid hype such as *revolutionary, flawless, perfect,* or *replacement for the lab*.

Useful phrases:

- “A chemistry bench that shows its work.”
- “Run the experiment. Keep the evidence.”
- “Solver-backed chemistry, replayable in the browser.”
- “Every reading keeps its assumptions attached.”
- “Built for inspection, not just illustration.”

## Visual direction for vertical or portrait layouts

The source interface uses a restrained laboratory palette:

- Deep lab green: `#12302d`
- Ink green: `#17332d`
- Paper: `#f5f5ee`
- Off-white: `#fffef9`
- Pale reagent green: `#c8e7aa`
- Accent orange: `#df6e42`

Recommended portrait one-page structure:

1. Deep-green header with the MATTERLAB wordmark style and one vertical-specific headline.
2. Browser bench screenshot or cropped beaker/titration panel.
3. Three proof-point cards: **Solver-backed**, **Replayable**, **Inspectable**.
4. One workflow strip: **Dispense → Equilibrate → Record → Replay**.
5. Honest-boundary footnote in small type.
6. CTA: **Open the live bench — lab.michitai.com**.

## CTA language

Primary CTA: **Open the live bench**

Secondary CTAs:

- **Try the acid–base titration**
- **Replay a saved run**
- **Inspect the final beaker contents**
- **Download the gas-run CSV**

## Kit contents

- `messaging-matrix.md` — audience pains, promises, proof, objections, and CTAs.
- `launch-copy.md` — v1.3.0 announcement, social, newsletter, and outreach copy.
- `verticals/higher-education.md` — universities, colleges, and teaching laboratories.
- `verticals/secondary-education.md` — secondary schools, STEM programs, and outreach.
- `verticals/water-environmental-training.md` — water, environmental, and geochemistry training.
- `verticals/lab-workforce-training.md` — laboratory onboarding, EHS, and workforce training.
- `assets/9x16/` — rendered 1080×1920 PNGs for stories, vertical ads, and portrait one-pagers.
- `scripts/render_vertical_assets.py` — regenerates the PNG assets with Pillow.

## Rendered 9:16 assets

The rendered master and vertical-specific images are 1080×1920 PNG files:

- `assets/9x16/matterlab-master-9x16.png`
- `assets/9x16/matterlab-higher-education-9x16.png`
- `assets/9x16/matterlab-secondary-education-9x16.png`
- `assets/9x16/matterlab-water-training-9x16.png`
- `assets/9x16/matterlab-workforce-training-9x16.png`

Regenerate them after copy or brand changes with:

```sh
python -m pip install -r marketing/scripts/requirements.txt
python marketing/scripts/render_vertical_assets.py
```
