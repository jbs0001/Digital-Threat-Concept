=== CAIRN-ARC-001 | System Architecture Description | Architecture | C | 2026-11-05
hist: A 2026-06-04 Preliminary Design Review; B 2026-08-27 Critical Design Review; C 2026-11-05 Registration function added
## Purpose
This document describes the structure and behaviour of the network and explains the main design decisions. It follows the model files 04 and 07.

## Context
CAIRN sits between aircraft and an existing automation system. It receives radar echoes, transponder replies and ADS-B reports, and it sends system tracks. Operators and technicians reach it through the management centre.

{{fig:network|Units, fusion nodes and management centre.}}

## Structure
{{parts:network}}

## Internal connections of a unit
{{connections:RadarSurveillanceUnit}}

## Processing chain
The action definition SurveillanceChain in the model has seven steps: illuminate, extract plots, transfer plots, correct bias, associate, update tracks and distribute. Three are allocated to parts that carry most of the risk: plot extraction to the unit processor, bias correction to registration, and track update to the fusion tracker. SYS-110 covers the whole chain.

{{fig:latency|Worst case time spent in each step.}}

## Allocation of functions
| Function | Allocated to | Why there |
|---|---|---|
| Waveform generation, detection, plot combining | Unit processor | Raw signals are too large to send |
| Bias estimation | Fusion node | Needs plots from more than one unit and ADS-B |
| Association and track update | Fusion node | One place sees all plots |
| Unit health decision | Management centre | One rule for all units |
| Plot acceptance | Gateway, on the health decision | Bad data stops before it reaches a track |
| Interlock | Hardware in the unit | Must work without software |

## Behaviour when things fail
| Failure | Immediate effect | Recovery |
|---|---|---|
| One unit silent | Offline after 3 s, plots withheld | Automatic when status returns |
| Unit time error above limit | Offline, plots withheld | Automatic when time locks again |
| Active fusion node stops | Standby output after two cycles | Operator restores the failed node |
| Backhaul to one unit lost | Same as one unit silent | Unit keeps working alone |
| Management centre lost | Network keeps running on last settings | Second operator position |

## Unit states
{{fig:states|Operating states of a unit, from 07_CAIRN_Behavior.sysml.}}

A unit leaves safe stop only by a deliberate reset into standby. It can never go from an open interlock straight back to rotation.

## Key decisions
| Decision | Reason | Consequence |
|---|---|---|
| Fuse plots, not local tracks | Plots keep independent errors, so fusion is simpler and more accurate | Slightly more backhaul traffic |
| One common trailer | One design to certify and maintain | Gross mass is the tightest budget |
| Rotating antenna | Low cost and proven for civil surveillance | Update interval is tied to drive power |
| Two fusion nodes at different places | One building loss cannot stop the service | Standby must see the same inputs |
| Registration against ADS-B traffic | No calibration targets are needed | Correction needs traffic, so new units start uncorrected |

## Interfaces
External: CAIRN-ICD-001. Unit to fusion node: CAIRN-ICD-002. Inside the unit: CAIRN-ICD-003.

=== CAIRN-ICD-001 | Interface Control Document: Network to Automation | Architecture | B | 2026-07-02
hist: A 2026-05-20 First issue; B 2026-07-02 Coasted status bit added
## Scope
This document defines the track interface from the fusion node to an air traffic automation system. It uses a subset of EUROCONTROL ASTERIX Category 062, a published civil standard. It implements SYS-130 through SW-GWY-020.

## Transport
UDP multicast over IPv4 or IPv6, one ASTERIX block for each datagram, at most 1400 bytes. Two redundant streams carry the same content on separate networks. The output period is 5 seconds and all tracks in one cycle share a time of applicability.

## Item subset
| Item | Name | Length | Resolution | Presence |
|---|---|---|---|---|
| I062/010 | Data source identifier | 2 | | Always |
| I062/070 | Time of track information | 3 | 1/128 s | Always |
| I062/100 | Calculated position, Cartesian | 6 | 0.5 m | Always |
| I062/185 | Calculated velocity, Cartesian | 4 | 0.25 m/s | Always |
| I062/040 | Track number | 2 | | Always |
| I062/080 | Track status | 1 to 4 | | Always |
| I062/136 | Measured flight level | 2 | 1/4 FL | When known |

## Coordinate frame
Positions are east and north in a plane tangent to WGS-84 at the system reference point. The reference point is set for each installation and is agreed in writing with the automation supplier.

