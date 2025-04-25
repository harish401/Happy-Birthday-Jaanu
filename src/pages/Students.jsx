import React, { useEffect, useState } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import studentService from '@/lib/studentService';
import batchService from '@/lib/batchService';
import departmentService from '@/lib/departmentService';
import authService from '@/lib/authService';
import { Loader2, Plus, User, Search, DollarSign, Edit2 } from 'lucide-react';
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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { useToast } from '@/components/ui/use-toast';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const Students = () => {
  const [batches, setBatches] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [students, setStudents] = useState([]);
  const [paymentDetails, setPaymentDetails] = useState(null);
  const [selectedBatchId, setSelectedBatchId] = useState('');
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingPayments, setIsLoadingPayments] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    department: '',
    batch: '',
    phone: '',
    fee: 0,
    discount: 0,
  });
  const [selectedStudent, setSelectedStudent] = useState(null);
  const { toast } = useToast();

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    if (selectedBatchId) {
      fetchStudentsByBatch(selectedBatchId);
      fetchBatchPayments(selectedBatchId);
    }
  }, [selectedBatchId]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [batchData, departmentData] = await Promise.all([
        batchService.getAll(),
        departmentService.getAll(),
      ]);
      setBatches(batchData);
      setDepartments(departmentData);
      if (batchData.length > 0) {
        setSelectedBatchId(batchData[0]._id);
      }
    } catch (error) {
      console.error('Failed to fetch data:', error);
      toast({
        title: 'Error',
        description: 'Failed to load data',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchStudentsByBatch = async (batchId) => {
    setIsLoading(true);
    try {
      const data = await studentService.getByBatch(batchId);
      setStudents(data);
    } catch (error) {
      console.error('Failed to fetch students:', error);
      toast({
        title: 'Error',
        description: 'Failed to load students',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchBatchPayments = async (batchId) => {
    setIsLoadingPayments(true);
    try {
      const data = await studentService.getBatchPayments(batchId);
      setPaymentDetails(data);
    } catch (error) {
      console.error('Failed to fetch payment details:', error);
      toast({
        title: 'Error',
        description: 'Failed to load payment details',
        variant: 'destructive',
      });
    } finally {
      setIsLoadingPayments(false);
    }
  };

  const handleOpenAddDialog = () => {
    setFormData({
      name: '',
      email: '',
      password: '',
      department: departments.length > 0 ? departments[0]._id : '',
      batch: batches.length > 0 ? batches[0]._id : '',
      phone: '',
      fee: 0,
      discount: 0,
    });
    setIsAddDialogOpen(true);
  };

  const handleOpenEditDialog = async (student) => {
    try {
      const studentData = await studentService.getStudentByUserId(student.userId);
      setSelectedStudent(studentData);
      setFormData({
        name: studentData.name || '',
        email: studentData.email || '',
        password: '', // Password not fetched for security
        department: studentData.department?._id || studentData.department || '',
        batch: studentData.batch?._id || studentData.batch || '',
        phone: studentData.phone || '',
        fee: studentData.fee || 0,
        discount: studentData.discount || 0,
      });
      setIsEditDialogOpen(true);
    } catch (error) {
      console.error('Failed to fetch student data:', error);
      toast({
        title: 'Error',
        description: 'Failed to load student data for editing',
        variant: 'destructive',
      });
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleAddSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      await authService.createStudent({
        name: formData.name,
        email: formData.email,
        password: formData.password,
        department: formData.department,
        batch: formData.batch,
      });
      toast({
        title: 'Success',
        description: 'Student created successfully!',
      });
      setIsAddDialogOpen(false);
      if (selectedBatchId === formData.batch) {
        fetchStudentsByBatch(selectedBatchId);
      }
    } catch (error) {
      console.error('Failed to create student:', error);
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to create student',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const updateData = {
        name: formData.name,
        email: formData.email,
        department: formData.department,
        batch: formData.batch,
        phone: formData.phone,
        fee: parseFloat(formData.fee),
        discount: parseFloat(formData.discount),
      };
      await studentService.updateProfile(selectedStudent._id, updateData);
      toast({
        title: 'Success',
        description: 'Student updated successfully!',
      });
      setIsEditDialogOpen(false);
      fetchStudentsByBatch(selectedBatchId);
    } catch (error) {
      console.error('Failed to update student:', error);
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to update student',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getDepartmentName = (departmentId) => {
    const department = departments.find((d) => d._id === departmentId);
    return department ? department.name : 'Unknown Department';
  };

  const getBatchName = (batchId) => {
    const batch = batches.find((b) => b._id === batchId);
    return batch ? `${batch.year}` : 'Unknown Batch';
  };

  return (
    <MainLayout requiredRole="admin">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-3xl font-heading font-bold">Students</h1>
        <Button onClick={handleOpenAddDialog}>
          <Plus className="h-4 w-4 mr-2" />
          Add Student
        </Button>
      </div>

      <div className="mb-6">
        <Label htmlFor="batch-select">Select Batch</Label>
        <div className="flex gap-4 mt-2">
          <Select
            value={selectedBatchId}
            onValueChange={setSelectedBatchId}
            disabled={isLoading || batches.length === 0}
          >
            <SelectTrigger className="w-[300px]">
              <SelectValue placeholder="Select Batch" />
            </SelectTrigger>
            <SelectContent>
              {batches.map((batch) => (
                <SelectItem key={batch._id} value={batch._id}>
                  {batch.year} -{' '}
                  {typeof batch.department === 'string'
                    ? getDepartmentName(batch.department)
                    : batch.department.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
      </div>

      <Tabs defaultValue="students">
        <TabsList>
          <TabsTrigger value="students">Students List</TabsTrigger>
          <TabsTrigger value="payments">Payment Summary</TabsTrigger>
        </TabsList>

        <TabsContent value="students">
          <Card>
            <CardHeader>
              <CardTitle>
                {selectedBatchId
                  ? `Students in Batch ${getBatchName(selectedBatchId)}`
                  : 'Students List'}
              </CardTitle>
              <CardDescription>Manage students in the selected batch</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoading ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : !selectedBatchId ? (
                <div className="text-center py-8 text-muted-foreground">
                  Please select a batch to view students
                </div>
              ) : students.length === 0 ? (
                <div className="text-center py-8 text-muted-foreground">
                  No students found in this batch
                </div>
              ) : (
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Name</TableHead>
                      <TableHead>Email</TableHead>
                      <TableHead>Phone</TableHead>
                      <TableHead>Fee</TableHead>
                      <TableHead>Discount</TableHead>
                      <TableHead>Pending</TableHead>
                      <TableHead>Actions</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {students.map((student) => (
                      <TableRow key={student._id}>
                        <TableCell className="font-medium">{student.name}</TableCell>
                        <TableCell>{student.email}</TableCell>
                        <TableCell>{student.phone || 'N/A'}</TableCell>
                        <TableCell>{student.fee || 0}</TableCell>
                        <TableCell>{student.discount || 0}</TableCell>
                        <TableCell>
                          {student.fee && !student.isFullPaid
                            ? (student.fee - (student.discount || 0) - (student.paid || 0)).toFixed(2)
                            : 'N/A'}
                        </TableCell>
                        <TableCell>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleOpenEditDialog(student)}
                            className="text-primary-600 hover:text-primary-700"
                          >
                            <Edit2 className="h-4 w-4 mr-1" />
                            Edit
                          </Button>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="payments">
          <Card>
            <CardHeader>
              <CardTitle>
                {selectedBatchId
                  ? `Payment Summary for Batch ${getBatchName(selectedBatchId)}`
                  : 'Payment Summary'}
              </CardTitle>
              <CardDescription>Financial overview of the selected batch</CardDescription>
            </CardHeader>
            <CardContent>
              {isLoadingPayments ? (
                <div className="flex justify-center py-8">
                  <Loader2 className="h-8 w-8 animate-spin text-primary" />
                </div>
              ) : !selectedBatchId ? (
                <div className="text-center py-8 text-muted-foreground">
                  Please select a batch to view payment details
                </div>
              ) : !paymentDetails ? (
                <div className="text-center py-8 text-muted-foreground">
                  No payment details available for this batch
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Total Students</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center">
                        <User className="h-4 w-4 mr-2 text-muted-foreground" />
                        <div className="text-2xl font-bold">{paymentDetails.totalStudents}</div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Total Fee</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center">
                        <DollarSign className="h-4 w-4 mr-2 text-muted-foreground" />
                        <div className="text-2xl font-bold">${paymentDetails.totalFee}</div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Total Discount</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center">
                        <DollarSign className="h-4 w-4 mr-2 text-muted-foreground" />
                        <div className="text-2xl font-bold">${paymentDetails.totalDiscount}</div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Total Paid</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center">
                        <DollarSign className="h-4 w-4 mr-2 text-secondary" />
                        <div className="text-2xl font-bold text-secondary">
                          ${paymentDetails.totalPaid}
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Total Pending</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="flex items-center">
                        <DollarSign className="h-4 w-4 mr-2 text-destructive" />
                        <div className="text-2xl font-bold text-destructive">
                          ${paymentDetails.totalPending}
                        </div>
                      </div>
                    </CardContent>
                  </Card>

                  <Card>
                    <CardHeader className="pb-2">
                      <CardTitle className="text-sm font-medium">Collection Rate</CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="text-2xl font-bold">
                        {paymentDetails.totalFee
                          ? Math.round(
                              (paymentDetails.totalPaid /
                                (paymentDetails.totalFee - paymentDetails.totalDiscount)) *
                                100,
                            )
                          : 0}
                        %
                      </div>
                    </CardContent>
                  </Card>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* Add Student Dialog */}
      <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Add New Student</DialogTitle>
            <DialogDescription>
              Create a new student account with a default password
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddSubmit}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="John Doe"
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
                  placeholder="john@example.com"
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

              <div className="space-y-2">
                <Label htmlFor="department">Department</Label>
                <Select
                  value={formData.department}
                  onValueChange={(value) => handleSelectChange('department', value)}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Department" />
                  </SelectTrigger>
                  <SelectContent>
                    {departments.map((department) => (
                      <SelectItem key={department._id} value={department._id}>
                        {department.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="batch">Batch</Label>
                <Select
                  value={formData.batch}
                  onValueChange={(value) => handleSelectChange('batch', value)}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Batch" />
                  </SelectTrigger>
                  <SelectContent>
                    {batches.map((batch) => (
                      <SelectItem key={batch._id} value={batch._id}>
                        {batch.year} -{' '}
                        {typeof batch.department === 'string'
                          ? getDepartmentName(batch.department)
                          : batch.department.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsAddDialogOpen(false)}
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
                  'Create Student'
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Edit Student Dialog */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Student</DialogTitle>
            <DialogDescription>
              Update the student's information
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleEditSubmit}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name</Label>
                <Input
                  id="name"
                  name="name"
                  value={formData.name}
                  onChange={handleInputChange}
                  placeholder="John Doe"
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
                  placeholder="john@example.com"
                  required
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="phone">Phone</Label>
                <Input
                  id="phone"
                  name="phone"
                  value={formData.phone}
                  onChange={handleInputChange}
                  placeholder="1234567890"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="department">Department</Label>
                <Select
                  value={formData.department}
                  onValueChange={(value) => handleSelectChange('department', value)}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Department" />
                  </SelectTrigger>
                  <SelectContent>
                    {departments.map((department) => (
                      <SelectItem key={department._id} value={department._id}>
                        {department.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="batch">Batch</Label>
                <Select
                  value={formData.batch}
                  onValueChange={(value) => handleSelectChange('batch', value)}
                  required
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Select Batch" />
                  </SelectTrigger>
                  <SelectContent>
                    {batches.map((batch) => (
                      <SelectItem key={batch._id} value={batch._id}>
                        {batch.year} -{' '}
                        {typeof batch.department === 'string'
                          ? getDepartmentName(batch.department)
                          : batch.department.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="fee">Fee</Label>
                <Input
                  id="fee"
                  name="fee"
                  type="number"
                  value={formData.fee}
                  onChange={handleInputChange}
                  placeholder="0"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="discount">Discount</Label>
                <Input
                  id="discount"
                  name="discount"
                  type="number"
                  value={formData.discount}
                  onChange={handleInputChange}
                  placeholder="0"
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                onClick={() => setIsEditDialogOpen(false)}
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
                  'Update Student'
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>
    </MainLayout>
  );
};

export default Students;