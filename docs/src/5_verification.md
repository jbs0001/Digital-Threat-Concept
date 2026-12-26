=== CAIRN-VER-001 | System Verification and Validation Plan | Verification | D | 2026-12-26
hist: A 2026-03-05 First issue; B 2026-08-20 Critical Design Review; C 2026-11-10 Network test readiness; D 2026-12-26 Ice regression added
## Purpose
This plan defines how each requirement will be shown to be met, and how the complete network will be shown to serve its users.

## Verification levels
| Level | Shows | Evidence |
|---|---|---|
| Analysis | Computed requirements hold | Model constraints and reports |
| Software test | Code meets software requirements | Automated tests |
| Factory test | One unit meets hardware requirements | Test records |
| Network test | Several units work as one sensor | Accredited simulation, then live flight trials |
| Site test | A unit works where it stands | Demonstrations |
| Inspection | Evidence is complete | Thread audit |

## Verification cases
{{tctable}}

## Regression
A change is followed by the cases that it can affect, not by everything.

| If this changes | Run again |
|---|---|
| Rotation rate or drive | TC-ANA-01, TC-ANA-04, TC-ANA-05, TC-FAT-04, TC-NET-01, TC-NET-02, TC-NET-05 |
| Any mass | TC-ANA-04, TC-FAT-10 |
| Antenna face, radio frequency or ice protection | TC-ANA-01, TC-ANA-07, TC-FAT-01 |
| Any electrical load | TC-ANA-05, TC-ANA-06, TC-FAT-08, TC-FAT-09 |
| Tracker or registration code | TC-SFT-01, TC-SFT-02, TC-NET-01 to TC-NET-04 |
| Gateway code | TC-SFT-03 |
| Simulator code | TC-SFT-05 and the accreditation checks in CAIRN-MSV-003 |

The thread console works out this list for any single change by following the links.

## Environments
| Environment | Used for | Configuration record |
|---|---|---|
| Continuous integration | Software tests | Tracker version in the evidence file |
| Simulation computer | Network cases | Seeds and inputs in the evidence file |
| Factory test bay | Factory cases | Unit number and equipment list |
| Site | Site cases | Site survey and unit number |

## Pass rule
A requirement passes when every case assigned to it has run and passed. One failure fails the requirement whatever the other cases show. A case that covers only part of a requirement gives a partial result.

## Use of simulation
Network cases TC-NET-01 to TC-NET-05 use the network simulator under the accreditation in CAIRN-MSV-004. The accreditation limits what may be claimed. Live flight trials remain necessary before operational use.

## Validation
Validation asks whether the network serves its users. Three activities are planned: a controller assessment with recorded traffic, a timed storm deployment exercise, and a 30 day reliability demonstration with technicians and operators.

=== CAIRN-TPR-001 | Factory Test Procedure: Radar Surveillance Unit | Verification | B | 2026-09-05
hist: A 2026-07-25 First issue; B 2026-09-05 Limits checked against the product baseline
## Purpose
This procedure tests one unit before it leaves the factory. It covers cases TC-FAT-01 to TC-FAT-11.

## Preconditions
- The unit matches the released bill of materials.
- Test equipment is inside its calibration date.
- The safety lead has inspected the interlock chain.

## Equipment
| Equipment | Used in |
|---|---|
| Planar near-field scanner, 8 m by 5 m | TC-FAT-01 |
| High power load and peak power meter | TC-FAT-02 |
| Calibrated noise source | TC-FAT-03 |
| Optical theodolite, 1 arc second | TC-FAT-04 |
| Transponder test set | TC-FAT-05, TC-FAT-06 |
| Caesium time standard | TC-FAT-07 |
| Climate chamber, 14 m long | TC-FAT-09 |
| Certified axle scales | TC-FAT-10 |

## TC-FAT-01 Antenna gain and beamwidth
| Step | Action | Expected result |
|---|---|---|
| 1 | Mount the unfolded antenna at the scanner and align within 0.1 degrees | Alignment recorded |
| 2 | Scan at low, middle and high frequency | Complete data sets |
| 3 | Compute far field gain | Every value meets HW-010 |
| 4 | Compute azimuth beamwidth at half power | Every value meets HW-020 |
| 5 | Fold, unfold and repeat step 2 at middle frequency | Gain changes by less than 0.1 dB |

