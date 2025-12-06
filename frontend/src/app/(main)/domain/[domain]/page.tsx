
import Link from "next/link";
import React from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardDescription,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { GitBranch, HardDrive, FileText, ArrowRight, GitGraph } from "lucide-react";

type DomainPageProps = {
  params: {
    domain: string;
  };
   searchParams: { [key: string]: string | string[] | undefined };
};

// Helper to capitalize the first letter of a string
const capitalize = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);

export default function DomainPage({ params, searchParams }: DomainPageProps) {
  const { domain } = params;
  const domainTitle = capitalize(domain);

  const domainData = {
    sales: {
      datasets: 84,
      pipelines: 120,
      reports: 45,
      lineage: "raw.sales_transactions → staging.sales_clean → mart.daily_sales → dashboard: Sales Performance"
    },
    purchase: {
      datasets: 42,
      pipelines: 65,
      reports: 22,
      lineage: "raw.po_data → staging.purchase_orders → mart.vendor_spend → report: Vendor Analysis"
    },
    revenue: {
      datasets: 15,
      pipelines: 25,
      reports: 18,
      lineage: "mart.daily_sales → mart.revenue_attribution → viz.exec_dashboard → report: Financial Summary"
    },
  };
  
  const createHref = (href: string) => {
    const params = new URLSearchParams(searchParams.toString());
    return `${href}?${params.toString()}`;
  };

  const data = domainData[domain as keyof typeof domainData] || domainData.sales;

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-headline font-bold tracking-tight">
          {domainTitle} Data Lineage Overview
        </h1>
        <p className="text-muted-foreground">
          A business-friendly overview of the {domain} data domain.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Datasets in Domain
            </CardTitle>
            <HardDrive className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.datasets}</div>
            <p className="text-xs text-muted-foreground">
              Total datasets tracked
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Pipelines</CardTitle>
            <GitBranch className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.pipelines}</div>
            <p className="text-xs text-muted-foreground">
              Processing jobs and flows
            </p>
          </CardContent>
        </Card>
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">
              Downstream Reports
            </CardTitle>
            <FileText className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{data.reports}</div>
            <p className="text-xs text-muted-foreground">
              Reports and dashboards
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="font-headline">Mini Lineage Diagram</CardTitle>
          <CardDescription>
            A simplified view of the primary data flow for this domain.
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center rounded-md border bg-muted/50 p-6 font-mono text-sm text-muted-foreground">
            {data.lineage.split("→").map((item, index, arr) => (
              <React.Fragment key={index}>
                <span className="truncate rounded-md bg-background px-2 py-1 shadow-sm">{item.trim()}</span>
                {index < arr.length - 1 && <ArrowRight className="mx-2 h-4 w-4 shrink-0" />}
              </React.Fragment>
            ))}
          </div>
        </CardContent>
      </Card>
      
      <div className="flex justify-start">
        <Link href={createHref("/lineage-explorer")}>
            <Button className="gap-2">
                Open full Lineage Explorer for this domain
                <GitGraph className="h-4 w-4" />
            </Button>
        </Link>
      </div>
    </div>
  );
}