## Track status
The first octet carries the confirmed bit. Only confirmed tracks are sent. When a track is extrapolated without recent plots, the status item extends to four octets and the coasted bit is set. SW-NFT-080 sets the rule.

## Error handling
The receiver must ignore a block whose length field does not match the datagram. It must treat silence longer than 10 seconds as loss of the stream and switch to the other one.

## Record layout
A record starts with a field specification, FSPEC. Each FSPEC octet covers seven field reference numbers (FRN), most significant bit first. The last bit says whether another octet follows.

| FRN | Item | Octet and bit in FSPEC |
|---|---|---|
| 1 | I062/010 | 1, bit 8 |
| 4 | I062/070 | 1, bit 5 |
| 6 | I062/100 | 1, bit 3 |
| 7 | I062/185 | 1, bit 2 |
| 12 | I062/040 | 2, bit 4 |
| 13 | I062/080 | 2, bit 3 |
| 17 | I062/136 | 3, bit 6 |

## Worked example
Track 4711 at time 100.0 s, 51 234.5 m west and 80 000 m north, moving 210.25 m/s west and 33.5 m/s north at flight level 240.

{{hex062}}

The message above is produced by the gateway code each time this document is built.

## Rates and sizes
A track record is 23 octets when no extended status is needed. At 1200 tracks a cycle carries about 28 kB, sent as 20 blocks spread over the first second of the cycle so that receivers are not flooded.

## Loss and recovery
| Event | Sender | Receiver |
|---|---|---|
| One block lost | Nothing | Tracks in that block are updated next cycle |
| One stream lost | Alarm at the management centre | Use the other stream |
| Both streams lost | Alarm, standby node takes over after two cycles | Mark tracks as old after 10 s and drop them after 25 s |
| Clock step at the sender | Restart the stream | Reject tracks more than 2 s from own clock |

## Verification
TC-SFT-03 checks encoding against hand-calculated bytes and by round trip. An interface test with the real automation system is planned for site acceptance.

=== CAIRN-ICD-002 | Interface Control Document: Unit to Fusion Node | Architecture | A | 2026-06-15
hist: A 2026-06-15 First issue
## Scope
This document defines plots, ADS-B reports, status and commands between a unit, the fusion nodes and the management centre.

## Plots
Plots use ASTERIX Category 048. Each datagram holds the plots of one azimuth sector. There are {{p:sectorCount}} in one rotation.

| Item | Name | Length | Resolution | Presence |
|---|---|---|---|---|
| I048/010 | Data source identifier | 2 | | Always |
| I048/140 | Time of day | 3 | 1/128 s | Always |
| I048/020 | Target report descriptor | 1 | | Always |
| I048/040 | Measured position, polar | 4 | 1/256 NM, 0.0055 deg | Always |
| I048/070 | Mode 3/A code | 2 | | Secondary plots |
| I048/090 | Flight level | 2 | 1/4 FL | When known |
| I048/220 | Aircraft address | 3 | | Mode S plots |

The range resolution of 1/256 NM is 7.2 m, about a quarter of the range error of {{p:ssrRangeSigma}}, so coding adds no meaningful error.

## Worked example
One Mode S plot from unit 11 at time 43 200.5 s: range 42.25 NM, azimuth 181.25 degrees, code 1200, flight level 350.25, address ABCDEF.

{{hex048}}

## Field rules
- Azimuth is measured from true north after the unit applies its survey correction. Any remaining bias is left in for the fusion node to estimate.
- Time of day is the time the beam centre crossed the aircraft, not the time of transmission.
- Flight level is raw pressure altitude in units of 100 ft. The unit applies no barometric correction.
- An aircraft address of zero is never sent. The item is left out instead.
- A unit must not send a plot older than 2 seconds. The fusion node will drop it under SW-NFT-090.

## ADS-B reports
| Field | Type | Meaning |
|---|---|---|
| address | 24 bit | Aircraft address |
| tod | seconds | Time of reception |
| latitude, longitude | degrees | Decoded position, WGS-84 |
| flight level | FL | Pressure altitude |
| quality | integer | Navigation integrity and accuracy category |

Only reports with a quality of 8 or better are used for registration.

## Status
| Field | Type | Meaning |
|---|---|---|
| unit | integer | Unit number |
| tod | seconds | Time of the report |
| faults | list | Fault codes, for example DRIVE or ADSB |
| holdover_s | seconds | Time since satellite lock was lost |
| time_error_us | microseconds | Estimated time error |

Status is sent every second. Three missed seconds mean the unit is offline under SW-NMS-020.

