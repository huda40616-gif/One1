import type { KitabEntry, PesantrenNode } from "../types/ukhuwwah";

export type SphereNodeKind = "KITAB" | "PONDOK";
export type SphereFilterMode = "ALL" | "KITAB_ONLY" | "PONDOK_ONLY";

export interface SphereNode3D {
  id: string;
  kind: SphereNodeKind;
  title: string;
  shortLabel: string;
  subtitle: string;
  categoryTag: string;
  keywords: string[];
  baseX: number;
  baseY: number;
  baseZ: number;
  kitabEntry?: KitabEntry;
  pesantrenNode?: PesantrenNode;
}

export interface SphereEdge3D {
  fromId: string;
  toId: string;
  isCrossLink: boolean;
}

export interface SphereGraph3D {
  nodes: SphereNode3D[];
  edges: SphereEdge3D[];
}

export interface ProjectedSphereNode {
  node: SphereNode3D;
  screenX: number;
  screenY: number;
  z3d: number;
  depthNorm: number;
  perspectiveScale: number;
  depthAlpha: number;
  isMatched: boolean;
  isDimmed: boolean;
}

export interface SphereQueryFocus {
  query: string;
  matchedKitabIds: Set<string>;
  matchedPondokIds: Set<string>;
  matchedKitabEntries: KitabEntry[];
  matchedPesantrenNodes: PesantrenNode[];
  targetYawRad: number;
  targetPitchRad: number;
  triggeredAtMs: number;
}

const GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));
const CAMERA_DISTANCE = 3.15;

function fibonacciPoint(
  index: number,
  total: number,
  radius: number
): [number, number, number] {
  if (total <= 1) return [0, 0, radius];
  const y = 1 - (2 * index + 1) / total;
  const rAtY = Math.sqrt(Math.max(0, 1 - y * y));
  const theta = GOLDEN_ANGLE * index;
  const x = Math.cos(theta) * rAtY;
  const z = Math.sin(theta) * rAtY;
  return [x * radius, y * radius, z * radius];
}

function shortenKitabLabel(title: string): string {
  const clean = title.split(" (")[0].trim();
  return clean.length <= 16 ? clean : clean.slice(0, 15).trimEnd() + "…";
}

function sqDist(a: SphereNode3D, b: SphereNode3D): number {
  const dx = a.baseX - b.baseX;
  const dy = a.baseY - b.baseY;
  const dz = a.baseZ - b.baseZ;
  return dx * dx + dy * dy + dz * dz;
}

