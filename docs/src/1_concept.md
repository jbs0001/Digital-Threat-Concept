=== CAIRN-CON-001 | Concept of Operations | Concept | C | 2026-10-30
hist: A 2026-01-20 First issue; B 2026-05-07 Five second update interval; C 2026-10-30 Automatic registration added to the operating concept
## Purpose
This document describes how the Civil Airspace Integrated Radar Network (CAIRN) is used and by whom. It is written for operators, sponsors and regulators. It sets no requirements. Those are in CAIRN-SPC-001.

## The problem
A regional air picture often depends on one or two fixed radars. When a radar fails, or a storm destroys it, controllers fall back on wider procedural spacing until a repair is made. ADS-B covers much of the gap, but it relies on satellite navigation and on every aircraft carrying working equipment. Light aircraft with failed transponders and aircraft affected by satellite interference remain a gap that only primary radar closes.

Stakeholders expressed this as fourteen needs. The ones that shape the concept most are NEED-01, NEED-02, NEED-04 and NEED-05.

{{needs}}

## The concept
CAIRN is a set of identical transportable radar units that work as one sensor. Each unit carries a primary radar, a secondary radar and an ADS-B receiver on one trailer. Units send plots to a network fusion node, which corrects the small alignment error of each unit, combines all plots, and sends one track for each aircraft to the existing automation system.

{{fig:network|The reference network. Any unit can leave and the picture continues.}}

A reference network has {{p:unitCount}} at {{p:unitSpacing}} spacing. Inside {{p:dualCoverageRadius}} of the centre at least two units see each aircraft with primary radar.

## Operating modes
| Mode | Who uses it | What happens |
|---|---|---|
| Network | Controllers, network operators | All units feed the fusion node. This is the normal mode. |
| Degraded network | Controllers, network operators | One unit is out. Accuracy falls slightly and the region stays covered. |
| Stand-alone | Disaster response agency | One unit feeds a local display or automation system directly. |
| Wind stow | Network operators | The antenna turns freely with the transmitter off until the wind drops. |
| Maintenance | Technicians | The unit is locked out of the network while work goes on. |

## A day with the network
**04:10.** The unit at the south-west site loses a coolant pump. Its second pump takes over. The management centre shows the unit as degraded, and its plots stay in use.

**06:30.** The operator books a technician for the same day, because a second pump failure would take the unit out.

**10:15.** The technician puts the unit into maintenance mode. Fusion stops using its plots at once. Controllers see no gap, because neighbouring units cover the area.

**10:55.** The pump is replaced and the unit returns to operation. Registration checks its alignment against aircraft reporting by ADS-B before the correction is trusted.

## Hurricane deployment
A fixed radar is lost on a Tuesday evening. Two units leave the depot on Wednesday morning, each behind one tractor. A crew of four sets up each unit at a prepared site in about {{p:setupTime}}. The units work alone until backhaul is available, then join the network one at a time. UC-04 and UC-05 describe these steps.

## Limits of the concept
- Primary radar gives no altitude. An aircraft without a working transponder is shown in two dimensions only.
- Units need a prepared, level site and a tractor. They are transportable, not mobile.
- The network supports separation decisions. It does not make them.
- Terrain shadowing must be studied for each real site. The reference network assumes open terrain.

=== CAIRN-CON-002 | Stakeholder Needs Report | Concept | B | 2026-12-26
hist: A 2026-01-28 First issue; B 2026-12-26 Weather and mass conflict updated
## Purpose
This report records what each stakeholder group needs, how the needs were gathered, and how they were ranked. The needs themselves are held in the model file 03_CAIRN_Needs.sysml.

## How needs were gathered
The needs come from structured interviews in the notional scenario: two sessions with an air navigation service provider, and one each with technical operations staff, a disaster response agency, an automation integrator and a regulator. Statements were rewritten as needs, not solutions, and read back to the group that gave them.

{{needs}}

## Priorities
Groups ranked needs by what would happen if the need were not met.

| Rank | Need | Consequence if not met |
|---|---|---|
| 1 | NEED-01 | The network has no purpose |
| 2 | NEED-04 | It repeats the weakness of a single radar |
| 3 | NEED-02 | It adds nothing to ADS-B |
| 4 | NEED-10 | It cannot be connected to existing automation |
| 5 | NEED-13 | It cannot be approved |

## Conflicts between needs
**Accuracy and transport.** NEED-03 favours a wide antenna and NEED-06 limits what fits on a road. A folding antenna resolves this at the cost of mass and hinges. HW-030 and HW-040 carry the result.

