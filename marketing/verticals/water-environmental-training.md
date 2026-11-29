# Vertical one-pager: Water and environmental training

**CTA:** Inspect the final beaker at <https://lab.michitai.com/>

## Headline

**Make aqueous equilibrium visible, measurable, and replayable.**

## Audience

Water-quality educators, environmental science instructors, geochemistry trainers, utility training teams, and workforce programs introducing aqueous chemistry concepts.

## The problem

Learners can memorize pH, dilution, and alkalinity relationships without understanding what equilibrium means in the solution. Field and treatment chemistry add complexity quickly, making it difficult to isolate concepts such as ionic strength, conservative mass balance, and speciation.

## The MATTERLAB pitch

MATTERLAB provides a small, transparent equilibrium sandbox. Users can add supported salts, dilute with pure water, adjust temperature, or run a fixed strong acid–strong base titration. PHREEQC calculates the aqueous response, and v1.3.0 exposes the final inventory: materials added, element totals, solvent water mass, and positive-equilibrium species.

## Best-fit training use cases

1. **pH and alkalinity foundations:** compare sodium bicarbonate addition with the fixed HCl–NaOH titration.
2. **Dilution and concentration:** track dissolved element totals as pure water is added.
3. **Ionic strength intuition:** observe how ionic strength changes with reagent dose and dilution.
4. **Speciation discussion:** inspect positive-equilibrium species and discuss why trace species appear in the inventory.
5. **Reproducibility practice:** replay a saved action sequence and verify the solver output before drawing conclusions.

## Proof points

- Uses a pinned WebAssembly build of IPhreeqc and the bundled `phreeqc.dat` database.
- Reports pH, temperature, ionic strength, dissolved element totals, solvent water mass, and positive-equilibrium species.
- The titration regression compares six pH values with standalone USGS PHREEQC 3.8.6-17100 within 10⁻⁸ pH units.
- Mass-balance regression checks conserve sodium and chloride within documented tolerances.
- Saved runs expose generated-input and reporting-input fingerprints.

## Training framing

Use MATTERLAB to isolate mechanisms before introducing matrix effects, precipitation, redox complexity, gas transfer, or treatment-process constraints. It is a controlled concept bench: useful because its assumptions are narrow and visible.

## Honest boundary

MATTERLAB is not a water-treatment design tool, compliance calculator, or substitute for sample analysis. The current model excludes mineral precipitation and gas exchange, uses a limited reagent cabinet, assumes complete dissolution, and does not represent complex environmental matrices.

## Ready-to-use copy

### 50-word version

MATTERLAB is a transparent aqueous-equilibrium sandbox for water and environmental training. Learners can explore pH, dilution, ionic strength, and speciation with PHREEQC-backed calculations, then inspect the final species inventory and replay the saved experiment. It is designed for concept training—not compliance or treatment-process design.

### 100-word version

Water chemistry training often jumps from simple pH rules to complex real-world matrices. MATTERLAB creates a controlled intermediate step. In the browser, users add supported salts, dilute with pure water, adjust temperature, or titrate a fixed strong-acid sample. PHREEQC calculates equilibrium after each action, while the interface records pH, ionic strength, dissolved element totals, and the final positive-equilibrium species inventory. Saved runs retain the input and reporting fingerprints needed for replay verification. Use it to build intuition about mass balance, dilution, and aqueous speciation before introducing precipitation, gas exchange, redox chemistry, or treatment-system constraints.

## Portrait layout copy blocks

- Header: **Make equilibrium visible.**
- Proof card 1: **PHREEQC-backed** — pinned engine and `phreeqc.dat`.
- Proof card 2: **Mass-aware** — dissolved totals, solvent mass, and species inventory.
- Proof card 3: **Replayable** — saved sequences recalculate from the action log.
- Footer: **Inspect the final beaker — lab.michitai.com**
