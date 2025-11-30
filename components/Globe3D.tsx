
import React, { useEffect, useRef } from 'react';
import createGlobe from 'cobe';

interface Marker {
  location: [number, number]; // [lat, lon]
  size: number;
}

interface Globe3DProps {
  markers?: Marker[];
}

export const Globe3D: React.FC<Globe3DProps> = ({ markers = [] }) => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const phiRef = useRef(0);
  const widthRef = useRef(0);
  const pointerInteracting = useRef<number | null>(null);
  const pointerInteractionMovement = useRef(0);

  useEffect(() => {
    let globe: any;

    if (canvasRef.current) {
      widthRef.current = canvasRef.current.offsetWidth;
      
      const onResize = () => {
         if (canvasRef.current) {
            widthRef.current = canvasRef.current.offsetWidth;
         }
      };
      window.addEventListener('resize', onResize);

      globe = createGlobe(canvasRef.current, {
        devicePixelRatio: 2,
        width: widthRef.current * 2,
        height: widthRef.current * 2,
        phi: 0,
        theta: 0.3,
        dark: 1,
        diffuse: 1.2,
        mapSamples: 16000,
        mapBrightness: 6,
        baseColor: [0.1, 0.1, 0.1], // Dark Grey
        markerColor: [0.06, 0.72, 0.5], // Emerald Primary Color
        glowColor: [0.1, 0.1, 0.1],
        opacity: 0.8,
        markers: markers,
        onRender: (state) => {
          // Automatically rotate if not dragging
          if (!pointerInteracting.current) {
            phiRef.current += 0.003;
          }
          
          // Apply rotation + drag offset
          state.phi = phiRef.current + pointerInteractionMovement.current;
          state.width = widthRef.current * 2;
          state.height = widthRef.current * 2;
        },
      });

      return () => {
        globe.destroy();
        window.removeEventListener('resize', onResize);
      };
    }
  }, [markers]);

  return (
    <div className="w-full h-full flex items-center justify-center relative overflow-hidden bg-black rounded-lg cursor-grab active:cursor-grabbing">
      <div className="absolute inset-0 bg-radial-gradient from-emerald-500/10 to-transparent pointer-events-none" />
      <canvas
        ref={canvasRef}
        style={{ 
          width: '100%', 
          height: '100%', 
          maxWidth: '100%', 
          aspectRatio: '1',
          touchAction: 'none' 
        }}
        className="opacity-90 transition-opacity duration-1000"
        onPointerDown={(e) => {
          pointerInteracting.current = e.clientX - pointerInteractionMovement.current;
          (e.target as Element).setPointerCapture(e.pointerId);
        }}
        onPointerUp={(e) => {
          pointerInteracting.current = null;
          // Commit the drag movement to the base rotation
          phiRef.current += pointerInteractionMovement.current;
          pointerInteractionMovement.current = 0;
          (e.target as Element).releasePointerCapture(e.pointerId);
        }}
        onPointerMove={(e) => {
          if (pointerInteracting.current !== null) {
            const delta = e.clientX - pointerInteracting.current;
            pointerInteractionMovement.current = delta * 0.005;
          }
        }}
      />
      <div className="absolute bottom-4 right-4 text-xs font-mono text-emerald-500/50 pointer-events-none">
        GEO.VISUALIZATION.SYSTEM // v1.0
      </div>
      <div className="absolute bottom-4 left-4 text-[10px] text-zinc-600 font-mono pointer-events-none hidden md:block">
        DRAG TO ROTATE
      </div>
    </div>
  );
};
