
"use client";

import Link from "next/link";
import { useSearchParams } from 'next/navigation'
import { Card, CardHeader, CardTitle, CardContent, CardDescription } from "@/components/ui/card";
import { DollarSign, ShoppingCart, Users, Activity, FileText, GitBranch, HardDrive, AlertTriangle, Clock, ShieldAlert, CheckCircle, DatabaseZap, Download } from "lucide-react";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";

const AdminWidgets = () => (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total datasets onboarded</CardTitle>
                <HardDrive className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">1,254</div>
                <p className="text-xs text-muted-foreground">+32 since last month</p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Total jobs/pipelines</CardTitle>
                <GitBranch className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">3,480</div>
                <p className="text-xs text-muted-foreground">+120 since last month</p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Lineage events (7 days)</CardTitle>
                <Activity className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">1.2M</div>
                <p className="text-xs text-muted-foreground">+5% from last week</p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pending metadata approvals</CardTitle>
                <ShieldAlert className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">14</div>
                <p className="text-xs text-muted-foreground">3 urgent</p>
            </CardContent>
        </Card>
    </div>
);

const DeveloperWidgets = () => (
     <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Pipelines with errors</CardTitle>
                <AlertTriangle className="h-4 w-4 text-destructive" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">8</div>
                <p className="text-xs text-muted-foreground">2 new in last 24h</p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Jobs with missing lineage</CardTitle>
                <GitBranch className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">42</div>
                <p className="text-xs text-muted-foreground">Needs investigation</p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Recent schema changes</CardTitle>
                <DatabaseZap className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">19</div>
                <p className="text-xs text-muted-foreground">In last 7 days</p>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Recently viewed graphs</CardTitle>
                <Clock className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">3</div>
                 <p className="text-xs text-muted-foreground">customer_pii_flow</p>
            </CardContent>
        </Card>
    </div>
);

const BusinessUserWidgets = () => (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        <Card>
             <CardHeader>
                <CardTitle>Critical Reports</CardTitle>
                <CardDescription>Your most important compliance and business reports.</CardDescription>
            </CardHeader>
            <CardContent>
                <Table>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Report Name</TableHead>
                            <TableHead>Category</TableHead>
                            <TableHead>Last Generated</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        <TableRow>
                            <TableCell className="font-medium">Q2 GDPR Compliance</TableCell>
                            <TableCell><Badge variant="secondary">Regulatory</Badge></TableCell>
                            <TableCell>2023-06-30</TableCell>
                        </TableRow>
                         <TableRow>
                            <TableCell className="font-medium">Monthly Sales KPIs</TableCell>
                            <TableCell><Badge variant="outline">Business</Badge></TableCell>
                            <TableCell>2023-07-01</TableCell>
                        </TableRow>
                    </TableBody>
                </Table>
            </CardContent>
        </Card>
         <Card>
             <CardHeader>
                <CardTitle>Regulatory Datasets</CardTitle>
                <CardDescription>Key datasets relevant for compliance.</CardDescription>
            </CardHeader>
            <CardContent>
                <div className="space-y-2">
                    <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">customer_pii</span>
                        <Badge variant="destructive">High Risk</Badge>
                    </div>
                     <div className="flex items-center justify-between">
                        <span className="text-sm font-medium">transaction_data_anonymized</span>
                        <Badge variant="default" className="bg-green-600">Low Risk</Badge>
                    </div>
                </div>
            </CardContent>
        </Card>
        <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                <CardTitle className="text-sm font-medium">Recently exported lineage</CardTitle>
                <Download className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
                <div className="text-2xl font-bold">3</div>
                <p className="text-xs text-muted-foreground">In the last 7 days</p>
            </CardContent>
        </Card>
    </div>
);


export default function DashboardPage() {
  const searchParams = useSearchParams();
  const role = searchParams.get('role') || 'Business User';

  const renderWidgets = () => {
    switch (role) {
      case 'Admin':
        return <AdminWidgets />;
      case 'Developer':
        return <DeveloperWidgets />;
      case 'Business User':
      default:
        return <BusinessUserWidgets />;
    }
  };
  
  const createHref = (href: string) => {
    const params = new URLSearchParams(searchParams.toString());
    return `${href}?${params.toString()}`;
  };

  return (
    <div className="flex flex-col gap-8">
      <div>
        <h1 className="text-3xl font-headline font-bold tracking-tight">Welcome, {role}!</h1>
        <p className="text-muted-foreground">Here&apos;s a summary of your data landscape.</p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        <Link href={createHref("/domain/sales")}>
            <Card className="hover:border-primary hover:shadow-lg transition-all">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Sales</CardTitle>
                    <DollarSign className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">$45,231.89</div>
                    <p className="text-xs text-muted-foreground">+20.1% from last month</p>
                </CardContent>
            </Card>
        </Link>
        <Link href={createHref("/domain/purchase")}>
            <Card className="hover:border-primary hover:shadow-lg transition-all">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Purchase</CardTitle>
                    <ShoppingCart className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">+2350</div>
                    <p className="text-xs text-muted-foreground">+180.1% from last month</p>
                </CardContent>
            </Card>
        </Link>
        <Link href={createHref("/domain/revenue")}>
            <Card className="hover:border-primary hover:shadow-lg transition-all">
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                    <CardTitle className="text-sm font-medium">Revenue</CardTitle>
                    <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                    <div className="text-2xl font-bold">$1,231.52</div>
                    <p className="text-xs text-muted-foreground">+19% from last month</p>

                </CardContent>
            </Card>
        </Link>
      </div>

      {renderWidgets()}
    </div>
  )
}
