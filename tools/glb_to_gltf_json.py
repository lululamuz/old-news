"""Convert a .glb into an equivalent self-contained glTF JSON (buffer embedded as base64),
saved with a .json extension so the artifact host serves it. GLTFLoader reads both forms.
Usage: python3 tools/glb_to_gltf_json.py proto-3d/assets/integrated-residence.glb proto-3d/assets/integrated-residence.gltf.json"""
import base64, json, struct, sys
src, dst = sys.argv[1], sys.argv[2]
b = open(src, 'rb').read()
assert b[:4] == b'glTF', 'not a GLB'
off, gltf, binary = 12, None, b''
while off < len(b):
    ln, typ = struct.unpack('<II', b[off:off + 8]); chunk = b[off + 8:off + 8 + ln]; off += 8 + ln
    if typ == 0x4E4F534A: gltf = json.loads(chunk)
    elif typ == 0x004E4942: binary = chunk
gltf['buffers'][0]['uri'] = 'data:application/octet-stream;base64,' + base64.b64encode(binary).decode()
json.dump(gltf, open(dst, 'w'), separators=(',', ':'))
print('wrote', dst)
