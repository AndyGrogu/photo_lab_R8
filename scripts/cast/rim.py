"""Export the twelve portrait outfits, using the local rim-lit sitter."""
import sys
from pathlib import Path

from glb import Actor
from sitter import BODY, HEAD, H, SITES, add_head, originals, rig
from tailoring import dress


def build(site, folder=Path("public/cast/rim")):
    folder.mkdir(exist_ok=True, parents=True)
    joints = rig()
    actor = Actor(joints)
    actor.g.asset.generator = "R8 Photo Lab / classic sitter"
    actor.g.extras = dict(
        scene="portrait", head=HEAD + ".glb", body=BODY + ".glb", heightMm=H, site=site
    )
    add_head(actor, folder)
    dress(actor, site, originals()[1])
    # Vite and the running simulator may fetch a model during an export.
    # Publish only a complete binary under the public asset name.
    path = folder / (site + ".glb")
    draft = path.with_suffix(".glb.tmp")
    actor.save(draft)
    draft.replace(path)
    print(f"{site:16} {len(actor.bin)/1e6:.2f} MB", flush=True)


if __name__ == "__main__":
    for site in sys.argv[1:] or SITES:
        assert site in SITES
        build(site)
