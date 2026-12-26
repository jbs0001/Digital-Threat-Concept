=== CAIRN-ANA-001 | Radar Coverage and Link Budget Analysis | Analysis | B | 2026-06-25
hist: A 2026-04-20 First issue; B 2026-06-25 Rotation rate of ECR-001
## Question
Does one unit detect the reference target at 60 NM, and does the reference network give two-unit coverage to 50 NM?

## Answer
Yes to both. Detection range is {{p:psrDetectionRange}} and two-unit coverage reaches {{p:dualCoverageRadius}}.

## Method
Detection range comes from the standard radar range equation for a pulse train summed over one dwell. Fluctuation of the target is slow, so the full dwell sees one amplitude.

{{formulas:dwellHits,psrDetectionRange,psrRangeMargin,dualCoverageRadius}}

## Inputs
{{params:psrPeakPower,psrLongPulse,psrPrf,psrFrequency,psrAntennaGain,psrAzBeamwidth,rotationRate,psrNoiseFigure,psrSystemLosses,referenceRcs,detectionSnr}}

## Loss budget
| Loss | dB |
|---|---|
| Transmit line and rotary joint | 1.5 |
| Atmosphere, two way at 60 NM | 1.2 |
| Beam shape across the dwell | 1.6 |
| Filter mismatch | 1.0 |
| Doppler filter straddling and clutter map | 1.4 |
| Range cell straddling | 0.5 |
| Adaptive threshold | 1.3 |
| Ageing | 0.5 |
| **Total** | **9.0** |

## Signal needed for detection
For a slowly fluctuating target the detection probability is `Pd = Pfa^(1 / (1 + SNR))`. Setting Pd to 0.8 and Pfa to 1e-6 gives a ratio of about 61, or {{p:detectionSnr}}. The factor 1984.4 in the range equation is four pi cubed, and 4.0E-21 is Boltzmann's constant times 290 kelvin.

## Results
{{measuretable:dwellHits,psrDetectionRange,psrRangeMargin,psrUnambiguousRange,ssrReplyLevel,ssrLinkMargin,dualCoverageRadius}}

{{fig:detection|Detection probability against range for three rotation rates.}}

{{fig:coverage|Primary coverage of the reference network. Darker areas are seen by more units.}}

## Discussion
The margin of {{p:psrRangeMargin}} must cover ageing, rain and module failures. HW-070 allows 0.5 dB for failed modules. A faster antenna spends fewer pulses on each target. At 15 rpm the margin falls by 0.8 dB, which still meets SYS-010.

## Limits of the analysis
Terrain, anomalous propagation and rain are not modelled. The loss budget is an estimate, and TC-FAT-01 to TC-FAT-03 replace its largest terms with measurements.

=== CAIRN-ANA-002 | Tracking Accuracy and Registration Analysis | Analysis | D | 2026-12-26
hist: A 2026-07-10 First issue; B 2026-10-22 Bias case added; C 2026-12-01 Tracker 1.2 results; D 2026-12-26 Tracker 1.3 results
## Question
What limits the accuracy of the fused track, and what is gained by correcting unit bias?

## Error of one unit
At 60 NM the azimuth error of {{p:ssrAzimuthSigma}} gives {{p:crossRangeError}} across the line of sight, against {{p:ssrRangeSigma}} along it. One unit alone therefore has a long thin error ellipse. A second unit that looks from another direction cuts across it. This is the main reason that a network beats a single radar.

## What fusion can achieve
Consider two units that see an aircraft at 60 NM from directions 90 degrees apart. Each places it within about 30 m along its own line of sight and 130 m across it. Combining the two gives close to 30 m in both directions, because each unit is accurate where the other is weak. With units on the same bearing there is no such gain. The square layout keeps bearings well spread for most of the area.

Averaging over time reduces the error again, until manoeuvre uncertainty limits how much past data can be trusted.

## Bias
Each unit has a small constant error in north alignment and range. Averaging does not remove it. The scenarios use azimuth bias from 0.12 to 0.22 degrees and range bias from 45 to 90 m, chosen as credible values for a unit set up in the field.

## Results
{{scenarios}}

{{fig:accuracy|Position error by scenario against the limits.}}

{{fig:turnspeed|Speed error in hard turns before and after the turn model.}}

