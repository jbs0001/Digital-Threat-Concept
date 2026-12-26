package CAIRN_Parameters {
    doc /* Controlled parameters and the performance analysis derived from them. Notional civil system. Every value is illustrative. */

    private import ScalarValues::*;
    private import RealFunctions::*;
    private import TrigFunctions::*;
    private import CAIRN_Metadata::*;

    part def DesignParameters {
        doc /* Controlled inputs. A change to any value here needs an approved engineering change request. */

        attribute rotationRate : Real = 12.5 {
            doc /* Antenna rotation rate. Sets update interval, dwell, drive power and wind torque speed. */
            @Parameter { id = "P-001"; unit = "rpm"; }
        }
        attribute psrFrequency : Real = 2800.0 {
            doc /* Primary radar centre frequency, civil S-band surveillance allocation. */
            @Parameter { id = "P-002"; unit = "MHz"; }
        }
        attribute psrPeakPower : Real = 14.0 {
            doc /* Solid-state transmitter peak power at the antenna port. */
            @Parameter { id = "P-003"; unit = "kW"; }
        }
        attribute psrLongPulse : Real = 80.0 {
            doc /* Long pulse length used for the outer range region. */
            @Parameter { id = "P-004"; unit = "us"; }
        }
        attribute psrPrf : Real = 1000.0 {
            doc /* Mean pulse repetition frequency. */
            @Parameter { id = "P-005"; unit = "Hz"; }
        }
        attribute psrAntennaGain : Real = 34.0 {
            doc /* Primary antenna gain, transmit and receive. */
            @Parameter { id = "P-006"; unit = "dBi"; }
        }
        attribute psrAzBeamwidth : Real = 1.4 {
            doc /* Primary antenna azimuth beamwidth. */
            @Parameter { id = "P-007"; unit = "deg"; }
        }
        attribute psrNoiseFigure : Real = 2.0 {
            doc /* Receiver noise figure at the antenna port. */
            @Parameter { id = "P-008"; unit = "dB"; }
        }
        attribute psrSystemLosses : Real = 9.0 {
            doc /* Sum of propagation, filtering, beam shape and processing losses. */
            @Parameter { id = "P-009"; unit = "dB"; }
        }
        attribute referenceRcs : Real = 1.0 {
            doc /* Reference target cross section for a light aircraft. */
            @Parameter { id = "P-010"; unit = "m2"; }
        }
        attribute detectionSnr : Real = 17.9 {
            doc /* Signal to noise needed for 80 percent detection of a slowly fluctuating target at 1e-6 false alarm probability. */
            @Parameter { id = "P-011"; unit = "dB"; }
        }
        attribute ssrInstrumentedRange : Real = 120.0 {
            doc /* Secondary radar instrumented range. */
            @Parameter { id = "P-012"; unit = "NM"; }
        }
        attribute ssrAntennaGain : Real = 27.0 {
            doc /* Secondary radar antenna gain at 1090 MHz. */
            @Parameter { id = "P-013"; unit = "dBi"; }
        }
        attribute ssrSensitivity : Real = -84.0 {
            doc /* Secondary receiver minimum trigger level. */
            @Parameter { id = "P-014"; unit = "dBm"; }
        }
        attribute ssrLosses : Real = 4.0 {
            doc /* Secondary radar cable, joint and atmospheric losses. */
            @Parameter { id = "P-015"; unit = "dB"; }
        }
        attribute transponderPower : Real = 51.0 {
            doc /* Lowest transponder output power assumed for the reply link. */
            @Parameter { id = "P-016"; unit = "dBm"; }
        }
        attribute ssrAzimuthSigma : Real = 0.068 {
            doc /* Monopulse azimuth random error, one sigma. */
            @Parameter { id = "P-017"; unit = "deg"; }
        }
        attribute ssrRangeSigma : Real = 30.0 {
            doc /* Secondary radar range random error, one sigma. */
            @Parameter { id = "P-018"; unit = "m"; }
        }
        attribute unitCount : Real = 4.0 {
            doc /* Radar surveillance units in the reference network. */
            @Parameter { id = "P-019"; unit = "units"; }
        }
        attribute unitSpacing : Real = 45.0 {
            doc /* Side length of the reference network layout. */
            @Parameter { id = "P-020"; unit = "NM"; }
        }
        attribute antennaWidth : Real = 5.4 {
            doc /* Primary antenna width when deployed. */
            @Parameter { id = "P-021"; unit = "m"; }
        }
        attribute antennaHeight : Real = 2.6 {
            doc /* Primary antenna height. */
            @Parameter { id = "P-022"; unit = "m"; }
        }
        attribute antennaCentreHeight : Real = 9.0 {
            doc /* Height of the antenna centre above ground. */
            @Parameter { id = "P-023"; unit = "m"; }
        }
        attribute antennaDragCoefficient : Real = 1.2 {
            doc /* Drag coefficient of the antenna face. */
            @Parameter { id = "P-024"; unit = "1"; }
        }
        attribute yawMomentCoefficient : Real = 0.12 {
            doc /* Peak yaw moment coefficient of the rotating antenna. */
            @Parameter { id = "P-025"; unit = "1"; }
        }
        attribute operationalWind : Real = 28.0 {
            doc /* Highest wind for full operation. */
            @Parameter { id = "P-026"; unit = "m/s"; }
        }
        attribute survivalWind : Real = 45.0 {
            doc /* Highest wind with the antenna in free-rotation stow. */
            @Parameter { id = "P-027"; unit = "m/s"; }
        }
        attribute bearingFriction : Real = 600.0 {
            doc /* Bearing and rotary joint friction torque at minimum temperature. */
            @Parameter { id = "P-028"; unit = "N.m"; }
        }
        attribute driveEfficiency : Real = 0.85 {
            doc /* Motor, inverter and gearbox efficiency. */
            @Parameter { id = "P-029"; unit = "1"; }
        }
        attribute driveRatedPower : Real = 11.0 {
            doc /* Pedestal drive rated input power. */
            @Parameter { id = "P-030"; unit = "kW"; }
        }
        attribute outriggerHalfSpan : Real = 2.6 {
            doc /* Distance from the centreline to the outrigger pads. */
            @Parameter { id = "P-031"; unit = "m"; }
        }
        attribute psrAntennaMass : Real = 780.0 {
            doc /* Primary antenna assembly mass with fold mechanism. */
            @Parameter { id = "P-032"; unit = "kg"; }
        }
        attribute ssrAntennaMass : Real = 165.0 {
            doc /* Secondary radar antenna mass. */
            @Parameter { id = "P-033"; unit = "kg"; }
        }
        attribute pedestalMass : Real = 1240.0 {
            doc /* Pedestal, bearing, drive and rotary joint mass. */
            @Parameter { id = "P-034"; unit = "kg"; }
        }
        attribute transmitterMass : Real = 620.0 {
            doc /* Transmitter and receiver cabinet mass. */
            @Parameter { id = "P-035"; unit = "kg"; }
        }
        attribute processingMass : Real = 340.0 {
            doc /* Signal and data processing cabinet mass. */
            @Parameter { id = "P-036"; unit = "kg"; }
        }
        attribute shelterMass : Real = 1850.0 {
            doc /* Equipment shelter mass, empty. */
            @Parameter { id = "P-037"; unit = "kg"; }
        }
        attribute coolingMass : Real = 410.0 {
            doc /* Cooling unit mass with coolant. */
            @Parameter { id = "P-038"; unit = "kg"; }
        }
        attribute powerUnitMass : Real = 1450.0 {
            doc /* Generator, transfer switch and battery mass. */
            @Parameter { id = "P-039"; unit = "kg"; }
        }
        attribute trailerMass : Real = 5200.0 {
            doc /* Trailer mass with leveling system. */
            @Parameter { id = "P-040"; unit = "kg"; }
        }
        attribute mastMass : Real = 980.0 {
            doc /* Lift mast and outrigger mass. */
            @Parameter { id = "P-041"; unit = "kg"; }
        }
        attribute ancillaryMass : Real = 260.0 {
            doc /* Cables, grounding kit and on-board spares mass. */
            @Parameter { id = "P-042"; unit = "kg"; }
        }
        attribute grossMassLimit : Real = 13600.0 {
            doc /* Trailer rated gross mass. */
            @Parameter { id = "P-043"; unit = "kg"; }
        }
        attribute transmitterEfficiency : Real = 0.22 {
            doc /* Transmitter wall-plug efficiency. */
            @Parameter { id = "P-044"; unit = "1"; }
        }
        attribute ssrPower : Real = 0.9 {
            doc /* Secondary radar electrical load. */
            @Parameter { id = "P-045"; unit = "kW"; }
        }
        attribute processingPower : Real = 2.4 {
            doc /* Processing electrical load. */
            @Parameter { id = "P-046"; unit = "kW"; }
        }
        attribute coolingPower : Real = 5.5 {
            doc /* Cooling unit electrical load. */
            @Parameter { id = "P-047"; unit = "kW"; }
        }
        attribute controlPower : Real = 1.1 {
            doc /* Control, communications, lighting and time unit electrical load. */
            @Parameter { id = "P-048"; unit = "kW"; }
        }
        attribute deicingPower : Real = 0.0 {
            doc /* Antenna de-icing electrical load. Zero in the product baseline. */
            @Parameter { id = "P-049"; unit = "kW"; }
        }
        attribute generatorRating : Real = 30.0 {
            doc /* Generator prime power rating at site conditions. */
            @Parameter { id = "P-050"; unit = "kW"; }
        }
        attribute batteryEnergy : Real = 2.5 {
            doc /* Battery energy available to essential loads. */
            @Parameter { id = "P-051"; unit = "kWh"; }
        }
        attribute batteryDepth : Real = 0.8 {
            doc /* Usable battery fraction at end of life. */
            @Parameter { id = "P-052"; unit = "1"; }
        }
        attribute solarLoad : Real = 1.8 {
            doc /* Solar heat gain through the shelter wall. */
            @Parameter { id = "P-053"; unit = "kW"; }
        }
        attribute coolingCapacity : Real = 14.0 {
            doc /* Cooling unit heat rejection at 50 degC ambient. */
            @Parameter { id = "P-054"; unit = "kW"; }
        }
        attribute ambientTemperature : Real = 50.0 {
            doc /* Highest operating ambient temperature. */
            @Parameter { id = "P-055"; unit = "degC"; }
        }
        attribute moduleCount : Real = 64.0 {
            doc /* Power amplifier modules in the transmitter. */
            @Parameter { id = "P-056"; unit = "modules"; }
        }
        attribute moduleThermalResistance : Real = 1.05 {
            doc /* Junction to ambient thermal resistance of one power module. */
            @Parameter { id = "P-057"; unit = "degC/W"; }
        }
        attribute mtbfTransmitter : Real = 9000.0 {
            doc /* Mean time between critical failures, transmitter. */
            @Parameter { id = "P-058"; unit = "h"; }
        }
        attribute mtbfDrive : Real = 22000.0 {
            doc /* Mean time between critical failures, pedestal and drive. */
            @Parameter { id = "P-059"; unit = "h"; }
        }
        attribute mtbfSsr : Real = 12000.0 {
            doc /* Mean time between critical failures, secondary radar. */
            @Parameter { id = "P-060"; unit = "h"; }
        }
        attribute mtbfProcessing : Real = 15000.0 {
            doc /* Mean time between critical failures, processing. */
            @Parameter { id = "P-061"; unit = "h"; }
        }
        attribute mtbfTime : Real = 40000.0 {
            doc /* Mean time between critical failures, time and frequency unit. */
            @Parameter { id = "P-062"; unit = "h"; }
        }
        attribute mtbfPower : Real = 8000.0 {
            doc /* Mean time between critical failures, power unit. */
            @Parameter { id = "P-063"; unit = "h"; }
        }
        attribute meanDownTime : Real = 4.0 {
            doc /* Mean down time including travel to an unattended site. */
            @Parameter { id = "P-064"; unit = "h"; }
        }
        attribute fusionNodeAvailability : Real = 0.9995 {
            doc /* Availability of one network fusion node. */
            @Parameter { id = "P-065"; unit = "1"; }
        }
        attribute sectorCount : Real = 32.0 {
            doc /* Azimuth sectors per rotation used for plot release. */
            @Parameter { id = "P-066"; unit = "sectors"; }
        }
        attribute plotProcessingDelay : Real = 0.12 {
            doc /* Plot extraction delay after the end of a sector. */
            @Parameter { id = "P-067"; unit = "s"; }
        }
        attribute backhaulDelay : Real = 0.06 {
            doc /* Worst case backhaul delay. */
            @Parameter { id = "P-068"; unit = "s"; }
        }
        attribute fusionDelay : Real = 0.25 {
            doc /* Fusion tracker processing delay at full load. */
            @Parameter { id = "P-069"; unit = "s"; }
        }
        attribute outputDelay : Real = 0.10 {
            doc /* Track formatting and distribution delay. */
            @Parameter { id = "P-070"; unit = "s"; }
        }
        attribute aircraftPerUnit : Real = 400.0 {
            doc /* Design traffic load for one unit. */
            @Parameter { id = "P-071"; unit = "aircraft"; }
        }
        attribute bytesPerPlot : Real = 38.0 {
            doc /* Average plot message size on the backhaul with protocol overhead. */
            @Parameter { id = "P-072"; unit = "bytes"; }
        }
        attribute backhaulRate : Real = 2000.0 {
            doc /* Committed backhaul rate for one unit. */
            @Parameter { id = "P-073"; unit = "kbit/s"; }
        }
        attribute clockDrift : Real = 1.0E-10 {
            doc /* Oscillator fractional frequency error in holdover. */
            @Parameter { id = "P-074"; unit = "1"; }
        }
        attribute holdoverHours : Real = 24.0 {
            doc /* Holdover period without satellite time. */
            @Parameter { id = "P-075"; unit = "h"; }
        }
        attribute setupTime : Real = 4.5 {
            doc /* Time from arrival to first plots with a crew of four. */
            @Parameter { id = "P-076"; unit = "h"; }
        }
        attribute trackCoastLimit : Real = 25.0 {
            doc /* Time a confirmed track is extrapolated without plots. */
            @Parameter { id = "P-077"; unit = "s"; }
        }
        attribute softwareRegistration : Real = 1.0 {
            doc /* Registration function enabled in the fusion tracker (1 yes, 0 no). */
            @Parameter { id = "P-078"; unit = "1"; }
        }
        attribute fenceDistance : Real = 30.0 {
            doc /* Distance from the antenna to the site fence. */
            @Parameter { id = "P-079"; unit = "m"; }
        }
        attribute exposureLimit : Real = 10.0 {
            doc /* FCC general population limit for average power density above 1.5 GHz. */
            @Parameter { id = "P-080"; unit = "W/m2"; }
        }
        attribute trackerTurnModel : Real = 1.0 {
            doc /* Coordinated turn model enabled in the fusion tracker (1 yes, 0 no). */
            @Parameter { id = "P-081"; unit = "1"; }
        }
        attribute iceThickness : Real = 13.0 {
            doc /* Radial ice on unprotected surfaces in the design ice storm. */
            @Parameter { id = "P-082"; unit = "mm"; }
        }
        attribute faceIce : Real = 13.0 {
            doc /* Ice left on the antenna face in the design ice storm. Equal to the radial ice when the face is not heated. */
            @Parameter { id = "P-083"; unit = "mm"; }
        }
        attribute iceDensity : Real = 900.0 {
            doc /* Density of glaze ice. */
            @Parameter { id = "P-084"; unit = "kg/m3"; }
        }
        attribute icePermittivity : Real = 3.17 {
            doc /* Relative permittivity of solid ice at S-band. */
            @Parameter { id = "P-085"; unit = "1"; }
        }
        attribute iceDragFactor : Real = 1.15 {
            doc /* Increase in wind force from the larger and rougher iced shape. */
            @Parameter { id = "P-086"; unit = "1"; }
        }
        attribute coldFrictionFactor : Real = 1.3 {
            doc /* Increase in bearing friction from cold grease and ice weight. */
            @Parameter { id = "P-087"; unit = "1"; }
        }
        attribute icingWind : Real = 20.0 {
            doc /* Highest wind taken to occur together with freezing rain. */
            @Parameter { id = "P-088"; unit = "m/s"; }
        }
        attribute icingTemperatureRise : Real = 5.0 {
            doc /* Temperature of a heated face above the air, from -3 to 2 degC. */
            @Parameter { id = "P-089"; unit = "K"; }
        }
        attribute rainHeating : Real = 0.4 {
            doc /* Heat taken up by rain that strikes the heated face. */
            @Parameter { id = "P-090"; unit = "kW"; }
        }
        attribute coldCoolingPower : Real = 1.5 {
            doc /* Cooling unit electrical load in icing weather. */
            @Parameter { id = "P-091"; unit = "kW"; }
        }
        attribute panelDepth : Real = 0.17 {
            doc /* Depth of the antenna panel between its skins. */
            @Parameter { id = "P-092"; unit = "m"; }
        }
        attribute skinThickness : Real = 0.001 {
            doc /* Thickness of each aluminium skin. */
            @Parameter { id = "P-093"; unit = "m"; }
        }
        attribute slotFactor : Real = 0.5 {
            doc /* Share of the skin section that still carries load beside the slots. */
            @Parameter { id = "P-094"; unit = "1"; }
        }
        attribute skinYield : Real = 240.0 {
            doc /* Yield strength of the skin alloy, 6061-T6. */
            @Parameter { id = "P-095"; unit = "MPa"; }
        }
        attribute supportHalfSpacing : Real = 0.52 {
            doc /* Distance from the centreline to each antenna support rail. */
            @Parameter { id = "P-096"; unit = "m"; }
        }
    }

    part def PerformanceAnalysis :> DesignParameters {
        doc /* Values computed from the inherited design parameters. The analysis tools and the console evaluate these same expressions. */

        attribute scanTime : Real = 60.0 / rotationRate {
            doc /* Time for one rotation, which is the unit update interval. */
            @Measure { id = "M-001"; unit = "s"; }
        }
        attribute dwellHits : Real = psrAzBeamwidth / (rotationRate * 6.0) * psrPrf {
            doc /* Pulses on target per scan. */
            @Measure { id = "M-002"; unit = "pulses"; }
        }
        attribute psrWavelength : Real = 299.792458 / psrFrequency {
            doc /* Primary radar wavelength. */
            @Measure { id = "M-003"; unit = "m"; }
        }
        attribute psrUnambiguousRange : Real = 299792458.0 / (2.0 * psrPrf) / 1852.0 {
            doc /* Unambiguous range at the mean repetition frequency. */
            @Measure { id = "M-004"; unit = "NM"; }
        }
        attribute psrDetectionRange : Real = ((psrPeakPower * 1000.0 * psrLongPulse * 0.000001 * 10.0 ** (psrAntennaGain / 5.0) * psrWavelength ** 2.0 * referenceRcs * dwellHits) / (1984.4 * 4.0E-21 * 10.0 ** ((psrNoiseFigure + psrSystemLosses + detectionSnr) / 10.0))) ** 0.25 / 1852.0 {
            doc /* Range for 80 percent detection of the reference target, from the radar range equation. */
            @Measure { id = "M-005"; unit = "NM"; }
        }
        attribute psrRangeMargin : Real = 40.0 * log10(psrDetectionRange / 60.0) {
            doc /* Detection margin at the 60 NM requirement. */
            @Measure { id = "M-006"; unit = "dB"; }
        }
        attribute ssrReplyLevel : Real = transponderPower + ssrAntennaGain - ssrLosses - (20.0 * log10(ssrInstrumentedRange * 1.852) + 20.0 * log10(1090.0) + 32.45) {
            doc /* Reply level at instrumented range. */
            @Measure { id = "M-007"; unit = "dBm"; }
        }
        attribute ssrLinkMargin : Real = ssrReplyLevel - ssrSensitivity {
            doc /* Secondary reply link margin at instrumented range. */
            @Measure { id = "M-008"; unit = "dB"; }
        }
        attribute crossRangeError : Real = 60.0 * 1852.0 * ssrAzimuthSigma * 0.0174533 {
            doc /* Single-unit cross-range error at 60 NM, one sigma. */
            @Measure { id = "M-009"; unit = "m"; }
        }
        attribute dualCoverageRadius : Real = sqrt(psrDetectionRange ** 2.0 - unitSpacing ** 2.0 / 2.0) {
            doc /* Radius from the network centre with primary coverage from two or more units. */
            @Measure { id = "M-010"; unit = "NM"; }
        }
        attribute grossMass : Real = psrAntennaMass + ssrAntennaMass + pedestalMass + transmitterMass + processingMass + shelterMass + coolingMass + powerUnitMass + trailerMass + mastMass + ancillaryMass {
            doc /* Transport gross mass of one unit. */
            @Measure { id = "M-011"; unit = "kg"; }
        }
        attribute massMargin : Real = grossMassLimit - grossMass {
            doc /* Margin to the trailer rated gross mass. */
            @Measure { id = "M-012"; unit = "kg"; }
        }
        attribute windTorque : Real = 0.5 * 1.225 * operationalWind ** 2.0 * antennaWidth ** 2.0 * antennaHeight * yawMomentCoefficient {
            doc /* Peak wind torque about the rotation axis at operational wind. */
            @Measure { id = "M-013"; unit = "N.m"; }
        }
        attribute drivePower : Real = (windTorque + bearingFriction) * rotationRate * 0.10472 / driveEfficiency / 1000.0 {
            doc /* Drive input power at operational wind. */
            @Measure { id = "M-014"; unit = "kW"; }
        }
        attribute driveMargin : Real = (driveRatedPower / drivePower - 1.0) * 100.0 {
            doc /* Drive power margin at operational wind. */
            @Measure { id = "M-015"; unit = "%"; }
        }
        attribute overturningMoment : Real = 0.5 * 1.225 * survivalWind ** 2.0 * antennaWidth * antennaHeight * antennaDragCoefficient * antennaCentreHeight / 1000.0 {
            doc /* Overturning moment at survival wind. */
            @Measure { id = "M-016"; unit = "kN.m"; }
        }
        attribute stabilityFactor : Real = grossMass * 9.80665 * outriggerHalfSpan / 1000.0 / overturningMoment {
            doc /* Restoring moment divided by overturning moment. */
            @Measure { id = "M-017"; unit = "1"; }
        }
        attribute averageRfPower : Real = psrPeakPower * psrLongPulse * 0.000001 * psrPrf {
            doc /* Average radiated power. */
            @Measure { id = "M-018"; unit = "kW"; }
        }
        attribute transmitterPower : Real = averageRfPower / transmitterEfficiency {
            doc /* Transmitter electrical load. */
            @Measure { id = "M-019"; unit = "kW"; }
        }
        attribute totalLoad : Real = transmitterPower + ssrPower + processingPower + coolingPower + controlPower + drivePower {
            doc /* Electrical load on the hottest windy day, with cooling at full power. */
            @Measure { id = "M-020"; unit = "kW"; }
        }
        attribute icingLoad : Real = transmitterPower + ssrPower + processingPower + coldCoolingPower + controlPower + deicingPower + (windTorque * (icingWind / operationalWind) ** 2.0 * iceDragFactor + bearingFriction * coldFrictionFactor) * rotationRate * 0.10472 / driveEfficiency / 1000.0 {
            doc /* Electrical load in the design ice storm, with de-icing on and cooling low. */
            @Measure { id = "M-041"; unit = "kW"; }
        }
        attribute powerMargin : Real = (1.0 - max(totalLoad, icingLoad) / generatorRating) * 100.0 {
            doc /* Unused share of generator rating at the higher of the two peak loads. */
            @Measure { id = "M-021"; unit = "%"; }
        }
        attribute batteryTime : Real = batteryEnergy * batteryDepth / (processingPower + controlPower) * 60.0 {
            doc /* Essential load time on battery. */
            @Measure { id = "M-022"; unit = "min"; }
        }
        attribute heatLoad : Real = transmitterPower - averageRfPower + ssrPower + processingPower + controlPower + solarLoad {
            doc /* Shelter heat load. */
            @Measure { id = "M-023"; unit = "kW"; }
        }
        attribute coolingMargin : Real = (coolingCapacity / heatLoad - 1.0) * 100.0 {
            doc /* Cooling capacity margin at maximum ambient. */
            @Measure { id = "M-024"; unit = "%"; }
        }
        attribute junctionTemperature : Real = ambientTemperature + (transmitterPower - averageRfPower) * 1000.0 / moduleCount * moduleThermalResistance {
            doc /* Power module junction temperature. */
            @Measure { id = "M-025"; unit = "degC"; }
        }
        attribute unitMtbcf : Real = 1.0 / (1.0 / mtbfTransmitter + 1.0 / mtbfDrive + 1.0 / mtbfSsr + 1.0 / mtbfProcessing + 1.0 / mtbfTime + 1.0 / mtbfPower) {
            doc /* Unit mean time between critical failures. */
            @Measure { id = "M-026"; unit = "h"; }
        }
        attribute unitAvailability : Real = unitMtbcf / (unitMtbcf + meanDownTime) {
            doc /* Availability of one unit. */
            @Measure { id = "M-027"; unit = "1"; }
        }
        attribute networkAvailability : Real = (unitAvailability ** unitCount + unitCount * unitAvailability ** (unitCount - 1.0) * (1.0 - unitAvailability)) * (1.0 - (1.0 - fusionNodeAvailability) ** 2.0) {
            doc /* Availability of the network with at most one unit out and one fusion node running. */
            @Measure { id = "M-028"; unit = "1"; }
        }
        attribute endToEndLatency : Real = scanTime / sectorCount + plotProcessingDelay + backhaulDelay + fusionDelay + outputDelay {
            doc /* Worst case time from target illumination to track output. */
            @Measure { id = "M-029"; unit = "s"; }
        }
        attribute backhaulLoad : Real = aircraftPerUnit * bytesPerPlot * 8.0 / scanTime / 1000.0 / backhaulRate * 100.0 {
            doc /* Average use of the committed backhaul rate. */
            @Measure { id = "M-030"; unit = "%"; }
        }
        attribute holdoverError : Real = clockDrift * holdoverHours * 3600.0 * 1000000.0 {
            doc /* Time error at the end of holdover. */
            @Measure { id = "M-031"; unit = "us"; }
        }
        attribute exposureDistance : Real = sqrt(averageRfPower * 1000.0 * 10.0 ** (psrAntennaGain / 10.0) * psrAzBeamwidth / 360.0 / (12.56637 * exposureLimit)) {
            doc /* Distance in the main beam at which rotation-averaged power density falls to the public limit. */
            @Measure { id = "M-032"; unit = "m"; }
        }
        attribute iceLoss : Real = 20.0 * log10(1.0 + (icePermittivity - 1.0) ** 2.0 / (4.0 * icePermittivity) * sin(6.283185 / psrWavelength * sqrt(icePermittivity) * faceIce / 1000.0) ** 2.0) {
            doc /* Two-way loss of a flat ice layer on the antenna face at the primary radar frequency. */
            @Measure { id = "M-033"; unit = "dB"; }
        }
        attribute icedDetectionRange : Real = psrDetectionRange * 10.0 ** (0.0 - iceLoss / 40.0) {
            doc /* Range for 80 percent detection of the reference target with ice on the antenna face. */
            @Measure { id = "M-034"; unit = "NM"; }
        }
        attribute iceMass : Real = (2.0 * antennaWidth * antennaHeight + 2.0 * (antennaWidth + antennaHeight) * panelDepth) * iceThickness / 1000.0 * iceDensity {
            doc /* Mass of ice on an unheated primary antenna. */
            @Measure { id = "M-035"; unit = "kg"; }
        }
        attribute icedWingMoment : Real = 0.5 * 1.225 * operationalWind ** 2.0 * antennaDragCoefficient * iceDragFactor * antennaHeight * (antennaWidth / 2.0 - supportHalfSpacing) ** 2.0 / 2.0 {
            doc /* Bending moment in the antenna panel at a support rail, iced, at operational wind. */
            @Measure { id = "M-036"; unit = "N.m"; }
        }
        attribute icedStrengthFactor : Real = skinYield * 1000000.0 * antennaHeight * skinThickness * panelDepth * slotFactor / icedWingMoment {
            doc /* Yield strength divided by the highest skin stress, iced, at operational wind. */
            @Measure { id = "M-037"; unit = "1"; }
        }
        attribute icedDrivePower : Real = (windTorque * iceDragFactor + bearingFriction * coldFrictionFactor) * rotationRate * 0.10472 / driveEfficiency / 1000.0 {
            doc /* Drive input power with ice at operational wind. */
            @Measure { id = "M-038"; unit = "kW"; }
        }
        attribute icedDriveMargin : Real = (driveRatedPower / icedDrivePower - 1.0) * 100.0 {
            doc /* Drive power margin with ice at operational wind. */
            @Measure { id = "M-039"; unit = "%"; }
        }
        attribute heaterDemand : Real = 0.037 * (icingWind * antennaHeight / 0.0000135) ** 0.8 * 0.71 ** 0.3333 * 0.024 / antennaHeight * antennaWidth * antennaHeight * icingTemperatureRise / 1000.0 + rainHeating {
            doc /* Heat needed to keep the antenna face free of ice in the design ice storm. */
            @Measure { id = "M-040"; unit = "kW"; }
        }
    }

    part baseline : PerformanceAnalysis {
        doc /* The current product baseline. */
    }
}
