package CAIRN_Architecture {
    doc /* Structure of the surveillance network, its units and the interfaces between them. Notional civil system. Every value is illustrative. */

    private import ScalarValues::*;
    private import ISQ::*;
    private import SI::*;
    private import CAIRN_Parameters::*;

    package Items {
        doc /* What flows across the interfaces. */

        item def TargetPlot { doc /* One detected aircraft position, coded as ASTERIX Category 048. */ }
        item def SystemTrack { doc /* One fused aircraft track, coded as ASTERIX Category 062. */ }
        item def PositionReport { doc /* An ADS-B position report received on 1090 MHz. */ }
        item def UnitStatus { doc /* Health, mode and time quality of one unit, sent every second. */ }
        item def UnitCommand { doc /* A mode or configuration command from the management centre. */ }
        item def TimeReference { doc /* One pulse per second and 10 MHz reference tied to UTC. */ }
        item def RadioFrequencySignal { doc /* Transmit and receive signals through the rotary joint. */ }
        item def ElectricPower { doc /* Three-phase 400 V distribution. */ }
        item def Coolant { doc /* Water and glycol mixture. */ }
        item def AzimuthAngle { doc /* Antenna azimuth from the encoder, 16 bit. */ }
    }

    package Ports {
        doc /* Typed connection points. A tilde at the point of use reverses the flow directions. */

        port def PlotPort { out item plots : Items::TargetPlot; }
        port def TrackPort { out item tracks : Items::SystemTrack; }
        port def ReportPort { out item reports : Items::PositionReport; }
        port def StatusPort { out item status : Items::UnitStatus; in item command : Items::UnitCommand; }
        port def TimePort { out item time : Items::TimeReference; }
        port def SignalPort { inout item signal : Items::RadioFrequencySignal; }
        port def PowerPort { out item power : Items::ElectricPower; }
        port def CoolantPort { inout item coolant : Items::Coolant; }
        port def AnglePort { out item angle : Items::AzimuthAngle; }
    }

    part def LineReplaceableUnit {
        doc /* Common base for hardware assemblies. */
        attribute mass :> ISQ::mass;
    }

    part def PrimaryAntenna :> LineReplaceableUnit {
        doc /* Folding S-band planar array, 5.4 m by 2.6 m. */
        attribute :>> mass = baseline.psrAntennaMass [kg];
        port signal : Ports::SignalPort;
    }
    part def SecondaryRadar :> LineReplaceableUnit {
        doc /* Large vertical aperture antenna and Mode S interrogator mounted above the primary antenna. */
        attribute :>> mass = baseline.ssrAntennaMass [kg];
        port plots : Ports::PlotPort;
        port time : ~Ports::TimePort;
    }
    part def AdsbReceiver {
        doc /* 1090 MHz extended squitter receiver, used as a data source and as the registration reference. */
        port reports : Ports::ReportPort;
    }
    part def Pedestal :> LineReplaceableUnit {
        doc /* Slewing bearing, direct drive motor, azimuth encoder and rotary joint. */
        attribute :>> mass = baseline.pedestalMass [kg];
        port signal : Ports::SignalPort;
        port angle : Ports::AnglePort;
        port power : ~Ports::PowerPort;
    }
    part def Transmitter :> LineReplaceableUnit {
        doc /* Solid-state transmitter with 64 power modules, and the low noise receiver. */
        attribute :>> mass = baseline.transmitterMass [kg];
        port signal : Ports::SignalPort;
        port power : ~Ports::PowerPort;
        port coolant : ~Ports::CoolantPort;
    }
    part def RadarProcessor :> LineReplaceableUnit {
        doc /* Signal and data processing cabinet running the radar data processing software. */
        attribute :>> mass = baseline.processingMass [kg];
        port plotsOut : Ports::PlotPort;
        port secondaryPlots : ~Ports::PlotPort;
        port angle : ~Ports::AnglePort;
        port time : ~Ports::TimePort;
        port power : ~Ports::PowerPort;
    }
    part def TimeUnit {
        doc /* Satellite-disciplined oven oscillator. */
        port time : Ports::TimePort;
    }
    part def CoolingUnit :> LineReplaceableUnit {
        doc /* Liquid cooling unit with redundant pumps and fans. */
        attribute :>> mass = baseline.coolingMass [kg];
        port coolant : Ports::CoolantPort;
        port power : ~Ports::PowerPort;
    }
    part def PowerUnit :> LineReplaceableUnit {
        doc /* Diesel generator, grid inlet, transfer switch and battery. */
        attribute :>> mass = baseline.powerUnitMass [kg];
        port power : Ports::PowerPort;
    }
    part def Shelter :> LineReplaceableUnit {
        doc /* Insulated aluminium equipment shelter. */
        attribute :>> mass = baseline.shelterMass [kg];
    }
    part def Trailer :> LineReplaceableUnit {
        doc /* Three-axle trailer with lift mast, outriggers and automatic leveling. */
        attribute :>> mass = (baseline.trailerMass + baseline.mastMass + baseline.ancillaryMass) [kg];
    }
    part def UnitControl {
        doc /* Local control, safety interlock chain and secure communications gateway. */
        port status : Ports::StatusPort;
    }

    part def RadarSurveillanceUnit {
        doc /* One transportable radar unit. It works alone or as part of a network. */
        part psr : PrimaryAntenna;
        part ssr : SecondaryRadar;
        part adsb : AdsbReceiver;
        part pedestal : Pedestal;
        part transmitter : Transmitter;
        part processor : RadarProcessor;
        part timeUnit : TimeUnit;
        part cooling : CoolingUnit;
        part power : PowerUnit;
        part shelter : Shelter;
        part trailer : Trailer;
        part control : UnitControl;

        port plots : Ports::PlotPort;
        port reports : Ports::ReportPort;
        port status : Ports::StatusPort;

        connection antennaToJoint connect psr.signal to pedestal.signal;
        connection jointToTransmitter connect pedestal.signal to transmitter.signal;
        connection angleFeed connect pedestal.angle to processor.angle;
        connection secondaryFeed connect ssr.plots to processor.secondaryPlots;
        connection processorTime connect timeUnit.time to processor.time;
        connection secondaryTime connect timeUnit.time to ssr.time;
        connection transmitterPower connect power.power to transmitter.power;
        connection processorPower connect power.power to processor.power;
        connection drivePower connect power.power to pedestal.power;
        connection coolingPower connect power.power to cooling.power;
        connection transmitterCooling connect cooling.coolant to transmitter.coolant;
        bind plots = processor.plotsOut;
        bind reports = adsb.reports;
        bind status = control.status;
    }

    part def FusionTracker { doc /* Software: association, filtering and track management. */ }
    part def SensorRegistration { doc /* Software: estimates range and azimuth bias for each unit. */ }
    part def SurveillanceGateway {
        doc /* Software: ASTERIX input and output. */
        port plotsIn : ~Ports::PlotPort;
        port reportsIn : ~Ports::ReportPort;
        port tracksOut : Ports::TrackPort;
    }
    part def FusionNode {
        doc /* Network fusion node. Two run at different locations, one active and one hot standby. */
        part tracker : FusionTracker;
        part registration : SensorRegistration;
        part gateway : SurveillanceGateway;
        port plots : ~Ports::PlotPort [*];
        port reports : ~Ports::ReportPort [*];
        port tracks : Ports::TrackPort;
    }
    part def HealthMonitor { doc /* Software: unit states, alarms and data gating. */ }
    part def ManagementCentre {
        doc /* Network management centre with operator positions. */
        part monitor : HealthMonitor;
        port units : ~Ports::StatusPort [*];
    }
    part def Backhaul { doc /* Encrypted links over fibre, microwave or satellite between units, fusion nodes and the management centre. */ }

    part def SurveillanceNetwork {
        doc /* The complete CAIRN network. */
        part rsu : RadarSurveillanceUnit [2..12];
        part nfn : FusionNode [2];
        part nmc : ManagementCentre;
        part backhaul : Backhaul;
        port automation : Ports::TrackPort;
        connection plotLinks connect rsu.plots to nfn.plots;
        connection reportLinks connect rsu.reports to nfn.reports;
        connection statusLinks connect rsu.status to nmc.units;
    }

    part network : SurveillanceNetwork {
        doc /* Reference network of four units. */
        part :>> rsu [4];
    }

    part def NetworkSimulator { doc /* Simulation of traffic, radar measurement and scoring used as verification evidence. */ }
    part netsim : NetworkSimulator;
}