## Commands
Commands are start, stop, stow, set maintenance and set configuration. Each carries an operator identity, a sequence number and a signature. A unit refuses a command that repeats a sequence number.

## Security
Both ends present certificates issued by the network operator. Links use mutual TLS for status and commands and an encrypted tunnel for plots. This implements SYS-290 and SYS-300.

## Data rate
At {{p:aircraftPerUnit}} and {{p:bytesPerPlot}} per plot, the average load is {{p:backhaulLoad}} of the committed rate.

=== CAIRN-ICD-003 | Interface Control Document: Unit Internal Interfaces | Architecture | C | 2026-12-26
hist: A 2026-06-20 First issue; B 2026-08-13 Drive supply raised for ECR-001 motor; C 2026-12-26 Rotary joint heater circuit reserved
## Scope
This document defines mechanical, electrical, signal and fluid interfaces inside a unit.

## Interface list
{{connections:RadarSurveillanceUnit}}

## Mechanical
| Interface | Definition |
|---|---|
| Antenna to turntable | 12 bolts M20 class 10.9 on two rails, 1040 mm apart |
| Pedestal to mast | 16 bolts M24 class 10.9 on an 860 mm circle |
| Mast to trailer | Welded base frame 1500 mm square with four shear keys |
| Shelter to trailer | Four ISO corner twist locks |

## Electrical
| Consumer | Supply | Load | Source |
|---|---|---|---|
| Transmitter | 400 V three-phase | {{p:transmitterPower}} | Generator or grid |
| Pedestal drive | 400 V three-phase | {{p:drivePower}} | Generator or grid |
| Cooling unit | 400 V three-phase | {{p:coolingPower}} | Generator or grid |
| Secondary radar | 230 V single-phase | {{p:ssrPower}} | Generator or grid |
| Processing | 230 V single-phase | {{p:processingPower}} | Battery backed |
| Control and communications | 48 V direct current | {{p:controlPower}} | Battery backed |

## Signals
The rotary joint has one high power S-band channel, two L-band channels and one fibre slip ring. ECR-008 would add a 400 V three-phase power slip ring for the heated antenna face, rated for 5 kW. None is fitted at this baseline. The encoder gives a 16-bit angle, so one step is 0.0055 degrees, well inside HW-110.

## Interlock chain
Four access hatches, two emergency stops and the drive guard are wired in series on a 24 V safety loop. An open loop removes motor power through two contactors and blocks the transmitter gate. No software takes part. This implements SYS-280 and HW-120.

## Coolant
Water and glycol at 60 to 40, supply temperature up to 55 degC, flow 45 litres per minute, with dry-break couplings at the transmitter.

=== CAIRN-HDD-001 | Antenna Design Description | Hardware design | C | 2026-12-26
hist: A 2026-06-25 First issue; B 2026-08-13 Fold mechanism mass from ECR-002; C 2026-12-26 Ice results and heater proposal
## Purpose
This document describes the primary antenna and the secondary radar antenna.

{{fig:iso|Unit deployed. Generated from the CAD assembly.}}

## Primary antenna
| Characteristic | Value |
|---|---|
| Width | {{p:antennaWidth}} |
| Height | {{p:antennaHeight}} |
| Frequency | {{p:psrFrequency}} |
| Gain | {{p:psrAntennaGain}} |
| Azimuth beamwidth | {{p:psrAzBeamwidth}} |
| Mass | {{p:psrAntennaMass}} |

The antenna is a planar array of 26 horizontal slotted waveguide rows. A fixed power divider feeds the rows and shapes the beam in elevation, so energy falls away above the glide path of normal traffic. There is no electronic steering. That keeps the antenna simple and low in cost, and it means rotation alone sets the update rate.

## Fold mechanism
Two outer panels fold back on six hinges. Locating cones bring the panels to within 0.3 mm of the centre panel. Two captive bolts on each side carry the load, so the hinges carry none in operation. Folded width is limited by HW-030.

## Structure
The panel is an aluminium honeycomb with nine vertical ribs. The design case is wind at {{p:operationalWind}} with a peak yaw torque of {{p:windTorque}}. The stow case is {{p:survivalWind}} with the antenna turning freely.

## Ice
No ice protection is fitted at this baseline. CAIRN-ANA-010 shows that the panel carries 13 mm of radial ice with a strength factor of {{p:icedStrengthFactor}} against the 1.5 required by HW-050. The panel is sized for flatness, not strength, so this margin is no surprise.

