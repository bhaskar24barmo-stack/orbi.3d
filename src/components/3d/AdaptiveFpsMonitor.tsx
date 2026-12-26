import { useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { GraphicsQuality } from '../../types/graphics.ts';

interface AdaptiveFpsMonitorProps {
  quality: GraphicsQuality;
  onAutoDowngrade: (next: GraphicsQuality) => void;
}

/** Measures frame rate and automatically lowers graphics if FPS drops below 26 */
export default function AdaptiveFpsMonitor({
  quality,
  onAutoDowngrade,
}: AdaptiveFpsMonitorProps) {
  const frames = useRef(0);
  const elapsed = useRef(0);

  useFrame((_, delta) => {
    if (quality === 'LOW') return;
    frames.current += 1;
    elapsed.current += Math.min(delta, 0.2);

    if (elapsed.current >= 2.5) {
      const fps = frames.current / elapsed.current;
      frames.current = 0;
      elapsed.current = 0;
      if (fps < 26) {
        onAutoDowngrade(quality === 'ULTRA' ? 'HIGH' : 'LOW');
      }
    }
  });

  return null;
}