**Weather and mass.** NEED-09 favours stiffer structures and ice protection. NEED-06 limits gross mass. ECR-004 lost this conflict and was rejected. ECR-008 proposes ice protection that fits inside the mass limit.

**Remote control and protection.** NEED-07 opens every unit to control over a network, and NEED-12 demands protection from misuse. SYS-290 and SYS-300 set the balance.

## From needs to requirements
Every need leads to at least one system requirement. Coverage is checked automatically in the digital thread and reported in CAIRN-SPC-004.

=== CAIRN-CON-003 | Analysis of Alternatives | Concept | A | 2026-02-10
hist: A 2026-02-10 First issue
## Purpose
This study compares four ways to meet the stakeholder needs and recommends one for definition.

## Alternatives
| Option | Description |
|---|---|
| A. Fixed radar replacement | Replace each ageing fixed radar with a new one of the same type |
| B. ADS-B and wide area multilateration only | A dense network of small receivers with no primary radar |
| C. Transportable networked radar | Identical trailer-mounted units fused into one picture |
| D. Aircraft-carried relay sensors | Sensors on long endurance aircraft |

## Scoring
Each option is scored from 1 (poor) to 5 (good). Weights follow the ranking in CAIRN-CON-002.

| Criterion | Weight | A | B | C | D |
|---|---|---|---|---|---|
| Continuous regional picture | 0.25 | 3 | 4 | 5 | 3 |
| Sees aircraft without transponders | 0.20 | 5 | 1 | 5 | 3 |
| Tolerates loss of one sensor | 0.20 | 2 | 5 | 5 | 2 |
| Can be relocated in days | 0.15 | 1 | 3 | 4 | 5 |
| Fits existing automation | 0.10 | 5 | 4 | 5 | 2 |
| Life cycle cost | 0.10 | 3 | 5 | 3 | 1 |
| **Weighted score** | 1.00 | **3.10** | **3.55** | **4.65** | **2.80** |

## Sensitivity
Option B is the closest rival. Even with no weight at all on aircraft without transponders, and the other weights scaled up to compensate, option C leads by 4.56 to 4.19. Doubling the weight on cost still leaves option C ahead.

## Recommendation
Define option C. Keep the ADS-B receiver from option B on every unit. It adds little mass and gives the fusion node a reference for aligning the units, which later became ECR-003.

=== CAIRN-CON-004 | Use Case Specification | Concept | C | 2026-12-26
hist: A 2026-02-20 First issue; B 2026-06-01 Weather use case added; C 2026-12-26 Ice exception updated
## Purpose
This document expands the nine use cases in 06_CAIRN_UseCases.sysml into steps that can be reviewed with operators and traced to requirements.

{{usecases}}

## UC-01 Provide a continuous regional air picture
**Trigger.** The network is operating. **Normal flow.** Each unit detects aircraft (UC-02). Plots arrive at the fusion node. The node corrects bias, associates plots and updates tracks (UC-03). Tracks go to automation as Category 062 messages. **Success.** Each aircraft appears once. **Requirements.** SYS-050, SYS-080, SYS-090, SYS-110, SYS-130.

**Exception, duplicate track.** If two tracks carry the same aircraft address, the node must not send both as current. **Exception, primary only.** An aircraft with no transponder is tracked by position alone, with a wider association gate risk when it crosses others.

## UC-02 Detect aircraft with one unit
**Normal flow.** The primary radar illuminates the sector. The secondary radar interrogates in the same dwell. The processor extracts plots, combines primary and secondary plots of the same aircraft, and releases the sector. **Requirements.** SYS-010, SYS-020, SYS-040, SW-RDP-040, SW-RDP-050.

## UC-04 Move a unit and bring it into service
| Step | Actor | Action | Target time |
|---|---|---|---|
| 1 | Setup crew | Position the trailer, set outriggers, start leveling | 0:45 |
| 2 | Setup crew | Connect earth rods and measure resistance | 1:15 |
| 3 | Setup crew | Raise the mast and unfold the antenna | 2:30 |
| 4 | Setup crew | Start the generator and cooling, run self test | 3:15 |
| 5 | Operator | Authenticate the unit and check time lock | 3:45 |
| 6 | Operator | Accept first plots | 4:30 |

**Exception, high wind.** If wind exceeds 15 m/s the mast is not raised. **Requirements.** SYS-170, HW-200, HW-230.

## UC-05 Add a unit to a running network
**Precondition.** The unit is in service alone. **Normal flow.** The operator adds the unit identity to the configuration. The node accepts its plots, but the bias correction is held back until the estimate has converged. **Success.** The fused picture shows no jump. **Requirements.** SYS-140, SYS-290, SW-NFT-060, SW-NFT-070, SW-NFT-100.