The radar result is different. Ice on the face reflects part of each pulse, and detection range drops to {{p:icedDetectionRange}}. SYS-210 is not met. ECR-008 proposes a heated film behind the outer skin of the face cover.

## Secondary radar antenna
A large vertical aperture array 4.2 m wide sits above the primary antenna and turns with it. Its three beams give the monopulse angle measurement behind HW-130.

=== CAIRN-HDD-002 | Pedestal and Drive Design Description | Hardware design | B | 2026-06-30
hist: A 2026-05-10 First issue; B 2026-06-30 Motor changed for ECR-001
## Purpose
This document describes the pedestal, drive, encoder and rotary joint.

## Design
A three-row slewing bearing carries the turntable. A permanent magnet motor drives it directly, which removes the gearbox and its oil. The drive holds {{p:rotationRate}} and brings the antenna to speed in 25 seconds.

## Sizing
| Quantity | Value |
|---|---|
| Peak wind torque | {{p:windTorque}} |
| Bearing and joint friction | {{p:bearingFriction}} |
| Input power at operational wind | {{p:drivePower}} |
| Rated input power | {{p:driveRatedPower}} |
| Margin | {{p:driveMargin}} |

ECR-001 raised the rate from 10 rpm. Power grows in proportion to rate at constant torque, so the motor moved up one frame size.

## Control
The speed loop runs at 2 kHz with a wind torque estimate as feed forward. The encoder is an absolute optical ring on the turntable, not on the motor, so shaft twist adds no angle error.

## Safety
Motor power passes through two contactors in the interlock loop. A spring brake holds the turntable for maintenance. The brake is released in wind stow so that the antenna can turn to the wind.

=== CAIRN-HDD-003 | Trailer, Mast and Shelter Design Description | Hardware design | B | 2026-08-20
hist: A 2026-06-30 First issue; B 2026-08-20 Trailer rating raised by ECR-002
## Purpose
This document describes the structure that carries, raises and protects the equipment.

{{fig:drawing|General arrangement CRN-1000. The same views are in the drawing file.}}

## Trailer
A three-axle trailer rated at {{p:grossMassLimit}} carries everything. Four outriggers reach {{p:outriggerHalfSpan}} from the centreline. The leveling controller moves each leg until two inclinometers agree within HW-200.

## Mast
The mast is a five-section lattice that raises the antenna centre to {{p:antennaCentreHeight}}. Electric winches lift it in four minutes. Pins lock each section, so the cables carry no load in operation.

## Shelter
The shelter is an insulated aluminium box with one door and a cable entry panel. The cable entry panel leaked in the factory spray test. PR-002 tracks the correction and HW-210 is not met until the test is repeated.

## Mass
{{fig:mass|Mass by assembly against the trailer rating.}}

=== CAIRN-HDD-004 | Transmitter, Receiver and Processor Hardware Description | Hardware design | A | 2026-07-08
hist: A 2026-07-08 First issue
## Purpose
This document describes the radio frequency and processing electronics.

## Transmitter
{{p:moduleCount}} combine in a radial waveguide combiner to give {{p:psrPeakPower}}. Each module has its own supply and fault report. The combiner isolates a failed module, and output falls gradually as HW-070 requires. Heat goes into cold plates fed by the cooling unit.

## Waveform
Two pulses are used in turn: a long coded pulse of {{p:psrLongPulse}} for the outer region and a short pulse of 1 microsecond for the area near the unit that the long pulse masks. The mean repetition frequency is {{p:psrPrf}}, staggered to avoid blind speeds.

## Receiver
A low noise amplifier sits beside the antenna port behind a limiter. Noise figure at the port is {{p:psrNoiseFigure}}. Signals are sampled directly at S-band with 14 bits.

## Processor cabinet
Two identical servers run in parallel, each able to carry the full load. A field programmable gate array card in each does pulse compression and Doppler filtering. A second card receives time and azimuth. Loss of one server causes no loss of plots.

## Junction temperature
At {{p:ambientTemperature}} the hottest junction reaches {{p:junctionTemperature}}, against the limit in HW-090.

=== CAIRN-SDP-001 | Software Development Plan | Software | A | 2026-04-15
hist: A 2026-04-15 First issue
## Purpose
This plan sets the process, standards and assurance for CAIRN software. It follows the ideas of RTCA DO-278A for ground systems. It claims no formal compliance.

## Components
| Component | Runs on | Assurance need |
|---|---|---|
| Radar data processing | Unit processor | High, it feeds separation |
| Fusion tracker and registration | Fusion node | High, it feeds separation |
| Gateway | Fusion node | High |
| Network management | Management centre | Medium |
| Network simulator | Engineering computers | Accredited as a tool, see CAIRN-MSV-001 |

