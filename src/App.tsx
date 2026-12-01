import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { FileText, Map as MapIcon, Sparkles } from 'lucide-react';
import { ARTWORKS } from './data/artworks';
import { doorFocus, exhibitFocus, nearestIndex } from './lib/layout';
import { useJournal } from './lib/journal';
import { HallwayScene } from './components/HallwayScene';
import type { NavInput } from './components/HallwayNavigation';
import { ExhibitModal } from './components/ExhibitModal';
import { ApplyPanel } from './components/ApplyPanel';
import { ArchiveInformation } from './components/ArchiveInformation';
import { AmbientAudio, NarratorButton } from './components/AmbientAudio';
import { IntroOverlay } from './components/IntroOverlay';
import { Atmosphere } from './components/Atmosphere';
import { SpookyCursor } from './components/SpookyCursor';
import { FlashlightToggle, loadFlashlight, saveFlashlight } from './components/FlashlightToggle';
import { Haunting, SpooksToggle, loadSpooks, reactToView, saveSpooks } from './components/Haunting';
import { playUiCue, soundscape } from './lib/soundscape';
import { useIdSet } from './lib/idset';
import { FloorPlan } from './components/FloorPlan';
import { ShrineButton, ShrineDrawer } from './components/Shrine';
import type { WingId } from './types';

const reducedMotion =
  typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const NOTE_TOTAL = ARTWORKS.filter((a) => a.artistNote).length;

