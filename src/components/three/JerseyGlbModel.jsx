import { useEffect, useMemo } from 'react';
import { useGLTF } from '@react-three/drei';
import * as THREE from 'three';

/**
 * Phase 3 GLB Model Loader:
 * Loads a Blender-authored .glb jersey model and maps customization colors/textures
 * onto named mesh/material regions:
 * body_front, body_back, sleeve_left, sleeve_right, collar, cuff_left, cuff_right, side_panels.
 */
export function JerseyGlbModel({
  modelUrl,
  kitConfig,
  frontTexture,
  backTexture,
}) {
  const gltf = useGLTF(modelUrl);

  const clonedScene = useMemo(() => {
    return gltf.scene.clone(true);
  }, [gltf.scene]);

  useEffect(() => {
    const bodyColor = new THREE.Color(kitConfig.body || '#F4F4F0');
    const sleeveColor = new THREE.Color(kitConfig.sleeves || '#111827');
    const collarColor = new THREE.Color(kitConfig.collar || '#0F5246');
    const cuffColor = new THREE.Color(kitConfig.cuffs || '#0F5246');

    clonedScene.traverse((obj) => {
      if (!obj.isMesh || !obj.material) return;
      const mat = obj.material.clone();
      const regionName = `${obj.name || ''} ${mat.name || ''}`.toLowerCase();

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
      obj.material = mat;
    });

    return () => {
      clonedScene.traverse((obj) => {
        if (obj.isMesh && obj.material) {
          obj.material.dispose();
        }
      });
    };
  }, [clonedScene, kitConfig, frontTexture, backTexture]);

  return <primitive object={clonedScene} />;
}
