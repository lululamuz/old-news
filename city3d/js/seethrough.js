// See-through: when the camera settles on one building, whatever stands between the camera and it turns to a
// fine dither (most fragments dropped), so the chosen building is never hidden. Works on the merged city meshes
// by position, not by object: a capsule from the camera to the building, minus the building's own box and the ground.
import * as THREE from "three";

export function makeSeeThrough(scene) {
  const U = {
    uSee: { value: 0 }, uSeeR: { value: 10 },
    uSeeA: { value: new THREE.Vector3() }, uSeeB: { value: new THREE.Vector3() },
    uKeepMin: { value: new THREE.Vector3() }, uKeepMax: { value: new THREE.Vector3() },
    uCut: { value: 0 }, uCutY: { value: 1e5 }, uCutMin: { value: new THREE.Vector3() }, uCutMax: { value: new THREE.Vector3() }
  };
  const done = new WeakSet();
  function patchMat(m) {
    if (!m || done.has(m) || !(m.isMeshStandardMaterial || m.isMeshLambertMaterial || m.isMeshPhongMaterial)) return;
    done.add(m);
    const prev = m.onBeforeCompile;
    m.onBeforeCompile = (sh, r) => {
      if (prev) prev(sh, r);
      Object.assign(sh.uniforms, U);
      sh.vertexShader = sh.vertexShader.replace("#include <common>", "#include <common>\nvarying vec3 vSeeW;")
        .replace("#include <project_vertex>", `#include <project_vertex>
          vec4 seeP = vec4(transformed, 1.0);
          #ifdef USE_INSTANCING
            seeP = instanceMatrix * seeP;
          #endif
          vSeeW = (modelMatrix * seeP).xyz;`);
      sh.fragmentShader = sh.fragmentShader.replace("#include <common>", `#include <common>
          varying vec3 vSeeW; uniform float uSee, uSeeR, uCut, uCutY; uniform vec3 uSeeA, uSeeB, uKeepMin, uKeepMax, uCutMin, uCutMax;`)
        .replace("#include <clipping_planes_fragment>", `#include <clipping_planes_fragment>
          if (uCut > 0.001 && vSeeW.y > uCutY && all(greaterThan(vSeeW.xz, uCutMin.xz)) && all(lessThan(vSeeW.xz, uCutMax.xz))) {
            float n0 = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
            if (uCut * 0.9 > n0) discard;   // the floors above the chosen one
          }
          if (uSee > 0.001 && vSeeW.y > 0.45) {
            bool keep = all(greaterThan(vSeeW, uKeepMin)) && all(lessThan(vSeeW, uKeepMax));
            if (!keep) {
              vec3 ab = uSeeB - uSeeA; float tr = dot(vSeeW - uSeeA, ab) / dot(ab, ab), t = clamp(tr, 0.0, 1.0);
              float d = length(vSeeW - (uSeeA + ab * t));
              float k = (1.0 - smoothstep(uSeeR * 0.7, uSeeR, d)) * smoothstep(0.0, 0.08, t) * (1.0 - smoothstep(0.85, 1.0, tr)) * uSee;
              float n = fract(52.9829189 * fract(dot(gl_FragCoord.xy, vec2(0.06711056, 0.00583715))));
              if (k * 0.86 > n) discard;
            }
          }`);
    };
    m.needsUpdate = true;
  }
  function patch(root) {
    root.traverse((o) => { if (o.isMesh) (Array.isArray(o.material) ? o.material : [o.material]).forEach(patchMat); });
  }
  patch(scene);
  const c = new THREE.Vector3(), s = new THREE.Vector3();
  return {
    patch,
    // box: the building to keep clear (THREE.Box3) or null
    update(dt, camPos, box, cut = null) {
      const goal = box ? 1 : 0, cgoal = cut ? 1 : 0;
      U.uSee.value += (goal - U.uSee.value) * Math.min(1, dt * 4);
      if (Math.abs(U.uSee.value - goal) < 0.002) U.uSee.value = goal;
      U.uCut.value += (cgoal - U.uCut.value) * Math.min(1, dt * 4);
      if (Math.abs(U.uCut.value - cgoal) < 0.002) U.uCut.value = cgoal;
      if (cut) { U.uCutY.value = cut.y; U.uCutMin.value.copy(cut.box.min).addScalar(-1); U.uCutMax.value.copy(cut.box.max).addScalar(1); }
      if (!box) return;
      box.getCenter(c); box.getSize(s);
      U.uSeeA.value.copy(camPos); U.uSeeB.value.copy(c);
      U.uSeeR.value = Math.max(s.x, s.z) * 0.5 + 4;
      U.uKeepMin.value.copy(box.min).addScalar(-0.8); U.uKeepMax.value.copy(box.max).addScalar(0.8);
      U.uKeepMin.value.y = -10; U.uKeepMax.value.y += 20;
    }
  };
}
