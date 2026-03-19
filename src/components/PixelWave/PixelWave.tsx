import {
  forwardRef,
  useImperativeHandle,
  useLayoutEffect,
  useEffect,
  useRef,
  useState
} from "react";
import { animate } from "framer-motion";

type Variant = "primary" | "success" | "warning" | "error";

export interface PixelWaveHandle {
  fire: () => void;
}

interface Pixel {
  x: number;
  y: number;
  delay: number;
}

interface PixelWaveProps {
  children: React.ReactNode;
  duration?: number;
  pixelSize?: number;
  sparsity?: number;
  variant?: Variant;
  className?: string;
}

const VARIANT_COLOR: Record<Variant, string> = {
  primary: "rgba(61,220,132,0.65)",
  success: "rgba(99,255,178,0.9)",
  warning: "rgba(245,158,11,0.85)",
  error: "rgba(239,68,68,0.85)"
};

export const PixelWave = forwardRef<PixelWaveHandle, PixelWaveProps>(
  (
    {
      children,
      duration = 600,
      pixelSize = 6,
      sparsity = 0.1,
      variant = "primary",
      className
    },
    ref
  ) => {
    const containerRef = useRef<HTMLDivElement | null>(null);
    const pixelsRef = useRef<Pixel[]>([]);
    const [pixelCount, setPixelCount] = useState(0);

    const recomputePixels = () => {
      const el = containerRef.current;
      if (!el) return;

      const rect = el.getBoundingClientRect();
      const gap = 2;
      const cell = pixelSize + gap;
      const cols = Math.max(6, Math.floor(rect.width / cell));
      const rows = Math.max(4, Math.floor(rect.height / cell));
      const maxDiagonal = Math.max(1, cols + rows);
      const D = duration / maxDiagonal;

      const pixels: Pixel[] = [];
      for (let y = 0; y < rows; y++) {
        for (let x = 0; x < cols; x++) {
          if (Math.random() < sparsity) continue;
          const delay = (x + y) * D;
          pixels.push({ x, y, delay });
        }
      }

      pixelsRef.current = pixels;
      setPixelCount(pixels.length);
    };

    useImperativeHandle(ref, () => ({
      fire() {
        if (!containerRef.current || !pixelsRef.current.length) return;
        const els =
          containerRef.current.querySelectorAll<HTMLDivElement>("[data-pixel]");
        if (!els.length) return;

        const color = VARIANT_COLOR[variant];
        pixelsRef.current.forEach((p, idx) => {
          const el = els[idx];
          if (!el) return;
          el.style.backgroundColor = color;
          animate(
            el,
            { opacity: [0, 1, 0], scale: [1, 1.5, 1] },
            {
              duration: 0.15,
              ease: "easeOut",
              delay: p.delay / 1000 // convert ms → s
            }
          );
        });
      }
    }));

    useLayoutEffect(() => {
      recomputePixels();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, [duration, pixelSize, sparsity]);

    useEffect(() => {
      const el = containerRef.current;
      if (!el) return;

      const observer = new ResizeObserver(() => {
        // Use RAF to avoid ResizeObserver loop warnings on heavy reflows.
        requestAnimationFrame(() => recomputePixels());
      });

      observer.observe(el);
      return () => observer.disconnect();
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    const pixels = pixelsRef.current;

    return (
      <div ref={containerRef} className={`relative overflow-hidden ${className ?? ""}`}>
        <div className="pointer-events-none absolute inset-0 z-20 mix-blend-screen">
          {pixels.slice(0, pixelCount).map((p, i) => (
            <div
              key={i}
              data-pixel
              className="absolute rounded-[1px] opacity-0"
              style={{
                width: pixelSize,
                height: pixelSize,
                left: p.x * (pixelSize + 2),
                top: p.y * (pixelSize + 2)
              }}
            />
          ))}
        </div>
        <div className="relative z-10">{children}</div>
      </div>
    );
  }
);

PixelWave.displayName = "PixelWave";

