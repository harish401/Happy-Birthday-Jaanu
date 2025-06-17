// import React, { useEffect, useState } from 'react';
// import MainLayout from '@/components/layout/MainLayout';
// import studentService from '@/lib/studentService';
// import batchService from '@/lib/batchService';
// import departmentService from '@/lib/departmentService';
// import authService from '@/lib/authService';
// import { Loader2, Plus, User, Search, IndianRupee, Edit2 } from 'lucide-react';
// import { Button } from '@/components/ui/button';
// import {
//   Card,
//   CardContent,
//   CardDescription,
//   CardHeader,
//   CardTitle,
// } from '@/components/ui/card';
// import {
//   Dialog,
//   DialogContent,
//   DialogDescription,
//   DialogFooter,
//   DialogHeader,
//   DialogTitle,
// } from '@/components/ui/dialog';
// import {
//   Table,
//   TableBody,
//   TableCell,
//   TableHead,
//   TableHeader,
//   TableRow,
// } from '@/components/ui/table';
// import { Input } from '@/components/ui/input';
// import { Label } from '@/components/ui/label';
// import {
//   Select,
//   SelectContent,
//   SelectItem,
//   SelectTrigger,
//   SelectValue,
// } from '@/components/ui/select';
// import { useToast } from '@/components/ui/use-toast';
// import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

// const Students = () => {
//   const [batches, setBatches] = useState([]);
//   const [departments, setDepartments] = useState([]);
//   const [students, setStudents] = useState([]);
//   const [paymentDetails, setPaymentDetails] = useState(null);
//   const [selectedBatchId, setSelectedBatchId] = useState('');
//   const [isLoading, setIsLoading] = useState(true);
//   const [isSubmitting, setIsSubmitting] = useState(false);
//   const [isLoadingPayments, setIsLoadingPayments] = useState(false);
//   const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
//   const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
//   const [formData, setFormData] = useState({
//     name: '',
//     email: '',
//     password: '',
//     department: '',
//     batch: '',
//     phone: '',
//     fee: 0,
//     discount: 0,
//   });
//   const [selectedStudent, setSelectedStudent] = useState(null);
//   const { toast } = useToast();

//   useEffect(() => {
//     fetchData();
//   }, []);

//   useEffect(() => {
//     if (selectedBatchId) {
//       fetchStudentsByBatch(selectedBatchId);
//       fetchBatchPayments(selectedBatchId);
//     }
//   }, [selectedBatchId]);