## Findings
1. Without registration, position error is {{ev:steady_v1_0_no_registration.rms_m}} m and track numbers changed {{ev:steady_v1_0_no_registration.id_changes}} times over all runs. This fails SYS-050 and is the evidence behind PR-001.
2. With registration, position error is {{ev:steady.rms_m}} m with {{ev:steady.id_changes}} number changes.
3. Losing one unit raises the error to {{ev:unit_loss.rms_m}} m, which still meets the limit in SYS-100.
4. In hard turns, version 1.2 with two models gave a speed error of {{ev:manoeuvre_v1_2_two_models.speed_rms_ms}} m/s and failed SYS-070. Turning the antenna faster, as ECR-005 proposed, gave {{ev:ecr005_15rpm_manoeuvre.speed_rms_ms}} m/s and still failed.
5. Version 1.3 adds a coordinated turn model. Speed error falls to {{ev:manoeuvre.speed_rms_ms}} m/s and position error to {{ev:manoeuvre.rms_m}} m. SYS-060 and SYS-070 both pass.
6. A network of 12 units reaches {{ev:twelve_units.rms_m}} m over a wider area, which supports SYS-140.

## Conclusion
The error was in the motion model, not in the update rate. ECR-006 closes PR-003.

=== CAIRN-ANA-003 | Mass Properties and Transport Analysis | Analysis | C | 2026-12-26
hist: A 2026-05-28 First issue; B 2026-08-13 Trailer and antenna mass of ECR-002; C 2026-12-26 ECR-004 rejected, ECR-008 assessed
## Question
Does a unit meet its transport mass limit, and how much room is left?

## Answer
Gross mass is {{p:grossMass}} against a limit of {{p:grossMassLimit}}. The margin is {{p:massMargin}}, about 2 percent. That is small for a design at this stage, where 5 percent would be comfortable.

## Mass statement
{{params:psrAntennaMass,ssrAntennaMass,pedestalMass,transmitterMass,processingMass,shelterMass,coolingMass,powerUnitMass,trailerMass,mastMass,ancillaryMass}}

{{fig:mass|Mass by assembly against the trailer rating.}}

## Check against the scale
The first unit weighed 13342 kg in TC-FAT-10. That is 47 kg above the estimate, or 0.4 percent. The difference is mostly paint, sealant and cable clamps.

## Effect of ice protection
ECR-004 added 95 kg to the antenna and 260 kg for a larger generator. Gross mass would have reached 13650 kg, 50 kg over SYS-150. It was rejected.

ECR-008 keeps the present generator, because CAIRN-ANA-010 shows that the heater and the cooling unit never peak together. It adds 80 kg to the antenna and 25 kg to the pedestal for a power slip ring. Gross mass would be 13400 kg, which leaves 200 kg. The antenna limit in HW-040 is derived from SYS-150 and SYS-190. Both still hold, so the limit may rise to 870 kg.

## Ways to recover mass
| Option | Saving | Comment |
|---|---|---|
| Carry the earthing kit and spares in the tractor | 120 kg | Easy, needs a procedure change |
| Aluminium outriggers | 180 kg | Longer lead time |
| Remove the generator and rely on grid power | 1100 kg | Conflicts with NEED-05 |

=== CAIRN-ANA-004 | Wind Loading, Drive and Stability Analysis | Analysis | C | 2026-12-26
hist: A 2026-05-02 First issue; B 2026-06-28 Rotation rate of ECR-001; C 2026-12-26 Iced drive case added
## Question
Can the drive hold speed at operational wind, and does the unit stay upright at survival wind?

## Method
{{formulas:windTorque,drivePower,driveMargin,overturningMoment,stabilityFactor}}

## Inputs
{{params:operationalWind,survivalWind,antennaWidth,antennaHeight,antennaCentreHeight,antennaDragCoefficient,yawMomentCoefficient,bearingFriction,driveEfficiency,driveRatedPower,outriggerHalfSpan}}

## Results
{{measuretable:windTorque,drivePower,driveMargin,overturningMoment,stabilityFactor}}

## Discussion
Wind torque on a rotating flat antenna swings between driving and resisting. The analysis uses the peak resisting value through the whole turn, so it overstates average power. That suits motor sizing and is pessimistic for fuel use.

For stability the antenna is taken face on to the wind. Two effects are left out and they pull in opposite directions. Wind on the shelter would add roughly a quarter to the moment. In free rotation the antenna would sit mostly edge on, which takes away far more than that. The result of {{p:stabilityFactor}} is therefore expected to be pessimistic, but the combined case has not been calculated.

## Open item
Calculate the combined antenna and shelter case for SYS-190. Ice is covered in CAIRN-ANA-010 for SYS-210 and HW-050.

