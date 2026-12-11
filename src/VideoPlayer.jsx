import React, { useEffect, useRef, useState } from 'react';
import { Play, Pause, Volume2, VolumeX, Upload, Maximize2, ExternalLink } from 'lucide-react';

const SUBTITLES = {
  cyberpunk: [
    '«En Neo-Tokio, la señal nunca se detiene… si sabes cruzar el muro.»',
    '«Conexión cifrada establecida. Latencia: 38 ms.»',
    '«Disfruta la noche en 4K Ultra HD sin interrupciones.»',
  ],
  lanterns: [
    '«Las luces flotan sobre el mar hacia el otro lado del Pacífico…»',
    '«A veces el camino más corto es el que evita el océano entero.»',
    '«Streaming fluido gracias a un servidor cercano.»',
  ],
  retro: [
    '«Capítulo 4: La señal perdida tras el Cortafuegos.»',
    '«¿Escuchas eso? El tráfico ofuscado acaba de cruzar el puerto 443.»',
    '«Sin cortes. Sin buffering. 4K HDR activado.»',
  ],
  tech: [
    '«Cada paquete viaja encapsulado y cifrado hasta el servidor VPN…»',
    '«Al llegar a Tokio, se desencapsula y sale hacia YouTube por HTTPS.»',
    '«44 Mbps sostenidos: más que suficiente para 4K a 60 fps.»',
  ],
};