## Process
Work moves in three week increments. Each change starts from a requirement, a problem report or an approved change request. A change is complete when its tests pass, its trace tags are present, and another engineer has reviewed it.

## Coding rules
- Each module names the requirements it implements in a trace tag.
- Functions do not hide state. A tracker instance owns all of its data.
- Every random process takes a seed.
- Input from another system is checked before use and rejected with a reason.

## Testing
Each requirement has at least one test that carries its identifier. Tests run on every commit. Network scenarios run before each release because they take longer.

## Versions
The major number changes with the external interface, the minor number with behaviour, and the patch number with corrections only.

=== CAIRN-SRS-001 | Software Requirements Specification: Fusion Tracker | Software | D | 2026-12-26
hist: A 2026-06-04 First issue; B 2026-08-27 Late plot rule added; C 2026-10-30 Automatic registration from ECR-003; D 2026-12-26 Turn model from ECR-006
## Scope
This specification covers the network fusion tracker and sensor registration.

## Functional requirements
{{reqs:prefix=SW-NFT}}

## Acceptance criteria
| Requirement | Measured by | Accepted when |
|---|---|---|
| SW-NFT-010 | Same aircraft seen from four sites | All positions agree with truth within 60 m, with no measurement noise |
| SW-NFT-020 | Two aircraft with addresses crossing within 100 m | Each track keeps its address |
| SW-NFT-030 | Plots at set times | Third plot inside 20 s confirms, three plots over 30 s do not |
| SW-NFT-040 | Straight flight, then turns at 1.5 and 3 degrees per second, both directions | Turn model weight rises above 0.7, turn rate is within 0.4 degrees per second and speed vector within 8 m/s |
| SW-NFT-050 | 60 random straight flights | Mean normalised error squared lies between 0.5 and 2.54 |
| SW-NFT-060 | Known bias with noise and outliers | Residual below 0.02 degrees |
| SW-NFT-070 | Known bias with noise and outliers | Residual below 15 m |
| SW-NFT-080 | Plots stop | Track is marked while extrapolated, present at 24.9 s, gone at 25.1 s |
| SW-NFT-090 | Plot 4.8 s old | Counter rises, state is unchanged, no track starts |
| SW-NFT-100 | Plot from unit 99 | Counter rises, no track starts |

## Rationale
**SW-NFT-030.** Three plots in 20 seconds confirms a real aircraft within one to three rotations in a multi-unit area, and makes a false track from random plots very unlikely.

**SW-NFT-060 and SW-NFT-070.** At 60 NM, 0.02 degrees is 39 m. Averaged over units at different bearings this leaves room inside SYS-050.

**SW-NFT-080.** 25 seconds is five output cycles. A longer time would show aircraft that have landed.

**SW-NFT-090.** The window must cover the largest difference in arrival time between two units, which is one sector plus the slowest backhaul.

## Capacity
| Quantity | Design value |
|---|---|
| Units | 12 |
| Tracks | 1200 |
| Plots per second | 1000 |
| Track numbers | 1 to 65535 with reuse |

## Logging
The tracker keeps all counters since start. The gateway records inputs and outputs for 30 days, so any track can be replayed. A replay with the same inputs must give the same output.

## Inputs and outputs
| Name | Direction | Content | Rate |
|---|---|---|---|
| Plots | In | Category 048 records from each unit | One block for each sector |
| ADS-B positions | In | Aircraft address, position, time, quality | About 2 per second for each aircraft |
| Unit states | In | Acceptance flag from network management | On change |
| Site configuration | In | Unit number and surveyed position | At start and on change |
| System tracks | Out | Position, velocity, flight level, status | Every 5 seconds |
| Counters | Out | Plots, late, unknown, associated, started, dropped | Every second |

## Timing
A sector of plots must be processed within {{p:fusionDelay}} at design load. The tracker must accept plots from different units in any order inside the 2 second window of SW-NFT-090.

## Numerical behaviour
Covariance matrices must stay symmetric and positive definite for 24 hours of continuous operation. The filter must use the Joseph form for its covariance update.

## Assumptions
- Clock error between units stays inside SYS-260. An error of 0.5 seconds would add roughly 100 m of along-track error for a fast aircraft.
- ADS-B positions used for registration carry a position quality indicator of 8 or better.
- Survey error of a unit position is below 1 m.

