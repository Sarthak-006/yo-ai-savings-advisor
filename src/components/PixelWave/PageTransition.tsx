import { useEffect, useRef } from "react";
import { PixelWave, type PixelWaveHandle } from "./PixelWave";

interface PageTransitionProps {
  transitionKey: string;
  children: React.ReactNode;
}

export function PageTransition({ transitionKey, children }: PageTransitionProps) {
  const waveRef = useRef<PixelWaveHandle | null>(null);
  const initialMount = useRef(true);

  useEffect(() => {
    if (initialMount.current) {
      initialMount.current = false;
      return;
    }
    waveRef.current?.fire();
  }, [transitionKey]);

  return (
    <PixelWave
      ref={waveRef}
      variant="primary"
      duration={320}
      pixelSize={14}
      sparsity={0.6}
      className="rounded-2xl transition-opacity duration-150"
    >
      {children}
    </PixelWave>
  );
}

