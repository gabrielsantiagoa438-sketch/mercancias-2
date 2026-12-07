import { useEffect, useRef, useState } from 'react';

interface VoiceAssistantProps {
  enabled: boolean;
  speaking: boolean;
  paused: boolean;
  pausedByRoute: boolean;
  onTogglePlayPause: () => void;
}

export function VoiceAssistant({
  enabled,
  speaking,
  paused,
  pausedByRoute,
  onTogglePlayPause,
}: VoiceAssistantProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const workCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const [videoReady, setVideoReady] = useState(false);
  const [canvasAspect, setCanvasAspect] = useState<string>('1 / 1');

  const isVisible = enabled && !pausedByRoute;
  const shouldPlayVideo = isVisible && !paused;

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;

    if (shouldPlayVideo) {
      video.play().catch(() => {});
    } else {
      video.pause();
    }
  }, [shouldPlayVideo]);

  // Continuously render MP4 video frames onto transparent canvas with edge flood-fill background removal
  useEffect(() => {
    if (!isVisible || !videoReady) return;

    let rafId = 0;
    const video = videoRef.current;
    const outCanvas = canvasRef.current;
    if (!video || !outCanvas) return;

    const vw = video.videoWidth || 360;
    const vh = video.videoHeight || 360;
    const maxDim = 360;
    const scale = Math.min(1, maxDim / Math.max(vw, vh));
    const w = Math.max(64, Math.round(vw * scale));
    const h = Math.max(64, Math.round(vh * scale));

    if (outCanvas.width !== w) outCanvas.width = w;
    if (outCanvas.height !== h) outCanvas.height = h;
    setCanvasAspect(`${w} / ${h}`);

    if (!workCanvasRef.current) {
      workCanvasRef.current = document.createElement('canvas');
    }
    const workCanvas = workCanvasRef.current;
    if (workCanvas.width !== w) workCanvas.width = w;
    if (workCanvas.height !== h) workCanvas.height = h;

    const workCtx = workCanvas.getContext('2d', { willReadFrequently: true });
    const outCtx = outCanvas.getContext('2d');
    if (!workCtx || !outCtx) return;

    const totalPixels = w * h;
    const visited = new Uint8Array(totalPixels);
    const queue = new Int32Array(totalPixels);

    const drawCurrentFrame = () => {
      if (video.readyState < 2) return;

      workCtx.drawImage(video, 0, 0, w, h);
      const frame = workCtx.getImageData(0, 0, w, h);
      const data = frame.data;

      // Sample top-left corner pixel as background color reference
      const bgR = data[0];
      const bgG = data[1];
      const bgB = data[2];

      visited.fill(0);
      let head = 0;
      let tail = 0;

      const isBg = (idx: number, tol = 115) => {
        const p = idx * 4;
        const diff =
          Math.abs(data[p] - bgR) +
          Math.abs(data[p + 1] - bgG) +
          Math.abs(data[p + 2] - bgB);
        return diff < tol;
      };

      const enqueue = (idx: number) => {
        if (visited[idx] === 0 && isBg(idx)) {
          visited[idx] = 1;
          queue[tail++] = idx;
        }
      };

      // Flood-fill from all 4 outer borders so interior white clothing stays intact
      for (let x = 0; x < w; x++) {
        enqueue(x);
        enqueue((h - 1) * w + x);
      }
      for (let y = 1; y < h - 1; y++) {
        enqueue(y * w);
        enqueue(y * w + (w - 1));
      }

      while (head < tail) {
        const idx = queue[head++];
        data[idx * 4 + 3] = 0;
        const x = idx % w;
        const y = (idx - x) / w;
        if (x > 0) enqueue(idx - 1);
        if (x < w - 1) enqueue(idx + 1);
        if (y > 0) enqueue(idx - w);
        if (y < h - 1) enqueue(idx + w);
      }

      // Soften 1px anti-aliased fringe along silhouette edge
      for (let i = 0; i < totalPixels; i++) {
        if (visited[i] === 0) {
          const x = i % w;
          const y = (i - x) / w;
          const touchesBg =
            (x > 0 && visited[i - 1] === 1) ||
            (x < w - 1 && visited[i + 1] === 1) ||
            (y > 0 && visited[i - w] === 1) ||
            (y < h - 1 && visited[i + w] === 1);
          if (touchesBg && isBg(i, 155)) {
            data[i * 4 + 3] = 75;
          }
        }
      }

      outCtx.putImageData(frame, 0, 0);
    };

    const renderLoop = () => {
      if (shouldPlayVideo) {
        drawCurrentFrame();
      }
      rafId = window.requestAnimationFrame(renderLoop);
    };

    // Draw immediately once ready (even if paused)
    drawCurrentFrame();
    rafId = window.requestAnimationFrame(renderLoop);
    return () => window.cancelAnimationFrame(rafId);
  }, [isVisible, videoReady, shouldPlayVideo]);

  if (!isVisible) return null;

  return (
    <div className="pointer-events-none fixed bottom-2 right-2 z-30 sm:bottom-4 sm:right-4">
      {/* Keep video rendered offscreen (not display:none) so frames decode continuously */}
      <video
        ref={videoRef}
        src="/assets/asistente-servial.mp4"
        autoPlay
        muted
        loop
        playsInline
        preload="auto"
        onLoadedData={() => setVideoReady(true)}
        onCanPlay={() => setVideoReady(true)}
        aria-hidden="true"
        className="pointer-events-none fixed -left-[9999px] top-0 h-4 w-4 opacity-0"
      />

      <button
        type="button"
        onClick={onTogglePlayPause}
        aria-label={
          speaking
            ? paused
              ? 'Reanudar lectura del asistente SERVIAL'
              : 'Pausar lectura del asistente SERVIAL'
            : 'Asistente virtual SERVIAL en video'
        }
        title={
          speaking
            ? paused
              ? 'Toca para reanudar lectura'
              : 'Toca para pausar lectura'
            : 'Asistente virtual SERVIAL'
        }
        className="pointer-events-auto block cursor-pointer bg-transparent p-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-orange-500"
      >
        <canvas
          ref={canvasRef}
          style={{ aspectRatio: canvasAspect }}
          className={`h-44 w-auto object-contain drop-shadow-[0_14px_26px_rgba(0,0,0,0.55)] sm:h-52 lg:h-56 ${
            videoReady ? 'block' : 'hidden'
          }`}
        />
        {!videoReady && (
          <img
            src="/assets/asistente-servial.png"
            alt="Asistente virtual SERVIAL"
            referrerPolicy="no-referrer"
            className="h-44 w-auto object-contain drop-shadow-[0_14px_26px_rgba(0,0,0,0.55)] sm:h-52 lg:h-56"
          />
        )}
      </button>
    </div>
  );
}
