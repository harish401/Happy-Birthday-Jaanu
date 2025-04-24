import React, { useState, useEffect } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import authService from '@/lib/authService';
import { Plus, Loader2, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { useToast } from '@/components/ui/use-toast';
import { Badge } from '@/components/ui/badge';

const StaffPage = () => {
  const [staffList, setStaffList] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
  });
  const { toast } = useToast();

  useEffect(() => {
    const mockStaffData = [
      {
        _id: '1',
        name: 'Jane Smith',
        email: 'jane.smith@example.com',
        role: 'staff',
        phone: '987-654-3210',
        qualification: 'M.Tech',
        staffIdCard: 'STAFF001',
        dateOfJoin: '2025-01-05',
      },
      {
        _id: '2',
        name: 'Michael Johnson',
        email: 'michael.johnson@example.com',
        role: 'staff',
        phone: '555-123-4567',
        qualification: 'PhD',
        staffIdCard: 'STAFF002',
        dateOfJoin: '2024-11-15',
      },
      {
        _id: '3',
        name: 'Emily Davis',
        email: 'emily.davis@example.com',
        role: 'staff',
        phone: '333-444-5555',
        qualification: 'B.Ed',
        staffIdCard: 'STAFF003',
        dateOfJoin: '2025-02-10',
      },
    ];
    
    setStaffList(mockStaffData);
    setIsLoading(false);
  }, []);

  const handleOpenDialog = () => {
    setFormData({
      name: '',
      email: '',
      password: '',
    });
    setIsDialogOpen(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await authService.createStaff(formData);
      toast({
        title: 'Success',
        description: 'Staff member created successfully!',
      });
      setIsDialogOpen(false);
      
      const newStaff = {
        _id: String(Date.now()),
        name: formData.name,
        email: formData.email,
        role: 'staff',
      };
      
      setStaffList(prev => [...prev, newStaff]);
    } catch (error) {
      console.error('Failed to create staff:', error);
      toast({
        title: 'Error',
        description: 'Failed to create staff member',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <MainLayout requiredRole="admin">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-heading font-bold">Staff</h1>
        <Button onClick={handleOpenDialog}>
          <Plus className="h-4 w-4 mr-2" />
          Add Staff
        </Button>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Staff Members</CardTitle>
          <CardDescription>Manage your educational staff</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : staffList.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No staff members found. Add your first staff member.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Qualification</TableHead>
                  <TableHead>Staff ID</TableHead>
                  <TableHead>Join Date</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {staffList.map((staff) => (
                  <TableRow key={staff._id}>
                    <TableCell className="font-medium">{staff.name}</TableCell>
                    <TableCell>{staff.email}</TableCell>
                    <TableCell>{staff.qualification || 'N/A'}</TableCell>
                    <TableCell>
                      <code className="font-mono text-xs bg-muted px-1 py-0.5 rounded">
                        {staff.staffIdCard || 'Not Assigned'}
                      </code>
                    </TableCell>
                    <TableCell>
                      {staff.dateOfJoin 
                        ? new Date(staff.dateOfJoin).toLocaleDateString() 
                        : 'N/A'
                      }
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline" className="bg-secondary/10 text-secondary border-secondary">
                        Active
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Staff</DialogTitle>
            <DialogDescription>
              Create a new staff account with default credentials
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="Jane Smith"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="email">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleInputChange}
                  placeholder="jane@example.com"
                  required
                />
              </div>
              
              <div className="space-y-2">
                <Label htmlFor="password">Password</Label>
                <Input
                  id="password"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="••••••••"
                  required
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsDialogOpen(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  'Create Staff'
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
};

export default StaffPage;