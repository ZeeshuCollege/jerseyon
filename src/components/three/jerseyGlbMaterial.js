import * as THREE from 'three';

/**
 * Centers and scales a cloned GLTF scene uniformly to targetHeight.
 */
export function normalizeGlbScene(sceneRoot, targetHeight = 2.1) {
  const rawBox = new THREE.Box3().setFromObject(sceneRoot);
  const rawSize = new THREE.Vector3();
  const rawCenter = new THREE.Vector3();
  rawBox.getSize(rawSize);
  rawBox.getCenter(rawCenter);

  const maxAxis = Math.max(rawSize.y, rawSize.x, 0.001);
  const scaleFactor = targetHeight / maxAxis;

  sceneRoot.scale.setScalar(scaleFactor);
  sceneRoot.position.set(
    -rawCenter.x * scaleFactor,
    -rawCenter.y * scaleFactor,
    -rawCenter.z * scaleFactor
  );
  sceneRoot.updateMatrixWorld(true);

  return { rawBox, rawSize, rawCenter };
}

function computeInnerLiningColor(bodyColor) {
  return bodyColor.clone().multiplyScalar(0.62).lerp(new THREE.Color('#22242A'), 0.3);
}

/**
 * Applies either multi-mesh named-region materials or unified object-space
 * region projection (outer shell + hollow inner_lining) onto a GLB scene.
 */