## Design constraints
The tracker is a library with no network or file access of its own. The gateway supplies its inputs. This allows the same code to run in the simulator and in operation.

=== CAIRN-SRS-002 | Software Requirements Specification: Gateway and Network Management | Software | A | 2026-06-04
hist: A 2026-06-04 First issue
## Scope
This specification covers the ASTERIX gateway and the network management software.

## Gateway requirements
{{reqs:prefix=SW-GWY}}

## Network management requirements
{{reqs:prefix=SW-NMS}}

## Unit state rules
| Condition | State |
|---|---|
| Operator has set maintenance | Maintenance |
| No status for more than 3 seconds | Offline |
| Critical fault, or time error above 100 microseconds | Offline |
| Any other fault, or time holdover | Degraded |
| None of the above | Operational |

Rules apply from top to bottom and the first match wins. Critical faults are PSR_TX, SSR_TX, DRIVE and TIME.

## Acceptance criteria
| Requirement | Measured by | Accepted when |
|---|---|---|
| SW-GWY-010 | Known plot encoded by hand, round trip | Bytes match, values return within one resolution step |
| SW-GWY-020 | Round trip with and without coasting | Track returns unchanged |
| SW-GWY-030 | Message cut at each byte, wrong category, wrong length | Every case is rejected with a stated reason |
| SW-NMS-010 | Each fault combination | State follows the table above |
| SW-NMS-020 | Status age 3.00 s and 3.01 s | Operational, then offline |
| SW-NMS-030 | Unit in maintenance and offline | Plots are not accepted |
| SW-NMS-040 | Repeated checks after a timeout | One alarm only |
| SW-NMS-050 | Action with no operator name | Action is refused |

## Alarm rules
Each change of state makes one alarm. Repeated checks of an unchanged state make none. An alarm stays on the display until an identified operator acknowledges it.

## Operator display
The display shows a map with unit states, a list of open alarms, and a detail page for each unit with faults, temperatures, fuel and time quality. State is shown by shape and label as well as colour.

## Not yet implemented
SW-NMS-060, the session lock, has no code and no verification case. It must be scheduled before the security test in TC-SAT-05.

=== CAIRN-SDD-001 | Software Design Description: Fusion Tracker | Software | E | 2026-12-26
hist: A 2026-06-30 First issue; B 2026-08-27 Assignment method changed; C 2026-11-02 Registration design; D 2026-11-20 Late plot check moved, PR-004; E 2026-12-26 Turn model, ECR-006
## Purpose
This document describes the design of tracker version 1.3 in enough detail to maintain it. The code is in software/cairn.

## Modules
{{modules:geo.py,imm.py,registration.py,fusion.py}}

## Classes and functions
| Name | Module | Role | Main state |
|---|---|---|---|
| Frame | geo.py | East-north-up frame at a point on WGS-84 | Origin, rotation matrix |
| polar_to_system | geo.py | Range, azimuth and altitude to plane position | None |
| Imm | imm.py | Three-model filter for one track | Three states, three covariances, mode weights, time |
| BiasEstimator | registration.py | Range and azimuth bias of one unit | Estimate, covariance, counts |
| Track | fusion.py | One aircraft | Filter, address, flight level, plot times |
| NetworkFusionTracker | fusion.py | Everything for one network | Sites, biases, tracks, counters, clock |

## Interface of the tracker
| Call | Input | Effect |
|---|---|---|
| process(plots) | Time-ordered plots of one sector | Updates, starts or ignores |
| reference(unit, range, azimuth, true range, true azimuth, time) | One plot matched to an ADS-B position | Updates the bias of that unit |
| maintain(time) | Present time | Deletes tracks past the coast limit |
| output(time) | Time of applicability | Returns confirmed tracks, state unchanged |

One thread owns a tracker instance. Calls are not safe from two threads at once.

## Processing of one sector
1. Discard plots from units that are not configured, and count them.
2. Discard plots older than the newest accepted plot by more than 2 seconds, and count them.
3. Subtract the range and azimuth bias of the unit if its estimate has converged.
4. Correct slant range with the reported altitude and project into the system plane.
5. Compute the statistical distance from each plot to each nearby track.
6. Solve the assignment of plots to tracks as one problem.
7. Update each matched track. Start a new track for each plot left over.

Step 2 runs before association on purpose. In version 1.1 it ran after, and a late plot outside the gate could start a false track. PR-004 records the defect.

## Coordinate conversion
The elevation angle comes from the triangle formed by the earth centre, the unit and the aircraft:

