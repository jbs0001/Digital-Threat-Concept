package CAIRN_Views {
    doc /* Views for the main audiences. Each view exposes only what its audience needs. */

    private import Views::*;

    view networkStructure {
        doc /* Units, fusion nodes and management centre with their connections. */
        expose CAIRN_Architecture::SurveillanceNetwork;
        render asInterconnectionDiagram;
    }
    view unitStructure {
        doc /* Inside one radar surveillance unit. */
        expose CAIRN_Architecture::RadarSurveillanceUnit;
        render asInterconnectionDiagram;
    }
    view parameterTable {
        doc /* Controlled parameters and computed measures. */
        expose CAIRN_Parameters::baseline;
        render asElementTable;
    }
    view systemRequirementTable {
        doc /* System requirements with their constraints. */
        expose CAIRN_Requirements::SystemRequirements::*;
        render asElementTable;
    }
    view unitStateView {
        doc /* Operating states of a unit. */
        expose CAIRN_Behavior::UnitStates;
        render asTreeDiagram;
    }
}
