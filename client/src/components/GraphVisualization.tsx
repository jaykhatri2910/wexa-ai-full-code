import { useRef, useEffect, useCallback } from "react";
import ForceGraph2D from "react-force-graph-2d";
import { useNavigate } from "react-router-dom";
import type { GraphNode, GraphLink } from "../types";

interface GraphVisualizationProps {
  nodes: GraphNode[];
  links: GraphLink[];
  height?: number;
  onNodeClick?: (node: GraphNode) => void;
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
type FGRef = any;

interface FGNode {
  id: string;
  label: string;
  type: string;
  size?: number;
  color?: string;
  extra?: Record<string, unknown>;
  x?: number;
  y?: number;
}

interface FGLink {
  source: string | FGNode;
  target: string | FGNode;
  type: string;
}

const NODE_REL_SIZE = 4;

export default function GraphVisualization({
  nodes,
  links,
  height = 440,
  onNodeClick,
}: GraphVisualizationProps) {
  const navigate = useNavigate();
  const fgRef = useRef<FGRef>(null);

  // Auto-fit on mount / data change
  useEffect(() => {
    if (fgRef.current) {
      // Spread nodes apart to prevent labels from overlapping and being unreadable
      fgRef.current.d3Force("charge").strength(-200);
      fgRef.current.d3Force("link").distance(75);
    }
    const timeout = setTimeout(() => {
      if (fgRef.current?.zoomToFit) {
        fgRef.current.zoomToFit(400, 60);
      }
    }, 600);
    return () => clearTimeout(timeout);
  }, [nodes, links]);

  const handleNodeClick = useCallback(
    (node: FGNode) => {
      const gn = node as unknown as GraphNode;
      if (onNodeClick) {
        onNodeClick(gn);
        return;
      }
      if (gn.type === "Person") navigate(`/person/${gn.id}`);
    },
    [navigate, onNodeClick],
  );

  const getNodeColor = (type: string): string => {
    const map: Record<string, string> = {
      Person: "#6366f1",
      Company: "#f59e0b",
      Skill: "#10b981",
      Project: "#8b5cf6",
    };
    return map[type] ?? "#6366f1";
  };

  const paintNode = useCallback(
    (node: FGNode, ctx: CanvasRenderingContext2D, globalScale: number) => {
      const r = (node.size ?? 5) * NODE_REL_SIZE * 0.5;
      const color = node.color ?? getNodeColor(node.type);
      const label = node.label ?? "";
      const fontSize = Math.max(10, 12 / globalScale);

      // Glow halo
      ctx.save();
      ctx.shadowBlur = 14;
      ctx.shadowColor = color + "77";

      // Outer ring
      ctx.beginPath();
      ctx.arc(node.x ?? 0, node.y ?? 0, r, 0, 2 * Math.PI);
      ctx.fillStyle = color + "18";
      ctx.fill();
      ctx.strokeStyle = color + "bb";
      ctx.lineWidth = 1.2 / globalScale;
      ctx.stroke();

      // Inner dot
      ctx.beginPath();
      ctx.arc(node.x ?? 0, node.y ?? 0, r * 0.45, 0, 2 * Math.PI);
      ctx.fillStyle = color;
      ctx.fill();

      ctx.restore();

      // Label — only render when zoomed in enough
      if (globalScale >= 0.55) {
        ctx.font = `${fontSize}px Inter, system-ui, sans-serif`;
        ctx.textAlign = "center";
        ctx.textBaseline = "top";
        ctx.fillStyle = "rgba(241,240,255,0.82)";
        const displayLabel =
          label.length > 18 ? label.slice(0, 17) + "…" : label;
        ctx.fillText(
          displayLabel,
          node.x ?? 0,
          (node.y ?? 0) + r + 4 / globalScale,
        );
      }
    },
    [],
  );

  const paintLink = useCallback(
    (link: FGLink, ctx: CanvasRenderingContext2D) => {
      const src = link.source as FGNode;
      const tgt = link.target as FGNode;
      if (src.x == null || tgt.x == null) return;

      const colorMap: Record<string, string> = {
        KNOWS: "#6366f128",
        MENTORS: "#8b5cf638",
        WORKS_AT: "#f59e0b28",
        HAS_SKILL: "#10b98128",
        WORKED_ON: "#ec489938",
      };
      ctx.strokeStyle = colorMap[link.type] ?? "#ffffff14";
      ctx.lineWidth = 0.8;
      ctx.beginPath();
      ctx.moveTo(src.x, src.y ?? 0);
      ctx.lineTo(tgt.x, tgt.y ?? 0);
      ctx.stroke();
    },
    [],
  );

  if (!nodes.length) return null;

  const legendItems = [
    { color: "#6366f1", label: "People" },
    { color: "#f59e0b", label: "Companies" },
    { color: "#10b981", label: "Skills" },
    { color: "#8b5cf6", label: "Projects" },
  ];

  return (
    <div className="card overflow-hidden relative" style={{ height }}>
      {/* Legend */}
      <div className="absolute top-3 left-3 z-10 flex flex-wrap gap-1.5">
        {legendItems.map(({ color, label }) => (
          <span
            key={label}
            className="flex items-center gap-1.5 px-2 py-1 rounded-lg bg-bg-secondary/80 backdrop-blur-sm text-[10px] text-text-secondary border border-border-subtle"
          >
            <span
              className="w-2 h-2 rounded-full flex-shrink-0"
              style={{ background: color }}
            />
            {label}
          </span>
        ))}
      </div>

      {/* Node count badge */}
      <div className="absolute top-3 right-3 z-10">
        <span className="px-2 py-1 rounded-lg bg-bg-secondary/80 backdrop-blur-sm text-[10px] text-text-muted border border-border-subtle">
          {nodes.length} nodes · {links.length} edges
        </span>
      </div>

      <ForceGraph2D
        ref={fgRef}
        graphData={{
          nodes: nodes as unknown as FGNode[],
          links: links as unknown as FGLink[],
        }}
        height={height}
        backgroundColor="transparent"
        nodeCanvasObject={
          paintNode as (
            node: object,
            ctx: CanvasRenderingContext2D,
            scale: number,
          ) => void
        }
        linkCanvasObject={
          paintLink as (link: object, ctx: CanvasRenderingContext2D) => void
        }
        onNodeClick={handleNodeClick as (node: object) => void}
        nodeLabel={(node) => {
          const n = node as FGNode;
          return `<div style="background:#1a1a26;border:1px solid rgba(255,255,255,.12);padding:6px 10px;border-radius:8px;font-family:Inter,sans-serif;font-size:12px;color:#f1f0ff;line-height:1.5"><strong>${n.label}</strong><br/><span style="color:#a09dc8;font-size:10px">${n.type}</span></div>`;
        }}
        linkLabel={(link) => {
          const l = link as FGLink;
          return `<div style="background:#1a1a26;border:1px solid rgba(255,255,255,.12);padding:3px 7px;border-radius:5px;font-size:10px;color:#a09dc8">${l.type}</div>`;
        }}
        cooldownTicks={100}
        d3AlphaDecay={0.015}
        d3VelocityDecay={0.25}
        enableNodeDrag
        enableZoomInteraction
        nodeRelSize={NODE_REL_SIZE}
      />
    </div>
  );
}
