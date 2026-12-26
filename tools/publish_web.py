"""Copy the files that the console serves into web/."""
import shutil
from modelio import ROOT
W = ROOT / "web"
for src, dst, pat in ((ROOT / "docs/figures", "figures", "*.png"), (ROOT / "docs/word", "word", "*.docx"), (ROOT / "docs/pdf", "pdf", "*.pdf"), (ROOT / "cad", "cad", "*.glb"), (ROOT / "cad", "cad", "*.csv"), (ROOT / "cad", "cad", "*.pdf"), (ROOT / "cad", "cad", "*.step")):
    (W / dst).mkdir(parents=True, exist_ok=True)
    for f in src.glob(pat):
        shutil.copy(f, W / dst / f.name)
