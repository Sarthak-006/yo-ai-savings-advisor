import { forwardRef, useRef } from "react";
import type { PixelWaveHandle } from "./PixelWave";
import { PixelWave } from "./PixelWave";

interface WaveButtonProps
  extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: "primary" | "success" | "warning" | "error";
}

export const WaveButton = forwardRef<HTMLButtonElement, WaveButtonProps>(
  ({ children, variant = "primary", onClick, ...rest }, ref) => {
    const waveRef = useRef<PixelWaveHandle | null>(null);

    const handleClick: React.MouseEventHandler<HTMLButtonElement> = (e) => {
      waveRef.current?.fire();
      onClick?.(e);
    };

    return (
      <PixelWave
        ref={waveRef}
        variant={variant}
        className="inline-block rounded-full"
      >
        <button
          ref={ref}
          onClick={handleClick}
          {...rest}
          className={`relative inline-flex items-center justify-center rounded-full px-5 py-2.5 text-sm font-semibold transition ${
            rest.className ?? ""
          }`}
        >
          {children}
        </button>
      </PixelWave>
    );
  }
);

WaveButton.displayName = "WaveButton";

