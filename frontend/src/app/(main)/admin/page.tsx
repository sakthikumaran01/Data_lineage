
'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import type { User, Role } from "@/lib/types";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Table, TableHeader, TableRow, TableHead, TableBody, TableCell } from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent, DropdownMenuItem } from "@/components/ui/dropdown-menu";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter, DialogClose } from "@/components/ui/dialog";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MoreHorizontal, PlusCircle, ShieldCheck, HardDrive, History } from "lucide-react";
import { useToast } from '@/hooks/use-toast';

type Application = {
    id: string;
    name: string;
    owner: string;
    domain: 'Sales' | 'Purchase' | 'Revenue' | string;
};

type System = {
    id: string;
    name: string;
    type: string;
    environment: 'Dev' | 'Test' | 'Prod' | string;
};

type AuditLog = {
    id: string;
    timestamp: string;
    user: string;
    action: string;
};


const initialUsers: User[] = [
  { id: 'usr_1', name: 'Alice Johnson', email: 'alice@example.com', role: 'Admin', status: 'Active' },
  { id: 'usr_2', name: 'Bob Williams', email: 'bob@example.com', role: 'Developer', status: 'Active' },
  { id: 'usr_3', name: 'Charlie Brown', email: 'charlie@example.com', role: 'Business User', status: 'Inactive' },
  { id: 'usr_4', name: 'Diana Prince', email: 'diana@example.com', role: 'Developer', status: 'Active' },
];

const initialRoles: Role[] = [
  { id: 'role_1', name: 'Admin', permissions: ['Manage Users', 'Manage Roles', 'View All Lineage'] },
  { id: 'role_2', name: 'Developer', permissions: ['View All Lineage', 'Edit Metadata'] },
  { id: 'role_3', name: 'Business User', permissions: ['View Sales Lineage', 'Export Reports'] },
];

const initialApplications: Application[] = [
    { id: 'app_1', name: 'Sales Analytics', owner: 'Sales BI Team', domain: 'Sales' },
    { id: 'app_2', name: 'Risk Engine', owner: 'Finance Tech', domain: 'Revenue' },
];

const initialSystems: System[] = [
    { id: 'sys_1', name: 'Oracle DWH Prod', type: 'Database', environment: 'Prod' },
    { id: 'sys_2', name: 'Teradata EDW', type: 'Database', environment: 'Prod' },
    { id: 'sys_3', name: 'Mainframe A', type: 'Mainframe', environment: 'Prod' },
];

const initialAuditLogs: AuditLog[] = [
    { id: 'log_1', timestamp: new Date(Date.now() - 1000 * 60 * 15).toISOString(), user: 'alice@example.com', action: 'Viewed lineage for mart.daily_sales' },
    { id: 'log_2', timestamp: new Date(Date.now() - 1000 * 60 * 65).toISOString(), user: 'diana@example.com', action: 'Exported Sales lineage report' },
    { id: 'log_3', timestamp: new Date(Date.now() - 1000 * 60 * 150).toISOString(), user: 'bob@example.com', action: 'Updated metadata for staging.sales_clean' },
];

