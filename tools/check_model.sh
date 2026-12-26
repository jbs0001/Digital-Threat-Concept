#!/bin/bash
# Parse the model with the OMG SysML v2 reference implementation.
# Needs Java 17+ and the conda-forge package jupyter-sysml-kernel. Set SYSML to its kernels/sysml folder.
set -e
cd "$(dirname "$0")"
: "${SYSML:?Set SYSML to the folder that holds jupyter-sysml-kernel-*-all.jar and sysml.library}"
JAR=$(ls "$SYSML"/jupyter-sysml-kernel-*-all.jar)
javac -cp "$JAR" -d /tmp/sysmlcheck SysmlCheck.java
java -cp "$JAR:/tmp/sysmlcheck" SysmlCheck "$(cd "$SYSML" && pwd)/sysml.library/" "$PWD"/../model/*.sysml 2>/dev/null | grep -v '^Reading'
