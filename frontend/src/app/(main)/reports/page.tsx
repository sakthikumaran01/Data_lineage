import { ReportExporter } from "./report-exporter";

export default function ReportsPage() {
  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-headline font-bold tracking-tight">Reports & Exports</h1>
        <p className="text-muted-foreground">Generate and export data lineage reports for compliance and analysis.</p>
      </div>
      <ReportExporter />
    </div>
  );
}
