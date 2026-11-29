import { Component, Suspense, useState } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls } from '@react-three/drei';
import { JerseyStageMesh } from './JerseyStageMesh';

function hasWebGLSupport() {
  if (typeof window === 'undefined') return true;
  try {
    const canvas = document.createElement('canvas');
    return Boolean(
      window.WebGLRenderingContext &&
        (canvas.getContext('webgl2') || canvas.getContext('webgl'))
    );
  } catch {
    return false;
  }
}

class CanvasErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  render() {
    if (this.state.hasError) {
      return this.props.fallback;
    }
    return this.props.children;
  }
}

function StaticJerseyFallback({ kitConfig }) {
  const body = kitConfig?.body || '#F4F4F0';
  const sleeves = kitConfig?.sleeves || '#10131A';
  const collar = kitConfig?.collar || '#0047FF';
  const number = kitConfig?.number || kitConfig?.playerNumber || '10';

  return (
    <div className="w-full h-full flex flex-col items-center justify-center p-6 text-center bg-[#12151D] text-white">
      <svg
        viewBox="0 0 220 220"
        className="w-44 h-44 mb-3"
        aria-label="2D Jersey preview fallback"
      >
        <polygon
          points="55,40 165,40 185,85 155,100 148,78 148,190 72,190 72,78 65,100 35,85"
          fill={body}
          stroke="#2A3040"
          strokeWidth="2"
        />
        <polygon points="55,40 72,78 65,100 35,85" fill={sleeves} />
        <polygon points="165,40 148,78 155,100 185,85" fill={sleeves} />
        <polygon points="88,40 110,62 132,40" fill={collar} />
        <text
          x="110"
          y="132"
          textAnchor="middle"
          fill={body === '#10131A' ? '#FFFFFF' : '#0A0C10'}
          fontSize="44"
          fontWeight="700"
          fontFamily="Barlow Condensed, sans-serif"
        >
          {number}
        </text>
      </svg>
      <p className="font-mono text-[11px] uppercase tracking-widest text-[#9CA3AF]">
        WebGL Fallback Preview Active
      </p>
    </div>
  );
}

export function JerseyScrollCanvas({
  kitConfig,
  cameraTarget,
  interactive = false,
  controlsRef,
  onCanvasReady,
  backgroundHex = '#0A0C10',
  reducedMotion = false,
}) {
  const [webglReady] = useState(() => hasWebGLSupport());
  const fallback = <StaticJerseyFallback kitConfig={kitConfig} />;

  if (!webglReady) {
    return fallback;
  }

  return (
    <CanvasErrorBoundary fallback={fallback}>
      <Suspense
        fallback={
          <div className="w-full h-full flex items-center justify-center bg-[#0A0C10]">
            <span className="font-mono text-xs uppercase tracking-widest text-[#9CA3AF]">
              Initializing 3D Stage...
            </span>
          </div>
        }
      >
        <Canvas
          shadows
          dpr={[1, 2]}
          camera={{ position: [0, 0.15, 3.6], fov: 38 }}
          gl={{
            antialias: true,
            powerPreference: 'high-performance',
            preserveDrawingBuffer: interactive,
          }}
          onCreated={({ gl }) => {
            if (onCanvasReady) onCanvasReady(gl.domElement);
          }}
          style={{ background: backgroundHex }}
        >
          <ambientLight intensity={0.85} />
          <directionalLight position={[3, 4, 4]} intensity={1.35} castShadow />
          <directionalLight position={[-3, 2, -3]} intensity={0.65} color="#DBEAFE" />
          <directionalLight position={[0, -2, 2]} intensity={0.35} />

          <JerseyStageMesh
            kitConfig={kitConfig}
            cameraTarget={cameraTarget}
            autoIdleFloat={!interactive}
            reducedMotion={reducedMotion}
          />

          {interactive && (
            <OrbitControls
              ref={controlsRef}
              enablePan={false}
              enableDamping
              dampingFactor={0.08}
              minDistance={2.2}
              maxDistance={5.4}
              minPolarAngle={Math.PI * 0.25}
              maxPolarAngle={Math.PI * 0.65}
            />
          )}
        </Canvas>
      </Suspense>
    </CanvasErrorBoundary>
  );
}
