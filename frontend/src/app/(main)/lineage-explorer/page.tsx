"use client";

import { useState, useCallback, useEffect } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { LineageGraph } from "@/components/lineage-graph";
import {
  Download,
  SlidersHorizontal,
  Eye,
  Code,
  Maximize,
  Minimize,
} from "lucide-react";
import {
  FilterPanel,
  type Filters,
} from "@/components/lineage-explorer/filter-panel";
import { DetailsPanel } from "@/components/lineage-explorer/details-panel";
import type { LineageNode, LineageEdge } from "@/lib/types";
import {
  Sheet,
  SheetTrigger,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";
import { ErrorBoundary } from "@/components/error-boundary";
import { Panel, PanelGroup, PanelResizeHandle } from "react-resizable-panels";
import { useToast } from "@/hooks/use-toast";
import { useIsMobile } from "@/hooks/use-mobile";
import {
  apiFindNodeByLabel,
  apiGetLineageGraph,
  ApiLineageGraphResponse,
} from "../../../api";

const initialFilters: Filters = {
  domains: [],
  environments: [],
  technologies: [],
};

// transform API graph → UI nodes/edges
function transformGraphResponse(apiGraph: ApiLineageGraphResponse): {
  nodes: LineageNode[];
  edges: LineageEdge[];
} {
  const { nodes: apiNodes, edges: apiEdges } = apiGraph;

  if (!apiNodes || apiNodes.length === 0) {
    return { nodes: [], edges: [] };
  }

  const nodeMap = new Map(apiNodes.map((n) => [n._id, n]));

  const outgoing = new Map<string, string[]>();
  const inDegree = new Map<string, number>();

  apiNodes.forEach((n) => {
    outgoing.set(n._id, []);
    inDegree.set(n._id, 0);
  });

  apiEdges.forEach((e) => {
    const from = e.sourceNode;
    const to = e.targetNode;
    if (!outgoing.has(from)) outgoing.set(from, []);
    outgoing.get(from)!.push(to);
    if (!inDegree.has(to)) inDegree.set(to, 0);
    inDegree.set(to, (inDegree.get(to) || 0) + 1);
  });

  const layer = new Map<string, number>();
  const queue: string[] = [];

  inDegree.forEach((deg, id) => {
    if (deg === 0) {
      layer.set(id, 0);
      queue.push(id);
    }
  });

  while (queue.length > 0) {
    const current = queue.shift()!;
    const currentLayer = layer.get(current) ?? 0;
    const neighbors = outgoing.get(current) || [];
    neighbors.forEach((nb) => {
      const prevLayer = layer.get(nb);
      const candidate = currentLayer + 1;
      if (prevLayer == null || candidate > prevLayer) {
        layer.set(nb, candidate);
      }
      const newDeg = (inDegree.get(nb) || 0) - 1;
      inDegree.set(nb, newDeg);
      if (newDeg === 0) {
        queue.push(nb);
      }
    });
  }

  apiNodes.forEach((n) => {
    if (!layer.has(n._id)) {
      layer.set(n._id, 0);
    }
  });

  const groups = new Map<number, typeof apiNodes>();
  layer.forEach((lvl, id) => {
    const node = nodeMap.get(id);
    if (!node) return;
    if (!groups.has(lvl)) groups.set(lvl, []);
    groups.get(lvl)!.push(node);
  });

  const sortedLevels = Array.from(groups.keys()).sort((a, b) => a - b);

  const lineageNodes: LineageNode[] = [];

  sortedLevels.forEach((lvlIndex, i) => {
    const group = groups.get(lvlIndex)!;
    const x = i * 220;

    group.forEach((node, j) => {
      const y = (j - (group.length - 1) / 2) * 100;

      const type =
        node.refType === "job"
          ? "Job"
          : node.refType === "dataset"
          ? "Dataset"
          : (node.refType || "Node");

      lineageNodes.push({
        id: node._id,
        name: node.label || node.name || "Unknown",
        type: type as any,
        domain:
          node.domain === "Sales" ||
          node.domain === "Purchase" ||
          node.domain === "Revenue"
            ? node.domain
            : undefined,
        environment:
          node.environment === "Dev" ||
          node.environment === "Test" ||
          node.environment === "Prod"
            ? node.environment
            : undefined,
        tech:
          node.technology === "PySpark" ||
          node.technology === "Oracle" ||
          node.technology === "SAS" ||
          node.technology === "Java" ||
          node.technology === "MongoDB" ||
          node.technology === "COBOL" ||
          node.technology === "Snowflake" ||
          node.technology === "Salesforce" ||
          node.technology === "Mainframe" ||
          node.technology === "SQL" ||
          node.technology === "Business Process"
            ? node.technology
            : undefined as never,
        x,
        y,
        z: 0, // Add default z value or set as needed
      });
    });
  });

  const lineageEdges: LineageEdge[] = apiEdges.map((e) => ({
    from: e.sourceNode,
    to: e.targetNode,
    label: e.relation || undefined,
  }));

  return { nodes: lineageNodes, edges: lineageEdges };
}

export default function LineageExplorerPage() {
  const [selectedNode, setSelectedNode] = useState<LineageNode | null>(null);
  const [viewMode, setViewMode] = useState<"technical" | "business">(
    "technical"
  );
  const [filters, setFilters] = useState<Filters>(initialFilters);
  const [isMaximized, setIsMaximized] = useState(false);
  const [nodes, setNodes] = useState<LineageNode[]>([]);
  const [edges, setEdges] = useState<LineageEdge[]>([]);
  const [loading, setLoading] = useState(false);

  const { toast } = useToast();
  const isMobile = useIsMobile();
  const searchParams = useSearchParams();
  const router = useRouter();

  const handleNodeClick = (node: LineageNode | null) => {
    setSelectedNode(node);
  };

  const handleFilterChange = useCallback((newFilters: Filters) => {
    setFilters(newFilters);
  }, []);

  const handleExport = () => {
    toast({
      title: "Lineage export simulated",
      description: "Use Reports & Export for full exports.",
    });
  };

  // fetch graph whenever nodeId in URL changes
  useEffect(() => {
    const controller = new AbortController();

    async function loadGraph() {
      try {
        setLoading(true);

        let nodeId = searchParams.get("nodeId");
        let label = searchParams.get("label") || "mart.daily_sales";

        // if no nodeId, try to resolve label
        if (!nodeId) {
          const res = await apiFindNodeByLabel(label);
          const first = Array.isArray(res) ? res[0] : res[0];
          if (!first) {
            toast({
              title: "No lineage found",
              description: `No node found for label ${label}`,
            });
            setNodes([]);
            setEdges([]);
            return;
          }
          nodeId = first._id;
        }

        if (!nodeId) {
          throw new Error("nodeId is required to fetch lineage graph.");
        }
        const apiGraph = await apiGetLineageGraph(nodeId);
        const { nodes, edges } = transformGraphResponse(apiGraph);
        setNodes(nodes);
        setEdges(edges);

        // center node in selection
        const center = nodes.find((n) => n.id === apiGraph.centerNodeId);
        if (center) setSelectedNode(center);
      } catch (e: any) {
        console.error(e);
        toast({
          title: "Failed to load lineage",
          description: e.message || "Backend not reachable",
          variant: "destructive",
        });
      } finally {
        setLoading(false);
      }
    }

    loadGraph();

    return () => controller.abort();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchParams]);

  const MainContent = () => (
    <div className="flex h-full flex-1 flex-col overflow-hidden">
      <div className="flex items-center justify-between border-b p-2 md:p-4">
        <div className="flex items-center gap-2">
          <Sheet>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" className="lg:hidden">
                <SlidersHorizontal className="h-4 w-4" />
                <span className="sr-only">Toggle Filters</span>
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-80 p-0">
              <SheetHeader>
                <SheetTitle className="p-4 border-b">Filters</SheetTitle>
              </SheetHeader>
              <FilterPanel onFilterChange={handleFilterChange} />
            </SheetContent>
          </Sheet>
          <div>
            <h1 className="text-xl md:text-2xl font-headline font-bold tracking-tight">
              Lineage Explorer
            </h1>
            <p className="hidden md:block text-sm text-muted-foreground">
              Visualize end-to-end data lineage.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <div className="hidden sm:flex items-center gap-2">
            <Button
              variant={viewMode === "technical" ? "secondary" : "outline"}
              size="sm"
              onClick={() => setViewMode("technical")}
            >
              <Code className="mr-2 h-4 w-4" />
              Technical
            </Button>
            <Button
              variant={viewMode === "business" ? "secondary" : "outline"}
              size="sm"
              onClick={() => setViewMode("business")}
              disabled
            >
              <Eye className="mr-2 h-4 w-4" />
              Business
            </Button>
          </div>
          <Button
            variant="outline"
            size="icon"
            onClick={() => setIsMaximized(!isMaximized)}
          >
            {isMaximized ? (
              <Minimize className="h-4 w-4" />
            ) : (
              <Maximize className="h-4 w-4" />
            )}
          </Button>
          <Button className="gap-2" onClick={handleExport}>
            <Download className="h-4 w-4" />
            <span className="hidden sm:inline">Export</span>
          </Button>
        </div>
      </div>
      <div className="flex-1 rounded-lg lg:border-t-0 overflow-hidden">
        <LineageGraph
          nodes={nodes}
          edges={edges}
        />
        {loading && (
          <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
            <div className="rounded-md bg-background/80 px-3 py-1 text-xs text-muted-foreground">
              Loading lineage…
            </div>
          </div>
        )}
      </div>
    </div>
  );

  if (isMobile) {
    return (
      <div className="flex h-[calc(100vh-8rem)] w-full flex-col -m-4 sm:-m-6">
        <MainContent />
        <Sheet
          open={!!selectedNode}
          onOpenChange={(open) => !open && setSelectedNode(null)}
        >
          <SheetContent side="right" className="w-full max-w-md p-0">
            <SheetHeader>
              <SheetTitle className="sr-only">Node Details</SheetTitle>
            </SheetHeader>
            <ErrorBoundary>
              <DetailsPanel
                node={selectedNode}
                onClose={() => setSelectedNode(null)}
                isSheet={true}
              />
            </ErrorBoundary>
          </SheetContent>
        </Sheet>
      </div>
    );
  }

  return (
    <div className="h-[calc(100vh-8rem)] w-full -m-4 sm:-m-6">
      <PanelGroup direction="horizontal">
        {!isMaximized && (
          <Panel defaultSize={20} minSize={15} maxSize={30}>
            <div className="h-full overflow-y-auto">
              <FilterPanel onFilterChange={handleFilterChange} />
            </div>
          </Panel>
        )}
        {!isMaximized && (
          <PanelResizeHandle className="w-2 bg-border hover:bg-primary transition-colors" />
        )}
        <Panel>
          <MainContent />
        </Panel>
        {!isMaximized && (
          <>
            <PanelResizeHandle className="w-2 bg-border hover:bg-primary transition-colors" />
            <Panel
              defaultSize={25}
              minSize={20}
              maxSize={40}
              id="details-panel"
            >
              <ErrorBoundary>
                <DetailsPanel
                  node={selectedNode}
                  onClose={() => setSelectedNode(null)}
                />
              </ErrorBoundary>
            </Panel>
          </>
        )}
      </PanelGroup>
    </div>
  );
}
