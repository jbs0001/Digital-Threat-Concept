package CAIRN_Needs {
    doc /* Stakeholders and their needs. Notional civil system. Every value is illustrative. */


    part def AirNavigationServiceProvider { doc /* Stakeholder: Air navigation service provider. */ }
    part def AutomationIntegrator { doc /* Stakeholder: Automation integrator. */ }
    part def DisasterResponseAgency { doc /* Stakeholder: Disaster response agency. */ }
    part def ProgramSponsor { doc /* Stakeholder: Program sponsor. */ }
    part def Regulator { doc /* Stakeholder: Regulator. */ }
    part def TechnicalOperationsStaff { doc /* Stakeholder: Technical operations staff. */ }
    part def TransportCrew { doc /* Stakeholder: Transport crew. */ }

    requirement <'NEED-01'> regionalPictureNeed {
        doc /* Controllers need one continuous, reliable air picture for a region that no single radar can cover. */
        subject system;
        stakeholder source : AirNavigationServiceProvider;
    }
    requirement <'NEED-02'> nonCooperativeNeed {
        doc /* Controllers need to see aircraft that carry no working transponder. */
        subject system;
        stakeholder source : AirNavigationServiceProvider;
    }
    requirement <'NEED-03'> separationSupportNeed {
        doc /* The picture must be accurate and fresh enough to support 5 NM separation, and 3 NM separation near terminals. */
        subject system;
        stakeholder source : AirNavigationServiceProvider;
    }
    requirement <'NEED-04'> gracefulLossNeed {
        doc /* Losing one radar must not open a gap in the region. */
        subject system;
        stakeholder source : AirNavigationServiceProvider;
    }
    requirement <'NEED-05'> rapidRelocationNeed {
        doc /* A unit must move by road and be working at a prepared site within one shift, for example after a hurricane takes out a fixed radar. */
        subject system;
        stakeholder source : DisasterResponseAgency;
    }
    requirement <'NEED-06'> roadLegalNeed {
        doc /* A unit must travel public roads without special escorts. */
        subject system;
        stakeholder source : TransportCrew;
    }
    requirement <'NEED-07'> remoteOperationNeed {
        doc /* Sites are unattended, so staff must monitor and control every unit remotely. */
        subject system;
        stakeholder source : TechnicalOperationsStaff;
    }
    requirement <'NEED-08'> fieldRepairNeed {
        doc /* One technician must be able to restore a failed unit in a single visit. */
        subject system;
        stakeholder source : TechnicalOperationsStaff;
    }
    requirement <'NEED-09'> weatherToleranceNeed {
        doc /* Units must work through the weather in which they are needed most. */
        subject system;
        stakeholder source : TechnicalOperationsStaff;
    }
    requirement <'NEED-10'> existingAutomationNeed {
        doc /* Data must feed existing air traffic automation through published civil interfaces. */
        subject system;
        stakeholder source : AutomationIntegrator;
    }
    requirement <'NEED-11'> safeToOperateNeed {
        doc /* Radiation, mechanical and electrical hazards to staff and the public must be controlled. */
        subject system;
        stakeholder source : Regulator;
    }
    requirement <'NEED-12'> protectedDataNeed {
        doc /* Surveillance data must be protected against tampering and unauthorised control. */
        subject system;
        stakeholder source : Regulator;
    }
    requirement <'NEED-13'> evidenceNeed {
        doc /* Approval needs traceable evidence that each requirement is met, including where simulation is used. */
        subject system;
        stakeholder source : Regulator;
    }
    requirement <'NEED-14'> affordableGrowthNeed {
        doc /* The network must grow one unit at a time without redesign. */
        subject system;
        stakeholder source : ProgramSponsor;
    }
}
