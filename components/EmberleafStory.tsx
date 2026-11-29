'use client';

import React, { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Lenis from 'lenis';
import {
  ASSET_URLS,
  EASE_OUT_FIGMA,
  INGREDIENT_IDS,
  IngredientId,
  LABEL_TEXT,
  SceneMetrics,
  SceneState,
  SPRITES,
  SpriteBox,
  buildScene,
  clamp,
  lerp,
  spriteStyle,
} from '@/lib/emberleaf-data';
import { applyFunnelKey, applyWhiteKey, loadImage } from '@/lib/canvas-keys';

const NAV_ITEMS = [
  { label: 'BLENDS', targetState: 3 },
  { label: 'HARVESTS', targetState: 1 },
  { label: 'SHOPPING', targetState: 7 },
  { label: 'STORES', targetState: 7 },
] as const;

export default function EmberleafStory() {
  const [ready, setReady] = useState(false);

  // Refs for DOM layers updated directly at 60/120fps without React re-renders
  const trackRef = useRef<HTMLDivElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const bgFieldRef = useRef<HTMLDivElement>(null);
  const bgProdRef = useRef<HTMLDivElement>(null);
  const headlineRef = useRef<HTMLHeadingElement>(null);
  const headlineInnerRef = useRef<HTMLSpanElement>(null);
  const blendsRef = useRef<HTMLDivElement>(null);
  const markRef = useRef<HTMLDivElement>(null);
  const dunesRef = useRef<HTMLCanvasElement>(null);
  const flLRef = useRef<HTMLCanvasElement>(null);
  const flRRef = useRef<HTMLCanvasElement>(null);
  const funnelWrapRef = useRef<HTMLDivElement>(null);
  const funnelCanvasRef = useRef<HTMLCanvasElement>(null);
  const dropRef = useRef<HTMLDivElement>(null);

  const ingrRefs = useRef<Record<IngredientId, HTMLDivElement | null>>({
    i_rose: null,
    i_tea: null,
    i_peel: null,
    i_cassia: null,
    i_amber: null,
    i_card: null,
  });

  const labelRefs = useRef<Record<IngredientId, HTMLDivElement | null>>({
    i_rose: null,
    i_tea: null,
    i_peel: null,
    i_cassia: null,
    i_amber: null,
    i_card: null,
  });

  const tinRefs = useRef<Record<'tin_l' | 'tin_m' | 'tin_r', HTMLDivElement | null>>({
    tin_l: null,
    tin_m: null,
    tin_r: null,
  });

  const lidRefs = useRef<Record<'lid_l' | 'lid_m' | 'lid_r', HTMLDivElement | null>>({
    lid_l: null,
    lid_m: null,
    lid_r: null,
  });

  const plinthRefs = useRef<Record<'p_l' | 'p_m' | 'p_r', HTMLDivElement | null>>({
    p_l: null,
    p_m: null,
    p_r: null,
  });

  // Mutable runtime state for rAF / scroll / resize
  const metricsRef = useRef<SceneMetrics | null>(null);
  const stepPxRef = useRef<number>(900);
  const lastWidthRef = useRef<number>(0);
  const progressRef = useRef<number>(0);
  const lenisRef = useRef<Lenis | null>(null);
  const reducedRef = useRef<boolean>(false);
  const keyTargetRef = useRef<number | null>(null);

  const scrollToState = (targetState: number, durationSec?: number) => {
    const stepPx = stepPxRef.current;
    const clampedTarget = clamp(targetState, 0, 7);
    const targetY = clampedTarget * stepPx;

    if (reducedRef.current || !lenisRef.current) {
      window.scrollTo(0, targetY);
      return;
    }

    const curP = clamp(lenisRef.current.scroll / stepPx, 0, 7);
    const dist = Math.abs(clampedTarget - curP);
    const dur =
      durationSec !== undefined
        ? durationSec
        : Math.min(1.6, Math.max(0.35, dist * 1.0));

    keyTargetRef.current = clampedTarget;
    lenisRef.current.scrollTo(targetY, {
      duration: dur,
      easing: EASE_OUT_FIGMA,
      onComplete: () => {
        if (keyTargetRef.current === clampedTarget) {
          keyTargetRef.current = null;
        }
      },
    });
  };

  useEffect(() => {
    if (typeof window === 'undefined') return;

    window.history.scrollRestoration = 'manual';
    window.scrollTo(0, 0);

    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    const isReduced = mediaQuery.matches;
    reducedRef.current = isReduced;

    const applySpriteTransform = (
      el: HTMLDivElement | null,
      box: SpriteBox,
      u: number,
      x: number,
      y: number,
      w: number,
      r: number,
      o: number
    ) => {
      if (!el) return;
      const baseW = 400 * u;
      const baseH = baseW * (box.h / box.w);
      const scale = w / baseW;
      const sx = box.mirror ? -scale : scale;
      el.style.transform = `translate3d(${x - baseW / 2}px, ${y - baseH / 2}px, 0) rotate(${r}deg) scale(${sx}, ${scale})`;
      el.style.opacity = String(o);
    };

    const applyStaticLayout = (m: SceneMetrics) => {
      const { u, navStyle, typeSizes } = m;

      if (navRef.current) {
        navRef.current.style.paddingLeft = `${navStyle.paddingLeft}px`;
        navRef.current.style.paddingRight = `${navStyle.paddingRight}px`;
        navRef.current.style.paddingTop = `${navStyle.paddingTop}px`;
        const brandEl = navRef.current.querySelector<HTMLElement>('.ember-nav-brand');
        if (brandEl) brandEl.style.fontSize = `${navStyle.brandSize}px`;
        const linksEl = navRef.current.querySelector<HTMLElement>('.ember-nav-links');
        if (linksEl) {
          linksEl.style.gap = `${navStyle.linkGap}px`;
          linksEl.querySelectorAll<HTMLElement>('a').forEach((a) => {
            a.style.fontSize = `${navStyle.linkSize}px`;
          });
        }
      }

      if (headlineRef.current) {
        headlineRef.current.style.fontSize = `${typeSizes.headline}px`;
      }
      if (blendsRef.current) {
        blendsRef.current.style.fontSize = `${typeSizes.blends}px`;
      }
      if (markRef.current) {
        markRef.current.style.fontSize = `${typeSizes.mark}px`;
      }

      for (const id of INGREDIENT_IDS) {
        const lbl = labelRefs.current[id];
        if (lbl) lbl.style.fontSize = `${typeSizes.label}px`;

        const ingrEl = ingrRefs.current[id];
        if (ingrEl) {
          Object.assign(ingrEl.style, spriteStyle(SPRITES[id], u));
        }
      }

      if (dropRef.current) {
        Object.assign(dropRef.current.style, spriteStyle(SPRITES.drop, u));
      }

      (['tin_l', 'tin_m', 'tin_r'] as const).forEach((id) => {
        const el = tinRefs.current[id];
        if (el) Object.assign(el.style, spriteStyle(SPRITES[id], u));
      });
      (['lid_l', 'lid_m', 'lid_r'] as const).forEach((id) => {
        const el = lidRefs.current[id];
        if (el) Object.assign(el.style, spriteStyle(SPRITES[id], u));
      });
      (['p_l', 'p_m', 'p_r'] as const).forEach((id) => {
        const el = plinthRefs.current[id];
        if (el) Object.assign(el.style, spriteStyle(SPRITES[id], u));
      });

      if (dunesRef.current) {
        dunesRef.current.style.width = `${m.dunesW}px`;
        dunesRef.current.style.height = `${m.dunesH}px`;
        dunesRef.current.style.marginLeft = `${-m.dunesW / 2}px`;
      }

      if (flLRef.current) {
        flLRef.current.style.width = `${m.flW}px`;
        flLRef.current.style.height = `${m.flLH}px`;
      }
      if (flRRef.current) {
        flRRef.current.style.width = `${m.flW}px`;
        flRRef.current.style.height = `${m.flRH}px`;
      }

      if (funnelWrapRef.current) {
        funnelWrapRef.current.style.width = `${m.funW * u}px`;
        funnelWrapRef.current.style.height = `${m.funH * u}px`;
      }
    };

    const renderFrame = (p: number) => {
      const m = metricsRef.current;
      if (!m) return;

      const clampedP = clamp(p, 0, 7);
      progressRef.current = clampedP;

      const idx = Math.min(6, Math.floor(clampedP));
      const t = clampedP - idx;
      const A: SceneState = m.states[idx];
      const B: SceneState = m.states[idx + 1];
      const { u } = m;

      if (bgFieldRef.current) {
        bgFieldRef.current.style.opacity = String(lerp(A.bgFieldO, B.bgFieldO, t));
      }
      if (bgProdRef.current) {
        bgProdRef.current.style.opacity = String(lerp(A.bgProdO, B.bgProdO, t));
      }

      if (headlineRef.current) {
        const hx = lerp(A.headline.x, B.headline.x, t);
        const hy = lerp(A.headline.y, B.headline.y, t);
        const ho = lerp(A.headline.o, B.headline.o, t);
        headlineRef.current.style.transform = `translate3d(${hx}px, ${hy}px, 0)`;
        headlineRef.current.style.opacity = String(ho);
      }

      if (dunesRef.current) {
        const dy = lerp(A.dunesY, B.dunesY, t);
        dunesRef.current.style.transform = `translate3d(0, ${dy}px, 0)`;
      }

      if (flLRef.current) {
        const ly = lerp(A.flLY, B.flLY, t);
        flLRef.current.style.transform = `translate3d(${m.flLX}px, ${ly}px, 0)`;
      }

      if (flRRef.current) {
        const ry = lerp(A.flRY, B.flRY, t);
        flRRef.current.style.transform = `translate3d(${m.flRX}px, ${ry}px, 0)`;
      }

      if (blendsRef.current) {
        const bx = lerp(A.blends.x, B.blends.x, t);
        const by = lerp(A.blends.y, B.blends.y, t);
        const bo = lerp(A.blends.o, B.blends.o, t);
        blendsRef.current.style.transform = `translate3d(${bx}px, ${by}px, 0) translate(-50%, -50%)`;
        blendsRef.current.style.opacity = String(bo);
      }

      if (markRef.current) {
        const mx = lerp(A.mark.x, B.mark.x, t);
        const my = lerp(A.mark.y, B.mark.y, t);
        const mo = lerp(A.mark.o, B.mark.o, t);
        markRef.current.style.transform = `translate3d(${mx}px, ${my}px, 0) translate(-50%, -50%)`;
        markRef.current.style.opacity = String(mo);
      }

      if (funnelWrapRef.current) {
        const fx = lerp(A.funnel.x, B.funnel.x, t);
        const fy = lerp(A.funnel.y, B.funnel.y, t);
        funnelWrapRef.current.style.transform = `translate3d(${fx}px, ${fy}px, 0)`;
      }

      for (const id of INGREDIENT_IDS) {
        const ia = A.ingr[id];
        const ib = B.ingr[id];
        applySpriteTransform(
          ingrRefs.current[id],
          SPRITES[id],
          u,
          lerp(ia.x, ib.x, t),
          lerp(ia.y, ib.y, t),
          lerp(ia.w, ib.w, t),
          lerp(ia.r, ib.r, t),
          lerp(ia.o, ib.o, t)
        );

        const la = A.labels[id];
        const lb = B.labels[id];
        const lblEl = labelRefs.current[id];
        if (lblEl) {
          lblEl.style.transform = `translate3d(${lerp(la.x, lb.x, t)}px, ${lerp(la.y, lb.y, t)}px, 0) translate(-50%, -50%)`;
          lblEl.style.opacity = String(lerp(la.o, lb.o, t));
        }
      }

      applySpriteTransform(
        dropRef.current,
        SPRITES.drop,
        u,
        lerp(A.drop.x, B.drop.x, t),
        lerp(A.drop.y, B.drop.y, t),
        lerp(A.drop.w, B.drop.w, t),
        lerp(A.drop.r, B.drop.r, t),
        lerp(A.drop.o, B.drop.o, t)
      );

      (['tin_l', 'tin_m', 'tin_r'] as const).forEach((id) => {
        const ta = A.tins[id];
        const tb = B.tins[id];
        applySpriteTransform(
          tinRefs.current[id],
          SPRITES[id],
          u,
          lerp(ta.x, tb.x, t),
          lerp(ta.y, tb.y, t),
          lerp(ta.w, tb.w, t),
          lerp(ta.r, tb.r, t),
          lerp(ta.o, tb.o, t)
        );
      });

      (['lid_l', 'lid_m', 'lid_r'] as const).forEach((id) => {
        const la = A.lids[id];
        const lb = B.lids[id];
        applySpriteTransform(
          lidRefs.current[id],
          SPRITES[id],
          u,
          lerp(la.x, lb.x, t),
          lerp(la.y, lb.y, t),
          lerp(la.w, lb.w, t),
          lerp(la.r, lb.r, t),
          lerp(la.o, lb.o, t)
        );
      });

      (['p_l', 'p_m', 'p_r'] as const).forEach((id) => {
        const pa = A.plinths[id];
        const pb = B.plinths[id];
        applySpriteTransform(
          plinthRefs.current[id],
          SPRITES[id],
          u,
          lerp(pa.x, pb.x, t),
          lerp(pa.y, pb.y, t),
          lerp(pa.w, pb.w, t),
          lerp(pa.r, pb.r, t),
          lerp(pa.o, pb.o, t)
        );
      });
    };

    const rebuildScene = (preserveProgress: boolean) => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const savedP = preserveProgress ? progressRef.current : 0;

      if (!preserveProgress || vw !== lastWidthRef.current) {
        lastWidthRef.current = vw;
        stepPxRef.current = Math.max(320, vh);
      }

      if (trackRef.current) {
        trackRef.current.style.height = `${7 * stepPxRef.current + vh}px`;
      }

      // First pass to apply nav sizing before measuring navBottomPx
      const preMetrics = buildScene(vw, vh, 60);
      applyStaticLayout(preMetrics);
      const navBottomPx = navRef.current
        ? navRef.current.getBoundingClientRect().bottom
        : 60;

      const finalMetrics = buildScene(vw, vh, navBottomPx);
      metricsRef.current = finalMetrics;
      applyStaticLayout(finalMetrics);

      if (preserveProgress) {
        const targetY = clamp(savedP, 0, 7) * stepPxRef.current;
        if (lenisRef.current) {
          lenisRef.current.resize();
          lenisRef.current.scrollTo(targetY, { immediate: true, force: true });
        } else {
          window.scrollTo(0, targetY);
        }
        renderFrame(savedP);
      } else {
        renderFrame(0);
      }
    };

    rebuildScene(false);

    // Asset loading + canvas keying + fonts ready with 2.5s failsafe
    let cancelled = false;
    const failsafeTimer = window.setTimeout(() => {
      if (!cancelled) setReady(true);
    }, 2500);

    const loadAll = async () => {
      try {
        const [dunesImg, flowersImg, ingrImg, tinsImg, funnelImg] = await Promise.all([
          loadImage(ASSET_URLS.dunes),
          loadImage(ASSET_URLS.flowers),
          loadImage(ASSET_URLS.ingr),
          loadImage(ASSET_URLS.tins),
          loadImage(ASSET_URLS.funnel),
        ]);

        if (cancelled) return;

        // Decode sprite sheets so they're warm in memory
        await Promise.allSettled([ingrImg.decode?.(), tinsImg.decode?.()]);

        if (dunesRef.current) {
          applyWhiteKey(dunesImg, dunesRef.current);
        }

        const fScale = flowersImg.naturalWidth / 2048;
        if (flLRef.current) {
          applyWhiteKey(flowersImg, flLRef.current, {
            x: 0,
            y: Math.round(314 * fScale),
            w: Math.round(579 * fScale),
            h: Math.round(838 * fScale),
          });
        }
        if (flRRef.current) {
          applyWhiteKey(flowersImg, flRRef.current, {
            x: Math.round(1431 * fScale),
            y: Math.round(363 * fScale),
            w: Math.round(617 * fScale),
            h: Math.round(789 * fScale),
          });
        }

        if (funnelCanvasRef.current) {
          applyFunnelKey(funnelImg, funnelCanvasRef.current);
        }

        await document.fonts.ready;
      } catch {
        // Failsafe ensures page still reveals cleanly if an asset stalls
      } finally {
        if (!cancelled) {
          window.clearTimeout(failsafeTimer);
          rebuildScene(progressRef.current > 0);
          setReady(true);
        }
      }
    };

    void loadAll();

    // Lenis & Scroll/Settle engine
    let lenis: Lenis | null = null;
    let rafId = 0;
    let settleTimer: number | null = null;
    let isSettling = false;
    let touchActive = false;
    let lastDir: 1 | -1 | 0 = 1;
    let lastWheelAt = 0;
    let lastScrollY = window.scrollY;

    const clearSettleTimer = () => {
      if (settleTimer !== null) {
        window.clearTimeout(settleTimer);
        settleTimer = null;
      }
    };

    const pickTargetState = (p: number, dir: 1 | -1 | 0): number => {
      if (p <= 0) return 0;
      if (p >= 7) return 7;
      const i = Math.floor(p);
      const frac = p - i;
      if (dir > 0) {
        return frac > 0.12 ? Math.min(7, i + 1) : i;
      }
      if (dir < 0) {
        return frac < 0.88 ? i : Math.min(7, i + 1);
      }
      return Math.round(p);
    };

    const runSettle = () => {
      settleTimer = null;
      if (touchActive) return;

      const stepPx = stepPxRef.current;
      const curScroll = lenis ? lenis.scroll : window.scrollY;
      const p = clamp(curScroll / stepPx, 0, 7);
      const dir = (lenis && lenis.direction !== 0 ? lenis.direction : lastDir) as 1 | -1 | 0;
      const targetState = pickTargetState(p, dir);
      const targetY = targetState * stepPx;

      if (Math.abs(targetY - curScroll) < 0.75) return;

      if (reducedRef.current || !lenis) {
        window.scrollTo(0, targetY);
        return;
      }

      const remainingFraction = Math.abs(targetState - p);
      const duration = Math.max(0.25, remainingFraction * 1.0);
      isSettling = true;
      lenis.scrollTo(targetY, {
        duration,
        easing: EASE_OUT_FIGMA,
        onComplete: () => {
          isSettling = false;
        },
      });
    };

    const scheduleSettle = () => {
      clearSettleTimer();
      settleTimer = window.setTimeout(runSettle, 140);
    };

    if (!isReduced) {
      lenis = new Lenis({
        lerp: 0.1,
        smoothWheel: true,
        syncTouch: false,
      });
      lenisRef.current = lenis;

      lenis.on('scroll', (instance: Lenis) => {
        const p = instance.scroll / stepPxRef.current;
        renderFrame(p);
        if (instance.direction !== 0) {
          lastDir = instance.direction;
        }
        // If native/scrollbar/momentum scrolling (not wheel within 140ms, not programmatic settle)
        if (!isSettling && !touchActive && performance.now() - lastWheelAt > 140) {
          scheduleSettle();
        }
      });

      const tick = (now: number) => {
        lenis?.raf(now);
        rafId = window.requestAnimationFrame(tick);
      };
      rafId = window.requestAnimationFrame(tick);
    }

    const onWheel = (e: WheelEvent) => {
      if (reducedRef.current) return;
      lastWheelAt = performance.now();
      if (e.deltaY > 0) lastDir = 1;
      else if (e.deltaY < 0) lastDir = -1;

      if (isSettling) {
        isSettling = false;
      }
      keyTargetRef.current = null;
      scheduleSettle();
    };

    const onTouchStart = () => {
      touchActive = true;
      clearSettleTimer();
      keyTargetRef.current = null;
      if (isSettling && lenis) {
        isSettling = false;
        lenis.stop();
        lenis.start();
      }
    };

    const onTouchEnd = () => {
      touchActive = false;
      scheduleSettle();
    };

    const onNativeScroll = () => {
      const curY = window.scrollY;
      const dy = curY - lastScrollY;
      if (dy > 0) lastDir = 1;
      else if (dy < 0) lastDir = -1;
      lastScrollY = curY;

      if (reducedRef.current || !lenis) {
        renderFrame(curY / stepPxRef.current);
        if (!touchActive) {
          scheduleSettle();
        }
      } else if (!isSettling && !touchActive && performance.now() - lastWheelAt > 140) {
        scheduleSettle();
      }
    };

    const onKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement | null)?.tagName;
      if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return;

      const stepPx = stepPxRef.current;
      const curScroll = lenis ? lenis.scroll : window.scrollY;
      const curP = clamp(curScroll / stepPx, 0, 7);
      const baseState =
        keyTargetRef.current !== null ? keyTargetRef.current : Math.round(curP);

      let nextState: number | null = null;
      if (e.key === 'ArrowDown' || e.key === 'PageDown' || e.key === ' ') {
        nextState = Math.min(7, baseState + 1);
      } else if (e.key === 'ArrowUp' || e.key === 'PageUp') {
        nextState = Math.max(0, baseState - 1);
      } else if (e.key === 'Home') {
        nextState = 0;
      } else if (e.key === 'End') {
        nextState = 7;
      }

      if (nextState !== null) {
        e.preventDefault();
        clearSettleTimer();
        isSettling = false;
        scrollToState(nextState);
      }
    };

    const onResize = () => {
      rebuildScene(true);
    };

    const onMotionChange = (ev: MediaQueryListEvent) => {
      reducedRef.current = ev.matches;
    };

    window.addEventListener('wheel', onWheel, { passive: true });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    window.addEventListener('touchcancel', onTouchEnd, { passive: true });
    window.addEventListener('scroll', onNativeScroll, { passive: true });
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    mediaQuery.addEventListener('change', onMotionChange);

    return () => {
      cancelled = true;
      window.clearTimeout(failsafeTimer);
      clearSettleTimer();
      if (rafId) window.cancelAnimationFrame(rafId);
      if (lenis) {
        lenis.destroy();
        lenisRef.current = null;
      }
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
      window.removeEventListener('touchcancel', onTouchEnd);
      window.removeEventListener('scroll', onNativeScroll);
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
      mediaQuery.removeEventListener('change', onMotionChange);
    };
  }, []);

  return (
    <>
      <div id="track" ref={trackRef} style={{ width: '1px', pointerEvents: 'none' }} />

      <nav
        ref={navRef}
        className={`ember-nav ${ready ? 'ember-nav--ready' : 'ember-nav--hidden'}`}
        aria-label="Primary"
      >
        <Link
          href="/"
          className="ember-nav-brand"
          onClick={(e) => {
            e.preventDefault();
            scrollToState(0);
          }}
        >
          Emberleaf
        </Link>
        <ul className="ember-nav-links">
          {NAV_ITEMS.map((item) => (
            <li key={item.label}>
              <Link
                href="/"
                onClick={(e) => {
                  e.preventDefault();
                  scrollToState(item.targetState);
                }}
              >
                {item.label}
              </Link>
            </li>
          ))}
        </ul>
      </nav>

      <main id="stage" className="ember-stage">
        <div
          id="bgSky"
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 0,
            background: 'linear-gradient(180deg, #fbeee3 0%, #f8e2d1 45%, #f0c9ae 100%)',
          }}
        />
        <div
          id="bgField"
          ref={bgFieldRef}
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 1,
            background: 'var(--field)',
            opacity: 0,
            willChange: 'opacity',
          }}
        />
        <div
          id="bgProd"
          ref={bgProdRef}
          style={{
            position: 'absolute',
            inset: 0,
            zIndex: 2,
            background: 'var(--prod)',
            opacity: 0,
            willChange: 'opacity',
          }}
        />

        {/* z 3: Headline, BLENDS, Emberleaf wordmark */}
        <h1
          id="headline"
          ref={headlineRef}
          className="ember-layer"
          style={{
            zIndex: 3,
            margin: 0,
            fontWeight: 400,
            color: 'var(--head)',
            lineHeight: 0.86,
            letterSpacing: '0.01em',
            opacity: 0.92,
            transformOrigin: '0 0',
          }}
        >
          <span
            ref={headlineInnerRef}
            className={ready ? 'ember-headline-inner--ready' : 'ember-headline-inner--hidden'}
          >
            <span style={{ display: 'block' }}>TASTE</span>
            <span style={{ display: 'block' }}>AUTUMN</span>
          </span>
        </h1>

        <div
          id="blends"
          ref={blendsRef}
          className="ember-layer"
          style={{
            zIndex: 3,
            color: 'var(--white)',
            lineHeight: 1,
            whiteSpace: 'nowrap',
            textAlign: 'center',
            opacity: 0,
          }}
        >
          BLENDS
        </div>

        <div
          id="mark"
          ref={markRef}
          className="ember-layer"
          style={{
            zIndex: 3,
            color: 'var(--ink)',
            lineHeight: 1,
            whiteSpace: 'nowrap',
            textAlign: 'center',
            opacity: 0,
          }}
        >
          Emberleaf
        </div>

        {/* z 4: Autumn tea dunes */}
        <canvas
          id="dunes"
          ref={dunesRef}
          style={{
            position: 'absolute',
            top: 0,
            left: '50%',
            zIndex: 4,
            willChange: 'transform, opacity',
          }}
        />

        {/* z 5: Six ingredient sprites + labels */}
        {INGREDIENT_IDS.map((id) => (
          <div
            key={id}
            id={id}
            ref={(el) => {
              ingrRefs.current[id] = el;
            }}
            className="ember-layer"
            style={{ zIndex: 5 }}
          />
        ))}

        {INGREDIENT_IDS.map((id) => {
          const labelId = `t_${id.slice(2)}`;
          return (
            <div
              key={labelId}
              id={labelId}
              ref={(el) => {
                labelRefs.current[id] = el;
              }}
              className="ember-layer"
              style={{
                zIndex: 5,
                color: 'var(--ink)',
                letterSpacing: '0.06em',
                whiteSpace: 'nowrap',
                lineHeight: 1,
                opacity: 0,
              }}
            >
              {LABEL_TEXT[id]}
            </div>
          );
        })}

        {/* z 6: Amber drop */}
        <div id="drop" ref={dropRef} className="ember-layer" style={{ zIndex: 6, opacity: 0 }} />

        {/* z 7: Glass funnel */}
        <div id="funnel" ref={funnelWrapRef} className="ember-layer" style={{ zIndex: 7 }}>
          <canvas
            ref={funnelCanvasRef}
            style={{ width: '100%', height: '100%', display: 'block' }}
          />
        </div>

        {/* z 8: Side travertine plinths */}
        <div
          id="p_l"
          ref={(el) => {
            plinthRefs.current.p_l = el;
          }}
          className="ember-layer"
          style={{ zIndex: 8 }}
        />
        <div
          id="p_r"
          ref={(el) => {
            plinthRefs.current.p_r = el;
          }}
          className="ember-layer"
          style={{ zIndex: 8 }}
        />

        {/* z 9: Side tins and lids */}
        <div
          id="tin_l"
          ref={(el) => {
            tinRefs.current.tin_l = el;
          }}
          className="ember-layer"
          style={{ zIndex: 9 }}
        />
        <div
          id="tin_r"
          ref={(el) => {
            tinRefs.current.tin_r = el;
          }}
          className="ember-layer"
          style={{ zIndex: 9 }}
        />
        <div
          id="lid_l"
          ref={(el) => {
            lidRefs.current.lid_l = el;
          }}
          className="ember-layer"
          style={{ zIndex: 9 }}
        />
        <div
          id="lid_r"
          ref={(el) => {
            lidRefs.current.lid_r = el;
          }}
          className="ember-layer"
          style={{ zIndex: 9 }}
        />

        {/* z 10: Middle short plinth */}
        <div
          id="p_m"
          ref={(el) => {
            plinthRefs.current.p_m = el;
          }}
          className="ember-layer"
          style={{ zIndex: 10 }}
        />

        {/* z 11: Middle tin and lid */}
        <div
          id="tin_m"
          ref={(el) => {
            tinRefs.current.tin_m = el;
          }}
          className="ember-layer"
          style={{ zIndex: 11 }}
        />
        <div
          id="lid_m"
          ref={(el) => {
            lidRefs.current.lid_m = el;
          }}
          className="ember-layer"
          style={{ zIndex: 11 }}
        />

        {/* z 12: Marigold bottom corners */}
        <canvas
          id="fl_l"
          ref={flLRef}
          className="ember-layer"
          style={{ zIndex: 12 }}
        />
        <canvas
          id="fl_r"
          ref={flRRef}
          className="ember-layer"
          style={{ zIndex: 12 }}
        />
      </main>
    </>
  );
}
