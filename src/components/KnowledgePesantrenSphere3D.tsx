import React, { useEffect, useRef, useState } from "react";
import { BookOpen, Building2, Send, Sparkles, X } from "lucide-react";
import { useUkhuwwah } from "../context/UkhuwwahContext";
import {
  projectNodes,
  type ProjectedSphereNode,
} from "../domain/sphere3DEngine";
import type { KitabEntry, PesantrenNode } from "../types/ukhuwwah";
import { PesantrenLogoBadge } from "./ModalsAndSheets";

interface Props {
  onSelectKitab: (kitab: KitabEntry) => void;
  onSelectPondok: (pondok: PesantrenNode) => void;
  onOpenFullAi: () => void;
  embeddedInAiScreen?: boolean;
  headerContent?: React.ReactNode;
  headerActions?: React.ReactNode;
  canvasOverlay?: React.ReactNode;
}

const AMBIENT_PARTICLES = Array.from({ length: 28 }, (_, i) => {
  const phi = Math.acos(1 - (2 * (i + 0.5)) / 28);
  const theta = Math.PI * (1 + Math.sqrt(5)) * i;
  const rScale = 1.08 + ((i * 7) % 5) * 0.06;
  return {
    x: Math.sin(phi) * Math.cos(theta) * rScale,
    y: Math.cos(phi) * rScale,
    z: Math.sin(phi) * Math.sin(theta) * rScale,
    size: i % 3 === 0 ? 1.8 : 1.15,
    isAccent: i % 4 === 0,
  };
});

