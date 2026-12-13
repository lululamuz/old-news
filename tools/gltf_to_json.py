"""Turn a Blender 'glTF Separate' export (.gltf + .bin + textures/) into what the artifact host can serve:
the .gltf with its .bin embedded (base64) saved as <name>.gltf.json, and the texture images copied as they are
(.jpg/.png stay separate files, so the browser streams and caches them individually).
Usage: python3 tools/gltf_to_json.py <export_dir>/model.gltf proto-3d/assets/slice"""
import base64, json, shutil, sys
from pathlib import Path
src, dst = Path(sys.argv[1]), Path(sys.argv[2])
dst.mkdir(parents=True, exist_ok=True)
g = json.loads(src.read_text())
for b in g['buffers']:
    if 'uri' in b and not b['uri'].startswith('data:'):
        b['uri'] = 'data:application/octet-stream;base64,' + base64.b64encode((src.parent / b['uri']).read_bytes()).decode()
for im in g.get('images', []):
    if 'uri' in im:
        (dst / im['uri']).parent.mkdir(parents=True, exist_ok=True)
        shutil.copy(src.parent / im['uri'], dst / im['uri'])
out = dst / (src.stem + '.gltf.json')
out.write_text(json.dumps(g, separators=(',', ':')))
print('wrote', out, 'images', len(g.get('images', [])))
