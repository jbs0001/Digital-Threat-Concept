package CAIRN_Verification {
    doc /* Verification cases and the requirements each one verifies. Notional civil system. Every value is illustrative. */

    private import CAIRN_Metadata::*;

    verification <'TC-ANA-01'> linkBudgetAnalysis {
        doc /* Radar coverage and link budget analysis. */
        @Evidence { kind = "analysis"; }
        subject system : CAIRN_Architecture::SurveillanceNetwork;
        objective {
            verify CAIRN_Requirements::SystemRequirements::primaryDetectionRange;
            verify CAIRN_Requirements::SystemRequirements::secondaryRange;
            verify CAIRN_Requirements::SystemRequirements::dualCoverage;
        }
    }
    verification <'TC-ANA-02'> availabilityAnalysis {
        doc /* Reliability, availability and maintainability analysis. */
        @Evidence { kind = "analysis"; }
        subject system : CAIRN_Architecture::SurveillanceNetwork;
        objective {
            verify CAIRN_Requirements::SystemRequirements::availability;
        }
    }
    verification <'TC-ANA-03'> latencyAnalysis {
        doc /* Latency and throughput analysis. */
        @Evidence { kind = "analysis"; }
        subject system : CAIRN_Architecture::SurveillanceNetwork;
        objective {
            verify CAIRN_Requirements::SystemRequirements::latency;
        }
    }
    verification <'TC-ANA-04'> structuralAnalysis {
        doc /* Wind loading, drive and stability analysis. */
        @Evidence { kind = "analysis"; }
        subject system : CAIRN_Architecture::SurveillanceNetwork;
        objective {
            verify CAIRN_Requirements::SystemRequirements::operatingWind;
            verify CAIRN_Requirements::SystemRequirements::survivalWindStability;
        }
    }
    verification <'TC-ANA-05'> powerAnalysis {
        doc /* Power budget analysis. */
        @Evidence { kind = "analysis"; }
        subject system : CAIRN_Architecture::SurveillanceNetwork;
        objective {
            verify CAIRN_Requirements::SystemRequirements::powerReserve;
        }
    }
    verification <'TC-ANA-06'> thermalAnalysis {
        doc /* Thermal analysis. */
        @Evidence { kind = "analysis"; }
        subject system : CAIRN_Architecture::SurveillanceNetwork;
        objective {
            verify CAIRN_Requirements::HardwareRequirements::junctionLimit;
        }
    }
    verification <'TC-ANA-07'> icingAnalysis {
        doc /* Antenna ice load analysis. */
        @Evidence { kind = "analysis"; }
        subject system : CAIRN_Architecture::SurveillanceNetwork;
        objective {
            verify CAIRN_Requirements::SystemRequirements::icing;
            verify CAIRN_Requirements::HardwareRequirements::antennaIce;
        }
    }
    verification <'TC-ANA-08'> exposureAnalysis {
        doc /* Radio frequency exposure analysis. */
        @Evidence { kind = "analysis"; }
        subject system : CAIRN_Architecture::SurveillanceNetwork;
        objective {
            verify CAIRN_Requirements::SystemRequirements::radiationSafety;
        }
    }
    verification <'TC-FAT-01'> antennaRangeTest {
        doc /* Antenna gain and beamwidth on a near-field range. */
        @Evidence { kind = "factory"; }
        subject system : CAIRN_Architecture::SurveillanceNetwork;
        objective {
            verify CAIRN_Requirements::HardwareRequirements::antennaGain;
            verify CAIRN_Requirements::HardwareRequirements::antennaBeamwidth;
        }
    }
    verification <'TC-FAT-02'> transmitterTest {
        doc /* Transmitter power and module failure test. */
        @Evidence { kind = "factory"; }
        subject system : CAIRN_Architecture::SurveillanceNetwork;
        objective {
            verify CAIRN_Requirements::HardwareRequirements::peakPower;
            verify CAIRN_Requirements::HardwareRequirements::gracefulDegradation;
        }
    }
    verification <'TC-FAT-03'> receiverTest {
        doc /* Receiver noise figure test. */
        @Evidence { kind = "factory"; }
        subject system : CAIRN_Architecture::SurveillanceNetwork;
        objective {
            verify CAIRN_Requirements::HardwareRequirements::noiseFigure;
        }
    }
    verification <'TC-FAT-04'> driveTest {
        doc /* Pedestal rotation, encoder and interlock test. */
        @Evidence { kind = "factory"; }
        subject system : CAIRN_Architecture::SurveillanceNetwork;
        objective {
            verify CAIRN_Requirements::HardwareRequirements::rotationRateControl;
            verify CAIRN_Requirements::HardwareRequirements::encoderAccuracy;
            verify CAIRN_Requirements::HardwareRequirements::driveInterlock;
        }
    }
    verification <'TC-FAT-05'> secondaryRadarTest {
        doc /* Secondary radar accuracy and Mode S test. */
        @Evidence { kind = "factory"; }
        subject system : CAIRN_Architecture::SurveillanceNetwork;
        objective {
            verify CAIRN_Requirements::HardwareRequirements::ssrAccuracy;
            verify CAIRN_Requirements::HardwareRequirements::ssrModeS;
        }
    }
    verification <'TC-FAT-06'> adsbTest {
        doc /* ADS-B receiver sensitivity test. */
        @Evidence { kind = "factory"; }
        subject system : CAIRN_Architecture::SurveillanceNetwork;
        objective {
            verify CAIRN_Requirements::HardwareRequirements::adsbReceive;
        }
    }
    verification <'TC-FAT-07'> timeHoldoverTest {
        doc /* 24 hour time holdover test. */
        @Evidence { kind = "factory"; }
        subject system : CAIRN_Architecture::SurveillanceNetwork;
        objective {
            verify CAIRN_Requirements::HardwareRequirements::timeHoldover;
            verify CAIRN_Requirements::SystemRequirements::timeSync;
        }
    }
    verification <'TC-FAT-08'> powerTest {
        doc /* Generator, transfer and battery test. */
        @Evidence { kind = "factory"; }
        subject system : CAIRN_Architecture::SurveillanceNetwork;
        objective {
            verify CAIRN_Requirements::HardwareRequirements::generatorPower;
            verify CAIRN_Requirements::HardwareRequirements::transferTime;
            verify CAIRN_Requirements::SystemRequirements::powerBridge;
        }
    }
    verification <'TC-FAT-09'> environmentTest {
        doc /* Temperature chamber, cooling and spray test. */
        @Evidence { kind = "factory"; }
        subject system : CAIRN_Architecture::SurveillanceNetwork;
        objective {
            verify CAIRN_Requirements::SystemRequirements::temperature;
            verify CAIRN_Requirements::HardwareRequirements::coolingCapacityLimit;
            verify CAIRN_Requirements::HardwareRequirements::shelterProtection;
        }
    }
    verification <'TC-FAT-10'> weighAndMeasure {
        doc /* Transport weighing and envelope measurement. */
        @Evidence { kind = "factory"; }
        subject system : CAIRN_Architecture::SurveillanceNetwork;
        objective {
            verify CAIRN_Requirements::SystemRequirements::transportMass;
            verify CAIRN_Requirements::SystemRequirements::transportEnvelope;
            verify CAIRN_Requirements::HardwareRequirements::antennaFold;
            verify CAIRN_Requirements::HardwareRequirements::antennaMassLimit;
        }
    }
    verification <'TC-FAT-11'> signalProcessingBench {
        doc /* Signal processing bench test with recorded and injected signals. */
        @Evidence { kind = "factory"; }
        subject system : CAIRN_Architecture::SurveillanceNetwork;
        objective {
            verify CAIRN_Requirements::RadarProcessingRequirements::pulseCompression;
            verify CAIRN_Requirements::RadarProcessingRequirements::movingTarget;
            verify CAIRN_Requirements::RadarProcessingRequirements::falseAlarmControl;
            verify CAIRN_Requirements::RadarProcessingRequirements::plotCombining;
            verify CAIRN_Requirements::RadarProcessingRequirements::sectorRelease;
        }
    }
    verification <'TC-SFT-01'> trackerUnitTests {
        doc /* Fusion tracker software tests. */
        @Evidence { kind = "software"; }
        subject system : CAIRN_Architecture::SurveillanceNetwork;
        objective {
            verify CAIRN_Requirements::FusionTrackerRequirements::commonFrame;
            verify CAIRN_Requirements::FusionTrackerRequirements::association;
            verify CAIRN_Requirements::FusionTrackerRequirements::initiation;
            verify CAIRN_Requirements::FusionTrackerRequirements::imm;
            verify CAIRN_Requirements::FusionTrackerRequirements::filterConsistency;
            verify CAIRN_Requirements::FusionTrackerRequirements::coasting;
            verify CAIRN_Requirements::FusionTrackerRequirements::latePlots;
            verify CAIRN_Requirements::FusionTrackerRequirements::unknownSource;
        }
    }
    verification <'TC-SFT-02'> registrationTests {
        doc /* Sensor registration software tests. */
        @Evidence { kind = "software"; }
        subject system : CAIRN_Architecture::SurveillanceNetwork;
        objective {
            verify CAIRN_Requirements::FusionTrackerRequirements::azimuthRegistration;
            verify CAIRN_Requirements::FusionTrackerRequirements::rangeRegistration;
        }
    }
    verification <'TC-SFT-03'> gatewayTests {
        doc /* ASTERIX gateway software tests. */
        @Evidence { kind = "software"; }
        subject system : CAIRN_Architecture::SurveillanceNetwork;
        objective {
            verify CAIRN_Requirements::GatewayRequirements::plotInput;
            verify CAIRN_Requirements::GatewayRequirements::trackOutput;
            verify CAIRN_Requirements::GatewayRequirements::malformedInput;
            verify CAIRN_Requirements::SystemRequirements::automationInterface;
        }
    }
    verification <'TC-SFT-04'> managementTests {
        doc /* Network management software tests. */
        @Evidence { kind = "software"; }
        subject system : CAIRN_Architecture::SurveillanceNetwork;
        objective {
            verify CAIRN_Requirements::NetworkManagementRequirements::unitStates;
            verify CAIRN_Requirements::NetworkManagementRequirements::heartbeat;
            verify CAIRN_Requirements::NetworkManagementRequirements::dataGate;
            verify CAIRN_Requirements::NetworkManagementRequirements::alarmLog;
            verify CAIRN_Requirements::NetworkManagementRequirements::operatorAuthority;
        }
    }
    verification <'TC-SFT-05'> simulatorTests {
        doc /* Network simulator software tests. */
        @Evidence { kind = "software"; }
        subject system : CAIRN_Architecture::SurveillanceNetwork;
        objective {
            verify CAIRN_Requirements::SimulatorRequirements::simTraffic;
            verify CAIRN_Requirements::SimulatorRequirements::simMeasurement;
            verify CAIRN_Requirements::SimulatorRequirements::simRepeatability;
        }
    }
    verification <'TC-NET-01'> steadyFlightScenario {
        doc /* Steady flight accuracy with four units. */
        @Evidence { kind = "network"; }
        subject system : CAIRN_Architecture::SurveillanceNetwork;
        objective {
            verify CAIRN_Requirements::SystemRequirements::horizontalAccuracy;
            verify CAIRN_Requirements::SystemRequirements::trackContinuity;
            verify CAIRN_Requirements::SystemRequirements::falseTracks;
        }
    }
    verification <'TC-NET-02'> manoeuvreScenario {
        doc /* Manoeuvring traffic accuracy with four units. */
        @Evidence { kind = "network"; }
        subject system : CAIRN_Architecture::SurveillanceNetwork;
        objective {
            verify CAIRN_Requirements::SystemRequirements::manoeuvreAccuracy;
            verify CAIRN_Requirements::SystemRequirements::velocityAccuracy;
        }
    }
    verification <'TC-NET-03'> unitLossScenario {
        doc /* Loss of one unit during operation. */
        @Evidence { kind = "network"; }
        subject system : CAIRN_Architecture::SurveillanceNetwork;
        objective {
            verify CAIRN_Requirements::SystemRequirements::unitLoss;
        }
    }
    verification <'TC-NET-04'> expansionScenario {
        doc /* Networks of two, three and four units. */
        @Evidence { kind = "network"; }
        subject system : CAIRN_Architecture::SurveillanceNetwork;
        objective {
            verify CAIRN_Requirements::SystemRequirements::expansion;
        }
    }
    verification <'TC-NET-05'> updateIntervalScenario {
        doc /* Measured unit update interval. */
        @Evidence { kind = "network"; }
        subject system : CAIRN_Architecture::SurveillanceNetwork;
        objective {
            verify CAIRN_Requirements::SystemRequirements::updateInterval;
        }
    }
    verification <'TC-SAT-01'> setupDemonstration {
        doc /* Timed setup by a crew of four. */
        @Evidence { kind = "site"; }
        subject system : CAIRN_Architecture::SurveillanceNetwork;
        objective {
            verify CAIRN_Requirements::SystemRequirements::setup;
            verify CAIRN_Requirements::HardwareRequirements::leveling;
            verify CAIRN_Requirements::HardwareRequirements::earthing;
        }
    }
    verification <'TC-SAT-02'> remoteControlTest {
        doc /* Remote monitoring and control from the management centre. */
        @Evidence { kind = "site"; }
        subject system : CAIRN_Architecture::SurveillanceNetwork;
        objective {
            verify CAIRN_Requirements::SystemRequirements::remoteControl;
        }
    }
    verification <'TC-SAT-03'> repairDemonstration {
        doc /* Timed replacement of line replaceable units. */
        @Evidence { kind = "site"; }
        subject system : CAIRN_Architecture::SurveillanceNetwork;
        objective {
            verify CAIRN_Requirements::SystemRequirements::repairTime;
            verify CAIRN_Requirements::HardwareRequirements::lruAccess;
        }
    }
    verification <'TC-SAT-04'> safetyDemonstration {
        doc /* Access hatch interlock demonstration. */
        @Evidence { kind = "site"; }
        subject system : CAIRN_Architecture::SurveillanceNetwork;
        objective {
            verify CAIRN_Requirements::SystemRequirements::personnelSafety;
        }
    }
    verification <'TC-SAT-05'> securityTest {
        doc /* Authentication and encryption test. */
        @Evidence { kind = "site"; }
        subject system : CAIRN_Architecture::SurveillanceNetwork;
        objective {
            verify CAIRN_Requirements::SystemRequirements::authentication;
            verify CAIRN_Requirements::SystemRequirements::dataProtection;
        }
    }
    verification <'TC-INS-01'> evidenceAudit {
        doc /* Digital thread evidence audit. */
        @Evidence { kind = "inspection"; }
        subject system : CAIRN_Architecture::SurveillanceNetwork;
        objective {
            verify CAIRN_Requirements::SystemRequirements::auditTrail;
        }
    }
    verification <'TC-INS-02'> accreditationReview {
        doc /* Simulation accreditation review. */
        @Evidence { kind = "inspection"; }
        subject system : CAIRN_Architecture::SurveillanceNetwork;
        objective {
            verify CAIRN_Requirements::SystemRequirements::simulationCredibility;
        }
    }
}