## UC-06 Keep the picture when one unit fails
**Trigger.** Status messages stop. **Normal flow.** The monitor declares the unit offline after 3 seconds and withholds its plots. Tracks continue on the other units. The operator acknowledges the alarm. **Requirements.** SYS-100, SW-NMS-020, SW-NMS-030, SW-NMS-040.

## UC-08 Repair a failed unit
**Normal flow.** The operator reads the fault report remotely and sends one technician with the right part. The technician opens the interlock, replaces the part, and runs a self test. **Success.** Service returns in one visit. **Requirements.** SYS-250, SYS-280, HW-220.

## UC-09 Operate through weather
**Normal flow.** The unit works to {{p:operationalWind}}. Above that it stows with the antenna turning freely, and restarts when the wind drops. **Exception, ice.** Ice on the antenna face shortens primary detection range. Secondary radar and ADS-B are hardly affected. PR-005 and ECR-008 cover the correction. **Requirements.** SYS-180, SYS-190, SYS-210.

=== CAIRN-SPC-001 | System Specification | Requirements | D | 2026-12-26
hist: A 2026-03-12 System Requirements Review; B 2026-08-13 ECR-001 and ECR-002; C 2026-10-30 ECR-003; D 2026-12-26 ECR-007, meaning of operation with ice
## Scope
This specification sets the requirements for the CAIRN network and for each radar surveillance unit. The text is generated from 05_CAIRN_Requirements.sysml, which is the authoritative source.

## How to read a requirement
Each requirement has an identifier, a revision and a verification method: A for analysis, T for test, I for inspection and D for demonstration. Where a requirement can be computed, the model holds a constraint, and the present value appears here beside the limit.

## Surveillance performance
{{reqs:SYS-010,SYS-020,SYS-030,SYS-040,SYS-050,SYS-060,SYS-070,SYS-080,SYS-090}}

**Why 5 seconds.** Terminal separation needs a target update at about this interval. ECR-001 changed the first value of 6 seconds.

**Why two manoeuvre requirements.** Position and speed errors have different causes. A filter can place an aircraft well while lagging its speed vector. Conflict alerting depends on the speed vector, so it has its own limit in SYS-070.

## Network behaviour
{{reqs:SYS-100,SYS-110,SYS-120,SYS-130,SYS-140}}

## Transport and setup
{{reqs:SYS-150,SYS-160,SYS-170}}

## Environment
{{reqs:SYS-180,SYS-190,SYS-200,SYS-210}}

## Power, operation and maintenance
{{reqs:SYS-220,SYS-230,SYS-240,SYS-250,SYS-260}}

## Safety, security and evidence
{{reqs:SYS-270,SYS-280,SYS-290,SYS-300,SYS-310,SYS-320}}

## Rationale
| Requirement | Why this value |
|---|---|
| SYS-010 | 60 NM covers a terminal area with 15 NM to spare. A 1 m2 target represents a small general aviation aircraft seen from its least favourable side. |
| SYS-020 | 120 NM lets a unit see en route traffic. The 6 dB margin covers a weak transponder and a wet antenna. |
| SYS-030 | Two views remove the long error axis of a single radar and keep coverage when one unit is lost. |
| SYS-040 | See ECR-001. |
| SYS-050 | One tenth of the error usually accepted for 5 NM separation leaves room for display and pilot error. |
| SYS-060 | A 3 degree per second turn is a standard rate turn, the hardest routine manoeuvre. |
| SYS-070 | Conflict alerting looks ahead 60 to 120 seconds. A 20 m/s speed error becomes about 1 NM over 90 seconds. |
| SYS-080 | Three missed updates in a hundred is not noticeable on a display. |
| SYS-090 | More than one false track in view starts to draw attention away from traffic. |
| SYS-100 | Turns NEED-04 into a testable statement. |
| SYS-110 | At 250 m/s an aircraft moves 375 m in 1.5 seconds. Extrapolation removes most of this. |
| SYS-120 | About 53 minutes a year without service. |
| SYS-130 | Category 062 is the usual civil format for system tracks. |
| SYS-140 | Twelve units cover a region about 200 NM across. |
| SYS-150 | Rating of the chosen three-axle trailer. See ECR-002. |
| SYS-160 | Common road limits in North America and Europe. |
| SYS-170 | Fits one shift with travel time. |
| SYS-180 | 28 m/s is 55 knots, near the limit for airport operations. |
| SYS-190 | 45 m/s is 100 miles an hour. A factor of 1.5 is usual for temporary structures. |
| SYS-200 | Covers the continental United States outside the far north. |
| SYS-210 | 13 mm is a moderate ice storm. Revision B measures success by detection range, because a unit that turns but cannot see is not operating. |
| SYS-220 | Generators lose output with age and altitude. |
| SYS-230 | Longer than a generator start and long enough to shut down cleanly. |
| SYS-240 | Sites have no staff. |
| SYS-250 | One technician can drive out, repair and return in a day. |
| SYS-260 | Set by interrogation planning between neighbours, not by tracking. |
| SYS-270 | Legal limit. The fence position is a design choice. |
| SYS-280 | Contact with the antenna could be fatal. |
| SYS-290 | False data or commands could mislead controllers. |
| SYS-300 | Links may cross public networks. |
| SYS-310 | The regulator must be able to follow any claim to its evidence. |
| SYS-320 | Network behaviour is first shown in simulation. |