export default function VideoPlayer({
  media,
  isLagging,
  ping,
  bandwidth,
  serverName,
  distance,
  protocolName,
  activeTab,
}) {
  const canvasRef = useRef(null);
  const videoRef = useRef(null);
  const fileInputRef = useRef(null);

  const [isPlaying, setIsPlaying] = useState(true);
  const [isMuted, setIsMuted] = useState(true);
  const [customVideoUrl, setCustomVideoUrl] = useState(null);
  const [stutterPaused, setStutterPaused] = useState(false);
  const [elapsed, setElapsed] = useState(14);
  const [subIndex, setSubIndex] = useState(0);

  const theme = media?.theme || 'cyberpunk';
  const subtitles = SUBTITLES[theme] || SUBTITLES.cyberpunk;
  const isRealYouTube = activeTab === 'youtube' && Boolean(media?.youtubeId) && !customVideoUrl;

  // Simulate realistic buffering stutters when lagging (US server)
  useEffect(() => {
    if (!isLagging) {
      setStutterPaused(false);
      return;
    }
    setStutterPaused(true);
    const interval = setInterval(() => {
      setStutterPaused((prev) => !prev);
    }, 2200);
    return () => clearInterval(interval);
  }, [isLagging]);

  // Sync custom <video> playback with play/pause and lag stutter
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || !customVideoUrl) return;
    if (isPlaying && !stutterPaused) {
      vid.play().catch(() => {});
    } else {
      vid.pause();
    }
  }, [isPlaying, stutterPaused, customVideoUrl]);

  // Progress timer & subtitle rotation
  useEffect(() => {
    if (!isPlaying || stutterPaused) return;
    const t = setInterval(() => {
      setElapsed((e) => (e >= 120 ? 0 : e + 1));
    }, 1000);
    return () => clearInterval(t);
  }, [isPlaying, stutterPaused]);

  useEffect(() => {
    setSubIndex(Math.floor(elapsed / 5) % subtitles.length);
  }, [elapsed, subtitles.length]);

  // Procedural 60fps cinematic video renderer (zero downloads needed)
  useEffect(() => {
    if (customVideoUrl || isRealYouTube) return;
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    let tick = 0;

    // Pre-generate deterministic stars/particles/buildings
    const particles = Array.from({ length: 42 }, (_, i) => ({
      x: (i * 97) % 640,
      y: (i * 53) % 300,
      r: 1.5 + (i % 4),
      speed: 0.4 + (i % 5) * 0.25,
      hue: i % 2 === 0 ? '#e3b04b' : '#f43f5e',
    }));

    const buildings = Array.from({ length: 16 }, (_, i) => ({
      x: i * 44,
      w: 36 + (i % 3) * 10,
      h: 75 + ((i * 37) % 120),
      accent: i % 3 === 0 ? '#f43f5e' : i % 3 === 1 ? '#38bdf8' : '#e3b04b',
    }));

    const draw = () => {
      if (isPlaying && !stutterPaused) {
        tick += isLagging ? 0.35 : 1;
      }

      const W = canvas.width;
      const H = canvas.height;

      // Sky gradient per theme
      const grad = ctx.createLinearGradient(0, 0, 0, H);
      if (theme === 'cyberpunk') {
        grad.addColorStop(0, '#0f0720');
        grad.addColorStop(0.55, '#2b1038');
        grad.addColorStop(1, '#12081c');
      } else if (theme === 'lanterns') {
        grad.addColorStop(0, '#0c1229');
        grad.addColorStop(0.6, '#2e1022');
        grad.addColorStop(1, '#091526');
      } else if (theme === 'retro') {
        grad.addColorStop(0, '#090914');
        grad.addColorStop(0.55, '#3b0b18');
        grad.addColorStop(1, '#0c0810');
      } else {
        grad.addColorStop(0, '#071324');
        grad.addColorStop(0.6, '#0f253d');
        grad.addColorStop(1, '#060d18');
      }
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, W, H);

      if (theme === 'cyberpunk') {
        // Glowing moon / sun
        const sunGrad = ctx.createRadialGradient(W * 0.72, H * 0.32, 10, W * 0.72, H * 0.32, 80);
        sunGrad.addColorStop(0, 'rgba(244, 63, 94, 0.85)');
        sunGrad.addColorStop(1, 'rgba(244, 63, 94, 0)');
        ctx.fillStyle = sunGrad;
        ctx.beginPath();
        ctx.arc(W * 0.72, H * 0.32, 80, 0, Math.PI * 2);
        ctx.fill();

        // Parallax skyline
        buildings.forEach((b, idx) => {
          const bx = ((b.x - tick * 0.45) % (W + 80) + (W + 80)) % (W + 80) - 40;
          const by = H - b.h - 32;
          ctx.fillStyle = '#0d0b1a';
          ctx.fillRect(bx, by, b.w, b.h + 32);

          // Neon windows
          ctx.fillStyle = b.accent;
          ctx.globalAlpha = 0.65;
          for (let wy = by + 10; wy < H - 45; wy += 14) {
            if ((wy + idx) % 2 === 0) {
              ctx.fillRect(bx + 6, wy, b.w - 12, 4);
            }
          }
          ctx.globalAlpha = 1;
        });

        // Passing bullet train light streak
        const trainX = ((tick * 5.2) % (W + 260)) - 130;
        const trainGrad = ctx.createLinearGradient(trainX - 90, 0, trainX + 40, 0);
        trainGrad.addColorStop(0, 'rgba(56, 189, 248, 0)');
        trainGrad.addColorStop(0.7, 'rgba(56, 189, 248, 0.95)');
        trainGrad.addColorStop(1, '#ffffff');
        ctx.fillStyle = trainGrad;
        ctx.fillRect(trainX - 90, H - 42, 130, 5);

        // Neon rain
        ctx.strokeStyle = 'rgba(227, 176, 75, 0.35)';
        ctx.lineWidth = 1.2;
        particles.forEach((p) => {
          const rx = (p.x + tick * 0.6) % W;
          const ry = (p.y + tick * 4.5 * p.speed) % H;
          ctx.beginPath();
          ctx.moveTo(rx, ry);
          ctx.lineTo(rx - 3, ry + 12);
          ctx.stroke();
        });
      } else if (theme === 'lanterns') {
        // Sea reflection
        ctx.fillStyle = 'rgba(12, 25, 48, 0.85)';
        ctx.fillRect(0, H * 0.68, W, H * 0.32);

        // Floating golden lanterns
        particles.forEach((p, idx) => {
          const lx = (p.x + Math.sin(tick * 0.02 + idx) * 18) % W;
          const ly = ((p.y - tick * 0.45 * p.speed) % (H * 0.7) + H * 0.7) % (H * 0.7);
          const size = 5 + (idx % 6);

          const glow = ctx.createRadialGradient(lx, ly, 1, lx, ly, size * 2.6);
          glow.addColorStop(0, 'rgba(251, 191, 36, 0.95)');
          glow.addColorStop(1, 'rgba(251, 191, 36, 0)');
          ctx.fillStyle = glow;
          ctx.beginPath();
          ctx.arc(lx, ly, size * 2.6, 0, Math.PI * 2);
          ctx.fill();

          ctx.fillStyle = '#fef3c7';
          ctx.fillRect(lx - size * 0.4, ly - size * 0.55, size * 0.8, size * 1.1);
        });

        // Glowing waves
        ctx.strokeStyle = 'rgba(227, 176, 75, 0.28)';
        ctx.lineWidth = 1.5;
        for (let row = 0; row < 5; row++) {
          ctx.beginPath();
          const yBase = H * 0.72 + row * 16;
          for (let x = 0; x <= W; x += 16) {
            const y = yBase + Math.sin(x * 0.03 + tick * 0.05 + row) * 3;
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
      } else if (theme === 'retro') {
        // Retro synthwave sun + perspective grid
        const sunY = H * 0.42;
        const sunGrad = ctx.createLinearGradient(0, sunY - 55, 0, sunY + 55);
        sunGrad.addColorStop(0, '#fbbf24');
        sunGrad.addColorStop(1, '#e11d48');
        ctx.fillStyle = sunGrad;
        ctx.beginPath();
        ctx.arc(W / 2, sunY, 55, 0, Math.PI * 2);
        ctx.fill();

        // Horizon grid
        ctx.strokeStyle = 'rgba(244, 63, 94, 0.45)';
        ctx.lineWidth = 1;
        const horizon = H * 0.58;
        for (let i = -8; i <= 8; i++) {
          ctx.beginPath();
          ctx.moveTo(W / 2 + i * 24, horizon);
          ctx.lineTo(W / 2 + i * 110, H);
          ctx.stroke();
        }
        for (let r = 0; r < 8; r++) {
          const offset = ((r * 18 + tick * 1.2) % 144) / 144;
          const y = horizon + offset * offset * (H - horizon);
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(W, y);
          ctx.stroke();
        }

        // Floating upside-down spores
        particles.forEach((p, idx) => {
          const sx = (p.x + Math.sin(tick * 0.03 + idx) * 14) % W;
          const sy = (p.y + Math.cos(tick * 0.02 + idx) * 14) % H;
          ctx.fillStyle = 'rgba(248, 250, 252, 0.65)';
          ctx.beginPath();
          ctx.arc(sx, sy, 1.8, 0, Math.PI * 2);
          ctx.fill();
        });
      } else {
        // Tech / Network waves & animated packets
        ctx.strokeStyle = 'rgba(56, 189, 248, 0.35)';
        ctx.lineWidth = 2;
        for (let w = 0; w < 4; w++) {
          ctx.beginPath();
          for (let x = 0; x <= W; x += 10) {
            const y =
              H * 0.48 +
              Math.sin(x * 0.018 + tick * 0.045 + w * 1.1) * (24 + w * 8);
            if (x === 0) ctx.moveTo(x, y);
            else ctx.lineTo(x, y);
          }
          ctx.stroke();
        }
        particles.forEach((p, idx) => {
          const px = (p.x + tick * 2.2 * p.speed) % W;
          const py =
            H * 0.48 + Math.sin(px * 0.018 + tick * 0.045 + (idx % 4) * 1.1) * 32;
          ctx.fillStyle = idx % 2 === 0 ? '#10b981' : '#e3b04b';
          ctx.beginPath();
          ctx.arc(px, py, 3.2, 0, Math.PI * 2);
          ctx.fill();
        });
      }

      // Subtle cinema vignette
      const vig = ctx.createRadialGradient(W / 2, H / 2, H * 0.25, W / 2, H / 2, W * 0.65);
      vig.addColorStop(0, 'rgba(0,0,0,0)');
      vig.addColorStop(1, 'rgba(0,0,0,0.58)');
      ctx.fillStyle = vig;
      ctx.fillRect(0, 0, W, H);

      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animId);
  }, [theme, isPlaying, stutterPaused, isLagging, customVideoUrl, isRealYouTube]);

  const handleFileUpload = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const url = URL.createObjectURL(file);
    setCustomVideoUrl(url);
    setIsPlaying(true);
  };

  const formatTime = (sec) => {
    const m = String(Math.floor(sec / 60)).padStart(2, '0');
    const s = String(sec % 60).padStart(2, '0');
    return `00:${m}:${s}`;
  };

  return (
    <div className={`video-stage ${isLagging ? 'lagging' : ''}`}>
      {/* Visual Video Layer: real YouTube embed, user's local MP4, or built-in cinema canvas */}
      {isRealYouTube ? (
        <iframe
          key={media.youtubeId}
          src={`https://www.youtube-nocookie.com/embed/${media.youtubeId}?autoplay=1&mute=1&rel=0&modestbranding=1`}
          title={media.title}
          className={`video-media ${isLagging ? 'low-res' : ''}`}
          style={{ border: 0 }}
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
          allowFullScreen
        />
      ) : customVideoUrl ? (
        <video
          ref={videoRef}
          src={customVideoUrl}
          className={`video-media ${isLagging ? 'low-res' : ''}`}
          autoPlay
          loop
          muted={isMuted}
          playsInline
        />
      ) : (
        <canvas
          ref={canvasRef}
          width={640}
          height={310}
          className={`video-media ${isLagging ? 'low-res' : ''}`}
        />
      )}

      {/* Top Overlay: Title + Quality Badge */}
      <div className="video-overlay-top" style={isRealYouTube ? { pointerEvents: 'none' } : undefined}>
        <div className="video-title-chip">
          <span className="live-dot" style={{ background: isLagging ? '#f59e0b' : '#10b981' }} />
          <span>{media?.title}</span>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: 6, pointerEvents: 'auto' }}>
          {isRealYouTube ? (
            <a
              href={`https://www.youtube.com/watch?v=${media.youtubeId}`}
              target="_blank"
              rel="noreferrer"
              className="upload-vid-btn"
              style={{ textDecoration: 'none' }}
              title="Abrir vídeo original en YouTube"
            >
              <ExternalLink size={11} />
              YouTube
            </a>
          ) : (
            <>
              <button
                className="upload-vid-btn"
                title="Cargar un vídeo .mp4 local opcional"
                onClick={() => fileInputRef.current?.click()}
              >
                <Upload size={11} />
                {customVideoUrl ? 'Cambiar MP4' : 'Tu MP4'}
              </button>
              <input
                ref={fileInputRef}
                type="file"
                accept="video/*"
                style={{ display: 'none' }}
                onChange={handleFileUpload}
              />
            </>
          )}
          <span className={`quality-pill ${isLagging ? 'sd' : 'uhd'}`}>
            {isLagging ? '480p · BUFFERING' : '4K ULTRA HD · 60 FPS'}
          </span>
        </div>
      </div>

      {/* Center Overlay when lagging/stuttering */}
      {isLagging && stutterPaused && (
        <div className="video-buffer-overlay">
          <div className="spinner" />
          <div style={{ fontWeight: 800, fontSize: 14, color: '#fbbf24' }}>
            Buffering… Ping {ping} ms ({distance})
          </div>
          <div style={{ fontSize: 11.5, color: '#e2e8f0' }}>
            {serverName} saturado · Solo {bandwidth} Mbps (4K exige 15–25 Mbps)
          </div>
        </div>
      )}

      {/* Cinematic Subtitles when playing smoothly (only for built-in canvas) */}
      {!stutterPaused && !customVideoUrl && !isRealYouTube && (
        <div className="video-subtitle">{subtitles[subIndex]}</div>
      )}

      {/* Bottom Video Controls (YouTube iframe already provides native controls) */}
      {!isRealYouTube && (
        <div className="video-overlay-bottom">
          <div className="progress-track" style={{ marginBottom: 8 }}>
            <div
              className="progress-fill"
              style={{
                width: `${isLagging ? 16 : (elapsed / 120) * 100}%`,
                background:
                  activeTab === 'netflix'
                    ? isLagging
                      ? '#f59e0b'
                      : '#e50914'
                    : isLagging
                    ? '#f59e0b'
                    : '#ff0033',
              }}
            />
          </div>

          <div className="video-controls-row">
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <button
                className="icon-ctrl-btn"
                onClick={() => setIsPlaying((p) => !p)}
                aria-label="Play o Pausa"
              >
                {isPlaying && !stutterPaused ? <Pause size={14} /> : <Play size={14} />}
              </button>
              <button
                className="icon-ctrl-btn"
                onClick={() => setIsMuted((m) => !m)}
                aria-label="Silenciar"
              >
                {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
              </button>
              <span className="mono" style={{ fontSize: 11, color: '#e2e8f0' }}>
                {formatTime(elapsed)} / 02:00
              </span>
            </div>

            <div className="mono" style={{ fontSize: 10.5, color: '#cbd5e1', display: 'flex', alignItems: 'center', gap: 8 }}>
              <span>
                {protocolName} + Stealth · {ping} ms · {bandwidth} Mbps
              </span>
              <Maximize2 size={12} />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
