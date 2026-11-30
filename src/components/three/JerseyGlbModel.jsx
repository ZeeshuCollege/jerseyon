import { useEffect, useMemo, useRef } from 'react';
import { useGLTF } from '@react-three/drei';
import { DEFAULT_JERSEY_GLB_URL } from '../../data/catalogData';
import {
  applyJerseyCustomizationToScene,
  normalizeGlbScene,
  updateSceneUniforms,
} from './jerseyGlbMaterial';

useGLTF.preload(DEFAULT_JERSEY_GLB_URL);

/**
 * Loads the GLB jersey model (defaults to /models/torso-3d-blueprint.glb),
 * auto-centers & scales it, and binds dynamic colors + front/back CanvasTextures.
 */
export function JerseyGlbModel({
  modelUrl = DEFAULT_JERSEY_GLB_URL,
  kitConfig,
  frontTexture,
  backTexture,
}) {
  const gltf = useGLTF(modelUrl);
  const setupDoneRef = useRef(false);

  const clonedScene = useMemo(() => {
    const clone = gltf.scene.clone(true);
    normalizeGlbScene(clone, 2.1);
    return clone;
  }, [gltf.scene]);

  useEffect(() => {
    setupDoneRef.current = false;
    const dispose = applyJerseyCustomizationToScene({
      sceneRoot: clonedScene,
      kitConfig,
      frontTexture,
      backTexture,
    });
    setupDoneRef.current = true;
    return dispose;
    // Only rebuild cloned materials when clonedScene changes; uniform updates run below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [clonedScene]);

  useEffect(() => {
    if (!setupDoneRef.current) return;
    updateSceneUniforms({
      sceneRoot: clonedScene,
      kitConfig,
      frontTexture,
      backTexture,
    });
  }, [clonedScene, kitConfig, frontTexture, backTexture]);

  return <primitive object={clonedScene} />;
}
