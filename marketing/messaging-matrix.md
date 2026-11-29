# MATTERLAB vertical messaging matrix

Live product: <https://lab.michitai.com/>

| Vertical | Audience pain | MATTERLAB promise | Proof to lead with | Likely objection | Best first CTA |
| --- | --- | --- | --- | --- | --- |
| Higher education and teaching labs | Students get limited bench time; pre-lab work is often passive; numerical results can be difficult to trace back to actions and assumptions. | A browser bench for pre-lab, lecture demonstration, and post-lab review where every action and reading remains inspectable. | PHREEQC-backed aqueous equilibrium; reference-checked HCl–NaOH titration; action-log replay; final species and element inventory. | “Is the reagent cabinet large enough for my course?” Position current release as a focused equilibrium and titration bench, not a complete curriculum. | **Try the acid–base titration** |
| Secondary education and STEM outreach | Wet-lab access, safety supervision, consumables, and preparation time can limit hands-on chemistry. | A safe interactive bench for exploring dilution, temperature, titration, the periodic table, and gas laws before or alongside physical lab work. | Browser access; visible action notebook; colorless/inventory inspection; ideal-gas chamber with CSV export. | “Is it rigorous enough?” Emphasize pinned solver/database, documented assumptions, and honest model boundaries. | **Open the live bench** |
| Water and environmental training | Learners can memorize pH and dilution rules without seeing how equilibrium, ionic strength, and species inventories connect. | A small equilibrium sandbox for training concepts in pH, dilution, conservative ion mass balance, and speciation. | `phreeqc.dat`; dissolved element totals; final positive-equilibrium species; replayable solver input. | “Can it model real treatment plants or environmental samples?” No; current scope excludes precipitation, gas exchange, and complex matrices. Position it for concept training. | **Inspect the final beaker contents** |
| Laboratory workforce and EHS training | New staff may consume materials and supervisor time while learning protocol order, documentation habits, and cause-effect relationships. | A repeatable dry-run environment for practicing sequence, measurement, and record review before touching a physical bench. | Ordered action log; saved-run archive; replay verification; documented solver/database provenance. | “Is this a substitute for SOP qualification?” No; position it as preparation and documentation training, not sign-off or competency certification. | **Practice a documented run** |
| Science communication and outreach | Chemistry demos are often visually engaging but scientifically opaque. | A live demonstration bench that can show both the experiment and the evidence behind the numbers. | Notebook, equilibrium inventory, model notes, and archive replay in the same interface. | “Will audiences understand the detail?” Lead with the beaker and titration curve; keep inventory as a reveal for advanced audiences. | **Run a live demo** |

## Message by funnel stage

### Awareness

Headline: **A chemistry bench that shows its work.**

Short copy: MATTERLAB combines a browser-based aqueous bench and gas chamber with solver provenance, action logs, and replayable records.

### Consideration

Headline: **Move beyond fixed chemistry animations.**

Short copy: Users choose the actions. PHREEQC calculates aqueous equilibrium after each step. The notebook records the sequence, and saved runs can be replayed against fresh solver output.

### Evaluation

Headline: **Inspect the evidence behind each reading.**

Short copy: Review the ordered actions, pH and ionic-strength snapshots, final species inventory, model revision, solver/database fingerprints, and generated-input fingerprint.

### Conversion

Headline: **Start with one experiment.**

Short copy: Open the live bench, run the reference HCl–NaOH titration, save the result, and use **Replay and verify** in the archive.

## Objection-handling copy

### “Virtual labs are often just animations.”

MATTERLAB’s aqueous readings are produced by a solver, not keyed to a pre-recorded animation. The interface exposes the action sequence and stores solver, database, and input fingerprints with saved runs.

### “Can I trust the chemistry?”

Trust is bounded and checkable. The titration regression compares six pH values with standalone USGS PHREEQC 3.8.6-17100 within 10⁻⁸ pH units. The documentation also states what the model excludes: gas exchange, precipitation, incomplete dissolution, and complex matrices.

### “Is this enough for a full course or production laboratory?”

Not yet. The current release is a focused equilibrium, dilution, titration, and ideal-gas bench. It is most useful as a teaching, training, demonstration, and reproducibility layer—not a complete laboratory curriculum or operational decision tool.

### “Where are user records stored?”

Experiment archives use browser local storage for the current site origin. That keeps the workflow simple, but records do not roam between browsers or devices.

## Proof-point usage rules

- Say **“reference-checked”** only when referring to the documented regression cases.
- Say **“PHREEQC-backed”** rather than **“PHREEQC-certified.”**
- Say **“replay verification compares fresh solver output with the saved record”** rather than **“proof of correctness.”**
- Say **“final equilibrium species reported by PHREEQC”** rather than **“everything chemically present.”**
- Do not claim privacy compliance, accessibility compliance, curriculum alignment, learning outcome improvement, cost reduction, or safety certification without separate evidence.