=== CAIRN-ANA-005 | Thermal Analysis | Analysis | A | 2026-07-05
hist: A 2026-07-05 First issue
## Question
Does cooling keep the electronics inside limits on the hottest day?

## Method
Steady state heat balance of the shelter, and a one-dimensional path from transistor junction to outside air.

{{formulas:heatLoad,coolingMargin,junctionTemperature}}

## Inputs
{{params:ambientTemperature,coolingCapacity,solarLoad,moduleCount,moduleThermalResistance,transmitterEfficiency}}

## Results
{{measuretable:averageRfPower,transmitterPower,heatLoad,coolingMargin,junctionTemperature}}

## Discussion
Four fifths of transmitter input becomes heat, so transmitter efficiency drives the result. A drop from 22 to 20 percent would add about 0.5 kW. The factory test measured 33 percent margin against {{p:coolingMargin}} predicted, which is a fair match for a lumped model.

With one of two pumps failed, flow falls to 70 percent and the junction rises by an estimated 9 degC, still inside HW-090. The unit reports degraded and keeps working.

=== CAIRN-ANA-006 | Power Budget Analysis | Analysis | C | 2026-12-26
hist: A 2026-05-04 First issue; B 2026-06-29 Drive load of ECR-001; C 2026-12-26 Second peak load case for icing weather
## Question
Is the generator large enough, and how long do essential loads run without it?

## Method
{{formulas:transmitterPower,totalLoad,icingLoad,powerMargin,batteryTime}}

## Load table
{{measuretable:transmitterPower,drivePower,totalLoad,icingLoad,powerMargin,batteryTime}}
{{params:ssrPower,processingPower,coolingPower,controlPower,deicingPower,generatorRating,batteryEnergy,batteryDepth}}

{{fig:power|Peak electrical load against generator rating.}}

## Discussion
There are two peak cases. On the hottest windy day cooling runs at full power. In an ice storm cooling is nearly idle, and any de-icing load takes its place. The larger of the two sets the reserve. The hot case assumes operational wind and highest ambient temperature together, which is rare. The 20 percent reserve in SYS-220 covers generator ageing and altitude.

The battery carries processing and control. It bridges a generator start, which takes 30 seconds, and gives staff time to act if the generator does not start.

## Sensitivity
Drive load rises in proportion to rotation rate. At 15 rpm the reserve falls just below 20 percent. ECR-005 would therefore need a larger generator or a waiver, and a larger generator adds mass that SYS-150 cannot take.

=== CAIRN-ANA-007 | Reliability, Availability and Maintainability Analysis | Analysis | A | 2026-07-12
hist: A 2026-07-12 First issue
## Question
Does the network reach the required availability of its air picture?

## Method
A series model for one unit, then a model that needs all but one unit, then two fusion nodes in parallel.

{{formulas:unitMtbcf,unitAvailability,networkAvailability}}

## Inputs
{{params:mtbfTransmitter,mtbfDrive,mtbfSsr,mtbfProcessing,mtbfTime,mtbfPower,meanDownTime,fusionNodeAvailability,unitCount}}

## Results
{{measuretable:unitMtbcf,unitAvailability,networkAvailability}}

## Discussion
One unit fails critically about four times a year. The network does not notice most of these, because the chance of two units being down together is small. This is the strongest argument for a network of modest units over one very reliable radar.

The model assumes that failures are independent. A storm or a regional power cut would break that assumption. The generator on each unit reduces but does not remove the effect.

## Maintainability
The longest replacement in TC-SAT-03 took 52 minutes, for the drive motor. Mean down time of {{p:meanDownTime}} is mostly travel.

=== CAIRN-ANA-008 | Latency, Timing and Throughput Analysis | Analysis | B | 2026-12-26
hist: A 2026-07-15 First issue; B 2026-12-26 12 unit run added
## Question
How old is a track when automation receives it, and is there room for growth?

## Latency
{{formulas:endToEndLatency,backhaulLoad,holdoverError}}
{{fig:latency|Worst case time spent in each step.}}

The worst case is {{p:endToEndLatency}} against 1.5 seconds in SYS-110. The remaining time can absorb a satellite backhaul hop of about 0.6 seconds, which matters for disaster deployments.

## Timing
A clock error looks like an along-track position error. At 250 m/s, 100 microseconds gives 25 mm, so SYS-260 is far tighter than tracking needs. It is set by secondary radar interrogation planning between neighbouring units. After {{p:holdoverHours}} without satellites the error is {{p:holdoverError}}.

