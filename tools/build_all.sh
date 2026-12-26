#!/bin/bash
# Rebuild everything from the model. Add --fast to reuse the evidence files.
set -e
cd "$(dirname "$0")/.."
[ "$1" = "--fast" ] || python3 tools/run_evidence.py > /dev/null
python3 tools/ice_checks.py > /dev/null
python3 cad/build_cad.py
python3 tools/figures.py
python3 tools/build_thread.py
python3 tools/build_docs.py
python3 tools/publish_web.py
