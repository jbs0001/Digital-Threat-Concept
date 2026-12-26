package CAIRN_Requirements {
    doc /* System, hardware and software requirements. A require constraint makes a requirement computable from the analysis. Notional civil system. Every value is illustrative. */

    private import CAIRN_Metadata::*;
    private import CAIRN_Parameters::*;

    package SystemRequirements {
        doc /* System requirements. */

        requirement <'SYS-010'> primaryDetectionRange {
            doc /* Each unit shall detect a 1 m2 reference target with at least 80 percent probability at 60 NM. */
            @Control { rev = "A"; method = "A"; }
            require constraint { baseline.psrDetectionRange >= 60.0 }
        }
        requirement <'SYS-020'> secondaryRange {
            doc /* Each unit shall interrogate and decode Mode A, C and S transponders to 120 NM with at least 6 dB of link margin. */
            @Control { rev = "A"; method = "A"; }
            require constraint { baseline.ssrLinkMargin >= 6.0 }
        }
        requirement <'SYS-030'> dualCoverage {
            doc /* The reference network shall provide primary coverage from two or more units within 50 NM of the network centre. */
            @Control { rev = "A"; method = "A"; }
            require constraint { baseline.dualCoverageRadius >= 50.0 }
        }
        requirement <'SYS-040'> updateInterval {
            doc /* Each unit shall update every target at intervals no longer than 5 seconds. */
            @Control { rev = "B"; method = "T"; }
            require constraint { baseline.scanTime <= 5.0 }
        }
        requirement <'SYS-050'> horizontalAccuracy {
            doc /* The fused track position error shall not exceed 50 m RMS for aircraft in steady flight within 60 NM of the network centre. */
            @Control { rev = "B"; method = "T"; }
        }
        requirement <'SYS-060'> manoeuvreAccuracy {
            doc /* The fused track position error shall not exceed 100 m RMS for aircraft turning at 3 degrees per second. */
            @Control { rev = "A"; method = "T"; }
        }
        requirement <'SYS-070'> velocityAccuracy {
            doc /* The fused track speed error shall not exceed 20 m/s RMS for aircraft turning at 3 degrees per second. */
            @Control { rev = "A"; method = "T"; }
        }
        requirement <'SYS-080'> trackContinuity {
            doc /* At least 97 percent of track updates within 60 NM of the network centre shall be supported by a current plot. */
            @Control { rev = "A"; method = "T"; }
        }
        requirement <'SYS-090'> falseTracks {
            doc /* The network shall output no more than 1 false track per update on average. */
            @Control { rev = "A"; method = "T"; }
        }
        requirement <'SYS-100'> unitLoss {
            doc /* With any one unit out of service, the network shall still meet the steady flight accuracy and continuity requirements. */
            @Control { rev = "A"; method = "T"; }
        }
        requirement <'SYS-110'> latency {
            doc /* The time from target illumination to track output shall not exceed 1.5 seconds. */
            @Control { rev = "A"; method = "A"; }
            require constraint { baseline.endToEndLatency <= 1.5 }
        }
        requirement <'SYS-120'> availability {
            doc /* The network air picture service shall have an availability of at least 0.9999. */
            @Control { rev = "A"; method = "A"; }
            require constraint { baseline.networkAvailability >= 0.9999 }
        }
        requirement <'SYS-130'> automationInterface {
            doc /* The network shall output system tracks in ASTERIX Category 062 format. */
            @Control { rev = "A"; method = "T"; }
        }
        requirement <'SYS-140'> expansion {
            doc /* The network shall accept from 2 to 12 units through configuration alone. */
            @Control { rev = "A"; method = "T"; }
        }
        requirement <'SYS-150'> transportMass {
            doc /* The gross mass of a unit in transport shall not exceed 13600 kg. */
            @Control { rev = "B"; method = "I"; }
            require constraint { baseline.grossMass <= 13600.0 }
        }
        requirement <'SYS-160'> transportEnvelope {
            doc /* A unit in transport shall fit within 2.55 m width and 4.10 m height. */
            @Control { rev = "A"; method = "I"; }
        }
        requirement <'SYS-170'> setup {
            doc /* A crew of four shall bring a unit from arrival at a prepared site to first plots within 6 hours. */
            @Control { rev = "A"; method = "D"; }
            require constraint { baseline.setupTime <= 6.0 }
        }
        requirement <'SYS-180'> operatingWind {
            doc /* A unit shall meet full performance in winds up to 28 m/s. */
            @Control { rev = "A"; method = "A"; }
            require constraint { baseline.driveMargin >= 15.0 }
        }
        requirement <'SYS-190'> survivalWindStability {
            doc /* A deployed unit shall have a stability factor of at least 1.5 in winds of 45 m/s with the antenna in free-rotation stow. */
            @Control { rev = "A"; method = "A"; }
            require constraint { baseline.stabilityFactor >= 1.5 }
        }
        requirement <'SYS-200'> temperature {
            doc /* A unit shall operate in ambient temperatures from -30 to 50 degC. */
            @Control { rev = "A"; method = "T"; }
            require constraint { baseline.junctionTemperature <= 135.0 }
        }
        requirement <'SYS-210'> icing {
            doc /* A unit shall detect the reference target of SYS-010 at 60 NM in an ice storm that leaves 13 mm of radial ice on unprotected surfaces. */
            @Control { rev = "B"; method = "A"; }
            require constraint { baseline.icedDetectionRange >= 60.0 }
        }
        requirement <'SYS-220'> powerReserve {
            doc /* Peak electrical load shall leave at least 20 percent of generator rating unused. */
            @Control { rev = "A"; method = "A"; }
            require constraint { baseline.powerMargin >= 20.0 }
        }
        requirement <'SYS-230'> powerBridge {
            doc /* Essential loads shall run for at least 15 minutes after loss of external and generator power. */
            @Control { rev = "A"; method = "T"; }
            require constraint { baseline.batteryTime >= 15.0 }
        }
        requirement <'SYS-240'> remoteControl {
            doc /* Staff shall be able to monitor and control every unit from the network management centre. */
            @Control { rev = "A"; method = "T"; }
        }
        requirement <'SYS-250'> repairTime {
            doc /* One technician shall replace any line replaceable unit within 60 minutes, with on-site tools. */
            @Control { rev = "A"; method = "D"; }
        }
        requirement <'SYS-260'> timeSync {
            doc /* The time error of each unit shall not exceed 100 microseconds, including 24 hours without satellite time. */
            @Control { rev = "A"; method = "T"; }
            require constraint { baseline.holdoverError <= 100.0 }
        }
        requirement <'SYS-270'> radiationSafety {
            doc /* Radio frequency exposure in all areas outside the site fence shall stay below the FCC general population limit. */
            @Control { rev = "A"; method = "A"; }
            require constraint { baseline.exposureDistance <= 30.0 }
        }
        requirement <'SYS-280'> personnelSafety {
            doc /* Opening any pedestal access hatch shall stop rotation and transmission. */
            @Control { rev = "A"; method = "D"; }
        }
        requirement <'SYS-290'> authentication {
            doc /* Every unit and operator shall be authenticated before any control command or surveillance data is accepted. */
            @Control { rev = "A"; method = "T"; }
        }
        requirement <'SYS-300'> dataProtection {
            doc /* Data between units and the fusion node shall be encrypted and integrity protected. */
            @Control { rev = "A"; method = "T"; }
        }
        requirement <'SYS-310'> auditTrail {
            doc /* Each requirement shall have recorded, retrievable verification evidence. */
            @Control { rev = "A"; method = "I"; }
        }
        requirement <'SYS-320'> simulationCredibility {
            doc /* Simulation used as verification evidence shall be accredited for that use. */
            @Control { rev = "A"; method = "A"; }
        }
    }

    package HardwareRequirements {
        doc /* Hardware requirements. */

        requirement <'HW-010'> antennaGain {
            doc /* The primary antenna gain shall be at least 34 dBi across the operating band. */
            @Control { rev = "A"; method = "T"; }
            require constraint { baseline.psrAntennaGain >= 34.0 }
        }
        requirement <'HW-020'> antennaBeamwidth {
            doc /* The primary antenna azimuth beamwidth shall not exceed 1.45 degrees. */
            @Control { rev = "A"; method = "T"; }
            require constraint { baseline.psrAzBeamwidth <= 1.45 }
        }
        requirement <'HW-030'> antennaFold {
            doc /* The primary antenna shall fold to a transport width of no more than 2.45 m. */
            @Control { rev = "A"; method = "D"; }
        }
        requirement <'HW-040'> antennaMassLimit {
            doc /* The primary antenna assembly mass shall not exceed 800 kg. */
            @Control { rev = "B"; method = "I"; }
            require constraint { baseline.psrAntennaMass <= 800.0 }
        }
        requirement <'HW-050'> antennaIce {
            doc /* The primary antenna structure shall carry 13 mm radial ice at operational wind without permanent deformation. */
            @Control { rev = "A"; method = "A"; }
            require constraint { baseline.icedStrengthFactor >= 1.5 }
        }
        requirement <'HW-060'> peakPower {
            doc /* The transmitter shall deliver at least 14 kW peak at the antenna port. */
            @Control { rev = "A"; method = "T"; }
            require constraint { baseline.psrPeakPower >= 14.0 }
        }
        requirement <'HW-070'> gracefulDegradation {
            doc /* The transmitter shall lose no more than 0.5 dB of peak power when any 3 of 64 power modules fail. */
            @Control { rev = "A"; method = "T"; }
        }
        requirement <'HW-080'> noiseFigure {
            doc /* The receiver noise figure shall not exceed 2.2 dB. */
            @Control { rev = "A"; method = "T"; }
            require constraint { baseline.psrNoiseFigure <= 2.2 }
        }
        requirement <'HW-090'> junctionLimit {
            doc /* Power module junction temperature shall not exceed 135 degC at 50 degC ambient. */
            @Control { rev = "A"; method = "A"; }
            require constraint { baseline.junctionTemperature <= 135.0 }
        }
        requirement <'HW-100'> rotationRateControl {
            doc /* The pedestal shall rotate the antenna at 12.5 rpm within 1 percent in winds up to 28 m/s. */
            @Control { rev = "B"; method = "T"; }
            require constraint { baseline.driveMargin >= 15.0 }
        }
        requirement <'HW-110'> encoderAccuracy {
            doc /* The azimuth encoder error shall not exceed 0.02 degrees. */
            @Control { rev = "A"; method = "T"; }
        }
        requirement <'HW-120'> driveInterlock {
            doc /* The drive shall remove motor power within 0.5 seconds of an interlock opening. */
            @Control { rev = "A"; method = "T"; }
        }
        requirement <'HW-130'> ssrAccuracy {
            doc /* The secondary radar azimuth random error shall not exceed 0.07 degrees RMS. */
            @Control { rev = "A"; method = "T"; }
            require constraint { baseline.ssrAzimuthSigma <= 0.07 }
        }
        requirement <'HW-140'> ssrModeS {
            doc /* The secondary radar shall support Mode S level 2 selective interrogation. */
            @Control { rev = "A"; method = "T"; }
        }
        requirement <'HW-150'> adsbReceive {
            doc /* Each unit shall receive 1090 MHz extended squitter position reports to at least 120 NM. */
            @Control { rev = "A"; method = "T"; }
        }
        requirement <'HW-160'> timeHoldover {
            doc /* The time unit shall hold its output within 20 microseconds of UTC for 24 hours without satellite signals. */
            @Control { rev = "A"; method = "T"; }
            require constraint { baseline.holdoverError <= 20.0 }
        }
        requirement <'HW-170'> generatorPower {
            doc /* The generator shall supply 30 kW prime power at 50 degC and 1500 m elevation. */
            @Control { rev = "A"; method = "T"; }
            require constraint { baseline.generatorRating >= 30.0 }
        }
        requirement <'HW-180'> transferTime {
            doc /* Essential loads shall see no interruption when the power source changes. */
            @Control { rev = "A"; method = "T"; }
        }
        requirement <'HW-190'> coolingCapacityLimit {
            doc /* The cooling unit shall have at least 20 percent capacity margin at 50 degC ambient. */
            @Control { rev = "A"; method = "T"; }
            require constraint { baseline.coolingMargin >= 20.0 }
        }
        requirement <'HW-200'> leveling {
            doc /* The trailer shall level itself to within 0.05 degrees on slopes up to 3 degrees. */
            @Control { rev = "A"; method = "D"; }
        }
        requirement <'HW-210'> shelterProtection {
            doc /* The shelter shall meet IP55 with all doors closed. */
            @Control { rev = "A"; method = "T"; }
        }
        requirement <'HW-220'> lruAccess {
            doc /* Every line replaceable unit shall be reachable without removing another one. */
            @Control { rev = "A"; method = "D"; }
        }
        requirement <'HW-230'> earthing {
            doc /* Site earthing resistance shall not exceed 10 ohms. */
            @Control { rev = "A"; method = "T"; }
        }
    }

    package RadarProcessingRequirements {
        doc /* Radar data processing software requirements. */

        requirement <'SW-RDP-010'> pulseCompression {
            doc /* Radar data processing shall compress the long pulse to a range resolution of 150 m or better. */
            @Control { rev = "A"; method = "T"; }
        }
        requirement <'SW-RDP-020'> movingTarget {
            doc /* Radar data processing shall suppress ground clutter by at least 45 dB. */
            @Control { rev = "A"; method = "T"; }
        }
        requirement <'SW-RDP-030'> falseAlarmControl {
            doc /* Radar data processing shall hold the false plot rate to an average of 1 per scan or less for each unit. */
            @Control { rev = "A"; method = "T"; }
        }
        requirement <'SW-RDP-040'> plotCombining {
            doc /* Radar data processing shall combine primary and secondary plots of the same aircraft into one plot. */
            @Control { rev = "A"; method = "T"; }
        }
        requirement <'SW-RDP-050'> sectorRelease {
            doc /* Radar data processing shall release plots within 0.12 seconds of the end of each azimuth sector. */
            @Control { rev = "A"; method = "T"; }
            require constraint { baseline.plotProcessingDelay <= 0.12 }
        }
    }

    package FusionTrackerRequirements {
        doc /* Network fusion tracker software requirements. */

        requirement <'SW-NFT-010'> commonFrame {
            doc /* The tracker shall convert plots from every unit into one common system plane, correcting slant range for altitude. */
            @Control { rev = "A"; method = "T"; }
        }
        requirement <'SW-NFT-020'> association {
            doc /* The tracker shall associate plots to tracks using statistical distance, and shall use the 24-bit aircraft address where one is present. */
            @Control { rev = "A"; method = "T"; }
        }
        requirement <'SW-NFT-030'> initiation {
            doc /* The tracker shall confirm a track after 3 associated plots within 20 seconds. */
            @Control { rev = "A"; method = "T"; }
        }
        requirement <'SW-NFT-040'> imm {
            doc /* The tracker shall estimate motion with an interacting multiple model filter that has a steady flight model, a manoeuvre model and a coordinated turn model that estimates turn rate. */
            @Control { rev = "B"; method = "T"; }
        }
        requirement <'SW-NFT-050'> filterConsistency {
            doc /* The normalised estimation error of the filter shall stay within the 95 percent chi-square bounds for steady flight. */
            @Control { rev = "A"; method = "T"; }
        }
        requirement <'SW-NFT-060'> azimuthRegistration {
            doc /* The tracker shall estimate and remove the azimuth bias of each unit to within 0.02 degrees after 4 minutes of traffic. */
            @Control { rev = "B"; method = "T"; }
        }
        requirement <'SW-NFT-070'> rangeRegistration {
            doc /* The tracker shall estimate and remove the range bias of each unit to within 15 m after 4 minutes of traffic. */
            @Control { rev = "B"; method = "T"; }
        }
        requirement <'SW-NFT-080'> coasting {
            doc /* The tracker shall extrapolate a confirmed track for up to 25 seconds without plots, then delete it, and shall mark extrapolated tracks. */
            @Control { rev = "A"; method = "T"; }
            require constraint { baseline.trackCoastLimit <= 25.0 }
        }
        requirement <'SW-NFT-090'> latePlots {
            doc /* The tracker shall discard plots more than 2 seconds older than the track state and count them. */
            @Control { rev = "A"; method = "T"; }
        }
        requirement <'SW-NFT-100'> unknownSource {
            doc /* The tracker shall reject and count plots from a unit that is not configured. */
            @Control { rev = "A"; method = "T"; }
        }
    }

    package GatewayRequirements {
        doc /* Gateway software requirements. */

        requirement <'SW-GWY-010'> plotInput {
            doc /* The gateway shall decode ASTERIX Category 048 plots from each unit. */
            @Control { rev = "A"; method = "T"; }
        }
        requirement <'SW-GWY-020'> trackOutput {
            doc /* The gateway shall encode system tracks in the Category 062 item subset of the interface control document. */
            @Control { rev = "A"; method = "T"; }
        }
        requirement <'SW-GWY-030'> malformedInput {
            doc /* The gateway shall reject malformed messages without affecting other data. */
            @Control { rev = "A"; method = "T"; }
        }
    }

    package NetworkManagementRequirements {
        doc /* Network management software requirements. */

        requirement <'SW-NMS-010'> unitStates {
            doc /* Network management shall show each unit as operational, degraded, in maintenance or offline. */
            @Control { rev = "A"; method = "T"; }
        }
        requirement <'SW-NMS-020'> heartbeat {
            doc /* Network management shall declare a unit offline when no status arrives for 3 seconds. */
            @Control { rev = "A"; method = "T"; }
        }
        requirement <'SW-NMS-030'> dataGate {
            doc /* Network management shall withhold plots from fusion while a unit is offline or in maintenance. */
            @Control { rev = "A"; method = "T"; }
        }
        requirement <'SW-NMS-040'> alarmLog {
            doc /* Network management shall record every state change with time and acknowledgement. */
            @Control { rev = "A"; method = "T"; }
        }
        requirement <'SW-NMS-050'> operatorAuthority {
            doc /* Network management shall accept maintenance and acknowledgement actions only from an identified operator. */
            @Control { rev = "A"; method = "T"; }
        }
        requirement <'SW-NMS-060'> sessionLock {
            doc /* Operator sessions shall lock after 15 minutes without activity. */
            @Control { rev = "A"; method = "T"; }
        }
    }

    package SimulatorRequirements {
        doc /* Network simulator software requirements. */

        requirement <'SW-SIM-010'> simTraffic {
            doc /* The network simulator shall generate aircraft trajectories with straight legs and coordinated turns. */
            @Control { rev = "A"; method = "T"; }
        }
        requirement <'SW-SIM-020'> simMeasurement {
            doc /* The network simulator shall apply detection probability, random error, bias, time error and unit outage to each measurement. */
            @Control { rev = "A"; method = "T"; }
        }
        requirement <'SW-SIM-030'> simRepeatability {
            doc /* The network simulator shall give identical results for identical inputs and seed. */
            @Control { rev = "A"; method = "T"; }
        }
    }

}
