package CAIRN_Metadata {
    doc /* Metadata definitions and helper calculations used across the CAIRN model. Notional civil system. Every value is illustrative. */

    private import ScalarValues::*;

    metadata def Parameter {
        doc /* Marks a controlled design parameter. Units are carried here because the formulas mix decibel and aviation units. */
        attribute id : String;
        attribute unit : String;
    }

    metadata def Measure {
        doc /* Marks a value computed from controlled parameters. */
        attribute id : String;
        attribute unit : String;
    }

    metadata def Control {
        doc /* Configuration control data for a requirement. Method is A analysis, T test, I inspection or D demonstration. */
        attribute rev : String;
        attribute method : String;
    }

    metadata def Evidence {
        doc /* States how a verification case produces its evidence. */
        attribute kind : String;
    }

    calc def log10 {
        doc /* Base 10 logarithm. */
        in x : Real;
        return : Real;
    }
}