## TC-FAT-02 Transmitter power and module failure
| Step | Action | Expected result |
|---|---|---|
| 1 | Run at full duty into the load for 1 h | Peak power meets HW-060 |
| 2 | Switch off modules 1, 17 and 40 | Loss is within HW-070, unit reports degraded |
| 3 | Restore the modules | Power returns, alarm clears |

## TC-FAT-03 Receiver noise figure
| Step | Action | Expected result |
|---|---|---|
| 1 | Connect the noise source at the antenna port | Reading is stable for 5 minutes |
| 2 | Measure at three frequencies, cold and hot source | Every value meets HW-080 |

## TC-FAT-05 Secondary radar and TC-FAT-06 ADS-B
| Step | Action | Expected result |
|---|---|---|
| 1 | Place a transponder at a surveyed point 2 km away | Replies decoded in Modes A, C and S |
| 2 | Record azimuth over 500 rotations | Scatter meets HW-130 |
| 3 | Run the Mode S level 2 protocol cases | All cases pass, HW-140 |
| 4 | Lower the test set level until reports are lost | Equivalent range meets HW-150 |

## TC-FAT-04 Pedestal rotation, encoder and interlock
| Step | Action | Expected result |
|---|---|---|
| 1 | Close all hatches and start rotation | Speed reaches {{p:rotationRate}} within 30 s |
| 2 | Record speed for 10 minutes | Error stays within 1 percent |
| 3 | Apply the brake load equal to {{p:windTorque}} | Error stays within 1 percent |
| 4 | Compare the encoder with an optical reference at 36 angles | Largest error 0.02 degrees |
| 5 | Open hatch 1 while rotating | Motor power is gone within 0.5 s and the transmitter is off |
| 6 | Repeat step 5 for hatches 2 to 4 and both emergency stops | Same result each time |

## TC-FAT-07 Time holdover
| Step | Action | Expected result |
|---|---|---|
| 1 | Lock to satellites for 24 h | Error below 0.1 microseconds |
| 2 | Disconnect the satellite antenna | Unit reports holdover and degraded |
| 3 | Measure against a caesium reference for 24 h | Error stays inside HW-160 |

## TC-FAT-08 Power
| Step | Action | Expected result |
|---|---|---|
| 1 | Load the generator to 30 kW for 4 h | Voltage and frequency stay in limits, HW-170 |
| 2 | Move from grid to generator and back 10 times | Essential loads see no interruption, HW-180 |
| 3 | Remove both sources | Essential loads run for the time in SYS-230 |

## TC-FAT-09 Environment
| Step | Action | Expected result |
|---|---|---|
| 1 | Soak at -30 degC for 12 h and start | All functions pass |
| 2 | Soak at 50 degC with solar lamps at full load | Cooling margin meets HW-190 |
| 3 | Spray all sides under IEC 60529 for IP55 | No water inside, HW-210 |

## TC-FAT-10 Weight and size
| Step | Action | Expected result |
|---|---|---|
| 1 | Weigh the unit ready for transport | Below the limit in SYS-150 |
| 2 | Measure height and width | Inside SYS-160 |
| 3 | Weigh the antenna before fitting | Below the limit in HW-040 |

## TC-FAT-11 Signal processing
| Step | Action | Expected result |
|---|---|---|
| 1 | Inject two targets 150 m apart | Both appear, SW-RDP-010 |
| 2 | Inject clutter 50 dB above a moving target | Target is detected, suppression meets SW-RDP-020 |
| 3 | Run noise only for 1000 rotations | False plots meet SW-RDP-030 |
| 4 | Inject 1000 paired primary and secondary targets | At least 99 percent combine, SW-RDP-040 |
| 5 | Time the release of each sector | Longest delay meets SW-RDP-050 |

## Records
Results go into the evidence file with the unit number, date and reading. A failed step raises a problem report on the same day.

=== CAIRN-TRP-001 | Factory and Site Test Report: RSU-01 | Verification | A | 2026-10-26
hist: A 2026-10-26 First issue
## Summary
RSU-01 completed eleven factory cases and four site cases. One result failed: water entered the shelter in the spray test. PR-002 is open for HW-210.

**Every reading in this report is notional.** The records were written for this demonstration and no hardware exists.

