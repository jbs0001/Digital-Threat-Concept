"""Copy the files that the console serves into web/."""
import base64, json, shutil
from modelio import ROOT
W = ROOT / "web"
for src, dst, pat in ((ROOT / "docs/figures", "figures", "*.png"), (ROOT / "cad", "cad", "*.glb"), (ROOT / "cad", "cad", "*.csv"), (ROOT / "cad", "cad", "*.pdf"), (ROOT / "cad", "cad", "*.step")):
    (W / dst).mkdir(parents=True, exist_ok=True)
    for f in src.glob(pat):
        shutil.copy(f, W / dst / f.name)
# Word and PDF files travel as two packs that load only when someone downloads one.
for kind in ("word", "pdf"):
    pack = {f.name: base64.b64encode(f.read_bytes()).decode() for f in sorted((ROOT / "docs" / kind).glob("CAIRN-*"))}
    json.dump(pack, open(W / "data" / f"{kind}.json", "w"))