`sin(el) = (rt^2 - rs^2 - r^2) / (2 rs r)`

Here `rs` is the earth radius plus site height, `rt` is the earth radius plus aircraft altitude, and `r` is slant range. The point then moves through earth-centred coordinates into the plane. With no altitude, the code assumes 10 000 ft and widens the range error four times.

## Motion filter
The interacting multiple model filter runs three models together. State is position and velocity east and north, and turn rate.

| Model | Process noise | Mean time in model | Purpose |
|---|---|---|---|
| Steady | 0.05 m2/s3 | 120 s | Straight flight |
| Manoeuvre | 60 m2/s3 | 20 s | Speed changes and the start of a turn |
| Turn | 0.5 m2/s3 | 40 s | Sustained turn at an estimated rate |

The mode probability moves toward the model that predicts each plot best. The first two models carry no turn rate. Their turn rate is reset to zero with an uncertainty of 0.06 rad/s, so that the turn model always starts with an open mind. Versions 1.0 to 1.2 had no turn model, and velocity lagged in a sustained turn. That was the cause of PR-003.

## Turn model
With turn rate `w` and interval `dt`, velocity rotates by the angle `w dt`:

`vx' = cos(w dt) vx - sin(w dt) vy` and `vy' = sin(w dt) vx + cos(w dt) vy`

Position follows the arc. The model is not linear in `w`, so the covariance uses the Jacobian of this step. Below 0.00001 radians of turn the straight line limit is used, which avoids division by a very small rate.

## Filter equations
For model j with transition F and process noise Q, one update runs in this order.

1. **Mix.** Predicted model weight `c_j = sum_i p_ij mu_i`. Mixing weight `w_ij = p_ij mu_i / c_j`. The mixed state is the weighted sum of both states. The mixed covariance adds the spread between them.
2. **Predict.** `x = F x0` and `P = F P0 F' + Q`.
3. **Update.** Innovation `v = z - H x`, its covariance `S = H P H' + R`, and gain `K = P H' inv(S)`. Then `x = x + K v` and `P = (I - K H) P (I - K H)' + K R K'`.
4. **Weigh.** Likelihood `L_j = exp(-v' inv(S) v / 2) / sqrt(det S)`. The new weight is proportional to `c_j L_j`.

The switch probability over an interval is the interval divided by the mean time in the model, limited to 0.5. This lets plots arrive at any spacing, which a network of unsynchronised units needs.

## Measurement covariance
Range error lies along the line of sight and azimuth error across it. For azimuth `a`, the unit vectors are `u = (sin a, cos a)` and `n = (cos a, -sin a)`. Then `R = sr^2 u u' + (r sa)^2 n n'`. The long axis of the ellipse grows with range, so a distant unit pulls the track mostly along its own range direction.

## Starting values
| Quantity | Value | Reason |
|---|---|---|
| Speed uncertainty | 260 m/s | Covers any subsonic aircraft |
| Model weights | 0.8 and 0.2 | Most aircraft fly straight |
| Bias uncertainty, range | 300 m | Larger than any expected survey or delay error |
| Bias uncertainty, azimuth | 0.5 degrees | Larger than any expected north alignment error |

## Association
The gate is 13.8, the 99.9 percent point of chi-square with two degrees of freedom. When plot and track carry the same aircraft address the gate opens four times and the pair is preferred. When the addresses differ the pair is not allowed. Assignment uses the Hungarian method.

## Registration
Each unit has its own two-state filter for range bias and azimuth bias. The measurement is the difference between a plot and the ADS-B position of the same aircraft seen from that unit.

- A residual with a statistical distance above 16 is rejected.
- Estimates are limited to 500 m and 1 degree.
- A correction is applied only after 30 accepted samples and an azimuth uncertainty below 0.02 degrees.
- Angle differences are wrapped, so north crossings cause no error.

## Track life cycle
{{fig:tracklife|States of a track.}}

## Cost of processing
Distance computation grows with plots times tracks. A coarse test on separation, 25 km, comes first and removes nearly all pairs before any matrix work. Assignment grows with the cube of the smaller dimension, which is the number of plots in a sector, normally below 20.

## Design choice behind ECR-006
Two ways to close PR-003 were compared on the same traffic.

| Option | Speed error in turns | Side effects |
|---|---|---|
| Rotate at 15 rpm, two models | {{ev:ecr005_15rpm_manoeuvre.speed_rms_ms}} m/s | Fails SYS-220, needs a larger generator |
| Turn model at 12.5 rpm | {{ev:manoeuvre.speed_rms_ms}} m/s | About half again as much filter arithmetic |

