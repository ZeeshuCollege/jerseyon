import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { DEFAULT_JERSEY_GLB_URL } from '../../data/catalogData';
import { createPanelTexture } from './jerseyTexture';
import { JerseyGlbModel } from './JerseyGlbModel';

/**
 * Renders the 3D jersey stage using Torso 3D Blueprint GLB by default
 * (or any custom product model_glb_url when provided).
 */
export function JerseyStageMesh({
  kitConfig = {},
  cameraTarget = { rotY: -0.25, rotX: 0.06, zoom: 1, posX: 0 },
  autoIdleFloat = true,
  reducedMotion = false,
}) {
  const groupRef = useRef(null);

  const bodyColor = kitConfig.body || '#F4F4F0';
  const sleeveColor = kitConfig.sleeves || '#111827';
  const collarColor = kitConfig.collar || '#0F5246';
  const cuffColor = kitConfig.cuffs || '#0F5246';
  const patternId = kitConfig.patternId || 'solid';
  const patternColor = kitConfig.patternColor || '#0F5246';
  const playerName = kitConfig.name ?? kitConfig.playerName ?? 'JERSEYON';
  const playerNumber = kitConfig.number ?? kitConfig.playerNumber ?? '10';
  const sponsorText = kitConfig.sponsorText || '';
  const textFont = kitConfig.textFont || 'Barlow Condensed';
  const textColor = kitConfig.textColor || 'auto';
  const logos = kitConfig.logos || [];
  const modelGlbUrl = kitConfig.modelGlbUrl || DEFAULT_JERSEY_GLB_URL;

  const logosSignature = JSON.stringify(logos);

  const frontTexture = useMemo(
    () =>
      createPanelTexture({
        side: 'front',
        bodyColor,
        patternId,
        patternColor,
        accentColor: collarColor,
        playerName,
        playerNumber,
        sponsorText,
        textFont,
        textColor,
        logos: JSON.parse(logosSignature),
      }),
    [
      bodyColor,
      patternId,
      patternColor,
      collarColor,
      playerName,
      playerNumber,
      sponsorText,
      textFont,
      textColor,
      logosSignature,
    ]
  );

  const backTexture = useMemo(
    () =>
      createPanelTexture({
        side: 'back',
        bodyColor,
        patternId,
        patternColor,
        accentColor: collarColor,
        playerName,
        playerNumber,
        sponsorText,
        textFont,
        textColor,
        logos: JSON.parse(logosSignature),
      }),
    [
      bodyColor,
      patternId,
      patternColor,
      collarColor,
      playerName,
      playerNumber,
      sponsorText,
      textFont,
      textColor,
      logosSignature,
    ]
  );

  useEffect(() => {
    return () => {
      frontTexture.dispose();
    };
  }, [frontTexture]);

  useEffect(() => {
    return () => {
      backTexture.dispose();
    };
  }, [backTexture]);

  useFrame((state, delta) => {
    if (!groupRef.current) return;
    const damp = reducedMotion ? 1 : Math.min(1, delta * 5.5);

    const idleOsc =
      autoIdleFloat && !reducedMotion
        ? Math.sin(state.clock.elapsedTime * 1.1) * 0.045
        : 0;
    const floatY =
      autoIdleFloat && !reducedMotion
        ? Math.sin(state.clock.elapsedTime * 1.4) * 0.03
        : 0;

    const targetRotY = (cameraTarget.rotY ?? 0) + idleOsc;
    const targetRotX = cameraTarget.rotX ?? 0;
    const targetScale = cameraTarget.zoom ?? 1;
    const targetPosX = cameraTarget.posX ?? 0;

    groupRef.current.rotation.y = THREE.MathUtils.lerp(
      groupRef.current.rotation.y,
      targetRotY,
      damp
    );
    groupRef.current.rotation.x = THREE.MathUtils.lerp(
      groupRef.current.rotation.x,
      targetRotX,
      damp
    );
    groupRef.current.position.y = THREE.MathUtils.lerp(
      groupRef.current.position.y,
      floatY,
      damp
    );
    groupRef.current.position.x = THREE.MathUtils.lerp(
      groupRef.current.position.x,
      targetPosX,
      damp
    );
    const nextScale = THREE.MathUtils.lerp(
      groupRef.current.scale.x,
      targetScale,
      damp
    );
    groupRef.current.scale.setScalar(nextScale);
  });

  return (
    <group ref={groupRef} name="jersey_glb_root" position={[0, -0.04, 0]}>
      <JerseyGlbModel
        modelUrl={modelGlbUrl}
        kitConfig={{
          ...kitConfig,
          body: bodyColor,
          sleeves: sleeveColor,
          collar: collarColor,
          cuffs: cuffColor,
        }}
        frontTexture={frontTexture}
        backTexture={backTexture}
      />
    </group>
  );
}
