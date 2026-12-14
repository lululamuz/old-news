// The Blender slice of the residence carries its people baked into merged meshes (skin, hair, clothes per room).
// To keep every person in the city in the same toy style, those meshes are hidden and the people are rebuilt
// with the same figures, seats and facings as the code model (residence.js keeps them in PEOPLE_SPOTS).
import * as THREE from "three";
import { Builder, person } from "./kit.js";
import { PEOPLE_SPOTS } from "./residence.js";

const PART = /_(skin|hair|cloth)\d*$/;

export function swapGlbPeople(root, M) {
  root.updateMatrixWorld(true);
  root.traverse((o) => {
    if (!o.isMesh) return;
    const name = o.name || "", pname = (o.parent && o.parent.name) || "";
    if (PART.test(name) || PART.test(pname)) o.visible = false;
  });
  let n = 0;
  for (const [name, spots] of Object.entries(PEOPLE_SPOTS)) {
    const comp = root.getObjectByName(name.replace(/_People$/, ""));
    if (!comp) continue;
    const b = new Builder(name, M);
    spots.forEach(([x, y, z, seated, ry], i) => { person(b, x, y, z, i * 3 + name.length, !!seated, ry); n++; });
    const g = b.build();
    comp.updateMatrixWorld(true);
    g.applyMatrix4(new THREE.Matrix4().copy(comp.matrixWorld).invert().multiply(root.matrixWorld));
    comp.add(g);
  }
  return n;
}