//   const fetchData = async () => {
//     setIsLoading(true);
//     try {
//       const [batchData, departmentData] = await Promise.all([
//         batchService.getAll(),
//         departmentService.getAll(),
//       ]);
//       setBatches(batchData);
//       setDepartments(departmentData);
//       if (batchData.length > 0) {
//         setSelectedBatchId(batchData[0]._id);
//       }
//     } catch (error) {
//       console.error('Failed to fetch data:', error);
//       toast({
//         title: 'Error',
//         description: 'Failed to load data',
//         variant: 'destructive',
//       });
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const fetchStudentsByBatch = async (batchId) => {
//     setIsLoading(true);
//     try {
//       const data = await studentService.getByBatch(batchId);
//       setStudents(data);
//     } catch (error) {
//       console.error('Failed to fetch students:', error);
//       toast({
//         title: 'Error',
//         description: 'Failed to load students',
//         variant: 'destructive',
//       });
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   const fetchBatchPayments = async (batchId) => {
//     setIsLoadingPayments(true);
//     try {
//       const data = await studentService.getBatchPayments(batchId);
//       setPaymentDetails(data);
//     } catch (error) {
//       console.error('Failed to fetch payment details:', error);
//       toast({
//         title: 'Error',
//         description: 'Failed to load payment details',
//         variant: 'destructive',
//       });
//     } finally {
//       setIsLoadingPayments(false);
//     }
//   };

//   const handleOpenAddDialog = () => {
//     setFormData({
//       name: '',
//       email: '',
//       password: '',
//       department: departments.length > 0 ? departments[0]._id : '',
//       batch: batches.length > 0 ? batches[0]._id : '',
//       phone: '',
//       fee: 0,
//       discount: 0,
//     });
//     setIsAddDialogOpen(true);
//   };

//   const handleOpenEditDialog = async (student) => {
//     try {
//       const studentData = await studentService.getStudentByUserId(student.userId);
//       setSelectedStudent(studentData);
//       setFormData({
//         name: studentData.name || '',
//         email: studentData.email || '',
//         password: '', // Password not fetched for security
//         department: studentData.department?._id || studentData.department || '',
//         batch: studentData.batch?._id || studentData.batch || '',
//         phone: studentData.phone || '',
//         fee: studentData.fee || 0,
//         discount: studentData.discount || 0,
//       });
//       setIsEditDialogOpen(true);
//     } catch (error) {
//       console.error('Failed to fetch student data:', error);
//       toast({
//         title: 'Error',
//         description: 'Failed to load student data for editing',
//         variant: 'destructive',
//       });
//     }
//   };
// // Add these state variables after your existing state
// const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
// const [selectedStudentDetail, setSelectedStudentDetail] = useState(null);
// const [isLoadingDetail, setIsLoadingDetail] = useState(false);

// // Add this function to handle opening the detail dialog
// const handleOpenDetailDialog = async (student) => {
//   setIsLoadingDetail(true);
//   setIsDetailDialogOpen(true);

//   try {
//     const studentData = await studentService.getStudentByUserId(student.userId);
//     setSelectedStudentDetail(studentData);
//   } catch (error) {
//     console.error('Failed to fetch student details:', error);
//     toast({
//       title: 'Error',
//       description: 'Failed to load student details',
//       variant: 'destructive',
//     });
//   } finally {
//     setIsLoadingDetail(false);
//   }
// };
//   const handleInputChange = (e) => {
//     const { name, value } = e.target;
//     setFormData((prev) => ({ ...prev, [name]: value }));
//   };

//   const handleSelectChange = (name, value) => {
//     setFormData((prev) => ({ ...prev, [name]: value }));
//   };

//   const handleAddSubmit = async (e) => {
//     e.preventDefault();
//     setIsSubmitting(true);

//     try {
//       await authService.createStudent({
//         name: formData.name,
//         email: formData.email,
//         password: formData.password,
//         department: formData.department,
//         batch: formData.batch,
//       });
//       toast({
//         title: 'Success',
//         description: 'Student created successfully!',
//       });
//       setIsAddDialogOpen(false);
//       if (selectedBatchId === formData.batch) {
//         fetchStudentsByBatch(selectedBatchId);
//       }
//     } catch (error) {
//       console.error('Failed to create student:', error);
//       toast({
//         title: 'Error',
//         description: error.response?.data?.message || 'Failed to create student',
//         variant: 'destructive',
//       });
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   const handleEditSubmit = async (e) => {
//     e.preventDefault();
//     setIsSubmitting(true);

//     try {
//       const updateData = {
//         name: formData.name,
//         email: formData.email,
//         department: formData.department,
//         batch: formData.batch,
//         phone: formData.phone,
//         fee: parseFloat(formData.fee),
//         discount: parseFloat(formData.discount),
//       };
//       await studentService.updateProfile(selectedStudent._id, updateData);
//       toast({
//         title: 'Success',
//         description: 'Student updated successfully!',
//       });
//       setIsEditDialogOpen(false);
//       fetchStudentsByBatch(selectedBatchId);
//     } catch (error) {
//       console.error('Failed to update student:', error);
//       toast({
//         title: 'Error',
//         description: error.response?.data?.message || 'Failed to update student',
//         variant: 'destructive',
//       });
//     } finally {
//       setIsSubmitting(false);
//     }
//   };

//   const getDepartmentName = (departmentId) => {
//     const department = departments.find((d) => d._id === departmentId);
//     return department ? department.name : 'Unknown Department';
//   };

//   const getBatchName = (batchId) => {
//     const batch = batches.find((b) => b._id === batchId);
//     return batch ? `${batch.year}` : 'Unknown Batch';
//   };

//   return (
//     <MainLayout requiredRole="admin">
//       <div className="flex justify-between items-center mb-6">
//         <h1 className="text-3xl font-heading font-bold">Students</h1>
//         <Button onClick={handleOpenAddDialog}>
//           <Plus className="h-4 w-4 mr-2" />
//           Add Student
//         </Button>
//       </div>

//       <div className="mb-6">
//         <Label htmlFor="batch-select">Select Batch</Label>
//         <div className="flex gap-4 mt-2">
//           <Select
//             value={selectedBatchId}
//             onValueChange={setSelectedBatchId}
//             disabled={isLoading || batches.length === 0}
//           >
//             <SelectTrigger className="w-[300px]">
//               <SelectValue placeholder="Select Batch" />
//             </SelectTrigger>
//             <SelectContent>
//               {batches.map((batch) => (
//                 <SelectItem key={batch._id} value={batch._id}>
//                   {batch.year} -{' '}
//                   {typeof batch.department === 'string'
//                     ? getDepartmentName(batch.department)
//                     : batch?.department?.name}
//                 </SelectItem>
//               ))}
//             </SelectContent>
//           </Select>
//         </div>
//       </div>

//       <Tabs defaultValue="students">
//         <TabsList>
//           <TabsTrigger value="students">Students List</TabsTrigger>
//           <TabsTrigger value="payments">Payment Summary</TabsTrigger>
//         </TabsList>

//         <TabsContent value="students">
//           <Card>
//             <CardHeader>
//               <CardTitle>
//                 {selectedBatchId
//                   ? `Students in Batch ${getBatchName(selectedBatchId)}`
//                   : 'Students List'}
//               </CardTitle>
//               <CardDescription>Manage students in the selected batch</CardDescription>
//             </CardHeader>
//             <CardContent>
//               {isLoading ? (
//                 <div className="flex justify-center py-8">
//                   <Loader2 className="h-8 w-8 animate-spin text-primary" />
//                 </div>
//               ) : !selectedBatchId ? (
//                 <div className="text-center py-8 text-muted-foreground">
//                   Please select a batch to view students
//                 </div>
//               ) : students.length === 0 ? (
//                 <div className="text-center py-8 text-muted-foreground">
//                   No students found in this batch
//                 </div>
//               ) : (
//                 <Table>
//              <TableHeader>
//   <TableRow>
//     <TableHead>Name</TableHead>
//     <TableHead>Email</TableHead>
//     <TableHead>Phone</TableHead>
//     <TableHead>Fee</TableHead>
//     <TableHead>Discount</TableHead>
//     <TableHead>Pending</TableHead>
//     <TableHead>Actions</TableHead>
//   </TableRow>
// </TableHeader>
//                   <TableBody>
//                     {students.map((student) => (
//                       <TableRow key={student._id}>
//                         <TableCell className="font-medium">{student.name}</TableCell>
//                         <TableCell>{student.email}</TableCell>
//                         <TableCell>{student.phone || 'N/A'}</TableCell>
//                         <TableCell>{student.fee || 0}</TableCell>
//                         <TableCell>{student.discount || 0}</TableCell>
//                         <TableCell>
//                           {student.fee && !student.isFullPaid
//                             ? (student.fee - (student.discount || 0) - (student.paid || 0)).toFixed(2)
//                             : 'N/A'}
//                         </TableCell>
//                         <TableCell>
//                           <Button
//                             variant="ghost"
//                             size="sm"
//                             onClick={() => handleOpenEditDialog(student)}
//                             className="text-primary-600 hover:text-primary-700"
//                           >
//                             <Edit2 className="h-4 w-4 mr-1" />
//                             Edit
//                           </Button>
//                         </TableCell>
//                       </TableRow>
//                     ))}
//                   </TableBody>
//                 </Table>
//               )}
//             </CardContent>
//           </Card>
//         </TabsContent>

//         <TabsContent value="payments">
//           <Card>
//             <CardHeader>
//               <CardTitle>
//                 {selectedBatchId
//                   ? `Payment Summary for Batch ${getBatchName(selectedBatchId)}`
//                   : 'Payment Summary'}
//               </CardTitle>
//               <CardDescription>Financial overview of the selected batch</CardDescription>
//             </CardHeader>
//             <CardContent>
//               {isLoadingPayments ? (
//                 <div className="flex justify-center py-8">
//                   <Loader2 className="h-8 w-8 animate-spin text-primary" />
//                 </div>
//               ) : !selectedBatchId ? (
//                 <div className="text-center py-8 text-muted-foreground">
//                   Please select a batch to view payment details
//                 </div>
//               ) : !paymentDetails ? (
//                 <div className="text-center py-8 text-muted-foreground">
//                   No payment details available for this batch
//                 </div>
//               ) : (
//                 <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
//                   <Card>
//                     <CardHeader className="pb-2">
//                       <CardTitle className="text-sm font-medium">Total Students</CardTitle>
//                     </CardHeader>
//                     <CardContent>
//                       <div className="flex items-center">
//                         <User className="h-4 w-4 mr-2 text-muted-foreground" />
//                         <div className="text-2xl font-bold">{paymentDetails.totalStudents}</div>
//                       </div>
//                     </CardContent>
//                   </Card>

//                   <Card>
//                     <CardHeader className="pb-2">
//                       <CardTitle className="text-sm font-medium">Total Fee</CardTitle>
//                     </CardHeader>
//                     <CardContent>
//                       <div className="flex items-center">
//                         <IndianRupee className="h-4 w-4 mr-2 text-muted-foreground" />
//                         <div className="text-2xl font-bold">${paymentDetails.totalFee}</div>
//                       </div>
//                     </CardContent>
//                   </Card>

//                   <Card>
//                     <CardHeader className="pb-2">
//                       <CardTitle className="text-sm font-medium">Total Discount</CardTitle>
//                     </CardHeader>
//                     <CardContent>
//                       <div className="flex items-center">
//                         <IndianRupee className="h-4 w-4 mr-2 text-muted-foreground" />
//                         <div className="text-2xl font-bold">${paymentDetails.totalDiscount}</div>
//                       </div>
//                     </CardContent>
//                   </Card>

//                   <Card>
//                     <CardHeader className="pb-2">
//                       <CardTitle className="text-sm font-medium">Total Paid</CardTitle>
//                     </CardHeader>
//                     <CardContent>
//                       <div className="flex items-center">
//                         <IndianRupee className="h-4 w-4 mr-2 text-secondary" />
//                         <div className="text-2xl font-bold text-secondary">
//                           ${paymentDetails.totalPaid}
//                         </div>
//                       </div>
//                     </CardContent>
//                   </Card>

//                   <Card>
//                     <CardHeader className="pb-2">
//                       <CardTitle className="text-sm font-medium">Total Pending</CardTitle>
//                     </CardHeader>
//                     <CardContent>
//                       <div className="flex items-center">
//                         <IndianRupee className="h-4 w-4 mr-2 text-destructive" />
//                         <div className="text-2xl font-bold text-destructive">
//                           ${paymentDetails.totalPending}
//                         </div>
//                       </div>
//                     </CardContent>
//                   </Card>

//                   <Card>
//                     <CardHeader className="pb-2">
//                       <CardTitle className="text-sm font-medium">Collection Rate</CardTitle>
//                     </CardHeader>
//                     <CardContent>
//                       <div className="text-2xl font-bold">
//                         {paymentDetails.totalFee
//                           ? Math.round(
//                               (paymentDetails.totalPaid /
//                                 (paymentDetails.totalFee - paymentDetails.totalDiscount)) *
//                                 100,
//                             )
//                           : 0}
//                         %
//                       </div>
//                     </CardContent>
//                   </Card>
//                 </div>
//               )}
//             </CardContent>
//           </Card>
//         </TabsContent>
//       </Tabs>
// {/* Student Detail Dialog */}
// <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
//   <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
//     <DialogHeader>
//       <DialogTitle>Student Profile</DialogTitle>
//       <DialogDescription>
//         Complete profile and activity summary
//       </DialogDescription>
//     </DialogHeader>

//     {isLoadingDetail ? (
//       <div className="flex justify-center py-8">
//         <Loader2 className="h-8 w-8 animate-spin text-primary" />
//       </div>
//     ) : selectedStudentDetail ? (
//       <div className="space-y-6">
//         {/* Basic Information */}
//         <Card>
//           <CardHeader>
//             <CardTitle className="text-lg">Basic Information</CardTitle>
//           </CardHeader>
//           <CardContent>
//             <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
//               <div>
//                 <Label className="text-sm font-medium text-muted-foreground">Name</Label>
//                 <p className="text-sm font-medium">{selectedStudentDetail.name}</p>
//               </div>
//               <div>
//                 <Label className="text-sm font-medium text-muted-foreground">Email</Label>
//                 <p className="text-sm">{selectedStudentDetail.email}</p>
//               </div>
//               <div>
//                 <Label className="text-sm font-medium text-muted-foreground">Batch</Label>
//                 <p className="text-sm">{selectedStudentDetail.batch?.year || 'N/A'}</p>
//               </div>
//               <div>
//                 <Label className="text-sm font-medium text-muted-foreground">Student ID</Label>
//                 <p className="text-sm font-mono">{selectedStudentDetail.userId}</p>
//               </div>
//             </div>
//           </CardContent>
//         </Card>

//         {/* Exam Results */}
//         <Card>
//           <CardHeader>
//             <CardTitle className="text-lg">Exam Results</CardTitle>
//           </CardHeader>
//           <CardContent>
//             {selectedStudentDetail.exams && selectedStudentDetail.exams.length > 0 ? (
//               <div className="space-y-3">
//                 {selectedStudentDetail.exams.map((exam, index) => (
//                   <div key={index} className="border rounded-lg p-3">
//                     <div className="flex justify-between items-start">
//                       <div>
//                         <p className="font-medium">{exam.title || `Exam ${index + 1}`}</p>
//                         <p className="text-sm text-muted-foreground">
//                           Score: {exam.score || 'N/A'} | Status: {exam.status || 'N/A'}
//                         </p>
//                       </div>
//                       <div className="text-right">
//                         <p className="text-sm text-muted-foreground">
//                           {exam.date ? new Date(exam.date).toLocaleDateString() : 'N/A'}
//                         </p>
//                       </div>
//                     </div>
//                   </div>
//                 ))}
//               </div>
//             ) : (
//               <p className="text-muted-foreground text-center py-4">No exam results available</p>
//             )}
//           </CardContent>
//         </Card>

//         {/* Classrooms & Videos */}
//         <Card>
//           <CardHeader>
//             <CardTitle className="text-lg">Enrolled Classrooms</CardTitle>
//           </CardHeader>
//           <CardContent>
//             {selectedStudentDetail.classrooms && selectedStudentDetail.classrooms.length > 0 ? (
//               <div className="space-y-4">
//                 {selectedStudentDetail.classrooms.map((classroom, index) => (
//                   <div key={classroom.classroomId} className="border rounded-lg p-4">
//                     <div className="flex justify-between items-start mb-3">
//                       <div>
//                         <h4 className="font-medium">{classroom.name}</h4>
//                         <p className="text-sm text-muted-foreground">
//                           Department: {classroom.department?.name || 'N/A'} |
//                           Batch: {classroom.batch?.year || 'N/A'}
//                         </p>
//                       </div>
//                       <div className="text-right">
//                         <p className="text-sm font-medium">
//                           {classroom.videos?.length || 0} Videos
//                         </p>
//                       </div>
//                     </div>

//                     {/* Videos List */}
//                     {classroom.videos && classroom.videos.length > 0 && (
//                       <div className="space-y-2">
//                         <Label className="text-sm font-medium">Recent Videos:</Label>
//                         <div className="space-y-2 max-h-40 overflow-y-auto">
//                           {classroom.videos.slice(0, 5).map((video) => (
//                             <div key={video.videoId} className="bg-muted/50 rounded p-2">
//                               <div className="flex justify-between items-start">
//                                 <div className="flex-1">
//                                   <p className="text-sm font-medium truncate">{video.title}</p>
//                                   <div className="flex gap-4 text-xs text-muted-foreground mt-1">
//                                     <span>Status: {video.status}</span>
//                                     <span>
//                                       Uploaded: {new Date(video.uploadedAt).toLocaleDateString()}
//                                     </span>
//                                   </div>
//                                   {video.startDate && (
//                                     <div className="text-xs text-muted-foreground mt-1">
//                                       Schedule: {new Date(video.startDate).toLocaleString()} -
//                                       {new Date(video.endDate).toLocaleString()}
//                                     </div>
//                                   )}
//                                 </div>
//                               </div>
//                             </div>
//                           ))}
//                           {classroom.videos.length > 5 && (
//                             <p className="text-xs text-muted-foreground text-center">
//                               ... and {classroom.videos.length - 5} more videos
//                             </p>
//                           )}
//                         </div>
//                       </div>
//                     )}
//                   </div>
//                 ))}
//               </div>
//             ) : (
//               <p className="text-muted-foreground text-center py-4">No classrooms enrolled</p>
//             )}
//           </CardContent>
//         </Card>

//         {/* Activity Summary */}
//         <Card>
//           <CardHeader>
//             <CardTitle className="text-lg">Activity Summary</CardTitle>
//           </CardHeader>
//           <CardContent>
//             <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
//               <div className="text-center p-4 bg-muted/50 rounded-lg">
//                 <div className="text-2xl font-bold text-primary">
//                   {selectedStudentDetail.classrooms?.length || 0}
//                 </div>
//                 <p className="text-sm text-muted-foreground">Enrolled Classrooms</p>
//               </div>
//               <div className="text-center p-4 bg-muted/50 rounded-lg">
//                 <div className="text-2xl font-bold text-secondary">
//                   {selectedStudentDetail.classrooms?.reduce((total, classroom) =>
//                     total + (classroom.videos?.length || 0), 0) || 0}
//                 </div>
//                 <p className="text-sm text-muted-foreground">Total Videos</p>
//               </div>
//               <div className="text-center p-4 bg-muted/50 rounded-lg">
//                 <div className="text-2xl font-bold text-orange-600">
//                   {selectedStudentDetail.exams?.length || 0}
//                 </div>
//                 <p className="text-sm text-muted-foreground">Exams Taken</p>
//               </div>
//             </div>
//           </CardContent>
//         </Card>
//       </div>
//     ) : (
//       <div className="text-center py-8 text-muted-foreground">
//         Failed to load student details
//       </div>
//     )}

//     <DialogFooter>
//       <Button
//         variant="outline"
//         onClick={() => setIsDetailDialogOpen(false)}
//       >
//         Close
//       </Button>
//     </DialogFooter>
//   </DialogContent>
// </Dialog>
//       {/* Add Student Dialog */}
//       <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
//         <DialogContent>
//           <DialogHeader>
//             <DialogTitle>Add New Student</DialogTitle>
//             <DialogDescription>
//               Create a new student account with a default password
//             </DialogDescription>
//           </DialogHeader>
//           <form onSubmit={handleAddSubmit}>
//             <div className="space-y-4 py-4">
//               <div className="space-y-2">
//                 <Label htmlFor="name">Full Name</Label>
//                 <Input
//                   id="name"
//                   name="name"
//                   value={formData.name}
//                   onChange={handleInputChange}
//                   placeholder="John Doe"
//                   required
//                 />
//               </div>

//               <div className="space-y-2">
//                 <Label htmlFor="email">Email</Label>
//                 <Input
//                   id="email"
//                   name="email"
//                   type="email"
//                   value={formData.email}
//                   onChange={handleInputChange}
//                   placeholder="john@example.com"
//                   required
//                 />
//               </div>

//               <div className="space-y-2">
//                 <Label htmlFor="password">Password</Label>
//                 <Input
//                   id="password"
//                   name="password"
//                   type="password"
//                   value={formData.password}
//                   onChange={handleInputChange}
//                   placeholder="••••••••"
//                   required
//                 />
//               </div>

//               <div className="space-y-2">
//                 <Label htmlFor="department">Department</Label>
//                 <Select
//                   value={formData.department}
//                   onValueChange={(value) => handleSelectChange('department', value)}
//                   required
//                 >
//                   <SelectTrigger>
//                     <SelectValue placeholder="Select Department" />
//                   </SelectTrigger>
//                   <SelectContent>
//                     {departments.map((department) => (
//                       <SelectItem key={department._id} value={department._id}>
//                         {department.name}
//                       </SelectItem>
//                     ))}
//                   </SelectContent>
//                 </Select>
//               </div>

//               <div className="space-y-2">
//                 <Label htmlFor="batch">Batch</Label>
//                 <Select
//                   value={formData.batch}
//                   onValueChange={(value) => handleSelectChange('batch', value)}
//                   required
//                 >
//                   <SelectTrigger>
//                     <SelectValue placeholder="Select Batch" />
//                   </SelectTrigger>
//                   <SelectContent>
//                     {batches.map((batch) => (
//                       <SelectItem key={batch._id} value={batch._id}>
//                         {batch.year} -{' '}
//                         {typeof batch.department === 'string'
//                           ? getDepartmentName(batch.department)
//                           : batch?.department?.name}
//                       </SelectItem>
//                     ))}
//                   </SelectContent>
//                 </Select>
//               </div>
//             </div>
//             <DialogFooter>
//               <Button
//                 type="button"
//                 variant="outline"
//                 onClick={() => setIsAddDialogOpen(false)}
//                 disabled={isSubmitting}
//               >
//                 Cancel
//               </Button>
//               <Button type="submit" disabled={isSubmitting}>
//                 {isSubmitting ? (
//                   <>
//                     <Loader2 className="mr-2 h-4 w-4 animate-spin" />
//                     Creating...
//                   </>
//                 ) : (
//                   'Create Student'
//                 )}
//               </Button>
//             </DialogFooter>
//           </form>
//         </DialogContent>
//       </Dialog>

//       {/* Edit Student Dialog */}
//       <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
//         <DialogContent>
//           <DialogHeader>
//             <DialogTitle>Edit Student</DialogTitle>
//             <DialogDescription>
//               Update the student's information
//             </DialogDescription>
//           </DialogHeader>
//           <form onSubmit={handleEditSubmit}>
//             <div className="space-y-4 py-4">
//               <div className="space-y-2">
//                 <Label htmlFor="name">Full Name</Label>
//                 <Input
//                   id="name"
//                   name="name"
//                   value={formData.name}
//                   onChange={handleInputChange}
//                   placeholder="John Doe"
//                   required
//                 />
//               </div>

//               <div className="space-y-2">
//                 <Label htmlFor="email">Email</Label>
//                 <Input
//                   id="email"
//                   name="email"
//                   type="email"
//                   value={formData.email}
//                   onChange={handleInputChange}
//                   placeholder="john@example.com"
//                   required
//                 />
//               </div>

//               <div className="space-y-2">
//                 <Label htmlFor="phone">Phone</Label>
//                 <Input
//                   id="phone"
//                   name="phone"
//                   value={formData.phone}
//                   onChange={handleInputChange}
//                   placeholder="1234567890"
//                 />
//               </div>

//               <div className="space-y-2">
//                 <Label htmlFor="department">Department</Label>
//                 <Select
//                   value={formData.department}
//                   onValueChange={(value) => handleSelectChange('department', value)}
//                   required
//                 >
//                   <SelectTrigger>
//                     <SelectValue placeholder="Select Department" />
//                   </SelectTrigger>
//                   <SelectContent>
//                     {departments.map((department) => (
//                       <SelectItem key={department._id} value={department._id}>
//                         {department.name}
//                       </SelectItem>
//                     ))}
//                   </SelectContent>
//                 </Select>
//               </div>

//               <div className="space-y-2">
//                 <Label htmlFor="batch">Batch</Label>
//                 <Select
//                   value={formData.batch}
//                   onValueChange={(value) => handleSelectChange('batch', value)}
//                   required
//                 >
//                   <SelectTrigger>
//                     <SelectValue placeholder="Select Batch" />
//                   </SelectTrigger>
//                   <SelectContent>
//                     {batches.map((batch) => (
//                       <SelectItem key={batch._id} value={batch._id}>
//                         {batch.year} -{' '}
//                         {typeof batch.department === 'string'
//                           ? getDepartmentName(batch?.department)
//                           : batch?.department?.name}
//                       </SelectItem>
//                     ))}
//                   </SelectContent>
//                 </Select>
//               </div>

//               <div className="space-y-2">
//                 <Label htmlFor="fee">Fee</Label>
//                 <Input
//                   id="fee"
//                   name="fee"
//                   type="number"
//                   value={formData.fee}
//                   onChange={handleInputChange}
//                   placeholder="0"
//                 />
//               </div>

//               <div className="space-y-2">
//                 <Label htmlFor="discount">Discount</Label>
//                 <Input
//                   id="discount"
//                   name="discount"
//                   type="number"
//                   value={formData.discount}
//                   onChange={handleInputChange}
//                   placeholder="0"
//                 />
//               </div>
//             </div>
//             <DialogFooter>
//               <Button
//                 type="button"
//                 variant="outline"
//                 onClick={() => setIsEditDialogOpen(false)}
//                 disabled={isSubmitting}
//               >
//                 Cancel
//               </Button>
//               <Button type="submit" disabled={isSubmitting}>
//                 {isSubmitting ? (
//                   <>
//                     <Loader2 className="mr-2 h-4 w-4 animate-spin" />
//                     Updating...
//                   </>
//                 ) : (
//                   'Update Student'
//                 )}
//               </Button>
//             </DialogFooter>
//           </form>
//         </DialogContent>
//       </Dialog>

//     </MainLayout>
//   );
// };

// export default Students;

import React, { useEffect, useState, useMemo } from "react";
import MainLayout from "@/components/layout/MainLayout";
import { useNavigate } from "react-router-dom";
import studentService from "@/lib/studentService";
import batchService from "@/lib/batchService";
import departmentService from "@/lib/departmentService";
import authService from "@/lib/authService";
import examService from "@/lib/examService";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Loader2,
  Plus,
  User,
  Search,
  IndianRupee,
  Edit2,
  Eye,
  CheckCircle,
  XCircle,
  Clock,
  CreditCard,
  Filter,
  TrendingUp,
  X,
  AlertCircle
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useToast } from "@/components/ui/use-toast";
import { Badge } from "@/components/ui/badge";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";

const Students = () => {
  const [batches, setBatches] = useState([]);
  const [departments, setDepartments] = useState([]);
  const [students, setStudents] = useState([]);
  const [filteredStudents, setFilteredStudents] = useState([]);
  const [searchTerm, setSearchTerm] = useState("");
  const [paymentDetails, setPaymentDetails] = useState(null);
  const [selectedDepartmentId, setSelectedDepartmentId] = useState("");
  const [selectedBatchId, setSelectedBatchId] = useState("all");
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoadingPayments, setIsLoadingPayments] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);
  const [isPaymentDialogOpen, setIsPaymentDialogOpen] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    department: "",
    batch: "",
    phone: "",
    fee: "",
    discount: "",
    paid: "",
  });
  const [paymentFormData, setPaymentFormData] = useState({
    amount: "",
    userId: "",
  });
  const [selectedStudent, setSelectedStudent] = useState(null);

  // Student Detail Dialog States
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [selectedStudentDetail, setSelectedStudentDetail] = useState(null);
  const [isLoadingDetail, setIsDetailLoading] = useState(false);
  const [examResults, setExamResults] = useState([]);
  const [isLoadingExamResults, setIsLoadingExamResults] = useState(false);

  const { toast } = useToast();
  const navigate = useNavigate();

  // Compute filtered batches based on selected department
  const filteredBatches = useMemo(() => {
    if (!selectedDepartmentId || selectedDepartmentId === "all") return batches;
    return batches.filter((batch) =>
      typeof batch.department === "string"
        ? batch.department === selectedDepartmentId
        : batch.department?._id === selectedDepartmentId
    );
  }, [batches, selectedDepartmentId]);

  useEffect(() => {
    fetchData();
  }, []);
  const fetchAllStudents = async () => {
    setIsLoading(true);
    try {
      const data = await studentService.getAll();
      setStudents(data);
    } catch (error) {
      console.error("Failed to fetch all students:", error);
      toast({
        title: "Error",
        description: "Failed to load students",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    if (selectedBatchId === "all") {
      fetchAllStudents();
      fetchBatchPayments("all"); // Clear payment details for all batches
    } else if (selectedBatchId) {
      fetchStudentsByBatch(selectedBatchId);
      fetchBatchPayments(selectedBatchId);
    } else {
      setStudents([]);
      setFilteredStudents([]);
      setPaymentDetails(null);
    }
  }, [selectedBatchId]);

  useEffect(() => {
    if (!searchTerm.trim()) {
      setFilteredStudents(students);
    } else {
      const filtered = students.filter(
        (student) =>
          student.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
          student.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (student.phone && student.phone.includes(searchTerm))
      );
      setFilteredStudents(filtered);
    }
  }, [students, searchTerm]);

  const fetchData = async () => {
    setIsLoading(true);
    try {
      const [batchData, departmentData] = await Promise.all([
        batchService.getAll(),
        departmentService.getAll(),
      ]);
      setBatches(batchData);
      setDepartments(departmentData);
    } catch (error) {
      console.error("Failed to fetch data:", error);
      toast({
        title: "Error",
        description: "Failed to load departments and batches",
        variant: "destructive",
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
      console.error("Failed to fetch students:", error);
      toast({
        title: "Error",
        description: "Failed to load students",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchBatchPayments = async (batchId) => {
    setIsLoadingPayments(true);
    try {
      let data;
      if (batchId === "all") {
        const params = {
          department: selectedDepartmentId || "all",
          batch: "all",
        };
        data = await studentService.getBatchPayments(params);
      } else {
        data = await studentService.getBatchPaymentsByBatchId(batchId); // Assume a separate method for /batch/:batchId/payments
      }
      setPaymentDetails(data);
    } catch (error) {
      console.error("Failed to fetch payment details:", error);
      toast({
        title: "Error",
        description: "Failed to load payment details",
        variant: "destructive",
      });
    } finally {
      setIsLoadingPayments(false);
    }
  };

  const fetchExamResults = async (studentData) => {
    setIsLoadingExamResults(true);
    try {
      const examResults = [];
      if (
        studentData.exams &&
        Array.isArray(studentData.exams) &&
        studentData.exams.length > 0
      ) {
        const scheduleDataArray = await examService.getExamSchedulesForStudent(
          studentData._id
        );
        if (Array.isArray(scheduleDataArray)) {
          for (const scheduleData of scheduleDataArray) {
            try {
              if (scheduleData.attemptId) {
                const resultData = await examService.getExamResults(
                  scheduleData.attemptId
                );
                examResults.push({
                  schedule: scheduleData,
                  result: resultData,
                });
              } else {
                examResults.push({
                  schedule: scheduleData,
                  result: null,
                });
              }
            } catch (examError) {
              console.error(
                `Failed to fetch exam details for schedule ${scheduleData._id}:`,
                examError
              );
            }
          }
        } else {
          console.error("Schedule data is not an array:", scheduleDataArray);
        }
      }
      setExamResults(examResults);
    } catch (error) {
      console.error("Failed to fetch exam results:", error);
      toast({
        title: "Error",
        description: "Failed to load exam results",
        variant: "destructive",
      });
    } finally {
      setIsLoadingExamResults(false);
    }
  };

  const handleOpenDetailDialog = async (student) => {
    setIsLoadingDetail(true);
    setIsDetailDialogOpen(true);
    setExamResults([]);
    try {
      const studentData = await studentService.getStudentByUserId(
        student.userId
      );
      setSelectedStudentDetail(studentData);
      await fetchExamResults(studentData);
    } catch (error) {
      console.error("Failed to fetch student details:", error);
      toast({
        title: "Error",
        description: "Failed to load student details",
        variant: "destructive",
      });
    } finally {
      setIsLoadingDetail(false);
    }
  };

  const handleOpenAddDialog = () => {
    setFormData({
      name: "",
      email: "",
      password: "",
      department: departments.length > 0 ? departments[0]._id : "",
      batch: filteredBatches.length > 0 ? filteredBatches[0]._id : "",
      phone: "",
      fee: "",
      discount: "",
      paid: "",
    });
    setIsAddDialogOpen(true);
  };

  const handleOpenEditDialog = async (student) => {
    try {
      const studentData = await studentService.getStudentByUserId(
        student.userId
      );
      setSelectedStudent(studentData);
      setFormData({
        name: studentData.name || "",
        email: studentData.email || "",
        password: "",
        department: studentData.department?._id || studentData.department || "",
        batch: studentData.batch?._id || studentData.batch || "",
        phone: studentData.phone || "",
        fee: studentData.fee || "",
        discount: studentData.discount || "",
        paid: studentData.paid || "",
      });
      setIsEditDialogOpen(true);
    } catch (error) {
      console.error("Failed to fetch student data:", error);
      toast({
        title: "Error",
        description: "Failed to load student data for editing",
        variant: "destructive",
      });
    }
  };

  const handleOpenPaymentDialog = (student) => {
    setPaymentFormData({
      amount: "",
      userId: student.userId,
    });
    setSelectedStudent(student);
    setIsPaymentDialogOpen(true);
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handlePaymentInputChange = (e) => {
    const { name, value } = e.target;
    setPaymentFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSelectChange = (name, value) => {
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleClearFilters = () => {
    setSelectedDepartmentId("");
    setSelectedBatchId("");
    setSearchTerm("");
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
        fee: parseFloat(formData.fee) || 0,
        discount: parseFloat(formData.discount) || 0,
        paid: parseFloat(formData.paid) || 0,
      });
      toast({
        title: "Success",
        description: "Student created successfully!",
      });
      setIsAddDialogOpen(false);
      if (selectedBatchId === formData.batch) {
        fetchStudentsByBatch(selectedBatchId);
      }
    } catch (error) {
      console.error("Failed to create student:", error);
      toast({
        title: "Error",
        description:
          error.response?.data?.message || "Failed to create student",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleEditSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const totalFee = parseFloat(formData.fee) || 0;
      const discount = parseFloat(formData.discount) || 0;
      const paidAmount = parseFloat(formData.paid) || 0;
      const netFee = totalFee - discount;
      const isFullPaid = paidAmount >= netFee;
      const updateData = {
        name: formData.name,
        email: formData.email,
        department: formData.department,
        batch: formData.batch,
        phone: formData.phone,
        fee: totalFee,
        discount: discount,
        paid: paidAmount,
        isFullPaid,
      };
      await studentService.updateProfile(selectedStudent._id, updateData);
      toast({
        title: "Success",
        description: "Student updated successfully!",
      });
      setIsEditDialogOpen(false);
      if (selectedBatchId === "all") {
        fetchAllStudents();
        fetchBatchPayments("all"); // Clear payment details for all batches
      } else if (selectedBatchId) {
        fetchStudentsByBatch(selectedBatchId);
      }
    } catch (error) {
      console.error("Failed to update student:", error);
      toast({
        title: "Error",
        description:
          error.response?.data?.message || "Failed to update student",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const handlePaymentSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    const amount = parseFloat(paymentFormData.amount);
    if (isNaN(amount) || amount <= 0) {
      toast({
        title: "Error",
        description: "Please enter a valid payment amount greater than zero.",
        variant: "destructive",
      });
      setIsSubmitting(false);
      return;
    }
    try {
      await studentService.recordPayment(paymentFormData.userId, amount);
      toast({
        title: "Success",
        description: "Payment recorded successfully!",
      });
      setIsPaymentDialogOpen(false);
      fetchStudentsByBatch(selectedBatchId);
      if (
        selectedStudentDetail &&
        selectedStudentDetail.userId === paymentFormData.userId
      ) {
        const updatedStudent = await studentService.getStudentByUserId(
          paymentFormData.userId
        );
        setSelectedStudentDetail(updatedStudent);
      }
    } catch (error) {
      console.error("Failed to record payment:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to record payment",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  const getDepartmentName = (departmentId) => {
    const department = departments.find((d) => d._id === departmentId);
    return department ? department.name : "All Department";
  };

  const getBatchName = (batchId) => {
    const batch = batches.find((b) => b._id === batchId);
    return batch ? `${batch.year}` : "Unknown Batch";
  };

  const getStatusBadge = (status) => {
    switch (status) {
      case "completed":
        return (
          <Badge variant="success" className="bg-green-100 text-green-800">
            <CheckCircle className="h-3 w-3 mr-1" />
            Completed
          </Badge>
        );
      case "in-progress":
        return (
          <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
            <Clock className="h-3 w-3 mr-1" />
            In Progress
          </Badge>
        );
      case "scheduled":
        return (
          <Badge variant="outline" className="bg-blue-100 text-blue-800">
            <Clock className="h-3 w-3 mr-1" />
            Scheduled
          </Badge>
        );
      default:
        return <Badge variant="outline">{status}</Badge>;
    }
  };

  const getAnswerStatusIcon = (isCorrect, selectedAnswer) => {
    if (selectedAnswer === "Not answered") {
      return <XCircle className="h-4 w-4 text-gray-400" />;
    }
    return isCorrect ? (
      <CheckCircle className="h-4 w-4 text-green-600" />
    ) : (
      <XCircle className="h-4 w-4 text-red-600" />
    );
  };

  return (
    <MainLayout requiredRole="admin">
      <div className="container mx-auto">
        <div className="flex justify-between items-center mb-2">
          <h1 className="text-2xl font-heading font-bold">Students</h1>
          <Button onClick={handleOpenAddDialog} className="flex items-center">
            <Plus className="h-4 w-4 mr-2" />
            Add Student
          </Button>
        </div>

        <div className="">
         
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="space-y-2">
                  <Label
                    htmlFor="department-select"
                    className="flex items-center"
                  >
                    Department
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="ml-1 cursor-help">
                            <svg
                              className="h-4 w-4 text-gray-400"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                              />
                            </svg>
                          </span>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>
                            Select a department to filter batches and students
                          </p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </Label>
                  <Select
                    id="department-select"
                    value={selectedDepartmentId}
                    onValueChange={(value) => {
                      setSelectedDepartmentId(value);
                      setSelectedBatchId("");
                    }}
                    disabled={isLoading || departments.length === 0}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="All Departments" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Departments</SelectItem>
                      {departments.map((department) => (
                        <SelectItem key={department._id} value={department._id}>
                          {department.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="batch-select" className="flex items-center">
                    Batch
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="ml-1 cursor-help">
                            <svg
                              className="h-4 w-4 text-gray-400"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                              />
                            </svg>
                          </span>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>
                            Select a batch to view students (filtered by
                            department if selected)
                          </p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </Label>
                  <Select
                    id="batch-select"
                    value={selectedBatchId}
                    onValueChange={setSelectedBatchId}
                    disabled={isLoading}
                  >
                    <SelectTrigger>
                      <SelectValue placeholder="Select Batch" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="all">All Batches</SelectItem>
                      {filteredBatches.map((batch) => (
                        <SelectItem key={batch._id} value={batch._id}>
                          {batch.year} -{" "}
                          {typeof batch.department === "string"
                            ? getDepartmentName(batch.department)
                            : batch?.department?.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="search" className="flex items-center">
                    Search
                    <TooltipProvider>
                      <Tooltip>
                        <TooltipTrigger asChild>
                          <span className="ml-1 cursor-help">
                            <svg
                              className="h-4 w-4 text-gray-400"
                              fill="none"
                              viewBox="0 0 24 24"
                              stroke="currentColor"
                            >
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z"
                              />
                            </svg>
                          </span>
                        </TooltipTrigger>
                        <TooltipContent>
                          <p>Search students by name, email, or phone</p>
                        </TooltipContent>
                      </Tooltip>
                    </TooltipProvider>
                  </Label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                    <Input
                      id="search"
                      type="text"
                      placeholder="Search by name, email, or phone..."
                      value={searchTerm}
                      onChange={(e) => setSearchTerm(e.target.value)}
                      className="pl-10"
                    />
                  </div>
                </div>
              </div>

              <div className="flex justify-between items-center">
                <div>
                  {(selectedDepartmentId || selectedBatchId || searchTerm) && (
                    <Badge variant="outline" className="text-sm">
                      Showing {filteredStudents.length} of {students.length}{" "}
                      students
                    </Badge>
                  )}
                </div>
                {(selectedDepartmentId || selectedBatchId || searchTerm) && (
                  <Button
                    variant="ghost"
                    onClick={handleClearFilters}
                    className="flex items-center text-red-600"
                  >
                    <X className="h-4 w-4 mr-1" />
                    Clear Filters
                  </Button>
                )}
              </div>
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
                  {selectedBatchId === "all"
                    ? selectedDepartmentId
                      ? `Students in Department ${getDepartmentName(
                          selectedDepartmentId
                        )}`
                      : "All Students"
                    : `Students in Batch ${getBatchName(selectedBatchId)}`}
                </CardTitle>
                <CardDescription>
                  Manage students based on selected filters
                  {searchTerm && (
                    <span className="ml-2 text-sm">
                      - Showing {filteredStudents.length} of {students.length}{" "}
                      students
                    </span>
                  )}
                </CardDescription>
              </CardHeader>
              <CardContent>
                {isLoading ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : !selectedBatchId && !selectedDepartmentId ? (
                  <div className="text-center py-8 text-muted-foreground">
                    Please select a department or batch to view students
                  </div>
                ) : filteredStudents.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    {searchTerm
                      ? "No students found matching your search"
                      : "No students found for the selected filters"}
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
                        <TableHead>Paid</TableHead>
                        <TableHead>Pending</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredStudents.map((student) => (
                        <TableRow key={student._id}>
                          <TableCell className="font-medium">
                            {student.name}
                          </TableCell>
                          <TableCell>{student.email}</TableCell>
                          <TableCell>{student.phone || "N/A"}</TableCell>
                          <TableCell>
                            <span className="flex items-center gap-1">
                              <IndianRupee className="w-4" />
                              {student.fee || 0}
                            </span>
                          </TableCell>
                          <TableCell>
                            <span className="flex items-center gap-1">
                              <IndianRupee className="w-4" />
                              {student.discount || 0}
                            </span>
                          </TableCell>
                          <TableCell className="font-medium text-green-600">
                            <span className="flex items-center gap-1">
                              <IndianRupee className="w-4" />
                              {student.paid || 0}
                            </span>
                          </TableCell>
                          <TableCell className="font-medium text-red-600">
                            <span className="flex items-center gap-1">
                              <IndianRupee className="w-4" />
                              {Math.max(
                                0,
                                (student.fee || 0) -
                                  (student.discount || 0) -
                                  (student.paid || 0)
                              ).toFixed(2)}
                            </span>
                          </TableCell>
                          <TableCell>
                            {student.isFullPaid ? (
                              <Badge variant="success">Paid</Badge>
                            ) : (
                              <Badge variant="destructive">Pending</Badge>
                            )}
                          </TableCell>
                          <TableCell>
                            <div className="flex gap-2">
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() =>
                                  navigate(`/students/${student.userId}`)
                                }
                                className="text-blue-600 hover:text-blue-700"
                              >
                                <Eye className="h-4 w-4 mr-1" />
                                View
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleOpenEditDialog(student)}
                                className="text-primary-600 hover:text-primary-700"
                              >
                                <Edit2 className="h-4 w-4 mr-1" />
                                Edit
                              </Button>
                    
                            </div>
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
            <Card className="bg-white shadow-sm border-0 ring-1 ring-gray-200">
              <CardHeader>
                <CardTitle className="text-xl">
                  Payment Summary
                  {selectedBatchId && selectedBatchId !== 'all' && (
                    <span className="text-base font-normal text-gray-600 ml-2">
                      - {getBatchName(selectedBatchId)}
                    </span>
                  )}
                </CardTitle>
                <CardDescription>
                  Financial overview and collection metrics
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-blue-700">Total Students</p>
                          <p className="text-3xl font-bold text-blue-900">{paymentDetails?.totalStudents}</p>
                        </div>
                        <User className="h-8 w-8 text-blue-600" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-green-700">Total Collected</p>
                          <p className="text-3xl font-bold text-green-900">₹{paymentDetails?.totalPaid.toLocaleString()}</p>
                        </div>
                        <TrendingUp className="h-8 w-8 text-green-600" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-red-700">Total Pending</p>
                          <p className="text-3xl font-bold text-red-900">₹{paymentDetails?.totalPending.toLocaleString()}</p>
                        </div>
                        <AlertCircle className="h-8 w-8 text-red-600" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-gradient-to-br from-purple-50 to-purple-100 border-purple-200">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-purple-700">Total Fee</p>
                          <p className="text-3xl font-bold text-purple-900">₹{paymentDetails?.totalFee.toLocaleString()}</p>
                        </div>
                        <IndianRupee className="h-8 w-8 text-purple-600" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-gradient-to-br from-orange-50 to-orange-100 border-orange-200">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-orange-700">Total Discount</p>
                          <p className="text-3xl font-bold text-orange-900">₹{paymentDetails?.totalDiscount.toLocaleString()}</p>
                        </div>
                        <CreditCard className="h-8 w-8 text-orange-600" />
                      </div>
                    </CardContent>
                  </Card>

                  <Card className="bg-gradient-to-br from-teal-50 to-teal-100 border-teal-200">
                    <CardContent className="p-6">
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="text-sm font-medium text-teal-700">Collection Rate</p>
                          <p className="text-3xl font-bold text-teal-900">{paymentDetails?.collectionRate}%</p>
                        </div>
                        <CheckCircle className="h-8 w-8 text-teal-600" />
                      </div>
                    </CardContent>
                  </Card>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen}>
          <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>Complete Student Profile</DialogTitle>
              <DialogDescription>
                Detailed profile, exam history, and performance analysis
              </DialogDescription>
            </DialogHeader>
            {isLoadingDetail ? (
              <div className="flex justify-center py-8">
                <Loader2 className="h-8 w-8 animate-spin text-primary" />
              </div>
            ) : selectedStudentDetail ? (
              <Tabs defaultValue="profile" className="space-y-6">
                <TabsList className="grid w-full grid-cols-5">
                  <TabsTrigger value="profile">Profile</TabsTrigger>
                  <TabsTrigger value="exams">Exam History</TabsTrigger>
                  <TabsTrigger value="classrooms">Classrooms</TabsTrigger>
                  <TabsTrigger value="activity">Activity</TabsTrigger>
                  <TabsTrigger value="payments">Payments</TabsTrigger>
                </TabsList>
                <TabsContent value="profile" className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">
                        Basic Information
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div>
                          <Label className="text-sm font-medium text-muted-foreground">
                            Name
                          </Label>
                          <p className="text-sm font-medium">
                            {selectedStudentDetail.name}
                          </p>
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-muted-foreground">
                            Email
                          </Label>
                          <p className="text-sm">
                            {selectedStudentDetail.email}
                          </p>
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-muted-foreground">
                            Phone
                          </Label>
                          <p className="text-sm">
                            {selectedStudentDetail.phone || "N/A"}
                          </p>
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-muted-foreground">
                            WhatsApp
                          </Label>
                          <p className="text-sm">
                            {selectedStudentDetail.whatsappNumber || "N/A"}
                          </p>
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-muted-foreground">
                            Qualification
                          </Label>
                          <p className="text-sm">
                            {selectedStudentDetail.qualification || "N/A"}
                          </p>
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-muted-foreground">
                            Address
                          </Label>
                          <p className="text-sm">
                            {selectedStudentDetail.address || "N/A"}
                          </p>
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-muted-foreground">
                            Batch
                          </Label>
                          <p className="text-sm">
                            {selectedStudentDetail.batch?.year || "N/A"}
                          </p>
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-muted-foreground">
                            Student ID
                          </Label>
                          <p className="text-sm font-mono">
                            {selectedStudentDetail.userId}
                          </p>
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-muted-foreground">
                            Fee
                          </Label>
                          <p className="text-sm">
                            {selectedStudentDetail.fee || 0}
                          </p>
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-muted-foreground">
                            Discount
                          </Label>
                          <p className="text-sm">
                            {selectedStudentDetail.discount || 0}
                          </p>
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-muted-foreground">
                            Paid
                          </Label>
                          <p className="text-sm font-medium text-green-600">
                            {selectedStudentDetail.paid || 0}
                          </p>
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-muted-foreground">
                            Pending
                          </Label>
                          <p className="text-sm font-medium text-red-600">
                            {Math.max(
                              0,
                              (selectedStudentDetail.fee || 0) -
                                (selectedStudentDetail.discount || 0) -
                                (selectedStudentDetail.paid || 0)
                            ).toFixed(2)}
                          </p>
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-muted-foreground">
                            Payment Status
                          </Label>
                          <p className="text-sm">
                            {selectedStudentDetail.isFullPaid ? (
                              <Badge variant="success">Fully Paid</Badge>
                            ) : (
                              <Badge variant="destructive">Pending</Badge>
                            )}
                          </p>
                        </div>
                        <div>
                          <Label className="text-sm font-medium text-muted-foreground">
                            Joined
                          </Label>
                          <p className="text-sm">
                            {new Date(
                              selectedStudentDetail.createdAt
                            ).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
                <TabsContent value="exams" className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">
                        Complete Exam History
                      </CardTitle>
                      <CardDescription>
                        Detailed exam attempts with questions and answers
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {isLoadingExamResults ? (
                        <div className="flex justify-center py-8">
                          <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        </div>
                      ) : examResults.length > 0 ? (
                        <div className="space-y-6">
                          {examResults.map((examData, index) => (
                            <Card
                              key={index}
                              className="border-l-4 border-l-blue-500"
                            >
                              <CardHeader>
                                <div className="flex justify-between items-start">
                                  <div>
                                    <CardTitle className="text-base">
                                      {examData.schedule.questionPaper?.title ||
                                        `Exam ${index + 1}`}
                                    </CardTitle>
                                    <CardDescription>
                                      Duration:{" "}
                                      {examData.schedule.questionPaper
                                        ?.duration || 0}{" "}
                                      minutes
                                    </CardDescription>
                                  </div>
                                  <div className="text-right">
                                    {getStatusBadge(examData.schedule.status)}
                                    <p className="text-sm text-muted-foreground mt-1">
                                      {new Date(
                                        examData.schedule.startTime
                                      ).toLocaleString()}
                                    </p>
                                  </div>
                                </div>
                              </CardHeader>
                              <CardContent>
                                {examData.result ? (
                                  <div className="space-y-4">
                                    <div className="grid grid-cols-1 md:grid-cols-4 gap-4 p-4 bg-muted/50 rounded-lg">
                                      <div className="text-center">
                                        <div className="text-2xl font-bold text-blue-600">
                                          {examData.result.score}
                                        </div>
                                        <p className="text-sm text-muted-foreground">
                                          Score
                                        </p>
                                      </div>
                                      <div className="text-center">
                                        <div className="text-2xl font-bold">
                                          {examData.result.totalScore}
                                        </div>
                                        <p className="text-sm text-muted-foreground">
                                          Total
                                        </p>
                                      </div>
                                      <div className="text-center">
                                        <div className="text-2xl font-bold text-green-600">
                                          {examData.result.percentage}%
                                        </div>
                                        <p className="text-sm text-muted-foreground">
                                          Percentage
                                        </p>
                                      </div>
                                      <div className="text-center">
                                        <div className="text-2xl font-bold text-purple-600">
                                          {Math.floor(
                                            (new Date(examData.result.endTime) -
                                              new Date(
                                                examData.result.startTime
                                              )) /
                                              60000
                                          )}
                                        </div>
                                        <p className="text-sm text-muted-foreground">
                                          Minutes
                                        </p>
                                      </div>
                                    </div>
                                    <div className="space-y-3">
                                      <h4 className="font-semibold text-lg">
                                        Question-wise Analysis
                                      </h4>
                                      <div className="space-y-3">
                                        {examData.result.answers.map(
                                          (answer, qIndex) => (
                                            <Card key={qIndex} className="p-4">
                                              <div className="space-y-3">
                                                <div className="flex items-start justify-between">
                                                  <div className="flex-1">
                                                    <div className="flex items-center gap-2 mb-2">
                                                      <span className="text-sm font-medium text-muted-foreground">
                                                        Q{qIndex + 1}:
                                                      </span>
                                                      {getAnswerStatusIcon(
                                                        answer.isCorrect,
                                                        answer.selectedAnswer
                                                      )}
                                                    </div>
                                                    <p className="text-sm font-medium mb-2">
                                                      {answer.text}
                                                    </p>
                                                  </div>
                                                </div>
                                                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                                                  <div>
                                                    <Label className="text-xs font-medium text-muted-foreground">
                                                      Student Answer:
                                                    </Label>
                                                    <p
                                                      className={`font-medium ${
                                                        answer.selectedAnswer ===
                                                        "Not answered"
                                                          ? "text-gray-500"
                                                          : answer.isCorrect
                                                          ? "text-green-600"
                                                          : "text-red-600"
                                                      }`}
                                                    >
                                                      {answer.selectedAnswer}
                                                    </p>
                                                  </div>
                                                  {answer.correctAnswer && (
                                                    <div>
                                                      <Label className="text-xs font-medium text-muted-foreground">
                                                        Correct Answer:
                                                      </Label>
                                                      <p className="font-medium text-green-600">
                                                        {answer.correctAnswer}
                                                      </p>
                                                    </div>
                                                  )}
                                                </div>
                                                <div className="flex justify-end">
                                                  {answer.selectedAnswer ===
                                                  "Not answered" ? (
                                                    <Badge
                                                      variant="secondary"
                                                      className="bg-gray-100 text-gray-600"
                                                    >
                                                      Not Answered
                                                    </Badge>
                                                  ) : answer.isCorrect ? (
                                                    <Badge
                                                      variant="success"
                                                      className="bg-green-100 text-green-800"
                                                    >
                                                      Correct
                                                    </Badge>
                                                  ) : (
                                                    <Badge
                                                      variant="destructive"
                                                      className="bg-red-100 text-red-800"
                                                    >
                                                      Incorrect
                                                    </Badge>
                                                  )}
                                                </div>
                                              </div>
                                            </Card>
                                          )
                                        )}
                                      </div>
                                    </div>
                                  </div>
                                ) : (
                                  <div className="text-center py-8 text-muted-foreground">
                                    <Clock className="h-12 w-12 mx-auto mb-4 text-muted-foreground" />
                                    <p className="text-lg font-medium">
                                      Exam Scheduled
                                    </p>
                                    <p className="text-sm">
                                      Student hasn't attempted this exam yet
                                    </p>
                                  </div>
                                )}
                              </CardContent>
                            </Card>
                          ))}
                        </div>
                      ) : (
                        <div className="text-center py-8 text-muted-foreground">
                          <p className="text-lg font-medium mb-2">
                            No Exam History
                          </p>
                          <p className="text-sm">
                            This student hasn't been assigned any exams yet
                          </p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
                <TabsContent value="classrooms" className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">
                        Assigned Classrooms
                      </CardTitle>
                      <CardDescription>
                        Videos and learning materials accessible to this student
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {selectedStudentDetail.classrooms &&
                      selectedStudentDetail.classrooms.length > 0 ? (
                        <div className="space-y-4">
                          {selectedStudentDetail.classrooms.map(
                            (classroom, index) => (
                              <Card
                                key={index}
                                className="border-l-4 border-l-green-500"
                              >
                                <CardHeader>
                                  <div className="flex justify-between items-start">
                                    <div>
                                      <CardTitle className="text-base">
                                        {classroom.name}
                                      </CardTitle>
                                      <CardDescription>
                                        {classroom.department?.name ||
                                          "General"}{" "}
                                        - {classroom.batch?.year}
                                      </CardDescription>
                                    </div>
                                    <Badge variant="outline">
                                      {classroom.videos?.length || 0} Videos
                                    </Badge>
                                  </div>
                                </CardHeader>
                                <CardContent>
                                  {classroom.videos &&
                                  classroom.videos.length > 0 ? (
                                    <div className="space-y-2">
                                      <h5 className="font-medium text-sm">
                                        Available Videos:
                                      </h5>
                                      <div className="space-y-2">
                                        {classroom.videos.map(
                                          (video, vIndex) => (
                                            <div
                                              key={vIndex}
                                              className="flex items-center justify-between p-2 bg-muted/50 rounded"
                                            >
                                              <div>
                                                <p className="text-sm font-medium">
                                                  {video.title}
                                                </p>
                                                <p className="text-xs text-muted-foreground">
                                                  Uploaded:{" "}
                                                  {new Date(
                                                    video.uploadedAt
                                                  ).toLocaleDateString()}
                                                </p>
                                              </div>
                                              <Badge
                                                variant={
                                                  video.status === "active"
                                                    ? "success"
                                                    : "secondary"
                                                }
                                              >
                                                {video.status}
                                              </Badge>
                                            </div>
                                          )
                                        )}
                                      </div>
                                    </div>
                                  ) : (
                                    <p className="text-sm text-muted-foreground">
                                      No videos available
                                    </p>
                                  )}
                                </CardContent>
                              </Card>
                            )
                          )}
                        </div>
                      ) : (
                        <div className="text-center py-8 text-muted-foreground">
                          <p className="text-lg font-medium mb-2">
                            No Classrooms Assigned
                          </p>
                          <p className="text-sm">
                            This student hasn't been assigned to any classrooms
                            yet
                          </p>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                </TabsContent>
                <TabsContent value="activity" className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">
                        Student Activity
                      </CardTitle>
                      <CardDescription>
                        Recent activities and engagement history
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        {selectedStudentDetail.enquiries &&
                          selectedStudentDetail.enquiries.length > 0 && (
                            <div>
                              <h5 className="font-medium text-sm mb-2">
                                Enquiries
                              </h5>
                              <Badge variant="outline">
                                {selectedStudentDetail.enquiries.length} Total
                                Enquiries
                              </Badge>
                            </div>
                          )}
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                          <div>
                            <Label className="text-sm font-medium text-muted-foreground">
                              Account Created
                            </Label>
                            <p className="text-sm">
                              {new Date(
                                selectedStudentDetail.createdAt
                              ).toLocaleDateString("en-US", {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </p>
                          </div>
                          <div>
                            <Label className="text-sm font-medium text-muted-foreground">
                              Last Updated
                            </Label>
                            <p className="text-sm">
                              {new Date(
                                selectedStudentDetail.updatedAt
                              ).toLocaleDateString("en-US", {
                                year: "numeric",
                                month: "long",
                                day: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                              })}
                            </p>
                          </div>
                          <div>
                            <Label className="text-sm font-medium text-muted-foreground">
                              Terms Accepted
                            </Label>
                            <p className="text-sm">
                              {selectedStudentDetail.termsAndConditions ? (
                                <Badge variant="success">Yes</Badge>
                              ) : (
                                <Badge variant="destructive">No</Badge>
                              )}
                            </p>
                          </div>
                          <div>
                            <Label className="text-sm font-medium text-muted-foreground">
                              Total Exams
                            </Label>
                            <p className="text-sm">
                              <Badge variant="outline">
                                {selectedStudentDetail.exams?.length || 0} Exams
                              </Badge>
                            </p>
                          </div>
                        </div>
                        {examResults.length > 0 && (
                          <div className="mt-6">
                            <h5 className="font-medium text-sm mb-3">
                              Exam Performance Summary
                            </h5>
                            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                              <Card className="p-3">
                                <div className="text-center">
                                  <div className="text-lg font-bold text-blue-600">
                                    {examResults.filter((e) => e.result).length}
                                  </div>
                                  <p className="text-xs text-muted-foreground">
                                    Completed
                                  </p>
                                </div>
                              </Card>
                              <Card className="p-3">
                                <div className="text-center">
                                  <div className="text-lg font-bold text-yellow-600">
                                    {
                                      examResults.filter((e) => !e.result)
                                        .length
                                    }
                                  </div>
                                  <p className="text-xs text-muted-foreground">
                                    Pending
                                  </p>
                                </div>
                              </Card>
                              <Card className="p-3">
                                <div className="text-center">
                                  <div className="text-lg font-bold text-green-600">
                                    {examResults.filter((e) => e.result)
                                      .length > 0
                                      ? Math.round(
                                          examResults
                                            .filter((e) => e.result)
                                            .reduce(
                                              (acc, e) =>
                                                acc +
                                                parseFloat(e.result.percentage),
                                              0
                                            ) /
                                            examResults.filter((e) => e.result)
                                              .length
                                        )
                                      : 0}
                                    %
                                  </div>
                                  <p className="text-xs text-muted-foreground">
                                    Avg Score
                                  </p>
                                </div>
                              </Card>
                            </div>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
                <TabsContent value="payments" className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Payment History</CardTitle>
                      <CardDescription>
                        Track all payments made by the student
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      <div className="space-y-4">
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 p-4 bg-muted/50 rounded-lg">
                          <div>
                            <Label className="text-sm font-medium text-muted-foreground">
                              Total Fee
                            </Label>
                            <p className="text-sm font-medium">
                              {selectedStudentDetail.fee || 0}
                            </p>
                          </div>
                          <div>
                            <Label className="text-sm font-medium text-muted-foreground">
                              Discount
                            </Label>
                            <p className="text-sm font-medium text-green-600">
                              {selectedStudentDetail.discount || 0}
                            </p>
                          </div>
                          <div>
                            <Label className="text-sm font-medium text-muted-foreground">
                              Net Amount
                            </Label>
                            <p className="text-sm font-medium">
                              {(selectedStudentDetail.fee || 0) -
                                (selectedStudentDetail.discount || 0)}
                            </p>
                          </div>
                          <div>
                            <Label className="text-sm font-medium text-muted-foreground">
                              Total Paid
                            </Label>
                            <p className="text-sm font-medium text-green-600">
                              {selectedStudentDetail.paid || 0}
                            </p>
                          </div>
                          <div>
                            <Label className="text-sm font-medium text-muted-foreground">
                              Pending
                            </Label>
                            <p className="text-sm font-medium text-red-600">
                              {Math.max(
                                0,
                                (selectedStudentDetail.fee || 0) -
                                  (selectedStudentDetail.discount || 0) -
                                  (selectedStudentDetail.paid || 0)
                              ).toFixed(2)}
                            </p>
                          </div>
                          <div>
                            <Label className="text-sm font-medium text-muted-foreground">
                              Status
                            </Label>
                            <p className="text-sm">
                              {selectedStudentDetail.isFullPaid ? (
                                <Badge variant="success">Fully Paid</Badge>
                              ) : (
                                <Badge variant="destructive">Pending</Badge>
                              )}
                            </p>
                          </div>
                        </div>
                        {selectedStudentDetail.paymentDetails?.paymentHistory
                          ?.length > 0 ? (
                          <div>
                            <h4 className="font-semibold text-lg mb-3">
                              Payment Records
                            </h4>
                            <Table>
                              <TableHeader>
                                <TableRow>
                                  <TableHead>Amount</TableHead>
                                  <TableHead>Date</TableHead>
                                </TableRow>
                              </TableHeader>
                              <TableBody>
                                {selectedStudentDetail.paymentDetails.paymentHistory.map(
                                  (payment, index) => (
                                    <TableRow key={index}>
                                      <TableCell className="font-medium text-green-600">
                                        {payment.amount}
                                      </TableCell>
                                      <TableCell>
                                        {new Date(
                                          payment.paidDate
                                        ).toLocaleDateString()}
                                      </TableCell>
                                    </TableRow>
                                  )
                                )}
                              </TableBody>
                            </Table>
                          </div>
                        ) : (
                          <div className="text-center py-8 text-muted-foreground">
                            <p className="text-lg font-medium mb-2">
                              No Payments Recorded
                            </p>
                            <p className="text-sm">
                              No payments have been made yet.
                            </p>
                          </div>
                        )}
                      </div>
                    </CardContent>
                  </Card>
                </TabsContent>
              </Tabs>
            ) : (
              <div className="text-center py-8">
                <p>Failed to load student details</p>
              </div>
            )}
          </DialogContent>
        </Dialog>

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
                    onValueChange={(value) =>
                      handleSelectChange("department", value)
                    }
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
                    onValueChange={(value) =>
                      handleSelectChange("batch", value)
                    }
                    required
                    disabled={filteredBatches.length === 0}
                  >
                    <SelectTrigger>
                      <SelectValue
                        placeholder={
                          filteredBatches.length === 0
                            ? "No Batches Available"
                            : "Select Batch"
                        }
                      />
                    </SelectTrigger>
                    <SelectContent>
                      {filteredBatches.map((batch) => (
                        <SelectItem key={batch._id} value={batch._id}>
                          {batch.year} -{" "}
                          {typeof batch.department === "string"
                            ? getDepartmentName(batch.department)
                            : batch?.department?.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="fee">Total Fee</Label>
                  <Input
                    id="fee"
                    name="fee"
                    type="number"
                    value={formData.fee}
                    onChange={handleInputChange}
                    placeholder="0"
                    min="0"
                    step="0.01"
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
                    min="0"
                    step="0.01"
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="paid">Initial Payment</Label>
                  <Input
                    id="paid"
                    name="paid"
                    type="number"
                    value={formData.paid}
                    onChange={handleInputChange}
                    placeholder="0"
                    min="0"
                    step="0.01"
                  />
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
                    "Create Student"
                  )}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
          <DialogContent className="max-w-2xl">
            <DialogHeader>
              <DialogTitle>Edit Student</DialogTitle>
              <DialogDescription>
                Update the student's information and payment details
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handleEditSubmit}>
              <div className="space-y-4 py-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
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
                      onValueChange={(value) =>
                        handleSelectChange("department", value)
                      }
                      required
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="Select Department" />
                      </SelectTrigger>
                      <SelectContent>
                        {departments.map((department) => (
                          <SelectItem
                            key={department._id}
                            value={department._id}
                          >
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
                      onValueChange={(value) =>
                        handleSelectChange("batch", value)
                      }
                      required
                      disabled={filteredBatches.length === 0}
                    >
                      <SelectTrigger>
                        <SelectValue
                          placeholder={
                            filteredBatches.length === 0
                              ? "No Batches Available"
                              : "Select Batch"
                          }
                        />
                      </SelectTrigger>
                      <SelectContent>
                        {filteredBatches.map((batch) => (
                          <SelectItem key={batch._id} value={batch._id}>
                            {batch.year} -{" "}
                            {typeof batch.department === "string"
                              ? getDepartmentName(batch.department)
                              : batch?.department?.name}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="border-t pt-4">
                  <h3 className="text-lg font-medium mb-4">
                    Fee & Payment Details
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="fee">Total Fee</Label>
                      <Input
                        id="fee"
                        name="fee"
                        type="number"
                        value={formData.fee}
                        onChange={handleInputChange}
                        placeholder="0"
                        min="0"
                        step="0.01"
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
                        min="0"
                        step="0.01"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="paid">Total Paid</Label>
                      <Input
                        id="paid"
                        name="paid"
                        type="number"
                        value={formData.paid}
                        onChange={handleInputChange}
                        placeholder="0"
                        min="0"
                        step="0.01"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label className="text-sm font-medium text-muted-foreground">
                        Payment Status
                      </Label>
                      <div className="flex items-center space-x-2 mt-2">
                        {(() => {
                          const netFee =
                            (parseFloat(formData.fee) || 0) -
                            (parseFloat(formData.discount) || 0);
                          const paidAmount = parseFloat(formData.paid) || 0;
                          const isFullPaid = paidAmount >= netFee;
                          return isFullPaid ? (
                            <Badge
                              variant="success"
                              className="bg-green-100 text-green-800"
                            >
                              <CheckCircle className="h-3 w-3 mr-1" />
                              Fully Paid
                            </Badge>
                          ) : (
                            <Badge
                              variant="destructive"
                              className="bg-red-100 text-red-800"
                            >
                              <XCircle className="h-3 w-3 mr-2" />
                              Pending
                            </Badge>
                          );
                        })()}
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 p-4 bg-muted/50 rounded-lg">
                    <h4 className="font-medium mb-2">Payment Summary</h4>
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                      <div>
                        <span className="text-muted-foreground">
                          Total Fee:
                        </span>
                        <p className="font-medium">
                          {parseFloat(formData.fee) || 0}
                        </p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Discount:</span>
                        <p className="font-medium text-green-600">
                          -{parseFloat(formData.discount) || 0}
                        </p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">
                          Net Amount:
                        </span>
                        <p className="font-medium">
                          {(
                            (parseFloat(formData.fee) || 0) -
                            (parseFloat(formData.discount) || 0)
                          ).toFixed(2)}
                        </p>
                      </div>
                      <div>
                        <span className="text-muted-foreground">Pending:</span>
                        <p className="font-medium text-red-600">
                          {Math.max(
                            0,
                            (parseFloat(formData.fee) || 0) -
                              (parseFloat(formData.discount) || 0) -
                              (parseFloat(formData.paid) || 0)
                          ).toFixed(2)}
                        </p>
                      </div>
                    </div>
                  </div>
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
                    "Update Student"
                  )}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>

        <Dialog
          open={isPaymentDialogOpen}
          onOpenChange={setIsPaymentDialogOpen}
        >
          <DialogContent>
            <DialogHeader>
              <DialogTitle>Record Payment</DialogTitle>
              <DialogDescription>
                Add a payment for {selectedStudent?.name || "the student"}
              </DialogDescription>
            </DialogHeader>
            <form onSubmit={handlePaymentSubmit}>
              <div className="space-y-4 py-4">
                <div className="space-y-2">
                  <Label htmlFor="amount">Payment Amount</Label>
                  <Input
                    id="amount"
                    name="amount"
                    type="number"
                    value={paymentFormData.amount}
                    onChange={handlePaymentInputChange}
                    placeholder="Enter amount"
                    min="0.01"
                    step="0.01"
                    required
                    onInvalid={(e) =>
                      e.target.setCustomValidity(
                        "Please enter a valid amount greater than 0"
                      )
                    }
                    onInput={(e) => e.target.setCustomValidity("")}
                  />
                </div>
              </div>
              <DialogFooter>
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => setIsPaymentDialogOpen(false)}
                  disabled={isSubmitting}
                >
                  Cancel
                </Button>
                <Button type="submit" disabled={isSubmitting}>
                  {isSubmitting ? (
                    <>
                      <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                      Recording...
                    </>
                  ) : (
                    "Record Payment"
                  )}
                </Button>
              </DialogFooter>
            </form>
          </DialogContent>
        </Dialog>
      </div>
    </MainLayout>
  );
};

export default Students;
