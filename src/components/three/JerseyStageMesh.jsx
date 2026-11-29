import { useEffect, useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { createPanelTexture } from './jerseyTexture';
import { JerseyGlbModel } from './JerseyGlbModel';

/**
 * Renders either the real Blender GLB model (when kitConfig.modelGlbUrl is provided)
 * or the clearly labelled temporary placeholder 3D jersey mesh group.
 */
export function JerseyStageMesh({
  kitConfig = {},
  cameraTarget = { rotY: -0.25, rotX: 0.06, zoom: 1, posX: 0 },
  autoIdleFloat = true,
  reducedMotion = false,
}) {
  const groupRef = useRef(null);

  const bodyColor = kitConfig.body || '#F4F4F0';
  const sleeveColor = kitConfig.sleeves || '#10131A';
  const collarColor = kitConfig.collar || '#0047FF';
  const cuffColor = kitConfig.cuffs || '#0047FF';
  const patternId = kitConfig.patternId || 'solid';
  const patternColor = kitConfig.patternColor || '#0047FF';
  const playerName = kitConfig.name ?? kitConfig.playerName ?? 'JERSEYON';
  const playerNumber = kitConfig.number ?? kitConfig.playerNumber ?? '10';
  const sponsorText = kitConfig.sponsorText || '';
  const textFont = kitConfig.textFont || 'Barlow Condensed';
  const textColor = kitConfig.textColor || 'auto';
  const logos = kitConfig.logos || [];
  const sleeveVariant = kitConfig.sleeveVariant || 'short-sleeve';
  const collarVariant = kitConfig.collarVariant || 'v-neck';
  const modelGlbUrl = kitConfig.modelGlbUrl || null;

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

  if (modelGlbUrl) {
    return (
      <group ref={groupRef} name="jersey_glb_root" position={[0, -0.05, 0]}>
        <JerseyGlbModel
          modelUrl={modelGlbUrl}
          kitConfig={kitConfig}
          frontTexture={frontTexture}
          backTexture={backTexture}
        />
      </group>
    );
  }

  const isLongSleeve = sleeveVariant === 'long-sleeve';
  const sleeveLength = isLongSleeve ? 1.08 : 0.56;
  const sleeveOffsetX = isLongSleeve ? 1.06 : 0.88;
  const sleeveOffsetY = isLongSleeve ? 0.24 : 0.44;
  const cuffOffsetX = isLongSleeve ? 1.42 : 1.08;
  const cuffOffsetY = isLongSleeve ? -0.1 : 0.28;

  return (
    <group ref={groupRef} name="jersey_placeholder_root" position={[0, -0.05, 0]}>
      <mesh name="fabric_base" castShadow receiveShadow position={[0, 0, 0]}>
        <boxGeometry args={[1.18, 1.56, 0.34]} />
        <meshStandardMaterial color={bodyColor} roughness={0.78} metalness={0.04} />
      </mesh>

      <mesh name="shoulder_yoke" castShadow position={[0, 0.72, 0]}>
        <boxGeometry args={[1.28, 0.24, 0.32]} />
        <meshStandardMaterial color={bodyColor} roughness={0.78} metalness={0.04} />
      </mesh>

      <mesh name="body_front" position={[0, 0.02, 0.175]}>
        <planeGeometry args={[1.14, 1.5]} />
        <meshStandardMaterial map={frontTexture} roughness={0.72} metalness={0.05} />
      </mesh>

      <mesh name="body_back" position={[0, 0.02, -0.175]} rotation={[0, Math.PI, 0]}>
        <planeGeometry args={[1.14, 1.5]} />
        <meshStandardMaterial map={backTexture} roughness={0.72} metalness={0.05} />
      </mesh>

      <mesh name="side_panel_left" position={[-0.6, -0.04, 0]}>
        <boxGeometry args={[0.05, 1.42, 0.28]} />
        <meshStandardMaterial color={collarColor} roughness={0.68} />
      </mesh>
      <mesh name="side_panel_right" position={[0.6, -0.04, 0]}>
        <boxGeometry args={[0.05, 1.42, 0.28]} />
        <meshStandardMaterial color={collarColor} roughness={0.68} />
      </mesh>

      <mesh
        name="sleeve_left"
        castShadow
        position={[-sleeveOffsetX, sleeveOffsetY, 0]}
        rotation={[0, 0, 0.72]}
      >
        <cylinderGeometry args={[0.17, 0.21, sleeveLength, 16]} />
        <meshStandardMaterial color={sleeveColor} roughness={0.76} />
      </mesh>

      <mesh
        name="sleeve_right"
        castShadow
        position={[sleeveOffsetX, sleeveOffsetY, 0]}
        rotation={[0, 0, -0.72]}
      >
        <cylinderGeometry args={[0.17, 0.21, sleeveLength, 16]} />
        <meshStandardMaterial color={sleeveColor} roughness={0.76} />
      </mesh>

      <mesh
        name="cuff_left"
        position={[-cuffOffsetX, cuffOffsetY, 0]}
        rotation={[0, 0, 0.72]}
      >
        <cylinderGeometry args={[0.176, 0.178, 0.09, 16]} />
        <meshStandardMaterial color={cuffColor} roughness={0.62} />
      </mesh>
      <mesh
        name="cuff_right"
        position={[cuffOffsetX, cuffOffsetY, 0]}
        rotation={[0, 0, -0.72]}
      >
        <cylinderGeometry args={[0.176, 0.178, 0.09, 16]} />
        <meshStandardMaterial color={cuffColor} roughness={0.62} />
      </mesh>

      <mesh name="collar" position={[0, 0.87, 0]} rotation={[Math.PI / 2, 0, 0]}>
        <torusGeometry
          args={[
            collarVariant === 'polo' ? 0.26 : 0.24,
            collarVariant === 'polo' ? 0.075 : 0.055,
            12,
            24,
          ]}
        />
        <meshStandardMaterial color={collarColor} roughness={0.62} />
      </mesh>

      {collarVariant === 'v-neck' && (
        <mesh name="collar_v_insert" position={[0, 0.79, 0.178]} rotation={[0, 0, Math.PI / 4]}>
          <boxGeometry args={[0.16, 0.16, 0.02]} />
          <meshStandardMaterial color={collarColor} roughness={0.6} />
        </mesh>
      )}
    </group>
  );
}
