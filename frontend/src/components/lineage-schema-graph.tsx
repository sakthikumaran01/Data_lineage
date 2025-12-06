// Data Lineage Graph with Schema Details using React Flow
import React, { useState } from "react";
import ReactFlow, {
  Background,
  Controls,
  MiniMap,
  Node,
  Edge,
  Handle,
  useReactFlow,
} from "reactflow";
import "reactflow/dist/style.css";
import { Card, CardContent } from "@/components/ui/card";

// Example lineage data structure with schema/columns and column-level edges
export type LineageSchemaNode = {
  id: string;
  label: string;
  columns: string[];
};

export type LineageSchemaEdge = {
  id: string;
  source: string;
  target: string;
  sourceHandle?: string; // column name
  targetHandle?: string; // column name
  label?: string;
};

// Demo data for jobs and run details
const jobDetails = {
  process_daily_sales: {
    jobName: "process_daily_sales",
    lastRun: "2025-12-05 22:10",
    error: "No errors",
    status: "Success",
  },
  aggregate_sales_kpi: {
    jobName: "aggregate_sales_kpi",
    lastRun: "2025-12-05 22:15",
    error: "No errors",
    status: "Success",
  },
};

// Add more schemas and complex connections
const nodes = [
  {
    id: "raw_sales_transactions",
    type: "schemaNode",
    data: {
      label: "Raw Sales Transactions",
      columns: ["order_id", "customer_id", "amount", "date"],
    },
    position: { x: 0, y: 100 },
  },
  {
    id: "staging_sales_clean",
    type: "schemaNode",
    data: {
      label: "Validated Sales Records",
      columns: ["order_id", "customer_id", "amount", "date", "is_valid"],
    },
    position: { x: 350, y: 100 },
  },
  {
    id: "mart_daily_sales_kpi",
    type: "schemaNode",
    data: {
      label: "Daily Sales KPI Mart",
      columns: ["order_id", "amount", "date", "kpi_score"],
    },
    position: { x: 700, y: 100 },
  },
  {
    id: "customer_master",
    type: "schemaNode",
    data: {
      label: "Customer Master Data",
      columns: ["customer_id", "name", "email", "segment"],
    },
    position: { x: 0, y: 300 },
  },
  {
    id: "sales_enriched",
    type: "schemaNode",
    data: {
      label: "Enriched Sales Data",
      columns: ["order_id", "customer_id", "amount", "date", "segment", "kpi_score"],
    },
    position: { x: 350, y: 300 },
  },
  {
    id: "bi_sales_dashboard",
    type: "schemaNode",
    data: {
      label: "BI Sales Dashboard",
      columns: ["order_id", "customer_id", "amount", "date", "segment", "dashboard_metric"],
    },
    position: { x: 700, y: 300 },
  },
];

const edges = [
  {
    id: "e1",
    source: "raw_sales_transactions",
    target: "staging_sales_clean",
    sourceHandle: "order_id",
    targetHandle: "order_id",
    label: "process_daily_sales",
    animated: true,
    style: { stroke: "#6366f1", strokeWidth: 3 },
  },
  {
    id: "e2",
    source: "staging_sales_clean",
    target: "mart_daily_sales_kpi",
    sourceHandle: "order_id",
    targetHandle: "order_id",
    label: "aggregate_sales_kpi",
    animated: true,
    style: { stroke: "#22d3ee", strokeWidth: 3 },
  },
  {
    id: "e3",
    source: "customer_master",
    target: "sales_enriched",
    sourceHandle: "customer_id",
    targetHandle: "customer_id",
    label: "enrich_customer_segment",
    animated: true,
    style: { stroke: "#f59e42", strokeWidth: 3 },
  },
  {
    id: "e4",
    source: "mart_daily_sales_kpi",
    target: "sales_enriched",
    sourceHandle: "kpi_score",
    targetHandle: "kpi_score",
    label: "join_kpi",
    animated: true,
    style: { stroke: "#10b981", strokeWidth: 3 },
  },
  {
    id: "e5",
    source: "sales_enriched",
    target: "bi_sales_dashboard",
    sourceHandle: "order_id",
    targetHandle: "order_id",
    label: "dashboard_load",
    animated: true,
    style: { stroke: "#ef4444", strokeWidth: 3 },
  },
  {
    id: "e6",
    source: "sales_enriched",
    target: "bi_sales_dashboard",
    sourceHandle: "segment",
    targetHandle: "segment",
    label: "dashboard_load",
    animated: true,
    style: { stroke: "#ef4444", strokeWidth: 3 },
  },
];

