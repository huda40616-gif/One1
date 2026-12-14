import React, { useEffect, useRef, useState } from "react";
import { Radio } from "lucide-react";
import { useUkhuwwah } from "../context/UkhuwwahContext";
import type { PesantrenNode } from "../types/ukhuwwah";

interface Props {
  nodes: PesantrenNode[];
  onNodeClick: (node: PesantrenNode) => void;
}

interface SpherePondokPoint {
  node: PesantrenNode;
  baseX: number;
  baseY: number;
  baseZ: number;
}

interface ProjectedPondokNode {
  node: PesantrenNode;
  screenX: number;
  screenY: number;
  z3d: number;
  depthNorm: number;
  perspectiveScale: number;
  depthAlpha: number;
  isTargeted: boolean;
}

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const CAMERA_DISTANCE = 3.15;

const AMBIENT_PARTICLES = Array.from({ length: 24 }, (_, i) => {
  const phi = Math.acos(1 - (2 * (i + 0.5)) / 24);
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

function fibonacciPoint(
  index: number,
  total: number,
  radius: number,
): [number, number, number] {
  if (total <= 1) return [0, 0, radius];
  const y = 1 - (2 * index + 1) / total;
  const rAtY = Math.sqrt(Math.max(0, 1 - y * y));
  const theta = GOLDEN_ANGLE * index;
  return [
    Math.cos(theta) * rAtY * radius,
    y * radius,
    Math.sin(theta) * rAtY * radius,
  ];
}

export const AnimatedPondokNetworkCanvas: React.FC<Props> = ({
  nodes,
  onNodeClick,
}) => {
  const { theme, activeNetworkSignal, reducedMotion } = useUkhuwwah();

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const yawRef = useRef(0.45);
  const pitchRef = useRef(0.16);
  const draggingRef = useRef(false);
  const lastPointerRef = useRef<{ x: number; y: number } | null>(null);
  const dragDistRef = useRef(0);
  const projectedRef = useRef<ProjectedPondokNode[]>([]);
  const touchBurstsRef = useRef<{ startedAtMs: number; seed: number }[]>([]);
  const lastTouchAtRef = useRef(0);
  const pulseCounterRef = useRef(0);

  const [hoveredId, setHoveredId] = useState<string | null>(null);

  const isSignalFresh =
    Boolean(activeNetworkSignal) &&
    Date.now() - (activeNetworkSignal?.triggeredAtMs ?? 0) < 8000;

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

  useEffect(() => {
    const displayed = nodes.slice(0, 14);
    const total = Math.max(displayed.length, 1);

    const spherePoints: SpherePondokPoint[] = displayed.map((node, idx) => {
      const [bx, by, bz] = fibonacciPoint(idx, total, 1.0);
      return { node, baseX: bx, baseY: by, baseZ: bz };
    });

    const edges: { fromIdx: number; toIdx: number; isCrossLink: boolean }[] = [];
    const edgeKeys = new Set<string>();
    const addEdge = (a: number, b: number, isCrossLink: boolean) => {
      if (a === b) return;
      const key = a < b ? `${a}|${b}` : `${b}|${a}`;
      if (edgeKeys.has(key)) return;
      edgeKeys.add(key);
      edges.push({ fromIdx: a, toIdx: b, isCrossLink });
    };

    spherePoints.forEach((pt, i) => {
      const neighbors = spherePoints
        .map((other, j) => {
          const dx = pt.baseX - other.baseX;
          const dy = pt.baseY - other.baseY;
          const dz = pt.baseZ - other.baseZ;
          return { j, d: dx * dx + dy * dy + dz * dz };
        })
        .filter((o) => o.j !== i)
        .sort((a, b) => a.d - b.d)
        .slice(0, 3);

      neighbors.forEach((n, rank) => {
        addEdge(i, n.j, rank === 2);
      });
    });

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
      const radius = Math.min(w, h) * 0.36;

      if (!draggingRef.current && !reducedMotion) {
        yawRef.current += 0.0038;
        pulse += 0.05;
      }

      ctx.clearRect(0, 0, w, h);

      // Cosmic radial glow matching Nyantri AI 3D sphere
      const bgGrad = ctx.createRadialGradient(cx, cy, radius * 0.12, cx, cy, radius * 1.45);
      bgGrad.addColorStop(0, hexToRgba(theme.accent, 0.28));
      bgGrad.addColorStop(0.5, hexToRgba(theme.highlight, 0.10));
      bgGrad.addColorStop(0.8, hexToRgba(theme.accentDark, 0.12));
      bgGrad.addColorStop(1, hexToRgba(theme.canvasBg, 0));
      ctx.fillStyle = bgGrad;
      ctx.fillRect(0, 0, w, h);

      const cosY = Math.cos(yawRef.current);
      const sinY = Math.sin(yawRef.current);
      const cosP = Math.cos(pitchRef.current);
      const sinP = Math.sin(pitchRef.current);

      // Ambient 3D floating particles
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

      // 3D Sphere wireframe rings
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

      const signalFresh =
        Boolean(activeNetworkSignal) &&
        Date.now() - (activeNetworkSignal?.triggeredAtMs ?? 0) < 8000;

      const projectedByIdx: ProjectedPondokNode[] = spherePoints.map((pt) => {
        const x1 = pt.baseX * cosY - pt.baseZ * sinY;
        const z1 = pt.baseX * sinY + pt.baseZ * cosY;
        const y2 = pt.baseY * cosP - z1 * sinP;
        const z2 = pt.baseY * sinP + z1 * cosP;
        const perspectiveScale = CAMERA_DISTANCE / (CAMERA_DISTANCE - z2);
        const depthNorm = Math.max(0, Math.min(1, (z2 + 1.08) / 2.16));
        const isTargeted =
          signalFresh &&
          Boolean(activeNetworkSignal?.toPesantrenIds.includes(pt.node.id));
        const depthAlpha = isTargeted ? 1 : 0.28 + 0.72 * depthNorm;

        return {
          node: pt.node,
          screenX: cx + x1 * radius * perspectiveScale,
          screenY: cy + y2 * radius * perspectiveScale,
          z3d: z2,
          depthNorm,
          perspectiveScale,
          depthAlpha,
          isTargeted,
        };
      });

      const sorted = [...projectedByIdx].sort((a, b) => a.z3d - b.z3d);
      projectedRef.current = sorted;

      // Draw inter-pondok edges
      for (const edge of edges) {
        const a = projectedByIdx[edge.fromIdx];
        const b = projectedByIdx[edge.toIdx];
        if (!a || !b) continue;

        const isHoveredEdge = hoveredId === a.node.id || hoveredId === b.node.id;
        const isTargetedEdge = a.isTargeted || b.isTargeted;

        ctx.beginPath();
        ctx.moveTo(a.screenX, a.screenY);
        ctx.lineTo(b.screenX, b.screenY);
        if (isTargetedEdge || isHoveredEdge) {
          ctx.strokeStyle = theme.highlight;
          ctx.lineWidth = 2.0;
        } else {
          ctx.strokeStyle = edge.isCrossLink
            ? hexToRgba(theme.highlight, 0.30)
            : hexToRgba(theme.accent, 0.42);
          ctx.lineWidth = 1.05;
        }
        ctx.stroke();
      }

      // Neural pulse animation: triggers on every touch in the app & during fresh network signals
      if (!reducedMotion && sorted.length > 0) {
        const nowMs = performance.now();
        const nowSec = nowMs / 1000;
        const pulseSecond = Math.floor(nowSec);
        const pulseFrac = nowSec - pulseSecond;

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

        // Central neural core flare + shockwave rings
        const latestTouchAge =
          activeBursts.length > 0
            ? (nowMs - activeBursts[activeBursts.length - 1].startedAtMs) / 1000
            : 99;
        const touchCoreBurst =
          latestTouchAge < 0.65 ? Math.max(0, 1 - latestTouchAge / 0.65) : 0;
        const ambientCoreBurst = Math.max(0, 1 - pulseFrac * 1.9) * 0.5;
        const coreBurst = Math.max(ambientCoreBurst, touchCoreBurst);
        const coreRadius = 3.2 + coreBurst * 4.2;
        const coreGlow = ctx.createRadialGradient(cx, cy, 0.5, cx, cy, coreRadius * 3.5);
        coreGlow.addColorStop(0, "rgba(255, 255, 255, 0.95)");
        coreGlow.addColorStop(0.45, hexToRgba(theme.highlight, 0.45 + coreBurst * 0.45));
        coreGlow.addColorStop(1, hexToRgba(theme.highlight, 0));
        ctx.fillStyle = coreGlow;
        ctx.beginPath();
        ctx.arc(cx, cy, coreRadius * 3.5, 0, Math.PI * 2);
        ctx.fill();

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

        // Hub filaments & pulses from central hub to connected front/targeted pondok nodes
        const hubTargets = sorted.filter(
          (p) => p.isTargeted || hoveredId === p.node.id || p.depthNorm > 0.36,
        );
        const hubStride = Math.max(1, Math.ceil(hubTargets.length / 7));
        hubTargets.forEach((target, idx) => {
          const isPriority = target.isTargeted || hoveredId === target.node.id;
          const isAmbientRay = isPriority || (idx + pulseSecond) % hubStride === 0;

          if (isAmbientRay || activeBursts.length > 0) {
            ctx.beginPath();
            ctx.moveTo(cx, cy);
            ctx.lineTo(target.screenX, target.screenY);
            ctx.strokeStyle = isPriority
              ? hexToRgba(theme.highlight, 0.34)
              : hexToRgba(theme.accent, activeBursts.length > 0 ? 0.2 : 0.12);
            ctx.lineWidth = isPriority ? 1.15 : 0.75;
            ctx.stroke();
          }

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
                isPriority ? 0.95 : Math.max(0.32, target.depthAlpha * 0.55),
                isPriority ? 1.25 : 1,
              );
            }
          }

          for (const burst of activeBursts) {
            const ageSec = (nowMs - burst.startedAtMs) / 1000;
            const stagger = (idx % 5) * 0.03;
            const t = (ageSec - stagger) / 0.44;
            if (t > 0 && t < 1) {
              drawNeuralComet(
                cx,
                cy,
                target.screenX,
                target.screenY,
                t,
                (idx + burst.seed) % 2 === 0,
                Math.max(0.65, target.depthAlpha),
                1.35,
              );
            }
          }
        });

        // Inter-pondok mesh edge neural streaks
        edges.forEach((edge, edgeIdx) => {
          const a = projectedByIdx[edge.fromIdx];
          const b = projectedByIdx[edge.toIdx];
          if (!a || !b) return;

          const isActiveEdge =
            a.isTargeted ||
            b.isTargeted ||
            hoveredId === a.node.id ||
            hoveredId === b.node.id;
          const avgAlpha = (a.depthAlpha + b.depthAlpha) * 0.5;
          if (avgAlpha < 0.28 && !isActiveEdge) return;

          if (isActiveEdge || edgeIdx % 3 === pulseSecond % 3) {
            const speed = isActiveEdge ? 1.45 : 0.95;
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
              isActiveEdge ? 0.85 : Math.min(0.5, avgAlpha * 0.65),
              1,
            );
          }

          for (const burst of activeBursts) {
            const ageSec = (nowMs - burst.startedAtMs) / 1000;
            const stagger = 0.18 + (edgeIdx % 7) * 0.045;
            const t = (ageSec - stagger) / 0.52;
            if (t > 0 && t < 1) {
              const reverse = (edgeIdx + burst.seed) % 2 === 1;
              const startNode = reverse ? b : a;
              const endNode = reverse ? a : b;
              drawNeuralComet(
                startNode.screenX,
                startNode.screenY,
                endNode.screenX,
                endNode.screenY,
                t,
                (edgeIdx + burst.seed) % 2 === 0,
                isActiveEdge ? 1 : Math.max(0.6, avgAlpha),
                1.4,
              );
            }
          }
        });
      }

      // Central NYANTRI JEMBER hub badge
      ctx.save();
      ctx.beginPath();
      ctx.arc(cx, cy, 13, 0, Math.PI * 2);
      ctx.fillStyle = hexToRgba(theme.accentDark, 0.88);
      ctx.strokeStyle = theme.highlight;
      ctx.lineWidth = 1.6;
      ctx.fill();
      ctx.stroke();
      ctx.fillStyle = "#F7F3EA";
      ctx.font = '800 5.8px "Plus Jakarta Sans", sans-serif';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText("NYANTRI", cx, cy - 2.4);
      ctx.fillStyle = theme.highlight;
      ctx.font = '700 5px "Plus Jakarta Sans", sans-serif';
      ctx.fillText("JEMBER", cx, cy + 3.8);
      ctx.restore();

      // Draw Pondok nodes back-to-front
      for (const p of sorted) {
        const online = p.node.onlineStatus === "ONLINE";
        const isHovered = hoveredId === p.node.id;
        const isActiveNode = p.isTargeted || isHovered;
        const nodeR = 9.2 * p.perspectiveScale * (p.isTargeted ? 1.24 : 1) * (isHovered ? 1.2 : 1);

        ctx.save();
        ctx.globalAlpha = p.depthAlpha;

        if (isActiveNode && !reducedMotion) {
          const ringR = nodeR + 4.5 + Math.sin(pulse) * 2.4;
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
        ctx.fillStyle = isActiveNode
          ? theme.highlight
          : online
            ? theme.accent
            : theme.neutralMuted;
        ctx.strokeStyle = isActiveNode ? theme.onHighlight : theme.highlight;
        ctx.lineWidth = 1.6;
        ctx.fill();
        ctx.stroke();

        // Warm Yellow Activity Dot for online pondok nodes
        if (online && p.depthNorm > 0.3) {
          ctx.beginPath();
          ctx.arc(
            p.screenX + nodeR * 0.72,
            p.screenY - nodeR * 0.72,
            Math.max(2, nodeR * 0.28),
            0,
            Math.PI * 2,
          );
          ctx.fillStyle = theme.highlight;
          ctx.fill();
        }

        // Short code inside Pondok node
        if (p.depthNorm > 0.32 || isActiveNode) {
          ctx.fillStyle = isActiveNode ? theme.onHighlight : "#F7F3EA";
          ctx.font = `700 ${Math.max(7, Math.round(7.5 * p.perspectiveScale))}px "Plus Jakarta Sans", sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          ctx.fillText(p.node.shortCode.slice(0, 4), p.screenX, p.screenY + 0.4);
        }

        // Frosted Label Tag for front or targeted/hovered nodes
        if (p.depthNorm > 0.54 || isActiveNode) {
          const fontSize = Math.max(9.5, Math.round(10 * p.perspectiveScale));
          ctx.font = `${isActiveNode ? "700" : "600"} ${fontSize}px "Plus Jakarta Sans", sans-serif`;
          ctx.textAlign = "center";
          ctx.textBaseline = "middle";
          const label = p.node.name.replace("PP ", "").slice(0, 18);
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
  }, [nodes, theme, activeNetworkSignal, reducedMotion, hoveredId]);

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
    if (hit) {
      onNodeClick(hit.node);
    }
  };

  return (
    <div
      className="relative rounded-3xl border overflow-hidden backdrop-blur-lg"
      style={{
        backgroundColor: theme.canvasBg,
        borderColor: theme.glassBorder,
        boxShadow: theme.glassShadow,
      }}
    >
      <div
        className="flex items-center justify-between px-3.5 pt-3 pb-1 text-xs"
        style={{ color: "#F7F3EA" }}
      >
        <span className="font-semibold flex items-center gap-1.5">
          <Radio className="w-3.5 h-3.5" style={{ color: theme.highlight }} />
          Jaringan Interaktif Pesantren Jember 3D
        </span>
        {isSignalFresh && activeNetworkSignal && (
          <span
            className="px-2 py-0.5 rounded-full font-bold text-[10px]"
            style={{ backgroundColor: theme.highlight, color: theme.onHighlight }}
          >
            {activeNetworkSignal.label}
          </span>
        )}
      </div>

      <div className="relative w-full h-64 sm:h-72">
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
      </div>
    </div>
  );
};