export default function AdminPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const role = searchParams.get('role');
  const { toast } = useToast();
  
  const [isClient, setIsClient] = useState(false);
  useEffect(() => {
    setIsClient(true);
  }, []);


  const [users, setUsers] = useState<User[]>(initialUsers);
  const [applications, setApplications] = useState<Application[]>(initialApplications);
  const [systems, setSystems] = useState<System[]>(initialSystems);
  const [auditLogs, setAuditLogs] = useState<AuditLog[]>(initialAuditLogs);

  const [isUserModalOpen, setIsUserModalOpen] = useState(false);
  const [isAppModalOpen, setIsAppModalOpen] = useState(false);
  const [isSystemModalOpen, setIsSystemModalOpen] = useState(false);

  const [editingUser, setEditingUser] = useState<User | null>(null);
  const [editingApp, setEditingApp] = useState<Application | null>(null);
  
  const addAuditLog = (action: string) => {
    const newLog: AuditLog = {
        id: `log_${Date.now()}`,
        timestamp: new Date().toISOString(),
        user: role || 'System',
        action,
    };
    setAuditLogs(prevLogs => [newLog, ...prevLogs]);
  };


  useEffect(() => {
    if (role !== 'Admin') {
      toast({
        variant: "destructive",
        title: "Access Denied",
        description: "You do not have access to Admin features.",
      });
      router.replace(`/dashboard?role=${role || 'Business User'}`);
    }
  }, [role, router, toast]);

  const handleOpenUserModal = (user: User | null) => {
    setEditingUser(user);
    setIsUserModalOpen(true);
  };
  
  const handleOpenAppModal = (app: Application | null) => {
    setEditingApp(app);
    setIsAppModalOpen(true);
  };


  const handleSaveUser = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const userData = {
        name: formData.get('name') as string,
        email: formData.get('email') as string,
        role: formData.get('role') as User['role'],
        status: formData.get('status') as User['status'],
    };

    if (editingUser) {
      setUsers(users.map(u => u.id === editingUser.id ? { ...editingUser, ...userData } : u));
      toast({ title: "User updated successfully." });
      addAuditLog(`Edited user: ${userData.name}`);
    } else {
      const newUser: User = { ...userData, id: `usr_${Date.now()}` };
      setUsers(prev => [...prev, newUser]);
      toast({ title: "User added successfully." });
      addAuditLog(`Added new user: ${newUser.name}`);
    }
    setIsUserModalOpen(false);
    setEditingUser(null);
  };

  const handleDeleteUser = (userId: string) => {
    const userToDelete = users.find(u => u.id === userId);
    setUsers(users.filter(u => u.id !== userId));
    toast({ title: "User deleted." });
    if(userToDelete) addAuditLog(`Deleted user: ${userToDelete.name}`);
  };
  
  const handleSaveApplication = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const appData = {
        name: formData.get('name') as string,
        owner: formData.get('owner') as string,
        domain: formData.get('domain') as Application['domain'],
    };

    if (editingApp) {
        setApplications(apps => apps.map(app => app.id === editingApp.id ? {...editingApp, ...appData} : app));
        toast({ title: "Application updated successfully."});
        addAuditLog(`Edited application: ${appData.name}`);
    } else {
        const newApp = { ...appData, id: `app_${Date.now()}`};
        setApplications(prev => [...prev, newApp]);
        toast({ title: "Application added successfully." });
        addAuditLog(`Added new application: ${newApp.name}`);
    }

    setIsAppModalOpen(false);
    setEditingApp(null);
  };
  
  const handleDeleteApp = (appId: string) => {
    const appToDelete = applications.find(a => a.id === appId);
    setApplications(apps => apps.filter(app => app.id !== appId));
    toast({ title: "Application deleted." });
    if (appToDelete) addAuditLog(`Deleted application: ${appToDelete.name}`);
  };

  const handleSaveSystem = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const systemData = {
        name: formData.get('name') as string,
        type: formData.get('type') as string,
        environment: formData.get('environment') as System['environment'],
    };
    const newSystem = { ...systemData, id: `sys_${Date.now()}`};
    setSystems(prev => [...prev, newSystem]);
    setIsSystemModalOpen(false);
    toast({ title: "System added successfully." });
    addAuditLog(`Added new system: ${newSystem.name}`);
  };

  if (role !== 'Admin') {
    return null; // or a loading spinner
  }

  return (
    <div className="flex flex-col gap-6 p-4 sm:p-6">
       <div>
            <h1 className="text-3xl font-headline font-bold tracking-tight">Admin Console</h1>
            <p className="text-muted-foreground">Manage users, roles, and applications.</p>
        </div>
      <Tabs defaultValue="users">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="users">User Management</TabsTrigger>
          <TabsTrigger value="roles">Role Management</TabsTrigger>
          <TabsTrigger value="applications">Application Management</TabsTrigger>
          <TabsTrigger value="systems">Systems &amp; Connections</TabsTrigger>
          <TabsTrigger value="audit">Audit &amp; Logs</TabsTrigger>
        </TabsList>

        <TabsContent value="users">
          <Card>
            <CardHeader>
              <div className="flex justify-between items-center">
                <div>
                    <CardTitle>Users</CardTitle>
                    <CardDescription>Manage your organization&apos;s users.</CardDescription>
                </div>
                <Button size="sm" className="gap-1" onClick={() => handleOpenUserModal(null)}>
                    <PlusCircle className="h-4 w-4" />
                    Add User
                </Button>
              </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Role</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead><span className="sr-only">Actions</span></TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {users.map(user => (
                    <TableRow key={user.id}>
                      <TableCell className="font-medium">{user.name}</TableCell>
                      <TableCell>{user.email}</TableCell>
                      <TableCell>{user.role}</TableCell>
                      <TableCell>
                        <Badge variant={user.status === 'Active' ? 'default' : 'destructive'} className={user.status === 'Active' ? 'bg-green-600' : ''}>{user.status}</Badge>
                      </TableCell>
                      <TableCell>
                        <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                                <Button aria-haspopup="true" size="icon" variant="ghost">
                                    <MoreHorizontal className="h-4 w-4" />
                                    <span className="sr-only">Toggle menu</span>
                                </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                                <DropdownMenuItem onClick={() => handleOpenUserModal(user)}>Edit</DropdownMenuItem>
                                <AlertDialog>
                                    <AlertDialogTrigger asChild>
                                        <DropdownMenuItem onSelect={(e) => e.preventDefault()}>Delete</DropdownMenuItem>
                                    </AlertDialogTrigger>
                                    <AlertDialogContent>
                                        <AlertDialogHeader>
                                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                            <AlertDialogDescription>
                                                This action cannot be undone. This will permanently delete the user account.
                                            </AlertDialogDescription>
                                        </AlertDialogHeader>
                                        <AlertDialogFooter>
                                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                                            <AlertDialogAction onClick={() => handleDeleteUser(user.id)}>Delete</AlertDialogAction>
                                        </AlertDialogFooter>
                                    </AlertDialogContent>
                                </AlertDialog>
                            </DropdownMenuContent>
                        </DropdownMenu>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="roles">
          <Card>
            <CardHeader>
                <div className="flex justify-between items-center">
                    <div>
                        <CardTitle>Roles</CardTitle>
                        <CardDescription>Define roles and their permissions.</CardDescription>
                    </div>
                    <Button size="sm" className="gap-1">
                        <PlusCircle className="h-4 w-4" />
                        Add Role
                    </Button>
                </div>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Role Name</TableHead>
                    <TableHead>Permissions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {initialRoles.map(role => (
                    <TableRow key={role.id}>
                      <TableCell className="font-medium">{role.name}</TableCell>
                      <TableCell className="flex flex-wrap gap-1">
                        {role.permissions.map(p => <Badge key={p} variant="secondary">{p}</Badge>)}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>
        <TabsContent value="applications">
            <Card>
                <CardHeader>
                    <div className="flex justify-between items-center">
                        <div>
                            <CardTitle>Application Management</CardTitle>
                            <CardDescription>Manage registered applications and modules.</CardDescription>
                        </div>
                         <Button size="sm" className="gap-1" onClick={() => handleOpenAppModal(null)}>
                            <PlusCircle className="h-4 w-4" />
                            Add Application
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Application Name</TableHead>
                                <TableHead>Owner</TableHead>
                                <TableHead>Domain</TableHead>
                                <TableHead><span className="sr-only">Actions</span></TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {applications.map(app => (
                                <TableRow key={app.id}>
                                    <TableCell className="font-medium">{app.name}</TableCell>
                                    <TableCell>{app.owner}</TableCell>
                                    <TableCell>{app.domain}</TableCell>
                                     <TableCell>
                                        <DropdownMenu>
                                            <DropdownMenuTrigger asChild>
                                                <Button aria-haspopup="true" size="icon" variant="ghost">
                                                    <MoreHorizontal className="h-4 w-4" />
                                                    <span className="sr-only">Toggle menu</span>
                                                </Button>
                                            </DropdownMenuTrigger>
                                            <DropdownMenuContent align="end">
                                                <DropdownMenuItem onClick={() => handleOpenAppModal(app)}>Edit</DropdownMenuItem>
                                                <AlertDialog>
                                                    <AlertDialogTrigger asChild>
                                                        <DropdownMenuItem onSelect={(e) => e.preventDefault()}>Delete</DropdownMenuItem>
                                                    </AlertDialogTrigger>
                                                    <AlertDialogContent>
                                                        <AlertDialogHeader>
                                                            <AlertDialogTitle>Are you sure?</AlertDialogTitle>
                                                            <AlertDialogDescription>
                                                                This action cannot be undone. This will permanently delete the application.
                                                            </AlertDialogDescription>
                                                        </AlertDialogHeader>
                                                        <AlertDialogFooter>
                                                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                                                            <AlertDialogAction onClick={() => handleDeleteApp(app.id)}>Delete</AlertDialogAction>
                                                        </AlertDialogFooter>
                                                    </AlertDialogContent>
                                                </AlertDialog>
                                            </DropdownMenuContent>
                                        </DropdownMenu>
                                      </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </TabsContent>
        <TabsContent value="systems">
            <Card>
                <CardHeader>
                     <div className="flex justify-between items-center">
                        <div>
                            <CardTitle className="flex items-center gap-2"><HardDrive className="h-5 w-5 text-primary"/> Systems &amp; Connections</CardTitle>
                            <CardDescription>Manage connected data systems and platforms.</CardDescription>
                        </div>
                        <Button size="sm" className="gap-1" onClick={() => setIsSystemModalOpen(true)}>
                            <PlusCircle className="h-4 w-4" />
                            Add System
                        </Button>
                    </div>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>System Name</TableHead>
                                <TableHead>Type</TableHead>
                                <TableHead>Environment</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {systems.map(sys => (
                                <TableRow key={sys.id}>
                                    <TableCell className="font-medium">{sys.name}</TableCell>
                                    <TableCell>{sys.type}</TableCell>
                                    <TableCell>
                                        <Badge variant={sys.environment === 'Prod' ? 'default' : 'secondary'}>{sys.environment}</Badge>
                                    </TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </TabsContent>
         <TabsContent value="audit">
            <Card>
                <CardHeader>
                    <CardTitle className="flex items-center gap-2"><History className="h-5 w-5 text-primary"/> Audit Logs</CardTitle>
                    <CardDescription>Review user activities and system events.</CardDescription>
                </CardHeader>
                <CardContent>
                    <Table>
                        <TableHeader>
                            <TableRow>
                                <TableHead>Timestamp</TableHead>
                                <TableHead>User</TableHead>
                                <TableHead>Action</TableHead>
                            </TableRow>
                        </TableHeader>
                        <TableBody>
                            {auditLogs.map(log => (
                                <TableRow key={log.id}>
                                    <TableCell>{isClient ? new Date(log.timestamp).toLocaleString() : ''}</TableCell>
                                    <TableCell>{log.user}</TableCell>
                                    <TableCell>{log.action}</TableCell>
                                </TableRow>
                            ))}
                        </TableBody>
                    </Table>
                </CardContent>
            </Card>
        </TabsContent>
      </Tabs>

      {/* User Add/Edit Modal */}
      <Dialog open={isUserModalOpen} onOpenChange={setIsUserModalOpen}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>{editingUser ? 'Edit User' : 'Add New User'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSaveUser} className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="name">Name</Label>
                    <Input id="name" name="name" defaultValue={editingUser?.name} required />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="email">Email</Label>
                    <Input id="email" name="email" type="email" defaultValue={editingUser?.email} required />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="role">Role</Label>
                    <Select name="role" defaultValue={editingUser?.role || 'Business User'}>
                        <SelectTrigger id="role"><SelectValue placeholder="Select a role" /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Admin">Admin</SelectItem>
                            <SelectItem value="Developer">Developer</SelectItem>
                            <SelectItem value="Business User">Business User</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="status">Status</Label>
                    <Select name="status" defaultValue={editingUser?.status || 'Active'}>
                        <SelectTrigger id="status"><SelectValue placeholder="Select a status" /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Active">Active</SelectItem>
                            <SelectItem value="Inactive">Inactive</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <DialogFooter>
                    <DialogClose asChild>
                        <Button type="button" variant="outline">Cancel</Button>
                    </DialogClose>
                    <Button type="submit">Save</Button>
                </DialogFooter>
            </form>
        </DialogContent>
      </Dialog>
      
      {/* Application Add/Edit Modal */}
      <Dialog open={isAppModalOpen} onOpenChange={setIsAppModalOpen}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>{editingApp ? 'Edit Application' : 'Add New Application'}</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSaveApplication} className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="app-name">Application Name</Label>
                    <Input id="app-name" name="name" defaultValue={editingApp?.name} required />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="app-owner">Owner</Label>
                    <Input id="app-owner" name="owner" defaultValue={editingApp?.owner} required />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="app-domain">Domain</Label>
                    <Select name="domain" defaultValue={editingApp?.domain} required>
                        <SelectTrigger id="app-domain"><SelectValue placeholder="Select a domain" /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Sales">Sales</SelectItem>
                            <SelectItem value="Purchase">Purchase</SelectItem>
                            <SelectItem value="Revenue">Revenue</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <DialogFooter>
                    <DialogClose asChild><Button type="button" variant="outline">Cancel</Button></DialogClose>
                    <Button type="submit">Save</Button>
                </DialogFooter>
            </form>
        </DialogContent>
      </Dialog>
      
       {/* System Add Modal */}
      <Dialog open={isSystemModalOpen} onOpenChange={setIsSystemModalOpen}>
        <DialogContent>
            <DialogHeader>
                <DialogTitle>Add New System</DialogTitle>
            </DialogHeader>
            <form onSubmit={handleSaveSystem} className="space-y-4">
                <div className="space-y-2">
                    <Label htmlFor="sys-name">System Name</Label>
                    <Input id="sys-name" name="name" required />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="sys-type">Type</Label>
                    <Input id="sys-type" name="type" placeholder="e.g., Database, Mainframe, Lake" required />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="sys-env">Environment</Label>
                    <Select name="environment" required>
                        <SelectTrigger id="sys-env"><SelectValue placeholder="Select an environment" /></SelectTrigger>
                        <SelectContent>
                            <SelectItem value="Dev">Development</SelectItem>
                            <SelectItem value="Test">Test</SelectItem>
                            <SelectItem value="Prod">Production</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
                <DialogFooter>
                    <DialogClose asChild><Button type="button" variant="outline">Cancel</Button></DialogClose>
                    <Button type="submit">Save</Button>
                </DialogFooter>
            </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
