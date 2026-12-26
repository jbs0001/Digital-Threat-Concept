=== CAIRN-PLN-001 | Systems Engineering Management Plan | Management | B | 2026-06-10
hist: A 2026-01-15 First issue; B 2026-06-10 Digital thread checks added to review entry criteria
## Purpose
This plan sets out how the engineering work is organised, reviewed and controlled from concept to acceptance.

## Life cycle and reviews
| Review | Date | Baseline | Main entry criterion |
|---|---|---|---|
| System Requirements Review | 2026-03-12 | FBL | Every need has a system requirement |
| Preliminary Design Review | 2026-06-04 | ABL | Every system requirement is allocated |
| Critical Design Review | 2026-08-27 | PBL | Every computed requirement passes |
| Network test readiness | 2026-11-10 | PBL-1 | Tracker software tests pass |
| System Verification Review | Planned, 2027 | | No open major problem report |

A review does not start while the automated thread check reports a broken link or a conflicting value.

## Roles
| Role | Responsibility |
|---|---|
| Chief engineer | Technical decisions and the change board |
| Systems lead | Requirements, model and traceability |
| Hardware lead | Unit design, mass and power budgets |
| Software lead | Fusion, gateway and management software |
| Verification lead | Test planning, evidence and accreditation |
| Safety and security lead | Hazard and security assessments |

## Technical budgets
Five budgets are tracked monthly because they have the least room or the most owners.

{{params:grossMass,massMargin,powerMargin,coolingMargin,psrRangeMargin,endToEndLatency}}

The mass margin is the tightest. Any change that adds more than {{p:massMargin}} breaks SYS-150.

## Trade studies
Decisions with more than one workable option get a short trade study with scored criteria and a sensitivity check. CAIRN-CON-003 and CAIRN-ANA-009 are examples.

## Tools
Text files under Git hold the model, analysis, software and document sources. CAIRN-PLN-003 covers the digital thread in detail.

=== CAIRN-PLN-002 | Configuration Management Plan | Management | A | 2026-02-02
hist: A 2026-02-02 First issue
## Purpose
This plan says what is controlled, how it changes, and how a past state can be recovered.

## Controlled items
| Item | Identifier | Where it is controlled |
|---|---|---|
| Requirement | SYS, HW and SW numbers with a revision letter | SysML v2 model |
| Design parameter | P number | SysML v2 model |
| Document | CAIRN number with a revision letter | Document source files |
| Part | CRN number | Bill of materials |
| Software | Three-part version number | Software repository |
| Evidence | Verification case number | Evidence files |

## Change process
1. Anyone may raise a problem report (PR) or a change request (ECR).
2. The author lists each parameter and requirement that changes, with old and new values.
3. The digital thread computes the effect on every measure and lists the artifacts reached.
4. The change board approves, rejects or returns the request. A rejected request may be revised.
5. The model changes first. Documents, analyses and CAD are rebuilt from it.
6. Verification cases reached by the change are run again before the request closes.

## Change classes
**Class 1** affects a system requirement, safety, an external interface or a baselined budget. The change board decides. **Class 2** affects none of these. The responsible lead decides.

## Baselines
{{baselines}}

Any baseline can be rebuilt by reversing the approved requests that followed it, since each one holds its old values.

## Suspect links
When a requirement gets a new revision, each artifact written against the earlier revision becomes suspect. It stays suspect until someone confirms or updates it. Suspect links are listed in the thread console.

## Change requests to date
{{ecrs}}

=== CAIRN-PLN-003 | Digital Thread and MBSE Plan | Management | C | 2026-12-26
hist: A 2026-02-05 First issue; B 2026-11-12 AI assistant rules added; C 2026-12-26 Engineering domains and plain language
## Purpose
This plan explains how engineering data stays connected, so that a question about any one item can be answered from the whole record.

## Principle
The SysML v2 model is the authoritative source of truth. A value or a requirement is written once, in the model. Everything else refers to it.

{{fig:thread|How data moves from the model to each artifact and back as evidence.}}

## Model organisation
| File | Holds | SysML v2 idea used |
|---|---|---|
| 01 Metadata | Tags for units, revisions and evidence | Metadata definitions extend the language without a profile |
| 02 Parameters | Controlled inputs and computed measures | A specialised part definition inherits the inputs its formulas use |
| 03 Needs | Stakeholders and needs | Requirement usages with stakeholder parameters |
| 04 Architecture | Parts, ports and connections | Definitions are reusable types, usages are parts in context |
| 05 Requirements | All requirements | Require constraints make a requirement computable |
| 06 Use cases | Actors and objectives | Include use case for shared behaviour |
| 07 Behaviour | Unit states and the processing chain | State and action definitions with typed flows |
| 08 Traceability | Derivation and satisfaction | Derivation connections and satisfy statements |
| 09 Verification | Verification cases | Verify statements inside an objective |
| 10 Views | What each audience sees | Views expose named elements only |

## Links that are derived, not typed
A link that someone types can go stale. Where possible the thread finds links in the work itself.

- A document links to each parameter, requirement and test case that it uses.
- Source code links through trace tags beside the function.
- Tests link through requirement markers that run with the test.
- CAD and the bill of materials link through the parameters that size and weigh them.

## Engineering domains
Every item belongs to one of eleven engineering domains. The domain says which discipline owns the item. It does not limit who may use it.