## Factory results
{{hw:TC-FAT}}

## Site results
{{hw:TC-SAT}}

## Discussion of the failure
Water collected below the cable entry panel. The gasket was compressed on one side only because the gland plate bends when the bolts are tightened. A stiffer plate is being designed. The electronics were dry and no other result is affected.

## Results close to a limit
Folded width, transport height and azimuth beamwidth pass with little to spare. The weighed mass leaves 258 kg of margin where the estimate predicted {{p:massMargin}}.

=== CAIRN-TPR-002 | Software Test Description: Fusion Software | Verification | C | 2026-12-26
hist: A 2026-08-28 First issue; B 2026-11-20 Late plot case strengthened after PR-004; C 2026-12-26 Turn model cases added
## Purpose
This document describes the automated tests for the fusion tracker, registration, gateway, network management and simulator.

## Approach
Tests run with pytest. Each test names the requirement it verifies in a marker, and the thread reads the marker to build the trace. Expected values come from geometry, from hand calculation or from published formulas, never from an earlier run of the code.

## Test list
{{tests:all}}

## Selected cases
**test_048_known_bytes.** One plot with simple values is encoded and compared with bytes worked out by hand from the ASTERIX layout.

**test_every_single_byte_truncation_is_rejected.** A valid message is cut at each length. Every piece must be rejected.

**test_late_plot_is_counted_and_ignored.** A plot 4.8 seconds old arrives after newer ones. The state must not change, the counter must rise and no track may start. The last condition exposed PR-004.

**test_filter_consistency_in_steady_flight.** Sixty random flights are filtered. The mean normalised error must lie in a band around its theoretical value of 2.

## Environment
Python with NumPy, SciPy and pytest. No network access is needed. The full set runs in under a minute.

=== CAIRN-TRP-002 | Software Test Report: Version 1.3.0 | Verification | B | 2026-12-26
hist: A 2026-12-22 First issue; B 2026-12-26 Version 1.3.0
## Summary
{{testsummary}}

These results come from running the code. The figures are read from evidence/software_tests.json.

## Results by verification case
{{tests:results}}

## Coverage of requirements
Every fusion, gateway and simulator requirement has at least one passing test. In network management, SW-NMS-060 has no test because the function does not exist yet.

## Defects found
PR-004 was found by this test set and corrected in version 1.2.0.

=== CAIRN-TPR-003 | Network Test Procedure | Verification | C | 2026-12-26
hist: A 2026-09-20 First issue; B 2026-11-10 Unit loss case timing fixed; C 2026-12-26 12 unit case added
## Purpose
This procedure defines the network cases TC-NET-01 to TC-NET-05.

## Common setup
| Setting | Value |
|---|---|
| Units | {{p:unitCount}} at {{p:unitSpacing}} |
| Rotation rate | {{p:rotationRate}} |
| Aircraft | 40, random routes, 110 to 250 m/s |
| Detection probability | 0.97 for each look |
| ADS-B equipped | 90 percent |
| Run length | 600 s, scored after 240 s |
| Runs | 8, seeds 1 to 8 |

The first 240 seconds give registration time to converge, which matches SW-NFT-060.

## Cases
| Case | Change from the common setup | Pass criterion |
|---|---|---|
| TC-NET-01 | None | Position 50 m RMS, continuity 97 percent, 1 false track |
| TC-NET-02 | Aircraft turn at 3 degrees per second | Position 100 m RMS, speed 20 m/s RMS |
| TC-NET-03 | Unit 1 silent from 300 s | Same limits as TC-NET-01 |
| TC-NET-04 | Two, three and twelve units. Twelve units use 90 aircraft over a 90 NM radius | Same limits as TC-NET-01 |
| TC-NET-05 | None | Mean interval below 5 s |

## Scoring
Each system track is compared with the true position at the same time. Errors from all runs are pooled before the root mean square is taken. The worst single run is also reported.

## Repeatability
The seed fixes every random draw. Anyone can repeat a run with tools/run_evidence.py.

=== CAIRN-TRP-003 | Network Test Report | Verification | B | 2026-12-26
hist: A 2026-12-22 First issue; B 2026-12-26 Tracker 1.3 and 12 units
## Summary
Every network requirement passes with tracker version 1.3. Version 1.2 failed the speed requirement in turns. SYS-070 allows 20 m/s. The result was {{ev:manoeuvre_v1_2_two_models.speed_rms_ms}} m/s and is now {{ev:manoeuvre.speed_rms_ms}} m/s.