## Throughput
{{measuretable:backhaulLoad,scanTime}}

With 12 units the active fusion node would receive three times the present plot rate. Tracker run time grows with plots times nearby tracks, and a 12 unit run in the simulator met the accuracy limit for SYS-140. Run time on the target computer has not been measured.

=== CAIRN-ANA-009 | Trade Study: Rotation Rate | Analysis | C | 2026-12-26
hist: A 2026-05-06 Study for ECR-001; B 2026-12-16 15 rpm revisited for ECR-005; C 2026-12-26 Conclusion updated after ECR-006
## Question
Which rotation rate gives the best balance of update interval, detection, power and tracking?

## Options
{{rpmtrade}}

{{fig:trade|How range margin and power margin move with rotation rate.}}

## Findings
- 10 rpm fails SYS-040. It was the first baseline and led to ECR-001.
- 12.5 rpm meets every computed requirement.
- 15 rpm gives a fresher picture, but the power reserve fails SYS-220.
- With the two-model tracker, speed error in turns was {{ev:manoeuvre_v1_2_two_models.speed_rms_ms}} m/s at 12.5 rpm and {{ev:ecr005_15rpm_manoeuvre.speed_rms_ms}} m/s at 15 rpm. PR-003 needed 20 m/s or less.
- The turn model of ECR-006 reaches {{ev:manoeuvre.speed_rms_ms}} m/s at 12.5 rpm.

## Recommendation
Stay at 12.5 rpm and withdraw ECR-005. The cause was in the tracker and is fixed there.

=== CAIRN-ANA-010 | Antenna Ice Analysis | Analysis | A | 2026-12-26
hist: A 2026-12-26 First issue
## Question
Can a unit carry 13 mm of radial ice, and can it still do its job?

## Answer
It can carry the ice. It cannot do its job. The structure passes HW-050 with a strength factor of {{p:icedStrengthFactor}}. Detection range falls from {{p:psrDetectionRange}} to {{p:icedDetectionRange}}, so SYS-210 fails. PR-005 records the failure and ECR-008 proposes a heated antenna face.

{{fig:ice|Detection range against ice thickness on the antenna face.}}

## Why ice matters to the radar
Ice is almost transparent at S-band. It absorbs very little. But its surface reflects, and a layer has two surfaces. When the layer is a quarter wavelength thick, measured inside the ice, the two reflections add. At {{p:psrFrequency}} that thickness is 15 mm. The design storm leaves 13 mm, close to the worst case.

{{formulas:iceLoss,icedDetectionRange}}

The loss is {{p:iceLoss}} for the trip out and back. The unit has {{p:psrRangeMargin}} of margin at 60 NM, so the margin is used up at {{ice:limit_thickness_mm}} mm of ice.

Secondary radar is hardly affected. Its longer wavelength makes the same ice electrically thin, and the loss is {{ice:ssr_loss_1090_db}} dB for a reply against {{p:ssrLinkMargin}} of margin. Controllers would keep every aircraft with a working transponder and lose range on those without one.

## Structure
{{formulas:iceMass,icedWingMoment,icedStrengthFactor,icedDrivePower,icedDriveMargin}}
{{measuretable:iceMass,icedWingMoment,icedStrengthFactor,icedDrivePower,icedDriveMargin}}

The wing of the panel, from support rail to tip, is treated as a cantilever under wind. Half of the skin is taken as lost to the slots. The drive keeps {{p:icedDriveMargin}} of margin with ice, cold grease and operational wind together, so SYS-180 is not at risk.

## Heater
{{formulas:heaterDemand,icingLoad}}
{{measuretable:heaterDemand,icingLoad,totalLoad,powerMargin}}

Turbulent flow over a flat plate at {{p:icingWind}} sets the heat needed to hold the face at 2 degC in air at -3 degC. The result is {{p:heaterDemand}}. ECR-008 fits 5 kW, 14 percent more.

ECR-004 assumed that this load would add to the hottest day and so called for a larger generator. It would not. In an ice storm the cooling unit draws {{p:coldCoolingPower}}, not {{p:coolingPower}}. With 5 kW of heating the icing case is about 21 kW, still below the hot case of {{p:totalLoad}}.

## Independent checks
| Quantity | Formula in the model | Independent method | Method |
|---|---|---|---|
| Two-way ice loss | {{ice:formula_loss_db}} dB | {{ice:matrix_loss_db}} dB | Transmission matrix with ice absorption |
| Range with ice | {{ice:formula_range_nm}} NM | {{ice:matrix_range_nm}} NM | Same |
| Strength factor | {{ice:formula_strength_factor}} | {{ice:fe_strength_factor}} | Beam finite element model, 60 elements |