## Reference documents
Interface content is in CAIRN-ICD-001 and CAIRN-ICD-002. Verification planning is in CAIRN-VER-001. The full trace is in CAIRN-SPC-004.

=== CAIRN-SPC-002 | Radar Surveillance Unit Specification | Requirements | C | 2026-12-26
hist: A 2026-06-04 Preliminary Design Review; B 2026-08-13 ECR-002 mass limits; C 2026-12-26 HW-050 now computed
## Scope
This specification covers the hardware of one radar surveillance unit and its radar data processing software. Requirements derive from CAIRN-SPC-001.

## Unit makeup
{{parts:network.rsu}}

## Antennas
{{reqs:HW-010,HW-020,HW-030,HW-040,HW-050}}
The beamwidth limit and the antenna width are tied together. A beam of {{p:psrAzBeamwidth}} at {{p:psrFrequency}} needs an aperture close to {{p:antennaWidth}}. That width cannot travel unfolded, which is why HW-030 exists.

## Transmitter and receiver
{{reqs:HW-060,HW-070,HW-080,HW-090}}
The transmitter combines {{p:moduleCount}}. HW-070 lets three fail before the loss matters, so a module failure becomes a scheduled visit.

## Pedestal and drive
{{reqs:HW-100,HW-110,HW-120}}

## Secondary radar, ADS-B and time
{{reqs:HW-130,HW-140,HW-150,HW-160}}

## Power and cooling
{{reqs:HW-170,HW-180,HW-190}}

## Trailer and shelter
{{reqs:HW-200,HW-210,HW-220,HW-230}}

## Radar data processing
{{reqs:SW-RDP-010,SW-RDP-020,SW-RDP-030,SW-RDP-040,SW-RDP-050}}

=== CAIRN-SPC-003 | Network Fusion Node and Management Centre Specification | Requirements | C | 2026-12-26
hist: A 2026-06-04 Preliminary Design Review; B 2026-10-30 ECR-003; C 2026-12-26 ECR-006
## Scope
This specification covers the network fusion node, the network management centre and the backhaul between sites.

## Deployment
Two fusion nodes run at different places. One is active and the other follows it with the same inputs. The availability of one node is taken as {{p:fusionNodeAvailability}}. The standby takes over when the active node misses two output cycles.

## Fusion tracker
{{reqs:prefix=SW-NFT}}

## Gateway
{{reqs:prefix=SW-GWY}}

## Network management
{{reqs:prefix=SW-NMS}}

## Backhaul
Each unit has a committed rate of {{p:backhaulRate}}. At {{p:aircraftPerUnit}} the average load is {{p:backhaulLoad}} of that rate, so the rate is set by availability of service and by maintenance traffic, not by plots. All links use mutual authentication and encryption under SYS-290 and SYS-300.

## Computing
| Resource | Limit | Basis |
|---|---|---|
| Processor load at design traffic | 50 percent | Room for growth to 12 units |
| Memory load | 50 percent | Track history and logs |
| Restart to first tracks | 60 seconds | Standby covers the gap |

=== CAIRN-SPC-004 | Requirements Traceability and Verification Matrix | Requirements | F | 2026-12-26
hist: A 2026-03-12 First issue; B 2026-06-04 Allocated baseline; C 2026-08-27 Product baseline; D 2026-12-22 Results to date; E 2026-12-26 Results with tracker 1.3; F 2026-12-26 Ice results
## Purpose
This matrix shows where each requirement comes from, what satisfies it, how it is verified and the present result. It is built from the model and the evidence files each time the document set is built.

## Status summary
{{statussummary}}

## Open items
{{openitems}}

## System requirements
{{rtm:SYS}}

## Hardware requirements
{{rtm:HW}}

## Software requirements
{{rtm:SW}}
