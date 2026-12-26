package CAIRN_Traceability {
    doc /* Derivation and satisfaction links across the model. Notional civil system. Every value is illustrative. */

    private import RequirementDerivation::*;

    package Derivations {
        doc /* Which requirement each lower requirement comes from. */

        #derivation connection nonCooperativeNeedDerivation {
            end #original ::> CAIRN_Needs::nonCooperativeNeed;
            end #derive ::> CAIRN_Requirements::SystemRequirements::primaryDetectionRange;
        }
        #derivation connection regionalPictureNeedDerivation {
            end #original ::> CAIRN_Needs::regionalPictureNeed;
            end #derive ::> CAIRN_Requirements::SystemRequirements::secondaryRange;
            end #derive ::> CAIRN_Requirements::SystemRequirements::dualCoverage;
            end #derive ::> CAIRN_Requirements::SystemRequirements::trackContinuity;
            end #derive ::> CAIRN_Requirements::SystemRequirements::availability;
        }
        #derivation connection gracefulLossNeedDerivation {
            end #original ::> CAIRN_Needs::gracefulLossNeed;
            end #derive ::> CAIRN_Requirements::SystemRequirements::dualCoverage;
            end #derive ::> CAIRN_Requirements::SystemRequirements::unitLoss;
            end #derive ::> CAIRN_Requirements::SystemRequirements::availability;
            end #derive ::> CAIRN_Requirements::SystemRequirements::powerBridge;
        }
        #derivation connection separationSupportNeedDerivation {
            end #original ::> CAIRN_Needs::separationSupportNeed;
            end #derive ::> CAIRN_Requirements::SystemRequirements::updateInterval;
            end #derive ::> CAIRN_Requirements::SystemRequirements::horizontalAccuracy;
            end #derive ::> CAIRN_Requirements::SystemRequirements::manoeuvreAccuracy;
            end #derive ::> CAIRN_Requirements::SystemRequirements::velocityAccuracy;
            end #derive ::> CAIRN_Requirements::SystemRequirements::trackContinuity;
            end #derive ::> CAIRN_Requirements::SystemRequirements::falseTracks;
            end #derive ::> CAIRN_Requirements::SystemRequirements::latency;
            end #derive ::> CAIRN_Requirements::SystemRequirements::timeSync;
        }
        #derivation connection existingAutomationNeedDerivation {
            end #original ::> CAIRN_Needs::existingAutomationNeed;
            end #derive ::> CAIRN_Requirements::SystemRequirements::automationInterface;
        }
        #derivation connection affordableGrowthNeedDerivation {
            end #original ::> CAIRN_Needs::affordableGrowthNeed;
            end #derive ::> CAIRN_Requirements::SystemRequirements::expansion;
        }
        #derivation connection rapidRelocationNeedDerivation {
            end #original ::> CAIRN_Needs::rapidRelocationNeed;
            end #derive ::> CAIRN_Requirements::SystemRequirements::transportMass;
            end #derive ::> CAIRN_Requirements::SystemRequirements::setup;
        }
        #derivation connection roadLegalNeedDerivation {
            end #original ::> CAIRN_Needs::roadLegalNeed;
            end #derive ::> CAIRN_Requirements::SystemRequirements::transportMass;
            end #derive ::> CAIRN_Requirements::SystemRequirements::transportEnvelope;
        }
        #derivation connection weatherToleranceNeedDerivation {
            end #original ::> CAIRN_Needs::weatherToleranceNeed;
            end #derive ::> CAIRN_Requirements::SystemRequirements::operatingWind;
            end #derive ::> CAIRN_Requirements::SystemRequirements::survivalWindStability;
            end #derive ::> CAIRN_Requirements::SystemRequirements::temperature;
            end #derive ::> CAIRN_Requirements::SystemRequirements::icing;
            end #derive ::> CAIRN_Requirements::SystemRequirements::powerReserve;
        }
        #derivation connection safeToOperateNeedDerivation {
            end #original ::> CAIRN_Needs::safeToOperateNeed;
            end #derive ::> CAIRN_Requirements::SystemRequirements::survivalWindStability;
            end #derive ::> CAIRN_Requirements::SystemRequirements::radiationSafety;
            end #derive ::> CAIRN_Requirements::SystemRequirements::personnelSafety;
        }
        #derivation connection remoteOperationNeedDerivation {
            end #original ::> CAIRN_Needs::remoteOperationNeed;
            end #derive ::> CAIRN_Requirements::SystemRequirements::remoteControl;
        }
        #derivation connection fieldRepairNeedDerivation {
            end #original ::> CAIRN_Needs::fieldRepairNeed;
            end #derive ::> CAIRN_Requirements::SystemRequirements::repairTime;
        }
        #derivation connection protectedDataNeedDerivation {
            end #original ::> CAIRN_Needs::protectedDataNeed;
            end #derive ::> CAIRN_Requirements::SystemRequirements::authentication;
            end #derive ::> CAIRN_Requirements::SystemRequirements::dataProtection;
        }
        #derivation connection evidenceNeedDerivation {
            end #original ::> CAIRN_Needs::evidenceNeed;
            end #derive ::> CAIRN_Requirements::SystemRequirements::auditTrail;
            end #derive ::> CAIRN_Requirements::SystemRequirements::simulationCredibility;
        }
        #derivation connection primaryDetectionRangeDerivation {
            end #original ::> CAIRN_Requirements::SystemRequirements::primaryDetectionRange;
            end #derive ::> CAIRN_Requirements::HardwareRequirements::antennaGain;
            end #derive ::> CAIRN_Requirements::HardwareRequirements::antennaBeamwidth;
            end #derive ::> CAIRN_Requirements::HardwareRequirements::peakPower;
            end #derive ::> CAIRN_Requirements::HardwareRequirements::gracefulDegradation;
            end #derive ::> CAIRN_Requirements::HardwareRequirements::noiseFigure;
            end #derive ::> CAIRN_Requirements::RadarProcessingRequirements::pulseCompression;
            end #derive ::> CAIRN_Requirements::RadarProcessingRequirements::movingTarget;
        }
        #derivation connection horizontalAccuracyDerivation {
            end #original ::> CAIRN_Requirements::SystemRequirements::horizontalAccuracy;
            end #derive ::> CAIRN_Requirements::HardwareRequirements::antennaBeamwidth;
            end #derive ::> CAIRN_Requirements::HardwareRequirements::encoderAccuracy;
            end #derive ::> CAIRN_Requirements::HardwareRequirements::ssrAccuracy;
            end #derive ::> CAIRN_Requirements::HardwareRequirements::adsbReceive;
            end #derive ::> CAIRN_Requirements::HardwareRequirements::leveling;
            end #derive ::> CAIRN_Requirements::RadarProcessingRequirements::plotCombining;
            end #derive ::> CAIRN_Requirements::FusionTrackerRequirements::commonFrame;
            end #derive ::> CAIRN_Requirements::FusionTrackerRequirements::filterConsistency;
            end #derive ::> CAIRN_Requirements::FusionTrackerRequirements::azimuthRegistration;
            end #derive ::> CAIRN_Requirements::FusionTrackerRequirements::rangeRegistration;
        }
        #derivation connection transportEnvelopeDerivation {
            end #original ::> CAIRN_Requirements::SystemRequirements::transportEnvelope;
            end #derive ::> CAIRN_Requirements::HardwareRequirements::antennaFold;
        }
        #derivation connection transportMassDerivation {
            end #original ::> CAIRN_Requirements::SystemRequirements::transportMass;
            end #derive ::> CAIRN_Requirements::HardwareRequirements::antennaMassLimit;
        }
        #derivation connection survivalWindStabilityDerivation {
            end #original ::> CAIRN_Requirements::SystemRequirements::survivalWindStability;
            end #derive ::> CAIRN_Requirements::HardwareRequirements::antennaMassLimit;
        }
        #derivation connection icingDerivation {
            end #original ::> CAIRN_Requirements::SystemRequirements::icing;
            end #derive ::> CAIRN_Requirements::HardwareRequirements::antennaIce;
        }
        #derivation connection availabilityDerivation {
            end #original ::> CAIRN_Requirements::SystemRequirements::availability;
            end #derive ::> CAIRN_Requirements::HardwareRequirements::gracefulDegradation;
            end #derive ::> CAIRN_Requirements::HardwareRequirements::junctionLimit;
        }
        #derivation connection temperatureDerivation {
            end #original ::> CAIRN_Requirements::SystemRequirements::temperature;
            end #derive ::> CAIRN_Requirements::HardwareRequirements::junctionLimit;
            end #derive ::> CAIRN_Requirements::HardwareRequirements::coolingCapacityLimit;
            end #derive ::> CAIRN_Requirements::HardwareRequirements::shelterProtection;
        }
        #derivation connection updateIntervalDerivation {
            end #original ::> CAIRN_Requirements::SystemRequirements::updateInterval;
            end #derive ::> CAIRN_Requirements::HardwareRequirements::rotationRateControl;
        }
        #derivation connection operatingWindDerivation {
            end #original ::> CAIRN_Requirements::SystemRequirements::operatingWind;
            end #derive ::> CAIRN_Requirements::HardwareRequirements::rotationRateControl;
        }
        #derivation connection personnelSafetyDerivation {
            end #original ::> CAIRN_Requirements::SystemRequirements::personnelSafety;
            end #derive ::> CAIRN_Requirements::HardwareRequirements::driveInterlock;
            end #derive ::> CAIRN_Requirements::HardwareRequirements::earthing;
        }
        #derivation connection secondaryRangeDerivation {
            end #original ::> CAIRN_Requirements::SystemRequirements::secondaryRange;
            end #derive ::> CAIRN_Requirements::HardwareRequirements::ssrAccuracy;
            end #derive ::> CAIRN_Requirements::HardwareRequirements::ssrModeS;
            end #derive ::> CAIRN_Requirements::HardwareRequirements::adsbReceive;
        }
        #derivation connection timeSyncDerivation {
            end #original ::> CAIRN_Requirements::SystemRequirements::timeSync;
            end #derive ::> CAIRN_Requirements::HardwareRequirements::timeHoldover;
            end #derive ::> CAIRN_Requirements::NetworkManagementRequirements::dataGate;
        }
        #derivation connection powerReserveDerivation {
            end #original ::> CAIRN_Requirements::SystemRequirements::powerReserve;
            end #derive ::> CAIRN_Requirements::HardwareRequirements::generatorPower;
        }
        #derivation connection powerBridgeDerivation {
            end #original ::> CAIRN_Requirements::SystemRequirements::powerBridge;
            end #derive ::> CAIRN_Requirements::HardwareRequirements::transferTime;
        }
        #derivation connection setupDerivation {
            end #original ::> CAIRN_Requirements::SystemRequirements::setup;
            end #derive ::> CAIRN_Requirements::HardwareRequirements::leveling;
        }
        #derivation connection repairTimeDerivation {
            end #original ::> CAIRN_Requirements::SystemRequirements::repairTime;
            end #derive ::> CAIRN_Requirements::HardwareRequirements::lruAccess;
        }
        #derivation connection falseTracksDerivation {
            end #original ::> CAIRN_Requirements::SystemRequirements::falseTracks;
            end #derive ::> CAIRN_Requirements::RadarProcessingRequirements::movingTarget;
            end #derive ::> CAIRN_Requirements::RadarProcessingRequirements::falseAlarmControl;
            end #derive ::> CAIRN_Requirements::RadarProcessingRequirements::plotCombining;
            end #derive ::> CAIRN_Requirements::FusionTrackerRequirements::association;
            end #derive ::> CAIRN_Requirements::FusionTrackerRequirements::initiation;
        }
        #derivation connection latencyDerivation {
            end #original ::> CAIRN_Requirements::SystemRequirements::latency;
            end #derive ::> CAIRN_Requirements::RadarProcessingRequirements::sectorRelease;
            end #derive ::> CAIRN_Requirements::FusionTrackerRequirements::latePlots;
        }
        #derivation connection expansionDerivation {
            end #original ::> CAIRN_Requirements::SystemRequirements::expansion;
            end #derive ::> CAIRN_Requirements::FusionTrackerRequirements::commonFrame;
            end #derive ::> CAIRN_Requirements::FusionTrackerRequirements::unknownSource;
            end #derive ::> CAIRN_Requirements::GatewayRequirements::plotInput;
        }
        #derivation connection trackContinuityDerivation {
            end #original ::> CAIRN_Requirements::SystemRequirements::trackContinuity;
            end #derive ::> CAIRN_Requirements::FusionTrackerRequirements::association;
            end #derive ::> CAIRN_Requirements::FusionTrackerRequirements::initiation;
            end #derive ::> CAIRN_Requirements::FusionTrackerRequirements::coasting;
        }
        #derivation connection manoeuvreAccuracyDerivation {
            end #original ::> CAIRN_Requirements::SystemRequirements::manoeuvreAccuracy;
            end #derive ::> CAIRN_Requirements::FusionTrackerRequirements::imm;
        }
        #derivation connection velocityAccuracyDerivation {
            end #original ::> CAIRN_Requirements::SystemRequirements::velocityAccuracy;
            end #derive ::> CAIRN_Requirements::FusionTrackerRequirements::imm;
        }
        #derivation connection unitLossDerivation {
            end #original ::> CAIRN_Requirements::SystemRequirements::unitLoss;
            end #derive ::> CAIRN_Requirements::FusionTrackerRequirements::coasting;
            end #derive ::> CAIRN_Requirements::NetworkManagementRequirements::heartbeat;
            end #derive ::> CAIRN_Requirements::NetworkManagementRequirements::dataGate;
        }
        #derivation connection authenticationDerivation {
            end #original ::> CAIRN_Requirements::SystemRequirements::authentication;
            end #derive ::> CAIRN_Requirements::FusionTrackerRequirements::unknownSource;
            end #derive ::> CAIRN_Requirements::GatewayRequirements::malformedInput;
            end #derive ::> CAIRN_Requirements::NetworkManagementRequirements::operatorAuthority;
            end #derive ::> CAIRN_Requirements::NetworkManagementRequirements::sessionLock;
        }
        #derivation connection automationInterfaceDerivation {
            end #original ::> CAIRN_Requirements::SystemRequirements::automationInterface;
            end #derive ::> CAIRN_Requirements::GatewayRequirements::plotInput;
            end #derive ::> CAIRN_Requirements::GatewayRequirements::trackOutput;
            end #derive ::> CAIRN_Requirements::GatewayRequirements::malformedInput;
        }
        #derivation connection remoteControlDerivation {
            end #original ::> CAIRN_Requirements::SystemRequirements::remoteControl;
            end #derive ::> CAIRN_Requirements::NetworkManagementRequirements::unitStates;
            end #derive ::> CAIRN_Requirements::NetworkManagementRequirements::heartbeat;
            end #derive ::> CAIRN_Requirements::NetworkManagementRequirements::alarmLog;
        }
        #derivation connection auditTrailDerivation {
            end #original ::> CAIRN_Requirements::SystemRequirements::auditTrail;
            end #derive ::> CAIRN_Requirements::NetworkManagementRequirements::alarmLog;
        }
        #derivation connection simulationCredibilityDerivation {
            end #original ::> CAIRN_Requirements::SystemRequirements::simulationCredibility;
            end #derive ::> CAIRN_Requirements::SimulatorRequirements::simTraffic;
            end #derive ::> CAIRN_Requirements::SimulatorRequirements::simMeasurement;
            end #derive ::> CAIRN_Requirements::SimulatorRequirements::simRepeatability;
        }
    }

    package Satisfactions {
        doc /* Which part of the architecture satisfies each requirement. */

        satisfy CAIRN_Requirements::SystemRequirements::primaryDetectionRange by CAIRN_Architecture::network.rsu.psr;
        satisfy CAIRN_Requirements::SystemRequirements::secondaryRange by CAIRN_Architecture::network.rsu.ssr;
        satisfy CAIRN_Requirements::SystemRequirements::dualCoverage by CAIRN_Architecture::network;
        satisfy CAIRN_Requirements::SystemRequirements::updateInterval by CAIRN_Architecture::network.rsu.pedestal;
        satisfy CAIRN_Requirements::SystemRequirements::horizontalAccuracy by CAIRN_Architecture::network.nfn.tracker;
        satisfy CAIRN_Requirements::SystemRequirements::manoeuvreAccuracy by CAIRN_Architecture::network.nfn.tracker;
        satisfy CAIRN_Requirements::SystemRequirements::velocityAccuracy by CAIRN_Architecture::network.nfn.tracker;
        satisfy CAIRN_Requirements::SystemRequirements::trackContinuity by CAIRN_Architecture::network.nfn.tracker;
        satisfy CAIRN_Requirements::SystemRequirements::falseTracks by CAIRN_Architecture::network.nfn.tracker;
        satisfy CAIRN_Requirements::SystemRequirements::unitLoss by CAIRN_Architecture::network.nfn;
        satisfy CAIRN_Requirements::SystemRequirements::latency by CAIRN_Architecture::network;
        satisfy CAIRN_Requirements::SystemRequirements::availability by CAIRN_Architecture::network;
        satisfy CAIRN_Requirements::SystemRequirements::automationInterface by CAIRN_Architecture::network.nfn.gateway;
        satisfy CAIRN_Requirements::SystemRequirements::expansion by CAIRN_Architecture::network.nfn;
        satisfy CAIRN_Requirements::SystemRequirements::transportMass by CAIRN_Architecture::network.rsu.trailer;
        satisfy CAIRN_Requirements::SystemRequirements::transportEnvelope by CAIRN_Architecture::network.rsu.trailer;
        satisfy CAIRN_Requirements::SystemRequirements::setup by CAIRN_Architecture::network.rsu;
        satisfy CAIRN_Requirements::SystemRequirements::operatingWind by CAIRN_Architecture::network.rsu.pedestal;
        satisfy CAIRN_Requirements::SystemRequirements::survivalWindStability by CAIRN_Architecture::network.rsu.trailer;
        satisfy CAIRN_Requirements::SystemRequirements::temperature by CAIRN_Architecture::network.rsu.cooling;
        satisfy CAIRN_Requirements::SystemRequirements::icing by CAIRN_Architecture::network.rsu.psr;
        satisfy CAIRN_Requirements::SystemRequirements::powerReserve by CAIRN_Architecture::network.rsu.power;
        satisfy CAIRN_Requirements::SystemRequirements::powerBridge by CAIRN_Architecture::network.rsu.power;
        satisfy CAIRN_Requirements::SystemRequirements::remoteControl by CAIRN_Architecture::network.nmc;
        satisfy CAIRN_Requirements::SystemRequirements::repairTime by CAIRN_Architecture::network.rsu;
        satisfy CAIRN_Requirements::SystemRequirements::timeSync by CAIRN_Architecture::network.rsu.timeUnit;
        satisfy CAIRN_Requirements::SystemRequirements::radiationSafety by CAIRN_Architecture::network.rsu.psr;
        satisfy CAIRN_Requirements::SystemRequirements::personnelSafety by CAIRN_Architecture::network.rsu.control;
        satisfy CAIRN_Requirements::SystemRequirements::authentication by CAIRN_Architecture::network;
        satisfy CAIRN_Requirements::SystemRequirements::dataProtection by CAIRN_Architecture::network.backhaul;
        satisfy CAIRN_Requirements::SystemRequirements::auditTrail by CAIRN_Architecture::network;
        satisfy CAIRN_Requirements::SystemRequirements::simulationCredibility by CAIRN_Architecture::network;
        satisfy CAIRN_Requirements::HardwareRequirements::antennaGain by CAIRN_Architecture::network.rsu.psr;
        satisfy CAIRN_Requirements::HardwareRequirements::antennaBeamwidth by CAIRN_Architecture::network.rsu.psr;
        satisfy CAIRN_Requirements::HardwareRequirements::antennaFold by CAIRN_Architecture::network.rsu.psr;
        satisfy CAIRN_Requirements::HardwareRequirements::antennaMassLimit by CAIRN_Architecture::network.rsu.psr;
        satisfy CAIRN_Requirements::HardwareRequirements::antennaIce by CAIRN_Architecture::network.rsu.psr;
        satisfy CAIRN_Requirements::HardwareRequirements::peakPower by CAIRN_Architecture::network.rsu.transmitter;
        satisfy CAIRN_Requirements::HardwareRequirements::gracefulDegradation by CAIRN_Architecture::network.rsu.transmitter;
        satisfy CAIRN_Requirements::HardwareRequirements::noiseFigure by CAIRN_Architecture::network.rsu.transmitter;
        satisfy CAIRN_Requirements::HardwareRequirements::junctionLimit by CAIRN_Architecture::network.rsu.transmitter;
        satisfy CAIRN_Requirements::HardwareRequirements::rotationRateControl by CAIRN_Architecture::network.rsu.pedestal;
        satisfy CAIRN_Requirements::HardwareRequirements::encoderAccuracy by CAIRN_Architecture::network.rsu.pedestal;
        satisfy CAIRN_Requirements::HardwareRequirements::driveInterlock by CAIRN_Architecture::network.rsu.pedestal;
        satisfy CAIRN_Requirements::HardwareRequirements::ssrAccuracy by CAIRN_Architecture::network.rsu.ssr;
        satisfy CAIRN_Requirements::HardwareRequirements::ssrModeS by CAIRN_Architecture::network.rsu.ssr;
        satisfy CAIRN_Requirements::HardwareRequirements::adsbReceive by CAIRN_Architecture::network.rsu.adsb;
        satisfy CAIRN_Requirements::HardwareRequirements::timeHoldover by CAIRN_Architecture::network.rsu.timeUnit;
        satisfy CAIRN_Requirements::HardwareRequirements::generatorPower by CAIRN_Architecture::network.rsu.power;
        satisfy CAIRN_Requirements::HardwareRequirements::transferTime by CAIRN_Architecture::network.rsu.power;
        satisfy CAIRN_Requirements::HardwareRequirements::coolingCapacityLimit by CAIRN_Architecture::network.rsu.cooling;
        satisfy CAIRN_Requirements::HardwareRequirements::leveling by CAIRN_Architecture::network.rsu.trailer;
        satisfy CAIRN_Requirements::HardwareRequirements::shelterProtection by CAIRN_Architecture::network.rsu.shelter;
        satisfy CAIRN_Requirements::HardwareRequirements::lruAccess by CAIRN_Architecture::network.rsu.shelter;
        satisfy CAIRN_Requirements::HardwareRequirements::earthing by CAIRN_Architecture::network.rsu.trailer;
        satisfy CAIRN_Requirements::RadarProcessingRequirements::pulseCompression by CAIRN_Architecture::network.rsu.processor;
        satisfy CAIRN_Requirements::RadarProcessingRequirements::movingTarget by CAIRN_Architecture::network.rsu.processor;
        satisfy CAIRN_Requirements::RadarProcessingRequirements::falseAlarmControl by CAIRN_Architecture::network.rsu.processor;
        satisfy CAIRN_Requirements::RadarProcessingRequirements::plotCombining by CAIRN_Architecture::network.rsu.processor;
        satisfy CAIRN_Requirements::RadarProcessingRequirements::sectorRelease by CAIRN_Architecture::network.rsu.processor;
        satisfy CAIRN_Requirements::FusionTrackerRequirements::commonFrame by CAIRN_Architecture::network.nfn.tracker;
        satisfy CAIRN_Requirements::FusionTrackerRequirements::association by CAIRN_Architecture::network.nfn.tracker;
        satisfy CAIRN_Requirements::FusionTrackerRequirements::initiation by CAIRN_Architecture::network.nfn.tracker;
        satisfy CAIRN_Requirements::FusionTrackerRequirements::imm by CAIRN_Architecture::network.nfn.tracker;
        satisfy CAIRN_Requirements::FusionTrackerRequirements::filterConsistency by CAIRN_Architecture::network.nfn.tracker;
        satisfy CAIRN_Requirements::FusionTrackerRequirements::azimuthRegistration by CAIRN_Architecture::network.nfn.registration;
        satisfy CAIRN_Requirements::FusionTrackerRequirements::rangeRegistration by CAIRN_Architecture::network.nfn.registration;
        satisfy CAIRN_Requirements::FusionTrackerRequirements::coasting by CAIRN_Architecture::network.nfn.tracker;
        satisfy CAIRN_Requirements::FusionTrackerRequirements::latePlots by CAIRN_Architecture::network.nfn.tracker;
        satisfy CAIRN_Requirements::FusionTrackerRequirements::unknownSource by CAIRN_Architecture::network.nfn.tracker;
        satisfy CAIRN_Requirements::GatewayRequirements::plotInput by CAIRN_Architecture::network.nfn.gateway;
        satisfy CAIRN_Requirements::GatewayRequirements::trackOutput by CAIRN_Architecture::network.nfn.gateway;
        satisfy CAIRN_Requirements::GatewayRequirements::malformedInput by CAIRN_Architecture::network.nfn.gateway;
        satisfy CAIRN_Requirements::NetworkManagementRequirements::unitStates by CAIRN_Architecture::network.nmc.monitor;
        satisfy CAIRN_Requirements::NetworkManagementRequirements::heartbeat by CAIRN_Architecture::network.nmc.monitor;
        satisfy CAIRN_Requirements::NetworkManagementRequirements::dataGate by CAIRN_Architecture::network.nmc.monitor;
        satisfy CAIRN_Requirements::NetworkManagementRequirements::alarmLog by CAIRN_Architecture::network.nmc.monitor;
        satisfy CAIRN_Requirements::NetworkManagementRequirements::operatorAuthority by CAIRN_Architecture::network.nmc.monitor;
        satisfy CAIRN_Requirements::NetworkManagementRequirements::sessionLock by CAIRN_Architecture::network.nmc.monitor;
        satisfy CAIRN_Requirements::SimulatorRequirements::simTraffic by CAIRN_Architecture::netsim;
        satisfy CAIRN_Requirements::SimulatorRequirements::simMeasurement by CAIRN_Architecture::netsim;
        satisfy CAIRN_Requirements::SimulatorRequirements::simRepeatability by CAIRN_Architecture::netsim;
    }
}
