
'use client';

import { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { X, GitBranch, HardDrive, Columns, ExternalLink, CheckCircle, GitGraph } from 'lucide-react';
import type { LineageNode } from '@/lib/types';
import { Separator } from '../ui/separator';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from '../ui/dialog';
import { useToast } from '@/hooks/use-toast';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '../ui/table';
import { Textarea } from '../ui/textarea';
import { SheetHeader, SheetTitle } from '../ui/sheet';

type DetailsPanelProps = {
  node: LineageNode | null;
  onClose: () => void;
  isSheet?: boolean;
};

const DatasetDetails = ({ node }: { node: LineageNode }) => {
    const [isSchemaModalOpen, setIsSchemaModalOpen] = useState(false);
    const { toast } = useToast();

    const handleExport = () => {
        toast({
            title: "Dataset lineage export simulated",
            description: "See Reports & Export for full exports.",
        });
    };
    
    return (
        <>
            <div className="space-y-4">
                <div>
                    <p className="text-sm font-medium text-muted-foreground">Type</p>
                    <p>Table</p>
                </div>
                <div>
                    <p className="text-sm font-medium text-muted-foreground">System</p>
                    <p>{node.tech || 'N/A'}</p>
                </div>
                <div>
                    <p className="text-sm font-medium text-muted-foreground">Domain</p>
                    <p>{node.domain || 'N/A'}</p>
                </div>
                <div>
                    <p className="text-sm font-medium text-muted-foreground">Environment</p>
                    <p>{node.environment || 'N/A'}</p>
                </div>
                <div>
                    <p className="text-sm font-medium text-muted-foreground">Owner / Steward</p>
                    <p>Sales BI Team</p>
                </div>
                <div>
                    <p className="text-sm font-medium text-muted-foreground">Tags</p>
                    <div className="flex flex-wrap gap-1 mt-1">
                        <Badge variant="destructive">PII</Badge>
                        <Badge variant="secondary">Critical</Badge>
                        <Badge variant="outline">Regulatory</Badge>
                    </div>
                </div>
                <Separator />
                <div>
                    <h3 className="text-base font-semibold flex items-center gap-2 mb-2"><Columns className="h-4 w-4" /> Schema Preview</h3>
                    <div className="text-sm font-mono bg-muted/50 rounded p-2 text-muted-foreground max-h-40 overflow-y-auto">
                        <p>order_id: varchar</p>
                        <p>customer_id: varchar</p>
                        <p>order_date: timestamp</p>
                        <p>total_amount: decimal</p>
                        <p>status: varchar</p>
                    </div>
                </div>

                <div className="space-y-2 pt-4">
                    <Button className="w-full" variant="outline" onClick={() => setIsSchemaModalOpen(true)}>View Full Schema</Button>
                    <Button className="w-full" variant="outline">Open in Search</Button>
                    <Button className="w-full" onClick={handleExport}>Export lineage for this dataset</Button>
                </div>
            </div>
            <Dialog open={isSchemaModalOpen} onOpenChange={setIsSchemaModalOpen}>
                <DialogContent className="max-w-2xl">
                    <DialogHeader>
                        <DialogTitle>Full Schema for {node.name}</DialogTitle>
                        <DialogDescription>
                            Complete schema including column types, descriptions, and tags.
                        </DialogDescription>
                    </DialogHeader>
                    <div className="max-h-[60vh] overflow-y-auto">
                        <Table>
                            <TableHeader>
                                <TableRow>
                                    <TableHead>Column</TableHead>
                                    <TableHead>Type</TableHead>
                                    <TableHead>Tags</TableHead>
                                </TableRow>
                            </TableHeader>
                            <TableBody>
                                {['order_id', 'customer_id', 'order_date', 'total_amount', 'status', 'shipping_address', 'billing_address', 'payment_method', 'discount_code', 'created_at'].map(col => (
                                    <TableRow key={col}>
                                        <TableCell className="font-mono text-xs">{col}</TableCell>
                                        <TableCell>{col.includes('date') || col.includes('at') ? 'timestamp' : col.includes('amount') ? 'decimal' : 'varchar'}</TableCell>
                                        <TableCell className="flex gap-1">
                                            {col.includes('address') && <Badge variant="destructive">PII</Badge>}
                                            {col.includes('id') && <Badge variant="secondary">Key</Badge>}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </div>
                     <DialogFooter>
                        <DialogClose asChild>
                            <Button type="button" variant="outline">Close</Button>
                        </DialogClose>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
};

const JobDetails = ({ node }: { node: LineageNode }) => {
    const [isSummaryModalOpen, setIsSummaryModalOpen] = useState(false);
    return (
        <>
            <div className="space-y-4">
                <div>
                    <p className="text-sm font-medium text-muted-foreground">Technology</p>
                    <p>{node.tech || 'N/A'}</p>
                </div>
                <div>
                    <p className="text-sm font-medium text-muted-foreground">Application / Module</p>
                    <p>Sales Reporting Suite</p>
                </div>
                <div>
                    <p className="text-sm font-medium text-muted-foreground">Code Location</p>
                    <a href="#" className="text-primary hover:underline flex items-center gap-1 text-sm">github.com/org/repo <ExternalLink className="h-3 w-3" /></a>
                </div>
                <div>
                    <p className="text-sm font-medium text-muted-foreground">Schedule</p>
                    <p className="font-mono text-sm">0 2 * * * (daily at 2am)</p>
                </div>
                <div>
                    <p className="text-sm font-medium text-muted-foreground">Last Run Status</p>
                    <div className="flex items-center gap-1 text-green-600">
                        <CheckCircle className="h-4 w-4" />
                        <span>Success</span>
                    </div>
                </div>
                <Separator />
                <div>
                    <h3 className="text-base font-semibold flex items-center gap-2 mb-2"><GitBranch className="h-4 w-4" /> Lineage</h3>
                    <div className="text-sm space-y-2">
                        <div>
                            <p className="font-semibold text-foreground">Input Datasets</p>
                            <ul className="list-disc list-inside text-muted-foreground">
                                <li>customer_orders</li>
                                <li>product_catalog</li>
                            </ul>
                        </div>
                        <div>
                            <p className="font-semibold text-foreground">Output Datasets</p>
                            <ul className="list-disc list-inside text-muted-foreground">
                                <li>daily_sales_summary</li>
                            </ul>
                        </div>
                    </div>
                </div>
                <div className="pt-4">
                    <Button className="w-full" onClick={() => setIsSummaryModalOpen(true)}>View transformation summary</Button>
                </div>
            </div>

            <Dialog open={isSummaryModalOpen} onOpenChange={setIsSummaryModalOpen}>
                <DialogContent>
                    <DialogHeader>
                        <DialogTitle>Transformation Summary for {node.name}</DialogTitle>
                         <DialogDescription>A mock summary of the business logic and transformations applied by this job.</DialogDescription>
                    </DialogHeader>
                    <Textarea readOnly rows={10} className="font-mono text-xs bg-muted/50" defaultValue={`-- Join sales and customer data\nSELECT\n    s.order_id,\n    c.customer_name,\n    s.order_date,\n    SUM(s.price * s.quantity) as total_sale\nFROM raw.sales s\nJOIN raw.customers c ON s.customer_id = c.id\n-- Filter for recent orders\nWHERE s.order_date > '2023-01-01'\nGROUP BY 1, 2, 3`} />
                    <DialogFooter>
                        <DialogClose asChild>
                            <Button type="button">Close</Button>
                        </DialogClose>
                    </DialogFooter>
                </DialogContent>
            </Dialog>
        </>
    );
};

const GenericDetails = ({ node }: { node: LineageNode }) => (
    <div className="space-y-2">
        <p className="text-sm text-muted-foreground">Details for this node type are not fully implemented.</p>
        <div>
            <p className="text-sm font-medium text-muted-foreground">Name</p>
            <p>{node.name || 'N/A'}</p>
        </div>
        <div>
            <p className="text-sm font-medium text-muted-foreground">Type</p>
            <p>{node.type || 'N/A'}</p>
        </div>
        <div>
            <p className="text-sm font-medium text-muted-foreground">Technology</p>
            <p>{node.tech || 'N/A'}</p>
        </div>
    </div>
);


export function DetailsPanel({ node, onClose, isSheet = false }: DetailsPanelProps) {
  const HeaderContent = () => (
    <div className="p-4 flex flex-row items-center justify-between border-b">
        <h2 className="flex items-center gap-2 text-lg font-semibold font-headline">
            {node?.type === 'Job' ? <GitBranch className="h-5 w-5 text-primary" /> : <HardDrive className="h-5 w-5 text-primary" />}
            <span className="truncate" title={node?.name}>{node?.name || 'Details'}</span>
        </h2>
        <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
            <span className="sr-only">Close details panel</span>
        </Button>
    </div>
  );

  const renderNodeDetails = () => {
    if (!node) return null;

    switch (node.type) {
        case 'Dataset':
            return <DatasetDetails node={node} />;
        case 'Job':
            return <JobDetails node={node} />;
        default:
            return <GenericDetails node={node} />;
    }
  };

  if (!node) {
    return (
        <aside className="w-full h-full p-4 flex flex-col items-center justify-center bg-muted/20 transition-all duration-300">
            <div className="text-center text-muted-foreground">
                <GitGraph className="mx-auto h-12 w-12 mb-4" />
                <p className="font-semibold">Select a node</p>
                <p className="text-sm">Click on a dataset or job to see its details.</p>
            </div>
        </aside>
    );
  }

  return (
    <aside className="w-full h-full flex flex-col bg-background shadow-lg transition-all duration-300">
       {isSheet ? (
         <SheetHeader>
            <div className="flex items-center justify-between p-4 border-b">
                 <SheetTitle className="flex items-center gap-2">
                    {node.type === 'Job' ? <GitBranch className="h-5 w-5 text-primary" /> : <HardDrive className="h-5 w-5 text-primary" />}
                    <span className="truncate" title={node.name}>{node.name}</span>
                </SheetTitle>
                 <Button variant="ghost" size="icon" onClick={onClose} className="lg:hidden">
                    <X className="h-4 w-4" />
                    <span className="sr-only">Close details panel</span>
                </Button>
            </div>
        </SheetHeader>
       ) : <HeaderContent />}

        <div className="p-4 flex-1 overflow-y-auto">
            {renderNodeDetails()}
        </div>
    </aside>
  );
}
