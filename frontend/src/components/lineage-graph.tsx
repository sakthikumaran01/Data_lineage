"use client"

import React from "react";
import { ArrowRight } from "lucide-react";
import type { LineageNode, LineageEdge } from "@/lib/types";

export function LineageGraph({ nodes, edges }: { nodes: LineageNode[]; edges: LineageEdge[] }) {
  return (
    <div className="flex flex-col gap-6 p-4">
      <h2 className="text-xl font-bold">Data Lineage Diagram</h2>
      {edges.length === 0 ? (
        <div className="text-muted-foreground">No lineage data available.</div>
      ) : (
        <div className="space-y-4">
          {edges.map((edge, idx) => {
            const fromNode = nodes.find(n => n.id === edge.from);
            const toNode = nodes.find(n => n.id === edge.to);
            if (!fromNode || !toNode) return null;
            return (
              <div key={idx} className="flex items-center gap-4">
                <div className="flex flex-col items-center">
                  <span className="font-mono text-xs font-semibold">{fromNode.name}</span>
                  <span className="text-xs text-muted-foreground">{fromNode.type}</span>
                </div>
                <ArrowRight className="h-5 w-5 text-primary" />
                <div className="flex flex-col items-center">
                  <span className="font-mono text-xs font-semibold">{toNode.name}</span>
                  <span className="text-xs text-muted-foreground">{toNode.type}</span>
                </div>
                {edge.label && (
                  <span className="ml-4 text-xs text-muted-foreground">{edge.label}</span>
                )}
                <span className="ml-2 text-xs text-muted-foreground">{fromNode.tech || toNode.tech || ""}</span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