export function applyJerseyCustomizationToScene({
  sceneRoot,
  kitConfig,
  frontTexture,
  backTexture,
}) {
  const bodyColor = new THREE.Color(kitConfig.body || '#111111');
  const sleeveColor = new THREE.Color(kitConfig.sleeves || '#111111');
  const collarColor = new THREE.Color(kitConfig.collar || '#FFFFFF');
  const cuffColor = new THREE.Color(kitConfig.cuffs || '#111111');

  const meshes = [];
  sceneRoot.traverse((obj) => {
    if (obj.isMesh && obj.material) {
      meshes.push(obj);
    }
  });

  const hasExplicitRegions = meshes.some((m) => {
    const name = `${m.name || ''} ${m.material?.name || ''}`.toLowerCase();
    return (
      name.includes('body_front') ||
      name.includes('body_back') ||
      name.includes('sleeve') ||
      name.includes('collar')
    );
  });

  const disposables = [];

  for (const mesh of meshes) {
    const matName = `${mesh.name || ''} ${mesh.material?.name || ''}`.toLowerCase();

    // Dedicated inner lining material for hollow jersey interior
    if (matName.includes('inner_lining')) {
      const innerMat = new THREE.MeshStandardMaterial({
        color: computeInnerLiningColor(bodyColor),
        roughness: 0.92,
        metalness: 0.0,
        side: THREE.FrontSide,
      });
      mesh.userData.isInnerLining = true;
      mesh.material = innerMat;
      disposables.push(innerMat);
      continue;
    }

    if (hasExplicitRegions) {
      const mat = mesh.material.clone();
      if (matName.includes('body_front')) {
        mat.map = frontTexture;
        mat.color.set('#FFFFFF');
      } else if (matName.includes('body_back')) {
        mat.map = backTexture;
        mat.color.set('#FFFFFF');
      } else if (matName.includes('sleeve')) {
        mat.color.copy(sleeveColor);
      } else if (matName.includes('cuff')) {
        mat.color.copy(cuffColor);
      } else if (matName.includes('collar') || matName.includes('side_panel')) {
        mat.color.copy(collarColor);
      } else {
        mat.color.copy(bodyColor);
      }

      mat.needsUpdate = true;
      mesh.material = mat;
      disposables.push(mat);
      continue;
    }

    // Outer shell of hollow/unified GLB: map body, sleeves, collar, cuffs, and front/back graphics
    mesh.geometry.computeBoundingBox();
    const geomBox =
      mesh.geometry.boundingBox ||
      new THREE.Box3(
        new THREE.Vector3(-0.5, 0, -0.25),
        new THREE.Vector3(0.5, 1, 0.25)
      );
    const geomSize = new THREE.Vector3();
    const geomCenter = new THREE.Vector3();
    geomBox.getSize(geomSize);
    geomBox.getCenter(geomCenter);

    const mat = mesh.material.clone();
    mat.roughness = 0.78;
    mat.metalness = 0.04;
    mat.side = THREE.FrontSide;
    mat.color.set('#FFFFFF');

    const uniforms = {
      uBodyColor: { value: bodyColor },
      uSleeveColor: { value: sleeveColor },
      uCollarColor: { value: collarColor },
      uCuffColor: { value: cuffColor },
      uFrontMap: { value: frontTexture },
      uBackMap: { value: backTexture },
      uBoundsMin: { value: geomBox.min.clone() },
      uBoundsSize: { value: geomSize.clone() },
      uBoundsCenter: { value: geomCenter.clone() },
    };

    mat.userData.jerseyUniforms = uniforms;
    mat.customProgramCacheKey = () => 'jerseyon-torso-hollow-v2';

    mat.onBeforeCompile = (shader) => {
      Object.assign(shader.uniforms, uniforms);

      shader.vertexShader = shader.vertexShader
        .replace(
          '#include <common>',
          `#include <common>
varying vec3 vJerseyObjPos;`
        )
        .replace(
          '#include <begin_vertex>',
          `#include <begin_vertex>
vJerseyObjPos = position;`
        );

      shader.fragmentShader = shader.fragmentShader
        .replace(
          '#include <common>',
          `#include <common>
uniform vec3 uBodyColor;
uniform vec3 uSleeveColor;
uniform vec3 uCollarColor;
uniform vec3 uCuffColor;
uniform sampler2D uFrontMap;
uniform sampler2D uBackMap;
uniform vec3 uBoundsMin;
uniform vec3 uBoundsSize;
uniform vec3 uBoundsCenter;
varying vec3 vJerseyObjPos;`
        )
        .replace(
          '#include <map_fragment>',
          `#include <map_fragment>
float bakeLuma = dot(diffuseColor.rgb, vec3(0.299, 0.587, 0.114));
float fabricShade = mix(0.86, 1.06, clamp(bakeLuma * 1.4, 0.0, 1.0));

vec3 jSize = max(uBoundsSize, vec3(0.001));
float nx = (vJerseyObjPos.x - uBoundsCenter.x) / (jSize.x * 0.5);
float ny = (vJerseyObjPos.y - uBoundsMin.y) / jSize.y;
float nz = (vJerseyObjPos.z - uBoundsCenter.z) / (jSize.z * 0.5);

float absX = abs(nx);
vec3 regionColor = uBodyColor;

bool isCollarBack = (ny > 0.90 && absX < 0.27 && nz < 0.15);
bool isCollarFrontDip = (nz >= 0.05 && absX < 0.24 && ny > 0.84 && ny < 0.94 && (absX * 0.85 + max(0.0, 0.92 - ny) * 1.4) < 0.24);

if (absX >= 0.54 && ny > 0.44) {
  regionColor = absX >= 0.85 ? uCuffColor : uSleeveColor;
} else if (isCollarBack || isCollarFrontDip) {
  regionColor = uCollarColor;
} else if (absX < 0.54 && ny >= 0.03 && ny <= 0.86) {
  float vCoord = clamp((ny - 0.03) / 0.83, 0.0, 1.0);
  if (nz >= 0.02) {
    float uFront = clamp((nx / 1.08) + 0.5, 0.0, 1.0);
    regionColor = texture2D(uFrontMap, vec2(uFront, vCoord)).rgb;
  } else if (nz <= -0.02) {
    float uBack = clamp((-nx / 1.08) + 0.5, 0.0, 1.0);
    regionColor = texture2D(uBackMap, vec2(uBack, vCoord)).rgb;
  }
}

diffuseColor.rgb = regionColor * fabricShade;`
        );
    };

    mat.needsUpdate = true;
    mesh.material = mat;
    disposables.push(mat);
  }

  return () => {
    for (const mat of disposables) {
      mat.dispose();
    }
  };
}

export function updateSceneUniforms({
  sceneRoot,
  kitConfig,
  frontTexture,
  backTexture,
}) {
  const bodyColor = new THREE.Color(kitConfig.body || '#111111');
  const sleeveColor = new THREE.Color(kitConfig.sleeves || '#111111');
  const collarColor = new THREE.Color(kitConfig.collar || '#FFFFFF');
  const cuffColor = new THREE.Color(kitConfig.cuffs || '#111111');

  sceneRoot.traverse((obj) => {
    if (!obj.isMesh || !obj.material) return;
    if (obj.userData?.isInnerLining) {
      obj.material.color.copy(computeInnerLiningColor(bodyColor));
      return;
    }
    const uniforms = obj.material.userData?.jerseyUniforms;
    if (!uniforms) return;
    uniforms.uBodyColor.value.copy(bodyColor);
    uniforms.uSleeveColor.value.copy(sleeveColor);
    uniforms.uCollarColor.value.copy(collarColor);
    uniforms.uCuffColor.value.copy(cuffColor);
    uniforms.uFrontMap.value = frontTexture;
    uniforms.uBackMap.value = backTexture;
  });
}
