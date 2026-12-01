import { useEffect, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { soundscape } from '../lib/soundscape';
import { playerStore } from '../lib/playerStore';
import { EYE_HEIGHT, R, WALK_MAX, WALK_MIN, type FocusTarget } from '../lib/layout';

/** Written by on-screen buttons, read every frame. */
export interface NavInput {
  forward: number;
  strafe: number;
}

interface Props {
  focus: FocusTarget | null;
  input: React.MutableRefObject<NavInput>;
  reducedMotion: boolean;
  onAngle: (angle: number) => void;
}

const SPEED = 4.2;
const STRAFE_LIMIT = 1.3;
const FOV = 62;
const FOV_FOCUS = 46;
const UP = new THREE.Vector3(0, 1, 0);

const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));

export function HallwayNavigation({ focus, input, reducedMotion, onAngle }: Props) {
  const { camera, gl } = useThree();
  const s = useRef({
    angle: 0.02,
    targetAngle: 0.02,
    offset: 0,
    targetOffset: 0,
    ptrX: 0,
    ptrY: 0,
    dragYaw: 0,
    locked: false,
    keys: new Set<string>(),
    touchId: -1,
    lastX: 0,
    lastY: 0,
    reported: -1,
    ready: false,
    stepDist: 0,
  });
  const look = useRef(new THREE.Vector3());
  const tmp = useRef({
    pos: new THREE.Vector3(),
    dir: new THREE.Vector3(),
    want: new THREE.Vector3(),
  });

  s.current.locked = focus !== null;

  // When an exhibit opens, continue from that point on return.
  useEffect(() => {
    if (focus) {
      s.current.angle = s.current.targetAngle = clamp(focus.angle, WALK_MIN, WALK_MAX);
      s.current.targetOffset = 0;
      s.current.dragYaw = 0;
    }
  }, [focus]);

  useEffect(() => {
    const st = s.current;
    const el = gl.domElement;

    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.target as HTMLElement)?.closest('input,textarea')) return;
      st.keys.add(e.key.toLowerCase());
    };
    const onKeyUp = (e: KeyboardEvent) => st.keys.delete(e.key.toLowerCase());
    const onMove = (e: PointerEvent) => {
      if (e.pointerType === 'touch') return;
      st.ptrX = (e.clientX / window.innerWidth) * 2 - 1;
      st.ptrY = (e.clientY / window.innerHeight) * 2 - 1;
    };
    const onWheel = (e: WheelEvent) => {
      if (st.locked) return;
      e.preventDefault();
      st.targetAngle = clamp(st.targetAngle + e.deltaY * 0.0005, WALK_MIN, WALK_MAX);
    };
    const onDown = (e: PointerEvent) => {
      if (e.pointerType !== 'touch' || st.touchId !== -1) return;
      st.touchId = e.pointerId;
      st.lastX = e.clientX;
      st.lastY = e.clientY;
    };
    const onTouchMove = (e: PointerEvent) => {
      if (e.pointerId !== st.touchId || st.locked) return;
      const dx = e.clientX - st.lastX;
      const dy = e.clientY - st.lastY;
      st.lastX = e.clientX;
      st.lastY = e.clientY;
      st.targetAngle = clamp(st.targetAngle - (dy * 0.006) / (R / 10), WALK_MIN, WALK_MAX);
      st.dragYaw = clamp(st.dragYaw + dx * 0.004, -0.9, 0.9);
    };
    const onUp = (e: PointerEvent) => {
      if (e.pointerId === st.touchId) st.touchId = -1;
    };

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('pointermove', onMove);
    el.addEventListener('wheel', onWheel, { passive: false });
    el.addEventListener('pointerdown', onDown);
    el.addEventListener('pointermove', onTouchMove);
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('pointermove', onMove);
      el.removeEventListener('wheel', onWheel);
      el.removeEventListener('pointerdown', onDown);
      el.removeEventListener('pointermove', onTouchMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
    };
  }, [gl]);

  useFrame(({ clock }, delta) => {
    const st = s.current;
    const dt = Math.min(delta, 0.05);
    const t = clock.elapsedTime;
    const { pos, dir, want } = tmp.current;
    const persp = camera as THREE.PerspectiveCamera;

    const requested = playerStore.takePending();
    if (requested !== null && !st.locked) {
      st.targetAngle = clamp(requested, WALK_MIN, WALK_MAX);
      st.targetOffset = 0;
    }

    if (!st.locked) {
      const k = st.keys;
      const fwd =
        (k.has('w') || k.has('arrowup') ? 1 : 0) -
        (k.has('s') || k.has('arrowdown') ? 1 : 0) +
        input.current.forward;
      const side =
        (k.has('d') || k.has('arrowright') ? 1 : 0) -
        (k.has('a') || k.has('arrowleft') ? 1 : 0) +
        input.current.strafe;
      st.targetAngle = clamp(st.targetAngle + (fwd * dt * SPEED) / R, WALK_MIN, WALK_MAX);
      st.targetOffset = clamp(st.targetOffset + side * dt * 1.6, -STRAFE_LIMIT, STRAFE_LIMIT);
    }

    const damp = 1 - Math.exp(-4 * dt);
    const prevAngle = st.angle;
    const prevOffset = st.offset;
    st.angle += (st.targetAngle - st.angle) * damp;
    st.offset += (st.targetOffset - st.offset) * damp;

    // Footsteps: one every ~0.9 units walked. Silent while an artwork is open.
    if (!st.locked) {
      st.stepDist += Math.abs(st.angle - prevAngle) * R + Math.abs(st.offset - prevOffset);
      if (st.stepDist > 0.9) {
        st.stepDist = 0;
        soundscape.step();
      }
    } else {
      st.stepDist = 0;
    }

    let wantFov = FOV;
    if (focus) {
      pos.set(...focus.position);
      want.set(...focus.lookAt);
      wantFov = FOV_FOCUS;
    } else {
      const moving = Math.abs(st.targetAngle - st.angle) * R > 0.02;
      const bob = moving && !reducedMotion ? Math.sin(t * 8) * 0.018 : 0;
      const r = R + st.offset;
      pos.set(r * Math.sin(st.angle), EYE_HEIGHT + bob, r * Math.cos(st.angle));
      const yaw = -st.ptrX * 0.8 + st.dragYaw;
      const pitch = -st.ptrY * 0.22;
      dir.set(Math.cos(st.angle), 0, -Math.sin(st.angle)).applyAxisAngle(UP, yaw);
      want.copy(pos).addScaledVector(dir, 8);
      want.y += pitch * 8;
    }

    if (!st.ready) {
      camera.position.copy(pos);
      look.current.copy(want);
      st.ready = true;
    }
    camera.position.lerp(pos, 1 - Math.exp(-(focus ? 3 : 9) * dt));
    look.current.lerp(want, 1 - Math.exp(-(focus ? 3.6 : 7) * dt));
    camera.lookAt(look.current);

    if (Math.abs(persp.fov - wantFov) > 0.05) {
      persp.fov += (wantFov - persp.fov) * (1 - Math.exp(-3 * dt));
      persp.updateProjectionMatrix();
    }

    playerStore.setAngle(st.angle);
    if (Math.abs(st.angle - st.reported) > 0.004) {
      st.reported = st.angle;
      onAngle(st.angle);
    }
  });

  return null;
}