function hexToRgba(hex: string, alpha: number): string {
  const clean = hex.replace("#", "");
  if (clean.length === 3) {
    const r = parseInt(clean[0] + clean[0], 16);
    const g = parseInt(clean[1] + clean[1], 16);
    const b = parseInt(clean[2] + clean[2], 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  if (clean.length >= 6) {
    const r = parseInt(clean.slice(0, 2), 16);
    const g = parseInt(clean.slice(2, 4), 16);
    const b = parseInt(clean.slice(4, 6), 16);
    return `rgba(${r}, ${g}, ${b}, ${alpha})`;
  }
  return `rgba(78, 127, 166, ${alpha})`;
}

export const KnowledgePesantrenSphere3D: React.FC<Props> = ({
  onSelectKitab,
  onSelectPondok,
  onOpenFullAi,
  embeddedInAiScreen = false,
  headerContent,
  headerActions,
  canvasOverlay,
}) => {
  const {
    theme,
    reducedMotion,
    sphereGraph,
    sphereFilterMode,
    sphereQueryFocus,
    clearSphereQueryFocus,
    askUkhuwwahAi,
    aiStreamState,
    activeAiMessages,
  } = useUkhuwwah();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const yawRef = useRef(0.35);
  const pitchRef = useRef(0.18);
  const draggingRef = useRef(false);
  const lastPointerRef = useRef<{ x: number; y: number } | null>(null);
  const dragDistRef = useRef(0);
  const projectedRef = useRef<ProjectedSphereNode[]>([]);
  const touchBurstsRef = useRef<{ startedAtMs: number; seed: number }[]>([]);
  const lastTouchAtRef = useRef(0);
  const pulseCounterRef = useRef(0);

  const [queryInput, setQueryInput] = useState("");
  const [hoveredId, setHoveredId] = useState<string | null>(null);

  useEffect(() => {
    if (reducedMotion) return;

    const triggerTouchBurst = () => {
      const now = performance.now();
      if (now - lastTouchAtRef.current < 45) return;
      lastTouchAtRef.current = now;
      const active = touchBurstsRef.current.filter((b) => now - b.startedAtMs < 1150);
      active.push({ startedAtMs: now, seed: ++pulseCounterRef.current });
      touchBurstsRef.current = active.slice(-6);
    };

    window.addEventListener("pointerdown", triggerTouchBurst, { passive: true });
    window.addEventListener("touchstart", triggerTouchBurst, { passive: true });
    window.addEventListener("keydown", triggerTouchBurst, { passive: true });
    return () => {
      window.removeEventListener("pointerdown", triggerTouchBurst);
      window.removeEventListener("touchstart", triggerTouchBurst);
      window.removeEventListener("keydown", triggerTouchBurst);
    };
  }, [reducedMotion]);

  const lastUserQuestion = [...activeAiMessages]
    .reverse()
    .find((m) => m.role === "user");

  const lastAiReply = [...activeAiMessages]
    .reverse()
    .find((m) => m.role === "model");

  useEffect(() => {
    if (!sphereQueryFocus) return;
    // Smoothly rotate toward focused cluster
    let frame = 0;
    const startYaw = yawRef.current;
    const startPitch = pitchRef.current;
    const targetYaw = sphereQueryFocus.targetYawRad;
    const targetPitch = sphereQueryFocus.targetPitchRad;
    const steps = reducedMotion ? 1 : 28;

    const animateFocus = () => {
      frame++;
      const t = Math.min(1, frame / steps);
      const ease = 1 - Math.pow(1 - t, 3);
      yawRef.current = startYaw + (targetYaw - startYaw) * ease;
      pitchRef.current = startPitch + (targetPitch - startPitch) * ease;
      if (t < 1) {
        requestAnimationFrame(animateFocus);
      }
    };
    requestAnimationFrame(animateFocus);
  }, [sphereQueryFocus, reducedMotion]);

  useEffect(() => {
    let rafId = 0;
    let pulse = 0;

    const render = () => {
      const canvas = canvasRef.current;
      if (!canvas) {
        rafId = requestAnimationFrame(render);
        return;
      }
      const dpr = window.devicePixelRatio || 1;
      const rect = canvas.getBoundingClientRect();
      if (rect.width === 0 || rect.height === 0) {
        rafId = requestAnimationFrame(render);
        return;
      }
      if (
        canvas.width !== Math.round(rect.width * dpr) ||
        canvas.height !== Math.round(rect.height * dpr)
      ) {
        canvas.width = Math.round(rect.width * dpr);
        canvas.height = Math.round(rect.height * dpr);
      }
      const ctx = canvas.getContext("2d");
      if (!ctx) return;

      ctx.save();
      ctx.scale(dpr, dpr);

      const w = rect.width;
      const h = rect.height;
      const cx = w / 2;
      const cy = h / 2;
      const radius = Math.min(w, h) * (embeddedInAiScreen ? 0.475 : 0.34);

      if (!draggingRef.current && !reducedMotion) {
        yawRef.current += sphereQueryFocus ? 0.0014 : 0.0036;
        pulse += 0.045;
      }

      ctx.clearRect(0, 0, w, h);

      // Theme-adaptive cosmic Soft Autumn glow
      const bgGrad = ctx.createRadialGradient(
        cx,
        cy,
        radius * 0.12,
        cx,
        cy,
        radius * (embeddedInAiScreen ? 1.32 : 1.5),
      );
      bgGrad.addColorStop(0, hexToRgba(theme.accent, 0.28));
      bgGrad.addColorStop(0.5, hexToRgba(theme.highlight, 0.10));
      bgGrad.addColorStop(0.8, hexToRgba(theme.accentDark, 0.12));
      bgGrad.addColorStop(1, hexToRgba(theme.canvasBg, 0));
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      // Ambient 3D floating particles adapting to active theme
      const cosY = Math.cos(yawRef.current);
      const sinY = Math.sin(yawRef.current);
      const cosP = Math.cos(pitchRef.current);
      const sinP = Math.sin(pitchRef.current);
      for (const pt of AMBIENT_PARTICLES) {
        const x1 = pt.x * cosY - pt.z * sinY;
        const z1 = pt.x * sinY + pt.z * cosY;
        const y2 = pt.y * cosP - z1 * sinP;
        const z2 = pt.y * sinP + z1 * cosP;
        const scale = 2.6 / (2.6 - z2 * 0.7);
        const sx = cx + x1 * radius * scale;
        const sy = cy + y2 * radius * scale;
        const alpha = Math.max(0.12, Math.min(0.65, (z2 + 1.2) * 0.28));
        ctx.beginPath();
        ctx.arc(sx, sy, pt.size * scale * 0.75, 0, Math.PI * 2);
        ctx.fillStyle = pt.isAccent
          ? hexToRgba(theme.highlight, alpha)
          : hexToRgba(theme.accent, alpha * 0.9);
        ctx.fill();
      }

      // Sphere wireframe latitude/longitude rings (adaptive to active theme)
      ctx.strokeStyle = hexToRgba(theme.accent, 0.28);
      ctx.lineWidth = 1.1;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.04, 0, Math.PI * 2);
      ctx.stroke();

      ctx.strokeStyle = hexToRgba(theme.highlight, 0.20);
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.ellipse(cx, cy, radius * 1.04, radius * 0.34, 0, 0, Math.PI * 2);
      ctx.stroke();

      ctx.beginPath();
      ctx.ellipse(cx, cy, radius * 0.38, radius * 1.04, 0, 0, Math.PI * 2);
      ctx.stroke();
      ctx.setLineDash([]);

      const projected = projectNodes(
        sphereGraph,
        yawRef.current,
        pitchRef.current,
        cx,
        cy,
        radius,
        sphereFilterMode,
        sphereQueryFocus
      );
      projectedRef.current = projected;

      const projMap = new Map<string, ProjectedSphereNode>();
      for (const p of projected) projMap.set(p.node.id, p);

      const nowSec = performance.now() / 1000;
      const pulseSecond = Math.floor(nowSec);
      const pulseFrac = nowSec - pulseSecond;

      // Draw edges (highlight edges connected to hovered or matched nodes in Warm Yellow)
      for (const edge of sphereGraph.edges) {
        const a = projMap.get(edge.fromId);
        const b = projMap.get(edge.toId);
        if (!a || !b) continue;

        const isHoveredEdge = hoveredId === edge.fromId || hoveredId === edge.toId;
        const bothMatched = a.isMatched && b.isMatched;
        const eitherMatched = a.isMatched || b.isMatched;

        ctx.beginPath();
        ctx.moveTo(a.screenX, a.screenY);
        ctx.lineTo(b.screenX, b.screenY);
        if (bothMatched || isHoveredEdge) {
          ctx.strokeStyle = theme.highlight;
          ctx.lineWidth = 2.1;
        } else if (eitherMatched) {
          ctx.strokeStyle = hexToRgba(theme.highlight, 0.65);
          ctx.lineWidth = 1.4;
        } else if (sphereQueryFocus) {
          ctx.strokeStyle = hexToRgba(theme.accent, 0.16);
          ctx.lineWidth = 0.8;
        } else {
          ctx.strokeStyle = edge.isCrossLink
            ? hexToRgba(theme.highlight, 0.32)
            : hexToRgba(theme.accent, 0.42);
          ctx.lineWidth = 1.05;
        }
        ctx.stroke();
      }

      // Neural pulse animation: triggers on every touch in the app (plus gentle ambient pulse)
      if (!reducedMotion && projected.length > 0) {
        const nowMs = performance.now();
        touchBurstsRef.current = touchBurstsRef.current.filter(
          (b) => nowMs - b.startedAtMs <= 1150,
        );
        const activeBursts = touchBurstsRef.current;

        const drawNeuralComet = (
          x1: number,
          y1: number,
          x2: number,
          y2: number,
          progress: number,
          isGold: boolean,
          alphaScale: number,
          boost = 1,
        ) => {
          if (progress <= 0 || progress >= 1) return;
          const tailStart = Math.max(0, progress - (0.22 + 0.06 * (boost - 1)));
          const hx = x1 + (x2 - x1) * progress;
          const hy = y1 + (y2 - y1) * progress;
          const tx = x1 + (x2 - x1) * tailStart;
          const ty = y1 + (y2 - y1) * tailStart;

          const primaryHex = isGold ? theme.highlight : "#FFFFFF";
          const tailGrad = ctx.createLinearGradient(tx, ty, hx, hy);
          tailGrad.addColorStop(0, hexToRgba(primaryHex, 0));
          tailGrad.addColorStop(0.5, hexToRgba(primaryHex, Math.min(1, 0.45 * alphaScale * boost)));
          tailGrad.addColorStop(1, hexToRgba(primaryHex, Math.min(1, 0.98 * alphaScale)));

          ctx.save();
          ctx.beginPath();
          ctx.moveTo(tx, ty);
          ctx.lineTo(hx, hy);
          ctx.strokeStyle = tailGrad;
          ctx.lineWidth = (isGold ? 2.2 : 1.9) * (boost > 1 ? 1.25 : 1);
          ctx.lineCap = "round";
          ctx.stroke();

          const glowR = (isGold ? 6.5 : 5.5) * (boost > 1 ? 1.25 : 1);
          const headGlow = ctx.createRadialGradient(hx, hy, 0.4, hx, hy, glowR);
          headGlow.addColorStop(0, `rgba(255, 255, 255, ${Math.min(1, 0.98 * alphaScale)})`);
          headGlow.addColorStop(0.42, hexToRgba(primaryHex, Math.min(1, 0.8 * alphaScale)));
          headGlow.addColorStop(1, hexToRgba(primaryHex, 0));
          ctx.fillStyle = headGlow;
          ctx.beginPath();
          ctx.arc(hx, hy, glowR, 0, Math.PI * 2);
          ctx.fill();

          ctx.beginPath();
          ctx.arc(hx, hy, (isGold ? 2.1 : 1.85) * (boost > 1 ? 1.2 : 1), 0, Math.PI * 2);
          ctx.fillStyle = isGold ? "#FFE680" : "#FFFFFF";
          ctx.fill();
          ctx.restore();
        };

        // Central neural core flare (ambient + intensified on touch)
        const latestTouchAge =
          activeBursts.length > 0
            ? (nowMs - activeBursts[activeBursts.length - 1].startedAtMs) / 1000
            : 99;
        const touchCoreBurst =
          latestTouchAge < 0.65 ? Math.max(0, 1 - latestTouchAge / 0.65) : 0;
        const ambientCoreBurst = Math.max(0, 1 - pulseFrac * 1.9) * 0.5;
        const coreBurst = Math.max(ambientCoreBurst, touchCoreBurst);
        const coreRadius = 3.0 + coreBurst * 4.5;
        const coreGlow = ctx.createRadialGradient(cx, cy, 0.5, cx, cy, coreRadius * 3.6);
        coreGlow.addColorStop(0, "rgba(255, 255, 255, 0.95)");
        coreGlow.addColorStop(0.45, hexToRgba(theme.highlight, 0.42 + coreBurst * 0.48));
        coreGlow.addColorStop(1, hexToRgba(theme.highlight, 0));
        ctx.fillStyle = coreGlow;
        ctx.beginPath();
        ctx.arc(cx, cy, coreRadius * 3.6, 0, Math.PI * 2);
        ctx.fill();

        // Expanding shockwave rings from center on each touch
        for (const burst of activeBursts) {
          const ageSec = (nowMs - burst.startedAtMs) / 1000;
          if (ageSec <= 0.62) {
            const waveP = ageSec / 0.62;
            ctx.beginPath();
            ctx.arc(cx, cy, 5 + waveP * radius * 0.72, 0, Math.PI * 2);
            ctx.strokeStyle = hexToRgba(
              burst.seed % 2 === 0 ? theme.highlight : "#FFFFFF",
              (1 - waveP) * 0.68,
            );
            ctx.lineWidth = 1.6;
            ctx.stroke();
          }
        }

        // Hub rays from center (cx, cy) to connected front/active nodes
        const hubTargets = projected.filter(
          (p) => p.isMatched || hoveredId === p.node.id || p.depthNorm > 0.38,
        );
        const hubStride = Math.max(1, Math.ceil(hubTargets.length / 8));
        hubTargets.forEach((target, idx) => {
          const isPriority = target.isMatched || hoveredId === target.node.id;
          const isAmbientRay = isPriority || (idx + pulseSecond) % hubStride === 0;

          if (isAmbientRay || activeBursts.length > 0) {
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(target.screenX, target.screenY);
            ctx.strokeStyle = isPriority
              ? hexToRgba(theme.highlight, 0.3)
              : hexToRgba(theme.accent, activeBursts.length > 0 ? 0.2 : 0.12);
            ctx.lineWidth = isPriority ? 1.1 : 0.75;
            ctx.stroke();
          }

          // Gentle ambient pulse every second
          if (isAmbientRay) {
            const delay = (idx % 4) * 0.09;
            const rayT = (pulseFrac - delay) * 1.45;
            const wrappedT = rayT < 0 ? rayT + 1.45 : rayT;
            if (wrappedT >= 0 && wrappedT <= 1) {
              drawNeuralComet(
                cx,
                cy,
                target.screenX,
                target.screenY,
                wrappedT,
                (idx + pulseSecond) % 2 === 0,
                Math.max(0.32, target.depthAlpha * 0.55),
                1,
              );
            }
          }

          // Vivid fast gold & white burst from center on every app touch
          for (const burst of activeBursts) {
            const ageSec = (nowMs - burst.startedAtMs) / 1000;
            const stagger = (idx % 5) * 0.03;
            const t = (ageSec - stagger) / 0.44;
            if (t > 0 && t < 1) {
              const isGold = (idx + burst.seed) % 2 === 0;
              drawNeuralComet(
                cx,
                cy,
                target.screenX,
                target.screenY,
                t,
                isGold,
                Math.max(0.65, target.depthAlpha),
                1.35,
              );
            }
          }
        });

        // Gold & white neural light pulses racing along connected sphere edges
        sphereGraph.edges.forEach((edge, edgeIdx) => {
          const a = projMap.get(edge.fromId);
          const b = projMap.get(edge.toId);
          if (!a || !b) return;

          const isActiveEdge =
            a.isMatched ||
            b.isMatched ||
            hoveredId === edge.fromId ||
            hoveredId === edge.toId;

          const avgAlpha = (a.depthAlpha + b.depthAlpha) * 0.5;
          if (avgAlpha < 0.28 && !isActiveEdge) return;

          // Subtle ambient edge pulse
          if (isActiveEdge || edgeIdx % 3 === pulseSecond % 3) {
            const speed = isActiveEdge ? 1.4 : 0.95;
            const rawPhase = (nowSec * speed + edgeIdx * 0.19) % 1;
            const reverse = edgeIdx % 3 === 0;
            const startNode = reverse ? b : a;
            const endNode = reverse ? a : b;
            drawNeuralComet(
              startNode.screenX,
              startNode.screenY,
              endNode.screenX,
              endNode.screenY,
              rawPhase,
              (edgeIdx + pulseSecond) % 2 === 0,
              isActiveEdge ? 0.78 : Math.min(0.5, avgAlpha * 0.65),
              1,
            );
          }

          // Touch-triggered high-speed gold & white cascade along connected edges
          for (const burst of activeBursts) {
            const ageSec = (nowMs - burst.startedAtMs) / 1000;
            const stagger = 0.18 + (edgeIdx % 7) * 0.045;
            const t = (ageSec - stagger) / 0.52;
            if (t > 0 && t < 1) {
              const reverse = (edgeIdx + burst.seed) % 2 === 1;
              const startNode = reverse ? b : a;
              const endNode = reverse ? a : b;
              const isGold = (edgeIdx + burst.seed) % 2 === 0;
              drawNeuralComet(
                startNode.screenX,
                startNode.screenY,
                endNode.screenX,
                endNode.screenY,
                t,
                isGold,
                isActiveEdge ? 1 : Math.max(0.6, avgAlpha),
                1.4,
              );
            }
          }
        });
      }

      // Draw nodes (back to front)
      for (const p of projected) {
        const isKitab = p.node.kind === "KITAB";
        const isHovered = hoveredId === p.node.id;
        const isOnlinePondok = !isKitab && p.node.pesantrenNode?.onlineStatus === "ONLINE";
        const isActiveNode = p.isMatched || isHovered;
        const baseR = isKitab ? 6.5 : 8.8;
        const nodeR = baseR * p.perspectiveScale * (p.isMatched ? 1.25 : 1) * (isHovered ? 1.22 : 1);

        ctx.save();
        ctx.globalAlpha = p.depthAlpha;

        // Glow halo for active / hovered nodes
        if (isActiveNode && !reducedMotion) {
          const ringR = nodeR + 4.5 + Math.sin(pulse) * 2.5;
          ctx.beginPath();
          ctx.arc(p.screenX, p.screenY, ringR, 0, Math.PI * 2);
          ctx.strokeStyle = theme.highlight;
          ctx.lineWidth = 1.8;
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(p.screenX, p.screenY, nodeR + 6, 0, Math.PI * 2);
          ctx.fillStyle = hexToRgba(theme.highlight, 0.18);
          ctx.fill();
        }

        ctx.beginPath();
        ctx.arc(p.screenX, p.screenY, nodeR, 0, Math.PI * 2);
        if (isKitab) {
          ctx.fillStyle = isActiveNode ? theme.highlight : "#F7F3EA";
          ctx.strokeStyle = isActiveNode ? theme.onHighlight : theme.accent;
        } else {
          ctx.fillStyle = isActiveNode ? theme.highlight : theme.accent;
          ctx.strokeStyle = theme.highlight;
        }
        ctx.lineWidth = 1.6;
        ctx.fill();
        ctx.stroke();

        // Warm Yellow Activity Dot for active/online pondok nodes
        if (isOnlinePondok && p.depthNorm > 0.3) {
          ctx.beginPath();
          ctx.arc(p.screenX + nodeR * 0.72, p.screenY - nodeR * 0.72, Math.max(2, nodeR * 0.28), 0, Math.PI * 2);
          ctx.fillStyle = theme.highlight;
          ctx.fill();
        }

        // Short code inside Pondok node
        if (!isKitab && p.depthNorm > 0.35) {
          ctx.fillStyle = isActiveNode ? theme.onHighlight : "#F7F3EA";
          ctx.font = `700 ${Math.max(7, Math.round(7.5 * p.perspectiveScale))}px "Plus Jakarta Sans", sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(p.node.shortLabel.slice(0, 4), p.screenX, p.screenY);
        }

        // Frosted Label Tag for front nodes or matched/hovered nodes
        if (p.depthNorm > 0.56 || isActiveNode) {
          const fontSize = Math.max(10, Math.round(10.5 * p.perspectiveScale));
          ctx.font = `${isActiveNode ? "700" : "600"} ${fontSize}px "Plus Jakarta Sans", sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          const label = isKitab ? p.node.shortLabel : p.node.title.replace(" (DEMO)", "");
          const textW = ctx.measureText(label).width;
          const padX = 6;
          const pillW = textW + padX * 2;
          const pillH = fontSize + 6;
          const textY = p.screenY + nodeR + 4 + pillH / 2;

          ctx.fillStyle = hexToRgba(theme.canvasBg, isActiveNode ? 0.92 : 0.76);
          ctx.strokeStyle = isActiveNode
            ? theme.highlight
            : hexToRgba(theme.accent, 0.55);
          ctx.lineWidth = 1;
          ctx.beginPath();
          ctx.roundRect(p.screenX - pillW / 2, textY - pillH / 2, pillW, pillH, 7);
          ctx.fill();
          ctx.stroke();

          ctx.fillStyle = isActiveNode ? theme.highlight : "#F7F3EA";
          ctx.fillText(label, p.screenX, textY + 0.5);
        }

        ctx.restore();
      }

      ctx.restore();
      rafId = requestAnimationFrame(render);
    };

    rafId = requestAnimationFrame(render);
    return () => cancelAnimationFrame(rafId);
  }, [sphereGraph, sphereFilterMode, sphereQueryFocus, theme, reducedMotion, hoveredId, embeddedInAiScreen]);

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    draggingRef.current = true;
    dragDistRef.current = 0;
    lastPointerRef.current = { x: e.clientX, y: e.clientY };
    e.currentTarget.setPointerCapture(e.pointerId);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;

    if (draggingRef.current && lastPointerRef.current) {
      const dx = e.clientX - lastPointerRef.current.x;
      const dy = e.clientY - lastPointerRef.current.y;
      dragDistRef.current += Math.hypot(dx, dy);
      yawRef.current += dx * 0.009;
      pitchRef.current = Math.max(-1.25, Math.min(1.25, pitchRef.current + dy * 0.009));
      lastPointerRef.current = { x: e.clientX, y: e.clientY };
      return;
    }

    const hit = [...projectedRef.current]
      .reverse()
      .find((p) => Math.hypot(p.screenX - x, p.screenY - y) <= 18);
    setHoveredId(hit?.node.id ?? null);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const wasClick = dragDistRef.current < 7;
    draggingRef.current = false;
    lastPointerRef.current = null;
    if (!wasClick) return;

    const rect = e.currentTarget.getBoundingClientRect();
    const x = e.clientX - rect.left;
    const y = e.clientY - rect.top;
    const hit = [...projectedRef.current]
      .reverse()
      .find((p) => Math.hypot(p.screenX - x, p.screenY - y) <= 22);
    if (!hit) return;

    if (hit.node.kind === "KITAB" && hit.node.kitabEntry) {
      onSelectKitab(hit.node.kitabEntry);
    } else if (hit.node.kind === "PONDOK" && hit.node.pesantrenNode) {
      onSelectPondok(hit.node.pesantrenNode);
    }
  };

  const handleSubmitAi = (e: React.FormEvent) => {
    e.preventDefault();
    if (!queryInput.trim() || aiStreamState.status === "loading" || aiStreamState.status === "streaming") {
      return;
    }
    const q = queryInput.trim();
    setQueryInput("");
    askUkhuwwahAi(q);
  };

  return (
    <div
      className={`nyantri-glass border ${
        embeddedInAiScreen
          ? "rounded-2xl sm:rounded-3xl p-2.5 sm:p-3.5 flex-1 min-h-0 flex flex-col"
          : "rounded-3xl p-4 sm:p-5"
      }`}
      style={{
        backgroundColor: theme.surface,
        borderColor: theme.glassBorder,
        boxShadow: theme.glassShadow,
      }}
    >
      {embeddedInAiScreen && (headerContent || headerActions) && (
        <div className="flex flex-wrap items-center justify-between gap-2 mb-1.5 sm:mb-2 shrink-0">
          {headerContent && <div>{headerContent}</div>}
          {headerActions && <div className="flex items-center gap-1.5">{headerActions}</div>}
        </div>
      )}

      {/* 3D Canvas Environment */}
      <div
        className={`relative overflow-hidden border ${
          embeddedInAiScreen
            ? "rounded-xl sm:rounded-2xl flex-1 min-h-0 flex flex-col"
            : "rounded-2xl"
        }`}
        style={{
          backgroundColor: theme.canvasBg,
          borderColor: theme.glassBorder,
        }}
      >
        <div
          className="relative w-full shrink-0"
          style={{
            height: embeddedInAiScreen ? "clamp(138px, 23dvh, 210px)" : "295px",
          }}
        >
          <canvas
            ref={canvasRef}
            onPointerDown={handlePointerDown}
            onPointerMove={handlePointerMove}
            onPointerUp={handlePointerUp}
            onPointerCancel={() => {
              draggingRef.current = false;
            }}
            className="w-full h-full block touch-none cursor-grab active:cursor-grabbing"
          />

          {/* Legend & Focus Chip */}
          <div
            className={`absolute left-2 right-2 z-20 flex items-center justify-between pointer-events-none ${
              embeddedInAiScreen ? "top-2" : "top-2.5 left-2.5 right-2.5"
            }`}
          >
            <div
              className={`flex items-center gap-2.5 rounded-full backdrop-blur-md border ${
                embeddedInAiScreen ? "px-2.5 py-0.5 text-[10px]" : "px-3 py-1 text-[11px]"
              }`}
              style={{
                backgroundColor: hexToRgba(theme.canvasBg, 0.72),
                borderColor: "rgba(255, 248, 232, 0.22)",
                color: "#F7F3EA",
              }}
            >
              <span className="flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-full border inline-block"
                  style={{ backgroundColor: "#F7F3EA", borderColor: theme.accent }}
                />
                Kitab Kuning
              </span>
              <span className="flex items-center gap-1.5">
                <span
                  className="w-2.5 h-2.5 rounded-full border inline-block"
                  style={{ backgroundColor: theme.accent, borderColor: theme.highlight }}
                />
                Pondok Aktif
              </span>
            </div>

            {sphereQueryFocus && (
              <button
                onClick={clearSphereQueryFocus}
                className="pointer-events-auto flex items-center gap-1 px-2.5 py-1 rounded-full text-[11px] font-bold shadow cursor-pointer"
                style={{ backgroundColor: theme.highlight, color: theme.onHighlight }}
              >
                <span>Fokus: {sphereQueryFocus.query.slice(0, 18)}</span>
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </div>

        {canvasOverlay}

        {/* Jawaban dari Pertanyaan langsung di bawah canvas */}
        {!embeddedInAiScreen && (
          <div
            className="px-3.5 pb-3.5 pt-1 space-y-2 max-h-[220px] overflow-y-auto"
            style={{
              backgroundColor: theme.canvasBg,
              color: "#F7F3EA",
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-xs font-bold flex items-center gap-1.5" style={{ color: theme.highlight }}>
                <Sparkles className="w-3.5 h-3.5" style={{ color: theme.highlight }} />
                Jawaban Nyantri AI
              </span>
              <button
                type="button"
                onClick={onOpenFullAi}
                className="text-xs font-semibold underline cursor-pointer"
                style={{ color: theme.highlight }}
              >
                Buka Chat Penuh
              </button>
            </div>

            {lastUserQuestion && (
              <p className="text-[11px] font-semibold leading-snug" style={{ color: "rgba(247, 243, 234, 0.78)" }}>
                Pertanyaan: {lastUserQuestion.text}
              </p>
            )}

            {aiStreamState.status === "loading" && (
              <p className="text-xs animate-pulse" style={{ color: "rgba(247, 243, 234, 0.78)" }}>
                Menghubungkan pertanyaan ke kitab kuning & Nyantri AI...
              </p>
            )}
            {aiStreamState.status === "streaming" && (
              <p className="text-xs whitespace-pre-wrap leading-relaxed" style={{ color: "#F7F3EA" }}>
                {aiStreamState.partialText}
              </p>
            )}
            {aiStreamState.status === "error" && (
              <p className="text-xs font-medium" style={{ color: "#F7A89E" }}>
                {aiStreamState.errorMessage}
              </p>
            )}
            {aiStreamState.status === "idle" && lastAiReply && (
              <p className="text-xs whitespace-pre-wrap leading-relaxed" style={{ color: "#F7F3EA" }}>
                {lastAiReply.text}
              </p>
            )}

            {sphereQueryFocus && sphereQueryFocus.matchedKitabEntries.length > 0 && (
              <div className="pt-1">
                <p className="text-[11px] font-medium mb-1.5" style={{ color: "rgba(247, 243, 234, 0.78)" }}>
                  Kitab & Rujukan Terhubung:
                </p>
                <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
                  {sphereQueryFocus.matchedKitabEntries.map((kitab) => (
                    <button
                      key={kitab.id}
                      type="button"
                      onClick={() => onSelectKitab(kitab)}
                      className="shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium border cursor-pointer"
                      style={{
                        backgroundColor: hexToRgba(theme.accentDark, 0.55),
                        borderColor: theme.highlight,
                        color: "#F7F3EA",
                      }}
                    >
                      <BookOpen className="w-3.5 h-3.5" style={{ color: theme.highlight }} />
                      {kitab.title}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {sphereQueryFocus && sphereQueryFocus.matchedPesantrenNodes.length > 0 && (
              <div className="pt-1">
                <p className="text-[11px] font-medium mb-1.5" style={{ color: "rgba(247, 243, 234, 0.78)" }}>
                  Pondok Pesantren Terkait:
                </p>
                <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                  {sphereQueryFocus.matchedPesantrenNodes.map((pondok) => (
                    <button
                      key={pondok.id}
                      type="button"
                      onClick={() => onSelectPondok(pondok)}
                      className="shrink-0 flex items-center gap-2 px-2.5 py-1.5 rounded-xl border text-left cursor-pointer"
                      style={{
                        backgroundColor: hexToRgba(theme.accentDark, 0.55),
                        borderColor: theme.accent,
                      }}
                    >
                      <PesantrenLogoBadge
                        shortCode={pondok.shortCode}
                        size="sm"
                        online={pondok.onlineStatus === "ONLINE"}
                      />
                      <div>
                        <div className="text-xs font-bold leading-tight" style={{ color: theme.highlight }}>
                          {pondok.name}
                        </div>
                        <div className="text-[11px] flex items-center gap-1" style={{ color: "rgba(247, 243, 234, 0.78)" }}>
                          <Building2 className="w-3 h-3" />
                          {pondok.kecamatan}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Integrated Nyantri AI Query Bar */}
      {!embeddedInAiScreen && (
        <form onSubmit={handleSubmitAi} className="mt-3 flex gap-2">
          <div
            className="flex-1 flex items-center gap-2 px-3.5 py-2 rounded-2xl border backdrop-blur-md"
            style={{
              backgroundColor: theme.surfaceElevated,
              borderColor: theme.glassBorder,
            }}
          >
            <Sparkles className="w-4 h-4 shrink-0" style={{ color: theme.highlight }} />
            <input
              type="text"
              value={queryInput}
              onChange={(e) => setQueryInput(e.target.value)}
              placeholder="Tanya Nyantri AI (misal: syarat wudu, salat qasar, adab santri)..."
              className="w-full bg-transparent text-sm outline-none"
              style={{ color: theme.onSurface }}
            />
          </div>
          <button
            type="submit"
            disabled={aiStreamState.status === "loading" || aiStreamState.status === "streaming"}
            className="px-4 py-2 rounded-2xl font-bold text-sm flex items-center gap-1.5 cursor-pointer disabled:opacity-60"
            style={{
              backgroundColor: theme.highlight,
              color: theme.onHighlight,
            }}
          >
            <Send className="w-4 h-4" />
            <span className="hidden sm:inline">Tanya AI</span>
          </button>
        </form>
      )}

      {/* Embedded AI Screen Focus Matches */}
      {embeddedInAiScreen &&
        sphereQueryFocus &&
        (sphereQueryFocus.matchedKitabEntries.length > 0 ||
          sphereQueryFocus.matchedPesantrenNodes.length > 0) && (
          <div
            className="rounded-2xl border backdrop-blur-md mt-1.5 p-2 space-y-1.5 shrink-0 max-h-[82px] overflow-y-auto"
            style={{
              backgroundColor: theme.surfaceElevated,
              borderColor: theme.glassBorder,
            }}
          >
            {sphereQueryFocus.matchedKitabEntries.length > 0 && (
              <div>
                <p className="text-[11px] font-medium mb-1.5" style={{ color: theme.onSurfaceMuted }}>
                  Kitab & Rujukan Terhubung:
                </p>
                <div className="flex gap-1.5 overflow-x-auto no-scrollbar pb-1">
                  {sphereQueryFocus.matchedKitabEntries.map((kitab) => (
                    <button
                      key={kitab.id}
                      onClick={() => onSelectKitab(kitab)}
                      className="shrink-0 flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-xs font-medium border cursor-pointer"
                      style={{
                        backgroundColor: theme.surface,
                        borderColor: theme.highlight,
                        color: theme.onSurface,
                      }}
                    >
                      <BookOpen className="w-3.5 h-3.5" style={{ color: theme.accent }} />
                      {kitab.title}
                    </button>
                  ))}
                </div>
              </div>
            )}

            {sphereQueryFocus.matchedPesantrenNodes.length > 0 && (
              <div>
                <p className="text-[11px] font-medium mb-1.5" style={{ color: theme.onSurfaceMuted }}>
                  Pondok Pesantren Terkait:
                </p>
                <div className="flex gap-2 overflow-x-auto no-scrollbar pb-1">
                  {sphereQueryFocus.matchedPesantrenNodes.map((pondok) => (
                    <button
                      key={pondok.id}
                      onClick={() => onSelectPondok(pondok)}
                      className="shrink-0 flex items-center gap-2 px-2.5 py-1.5 rounded-xl border text-left cursor-pointer"
                      style={{
                        backgroundColor: theme.surface,
                        borderColor: theme.accent,
                      }}
                    >
                      <PesantrenLogoBadge
                        shortCode={pondok.shortCode}
                        size="sm"
                        online={pondok.onlineStatus === "ONLINE"}
                      />
                      <div>
                        <div className="text-xs font-bold leading-tight" style={{ color: theme.emphasisText }}>
                          {pondok.name}
                        </div>
                        <div className="text-[11px] flex items-center gap-1" style={{ color: theme.onSurfaceMuted }}>
                          <Building2 className="w-3 h-3" />
                          {pondok.kecamatan}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
    </div>
  );
};
