# CAIRN digital thread

A working digital thread over a complete, notional engineering record. The system is CAIRN, the Civil Airspace Integrated Radar Network: transportable air traffic surveillance radars that work together as one sensor. It is a civil system. No real program, site or product is described.

The record covers the engineering V from stakeholder needs to accreditation. One SysML v2 model is the source of truth, and everything else is built from it or linked to it.

## What is here

| Folder | Content |
|---|---|
| `model/` | Ten SysML v2 files: needs, requirements, architecture, use cases, behaviour, parameters with formulas, traceability, verification, views |
| `docs/src/` | Text of 52 documents. Values come in through tokens such as `{{p:rotationRate}}` |
| `docs/word/`, `docs/pdf/` | The same documents as Word and PDF files |
| `software/` | Fusion tracker, sensor registration, ASTERIX gateway, health monitor, network simulator and tests |
| `cad/` | Script, STEP and GLB assembly, parts list and general arrangement drawing |
| `docs/plain_language.json` | Plain names and sentences used on the opening page |
| `evidence/` | Test, scenario and simulator validation results |
| `changes/` | Baselines, change requests and problem reports |
| `tools/` | Builds, checks and the change script |
| `web/` | The console |

## Views in the console

| View | Question it answers |
|---|---|
| Start here | An interactive web of key items and threads in plain English: what connects to what, and how does a change ripple through it? Documents open beside the web at the exact passage, with their numbers linked to the model. |
| Overview | Where does each item sit on the engineering V, and what needs a decision? |
| Trace | What does this one item come from and lead to? |
| Impact | What happens to every margin and verdict if this value changes? |
| Requirements, Library, Changes | What is the evidence, what do the documents say, and what changed between baselines? |
| Ask AI | Four labelled agents that read the thread and cite it |

## Run the console

```
python tools/publish_web.py
python -m http.server -d web 8000
```

Open http://localhost:8000. The AI agents use Claude when the console runs as a claude.ai artifact. When you host it yourself, connect any server with an OpenAI-compatible API, such as Ollama, on the Ask AI page. The server must allow requests from the page's address (for Ollama, set `OLLAMA_ORIGINS`).

## Make a change

1. In the console, open **Impact**, set new values and copy or download the draft request.
2. `python tools/apply_change.py draft.json --check` shows which requirements change verdict.
3. `python tools/apply_change.py draft.json` writes the values into the SysML model. It refuses if a passing requirement would fail, or if the model has moved on since the request was written.
4. `tools/build_all.sh` runs the tests and scenarios again and rebuilds CAD, figures, documents and thread. Use `--fast` to skip the scenarios.

To try the loop on a request that is ready for a decision, run `python tools/apply_change.py ECR-008`. It should turn SYS-210 from failing to passing.

A few sentences in the documents discuss specific results in words. Read the affected documents after a change. The console lists them.

## What is real and what is not

| Content | Status |
|---|---|
| Software tests, network scenarios, simulator checks | Executed. Repeat them with `python tools/run_evidence.py` |
| Computed requirements and margins | Evaluated from formulas in the model, in Python and in the browser |
| SysML v2 model | Parses with no errors in the OMG reference implementation, version 0.64.0. See `tools/check_model.sh` |
| Factory and site test results | Written for the demonstration. No hardware exists |
| Dates, reviews and approvals | Fictional |
| CAD | Notional solids for illustration, not for manufacture |
| Radar data processing software | Specified only. It is not implemented |

## Findings to look for

Some gaps were placed on purpose so that the thread has something to find. Others came out of the work.

| Finding | Origin |
|---|---|
| Speed error in hard turns failed SYS-070 (PR-003, fixed by ECR-006) | Real failure and real fix. Speed error went from about 28 to 15 m/s |
| A late plot could start a false track (PR-004, fixed) | Real defect found by a test |
| 15 rpm breaks the power reserve and would not have fixed the speed error | Real result of the model and the simulation |
| 13 mm of ice cuts detection range below 60 NM (PR-005, open) | Real result of the ice analysis |
| De-icing with a larger generator breaks the mass limit (ECR-004, rejected) | Placed |
| Support plan written against old mass limits | Placed |
| Session lock has no code and no test | Placed |
| Water in the shelter (PR-002) | Placed |

## SysML v2 notes

- **Definition and usage.** `part def RadarSurveillanceUnit` is a type. `part rsu : RadarSurveillanceUnit [4]` is that type used in a network. SysML v1 blocks and part properties map to these.
- **Computable requirements.** A `require constraint` compares a model value with a limit, so a requirement can be evaluated and not only read.
- **Inheritance for analysis.** `PerformanceAnalysis :> DesignParameters` inherits every input, so formulas use plain names.
- **Conjugated ports.** `~PlotPort` reverses flow directions, so one port definition serves both ends.
- **Links as elements.** Derivation uses the standard `#derivation connection`. Satisfaction and verification use `satisfy` and `verify`.
- **Metadata in place of a profile.** `@Parameter` carries the identifier and unit. Units sit there because the formulas mix decibels, knots and nautical miles. Component masses use ISQ quantities.
- **Views expose named elements.** None uses a recursive wildcard, which tends to flood a view.
- The model reader in `tools/modelio.py` understands the style used in these files. It is not a general SysML v2 parser.
