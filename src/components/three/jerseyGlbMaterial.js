import * as THREE from 'three';

/**
 * Centers and scales a cloned GLTF scene uniformly to targetHeight,
 * returning the local bounds of the primary geometry for shader region projection.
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

/**
 * Applies either multi-mesh named-region materials or unified object-space
 * region projection (body, sleeves, collar, cuffs, front/back textures) onto a GLB scene.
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
    if (hasExplicitRegions) {
      const mat = mesh.material.clone();
      const regionName = `${mesh.name || ''} ${mat.name || ''}`.toLowerCase();

      if (regionName.includes('body_front')) {
        mat.map = frontTexture;
        mat.color.set('#FFFFFF');
      } else if (regionName.includes('body_back')) {
        mat.map = backTexture;
        mat.color.set('#FFFFFF');
      } else if (regionName.includes('sleeve')) {
        mat.color.copy(sleeveColor);
      } else if (regionName.includes('cuff')) {
        mat.color.copy(cuffColor);
      } else if (regionName.includes('collar') || regionName.includes('side_panel')) {
        mat.color.copy(collarColor);
      } else {
        mat.color.copy(bodyColor);
      }

      mat.needsUpdate = true;
      mesh.material = mat;
      disposables.push(mat);
      continue;
    }

    // Unified single-mesh GLB (such as Tripo Torso 3D Blueprint):
    // Compute local geometry bounds so regions map cleanly in object space.
    mesh.geometry.computeBoundingBox();
    const geomBox = mesh.geometry.boundingBox || new THREE.Box3(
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
    mat.customProgramCacheKey = () => 'jerseyon-torso-region-v1';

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
float fabricShade = mix(0.84, 1.06, clamp(bakeLuma * 1.45, 0.0, 1.0));

vec3 jSize = max(uBoundsSize, vec3(0.001));
float nx = (vJerseyObjPos.x - uBoundsCenter.x) / (jSize.x * 0.5);
float ny = (vJerseyObjPos.y - uBoundsMin.y) / jSize.y;
float nz = (vJerseyObjPos.z - uBoundsCenter.z) / (jSize.z * 0.5);

float absX = abs(nx);
vec3 regionColor = uBodyColor;

if (absX >= 0.54 && ny > 0.44) {
  regionColor = absX >= 0.85 ? uCuffColor : uSleeveColor;
} else if (ny > 0.855 && absX < 0.32) {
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