{{domains}}

The opening page of the console is a web of about fifty key items under plain names, grouped by the domain that owns them, with the threads between them. Pointing at a name lights only its own threads. Clicking it puts it in the center with everything it touches. One button shows every item and thread. A document opens beside the web, at the passage that names the chosen item. Every number the pipeline writes into a document keeps its link to the model, so a reader can go from the printed number to its source, and a proposed change can be read with the old and new numbers marked. The build stops if a document link has no passage to land on. It answers a question that a requirements matrix cannot: which disciplines must talk to each other, and about what. Each connection has a sentence that says what passes between the two teams, with real examples behind it. A change is told as a short story that draws its threads chapter by chapter, in the order a person would ask about it: the idea, what moves, which promises are affected, what must be checked again, who has to update their work, whether it is still safe, and how it ended.

The plain names and sentences are kept in docs/plain_language.json. The build fails if a connection or a kind of link has no plain sentence. Numbers in the stories come from the model formulas, so only the opening and closing sentences are written by hand.

## Automated checks
The build fails if a document refers to an unknown identifier, if a formula cannot be evaluated, or if the model does not parse. It reports, without failing, requirements with no verification, suspect links and failed results.

## Rules for AI assistants
- An assistant is always labelled as AI.
- It answers from the thread and cites the identifiers it used.
- It may draft a change. It cannot approve one or alter a baseline.
- Computed values come from the model formulas, never from the assistant's own arithmetic.

=== CAIRN-PLN-004 | Risk Management Plan and Register | Management | E | 2026-12-26
hist: A 2026-02-12 First issue; B 2026-08-27 Reviewed at CDR; C 2026-12-15 December review; D 2026-12-26 Turn model and 12 unit runs; E 2026-12-26 Ice analysis finished
## Purpose
This document explains how risks are scored and lists the present register.

## Scoring
Likelihood and consequence are scored from 1 to 5. The score is their product. A score of 12 or more needs a funded mitigation. A score of 6 to 11 needs a plan. Lower scores are watched.

## Register
| ID | Risk | L | C | Score | Response |
|---|---|---|---|---|---|
| RSK-01 | Added equipment takes gross mass over SYS-150 | 2 | 4 | 8 | ECR-004 is rejected. ECR-008 needs 105 kg of the {{p:massMargin}} margin |
| RSK-02 | Speed error in turns returns with real, less regular manoeuvres | 2 | 3 | 6 | SYS-070 now passes with the turn model of ECR-006. Check it with recorded traffic |
| RSK-03 | Ice on the antenna face shortens detection range below SYS-210 | 4 | 4 | 16 | Decide ECR-008. No site with freezing rain until PR-005 is closed |
| RSK-04 | Simulation evidence is challenged by the regulator | 3 | 4 | 12 | Accredit for a narrow use and plan flight trials. See CAIRN-MSV-004 |
| RSK-05 | Shelter leaks at the cable entry | 3 | 3 | 9 | Redesign the gland plate and repeat the test. See PR-002 |
| RSK-06 | Power module supply from one source ends | 2 | 4 | 8 | Buy life-of-type spares at the first production lot |
| RSK-07 | Satellite interference outlasts holdover | 2 | 3 | 6 | Holdover reaches {{p:holdoverError}} in {{p:holdoverHours}}, well inside SYS-260 |
| RSK-08 | Large networks overload the fusion node | 2 | 3 | 6 | Accuracy is shown to 12 units for SYS-140. Processor load still has to be measured on the target computer |

## Trends
RSK-01 fell back to 8 when ECR-004 was rejected. RSK-03 rose to 16. Its cause changed from strength, which proved ample, to radar performance. RSK-06 fell after a second supplier passed a sample test in the notional scenario.

=== CAIRN-PLN-005 | Integrated Logistics Support Plan | Management | A | 2026-06-18
hist: A 2026-06-18 First issue at the allocated baseline
revs: SYS-150=A, HW-040=A
## Purpose
This plan describes how units are maintained, supplied and moved during service.

## Maintenance concept
| Level | Where | Who | Work |
|---|---|---|---|
| Organisational | On site | One technician | Replace line replaceable units, filters and fluids |
| Intermediate | Regional depot | Depot team | Repair modules, pumps and the drive |
| Supplier | Supplier site | Supplier | Repair power modules and the secondary radar interrogator |

The target is replacement of any unit within 60 minutes, set by SYS-250. The plan assumes a mean down time of {{p:meanDownTime}}, which includes travel.

## Preventive tasks
| Task | Interval | Time |
|---|---|---|
| Generator oil and filters | 500 h | 60 min |
| Coolant level and sample | 6 months | 20 min |
| Slewing bearing grease | 6 months | 30 min |
| Rotary joint inspection | 12 months | 90 min |
| Encoder check against a sun track | 12 months | 45 min |
| Earth resistance measurement | 12 months | 30 min |

## Spares
Each region holds one drive motor, two coolant pumps, four power modules, one interrogator receiver and one oscillator for every four units.

## Transport
The unit travels as one trailer. The transport gross mass limit is 12500 kg and the antenna assembly limit is 750 kg. Crews must check the axle load ticket before each move under SYS-150 and HW-040.

## Training
Technicians take a five day course with a practical test that includes the interlock chain in SYS-280. Setup crews complete three supervised deployments before working alone.
