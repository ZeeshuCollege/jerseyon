import { useEffect, useState } from 'react';
import { renderJerseySnapshot } from './snapshotRenderer';

/**
 * Renders a crisp 3D snapshot image of Torso 3D Blueprint.glb for catalog cards,
 * view thumbnails, and order summaries without allocating extra WebGL contexts.
 */
export function JerseyModelSnapshot({
  kitConfig,
  rotY = -0.22,
  rotX = 0.05,
  alt = '3D Jersey preview',
  className = 'w-full h-full object-contain',
}) {
  const [src, setSrc] = useState(null);

  const signature = JSON.stringify({ kitConfig, rotY, rotX });

  useEffect(() => {
    let active = true;
    const parsed = JSON.parse(signature);
    renderJerseySnapshot(parsed)
      .then((url) => {
        if (active && url) setSrc(url);
      })
      .catch(() => {
        // Fallback handled gracefully by clean loading box
      });
    return () => {
      active = false;
    };
  }, [signature]);

  if (!src) {
    return (
      <div
        className="w-full h-full flex items-center justify-center text-[11px] text-[#6B7280]"
        aria-label={alt}
      >
        Loading 3D...
      </div>
    );
  }

  return <img src={src} alt={alt} className={className} />;
}
