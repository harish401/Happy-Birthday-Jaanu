import React, { useEffect, useState } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import enquiryService from '@/lib/enquiryService';
import { Loader2, Pencil } from 'lucide-react';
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
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';

const AdminEnquiries = () => {
  const [enquiries, setEnquiries] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingEnquiry, setEditingEnquiry] = useState(null);
  const [status, setStatus] = useState('');
  const [adminResponse, setAdminResponse] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    fetchEnquiries();
  }, []);

  const fetchEnquiries = async () => {
    setIsLoading(true);
    try {
      const data = await enquiryService.getAllEnquiries();
      setEnquiries(data);
    } catch (error) {
      console.error('Failed to fetch enquiries:', error);
      toast({
        title: 'Error',
        description: 'Failed to load enquiries',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleOpenDialog = (enquiry) => {
    setEditingEnquiry(enquiry);
    setStatus(enquiry.status);
    setAdminResponse(enquiry.adminResponse || '');
    setIsDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setIsDialogOpen(false);
    setEditingEnquiry(null);
    setStatus('');
    setAdminResponse('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!status) {
      toast({
        title: 'Error',
        description: 'Please select a status',
        variant: 'destructive',
      });
      return;
    }

    setIsSubmitting(true);
    try {
      await enquiryService.update(editingEnquiry._id, { status, adminResponse });
      toast({
        title: 'Success',
        description: 'Enquiry updated successfully!',
      });
      handleCloseDialog();
      fetchEnquiries();
    } catch (error) {
      console.error('Failed to update enquiry:', error);
      toast({
        title: 'Error',
        description: 'Failed to update enquiry',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <MainLayout requiredRole="admin">
      <div className="mb-6">
        <h1 className="text-3xl font-heading font-bold">All Enquiries</h1>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Enquiries</CardTitle>
          <CardDescription>View and manage all student enquiries</CardDescription>
        </CardHeader>
        <CardContent>
          {isLoading ? (
            <div className="flex justify-center py-8">
              <Loader2 className="h-8 w-8 animate-spin text-primary" />
            </div>
          ) : enquiries.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              No enquiries found.
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Student Name</TableHead>
                  <TableHead>Email</TableHead>
                  <TableHead>Subject</TableHead>
                  <TableHead>Message</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Admin Response</TableHead>
                  <TableHead>Submitted At</TableHead>
                  <TableHead>Actions</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {enquiries.map((enquiry) => (
                  <TableRow key={enquiry._id}>
                    <TableCell className="font-medium">
                      {enquiry.student ? enquiry.student.name : 'N/A'}
                    </TableCell>
                    <TableCell>
                      {enquiry.student ? enquiry.student.email : 'N/A'}
                    </TableCell>
                    <TableCell>{enquiry.subject}</TableCell>
                    <TableCell>{enquiry.message}</TableCell>
                    <TableCell className="capitalize">{enquiry.status}</TableCell>
                    <TableCell>
                      {enquiry.adminResponse || 'No response yet'}
                    </TableCell>
                    <TableCell>
                      {new Date(enquiry.createdAt || Date.now()).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => handleOpenDialog(enquiry)}
                      >
                        <Pencil className="h-4 w-4" />
                      </Button>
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
            <DialogTitle>Update Enquiry</DialogTitle>
            <DialogDescription>
              Update the status and add a response for this enquiry.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleSubmit}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="status">Status</Label>
                <Select
                  value={status}
                  onValueChange={setStatus}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select status" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="open">Open</SelectItem>
                    <SelectItem value="resolved">Resolved</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="adminResponse">Admin Response</Label>
                <Textarea
                  id="adminResponse"
                  value={adminResponse}
                  onChange={(e) => setAdminResponse(e.target.value)}
                  placeholder="Enter your response"
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={handleCloseDialog}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button type="submit" disabled={isSubmitting}>
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Updating...
                  </>
                ) : (
                  'Update'
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
};

export default AdminEnquiries;