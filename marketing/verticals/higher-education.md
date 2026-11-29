# Vertical one-pager: Higher education and teaching labs

**CTA:** Open the live bench at <https://lab.michitai.com/>

## Headline

**Give students a chemistry bench that shows its work.**

## Audience

Chemistry instructors, teaching-lab coordinators, instructional designers, and demonstration leads in universities, colleges, and community colleges.

## The problem

Students often meet equilibrium, titration, and ionic strength as equations before they understand the experiment behind them. Bench time is limited, pre-lab work can be passive, and numerical results are difficult to trace back to the exact sequence of actions and model assumptions.

## The MATTERLAB pitch

MATTERLAB is a browser-based aqueous bench where students choose the actions and the solver calculates the result. They can dispense supported reagents, dilute with pure water, adjust temperature, or run a fixed HCl–NaOH titration. The notebook keeps each step, while saved runs preserve the action sequence, readings, solver/database provenance, generated-input fingerprint, and final beaker inventory for replay verification.

## Best-fit teaching use cases

1. **Pre-lab titration rehearsal:** students dispense NaOH increments into the fixed HCl sample, observe equivalence behavior, and inspect the reconstructed dose curve.
2. **Equilibrium composition discussion:** compare pH, ionic strength, element totals, and final positive-equilibrium species after a dilution or reagent addition.
3. **Reproducibility exercise:** save a run, reload the page, open the archive, and use **Replay and verify** against fresh solver output.
4. **Lecture demonstration:** project the beaker, notebook, titration curve, and inventory while narrating each assumption.
5. **Gas-law comparison:** use the ideal-gas chamber and CSV export for a thermodynamics exercise alongside the aqueous bench.

## Proof points

- Aqueous equilibrium uses a pinned WebAssembly build of IPhreeqc and `phreeqc.dat`.
- Six HCl–NaOH titration pH values are regression-tested against standalone USGS PHREEQC 3.8.6-17100 within 10⁻⁸ pH units.
- v1.3.0 reports materials added, final element totals, solvent water mass, and positive-equilibrium species.
- Saved aqueous runs keep solver, database, input, and reporting fingerprints.
- The interface exposes model assumptions rather than hiding them.

## Suggested assignment flow

1. Run the fixed HCl–NaOH titration with cumulative doses around equivalence.
2. Save the run and export or transcribe the pH readings for discussion.
3. Reopen the archive and choose **Replay and verify**.
4. Inspect the final beaker contents and identify which species dominate.
5. Write a short explanation of what the model includes, what it excludes, and why replay verification does or does not match.

## Honest boundary

MATTERLAB is currently a focused equilibrium, dilution, titration, and ideal-gas bench. It is not a complete virtual lab curriculum. The aqueous model supports a limited reagent cabinet, assumes complete dissolution, and excludes gas exchange and mineral precipitation.

## Ready-to-use copy

### 50-word version

MATTERLAB gives students a browser-based chemistry bench where actions, readings, assumptions, and final equilibrium inventories stay connected. Use it for titration pre-lab, dilution exercises, reproducibility assignments, or lecture demonstrations. Saved runs replay against fresh PHREEQC output so students can inspect evidence rather than copy a static result.

### 100-word version

MATTERLAB is a solver-backed virtual chemistry bench for teaching equilibrium and scientific recordkeeping. Students dispense reagents, dilute, adjust temperature, or titrate in the browser. PHREEQC calculates the aqueous response after every action, while the notebook records the sequence and numerical readings. Version 1.3.0 adds final beaker inventories with materials added, element totals, solvent water mass, and positive-equilibrium species. Saved runs retain solver, database, input, and reporting fingerprints and can be replayed against fresh solver output. The result is a focused teaching environment for pre-lab practice, lecture demonstrations, post-lab review, and reproducibility exercises—without presenting the model as a replacement for laboratory measurement.

## Portrait layout copy blocks

- Header: **Give students a bench that shows its work.**
- Proof card 1: **PHREEQC-backed** — pinned engine and thermodynamic database.
- Proof card 2: **Reference-checked** — titration regression within 10⁻⁸ pH units for documented points.
- Proof card 3: **Replayable** — saved actions recalculate against fresh solver output.
- Footer: **Try the HCl–NaOH titration — lab.michitai.com**