The finite element model also gives a tip deflection of {{ice:fe_tip_deflection_mm}} mm, about one part in 29 of a wavelength, too small to spoil the beam. Because both structural methods use the same section, this checks the arithmetic and not the choice of section.

## Spread
Ice thickness, permittivity and radar losses were varied together in 20 000 random draws around the design storm. Range fell below 60 NM in {{ice:share_below_60_unheated%}} of them without heating, and in {{ice:share_below_60_heated%}} with the heated face of ECR-008. The failure does not depend on one unlucky value.

## Limits of the analysis
- The ice is a flat layer struck head on. Real ice is uneven, which would blur the reflection and could make the loss smaller or larger.
- Ice touching a slotted array also shifts the tuning of the slots. That effect is not modelled and would add loss.
- A film of water on a heated face has its own loss. The heated face needs a coating that sheds water, and a wet test.
- A range test with an ice layer of known thickness should confirm the loss before ECR-008 is closed.

## Recommendation
Approve ECR-008, then test an iced and a heated antenna panel on the near-field range under TC-FAT-01.

=== CAIRN-SAF-001 | System Safety Assessment | Specialty engineering | D | 2026-12-26
hist: A 2026-07-30 First issue; B 2026-11-12 Bias hazard updated after PR-001; C 2026-12-26 HAZ-11 controlled by ECR-006; D 2026-12-26 Ice case added to HAZ-03
## Purpose
This assessment identifies hazards to air traffic service, staff and the public, and records how each is controlled.

## Method
Functional hazards are ranked by severity from 1 (catastrophic) to 5 (no effect). CAIRN data supports separation by controllers, so the worst credible effect of bad data alone is a large loss of separation, severity 2.

## Hazard log
| ID | Hazard | Severity | Control | Requirement |
|---|---|---|---|---|
| HAZ-01 | Track shown in the wrong place and believed | 2 | Registration, consistency test between units | SYS-050, SW-NFT-060 |
| HAZ-02 | Loss of the whole air picture | 3 | Unit overlap, two fusion nodes | SYS-100, SYS-120 |
| HAZ-03 | Aircraft missing from the picture | 2 | Primary radar, two-unit coverage. Open for ice storms, see PR-005 | SYS-010, SYS-030, SYS-210 |
| HAZ-04 | Old track shown as current | 3 | Coasted flag, time of applicability, late plot rule | SW-NFT-080, SW-NFT-090 |
| HAZ-05 | Two aircraft exchange identity | 2 | Address used in association | SW-NFT-020 |
| HAZ-06 | False data injected | 2 | Authentication and encryption | SYS-290, SYS-300 |
| HAZ-07 | Person struck by the rotating antenna | 1 | Hardware interlock, guard | SYS-280, HW-120 |
| HAZ-08 | Public exposed to radio energy | 4 | Fence distance, stop on loss of rotation | SYS-270 |
| HAZ-09 | Unit overturns in high wind | 1 | Stow, outriggers, stability factor | SYS-190 |
| HAZ-10 | Electric shock | 1 | Earthing, isolation, interlock | HW-230, SYS-280 |
| HAZ-11 | Speed vector lags in a turn and delays a conflict alert | 2 | Coordinated turn model in the tracker | SYS-070, SW-NFT-040 |

## Radio frequency exposure
{{formulas:averageRfPower,exposureDistance}}

With the antenna turning, average power density falls to the public limit at {{p:exposureDistance}} in the main beam. The fence stands at {{p:fenceDistance}}, and the beam passes well above head height. A stationary beam would reach the limit much farther out, so loss of rotation stops the transmitter in hardware.

## Open safety items
HAZ-11 was open until ECR-006. SYS-070 now passes in simulation. Flight trials must confirm it before any unit supports operational separation.

=== CAIRN-SAF-002 | Failure Modes and Effects Analysis | Specialty engineering | A | 2026-08-05
hist: A 2026-08-05 First issue
## Purpose
This analysis lists how each unit assembly can fail, what follows and how it is found.