export function buildSphereGraph(
  kitabs: KitabEntry[],
  pesantrens: PesantrenNode[]
): SphereGraph3D {
  const activePondoks = pesantrens.slice(0, 14);
  const activeKitabs = kitabs.slice(0, 14);

  const combined: { kind: SphereNodeKind; kitab?: KitabEntry; pondok?: PesantrenNode }[] = [];
  const maxLen = Math.max(activePondoks.length, activeKitabs.length);
  for (let i = 0; i < maxLen; i++) {
    if (i < activeKitabs.length) {
      combined.push({ kind: "KITAB", kitab: activeKitabs[i] });
    }
    if (i < activePondoks.length) {
      combined.push({ kind: "PONDOK", pondok: activePondoks[i] });
    }
  }

  const total = Math.max(combined.length, 1);
  const nodes: SphereNode3D[] = combined.map((item, idx) => {
    const radius = item.kind === "KITAB" ? 0.98 : 1.03;
    const [bx, by, bz] = fibonacciPoint(idx, total, radius);

    if (item.kind === "KITAB" && item.kitab) {
      const k = item.kitab;
      const tokens = `${k.title} ${k.category} ${k.author} ${k.summary}`
        .toLowerCase()
        .split(/[^a-z0-9']+/)
        .filter((t) => t.length >= 3);
      return {
        id: `kitab_${k.id}`,
        kind: "KITAB",
        title: k.title,
        shortLabel: shortenKitabLabel(k.title),
        subtitle: k.author,
        categoryTag: k.category,
        keywords: Array.from(new Set(tokens)),
        baseX: bx,
        baseY: by,
        baseZ: bz,
        kitabEntry: k,
      };
    }

    const p = item.pondok!;
    const tokens = `${p.name} ${p.shortCode} ${p.kecamatan} ${p.educationPrograms} ${p.description}`
      .toLowerCase()
      .split(/[^a-z0-9']+/)
      .filter((t) => t.length >= 3);
    return {
      id: `pondok_${p.id}`,
      kind: "PONDOK",
      title: p.name,
      shortLabel: p.shortCode || p.name.slice(0, 6).toUpperCase(),
      subtitle: `${p.kecamatan}, ${p.kabupaten}`,
      categoryTag: p.onlineStatus === "ONLINE" ? "Pondok Aktif" : "Pondok",
      keywords: Array.from(new Set(tokens)),
      baseX: bx,
      baseY: by,
      baseZ: bz,
      pesantrenNode: p,
    };
  });

  const edges: SphereEdge3D[] = [];
  const edgeKeys = new Set<string>();
  const addEdge = (a: string, b: string, isCrossLink: boolean) => {
    if (a === b) return;
    const key = a < b ? `${a}|${b}` : `${b}|${a}`;
    if (edgeKeys.has(key)) return;
    edgeKeys.add(key);
    edges.push({ fromId: a, toId: b, isCrossLink });
  };

  for (const node of nodes) {
    const others = nodes
      .filter((o) => o.id !== node.id)
      .sort((a, b) => sqDist(node, a) - sqDist(node, b));
    for (const n of others.slice(0, 2)) {
      addEdge(node.id, n.id, node.kind !== n.kind);
    }
  }

  const kitabNodes = nodes.filter((n) => n.kind === "KITAB");
  const pondokNodes = nodes.filter((n) => n.kind === "PONDOK");
  if (pondokNodes.length > 0) {
    kitabNodes.forEach((kNode, idx) => {
      const pNode = pondokNodes[idx % pondokNodes.length];
      addEdge(kNode.id, pNode.id, true);
    });
  }

  return { nodes, edges };
}

export function projectNodes(
  graph: SphereGraph3D,
  yawRad: number,
  pitchRad: number,
  centerX: number,
  centerY: number,
  sphereRadiusPx: number,
  filterMode: SphereFilterMode,
  focus: SphereQueryFocus | null
): ProjectedSphereNode[] {
  const cosY = Math.cos(yawRad);
  const sinY = Math.sin(yawRad);
  const cosX = Math.cos(pitchRad);
  const sinX = Math.sin(pitchRad);

  const visibleNodes = graph.nodes.filter((n) => {
    if (filterMode === "ALL") return true;
    if (filterMode === "KITAB_ONLY") return n.kind === "KITAB";
    return n.kind === "PONDOK";
  });

  const hasFocus = focus !== null;

  return visibleNodes
    .map((node) => {
      const x1 = node.baseX * cosY + node.baseZ * sinY;
      const z1 = -node.baseX * sinY + node.baseZ * cosY;
      const y2 = node.baseY * cosX - z1 * sinX;
      const z2 = node.baseY * sinX + z1 * cosX;

      const perspective = CAMERA_DISTANCE / Math.max(0.48, CAMERA_DISTANCE - z2);
      const screenX = centerX + x1 * sphereRadiusPx * perspective;
      const screenY = centerY - y2 * sphereRadiusPx * perspective;

      const depthNorm = Math.min(1, Math.max(0, (z2 + 1.05) / 2.1));
      const isMatched = focus
        ? node.kind === "KITAB"
          ? focus.matchedKitabIds.has(node.id)
          : focus.matchedPondokIds.has(node.id)
        : false;
      const isDimmed = hasFocus && !isMatched;
      const baseAlpha = Math.min(1, Math.max(0.32, 0.34 + 0.66 * depthNorm));
      const depthAlpha = isMatched
        ? 1
        : isDimmed
        ? Math.min(0.38, Math.max(0.16, baseAlpha * 0.32))
        : baseAlpha;

      return {
        node,
        screenX,
        screenY,
        z3d: z2,
        depthNorm,
        perspectiveScale: perspective * (0.72 + 0.34 * depthNorm),
        depthAlpha,
        isMatched,
        isDimmed,
      };
    })
    .sort((a, b) => a.z3d - b.z3d);
}

function expandIslamicKeywords(tokens: string[]): Set<string> {
  const result = new Set(tokens);
  for (const t of tokens) {
    if (["sholat", "salat", "shalat", "jamaah", "berjamaah", "makmum", "imam", "qasar", "jamak"].includes(t)) {
      ["sholat", "salat", "jamaah", "safinah", "fathul", "mu'in", "qasar", "fikih"].forEach((w) => result.add(w));
    } else if (["wudhu", "wudu", "thaharah", "bersuci", "najis", "mandi", "tayamum", "air"].includes(t)) {
      ["thaharah", "wudhu", "wudu", "safinah", "fathul", "qorib", "fikih"].forEach((w) => result.add(w));
    } else if (["zakat", "infaq", "sedekah", "wakaf", "mal", "fitrah", "nisab", "haul"].includes(t)) {
      ["zakat", "wakaf", "safinah", "riyadhus", "muamalah", "fikih"].forEach((w) => result.add(w));
    } else if (["jual", "beli", "riba", "muamalah", "akad", "syariah", "bisnis", "hutang"].includes(t)) {
      ["muamalah", "buyu'", "fathul", "qorib", "syariah", "fikih"].forEach((w) => result.add(w));
    } else if (["adab", "ilmu", "santri", "guru", "ustaz", "kyai", "kiai", "akhlak", "tasawuf", "niat"].includes(t)) {
      ["ta'lim", "adab", "bidayatul", "nashaihul", "arba'in", "niat", "ilmu"].forEach((w) => result.add(w));
    } else if (["hadis", "hadits", "sunnah", "shahih", "ukhuwah", "ukhuwwah"].includes(t)) {
      ["hadis", "arba'in", "riyadhus", "ukhuwwah"].forEach((w) => result.add(w));
    } else if (["aqidah", "akidah", "tauhid", "iman", "sifat", "allah"].includes(t)) {
      ["akidah", "aqidatul", "tauhid"].forEach((w) => result.add(w));
    } else if (["tafsir", "quran", "qur'an", "ayat", "surah"].includes(t)) {
      ["tafsir", "jalalain", "al-qur'an"].forEach((w) => result.add(w));
    } else if (["nahwu", "sharaf", "shorof", "arab", "kalam", "kitab", "gundul"].includes(t)) {
      ["nahwu", "jurumiyah", "alfiyah"].forEach((w) => result.add(w));
    }
  }
  return result;
}

export function matchQueryToSphereCluster(
  query: string,
  graph: SphereGraph3D
): SphereQueryFocus {
  const rawTokens = query
    .toLowerCase()
    .replace(/[^a-z0-9' ]/g, " ")
    .split(/\s+/)
    .filter((t) => t.length >= 2);
  const expanded = expandIslamicKeywords(rawTokens);

  const kitabNodes = graph.nodes.filter((n) => n.kind === "KITAB");
  const pondokNodes = graph.nodes.filter((n) => n.kind === "PONDOK");

  const scoredKitab = kitabNodes
    .map((node) => {
      let score = 0;
      const titleLow = node.title.toLowerCase();
      const catLow = node.categoryTag.toLowerCase();
      expanded.forEach((tok) => {
        if (titleLow.includes(tok)) score += 6;
        if (catLow.includes(tok)) score += 3;
        if (node.keywords.some((k) => k.includes(tok) || tok.includes(k))) score += 2;
      });
      return { node, score };
    })
    .sort((a, b) => b.score - a.score);

  let matchedKitabNodes = scoredKitab
    .filter((x) => x.score > 0)
    .slice(0, 4)
    .map((x) => x.node);
  if (matchedKitabNodes.length === 0) matchedKitabNodes = kitabNodes.slice(0, 3);
  const matchedKitabIds = new Set(matchedKitabNodes.map((n) => n.id));

  const scoredPondok = pondokNodes
    .map((node) => {
      let score = 0;
      const titleLow = node.title.toLowerCase();
      const subLow = node.subtitle.toLowerCase();
      expanded.forEach((tok) => {
        if (titleLow.includes(tok)) score += 8;
        if (subLow.includes(tok)) score += 5;
        if (node.keywords.some((k) => k.includes(tok))) score += 2;
      });
      const connectedCount = graph.edges.filter(
        (e) =>
          (e.fromId === node.id && matchedKitabIds.has(e.toId)) ||
          (e.toId === node.id && matchedKitabIds.has(e.fromId))
      ).length;
      score += connectedCount * 3;
      return { node, score };
    })
    .sort((a, b) => b.score - a.score);

  let matchedPondokNodes = scoredPondok
    .filter((x) => x.score > 0)
    .slice(0, 3)
    .map((x) => x.node);
  if (matchedPondokNodes.length === 0) matchedPondokNodes = pondokNodes.slice(0, 2);
  const matchedPondokIds = new Set(matchedPondokNodes.map((n) => n.id));

  const focusTargets = [
    ...matchedKitabNodes.slice(0, 2),
    ...matchedPondokNodes.slice(0, 2),
  ];
  let avgX = 0;
  let avgY = 0;
  let avgZ = 0;
  for (const t of focusTargets) {
    avgX += t.baseX;
    avgY += t.baseY;
    avgZ += t.baseZ;
  }
  const mag = Math.max(0.001, Math.hypot(avgX, avgY, avgZ));
  const ux = avgX / mag;
  const uy = avgY / mag;
  const uz = avgZ / mag;

  const targetYawRad = -Math.atan2(ux, uz);
  const targetPitchRad = Math.min(
    1.2,
    Math.max(-1.2, Math.atan2(uy, Math.hypot(ux, uz)))
  );

  return {
    query: query.trim(),
    matchedKitabIds,
    matchedPondokIds,
    matchedKitabEntries: matchedKitabNodes
      .map((n) => n.kitabEntry)
      .filter((k): k is KitabEntry => Boolean(k)),
    matchedPesantrenNodes: matchedPondokNodes
      .map((n) => n.pesantrenNode)
      .filter((p): p is PesantrenNode => Boolean(p)),
    targetYawRad,
    targetPitchRad,
    triggeredAtMs: Date.now(),
  };
}