// Custom node with clickable columns
function SchemaNode({ id, data, onColumnClick, highlightedCol }: { id: string; data: any; onColumnClick: (col: string, nodeId: string) => void; highlightedCol: string | null }) {
  return (
    <Card className="min-w-[200px] shadow-lg border-2 border-primary">
      <CardContent className="p-2">
        <div className="font-bold mb-1 text-primary text-base">{data.label}</div>
        <div className="space-y-1">
          {data.columns.map((col: string) => (
            <div
              key={col}
              className={`text-xs px-2 py-1 rounded bg-muted mb-1 cursor-pointer transition-all duration-200 ${highlightedCol === col ? "bg-primary text-white" : "hover:bg-primary/20"}`}
              style={{ borderLeft: "3px solid #6366f1" }}
              onClick={() => onColumnClick(col, id)}
              title={`Show lineage for ${col}`}
            >
              <Handle type="source" position="right" id={col} style={{ opacity: 0 }} />
              <Handle type="target" position="left" id={col} style={{ opacity: 0 }} />
              {col}
            </div>
          ))}
        </div>
        {/* Show job status for all jobs related to this schema */}
        <div className="mt-2">
          {data.jobs && data.jobs.length > 0 && (
            <div className="text-xs font-semibold text-muted-foreground">Job Status:</div>
          )}
          {data.jobs && data.jobs.map((job: any) => (
            <div key={job.jobName} className={`text-xs px-2 py-1 rounded mb-1 ${job.status === 'Success' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}`}>
              {job.jobName}: {job.status}
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  );
}

const nodeTypes = {
  schemaNode: (props: any) => <SchemaNode {...props} onColumnClick={props.data.onColumnClick} highlightedCol={props.data.highlightedCol} />,
};

function EdgeDetails({ edge, onClose }: { edge: any; onClose: () => void }) {
  const details = jobDetails[String(edge.label) as keyof typeof jobDetails] || {};
  return (
    <div className="absolute z-50 bg-background border rounded shadow-lg p-4 top-8 left-1/2 -translate-x-1/2 min-w-[260px]">
      <div className="font-bold text-primary mb-2">Job: {details.jobName || edge.label}</div>
      <div className="text-sm mb-1">Last Run: {details.lastRun || "N/A"}</div>
      <div className="text-sm mb-1">Status: {details.status || "N/A"}</div>
      <div className="text-sm mb-1">Error: {details.error || "N/A"}</div>
      <button className="mt-2 px-3 py-1 rounded bg-primary text-white" onClick={onClose}>Close</button>
    </div>
  );
}

export default function LineageSchemaGraph() {
  const [selectedEdge, setSelectedEdge] = useState<any | null>(null);
  const [highlightedCol, setHighlightedCol] = useState<string | null>(null);
  const [highlightedNode, setHighlightedNode] = useState<string | null>(null);

  // Logic to highlight only edges related to the selected column
  const handleColumnClick = (col: string, nodeId: string) => {
    setHighlightedCol(col);
    setHighlightedNode(nodeId);
  };

  // Pass highlight info to nodes
  const nodesWithHandlers = nodes.map((n) => ({
    ...n,
    data: {
      ...n.data,
      onColumnClick: handleColumnClick,
      highlightedCol: highlightedNode === n.id ? highlightedCol : null,
      jobs: n.data.jobs || [],
    },
  }));

  // Highlight all edges that connect the selected column in any schema, regardless of casing
  const edgesWithHighlight = highlightedCol
    ? edges
        .filter(e => e.sourceHandle?.toLowerCase() === highlightedCol.toLowerCase() && e.targetHandle?.toLowerCase() === highlightedCol.toLowerCase())
        .map((e) => ({
          ...e,
          style: { ...e.style, stroke: '#22c55e', strokeWidth: 5, opacity: 1 }, // green for highlighted
          animated: true,
        }))
    : [];

  return (
    <div style={{ width: "100%", height: 420, position: "relative" }}>
      {selectedEdge && <EdgeDetails edge={selectedEdge} onClose={() => setSelectedEdge(null)} />}
      <ReactFlow
        nodes={nodesWithHandlers}
        edges={edgesWithHighlight.map(e => ({ ...e, onClick: () => setSelectedEdge(e) }))}
        nodeTypes={nodeTypes}
        fitView
        onEdgeClick={(_event: React.MouseEvent, edge: any) => setSelectedEdge(edge)}
        panOnDrag={true}
        zoomOnScroll={true}
        zoomOnPinch={true}
        style={{ background: "linear-gradient(90deg,#f0f4f8 0%,#e0e7ef 100%)" }}
      >
        <Background color="#e0e7ef" gap={16} />
        <MiniMap nodeColor={() => "#6366f1"} />
        <Controls />
      </ReactFlow>
    </div>
  );
}