These results come from running the simulator with the real tracker code.

## Results
{{scenarios}}

{{fig:accuracy|Position error by scenario against the limits.}}

## Assessment
| Case | Requirement | Result |
|---|---|---|
| TC-NET-01 | SYS-050, SYS-080, SYS-090 | {{verdict:SYS-050}} |
| TC-NET-02 | SYS-060 | {{verdict:SYS-060}} |
| TC-NET-02 | SYS-070 | {{verdict:SYS-070}} |
| TC-NET-03 | SYS-100 | {{verdict:SYS-100}} |
| TC-NET-04 | SYS-140 | {{verdict:SYS-140}} |
| TC-NET-05 | SYS-040 | {{verdict:SYS-040}} |

## The failure and its correction
Both models of version 1.2 assumed constant velocity. In a 3 degree per second turn an aircraft at 200 m/s changes its velocity by about 50 m/s between updates of one unit. The filter followed the position but its velocity trailed. PR-003 recorded the failure.

A run at 15 rpm tested ECR-005. Speed error was {{ev:ecr005_15rpm_manoeuvre.speed_rms_ms}} m/s, still above the limit. ECR-006 then added a model that estimates turn rate, and the case passed. Steady flight was repeated and did not get worse.

## Recommendation
Close PR-003. The network cases no longer hold back the System Verification Review. The items that do are listed in CAIRN-SPC-004.

=== CAIRN-MSV-001 | Simulation Accreditation Plan | VV&A | A | 2026-08-30
hist: A 2026-08-30 First issue
## Purpose
This plan sets out how the network simulator, NETSIM, will be judged fit for use as verification evidence. The structure follows MIL-STD-3022 for verification, validation and accreditation of models and simulations.

## Intended use
NETSIM will provide evidence for SYS-040, SYS-050, SYS-060, SYS-070, SYS-080, SYS-090, SYS-100 and SYS-140 before live flight trials. It will not be used for detection range, terrain effects, weather or human performance.

## Why simulation is needed
Four units do not exist at the same time before production. Hard turns by many aircraft cannot be flown safely or cheaply. Truth is exact in simulation.

## Risk of a wrong answer
| If the simulator is | Then | Severity |
|---|---|---|
| Too optimistic | A tracker with hidden error reaches flight trials | High |
| Too pessimistic | Work is spent on problems that do not exist | Medium |

## Acceptability criteria
| ID | Criterion | Case |
|---|---|---|
| AC-1 | Coordinate conversion agrees with an independent library within 0.01 m | SV-01 |
| AC-2 | Polar to plane round trip is within 1 m | SV-02 |
| AC-3 | Detection probability realised is within 0.01 of the input | SV-03 |
| AC-4 | Plot count agrees with a closed form count within 3 percent | SV-04 |
| AC-5 | Steady state tracker error agrees with theory within 2 m | SV-05 |
| AC-6 | Added bias degrades the result in the expected direction | SV-06 |

## Roles
The software lead develops the simulator. The verification lead runs validation. The chief engineer is the accreditation authority. No one accredits work of their own.

=== CAIRN-MSV-002 | Simulation Conceptual Model and V&V Plan | VV&A | A | 2026-09-08
hist: A 2026-09-08 First issue
## Conceptual model
{{modules:netsim.py}}

| Part | Represented as | Left out |
|---|---|---|
| Aircraft | Point mass, level flight, constant speed, coordinated turns | Climb, descent, wind |
| Radar geometry | WGS-84 position, slant range, azimuth, 0.3 degree horizon mask | Terrain, refraction |
| Detection | Fixed probability for each look | Range and aspect dependence |
| Measurement error | Gaussian in range and azimuth | Correlated error, multipath |
| Bias | Constant for each unit | Slow drift |
| ADS-B | Position with 20 m error for equipped aircraft | Latency, spoofing |
| False plots | Uniform in range and azimuth | Clutter patches |
| Messages | Real ASTERIX encode and decode | Network loss and reordering |