export default function App() {
  const [entered, setEntered] = useState(false);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [applyOpen, setApplyOpen] = useState(false);
  const [hoveredId, setHoveredId] = useState<string | null>(null);
  const [doorHovered, setDoorHovered] = useState(false);
  const [audioOn, setAudioOn] = useState(false);
  const [spooks, setSpooks] = useState(loadSpooks);
  const [flashlight, setFlashlight] = useState(loadFlashlight);
  const spooksRef = useRef(spooks);
  spooksRef.current = spooks;
  const [wing, setWing] = useState<WingId>('gothic');
  const [note, setNote] = useState<string | null>(null);
  const [guide, setGuide] = useState(() => localStorage.getItem('kunoxok.guide') !== 'off');
  const [shrineOpen, setShrineOpen] = useState(false);
  const [mapOpen, setMapOpen] = useState(() => window.innerWidth >= 768);
  const viewed = useIdSet('kunoxok.viewed.v1');
  const candles = useIdSet('kunoxok.candles.v1');
  const input = useRef<NavInput>({ forward: 0, strafe: 0 });
  const journal = useJournal();

  const focus = useMemo(() => {
    if (applyOpen && entered) return doorFocus();
    if (!selectedId) return null;
    const i = ARTWORKS.findIndex((a) => a.id === selectedId);
    return i >= 0 ? exhibitFocus(ARTWORKS[i], i, ARTWORKS.length) : null;
  }, [selectedId, applyOpen, entered]);

  const toggleFlashlight = useCallback(() => {
    setFlashlight((v) => {
      saveFlashlight(!v);
      return !v;
    });
    playUiCue('toggle');
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLElement && e.target.closest('input,textarea,select')) return;
      if (e.key.toLowerCase() === 'f' && !e.ctrlKey && !e.metaKey && !e.altKey) toggleFlashlight();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [toggleFlashlight]);

  const enter = useCallback((toApply: boolean) => {
    setEntered(true);
    setAudioOn(true);
    // The click that got us here counts as the user gesture browsers require for audio.
    void soundscape.enable().then(() => {
      void soundscape.play('bell', 0.45);
      void soundscape.play('doorOpen', 0.4);
    });
    if (toApply) setApplyOpen(true);
  }, []);
  const openApply = useCallback(() => {
    setSelectedId(null);
    setApplyOpen(true);
    playUiCue('open');
  }, []);
  const select = useCallback(
    (id: string) => {
      setApplyOpen(false);
      setSelectedId(id);
      setNote(null);
      setShrineOpen(false);
      viewed.add(id);
      playUiCue('select');
      if (spooksRef.current) reactToView();
    },
    [viewed.add],
  );
  const close = useCallback(() => {
    setSelectedId(null);
    setApplyOpen(false);
    playUiCue('close');
  }, []);
  const onAngle = useCallback((a: number) => {
    const w = ARTWORKS[nearestIndex(a, ARTWORKS.length)].wing;
    setWing((cur) => (cur === w ? cur : w));
  }, []);
  const onSecret = useCallback(
    (id: string) => {
      const a = ARTWORKS.find((x) => x.id === id);
      if (!a?.artistNote) return;
      journal.add(id);
      setNote(a.artistNote);
    },
    [journal],
  );

  const selected = ARTWORKS.find((a) => a.id === selectedId) ?? null;
  const panelOpen = Boolean(selected) || applyOpen;

  return (
    <div className="fixed inset-0 bg-void">
      <HallwayScene
        focus={focus}
        hoveredId={hoveredId}
        doorHovered={doorHovered}
        flashlight={flashlight}
        guide={guide}
        viewed={viewed.ids}
        foundSecrets={journal.found}
        input={input}
        reducedMotion={reducedMotion}
        onHover={setHoveredId}
        onDoorHover={setDoorHovered}
        onSelect={select}
        onDoor={openApply}
        onSecret={onSecret}
        onAngle={onAngle}
      />

      {/* cinematic letterbox while a work is open */}
      <motion.div
        className="pointer-events-none fixed inset-x-0 top-0 z-10 bg-black"
        animate={{ height: panelOpen ? '6vh' : 0 }}
        transition={{ duration: 0.8 }}
      />
      <motion.div
        className="pointer-events-none fixed inset-x-0 bottom-0 z-10 bg-black"
        animate={{ height: panelOpen ? '6vh' : 0 }}
        transition={{ duration: 0.8 }}
      />
      <div className="pointer-events-none fixed inset-0 z-10 bg-[radial-gradient(ellipse_at_center,transparent_50%,rgba(0,0,0,0.55)_100%)]" />
      <Atmosphere lantern={entered && !panelOpen && !flashlight} />
      <SpookyCursor />
      <Haunting
        enabled={spooks}
        entered={entered}
        panelOpen={panelOpen || shrineOpen || Boolean(note)}
        audioOn={audioOn}
        reducedMotion={reducedMotion}
      />

      {entered && (
        <>
          <ArchiveInformation
            wing={wing}
            secretsFound={journal.found.length}
            secretsTotal={NOTE_TOTAL}
            hidden={panelOpen}
            input={input}
            onSelect={select}
          />
          <div className="fixed right-4 top-4 z-20 flex gap-2 sm:right-6 sm:top-6">
            <button
              type="button"
              onClick={openApply}
              className="brass-plate flex h-10 items-center px-6 font-label text-[10px] font-semibold tracking-[0.1em] sm:px-7 sm:text-[11px] sm:tracking-[0.2em]"
            >
              EXHIBIT YOUR WORK
            </button>
            <AmbientAudio
              enabled={audioOn}
              onToggle={() => setAudioOn((v) => !v)}
              exhibit={selected}
              wing={wing}
            />
          </div>
          <div className="fixed right-4 top-[4.25rem] z-20 flex flex-col gap-2 sm:right-6 sm:top-[4.75rem]">
            <ShrineButton
              count={candles.ids.length}
              onOpen={() => {
                setShrineOpen(true);
                playUiCue('open');
              }}
            />
            <button
              type="button"
              onClick={() => {
                setMapOpen((v) => !v);
                playUiCue('toggle');
              }}
              aria-pressed={mapOpen}
              aria-label={mapOpen ? 'Hide the floor plan' : 'Show the floor plan'}
              title="Floor plan"
              className="brass-knob"
            >
              <MapIcon size={18} />
            </button>
            <button
              type="button"
              onClick={() => {
                setGuide((v) => {
                  playUiCue('toggle');
                  localStorage.setItem('kunoxok.guide', v ? 'off' : 'on');
                  return !v;
                });
              }}
              aria-pressed={guide}
              aria-label={guide ? 'Hide the spirit guide' : 'Show the spirit guide'}
              title="Spirit guide: leads you to works you have not seen"
              className="brass-knob"
            >
              <Sparkles size={18} />
            </button>
            <FlashlightToggle on={flashlight} onToggle={toggleFlashlight} />
            <SpooksToggle
              on={spooks}
              onToggle={() => {
                setSpooks((v) => {
                  playUiCue('toggle');
                  saveSpooks(!v);
                  return !v;
                });
              }}
            />
            <NarratorButton />
          </div>
          {mapOpen && !panelOpen && !shrineOpen && (
            <div className="fixed right-16 top-[4.25rem] z-20 w-[8.75rem] sm:right-[4.5rem] sm:top-[4.75rem]">
              <FloorPlan viewed={viewed.ids} candles={candles.ids} />
            </div>
          )}
        </>
      )}

      <AnimatePresence>
        {selected && (
          <ExhibitModal
            key="exhibit"
            exhibitId={selected.id}
            onClose={close}
            onNavigate={select}
            lit={candles.ids.includes(selected.id)}
            onToggleCandle={() => {
              candles.toggle(selected.id);
              playUiCue('toggle');
            }}
          />
        )}
        {applyOpen && <ApplyPanel key="apply" onClose={close} />}
        {shrineOpen && (
          <ShrineDrawer
            key="shrine"
            candles={candles.ids}
            onClose={() => {
              setShrineOpen(false);
              playUiCue('close');
            }}
            onOpenWork={select}
            onSnuff={(id) => {
              candles.remove(id);
              playUiCue('snuff');
            }}
          />
        )}
      </AnimatePresence>

      <AnimatePresence>
        {note && (
          <motion.div
            role="status"
            className="fixed left-1/2 top-20 z-40 w-[min(90vw,26rem)] drop-shadow-[0_12px_18px_rgba(0,0,0,0.8)]"
            initial={{ opacity: 0, x: '-50%', y: -10, rotate: -3 }}
            animate={{ opacity: 1, x: '-50%', y: 0, rotate: -1 }}
            exit={{ opacity: 0, x: '-50%', y: 8 }}
          >
            <div className="parchment px-6 py-5">
              <p className="flex items-center gap-2 font-label text-[11px] font-semibold tracking-[0.25em] text-[#6b2a1e]">
                <FileText size={14} /> ARTIST&rsquo;S NOTE
              </p>
              <p className="mt-2 font-display text-xl italic leading-snug">{note}</p>
              <button
                type="button"
                onClick={() => {
                  setNote(null);
                  playUiCue('close');
                }}
                className="mt-3 font-label text-[11px] font-semibold tracking-widest text-[#5a3a1a] underline decoration-[#5a3a1a]/40 underline-offset-4 hover:text-[#2a1d12] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#2a1d12]"
              >
                CLOSE
              </button>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      <AnimatePresence>
        {!entered && (
          <IntroOverlay key="intro" onExplore={() => enter(false)} onExhibit={() => enter(true)} />
        )}
      </AnimatePresence>
    </div>
  );
}
