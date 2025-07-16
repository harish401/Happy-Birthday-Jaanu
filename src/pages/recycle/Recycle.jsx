import React, { useEffect, useState } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import studentService from '@/lib/studentService';
import { useToast } from '@/components/ui/use-toast';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Loader2, Search, Trash2, Undo } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';

function RecycleBin() {
  const { toast } = useToast();
  const [recycledStudents, setRecycledStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isRestoreDialogOpen, setIsRestoreDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Fetch recycled students
  const fetchRecycledStudents = async () => {
    setIsLoading(true);
    try {
      const response = await studentService.getRecycledStudents();
      setRecycledStudents(response);
      setFilteredStudents(response);
    } catch (error) {
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to fetch recycled students',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  // Filter students based on search term
  useEffect(() => {
    const filtered = recycledStudents.filter(
      (student) =>
        student.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        student.email?.toLowerCase().includes(searchTerm.toLowerCase())
    );
    setFilteredStudents(filtered);
  }, [searchTerm, recycledStudents]);

  // Fetch students on mount
  useEffect(() => {
    fetchRecycledStudents();
  }, []);

  // Handle restore student
  const handleRestoreStudent = async () => {
    if (!selectedStudent) return;
    setIsSubmitting(true);
    try {
      // Use the proper restore endpoint with recycled student ID
      await studentService.restoreFromRecycleBin(selectedStudent._id);
      toast({
        title: 'Success',
        description: 'Student restored successfully!',
      });
      setIsRestoreDialogOpen(false);
      fetchRecycledStudents();
    } catch (error) {
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to restore student',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle permanent delete
  const handlePermanentDelete = async () => {
    if (!selectedStudent) return;
    setIsSubmitting(true);
    try {
      // Use the proper permanent delete endpoint
      await studentService.permanentDeleteFromRecycleBin(selectedStudent._id);
      toast({
        title: 'Success',
        description: 'Student permanently deleted from recycle bin!',
      });
      setIsDeleteDialogOpen(false);
      fetchRecycledStudents();
    } catch (error) {
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to delete student',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Helper function to safely get department name
  const getDepartmentName = (department) => {
    if (typeof department === 'object' && department?.name) {
      return department.name;
    }
    return 'N/A';
  };

  // Helper function to safely get batch year
  const getBatchYear = (batch) => {
    if (typeof batch === 'object' && batch?.year) {
      return batch.year;
    }
    return 'N/A';
  };

  return (
    <MainLayout requiredRole="admin">
      <div className="container mx-auto">
        <Card className="mb-6">
          <CardHeader>
            <CardTitle className="text-2xl font-heading font-bold">Recycle Bin</CardTitle>
            <p className="text-sm text-muted-foreground">
              View and manage archived student records
            </p>
          </CardHeader>
          <CardContent>
            <div className="flex justify-between items-center mb-4">
              <div className="relative w-full max-w-md">
                <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                <Input
                  placeholder="Search by name or email"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="pl-8"
                />
              </div>
            </div>

            {isLoading ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : filteredStudents.length === 0 ? (
              <div className="text-center py-8 text-muted-foreground">
                {searchTerm
                  ? 'No archived students found matching your search'
                  : 'No students in the recycle bin'}
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Name</TableHead>
                    <TableHead>Email</TableHead>
                    <TableHead>Phone</TableHead>
                    <TableHead>Department</TableHead>
                    <TableHead>Batch</TableHead>
                    <TableHead>Archived On</TableHead>
                    <TableHead>Reason</TableHead>
                    <TableHead>Actions</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filteredStudents.map((student) => (
                    <TableRow key={student._id}>
                      <TableCell className="font-medium">{student.name}</TableCell>
                      <TableCell>{student.email}</TableCell>
                      <TableCell>{student.phone || 'N/A'}</TableCell>
                      <TableCell>{getDepartmentName(student.department)}</TableCell>
                      <TableCell>{getBatchYear(student.batch)}</TableCell>
                      <TableCell>
                        {student.recycledAt
                          ? new Date(student.recycledAt).toLocaleString()
                          : 'N/A'}
                      </TableCell>
                      <TableCell>{student.reason || 'Expired'}</TableCell>
                      <TableCell>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            setSelectedStudent(student);
                            setIsRestoreDialogOpen(true);
                          }}
                          className="mr-2"
                        >
                          <Undo className="h-4 w-4 mr-2" />
                          Restore
                        </Button>
                        <Button
                          variant="destructive"
                          size="sm"
                          onClick={() => {
                            setSelectedStudent(student);
                            setIsDeleteDialogOpen(true);
                          }}
                        >
                          <Trash2 className="h-4 w-4 mr-2" />
                          Delete
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>

        {/* Restore Confirmation Dialog */}
        <Dialog open={isRestoreDialogOpen} onOpenChange={setIsRestoreDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Restore Student</DialogTitle>
              <DialogDescription>
                Are you sure you want to restore {selectedStudent?.name} ({selectedStudent?.email})
                to active students? This will move the record back to the main database.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setIsRestoreDialogOpen(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                onClick={handleRestoreStudent}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Restoring...
                  </>
                ) : (
                  'Restore'
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>

        {/* Permanent Delete Confirmation Dialog */}
        <Dialog open={isDeleteDialogOpen} onOpenChange={setIsDeleteDialogOpen}>
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Permanently Delete Student</DialogTitle>
              <DialogDescription>
                Are you sure you want to permanently delete {selectedStudent?.name} ({selectedStudent?.email})
                from the recycle bin? This action cannot be undone.
              </DialogDescription>
            </DialogHeader>
            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setIsDeleteDialogOpen(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                variant="destructive"
                onClick={handlePermanentDelete}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Deleting...
                  </>
                ) : (
                  'Delete Permanently'
                )}
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
}

export default RecycleBin;