## Assumptions that matter most
1. **Errors are independent and Gaussian.** Real radars show some correlation from scan to scan. Averages would then improve more slowly than NETSIM predicts.
2. **Detection does not depend on range.** Continuity near the edge of coverage may be overstated.
3. **Bias is constant.** Thermal drift through a day would test registration harder.

## Main equations
**Turns.** Heading advances by turn rate times 0.25 seconds in each step. Position advances along the new heading. Step error in a standard rate turn is below 1 percent of the turn radius.

**Horizon.** An aircraft is visible when its elevation at the unit is above 0.3 degrees, computed from positions on WGS-84.

**Measurement.** Measured range is true range plus bias plus a Gaussian draw with the error in {{p:ssrRangeSigma}}. Measured azimuth is true azimuth plus bias plus a Gaussian draw with {{p:ssrAzimuthSigma}}.

**Scoring.** Root mean square error is taken over every aircraft within 60 NM of the centre at each 5 second output.

## Traffic
| Quantity | Distribution |
|---|---|
| Start position | Uniform in a square 120 NM wide |
| Speed | Uniform, 110 to 250 m/s |
| Flight level | Uniform, 80 to 380 |
| Turn rate, normal case | Uniform, 0.7 to 1.5 degrees per second |
| Turn rate, hard case | 3 degrees per second |
| Straight time, normal case | 120 to 400 s |
| Straight time, hard case | 20 to 60 s |

## Verification
Unit tests under TC-SFT-05 check turn geometry, detection, outage and repeatability for SW-SIM-010, SW-SIM-020 and SW-SIM-030.

## Validation
No measured data from a real network exists. Validation therefore compares NETSIM with independent calculations and libraries. This is weaker than comparison with live data, and the accreditation must say so.

=== CAIRN-MSV-003 | Simulation V&V Report | VV&A | B | 2026-12-26
hist: A 2026-12-22 First issue; B 2026-12-26 Checks repeated for version 1.3
## Summary
NETSIM meets all six acceptability criteria. The results come from running the checks.

## Results
{{simval}}

## Discussion
**SV-01** uses the PROJ library, which shares no code with CAIRN. Agreement is at the level of rounding.

**SV-04** gives slightly fewer plots than the simple count, because some aircraft fall below the horizon mask of a distant unit.

**SV-05** is the strongest check. With one motion model and known noise, the steady error of the tracker has an exact solution from the Riccati equation. The tracker reaches it within a few percent.

## What was not shown
- No comparison with recorded radar data.
- No comparison with a second, independently written simulator.
- No test of correlated errors or slow bias drift.

## Known shared code
NETSIM and the tracker both use the module geo.py. An error there could cancel out and stay hidden. SV-01 checks that module against an outside library for this reason.

=== CAIRN-MSV-004 | Simulation Accreditation Report | VV&A | B | 2026-12-26
hist: A 2026-12-23 First issue; B 2026-12-26 Accreditation renewed after the simulator changed
## Decision
NETSIM version 1.3.0 is **accredited with limits** as evidence for network cases TC-NET-01 to TC-NET-05, in support of SYS-320. This is a notional decision made for the demonstration.

## Limits
1. Results may support a decision to begin flight trials. They may not replace the trials.
2. Results apply to networks of up to 12 units on open terrain. Sizes of two, three, four and twelve were run.
3. Position results carry an allowance of 20 percent for error correlation that is not modelled.
4. Any change to netsim.py, geo.py or the scenario settings suspends the accreditation until the validation cases run again.

## Basis
{{simval}}

## Effect of the allowance
With 20 percent added, steady flight error becomes {{ev120:steady.rms_m}} m against 50 m, and the turning case becomes {{ev120:manoeuvre.rms_m}} m against 100 m. Both still pass. The speed error in turns becomes {{ev120:manoeuvre.speed_rms_ms}} m/s against 20 m/s and also passes, though with little to spare.

## Why the accreditation was renewed
The layout for 5 to 12 units changed netsim.py. Limit 4 suspended the accreditation at that point. All six checks were repeated and passed before new results were used.

## Residual risk
The main risk is that real errors are correlated more than allowed for. RSK-04 carries it. Recorded data from the first two units should be compared with NETSIM as soon as both are running.

## Expiry
The accreditation ends on 2027-12-26, or at the first flight trial report, whichever comes first.
