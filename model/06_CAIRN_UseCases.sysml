package CAIRN_UseCases {
    doc /* Operational use cases of the network. Notional civil system. */

    private import CAIRN_Architecture::*;
    private import CAIRN_Needs::*;

    part def Controller { doc /* Air traffic controller using the automation display. */ }
    part def NetworkOperator { doc /* Operator at the management centre. */ }
    part def Technician { doc /* Field technician. */ }
    part def SetupCrew { doc /* Crew of four that moves and sets up a unit. */ }
    part def AutomationSystem { doc /* Existing air traffic automation that receives system tracks. */ }
    part def Aircraft { doc /* Any aircraft in the coverage volume, with or without a transponder. */ }

    use case <'UC-01'> provideAirPicture {
        doc /* Provide a continuous regional air picture. */
        subject network : SurveillanceNetwork;
        actor controller : Controller;
        actor automation : AutomationSystem;
        actor aircraft : Aircraft [*];
        objective { doc /* Every aircraft in the region appears once, in the right place, all the time. */ frame concernPicture; }
        include use case detectAircraft;
        include use case fusePlots;
    }
    concern def PictureConcern { doc /* One continuous, reliable air picture for the region. */ }
    concern concernPicture : PictureConcern;

    use case <'UC-02'> detectAircraft {
        doc /* Detect and measure aircraft with one unit. */
        subject unit : RadarSurveillanceUnit;
        actor aircraft : Aircraft [*];
        objective { doc /* A plot for each aircraft on each rotation. */ }
    }
    use case <'UC-03'> fusePlots {
        doc /* Fuse plots from all units into system tracks. */
        subject node : FusionNode;
        actor automation : AutomationSystem;
        objective { doc /* One track for each aircraft, with units registered to each other. */ }
    }
    use case <'UC-04'> deployUnit {
        doc /* Move a unit by road and bring it into service. */
        subject unit : RadarSurveillanceUnit;
        actor crew : SetupCrew;
        actor operator : NetworkOperator;
        objective { doc /* The unit delivers plots within one shift of arrival. */ }
    }
    use case <'UC-05'> joinNetwork {
        doc /* Add a unit to a running network. */
        subject network : SurveillanceNetwork;
        actor operator : NetworkOperator;
        objective { doc /* The unit is authenticated, registered and contributing without disturbing the picture. */ }
    }
    use case <'UC-06'> surviveUnitLoss {
        doc /* Keep the air picture when one unit fails. */
        subject network : SurveillanceNetwork;
        actor operator : NetworkOperator;
        actor controller : Controller;
        objective { doc /* No gap in the region and an alarm at the management centre. */ }
    }
    use case <'UC-07'> monitorNetwork {
        doc /* Monitor and control unattended units. */
        subject centre : ManagementCentre;
        actor operator : NetworkOperator;
        objective { doc /* Every state change is seen, recorded and acknowledged. */ }
    }
    use case <'UC-08'> repairUnit {
        doc /* Diagnose and repair a failed unit in one visit. */
        subject unit : RadarSurveillanceUnit;
        actor technician : Technician;
        actor operator : NetworkOperator;
        objective { doc /* One technician restores service with parts carried to site. */ }
    }
    use case <'UC-09'> operateThroughWeather {
        doc /* Keep working through high wind, ice and heat, and stow safely beyond limits. */
        subject unit : RadarSurveillanceUnit;
        actor operator : NetworkOperator;
        objective { doc /* Full performance to operational wind, no damage to survival wind. */ }
    }
}