Tuning used random seeds 11 to 13. Scoring uses seeds 1 to 8, so the result is not fitted to its own test.

## Error handling
The tracker raises no exceptions for bad data. It counts and drops. Counters go to network management, where a rising count raises a maintenance alarm.

=== CAIRN-SDD-002 | Software Design Description: Gateway and Network Management | Software | A | 2026-07-20
hist: A 2026-07-20 First issue
## Purpose
This document describes the design of the ASTERIX codec and the unit health monitor.

## Modules
{{modules:asterix.py,health.py}}

## Codec structure
A record starts with a field specification, one bit for each item. The encoder builds it from the items present. The decoder reads it first, then takes each item at its fixed length. An item outside the agreed subset causes the block to be rejected, because its length would be unknown.

Every rejection raises one exception type, AsterixError. The caller drops the block, counts it and carries on. TC-SFT-03 cuts a valid message at every byte and checks that each piece is rejected.

## Decoding algorithm
1. Reject the block if it is shorter than 3 octets, has the wrong category, or states a length that differs from the datagram.
2. Read FSPEC octets until one has its last bit clear. Reject the block if it ends first.
3. For each field present, look up its length. Reject the block if the field is not in the subset.
4. Reject the block if the field would run past the end.
5. When all fields are read, check that the mandatory ones are present.
6. Repeat from step 2 until the block is used up.

A block is accepted whole or not at all. Accepting the good records of a damaged block would be possible, but a wrong length early in a block can make later bytes look valid.

## Number formats
Negative flight levels use the 14-bit two's complement form. Time of day wraps at midnight. Azimuth of 360 degrees codes as zero.

## Health monitor
State is computed when asked for, from the latest status and the present time. It is never stored. A stored state could be left stale if a timer failed. The monitor logs a change when a new status arrives or when a periodic check finds a timeout.

## Data gate
The gateway asks accept_plots before passing a block to the tracker. The answer is yes only for operational and degraded units.

## Operator identity
Functions that change state need an operator name. The calling service authenticates the operator. The monitor refuses an empty name as a last line of defence.

=== CAIRN-IDD-001 | Interface and Data Dictionary | Software | B | 2026-12-26
hist: A 2026-07-22 First issue; B 2026-12-26 Ice parameters added
## Purpose
This document lists the data structures shared between software modules and the controlled parameters used across the program.

## Plot
| Field | Type | Unit | Meaning |
|---|---|---|---|
| sac, sic | integer | | Area and unit code |
| tod | real | s | Time since midnight UTC |
| rho_nm | real | NM | Slant range |
| theta_deg | real | deg | Azimuth from true north |
| kind | integer | | 1 primary, 2 secondary, 3 combined, 5 Mode S, 7 Mode S combined |
| mode3a | integer or none | | Four octal digits |
| fl | real or none | FL | Flight level |
| address | integer or none | | 24-bit aircraft address |

## System track
| Field | Type | Unit | Meaning |
|---|---|---|---|
| number | integer | | 1 to 65535, reused after wrap |
| tod | real | s | Time of applicability |
| x, y | real | m | Position east and north |
| vx, vy | real | m/s | Velocity east and north |
| fl | real or none | FL | Last flight level |
| coasting | true or false | | Extrapolated without a recent plot |

## Controlled parameters
{{params:all}}

## Computed measures
{{measures:all}}

=== CAIRN-SVD-001 | Software Version Description | Software | D | 2026-12-26
hist: A 2026-09-30 Version 1.0; B 2026-11-06 Version 1.1; C 2026-11-20 Version 1.2; D 2026-12-26 Version 1.3
## Version identified
Network fusion software version 1.3.0.

## Changes
| Version | Date | Change | Source |
|---|---|---|---|
| 1.0.0 | 2026-09-30 | First release for network test | CAIRN-SRS-001 rev B |
| 1.1.0 | 2026-11-06 | Automatic registration | ECR-003, PR-001 |
| 1.2.0 | 2026-11-20 | Late plots are dropped before association | PR-004 |
| 1.3.0 | 2026-12-26 | Coordinated turn model in the motion filter | ECR-006, PR-003 |

## Contents
{{modules:geo.py,imm.py,registration.py,fusion.py,asterix.py,health.py}}

## Dependencies
Python 3.11 or later, NumPy and SciPy.

## Known problems
- The session lock of SW-NMS-060 is not implemented.

## Installation check
Run the software tests. All must pass before the version is used for evidence.
