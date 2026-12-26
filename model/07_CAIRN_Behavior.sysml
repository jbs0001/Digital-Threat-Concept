package CAIRN_Behavior {
    doc /* States of a unit and the processing chain from target to track. Notional civil system. */

    private import ScalarValues::*;
    private import SI::*;
    private import CAIRN_Architecture::*;

    attribute def StartCommand;
    attribute def StopCommand;
    attribute def TestPassed;
    attribute def FaultDetected { attribute critical : Boolean; }
    attribute def FaultCleared;
    attribute def WindAboveLimit;
    attribute def WindBelowLimit;
    attribute def InterlockOpened;
    attribute def InterlockReset;

    state def UnitStates {
        doc /* Operating states of one radar surveillance unit. */
        entry; then standby;

        state standby { doc /* Powered, not rotating, not transmitting. */ }
        state starting { doc /* Spin up, self test and time lock. */ }
        state operational { doc /* Full performance. */ }
        state degraded { doc /* A non-critical fault or time holdover. Plots are still used. */ }
        state windStow { doc /* Antenna in free rotation, transmitter off. */ }
        state safeStop { doc /* Interlock open. Drive and transmitter are off. */ }

        transition begin first standby accept StartCommand then starting;
        transition ready first starting accept TestPassed then operational;
        transition fault first operational accept FaultDetected then degraded;
        transition cleared first degraded accept FaultCleared then operational;
        transition wind first operational accept WindAboveLimit then windStow;
        transition windDegraded first degraded accept WindAboveLimit then windStow;
        transition calm first windStow accept WindBelowLimit then starting;
        transition stop first operational accept StopCommand then standby;
        transition open first operational accept InterlockOpened then safeStop;
        transition openStart first starting accept InterlockOpened then safeStop;
        transition openDegraded first degraded accept InterlockOpened then safeStop;
        transition reset first safeStop accept InterlockReset then standby;
    }

    action def SurveillanceChain {
        doc /* From illumination to track output. The latency requirement covers this whole chain. */
        action illuminate { out item echo : Items::RadioFrequencySignal; }
        action extractPlots { in item echo : Items::RadioFrequencySignal; out item plots : Items::TargetPlot [*]; }
        action transferPlots { in item sent : Items::TargetPlot [*]; out item received : Items::TargetPlot [*]; }
        action correctBias { in item raw : Items::TargetPlot [*]; out item corrected : Items::TargetPlot [*]; }
        action associate { in item plots : Items::TargetPlot [*]; out item pairs : Items::TargetPlot [*]; }
        action updateTracks { in item pairs : Items::TargetPlot [*]; out item tracks : Items::SystemTrack [*]; }
        action distribute { in item tracks : Items::SystemTrack [*]; }

        flow illuminate.echo to extractPlots.echo;
        flow extractPlots.plots to transferPlots.sent;
        flow transferPlots.received to correctBias.raw;
        flow correctBias.corrected to associate.plots;
        flow associate.pairs to updateTracks.pairs;
        flow updateTracks.tracks to distribute.tracks;

        first illuminate then extractPlots;
        first extractPlots then transferPlots;
        first transferPlots then correctBias;
        first correctBias then associate;
        first associate then updateTracks;
        first updateTracks then distribute;
    }

    action chain : SurveillanceChain { doc /* The chain as performed by the reference network. */ }

    allocation chainToFusion allocate chain.updateTracks to network.nfn.tracker;
    allocation chainToRegistration allocate chain.correctBias to network.nfn.registration;
    allocation chainToProcessor allocate chain.extractPlots to network.rsu.processor;
}
