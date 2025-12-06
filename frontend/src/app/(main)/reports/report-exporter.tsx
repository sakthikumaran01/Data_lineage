'use client';

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";

import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { useToast } from "@/hooks/use-toast";
import { FileDown } from "lucide-react";
import { DateRangePicker } from "./date-range-picker";
import {
  apiExportExcel,
  apiExportWord,
  apiFindNodeByLabel,
} from "../../../api";

const lineageData = [
  {
    source: "raw.sales_transactions",
    transformation: "process_daily_sales",
    target: "staging.sales_clean",
    technology: "PySpark",
    system: "Databricks", 
  },
  {
    source: "staging.sales_clean",
    transformation: "aggregate_sales_kpi",
    target: "mart.daily_sales_kpi",
    technology: "SQL",
    system: "Snowflake",
  },
  {
    source: "mart.daily_sales_kpi",
    transformation: "load_sales_dashboard",
    target: "bi.sales_performance",
    technology: "Tableau Prep",
    system: "Tableau",
  },
  {
    source: "raw.customer_data",
    transformation: "anonymize_pii",
    target: "staging.customer_anon",
    technology: "Python",
    system: "Internal",
  },
];

const DEFAULT_CENTER_LABEL = "mart.daily_sales";

function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function ReportExporter() {
  const { toast } = useToast();
  const searchParams = useSearchParams();

  const [centerNodeId, setCenterNodeId] = useState<string | null>(null);
  const [resolvingNode, setResolvingNode] = useState(true);
  const [exporting, setExporting] = useState<null | "Word" | "Excel">(null);

  // Resolve center node (for export) once, from URL or default label
  useEffect(() => {
    let cancelled = false;

    async function resolveCenterNode() {
      try {
        setResolvingNode(true);

        // If lineage explorer / search passed nodeId in query
        const nodeIdFromQuery = searchParams.get("nodeId");
        if (nodeIdFromQuery) {
          if (!cancelled) setCenterNodeId(nodeIdFromQuery);
          return;
        }

        // Otherwise, resolve by label (default mart.daily_sales)
        const label = searchParams.get("label") || DEFAULT_CENTER_LABEL;

        const res = await apiFindNodeByLabel(label);
        const first = Array.isArray(res) ? res[0] : res?.[0];

        if (!first) {
          if (!cancelled) {
            setCenterNodeId(null);
            toast({
              title: "No lineage found",
              description: `No node found for label "${label}". Exports are disabled.`,
              variant: "destructive",
            });
          }
          return;
        }

        if (!cancelled) {
          setCenterNodeId(first._id);
        }
      } catch (e: any) {
        console.error(e);
        if (!cancelled) {
          setCenterNodeId(null);
          toast({
            title: "Failed to resolve lineage root",
            description: e.message || "Backend not reachable",
            variant: "destructive",
          });
        }
      } finally {
        if (!cancelled) setResolvingNode(false);
      }
    }

    resolveCenterNode();

    return () => {
      cancelled = true;
    };
  }, [searchParams, toast]);

  const handleExport = async (format: "Word" | "Excel") => {
    if (!centerNodeId) {
      toast({
        title: "Cannot export",
        description:
          "No center lineage node is available. Open the Lineage Explorer from Search and try again.",
        variant: "destructive",
      });
      return;
    }

    try {
      setExporting(format);

      if (format === "Excel") {
        const blob = await apiExportExcel(centerNodeId);
        downloadBlob(blob, "lineage-report.xlsx");
        toast({
          title: "Excel export ready",
          description: "Downloaded lineage-report.xlsx",
        });
      } else {
        const blob = await apiExportWord(centerNodeId);
        downloadBlob(blob, "lineage-report.docx");
        toast({
          title: "Word export ready",
          description: "Downloaded lineage-report.docx",
        });
      }
    } catch (e: any) {
      console.error(e);
      toast({
        title: "Export failed",
        description: e.message || "Unable to generate export file.",
        variant: "destructive",
      });
    } finally {
      setExporting(null);
    }
  };

  const exportDisabled =
    resolvingNode || !centerNodeId || exporting !== null;

  return (
    <div className="grid gap-6 lg:grid-cols-3">
      <div className="lg:col-span-1">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">
              Export Configuration
            </CardTitle>
            <CardDescription>
              Select criteria to generate your report.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="export-type">Export Type</Label>
              <Select defaultValue="domain">
                <SelectTrigger id="export-type">
                  <SelectValue placeholder="Select what to export" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="domain">Full Domain</SelectItem>
                  <SelectItem value="dataset">Dataset Lineage</SelectItem>
                  <SelectItem value="job">Job Lineage</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="domain">Domain</Label>
              <Select defaultValue="sales">
                <SelectTrigger id="domain">
                  <SelectValue placeholder="Select a domain" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="sales">Sales</SelectItem>
                  <SelectItem value="purchase">Purchase</SelectItem>
                  <SelectItem value="revenue">Revenue</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label htmlFor="environment">Environment</Label>
              <Select defaultValue="prod">
                <SelectTrigger id="environment">
                  <SelectValue placeholder="Select an environment" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="prod">Production</SelectItem>
                  <SelectItem value="test">Test</SelectItem>
                  <SelectItem value="dev">Development</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="space-y-2">
              <Label>Date Range (Optional)</Label>
              <DateRangePicker />
            </div>
            <div className="text-xs text-muted-foreground pt-2">
              {resolvingNode
                ? "Resolving lineage center node…"
                : centerNodeId
                ? "Exports will be generated for the selected lineage graph."
                : "No lineage node resolved. Open the Lineage Explorer from Search to pick a dataset or job."}
            </div>
          </CardContent>
        </Card>
      </div>

      <div className="lg:col-span-2">
        <Card>
          <CardHeader>
            <CardTitle className="font-headline">
              Lineage Preview
            </CardTitle>
            <CardDescription>
            </CardDescription>
          </CardHeader>
          <CardContent>
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Source</TableHead>
                  <TableHead>Transformation/Job</TableHead>
                  <TableHead>Target</TableHead>
                  <TableHead>Technology</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {lineageData.map((row, index) => (
                  <TableRow key={index}>
                    <TableCell className="font-mono text-xs">
                      {row.source}
                    </TableCell>
                    <TableCell>{row.transformation}</TableCell>
                    <TableCell className="font-mono text-xs">
                      {row.target}
                    </TableCell>
                    <TableCell>{row.technology}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </CardContent>
          <CardFooter className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => handleExport("Word")}
              disabled={exportDisabled}
            >
              <FileDown className="mr-2 h-4 w-4" />
              {exporting === "Word"
                ? "Exporting Word…"
                : "Export to Word"}
            </Button>
            <Button
              onClick={() => handleExport("Excel")}
              disabled={exportDisabled}
            >
              <FileDown className="mr-2 h-4 w-4" />
              {exporting === "Excel"
                ? "Exporting Excel…"
                : "Export to Excel"}
            </Button>
          </CardFooter>
        </Card>
      </div>
    </div>
  );
}
