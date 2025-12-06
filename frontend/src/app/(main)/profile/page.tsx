
'use client';

import { useState, useEffect } from 'react';
import { useSearchParams } from 'next/navigation';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from '@/components/ui/table';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Label } from '@/components/ui/label';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Clock, Edit, ListCollapse, User, Users } from 'lucide-react';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { useToast } from '@/hooks/use-toast';

const mockActivity = [
  { id: 'act_1', timestamp: new Date(Date.now() - 1000 * 60 * 10).toISOString(), action: 'Viewed lineage', target: 'mart.daily_sales' },
  { id: 'act_2', timestamp: new Date(Date.now() - 1000 * 60 * 60).toISOString(), action: 'Exported report', target: 'Sales lineage' },
  { id: 'act_3', timestamp: new Date(Date.now() - 1000 * 60 * 150).toISOString(), action: 'Edited application', target: 'Sales Analytics' },
  { id: 'act_4', timestamp: new Date(Date.now() - 1000 * 60 * 60 * 24).toISOString(), action: 'Searched for', target: '"customer_pii"' },
];

const UserProfilePage = () => {
  const searchParams = useSearchParams();
  const userAvatar = PlaceHolderImages.find((img) => img.id === 'user-avatar');
  const { toast } = useToast();
  
  const [isClient, setIsClient] = useState(false);
  useEffect(() => {
    setIsClient(true);
  }, []);

  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [userInfo, setUserInfo] = useState({
    name: 'John Doe',
    department: 'Data Analytics',
    domains: ['Sales', 'Revenue'],
  });

  const role = searchParams.get('role') || 'Business User';

  const handleSaveChanges = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newName = formData.get('name') as string;
    const newDepartment = formData.get('department') as string;

    setUserInfo(prev => ({
        ...prev,
        name: newName,
        department: newDepartment
    }));

    toast({
        title: "Profile Updated",
        description: "Your information has been saved successfully.",
    });
    setIsEditModalOpen(false);
  };

  return (
    <div className="flex flex-col gap-6">
      <div>
        <h1 className="text-3xl font-headline font-bold tracking-tight">User Profile</h1>
        <p className="text-muted-foreground">Manage your personal information and view your recent activity.</p>
      </div>
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column: User Info */}
        <div className="lg:col-span-1">
          <Card>
            <CardHeader className="items-center text-center">
              <Avatar className="h-24 w-24 mb-4">
                {userAvatar && (
                  <AvatarImage src={userAvatar.imageUrl} alt={userAvatar.description} />
                )}
                <AvatarFallback>JD</AvatarFallback>
              </Avatar>
              <CardTitle className="font-headline">{userInfo.name}</CardTitle>
              <CardDescription>john.doe@example.com</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2 text-sm">
                <div className="flex justify-between">
                  <span className="text-muted-foreground flex items-center gap-2"><User className="h-4 w-4"/>Role</span>
                  <span className="font-medium">{role}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground flex items-center gap-2"><Users className="h-4 w-4"/>Department</span>
                  <span className="font-medium">{userInfo.department}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground flex items-center gap-2"><Clock className="h-4 w-4"/>Last Login</span>
                  <span className="font-medium">2 hours ago</span>
                </div>
              </div>
              <div>
                <h4 className="text-sm text-muted-foreground mb-2">Primary Domains</h4>
                <div className="flex flex-wrap gap-2">
                  {userInfo.domains.map(domain => (
                    <Badge key={domain} variant="secondary">{domain}</Badge>
                  ))}
                </div>
              </div>
              <Button className="w-full" onClick={() => setIsEditModalOpen(true)}>
                <Edit className="mr-2 h-4 w-4" />
                Edit Basic Info
              </Button>
            </CardContent>
          </Card>
        </div>

        {/* Right Column: Recent Activity */}
        <div className="lg:col-span-2">
          <Card>
            <CardHeader>
              <CardTitle className="font-headline flex items-center gap-2">
                <ListCollapse className="h-5 w-5 text-primary" />
                Recent Activity
              </CardTitle>
              <CardDescription>A log of your recent actions within the application.</CardDescription>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Timestamp</TableHead>
                    <TableHead>Action</TableHead>
                    <TableHead>Target</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {mockActivity.map(activity => (
                    <TableRow key={activity.id}>
                      <TableCell className="text-xs text-muted-foreground">{isClient ? new Date(activity.timestamp).toLocaleString() : ''}</TableCell>
                      <TableCell>{activity.action}</TableCell>
                      <TableCell className="font-mono text-xs">{activity.target}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>
      </div>
      
      {/* Edit Info Modal */}
      <Dialog open={isEditModalOpen} onOpenChange={setIsEditModalOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Basic Info</DialogTitle>
          </DialogHeader>
          <form onSubmit={handleSaveChanges} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="name">Display Name</Label>
              <Input id="name" name="name" defaultValue={userInfo.name} required />
            </div>
            <div className="space-y-2">
              <Label htmlFor="department">Department / Team</Label>
              <Input id="department" name="department" defaultValue={userInfo.department} required />
            </div>
            <div className="space-y-2">
                <Label htmlFor="domain">Preferred Domain</Label>
                <Select name="domain" defaultValue={userInfo.domains[0]}>
                    <SelectTrigger id="domain"><SelectValue placeholder="Select a domain" /></SelectTrigger>
                    <SelectContent>
                        <SelectItem value="Sales">Sales</SelectItem>
                        <SelectItem value="Purchase">Purchase</SelectItem>
                        <SelectItem value="Revenue">Revenue</SelectItem>
                    </SelectContent>
                </Select>
            </div>
            <DialogFooter>
              <DialogClose asChild>
                <Button type="button" variant="outline">Cancel</Button>
              </DialogClose>
              <Button type="submit">Save Changes</Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
};

export default UserProfilePage;