## Worksheet
| ID | Assembly | Failure mode | Effect on unit | Effect on network | Detection | Rate per million h |
|---|---|---|---|---|---|---|
| FM-01 | Power module | Output lost | 0.1 dB lower power for each module | None | Module status | 15 each |
| FM-02 | Transmitter supply | Group of 8 modules lost | 1.2 dB lower power, degraded | Slightly less overlap | Supply alarm | 6 |
| FM-03 | Drive motor | Winding open | No rotation, offline | Accuracy as unit loss case | Speed error | 20 |
| FM-04 | Encoder | Reading frozen | False azimuth, offline | None if caught within one sector | Compared with motor angle | 8 |
| FM-05 | Encoder | Offset after repair | Azimuth bias | Removed by registration | Bias trend | 3 |
| FM-06 | Rotary joint | High loss | Less range | Less overlap | Reflected power | 10 |
| FM-07 | Interrogator | No output | Primary only, offline for fusion | As unit loss | Built-in test | 83 |
| FM-08 | Time unit | Satellite lock lost | Holdover, degraded | None for 24 h | Lock status | 40 |
| FM-09 | Time unit | Oscillator jump | Position error along track | Unit rejected | Compared with the other units | 2 |
| FM-10 | Coolant pump | One stops | Degraded | None | Flow sensor | 30 |
| FM-11 | Generator | Fails to start | Battery, then offline | As unit loss | Controller | 90 |
| FM-12 | Processor server | Halts | Second server continues | None | Heartbeat | 35 |

## Further failure modes
| ID | Assembly | Failure mode | Effect on unit | Effect on network | Detection | Rate per million h |
|---|---|---|---|---|---|---|
| FM-13 | Slewing bearing | Rough running | Higher friction, slower rotation | Longer update | Drive current trend | 4 |
| FM-14 | Interlock loop | Contact stuck open | Unit will not start | As unit loss | Loop monitor | 5 |
| FM-15 | Interlock loop | Contact stuck closed | Protection lost on one hatch | None | Test at each visit | 0.5 |
| FM-16 | Mast lock pin | Not seated | Mast rests on cable | None | Pin sensor blocks rotation | 1 |
| FM-17 | Coolant hose | Leak | Transmitter off, offline | As unit loss | Pressure sensor | 12 |
| FM-18 | Shelter door seal | Water entry | Possible cabinet fault | As unit loss at worst | Floor moisture sensor | 6 |
| FM-19 | Backhaul modem | Halts | Unit isolated, works alone | As unit loss | Heartbeat | 25 |
| FM-20 | ADS-B receiver | No output | Degraded, bias held at last value | None for hours | Report count | 18 |

FM-15 is the most serious for people because nothing shows it until a hatch is opened. Two contactors in series and a test at each visit reduce the risk. It supports HAZ-07.

## Findings
FM-04 is the most serious because the unit would keep reporting plausible plots at false angles. Comparing the encoder with motor angle catches it within one sector. FM-09 is rare but affects HAZ-01, so the fusion node compares each unit with the others.

## Critical items
The drive motor, slewing bearing, generator and interrogator have no backup within a unit. SYS-100 accepts this because the network covers the loss.

=== CAIRN-SEC-001 | Cybersecurity Assessment and Plan | Specialty engineering | A | 2026-08-10
hist: A 2026-08-10 First issue
## Purpose
This document identifies what must be protected, from whom, and how. It uses the structure of NIST SP 800-82 for operational technology.

## What is protected
| Asset | Concern | Priority |
|---|---|---|
| Plots and tracks | Integrity, then availability | High |
| Unit commands | Integrity and authenticity | High |
| Site configuration | Integrity | High |
| Alarm log | Integrity | Medium |
| Maintenance records | Confidentiality | Low |

## Threats and controls
| Threat | Control | Requirement |
|---|---|---|
| False plots sent to the fusion node | Mutual authentication, unknown source rejection | SYS-290, SW-NFT-100 |
| Commands replayed | Signed commands with sequence numbers | SYS-290 |
| Traffic altered on the backhaul | Encryption with integrity protection | SYS-300 |
| Malformed message stops the gateway | Strict decoding, tested truncation | SW-GWY-030 |
| Console left open | Session lock after 15 minutes | SW-NMS-060 |
| Physical access to an unattended site | Door sensors, disk encryption, no stored operator passwords | SYS-290 |
| Spoofed ADS-B positions | Outlier rejection and limits in registration | SW-NFT-060 |

## Spoofed ADS-B
Registration trusts ADS-B positions, so false positions could pull the correction of a unit. Three defences apply. A residual that does not fit is rejected. The correction has a hard limit. A bias that disagrees with the overlap between units raises an alarm. The third is design intent and is not yet coded.

## Status
TC-SAT-05 is planned and has not run. SW-NMS-060 has no implementation. Both must close before a unit connects to an operational network.
