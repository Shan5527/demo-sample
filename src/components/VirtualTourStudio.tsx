import { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  Compass,
  Maximize2,
  Minimize2,
  Minus,
  Moon,
  Pause,
  Play,
  Plus,
  RotateCcw,
  Sun,
  X,
} from 'lucide-react';
import { TOUR_SCENES, type SuiteId, type TourHotspot } from '../data/hotelData';
import { SafeImage } from './SafeImage';

interface VirtualTourStudioProps {
  activeSceneId: string;
  onSelectScene: (sceneId: string) => void;
  onReserveSuite: (suiteId: SuiteId) => void;
}

export function VirtualTourStudio({
  activeSceneId,
  onSelectScene,
  onReserveSuite,
}: VirtualTourStudioProps) {
  const scene = TOUR_SCENES.find((s) => s.id === activeSceneId) ?? TOUR_SCENES[0];

  const [panX, setPanX] = useState(scene.defaultPanX); // percentage -18..18
  const [panY, setPanY] = useState(0); // percentage -12..12
  const [zoom, setZoom] = useState(1.16);
  const [dragging, setDragging] = useState(false);
  const [autoDrift, setAutoDrift] = useState(false);
  const [ambient, setAmbient] = useState<'day' | 'evening'>('day');
  const [activeHotspot, setActiveHotspot] = useState<TourHotspot | null>(null);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const dragStartRef = useRef<{ x: number; y: number; startPanX: number; startPanY: number } | null>(
    null
  );
  const stageRef = useRef<HTMLDivElement | null>(null);
  const driftDirRef = useRef<1 | -1>(1);

  // Reset framing cleanly when switching spaces
  useEffect(() => {
    setPanX(scene.defaultPanX);
    setPanY(0);
    setZoom(1.16);
    setActiveHotspot(null);
  }, [scene.id, scene.defaultPanX]);

  // Respect prefers-reduced-motion before allowing auto-drift
  useEffect(() => {
    if (!autoDrift || dragging) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setAutoDrift(false);
      return;
    }
    const timer = window.setInterval(() => {
      setPanX((prev) => {
        const limit = maxPanX(zoom);
        if (limit <= 1) return 0;
        const next = prev + 0.08 * driftDirRef.current;
        if (next >= limit) {
          driftDirRef.current = -1;
          return limit;
        }
        if (next <= -limit) {
          driftDirRef.current = 1;
          return -limit;
        }
        return next;
      });
    }, 30);
    return () => window.clearInterval(timer);
  }, [autoDrift, dragging, zoom]);

  // Sync fullscreen state on ESC exit
  useEffect(() => {
    const onFsChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  function maxPanX(currentZoom: number) {
    return Math.max(4, Math.min(26, (currentZoom - 1) * 42 + 6));
  }

  function maxPanY(currentZoom: number) {
    return Math.max(2, Math.min(20, (currentZoom - 1) * 32 + 3));
  }

  function clampPan(nextX: number, nextY: number, currentZoom = zoom) {
    const lx = maxPanX(currentZoom);
    const ly = maxPanY(currentZoom);
    return {
      x: Math.max(-lx, Math.min(lx, nextX)),
      y: Math.max(-ly, Math.min(ly, nextY)),
    };
  }

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('button')) return;
    setDragging(true);
    setAutoDrift(false);
    dragStartRef.current = { x: e.clientX, y: e.clientY, startPanX: panX, startPanY: panY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!dragging || !dragStartRef.current || !stageRef.current) return;
    const rect = stageRef.current.getBoundingClientRect();
    const dxPct = ((e.clientX - dragStartRef.current.x) / rect.width) * 48;
    const dyPct = ((e.clientY - dragStartRef.current.y) / rect.height) * 42;
    const clamped = clampPan(
      dragStartRef.current.startPanX + dxPct,
      dragStartRef.current.startPanY + dyPct
    );
    setPanX(clamped.x);
    setPanY(clamped.y);
  };

  const handlePointerUp = () => {
    setDragging(false);
    dragStartRef.current = null;
  };

  const handleZoom = (delta: number) => {
    setZoom((prev) => {
      const next = Math.max(1.06, Math.min(2.1, Number((prev + delta).toFixed(2))));
      const clamped = clampPan(panX, panY, next);
      setPanX(clamped.x);
      setPanY(clamped.y);
      return next;
    });
  };

  const handleReset = () => {
    setPanX(scene.defaultPanX);
    setPanY(0);
    setZoom(1.16);
    setActiveHotspot(null);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft') {
      e.preventDefault();
      setPanX((p) => clampPan(p + 5, panY).x);
    } else if (e.key === 'ArrowRight') {
      e.preventDefault();
      setPanX((p) => clampPan(p - 5, panY).x);
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setPanY((p) => clampPan(panX, p + 4).y);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      setPanY((p) => clampPan(panX, p - 4).y);
    }
  };

  const toggleFullscreen = async () => {
    if (!stageRef.current) return;
    try {
      if (!document.fullscreenElement) {
        await stageRef.current.requestFullscreen();
      } else {
        await document.exitFullscreen();
      }
    } catch {
      // Gracefully ignore if browser iframe blocks Fullscreen API
    }
  };

  const handleHotspotClick = (hotspot: TourHotspot) => {
    setActiveHotspot(hotspot);
    setAutoDrift(false);
    // Gently center the view toward the clicked feature
    const targetX = (50 - hotspot.x) * 0.45;
    const targetY = (50 - hotspot.y) * 0.3;
    const clamped = clampPan(targetX, targetY, Math.max(zoom, 1.32));
    setZoom((z) => Math.max(z, 1.32));
    setPanX(clamped.x);
    setPanY(clamped.y);
  };

  const headingDeg = Math.round(((panX / -26) * 65 + 270) % 360);

  return (
    <section id="virtual-tours" className="bg-[#141413] text-[#F8F7F4] py-24 md:py-28">
      <div className="max-w-[1380px] mx-auto px-6 md:px-10">
        {/* Header row */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 pb-10 border-b border-[#2F2D29]">
          <div className="max-w-2xl">
            <p className="text-xs text-[#C9A96E] tracking-[0.06em] mb-3">
              02. Interactive Virtual Tour Studio
            </p>
            <h2 className="font-serif text-[clamp(2rem,3.6vw,3.1rem)] leading-[1.1] text-[#F8F7F4] font-normal">
              Walk each space before you arrive
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            {/* Daylight / Evening lighting toggle */}
            <div className="inline-flex items-center p-1 bg-[#1E1D1B] border border-[#2F2D29]">
              <button
                type="button"
                onClick={() => setAmbient('day')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  ambient === 'day'
                    ? 'bg-[#F8F7F4] text-[#141413] font-medium'
                    : 'text-[#F8F7F4]/70 hover:text-[#F8F7F4]'
                }`}
              >
                <Sun className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Daylight</span>
              </button>
              <button
                type="button"
                onClick={() => setAmbient('evening')}
                className={`inline-flex items-center gap-1.5 px-3.5 py-2 text-xs transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  ambient === 'evening'
                    ? 'bg-[#C9A96E] text-[#141413] font-medium'
                    : 'text-[#F8F7F4]/70 hover:text-[#F8F7F4]'
                }`}
              >
                <Moon className="w-3.5 h-3.5" strokeWidth={1.5} />
                <span>Evening</span>
              </button>
            </div>

            {scene.linkedSuiteId && (
              <button
                type="button"
                onClick={() => onReserveSuite(scene.linkedSuiteId!)}
                className="px-5 py-2.5 bg-[#C9A96E] text-[#141413] text-xs font-medium hover:bg-[#DFC48E] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
              >
                Reserve This Suite
              </button>
            )}
          </div>
        </div>

        {/* Main Panoramic Stage */}
        <div className="mt-10 grid grid-cols-1 xl:grid-cols-12 gap-8 items-stretch">
          <div className="xl:col-span-9 flex flex-col">
            <div
              ref={stageRef}
              tabIndex={0}
              onKeyDown={handleKeyDown}
              onPointerDown={handlePointerDown}
              onPointerMove={handlePointerMove}
              onPointerUp={handlePointerUp}
              onPointerCancel={handlePointerUp}
              role="region"
              aria-label={`Interactive panoramic view of ${scene.title}. Drag or use arrow keys to pan.`}
              className={`relative w-full overflow-hidden bg-[#0E0E0D] border border-[#2F2D29] select-none touch-none focus-visible:outline-2 focus-visible:outline-[#C9A96E] ${
                isFullscreen ? 'h-screen' : 'aspect-[16/10] sm:aspect-[16/9]'
              } ${dragging ? 'cursor-grabbing' : 'cursor-grab'}`}
            >
              {/* Panoramic Canvas + Synchronized Architectural Hotspots */}
              <div
                style={{
                  transform: `translate3d(${panX}%, ${panY}%, 0) scale(${zoom})`,
                }}
                className={`absolute inset-0 w-full h-full will-change-transform ${
                  dragging ? '' : 'transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]'
                }`}
              >
                <SafeImage
                  src={scene.image}
                  alt={`Panoramic view of ${scene.title} — ${scene.subtitle}`}
                  draggable={false}
                  className={`w-full h-full object-cover transition-[filter] duration-500 ${
                    ambient === 'evening' ? 'tour-surface-evening' : 'tour-surface-day'
                  }`}
                />

                {/* Interactive Hotspots locked in image coordinate space */}
                {scene.hotspots.map((spot) => {
                  const selected = activeHotspot?.id === spot.id;
                  return (
                    <button
                      key={spot.id}
                      type="button"
                      onClick={() => handleHotspotClick(spot)}
                      style={{ left: `${spot.x}%`, top: `${spot.y}%` }}
                      aria-label={`Inspect ${spot.label}`}
                      className={`absolute -translate-x-1/2 -translate-y-1/2 z-10 w-8 h-8 md:w-9 md:h-9 rounded-full flex items-center justify-center border transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-white ${
                        selected
                          ? 'bg-[#C9A96E] text-[#141413] border-[#F8F7F4] scale-110'
                          : 'bg-[#141413]/75 text-[#F8F7F4] border-[#C9A96E]/80 hover:bg-[#C9A96E] hover:text-[#141413]'
                      }`}
                    >
                      <Plus
                        className={`w-4 h-4 transition-transform duration-200 ${
                          selected ? 'rotate-45' : ''
                        }`}
                        strokeWidth={1.75}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Subtle top/bottom gradient scrims for crisp readability */}
              <div
                className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-black/60 to-transparent"
                aria-hidden="true"
              />
              <div
                className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-black/75 to-transparent"
                aria-hidden="true"
              />

              {/* Top-left scene caption */}
              <div className="pointer-events-none absolute top-5 left-5 right-5 flex items-start justify-between gap-4">
                <div>
                  <p className="text-xs text-[#E7D8BC] tracking-[0.04em]">
                    {scene.subtitle} · {scene.areaLabel}
                  </p>
                  <p className="font-serif text-2xl md:text-3xl text-[#F8F7F4] leading-tight mt-0.5">
                    {scene.title}
                  </p>
                </div>

                <div className="hidden sm:flex items-center gap-2 text-xs text-[#F8F7F4]/85 bg-black/45 px-3 py-1.5 backdrop-blur-sm tabular-nums font-mono">
                  <Compass className="w-3.5 h-3.5 text-[#C9A96E]" strokeWidth={1.5} />
                  <span>{headingDeg}°</span>
                  <span aria-hidden="true">·</span>
                  <span>{zoom.toFixed(2)}×</span>
                </div>
              </div>

              {/* Selected Hotspot Detail Callout */}
              {activeHotspot && (
                <div className="absolute bottom-16 left-5 right-5 sm:right-auto sm:max-w-sm z-20 bg-[#141413]/92 backdrop-blur-md border border-[#C9A96E]/50 p-5 text-[#F8F7F4]">
                  <div className="flex items-start justify-between gap-4 mb-2">
                    <h3 className="font-serif text-xl text-[#F8F7F4] font-normal">
                      {activeHotspot.label}
                    </h3>
                    <button
                      type="button"
                      onClick={() => setActiveHotspot(null)}
                      aria-label="Close detail"
                      className="text-[#F8F7F4]/70 hover:text-[#F8F7F4] cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <p className="text-xs text-[#F8F7F4]/80 leading-relaxed mb-3">
                    {activeHotspot.description}
                  </p>
                  {activeHotspot.targetSceneId && (
                    <button
                      type="button"
                      onClick={() => onSelectScene(activeHotspot.targetSceneId!)}
                      className="inline-flex items-center gap-1.5 text-xs text-[#C9A96E] hover:text-[#DFC48E] transition-colors cursor-pointer"
                    >
                      <span>{activeHotspot.actionLabel || 'Enter Next Space'}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              )}

              {/* Bottom Control Bar */}
              <div className="absolute bottom-4 inset-x-5 flex items-center justify-between gap-4 z-20">
                <p className="text-xs text-[#F8F7F4]/75 hidden sm:block">
                  Drag image or press arrow keys to pan · Select markers to inspect features
                </p>

                <div className="flex items-center gap-1 bg-black/60 backdrop-blur-md border border-white/15 p-1 ml-auto">
                  <button
                    type="button"
                    onClick={() => setAutoDrift((v) => !v)}
                    aria-label={autoDrift ? 'Pause slow pan' : 'Start slow pan'}
                    title={autoDrift ? 'Pause slow pan' : 'Auto pan'}
                    className="w-9 h-9 flex items-center justify-center text-[#F8F7F4] hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    {autoDrift ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  </button>
                  <button
                    type="button"
                    onClick={() => handleZoom(-0.2)}
                    aria-label="Zoom out"
                    title="Zoom out"
                    className="w-9 h-9 flex items-center justify-center text-[#F8F7F4] hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleZoom(0.2)}
                    aria-label="Zoom in"
                    title="Zoom in"
                    className="w-9 h-9 flex items-center justify-center text-[#F8F7F4] hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={handleReset}
                    aria-label="Reset camera view"
                    title="Reset view"
                    className="w-9 h-9 flex items-center justify-center text-[#F8F7F4] hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    <RotateCcw className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => void toggleFullscreen()}
                    aria-label={isFullscreen ? 'Exit fullscreen' : 'View fullscreen'}
                    title={isFullscreen ? 'Exit fullscreen' : 'Fullscreen'}
                    className="w-9 h-9 flex items-center justify-center text-[#F8F7F4] hover:bg-white/10 transition-colors cursor-pointer"
                  >
                    {isFullscreen ? (
                      <Minimize2 className="w-4 h-4" />
                    ) : (
                      <Maximize2 className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* Right rail: Active space notes + hotspot directory */}
          <aside className="xl:col-span-3 flex flex-col justify-between border-t xl:border-t-0 xl:border-l border-[#2F2D29] pt-6 xl:pt-0 xl:pl-8">
            <div>
              <p className="text-xs text-[#C9A96E] mb-2">Current Space</p>
              <h3 className="font-serif text-2xl text-[#F8F7F4] font-normal mb-3">
                {scene.title}
              </h3>
              <p className="text-sm text-[#F8F7F4]/72 leading-relaxed mb-8">{scene.description}</p>

              <p className="text-xs text-[#F8F7F4]/55 mb-3">Architectural Points</p>
              <div className="divide-y divide-[#2F2D29] border-t border-b border-[#2F2D29]">
                {scene.hotspots.map((spot) => {
                  const selected = activeHotspot?.id === spot.id;
                  return (
                    <button
                      key={spot.id}
                      type="button"
                      onClick={() => handleHotspotClick(spot)}
                      className={`w-full py-3.5 text-left transition-colors flex items-center justify-between gap-3 cursor-pointer ${
                        selected ? 'text-[#C9A96E]' : 'text-[#F8F7F4]/85 hover:text-[#C9A96E]'
                      }`}
                    >
                      <span className="text-sm">{spot.label}</span>
                      <ArrowRight className="w-3.5 h-3.5 shrink-0 opacity-70" />
                    </button>
                  );
                })}
              </div>
            </div>

            {scene.linkedSuiteId && (
              <div className="pt-8">
                <button
                  type="button"
                  onClick={() => onReserveSuite(scene.linkedSuiteId!)}
                  className="w-full py-3 bg-[#F8F7F4] text-[#141413] text-sm font-medium hover:bg-[#C9A96E] transition-colors cursor-pointer"
                >
                  Reserve {scene.title}
                </button>
              </div>
            )}
          </aside>
        </div>

        {/* 6-Scene Thumbnail Strip */}
        <div className="mt-8 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
          {TOUR_SCENES.map((item) => {
            const isActive = item.id === scene.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectScene(item.id)}
                className={`group text-left transition-all cursor-pointer focus-visible:outline-2 focus-visible:outline-[#C9A96E] ${
                  isActive ? 'opacity-100' : 'opacity-65 hover:opacity-100'
                }`}
              >
                <div
                  className={`relative aspect-[16/10] overflow-hidden mb-2 border transition-colors ${
                    isActive ? 'border-[#C9A96E]' : 'border-[#2F2D29] group-hover:border-[#F8F7F4]/40'
                  }`}
                >
                  <SafeImage
                    src={item.image}
                    alt={item.title}
                    className="w-full h-full object-cover"
                  />
                </div>
                <p
                  className={`text-xs truncate ${
                    isActive ? 'text-[#C9A96E] font-medium' : 'text-[#F8F7F4]/85'
                  }`}
                >
                  {item.title}
                </p>
                <p className="text-[11px] text-[#F8F7F4]/50 truncate">{item.subtitle}</p>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}
