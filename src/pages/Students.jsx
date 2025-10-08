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
  AlertCircle,
  Grid,
  List,
  Play,
  UserPlus,
  Users,
  Wallet,
  FileText,
  School,
  GraduationCap,
  BarChart3,
  Calendar,
  Mail,
  Phone,
  ChevronDown,
  Download,
  MoreHorizontal,
  RefreshCw,
  Trash2,
  ArrowUpDown,
  ChevronRight,
  ChevronLeft,
  BookOpen,
  Video
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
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
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Progress } from "@/components/ui/progress";
import { Separator } from "@/components/ui/separator";
import { ScrollArea } from "@/components/ui/scroll-area";
import { cn } from "@/lib/utils";
import { Checkbox } from "@/components/ui/checkbox";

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
    preSchooling: false,
  });
  const [paymentFormData, setPaymentFormData] = useState({
    amount: "",
    userId: "",
  });
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [isDetailDialogOpen, setIsDetailDialogOpen] = useState(false);
  const [selectedStudentDetail, setSelectedStudentDetail] = useState(null);
  const [isLoadingDetail, setIsDetailLoading] = useState(false);
  const [examResults, setExamResults] = useState([]);
  const [isLoadingExamResults, setIsLoadingExamResults] = useState(false);
  const [activeTab, setActiveTab] = useState("students");
  const [sortConfig, setSortConfig] = useState({ key: 'name', direction: 'asc' });
  const [viewMode, setViewMode] = useState("table"); // table, cards, compact
  const [isExportingData, setIsExportingData] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [itemsPerPage, setItemsPerPage] = useState(10);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [studentToDelete, setStudentToDelete] = useState(null);
  const [isDeletingStudent, setIsDeletingStudent] = useState(false);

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

  // Sort students based on current sort configuration
  const sortedStudents = useMemo(() => {
    if (!sortConfig.key) return filteredStudents;
    
    return [...filteredStudents].sort((a, b) => {
      // Handle nested properties like department.name
      const aValue = sortConfig.key.includes('.') 
        ? sortConfig.key.split('.').reduce((obj, key) => obj?.[key], a) 
        : a[sortConfig.key];
      const bValue = sortConfig.key.includes('.')
        ? sortConfig.key.split('.').reduce((obj, key) => obj?.[key], b)
        : b[sortConfig.key];
      
      // Handle numeric values
      if (typeof aValue === 'number' && typeof bValue === 'number') {
        return sortConfig.direction === 'asc' ? aValue - bValue : bValue - aValue;
      }
      
      // Handle string values
      const aString = String(aValue || '').toLowerCase();
      const bString = String(bValue || '').toLowerCase();
      
      return sortConfig.direction === 'asc' 
        ? aString.localeCompare(bString)
        : bString.localeCompare(aString);
    });
  }, [filteredStudents, sortConfig]);

  const totalPages = Math.ceil(sortedStudents.length / itemsPerPage);
  const paginatedStudents = useMemo(() => {
    const startIndex = (currentPage - 1) * itemsPerPage;
    const endIndex = startIndex + itemsPerPage;
    return sortedStudents.slice(startIndex, endIndex);
  }, [sortedStudents, currentPage, itemsPerPage]);

  // Calculate payment statistics
  const paymentStats = useMemo(() => {
    if (!students.length) return {
      totalStudents: 0,
      totalFee: 0,
      totalDiscount: 0,
      totalPaid: 0,
      totalPending: 0,
      fullyPaidCount: 0,
      partiallyPaidCount: 0,
      unpaidCount: 0,
      collectionRate: 0
    };

    const stats = students.reduce((acc, student) => {
      const fee = student.fee || 0;
      const discount = student.discount || 0;
      const paid = student.paid || 0;
      const netFee = fee - discount;
      const pending = Math.max(0, netFee - paid);
      
      acc.totalFee += fee;
      acc.totalDiscount += discount;
      acc.totalPaid += paid;
      acc.totalPending += pending;
      
      if (paid >= netFee) {
        acc.fullyPaidCount++;
      } else if (paid > 0) {
        acc.partiallyPaidCount++;
      } else {
        acc.unpaidCount++;
      }
      
      return acc;
    }, {
      totalStudents: students.length,
      totalFee: 0,
      totalDiscount: 0,
      totalPaid: 0,
      totalPending: 0,
      fullyPaidCount: 0,
      partiallyPaidCount: 0,
      unpaidCount: 0
    });
    
    const totalNetFee = stats.totalFee - stats.totalDiscount;
    stats.collectionRate = totalNetFee > 0 
      ? Math.round((stats.totalPaid / totalNetFee) * 100) 
      : 0;
      
    return stats;
  }, [students]);

  useEffect(() => {
    fetchData();
  }, []);

  useEffect(() => {
    setCurrentPage(1);
  }, [sortConfig]);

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
    setCurrentPage(1);
    if (selectedBatchId === "all") {
      fetchAllStudents();
      fetchBatchPayments("all");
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
    setCurrentPage(1);
    if (!searchTerm.trim()) {
      setFilteredStudents(students);
    } else {
      const filtered = students.filter(
        (student) =>
          student.name?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          student.email?.toLowerCase().includes(searchTerm.toLowerCase()) ||
          (student.phone && student.phone.includes(searchTerm)) ||
          (student.batch?.year && student.batch.year.toString().includes(searchTerm)) ||
          (student.department?.name && student.department.name.toLowerCase().includes(searchTerm.toLowerCase()))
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
        data = await studentService.getBatchPaymentsByBatchId(batchId);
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
    setIsDetailLoading(true);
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
      setIsDetailLoading(false);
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
      preSchooling: false,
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
        preSchooling: studentData.preSchooling || false, // Include preSchooling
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

  const handleDeleteStudent = (student) => {
    setStudentToDelete(student);
    setDeleteDialogOpen(true);
  };

  const confirmDeleteStudent = async () => {
    if (!studentToDelete) return;

    try {
      setIsDeletingStudent(true);
      await studentService.deleteStudent(studentToDelete._id);
      
      // Remove student from local state
      setStudents(prev => prev.filter(s => s._id !== studentToDelete._id));
      setFilteredStudents(prev => prev.filter(s => s._id !== studentToDelete._id));
      
      toast({
        title: "Success",
        description: `Student ${studentToDelete.name} has been deleted successfully.`,
      });
      
      setDeleteDialogOpen(false);
      setStudentToDelete(null);
    } catch (error) {
      console.error("Failed to delete student:", error);
      toast({
        title: "Error",
        description: error.response?.data?.message || "Failed to delete student. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsDeletingStudent(false);
    }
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
    setSelectedBatchId("all");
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
        preSchooling: formData.preSchooling,
      });
      toast({
        title: "Success",
        description: "Student created successfully!",
      });
      setIsAddDialogOpen(false);
      if (selectedBatchId === formData.batch) {
        fetchStudentsByBatch(selectedBatchId);
      } else {
        fetchAllStudents();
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
        preSchooling: formData.preSchooling,
      };
      await studentService.updateProfile(selectedStudent._id, updateData);
      toast({
        title: "Success",
        description: "Student updated successfully!",
      });
      setIsEditDialogOpen(false);
      if (selectedBatchId === "all") {
        fetchAllStudents();
        fetchBatchPayments("all");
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
      
      if (selectedBatchId === "all") {
        fetchAllStudents();
      } else if (selectedBatchId) {
        fetchStudentsByBatch(selectedBatchId);
      }
      
      if (selectedStudentDetail && selectedStudentDetail.userId === paymentFormData.userId) {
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

  const handleSort = (key) => {
    setSortConfig(prevConfig => ({
      key,
      direction: prevConfig.key === key && prevConfig.direction === 'asc' ? 'desc' : 'asc'
    }));
  };

  const exportStudentData = () => {
    setIsExportingData(true);
    try {
      // Create CSV content
      const headers = ['Name', 'Email', 'Phone', 'Department', 'Batch', 'Fee', 'Discount', 'Paid', 'Pending', 'Status'];
      const csvRows = [headers];
      
      sortedStudents.forEach(student => {
        const pending = Math.max(
          0,
          (student.fee || 0) - (student.discount || 0) - (student.paid || 0)
        ).toFixed(2);
        
        const row = [
          student.name,
          student.email,
          student.phone || 'N/A',
          student.department?.name || 'N/A',
          student.batch?.year || 'N/A',
          student.fee || 0,
          student.discount || 0,
          student.paid || 0,
          pending,
          student.isFullPaid ? 'Paid' : 'Pending'
        ];
        
        csvRows.push(row);
      });
      
      // Convert to CSV string
      const csvContent = csvRows.map(row => row.join(',')).join('\n');
      
      // Create and download file
      const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.setAttribute('href', url);
      link.setAttribute('download', `students_export_${new Date().toISOString().slice(0,10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      
      toast({
        title: "Export Successful",
        description: `Exported ${sortedStudents.length} student records`,
      });
    } catch (error) {
      console.error("Failed to export data:", error);
      toast({
        title: "Export Failed",
        description: "Could not export student data",
        variant: "destructive",
      });
    } finally {
      setIsExportingData(false);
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

  const getInitials = (name) => {
    if (!name) return "ST";
    return name
      .split(" ")
      .map(part => part[0])
      .join("")
      .toUpperCase()
      .substring(0, 2);
  };

  const getPaymentStatusColor = (student) => {
    const netFee = (student.fee || 0) - (student.discount || 0);
    const paid = student.paid || 0;
    
    if (paid >= netFee) return "bg-green-500"; // Fully paid
    if (paid > 0) return "bg-yellow-500"; // Partially paid
    return "bg-red-500"; // Unpaid
  };

  const renderTable = () => (
    <div className="border rounded-lg overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow>
            <TableHead className="w-[50px]"><Checkbox /></TableHead>
            <TableHead className="min-w-[250px]">
              <Button variant="ghost" size="sm" onClick={() => requestSort('name')}>
                Student
                {sortConfig.key === 'name' && <ArrowUpDown className="h-4 w-4 ml-2" />}
              </Button>
            </TableHead>
            <TableHead>
              <Button variant="ghost" size="sm" onClick={() => requestSort('batch.year')}>
                Batch
                {sortConfig.key === 'batch.year' && <ArrowUpDown className="h-4 w-4 ml-2" />}
              </Button>
            </TableHead>
            <TableHead>
              <Button variant="ghost" size="sm" onClick={() => requestSort('fee')}>
                Fee
                {sortConfig.key === 'fee' && <ArrowUpDown className="h-4 w-4 ml-2" />}
              </Button>
            </TableHead>
            <TableHead>
              <Button variant="ghost" size="sm" onClick={() => requestSort('paid')}>
                Paid
                {sortConfig.key === 'paid' && <ArrowUpDown className="h-4 w-4 ml-2" />}
              </Button>
            </TableHead>
            <TableHead>
              <Button variant="ghost" size="sm" onClick={() => requestSort('pending')}>
                Pending
                {sortConfig.key === 'pending' && <ArrowUpDown className="h-4 w-4 ml-2" />}
              </Button>
            </TableHead>
            <TableHead>Progress</TableHead>
            <TableHead className="text-right">Actions</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {isLoading ? (
            [...Array(itemsPerPage)].map((_, i) => (
              <TableRow key={i}>
                <TableCell><Checkbox disabled /></TableCell>
                <TableCell><div className="flex items-center gap-2"><div className="h-10 w-10 bg-gray-200 rounded-full animate-pulse"></div><div><div className="h-4 w-24 bg-gray-200 rounded animate-pulse"></div><div className="h-3 w-32 bg-gray-200 rounded animate-pulse mt-1"></div></div></div></TableCell>
                <TableCell><div className="h-4 w-20 bg-gray-200 rounded animate-pulse"></div></TableCell>
                <TableCell><div className="h-4 w-20 bg-gray-200 rounded animate-pulse"></div></TableCell>
                <TableCell><div className="h-4 w-16 bg-gray-200 rounded animate-pulse"></div></TableCell>
                <TableCell><div className="h-4 w-24 bg-gray-200 rounded animate-pulse"></div></TableCell>
                <TableCell><div className="h-4 w-24 bg-gray-200 rounded animate-pulse"></div></TableCell>
                <TableCell><div className="h-8 w-24 bg-gray-200 rounded animate-pulse"></div></TableCell>
              </TableRow>
            ))
          ) : paginatedStudents.length === 0 ? (
            <TableRow>
              <TableCell colSpan={8} className="h-24 text-center">
                {searchTerm
                  ? "No students found matching your search"
                  : "No students found for the selected filters"}
              </TableCell>
            </TableRow>
          ) : (
            paginatedStudents.map((student) => {
              const pendingAmount = Math.max(
                0,
                (student.fee || 0) - (student.discount || 0) - (student.paid || 0)
              );
              const netFee = (student.fee || 0) - (student.discount || 0);
              const paymentProgress = netFee > 0 ? Math.min(100, ((student.paid || 0) / netFee) * 100) : 100;

              return (
                <TableRow key={student._id} className="hover:bg-muted/50">
                  <TableCell>
                    <Checkbox />
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10">
  <AvatarImage src={student.profilePhotoUrl} />
  <AvatarFallback className={cn("text-white", getPaymentStatusColor(student))}>
    {getInitials(student.name)}
  </AvatarFallback>
</Avatar>
                      <div>
                        <div className="font-medium">{student.name}</div>
                        <div className="text-xs text-muted-foreground">{student.email}</div>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-medium">{student.batch?.year || "N/A"}</span>
                      <span className="text-xs text-muted-foreground">{student.department?.name || "N/A"}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex flex-col">
                      <span className="font-medium">₹{student.fee || 0}</span>
                      {student.discount > 0 && (
                        <span className="text-xs text-green-600">(-₹{student.discount})</span>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-green-600 font-medium">₹{student.paid || 0}</TableCell>
                  <TableCell className="text-red-600 font-medium">₹{pendingAmount.toFixed(2)}</TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Progress value={paymentProgress} className="h-2 w-20" />
                      <span className="text-xs text-muted-foreground">{Math.round(paymentProgress)}%</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center justify-end gap-1">
                      <TooltipProvider>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleOpenDetailDialog(student)}>
                              <Eye className="h-4 w-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>View Details</TooltipContent>
                        </Tooltip>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleOpenEditDialog(student)}>
                              <Edit2 className="h-4 w-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>Edit Student</TooltipContent>
                        </Tooltip>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => handleOpenPaymentDialog(student)}>
                              <Wallet className="h-4 w-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>Record Payment</TooltipContent>
                        </Tooltip>
                        <Tooltip>
                          <TooltipTrigger asChild>
                            <Button 
                              variant="ghost" 
                              size="icon" 
                              className="h-8 w-8 text-red-600 hover:text-red-700 hover:bg-red-50" 
                              onClick={() => handleDeleteStudent(student)}
                            >
                              <Trash2 className="h-4 w-4" />
                            </Button>
                          </TooltipTrigger>
                          <TooltipContent>Delete Student</TooltipContent>
                        </Tooltip>
                      </TooltipProvider>
                    </div>
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );

  const renderCardsList = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
      {isLoading ? (
        [...Array(itemsPerPage)].map((_, i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader><div className="h-6 w-3/4 bg-gray-200 rounded"></div></CardHeader>
            <CardContent className="space-y-3">
              <div className="h-4 w-full bg-gray-200 rounded"></div>
              <div className="h-4 w-5/6 bg-gray-200 rounded"></div>
              <div className="h-4 w-full bg-gray-200 rounded"></div>
            </CardContent>
          </Card>
        ))
      ) : paginatedStudents.length === 0 ? (
        <div className="col-span-full text-center py-8 text-muted-foreground">
          {searchTerm
            ? "No students found matching your search"
            : "No students found for the selected filters"}
        </div>
      ) : (
        paginatedStudents.map((student) => {
          const pendingAmount = Math.max(
            0,
            (student.fee || 0) - (student.discount || 0) - (student.paid || 0)
          );
          const netFee = (student.fee || 0) - (student.discount || 0);
          const paymentProgress = netFee > 0 ? Math.min(100, ((student.paid || 0) / netFee) * 100) : 100;

          return (
            <Card key={student._id} className="overflow-hidden hover:shadow-md transition-shadow">
              <CardHeader className="pb-2">
                <div className="flex justify-between items-start">
                  <div className="flex items-center gap-3">
                    <Avatar className="h-10 w-10">
                      <AvatarImage src={student.profilePhotoUrl} />
                      <AvatarFallback className={cn("text-white", getPaymentStatusColor(student))}>
                        {getInitials(student.name)}
                      </AvatarFallback>
                    </Avatar>
                    <div>
                      <CardTitle className="text-base">{student.name}</CardTitle>
                      <CardDescription className="text-xs flex items-center gap-1">
                        <Mail className="h-3 w-3" />
                        {student.email}
                      </CardDescription>
                    </div>
                  </div>
                  {student.isFullPaid ? (
                    <Badge variant="success" className="bg-green-100 text-green-800">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Paid
                    </Badge>
                  ) : student.paid > 0 ? (
                    <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-200">
                      <Clock className="h-3 w-3 mr-1" />
                      Partial
                    </Badge>
                  ) : (
                    <Badge variant="destructive" className="bg-red-100 text-red-800 border-red-200">
                      <XCircle className="h-3 w-3 mr-1" />
                      Unpaid
                    </Badge>
                  )}
                </div>
              </CardHeader>
              <CardContent className="pb-3">
                <div className="grid grid-cols-2 gap-2 text-sm mb-3">
                  <div>
                    <p className="text-xs text-muted-foreground">Batch</p>
                    <p className="font-medium flex items-center">
                      <GraduationCap className="h-3 w-3 mr-1" />
                      {student.batch?.year || "N/A"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Department</p>
                    <p className="font-medium flex items-center">
                      <School className="h-3 w-3 mr-1" />
                      {student.department?.name || "N/A"}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Fee</p>
                    <p className="font-medium flex items-center">
                      <IndianRupee className="h-3 w-3 mr-1" />
                      {student.fee || 0}
                      {student.discount > 0 && (
                        <span className="text-xs text-green-600 ml-1">
                          (-{student.discount})
                        </span>
                      )}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-muted-foreground">Paid</p>
                    <p className="font-medium flex items-center text-green-600">
                      <IndianRupee className="h-3 w-3 mr-1" />
                      {student.paid || 0}
                    </p>
                  </div>
                </div>
                
                <div className="mb-3">
                  <div className="flex justify-between text-xs mb-1">
                    <span>Payment Progress</span>
                    <span>{Math.round(paymentProgress)}%</span>
                  </div>
                  <Progress value={paymentProgress} className="h-2" />
                </div>
                
                <div className="flex justify-between items-center">
                  {pendingAmount > 0 ? (
                    <div className="text-xs text-red-600 flex items-center">
                      <AlertCircle className="h-3 w-3 mr-1" />
                      <span>Pending: ₹{pendingAmount.toFixed(2)}</span>
                    </div>
                  ) : (
                    <div className="text-xs text-green-600 flex items-center">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      <span>Fully Paid</span>
                    </div>
                  )}
                  
                  <div className="flex gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleOpenDetailDialog(student)}
                      className="h-7 w-7 rounded-full text-blue-600"
                    >
                      <Eye className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleOpenEditDialog(student)}
                      className="h-7 w-7 rounded-full text-primary-600"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                    </Button>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleOpenPaymentDialog(student)}
                      className="h-7 w-7 rounded-full text-green-600"
                    >
                      <Wallet className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                </div>
              </CardContent>
              <CardFooter className="flex items-center justify-between border-t pt-4">
                <div className="flex items-center gap-4">
                  <div className="text-sm text-muted-foreground">
                    Showing{" "}
                    <strong>
                      {paginatedStudents.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0}-
                      {Math.min(currentPage * itemsPerPage, sortedStudents.length)}
                    </strong>{" "}
                    of <strong>{sortedStudents.length}</strong> students.
                  </div>
                  <Select onValueChange={(value) => {
                    setItemsPerPage(Number(value));
                    setCurrentPage(1);
                  }} defaultValue={itemsPerPage.toString()}>
                    <SelectTrigger className="w-[120px] h-8">
                      <SelectValue placeholder="Rows per page" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="10">10 / page</SelectItem>
                      <SelectItem value="20">20 / page</SelectItem>
                      <SelectItem value="50">50 / page</SelectItem>
                      <SelectItem value="100">100 / page</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="flex items-center space-x-2">
                  <span className="text-sm text-muted-foreground">
                    Page {currentPage} of {totalPages}
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(currentPage - 1)}
                    disabled={currentPage === 1}
                  >
                    <ChevronLeft className="h-4 w-4" />
                    <span className="sr-only">Previous</span>
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setCurrentPage(currentPage + 1)}
                    disabled={currentPage >= totalPages}
                  >
                    <span className="sr-only">Next</span>
                    <ChevronRight className="h-4 w-4" />
                  </Button>
                </div>
              </CardFooter>
            </Card>
          );
        })
      )}
    </div>
  );

  const renderCompactList = () => (
    <div className="space-y-2">
      {isLoading ? (
        [...Array(itemsPerPage)].map((_, i) => (
          <div key={i} className="flex items-center justify-between p-3 border rounded-lg animate-pulse">
            <div className="flex items-center gap-3">
              <div className="w-2 h-10 rounded-full bg-gray-200"></div>
              <div>
                <div className="h-4 w-24 bg-gray-200 rounded"></div>
                <div className="h-3 w-32 bg-gray-200 rounded mt-1"></div>
              </div>
            </div>
            <div className="h-4 w-16 bg-gray-200 rounded"></div>
          </div>
        ))
      ) : paginatedStudents.length === 0 ? (
        <div className="text-center py-8 text-muted-foreground">
          {searchTerm
            ? "No students found matching your search"
            : "No students found for the selected filters"}
        </div>
      ) : (
        paginatedStudents.map((student) => {
          const pendingAmount = Math.max(
            0,
            (student.fee || 0) - (student.discount || 0) - (student.paid || 0)
          );
          const netFee = (student.fee || 0) - (student.discount || 0);
          const paymentProgress = netFee > 0 ? Math.min(100, ((student.paid || 0) / netFee) * 100) : 100;

          return (
            <div 
              key={student._id} 
              className="flex items-center justify-between p-3 border rounded-lg hover:bg-gray-50 transition-colors cursor-pointer"
              onClick={() => handleOpenDetailDialog(student)}
            >
              <div className="flex items-center gap-3">
                <div className={cn(
                  "w-2 h-10 rounded-full",
                  getPaymentStatusColor(student)
                )} />
                <div>
                  <p className="font-medium">{student.name}</p>
                  <p className="text-xs text-muted-foreground">{student.email}</p>
                </div>
              </div>
              
              <div className="flex items-center gap-4">
                <div className="text-right">
                  <p className="text-sm">{student.batch?.year || "N/A"}</p>
                  <p className="text-xs text-muted-foreground">{student.department?.name || "N/A"}</p>
                </div>
                
                <div className="text-right min-w-[80px]">
                  {student.isFullPaid ? (
                    <Badge variant="success" className="bg-green-100 text-green-800">Paid</Badge>
                  ) : (
                    <div className="flex flex-col items-end">
                      <span className="text-xs text-green-600 flex items-center">
                        <IndianRupee className="h-2.5 w-2.5 mr-0.5" />
                        {student.paid || 0}
                      </span>
                      <span className="text-xs text-red-600 flex items-center">
                        <IndianRupee className="h-2.5 w-2.5 mr-0.5" />
                        {pendingAmount.toFixed(2)}
                      </span>
                    </div>
                  )}
                </div>
                
                <ChevronRight className="h-4 w-4 text-muted-foreground" />
              </div>
            </div>
          );
        })
      )}
      <CardFooter className="flex items-center justify-between border-t pt-4">
        <div className="flex items-center gap-4">
          <div className="text-sm text-muted-foreground">
            Showing{" "}
            <strong>
              {paginatedStudents.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0}-
              {Math.min(currentPage * itemsPerPage, sortedStudents.length)}
            </strong>{" "}
            of <strong>{sortedStudents.length}</strong> students.
          </div>
          <Select onValueChange={(value) => {
            setItemsPerPage(Number(value));
            setCurrentPage(1);
          }} defaultValue={itemsPerPage.toString()}>
            <SelectTrigger className="w-[120px] h-8">
              <SelectValue placeholder="Rows per page" />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="10">10 / page</SelectItem>
              <SelectItem value="20">20 / page</SelectItem>
              <SelectItem value="50">50 / page</SelectItem>
              <SelectItem value="100">100 / page</SelectItem>
            </SelectContent>
          </Select>
        </div>
        <div className="flex items-center space-x-2">
          <span className="text-sm text-muted-foreground">
            Page {currentPage} of {totalPages}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(currentPage - 1)}
            disabled={currentPage === 1}
          >
            <ChevronLeft className="h-4 w-4" />
            <span className="sr-only">Previous</span>
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setCurrentPage(currentPage + 1)}
            disabled={currentPage >= totalPages}
          >
            <span className="sr-only">Next</span>
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </CardFooter>
    </div>
  );

  return (
    <MainLayout requiredRole="admin">
      <div className="container mx-auto">
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4 mb-6">
          <div>
            <h1 className="text-3xl font-heading font-bold flex items-center gap-2">
              <Users className="h-8 w-8 text-primary" />
              Student Management
            </h1>
            <p className="text-muted-foreground mt-1">
              Manage students, track payments, and view performance
            </p>
          </div>
          
          <div className="flex flex-wrap gap-2">
            <Button 
              variant="outline" 
              className="gap-2"
              onClick={exportStudentData}
              disabled={isExportingData || sortedStudents.length === 0}
            >
              {isExportingData ? (
                <Loader2 className="h-4 w-4 animate-spin" />
              ) : (
                <Download className="h-4 w-4" />
              )}
              Export
            </Button>
            
            <Button onClick={handleOpenAddDialog} className="gap-2 bg-primary">
              <UserPlus className="h-4 w-4" />
              Add Student
            </Button>
          </div>
        </div>

        <div className="bg-white rounded-lg border shadow-sm p-4 mb-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-4">
            <div className="space-y-2">
              <Label htmlFor="department-select" className="flex items-center">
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
                        <p>Select a department to filter batches and students</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </Label>
                <Select
                  id="department-select"
                  value={selectedDepartmentId}
                  onValueChange={(value) => {
                    setSelectedDepartmentId(value);
                    setSelectedBatchId("all");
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
                          Select a batch to view students (filtered by department if selected)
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
                        <p>Search students by name, email, phone, batch, or department</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </Label>
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400 h-4 w-4" />
                  <Input
                    id="search"
                    type="text"
                    placeholder="Search students..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                  {searchTerm && (
                    <Button
                      variant="ghost"
                      size="sm"
                      className="absolute right-1 top-1/2 transform -translate-y-1/2 h-7 w-7 p-0"
                      onClick={() => setSearchTerm("")}
                    >
                      <X className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </div>
            </div>
  
            <div className="flex flex-wrap justify-between items-center">
              <div className="flex items-center gap-2">
                {(selectedDepartmentId || selectedBatchId !== "all" || searchTerm) && (
                  <Badge variant="outline" className="text-sm">
                    <Filter className="h-3 w-3 mr-1" />
                    Showing {filteredStudents.length} of {students.length} students
                  </Badge>
                )}
                
                {(selectedDepartmentId || selectedBatchId !== "all" || searchTerm) && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleClearFilters}
                    className="h-7 text-xs text-red-600"
                  >
                    <X className="h-3 w-3 mr-1" />
                    Clear Filters
                  </Button>
                )}
              </div>
              
              <div className="flex items-center gap-2 mt-2 md:mt-0">
                <span className="text-sm text-muted-foreground mr-1">View:</span>
                <div className="flex border rounded-md">
                  <Button
                    variant={viewMode === 'table' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('table')}
                    className="h-8 px-2 rounded-l-md rounded-r-none"
                  >
                    <FileText className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={viewMode === 'cards' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('cards')}
                    className="h-8 px-2 rounded-none"
                  >
                    <Grid className="h-4 w-4" />
                  </Button>
                  <Button
                    variant={viewMode === 'compact' ? 'default' : 'ghost'}
                    size="sm"
                    onClick={() => setViewMode('compact')}
                    className="h-8 px-2 rounded-r-md rounded-l-none"
                  >
                    <List className="h-4 w-4" />
                  </Button>
                </div>
                
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => {
                    if (selectedBatchId === "all") {
                      fetchAllStudents();
                    } else if (selectedBatchId) {
                      fetchStudentsByBatch(selectedBatchId);
                    }
                  }}
                  className="h-8 gap-1"
                  disabled={isLoading}
                >
                  <RefreshCw className={cn("h-3 w-3", isLoading && "animate-spin")} />
                  Refresh
                </Button>
              </div>
            </div>
          </div>
  
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-4">
            <TabsList className="grid w-full grid-cols-2">
              <TabsTrigger value="students" className="flex items-center gap-2">
                <Users className="h-4 w-4" />
                <span>Students List</span>
              </TabsTrigger>
              <TabsTrigger value="payments" className="flex items-center gap-2">
                <Wallet className="h-4 w-4" />
                <span>Payment Summary</span>
              </TabsTrigger>
            </TabsList>
  
            <TabsContent value="students" className="space-y-4">
              {isLoading ? (
                <Card>
                  <CardContent className="flex justify-center items-center py-24">
                    <div className="flex flex-col items-center gap-2">
                      <Loader2 className="h-8 w-8 animate-spin text-primary" />
                      <p className="text-muted-foreground">Loading students...</p>
                    </div>
                  </CardContent>
                </Card>
              ) : !selectedBatchId && !selectedDepartmentId ? (
                <Card>
                  <CardContent className="flex flex-col items-center justify-center py-16">
                    <School className="h-16 w-16 text-muted-foreground/30 mb-4" />
                    <h3 className="text-xl font-medium mb-2">No Selection Made</h3>
                    <p className="text-muted-foreground text-center max-w-md mb-6">
                      Please select a department or batch to view students, or click "All Batches" to see all students.
                    </p>
                    <Button 
                      onClick={() => setSelectedBatchId("all")}
                      className="gap-2"
                    >
                      <Users className="h-4 w-4" />
                      View All Students
                    </Button>
                  </CardContent>
                </Card>
              ) : (
                <Card>
                  <CardHeader className="flex flex-row items-center justify-between pb-4">
                    <div>
                      <CardTitle>Students</CardTitle>
                      <CardDescription>
                        {sortedStudents.length} student{sortedStudents.length !== 1 ? 's' : ''} found
                      </CardDescription>
                    </div>
                  </CardHeader>
                  <CardContent className="p-0">
                    <div className="p-4">
                      {viewMode === "table" && renderTable()}
                      {viewMode === "cards" && renderCardsList()}
                      {viewMode === "compact" && renderCompactList()}
                    </div>
                  </CardContent>
                  {totalPages > 1 && (
                    <CardFooter className="flex items-center justify-between border-t pt-4">
                      <div className="flex items-center gap-4">
                        <div className="text-sm text-muted-foreground">
                          Showing{" "}
                          <strong>
                            {paginatedStudents.length > 0 ? (currentPage - 1) * itemsPerPage + 1 : 0}-
                            {Math.min(currentPage * itemsPerPage, sortedStudents.length)}
                          </strong>{" "}
                          of <strong>{sortedStudents.length}</strong> students.
                        </div>
                        <Select onValueChange={(value) => {
                          setItemsPerPage(Number(value));
                          setCurrentPage(1);
                        }} defaultValue={itemsPerPage.toString()}>
                          <SelectTrigger className="w-[120px] h-8">
                            <SelectValue placeholder="Rows per page" />
                          </SelectTrigger>
                          <SelectContent>
                            <SelectItem value="10">10 / page</SelectItem>
                            <SelectItem value="20">20 / page</SelectItem>
                            <SelectItem value="50">50 / page</SelectItem>
                            <SelectItem value="100">100 / page</SelectItem>
                          </SelectContent>
                        </Select>
                      </div>
                      <div className="flex items-center space-x-2">
                        <span className="text-sm text-muted-foreground">
                          Page {currentPage} of {totalPages}
                        </span>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCurrentPage(currentPage - 1)}
                          disabled={currentPage === 1}
                        >
                          <ChevronLeft className="h-4 w-4" />
                          <span className="sr-only">Previous</span>
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => setCurrentPage(currentPage + 1)}
                          disabled={currentPage >= totalPages}
                        >
                          <span className="sr-only">Next</span>
                          <ChevronRight className="h-4 w-4" />
                          Next
                          <ChevronRight className="h-4 w-4 ml-1" />
                        </Button>
                      </div>
                    </CardFooter>
                  )}
                </Card>
              )}
            </TabsContent>
  
            <TabsContent value="payments">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-6">
                <Card className="bg-gradient-to-br from-blue-50 to-blue-100 border-blue-200">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-blue-600 text-sm font-medium">Total Students</p>
                        <h3 className="text-3xl font-bold mt-1">{paymentStats.totalStudents}</h3>
                      </div>
                      <div className="h-12 w-12 bg-blue-500 rounded-full flex items-center justify-center text-white">
                        <Users className="h-6 w-6" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="bg-gradient-to-br from-green-50 to-green-100 border-green-200">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-green-600 text-sm font-medium">Total Collected</p>
                        <h3 className="text-3xl font-bold mt-1">₹{paymentStats.totalPaid.toLocaleString()}</h3>
                      </div>
                      <div className="h-12 w-12 bg-green-500 rounded-full flex items-center justify-center text-white">
                        <TrendingUp className="h-6 w-6" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
                
                <Card className="bg-gradient-to-br from-red-50 to-red-100 border-red-200">
                  <CardContent className="pt-6">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-red-600 text-sm font-medium">Total Pending</p>
                        <h3 className="text-3xl font-bold mt-1">₹{paymentStats.totalPending.toLocaleString()}</h3>
                      </div>
                      <div className="h-12 w-12 bg-red-500 rounded-full flex items-center justify-center text-white">
                        <AlertCircle className="h-6 w-6" />
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </div>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
                <Card>
                  <CardHeader>
                    <CardTitle className="text-lg">Payment Status</CardTitle>
                    <CardDescription>Overview of student payment statuses</CardDescription>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <div className="w-3 h-3 rounded-full bg-green-500"></div>
                          <span>Fully Paid</span>
                        </div>
                        <div className="flex items-center gap-2">
                          <span className="font-medium">{paymentStats.fullyPaidCount}</span>
                          <Badge variant="outline" className="bg-green-50 text-green-700">
                            {paymentStats.totalStudents > 0 
                              ? Math.round((paymentStats.fullyPaidCount / paymentStats.totalStudents) * 100) 
                              : 0}%
                          </Badge>
                        </div>
                      </div>
                      
                      <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-yellow-500"></div>
                        <span>Partially Paid</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{paymentStats.partiallyPaidCount}</span>
                        <Badge variant="outline" className="bg-yellow-50 text-yellow-700">
                          {paymentStats.totalStudents > 0 
                            ? Math.round((paymentStats.partiallyPaidCount / paymentStats.totalStudents) * 100) 
                            : 0}%
                        </Badge>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <div className="w-3 h-3 rounded-full bg-red-500"></div>
                        <span>Unpaid</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{paymentStats.unpaidCount}</span>
                        <Badge variant="outline" className="bg-red-50 text-red-700">
                          {paymentStats.totalStudents > 0 
                            ? Math.round((paymentStats.unpaidCount / paymentStats.totalStudents) * 100) 
                            : 0}%
                        </Badge>
                      </div>
                    </div>
                    
                    <Separator />
                    
                    <div className="pt-2">
                      <div className="flex justify-between items-center mb-2">
                        <span className="text-sm font-medium">Collection Progress</span>
                        <span className="text-sm font-medium">{paymentStats.collectionRate}%</span>
                      </div>
                      <div className="h-3 w-full bg-gray-100 rounded-full overflow-hidden">
                        <div 
                          className="h-full bg-gradient-to-r from-green-500 to-emerald-500 rounded-full"
                          style={{ width: `${paymentStats.collectionRate}%` }}
                        ></div>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
              
              <Card>
                <CardHeader>
                  <CardTitle className="text-lg">Financial Summary</CardTitle>
                  <CardDescription>Detailed breakdown of fees and payments</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <p className="text-sm text-muted-foreground mb-1">Total Fee</p>
                        <p className="text-2xl font-bold flex items-center">
                          <IndianRupee className="h-5 w-5 mr-1" />
                          {paymentStats.totalFee.toLocaleString()}
                        </p>
                      </div>
                      
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <p className="text-sm text-muted-foreground mb-1">Total Discount</p>
                        <p className="text-2xl font-bold flex items-center text-green-600">
                          <IndianRupee className="h-5 w-5 mr-1" />
                          {paymentStats.totalDiscount.toLocaleString()}
                        </p>
                      </div>
                      
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <p className="text-sm text-muted-foreground mb-1">Net Receivable</p>
                        <p className="text-2xl font-bold flex items-center">
                          <IndianRupee className="h-5 w-5 mr-1" />
                          {(paymentStats.totalFee - paymentStats.totalDiscount).toLocaleString()}
                        </p>
                      </div>
                      
                      <div className="bg-gray-50 p-4 rounded-lg">
                        <p className="text-sm text-muted-foreground mb-1">Average Fee</p>
                        <p className="text-2xl font-bold flex items-center">
                          <IndianRupee className="h-5 w-5 mr-1" />
                          {paymentStats.totalStudents > 0 
                            ? Math.round((paymentStats.totalFee - paymentStats.totalDiscount) / paymentStats.totalStudents).toLocaleString() 
                            : 0}
                        </p>
                      </div>
                    </div>
                    
                    <Separator />
                    
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-muted-foreground">Collection Rate</p>
                        <p className="text-lg font-bold">{paymentStats.collectionRate}%</p>
                      </div>
                      
                      <div>
                        <p className="text-sm text-muted-foreground">Pending Collection</p>
                        <p className="text-lg font-bold text-red-600 flex items-center">
                          <IndianRupee className="h-4 w-4 mr-1" />
                          {paymentStats.totalPending.toLocaleString()}
                        </p>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
            
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Batch-wise Payment Status</CardTitle>
                <CardDescription>Payment collection status by batch</CardDescription>
              </CardHeader>
              <CardContent>
                {isLoadingPayments ? (
                  <div className="flex justify-center py-8">
                    <Loader2 className="h-8 w-8 animate-spin text-primary" />
                  </div>
                ) : batches.length === 0 ? (
                  <div className="text-center py-8 text-muted-foreground">
                    No batches found
                  </div>
                ) : (
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead>Batch</TableHead>
                        <TableHead>Department</TableHead>
                        <TableHead>Students</TableHead>
                        <TableHead>Total Fee</TableHead>
                        <TableHead>Collected</TableHead>
                        <TableHead>Pending</TableHead>
                        <TableHead>Collection %</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {batches.map((batch) => {
                        // Find students in this batch
                        const batchStudents = students.filter(s => 
                          s.batch?._id === batch._id || s.batch === batch._id
                        );
                        
                        // Calculate batch stats
                        const batchStats = batchStudents.reduce((acc, student) => {
                          const fee = student.fee || 0;
                          const discount = student.discount || 0;
                          const paid = student.paid || 0;
                          const netFee = fee - discount;
                          const pending = Math.max(0, netFee - paid);
                          
                          acc.totalFee += netFee;
                          acc.totalPaid += paid;
                          acc.totalPending += pending;
                          
                          return acc;
                        }, {
                          totalFee: 0,
                          totalPaid: 0,
                          totalPending: 0
                        });
                        
                        const collectionRate = batchStats.totalFee > 0 
                          ? Math.round((batchStats.totalPaid / batchStats.totalFee) * 100) 
                          : 0;
                        
                        return (
                          <TableRow key={batch._id}>
                            <TableCell className="font-medium">{batch.year}</TableCell>
                            <TableCell>
                              {typeof batch.department === 'string'
                                ? getDepartmentName(batch.department)
                                : batch.department?.name || 'N/A'}
                            </TableCell>
                            <TableCell>{batchStudents.length}</TableCell>
                            <TableCell>₹{batchStats.totalFee.toLocaleString()}</TableCell>
                            <TableCell className="text-green-600">₹{batchStats.totalPaid.toLocaleString()}</TableCell>
                            <TableCell className="text-red-600">₹{batchStats.totalPending.toLocaleString()}</TableCell>
                            <TableCell>
                              <div className="flex items-center gap-2">
                                <div className="w-16 h-2 bg-gray-100 rounded-full overflow-hidden">
                                  <div 
                                    className={cn(
                                      "h-full rounded-full",
                                      collectionRate >= 90 ? "bg-green-500" :
                                      collectionRate >= 60 ? "bg-yellow-500" : "bg-red-500"
                                    )}
                                    style={{ width: `${collectionRate}%` }}
                                  ></div>
                                </div>
                                <span className="text-sm">{collectionRate}%</span>
                              </div>
                            </TableCell>
                          </TableRow>
                        );
                      })}
                    </TableBody>
                  </Table>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Student Detail Dialog */}
        <Dialog open={isDetailDialogOpen} onOpenChange={setIsDetailDialogOpen} className="max-w-6xl">
          <DialogContent className="max-w-6xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle className="text-xl flex items-center gap-2">
                <User className="h-5 w-5 text-primary" />
                Student Profile
              </DialogTitle>
              <DialogDescription>
                Complete student information, exam history, and payment details
              </DialogDescription>
            </DialogHeader>
            
            {isLoadingDetail ? (
              <div className="flex justify-center py-16">
                <Loader2 className="h-10 w-10 animate-spin text-primary" />
              </div>
            ) : selectedStudentDetail ? (
              <Tabs defaultValue="profile" className="space-y-6">
                <TabsList className="grid w-full grid-cols-5">
                  <TabsTrigger value="profile" className="flex items-center gap-1">
                    <User className="h-3.5 w-3.5" />
                    <span>Profile</span>
                  </TabsTrigger>
                  <TabsTrigger value="exams" className="flex items-center gap-1">
                    <FileText className="h-3.5 w-3.5" />
                    <span>Exams</span>
                  </TabsTrigger>
                  <TabsTrigger value="classrooms" className="flex items-center gap-1">
                    <School className="h-3.5 w-3.5" />
                    <span>Classrooms</span>
                  </TabsTrigger>
                  <TabsTrigger value="activity" className="flex items-center gap-1">
                    <BarChart3 className="h-3.5 w-3.5" />
                    <span>Activity</span>
                  </TabsTrigger>
                  <TabsTrigger value="payments" className="flex items-center gap-1">
                    <Wallet className="h-3.5 w-3.5" />
                    <span>Payments</span>
                  </TabsTrigger>
                </TabsList>
                
                <TabsContent value="profile" className="space-y-6">
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    <Card className="md:col-span-1">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-lg">Basic Information</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-4">
                        <div className="flex flex-col items-center text-center">
                          <Avatar className="h-24 w-24 mb-4">
                            <AvatarImage src={selectedStudentDetail.profilePhotoUrl} />
                            <AvatarFallback className={cn("text-white text-xl", getPaymentStatusColor(selectedStudentDetail))}>
                              {getInitials(selectedStudentDetail.name)}
                            </AvatarFallback>
                          </Avatar>
                          <h3 className="text-xl font-bold">{selectedStudentDetail.name}</h3>
                          <p className="text-sm text-muted-foreground flex items-center gap-1">
                            <Mail className="h-3.5 w-3.5" />
                            {selectedStudentDetail.email}
                          </p>
                          {selectedStudentDetail.phone && (
                            <p className="text-sm text-muted-foreground flex items-center gap-1">
                              <Phone className="h-3.5 w-3.5" />
                              {selectedStudentDetail.phone}
                            </p>
                          )}
                          <div className="flex gap-2 mt-4">
                            <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                              {selectedStudentDetail.department?.name || "N/A"}
                            </Badge>
                            <Badge variant="outline" className="bg-purple-50 text-purple-700 border-purple-200">
                              {selectedStudentDetail.batch?.year || "N/A"}
                            </Badge>
                          </div>
                        </div>
                        
                        <Separator />
                        
                        <div className="space-y-3">
                          <div>
                            <Label className="text-xs text-muted-foreground">Student ID</Label>
                            <p className="text-sm font-mono">{selectedStudentDetail.userId}</p>
                          </div>
                          
                          <div>
                            <Label className="text-xs text-muted-foreground">Qualification</Label>
                            <p className="text-sm">{selectedStudentDetail.qualification || "N/A"}</p>
                          </div>
                          <div>
                            <Label className="text-xs text-muted-foreground">Phone Number</Label>
                            <p className="text-sm">{selectedStudentDetail.phone || "N/A"}</p>
                          </div>
                          <div>
                            <Label className="text-xs text-muted-foreground">WhatsApp</Label>
                            <p className="text-sm">{selectedStudentDetail.whatsappNumber || "N/A"}</p>
                          </div>
                          
                          <div>
                            <Label className="text-xs text-muted-foreground">Address</Label>
                            <p className="text-sm">{selectedStudentDetail.address || "N/A"}</p>
                          </div>
                          
                          <div>
                            <Label className="text-xs text-muted-foreground">Joined On</Label>
                            <p className="text-sm">{new Date(selectedStudentDetail.createdAt).toLocaleDateString('en-US', {
                              year: 'numeric',
                              month: 'long',
                              day: 'numeric'
                            })}</p>
                          </div>
                        </div>
                        
                        <Separator />
                        
                        <div className="flex justify-between">
                        <Button 
                            variant="outline"
                            size="sm"
                            onClick={() => handleOpenEditDialog(selectedStudentDetail)}
                            className="gap-1"
                          >
                            <Edit2 className="h-3.5 w-3.5" />
                            Edit Profile
                          </Button>
                          
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => navigate(`/students/${selectedStudentDetail.userId}`)}
                            className="gap-1"
                          >
                            <Eye className="h-3.5 w-3.5" />
                            Full View
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                    
                    <Card className="md:col-span-2">
                      <CardHeader className="pb-2">
                        <CardTitle className="text-lg">Payment Information</CardTitle>
                      </CardHeader>
                      <CardContent className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <div className="bg-gray-50 p-4 rounded-lg">
                            <p className="text-sm text-muted-foreground mb-1">Total Fee</p>
                            <p className="text-2xl font-bold flex items-center">
                              <IndianRupee className="h-5 w-5 mr-1" />
                              {selectedStudentDetail.fee || 0}
                            </p>
                          </div>
                          
                          <div className="bg-gray-50 p-4 rounded-lg">
                            <p className="text-sm text-muted-foreground mb-1">Discount</p>
                            <p className="text-2xl font-bold flex items-center text-green-600">
                              <IndianRupee className="h-5 w-5 mr-1" />
                              {selectedStudentDetail.discount || 0}
                            </p>
                          </div>
                          
                          <div className="bg-gray-50 p-4 rounded-lg">
                            <p className="text-sm text-muted-foreground mb-1">Net Fee</p>
                            <p className="text-2xl font-bold flex items-center">
                              <IndianRupee className="h-5 w-5 mr-1" />
                              {(selectedStudentDetail.fee || 0) - (selectedStudentDetail.discount || 0)}
                            </p>
                          </div>
                          
                          <div className="bg-gray-50 p-4 rounded-lg">
                            <p className="text-sm text-muted-foreground mb-1">Paid Amount</p>
                            <p className="text-2xl font-bold flex items-center text-green-600">
                              <IndianRupee className="h-5 w-5 mr-1" />
                              {selectedStudentDetail.paid || 0}
                            </p>
                          </div>
                          
                          <div className="bg-gray-50 p-4 rounded-lg">
                            <p className="text-sm text-muted-foreground mb-1">Pending Amount</p>
                            <p className="text-2xl font-bold flex items-center text-red-600">
                              <IndianRupee className="h-5 w-5 mr-1" />
                              {Math.max(
                                0,
                                (selectedStudentDetail.fee || 0) -
                                  (selectedStudentDetail.discount || 0) -
                                  (selectedStudentDetail.paid || 0)
                              ).toFixed(2)}
                            </p>
                          </div>
                          
                          <div className="bg-gray-50 p-4 rounded-lg">
                            <p className="text-sm text-muted-foreground mb-1">Payment Status</p>
                            <div className="flex items-center gap-2 mt-2">
                              {selectedStudentDetail.isFullPaid ? (
                                <Badge variant="success" className="bg-green-100 text-green-800">
                                  <CheckCircle className="h-3 w-3 mr-1" />
                                  Fully Paid
                                </Badge>
                              ) : selectedStudentDetail.paid > 0 ? (
                                <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-200">
                                  <Clock className="h-3 w-3 mr-1" />
                                  Partially Paid
                                </Badge>
                              ) : (
                                <Badge variant="destructive" className="bg-red-100 text-red-800 border-red-200">
                                  <XCircle className="h-3 w-3 mr-1" />
                                  Unpaid
                                </Badge>
                              )}
                            </div>
                          </div>
                        </div>
                        
                        <div>
                          <div className="flex justify-between items-center mb-2">
                            <span className="text-sm font-medium">Payment Progress</span>
                            <span className="text-sm font-medium">
                              {(() => {
                                const netFee = (selectedStudentDetail.fee || 0) - (selectedStudentDetail.discount || 0);
                                return netFee > 0 
                                  ? Math.round(((selectedStudentDetail.paid || 0) / netFee) * 100) 
                                  : 100;
                              })()}%
                            </span>
                          </div>
                          <Progress 
                            value={(() => {
                              const netFee = (selectedStudentDetail.fee || 0) - (selectedStudentDetail.discount || 0);
                              return netFee > 0 
                                ? Math.min(100, ((selectedStudentDetail.paid || 0) / netFee) * 100) 
                                : 100;
                            })()} 
                            className="h-2"
                          />
                        </div>
                        
                        <div className="flex justify-end">
                          <Button
                            onClick={() => handleOpenPaymentDialog(selectedStudentDetail)}
                            className="gap-1"
                          >
                            <Wallet className="h-4 w-4" />
                            Record Payment
                          </Button>
                        </div>
                      </CardContent>
                    </Card>
                  </div>
                </TabsContent>
                
                <TabsContent value="exams" className="space-y-6">
                  <Card>
                    <CardHeader>
                      <CardTitle className="text-lg">Exam History</CardTitle>
                      <CardDescription>
                        Performance in exams and assessments
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {isLoadingExamResults ? (
                        <div className="flex justify-center py-8">
                          <Loader2 className="h-8 w-8 animate-spin text-primary" />
                        </div>
                      ) : examResults.length > 0 ? (
                        <div className="space-y-6">
                          <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                            <Card className="bg-blue-50 border-blue-200">
                              <CardContent className="pt-6">
                                <div className="text-center">
                                  <p className="text-blue-600 text-sm font-medium">Total Exams</p>
                                  <h3 className="text-3xl font-bold mt-1">{examResults.length}</h3>
                                </div>
                              </CardContent>
                            </Card>
                            
                            <Card className="bg-green-50 border-green-200">
                              <CardContent className="pt-6">
                                <div className="text-center">
                                  <p className="text-green-600 text-sm font-medium">Completed</p>
                                  <h3 className="text-3xl font-bold mt-1">
                                    {examResults.filter(e => e.result).length}
                                  </h3>
                                </div>
                              </CardContent>
                            </Card>
                            
                            <Card className="bg-yellow-50 border-yellow-200">
                              <CardContent className="pt-6">
                                <div className="text-center">
                                  <p className="text-yellow-600 text-sm font-medium">Pending</p>
                                  <h3 className="text-3xl font-bold mt-1">
                                    {examResults.filter(e => !e.result).length}
                                  </h3>
                                </div>
                              </CardContent>
                            </Card>
                            
                            <Card className="bg-purple-50 border-purple-200">
                              <CardContent className="pt-6">
                                <div className="text-center">
                                  <p className="text-purple-600 text-sm font-medium">Avg. Score</p>
                                  <h3 className="text-3xl font-bold mt-1">
                                    {examResults.filter(e => e.result).length > 0
                                      ? Math.round(
                                          examResults
                                            .filter(e => e.result)
                                            .reduce(
                                              (acc, e) => acc + parseFloat(e.result.percentage),
                                              0
                                            ) / examResults.filter(e => e.result).length
                                        )
                                      : 0}%
                                  </h3>
                                </div>
                              </CardContent>
                            </Card>
                          </div>
                          
                          <ScrollArea className="h-[400px] pr-4">
                            <div className="space-y-4">
                              {examResults.map((examData, index) => (
                                <Card
                                  key={index}
                                  className={cn(
                                    "border-l-4",
                                    examData.result 
                                      ? examData.result.percentage >= 70 
                                        ? "border-l-green-500" 
                                        : examData.result.percentage >= 40 
                                          ? "border-l-yellow-500" 
                                          : "border-l-red-500"
                                      : "border-l-blue-500"
                                  )}
                                >
                                  <CardHeader className="pb-2">
                                    <div className="flex justify-between items-start">
                                      <div>
                                        <CardTitle className="text-base">
                                          {examData.schedule.questionPaper?.title || `Exam ${index + 1}`}
                                        </CardTitle>
                                        <CardDescription>
                                          Duration: {examData.schedule.questionPaper?.duration || 0} minutes
                                        </CardDescription>
                                      </div>
                                      <div className="text-right">
                                        {getStatusBadge(examData.schedule.status)}
                                        <p className="text-xs text-muted-foreground mt-1">
                                          {new Date(examData.schedule.startTime).toLocaleString()}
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
                                            <p className="text-xs text-muted-foreground">
                                              Score
                                            </p>
                                          </div>
                                          <div className="text-center">
                                            <div className="text-2xl font-bold">
                                              {examData.result.totalScore}
                                            </div>
                                            <p className="text-xs text-muted-foreground">
                                              Total
                                            </p>
                                          </div>
                                          <div className="text-center">
                                            <div className={cn(
                                              "text-2xl font-bold",
                                              examData.result.percentage >= 70 
                                                ? "text-green-600" 
                                                : examData.result.percentage >= 40 
                                                  ? "text-yellow-600" 
                                                  : "text-red-600"
                                            )}>
                                              {examData.result.percentage}%
                                            </div>
                                            <p className="text-xs text-muted-foreground">
                                              Percentage
                                            </p>
                                          </div>
                                          <div className="text-center">
                                            <div className="text-2xl font-bold text-purple-600">
                                              {Math.floor(
                                                (new Date(examData.result.endTime) -
                                                  new Date(examData.result.startTime)) /
                                                  60000
                                              )}
                                            </div>
                                            <p className="text-xs text-muted-foreground">
                                              Minutes
                                            </p>
                                          </div>
                                        </div>
                                        
                                        <Button 
                                          variant="outline" 
                                          size="sm" 
                                          className="w-full"
                                          onClick={() => navigate(`/exams/results/${examData.result._id}`)}
                                        >
                                          View Detailed Results
                                        </Button>
                                      </div>
                                    ) : (
                                      <div className="text-center py-4 text-muted-foreground">
                                        <Clock className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
                                        <p className="text-sm font-medium">
                                          Exam Scheduled
                                        </p>
                                        <p className="text-xs">
                                          Student hasn't attempted this exam yet
                                        </p>
                                      </div>
                                    )}
                                  </CardContent>
                                </Card>
                              ))}
                            </div>
                          </ScrollArea>
                        </div>
                      ) : (
                        <div className="text-center py-8 text-muted-foreground">
                          <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground/30" />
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
                      <CardTitle className="text-lg">Assigned Classrooms</CardTitle>
                      <CardDescription>
                        Videos and learning materials accessible to this student
                      </CardDescription>
                    </CardHeader>
                    <CardContent>
                      {selectedStudentDetail.classrooms &&
                      selectedStudentDetail.classrooms.length > 0 ? (
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                          {selectedStudentDetail.classrooms.map(
                            (classroom, index) => (
                              <Card
                                key={index}
                                className="border-l-4 border-l-green-500 hover:shadow-md transition-shadow"
                                >
                                  <CardHeader className="pb-2">
                                    <div className="flex justify-between items-start">
                                      <div>
                                        <CardTitle className="text-base">{classroom.name}</CardTitle>
                                        <CardDescription>
                                          {classroom.department?.name || "General"} - {classroom.batch?.year}
                                        </CardDescription>
                                      </div>
                                      <Badge variant="outline" className="bg-blue-50 text-blue-700 border-blue-200">
                                        <Video className="h-3 w-3 mr-1" />
                                        {classroom.videos?.length || 0} Videos
                                      </Badge>
                                    </div>
                                  </CardHeader>
                                  <CardContent>
                                    {classroom.videos && classroom.videos.length > 0 ? (
                                      <ScrollArea className="h-[150px] pr-4">
                                        <div className="space-y-2">
                                          {classroom.videos.map((video, vIndex) => (
                                            <div
                                              key={vIndex}
                                              className="flex items-center justify-between p-2 bg-muted/50 rounded hover:bg-muted transition-colors"
                                            >
                                              <div className="flex items-center gap-2">
                                                <div className="w-8 h-8 bg-primary-100 rounded-full flex items-center justify-center text-primary-600">
                                                  <Video className="h-4 w-4" />
                                                </div>
                                                <div>
                                                  <p className="text-sm font-medium line-clamp-1">{video.title}</p>
                                                  <p className="text-xs text-muted-foreground">
                                                    {new Date(video.uploadedAt).toLocaleDateString()}
                                                  </p>
                                                </div>
                                              </div>
                                              <Button
                                                variant="ghost"
                                                size="sm"
                                                className="h-7 w-7 p-0 rounded-full"
                                              >
                                                <Play className="h-3.5 w-3.5" />
                                              </Button>
                                            </div>
                                          ))}
                                        </div>
                                      </ScrollArea>
                                    ) : (
                                      <div className="text-center py-4 text-muted-foreground">
                                        <p className="text-sm">No videos available</p>
                                      </div>
                                    )}
                                  </CardContent>
                                </Card>
                              )
                            )}
                          </div>
                        ) : (
                          <div className="text-center py-8 text-muted-foreground">
                            <School className="h-12 w-12 mx-auto mb-4 text-muted-foreground/30" />
                            <p className="text-lg font-medium mb-2">
                              No Classrooms Assigned
                            </p>
                            <p className="text-sm">
                              This student hasn't been assigned to any classrooms yet
                            </p>
                          </div>
                        )}
                      </CardContent>
                    </Card>
                  </TabsContent>
                  
                  <TabsContent value="activity" className="space-y-6">
                    <Card>
                      <CardHeader>
                        <CardTitle className="text-lg">Student Activity</CardTitle>
                        <CardDescription>
                          Recent activities and engagement history
                        </CardDescription>
                      </CardHeader>
                      <CardContent>
                        <div className="space-y-6">
                          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                            <Card className="bg-blue-50 border-blue-200">
                              <CardContent className="pt-6">
                                <div className="text-center">
                                  <p className="text-blue-600 text-sm font-medium">Account Age</p>
                                  <h3 className="text-3xl font-bold mt-1">
                                    {Math.floor((new Date() - new Date(selectedStudentDetail.createdAt)) / (1000 * 60 * 60 * 24))} days
                                  </h3>
                                </div>
                              </CardContent>
                            </Card>
                            
                            <Card className="bg-green-50 border-green-200">
                              <CardContent className="pt-6">
                                <div className="text-center">
                                  <p className="text-green-600 text-sm font-medium">Exams Taken</p>
                                  <h3 className="text-3xl font-bold mt-1">
                                    {examResults.filter(e => e.result).length}
                                  </h3>
                                </div>
                              </CardContent>
                            </Card>
                            
                            <Card className="bg-purple-50 border-purple-200">
                              <CardContent className="pt-6">
                                <div className="text-center">
                                  <p className="text-purple-600 text-sm font-medium">Classrooms</p>
                                  <h3 className="text-3xl font-bold mt-1">
                                    {selectedStudentDetail.classrooms?.length || 0}
                                  </h3>
                                </div>
                              </CardContent>
                            </Card>
                          </div>
                          
                          <div className="space-y-2">
                            <h4 className="text-sm font-medium">Activity Timeline</h4>
                            <Card>
                              <CardContent className="p-0">
                                <div className="py-2">
                                  <div className="relative pl-8 pr-4 py-3 flex flex-col border-l-2 border-green-500">
                                    <div className="absolute left-0 top-3 w-4 h-4 rounded-full bg-green-500 -ml-2"></div>
                                    <p className="text-sm font-medium">Account Created</p>
                                    <p className="text-xs text-muted-foreground">
                                      {new Date(selectedStudentDetail.createdAt).toLocaleString()}
                                    </p>
                                  </div>
                                  
                                  {selectedStudentDetail.paymentDetails?.paymentHistory?.map((payment, index) => (
                                    <div key={index} className="relative pl-8 pr-4 py-3 flex flex-col border-l-2 border-blue-500">
                                      <div className="absolute left-0 top-3 w-4 h-4 rounded-full bg-blue-500 -ml-2"></div>
                                      <p className="text-sm font-medium">Payment Recorded</p>
                                      <p className="text-xs text-muted-foreground">
                                        ₹{payment.amount} paid on {new Date(payment.paidDate).toLocaleString()}
                                      </p>
                                    </div>
                                  ))}
                                  
                                  {examResults.filter(e => e.result).map((exam, index) => (
                                    <div key={index} className="relative pl-8 pr-4 py-3 flex flex-col border-l-2 border-purple-500">
                                      <div className="absolute left-0 top-3 w-4 h-4 rounded-full bg-purple-500 -ml-2"></div>
                                      <p className="text-sm font-medium">Exam Completed</p>
                                      <p className="text-xs text-muted-foreground">
                                        {exam.schedule.questionPaper?.title || `Exam ${index + 1}`} - 
                                        Score: {exam.result.percentage}% on {new Date(exam.result.endTime).toLocaleString()}
                                      </p>
                                    </div>
                                  ))}
                                  
                                  <div className="relative pl-8 pr-4 py-3 flex flex-col border-l-2 border-gray-300">
                                    <div className="absolute left-0 top-3 w-4 h-4 rounded-full bg-gray-300 -ml-2"></div>
                                    <p className="text-sm font-medium">Last Updated</p>
                                    <p className="text-xs text-muted-foreground">
                                      {new Date(selectedStudentDetail.updatedAt).toLocaleString()}
                                    </p>
                                  </div>
                                </div>
                              </CardContent>
                            </Card>
                          </div>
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
                      <CardContent className="space-y-6">
                        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                          <Card className="bg-blue-50 border-blue-200">
                            <CardContent className="pt-6">
                              <div className="text-center">
                                <p className="text-blue-600 text-sm font-medium">Net Fee</p>
                                <h3 className="text-3xl font-bold mt-1">
                                  ₹{((selectedStudentDetail.fee || 0) - (selectedStudentDetail.discount || 0)).toLocaleString()}
                                </h3>
                              </div>
                            </CardContent>
                          </Card>
                          
                          <Card className="bg-green-50 border-green-200">
                            <CardContent className="pt-6">
                              <div className="text-center">
                                <p className="text-green-600 text-sm font-medium">Total Paid</p>
                                <h3 className="text-3xl font-bold mt-1">
                                  ₹{(selectedStudentDetail.paid || 0).toLocaleString()}
                                </h3>
                              </div>
                            </CardContent>
                          </Card>
                          
                          <Card className="bg-red-50 border-red-200">
                            <CardContent className="pt-6">
                              <div className="text-center">
                                <p className="text-red-600 text-sm font-medium">Pending</p>
                                <h3 className="text-3xl font-bold mt-1">
                                  ₹{Math.max(
                                    0,
                                    (selectedStudentDetail.fee || 0) -
                                      (selectedStudentDetail.discount || 0) -
                                      (selectedStudentDetail.paid || 0)
                                  ).toFixed(2)}
                                </h3>
                              </div>
                            </CardContent>
                          </Card>
                        </div>
                        
                        {selectedStudentDetail.paymentDetails?.paymentHistory?.length > 0 ? (
                          <Card>
                            <CardHeader className="pb-2">
                              <CardTitle className="text-base">Payment Records</CardTitle>
                            </CardHeader>
                            <CardContent>
                              <Table>
                                <TableHeader>
                                  <TableRow>
                                    <TableHead>#</TableHead>
                                    <TableHead>Amount</TableHead>
                                    <TableHead>Date</TableHead>
                                    <TableHead>Status</TableHead>
                                  </TableRow>
                                </TableHeader>
                                <TableBody>
                                  {selectedStudentDetail.paymentDetails.paymentHistory.map(
                                    (payment, index) => (
                                      <TableRow key={index}>
                                        <TableCell>{index + 1}</TableCell>
                                        <TableCell className="font-medium text-green-600">
                                          ₹{payment.amount}
                                        </TableCell>
                                        <TableCell>
                                          {new Date(payment.paidDate).toLocaleDateString()}
                                        </TableCell>
                                        <TableCell>
                                          <Badge variant="success" className="bg-green-100 text-green-800">
                                            <CheckCircle className="h-3 w-3 mr-1" />
                                            Completed
                                          </Badge>
                                        </TableCell>
                                      </TableRow>
                                    )
                                  )}
                                </TableBody>
                              </Table>
                            </CardContent>
                          </Card>
                        ) : (
                          <div className="text-center py-8 text-muted-foreground">
                            <Wallet className="h-12 w-12 mx-auto mb-4 text-muted-foreground/30" />
                            <p className="text-lg font-medium mb-2">
                              No Payments Recorded
                            </p>
                            <p className="text-sm">
                              No payments have been made yet.
                            </p>
                          </div>
                        )}
                        
                        <div className="flex justify-end">
                          <Button
                            onClick={() => handleOpenPaymentDialog(selectedStudentDetail)}
                            className="gap-1"
                          >
                            <Wallet className="h-4 w-4" />
                            Record New Payment
                          </Button>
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
  
          {/* Add Student Dialog */}
          <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
  <DialogContent className="max-w-4xl max-h-[90vh] flex flex-col">
    <DialogHeader className="flex-shrink-0">
      <DialogTitle className="text-xl flex items-center gap-2">
        <UserPlus className="h-5 w-5 text-primary" />
        Add New Student
      </DialogTitle>
      <DialogDescription>
        Create a new student account with complete details
      </DialogDescription>
    </DialogHeader>
    
    <form onSubmit={handleAddSubmit} className="flex flex-col flex-1 min-h-0">
      <div className="flex-1 overflow-y-auto py-4 pr-2">
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Personal Information Column */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-primary border-b pb-2">
              Personal Information
            </h3>
            
            <div className="space-y-2">
              <Label htmlFor="name">Full Name <span className="text-red-500">*</span></Label>
              <Input
                id="name"
                name="name"
                value={formData.name}
                onChange={handleInputChange}
                placeholder="John Doe"
                required
                className="border-input focus:ring-1 focus:ring-primary"
                aria-describedby="name-error"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email">Email <span className="text-red-500">*</span></Label>
              <Input
                id="email"
                name="email"
                type="email"
                value={formData.email}
                onChange={handleInputChange}
                placeholder="john@example.com"
                required
                className="border-input focus:ring-1 focus:ring-primary"
                aria-describedby="email-error"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password <span className="text-red-500">*</span></Label>
              <Input
                id="password"
                name="password"
                type="password"
                value={formData.password}
                onChange={handleInputChange}
                placeholder="••••••••"
                required
                className="border-input focus:ring-1 focus:ring-primary"
                aria-describedby="password-error"
              />
            </div>
          </div>

          {/* Academic Information Column */}
          <div className="space-y-4">
            <h3 className="text-sm font-semibold text-primary border-b pb-2">
              Academic Information
            </h3>
            
            <div className="space-y-2">
              <Label htmlFor="department">Department <span className="text-red-500">*</span></Label>
              <Select
                value={formData.department}
                onValueChange={(value) => handleSelectChange("department", value)}
                required
              >
                <SelectTrigger 
                  className="border-input focus:ring-1 focus:ring-primary"
                  aria-describedby="department-error"
                >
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
              <Label htmlFor="batch">Batch <span className="text-red-500">*</span></Label>
              <Select
                value={formData.batch}
                onValueChange={(value) => handleSelectChange("batch", value)}
                required
                disabled={filteredBatches.length === 0}
              >
                <SelectTrigger 
                  className="border-input focus:ring-1 focus:ring-primary"
                  aria-describedby="batch-error"
                >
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
        </div>

        {/* Fee Details Section */}
        <div className="mt-6 space-y-4">
          <h3 className="text-sm font-semibold text-primary border-b pb-2">
            Fee Details
          </h3>
          
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="space-y-2">
              <Label htmlFor="fee">Total Fee</Label>
              <div className="relative">
                <IndianRupee className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="fee"
                  name="fee"
                  type="number"
                  value={formData.fee}
                  onChange={handleInputChange}
                  placeholder="0"
                  min="0"
                  step="0.01"
                  className="pl-8 border-input focus:ring-1 focus:ring-primary"
                  aria-describedby="fee-help"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="discount">Discount</Label>
              <div className="relative">
                <IndianRupee className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="discount"
                  name="discount"
                  type="number"
                  value={formData.discount}
                  onChange={handleInputChange}
                  placeholder="0"
                  min="0"
                  step="0.01"
                  className="pl-8 border-input focus:ring-1 focus:ring-primary"
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="paid">Initial Payment</Label>
              <div className="relative">
                <IndianRupee className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="paid"
                  name="paid"
                  type="number"
                  value={formData.paid}
                  onChange={handleInputChange}
                  placeholder="0"
                  min="0"
                  step="0.01"
                  className="pl-8 border-input focus:ring-1 focus:ring-primary"
                />
              </div>
            </div>
          </div>

          <div className="bg-muted/50 p-4 rounded-md text-sm">
            <div className="flex justify-between items-center">
              <span className="text-muted-foreground">Net Fee:</span>
              <span className="font-medium text-lg">
                ₹{((parseFloat(formData.fee) || 0) - (parseFloat(formData.discount) || 0)).toFixed(2)}
              </span>
            </div>
            <div className="flex justify-between items-center mt-2">
              <span className="text-muted-foreground">Payment Status:</span>
              <span>
                {(() => {
                  const netFee = (parseFloat(formData.fee) || 0) - (parseFloat(formData.discount) || 0);
                  const paid = parseFloat(formData.paid) || 0;
                  
                  if (paid >= netFee) {
                    return <Badge variant="success" className="bg-green-100 text-green-800">Fully Paid</Badge>;
                  } else if (paid > 0) {
                    return <Badge variant="outline" className="bg-yellow-100 text-yellow-800">Partial</Badge>;
                  } else {
                    return <Badge variant="outline" className="bg-red-100 text-red-800">Unpaid</Badge>;
                  }
                })()}
              </span>
            </div>
            {/* Add to Academic Information section, after the Batch Select */}
<div className="space-y-2">
  <div className="flex items-center gap-2">
    <Checkbox
      id="preSchooling"
      name="preSchooling"
      checked={formData.preSchooling}
      onCheckedChange={(checked) => handleSelectChange("preSchooling", checked)}
    />
    <Label htmlFor="preSchooling" className="text-sm cursor-pointer">
      Enroll in Preschooling
    </Label>
  </div>
</div>
          </div>
        </div>
      </div>

      {/* Always visible footer with submit buttons */}
      <DialogFooter className="flex-shrink-0 pt-4 border-t bg-background">
        <div className="flex justify-end gap-2 w-full">
          <Button
            type="button"
            variant="outline"
            onClick={() => setIsAddDialogOpen(false)}
            disabled={isSubmitting}
            className="min-w-[100px]"
          >
            Cancel
          </Button>
          <Button 
            type="submit" 
            disabled={isSubmitting} 
            className="gap-1 min-w-[140px]"
            aria-describedby="submit-help"
          >
            {isSubmitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Creating...
              </>
            ) : (
              <>
                <UserPlus className="h-4 w-4" />
                Create Student
              </>
            )}
          </Button>
        </div>
        <div id="submit-help" className="sr-only">
          Click to create the new student account with the provided information
        </div>
      </DialogFooter>
    </form>
  </DialogContent>
</Dialog>
  
          {/* Edit Student Dialog */}
          <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
            <DialogContent className="max-w-2xl">
              <DialogHeader>
                <DialogTitle className="text-xl flex items-center gap-2">
                  <Edit2 className="h-5 w-5 text-primary" />
                  Edit Student
                </DialogTitle>
                <DialogDescription>
                  Update student information and payment details
                </DialogDescription>
              </DialogHeader>
              <form onSubmit={handleEditSubmit}>
                <div className="space-y-4 py-4">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="name">Full Name <span className="text-red-500">*</span></Label>
                      <Input
                        id="name"
                        name="name"
                        value={formData.name}
                        onChange={handleInputChange}
                        placeholder="John Doe"
                        required
                        className="border-input focus:ring-1 focus:ring-primary"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email <span className="text-red-500">*</span></Label>
                      <Input
                        id="email"
                        name="email"
                        type="email"
                        value={formData.email}
                        onChange={handleInputChange}
                        placeholder="john@example.com"
                        required
                        className="border-input focus:ring-1 focus:ring-primary"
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
                        className="border-input focus:ring-1 focus:ring-primary"
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="department">Department <span className="text-red-500">*</span></Label>
                      <Select
                        value={formData.department}
                        onValueChange={(value) => handleSelectChange("department", value)}
                        required
                      >
                        <SelectTrigger className="border-input focus:ring-1 focus:ring-primary">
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
                      <Label htmlFor="batch">Batch <span className="text-red-500">*</span></Label>
                      <Select
                        value={formData.batch}
                        onValueChange={(value) => handleSelectChange("batch", value)}
                        required
                        disabled={filteredBatches.length === 0}
                      >
                        <SelectTrigger className="border-input focus:ring-1 focus:ring-primary">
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
                  
                  <Separator />
                  
                  <div>
                    <h3 className="text-lg font-medium mb-4">Fee & Payment Details</h3>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                      <div className="space-y-2">
                        <Label htmlFor="fee">Total Fee</Label>
                        <div className="relative">
                          <IndianRupee className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input
                            id="fee"
                            name="fee"
                            type="number"
                            value={formData.fee}
                            onChange={handleInputChange}
                            placeholder="0"
                            min="0"
                            step="0.01"
                            className="pl-8 border-input focus:ring-1 focus:ring-primary"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="discount">Discount</Label>
                        <div className="relative">
                          <IndianRupee className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input
                            id="discount"
                            name="discount"
                            type="number"
                            value={formData.discount}
                            onChange={handleInputChange}
                            placeholder="0"
                            min="0"
                            step="0.01"
                            className="pl-8 border-input focus:ring-1 focus:ring-primary"
                          />
                        </div>
                      </div>
                      <div className="space-y-2">
                        <Label htmlFor="paid">Total Paid</Label>
                        <div className="relative">
                          <IndianRupee className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                          <Input
                            id="paid"
                            name="paid"
                            type="number"
                            value={formData.paid}
                            onChange={handleInputChange}
                            placeholder="0"
                            min="0"
                            step="0.01"
                            className="pl-8 border-input focus:ring-1 focus:ring-primary"
                          />
                        </div>
                      </div>
                    </div>
                    
                    <div className="mt-4 p-4 bg-muted/50 rounded-lg">
                      <h4 className="font-medium mb-3">Payment Summary</h4>
                      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-sm">
                        <div>
                          <span className="text-muted-foreground">Total Fee:</span>
                          <p className="font-medium">₹{parseFloat(formData.fee) || 0}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Discount:</span>
                          <p className="font-medium text-green-600">-₹{parseFloat(formData.discount) || 0}</p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Net Amount:</span>
                          <p className="font-medium">
                            ₹{((parseFloat(formData.fee) || 0) - (parseFloat(formData.discount) || 0)).toFixed(2)}
                          </p>
                        </div>
                        <div>
                          <span className="text-muted-foreground">Pending:</span>
                          <p className="font-medium text-red-600">
                            ₹{Math.max(
                              0,
                              (parseFloat(formData.fee) || 0) -
                                (parseFloat(formData.discount) || 0) -
                                (parseFloat(formData.paid) || 0)
                            ).toFixed(2)}
                          </p>
                        </div>
                      </div>
                      
                      <div className="mt-3">
                        <div className="flex justify-between text-xs mb-1">
                          <span>Payment Progress</span>
                          <span>
                            {(() => {
                              const netFee = (parseFloat(formData.fee) || 0) - (parseFloat(formData.discount) || 0);
                              return netFee > 0 
                                ? Math.round(((parseFloat(formData.paid) || 0) / netFee) * 100) 
                                : 100;
                            })()}%
                          </span>
                        </div>
                        <Progress 
                 
                         value={(() => {
                           const netFee = (parseFloat(formData.fee) || 0) - (parseFloat(formData.discount) || 0);
                           return netFee > 0 
                             ? Math.min(100, ((parseFloat(formData.paid) || 0) / netFee) * 100) 
                             : 100;
                         })()} 
                         className="h-2"
                       />
                     </div>
                     {/* Add to Academic Information section, after the Batch Select */}
<div className="space-y-2">
  <div className="flex items-center gap-2">
    <Checkbox
      id="preSchooling"
      name="preSchooling"
      checked={formData.preSchooling}
      onCheckedChange={(checked) => handleSelectChange("preSchooling", checked)}
    />
    <Label htmlFor="preSchooling" className="text-sm cursor-pointer">
      Enroll in Preschooling
    </Label>
  </div>
</div>
                     <div className="flex items-center justify-between mt-3">
                       <span className="text-sm">Payment Status:</span>
                       <div>
                         {(() => {
                           const netFee = (parseFloat(formData.fee) || 0) - (parseFloat(formData.discount) || 0);
                           const paidAmount = parseFloat(formData.paid) || 0;
                           const isFullPaid = paidAmount >= netFee;
                           
                           return isFullPaid ? (
                             <Badge variant="success" className="bg-green-100 text-green-800">
                               <CheckCircle className="h-3 w-3 mr-1" />
                               Fully Paid
                             </Badge>
                           ) : paidAmount > 0 ? (
                             <Badge variant="outline" className="bg-yellow-100 text-yellow-800 border-yellow-200">
                               <Clock className="h-3 w-3 mr-1" />
                               Partially Paid
                             </Badge>
                           ) : (
                             <Badge variant="destructive" className="bg-red-100 text-red-800 border-red-200">
                               <XCircle className="h-3 w-3 mr-1" />
                               Unpaid
                             </Badge>
                           );
                         })()}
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
                 <Button type="submit" disabled={isSubmitting} className="gap-1">
                   {isSubmitting ? (
                     <>
                       <Loader2 className="h-4 w-4 animate-spin" />
                       Updating...
                     </>
                   ) : (
                     <>
                       <CheckCircle className="h-4 w-4" />
                       Update Student
                     </>
                   )}
                 </Button>
               </DialogFooter>
             </form>
           </DialogContent>
         </Dialog>
 
         {/* Record Payment Dialog */}
         <Dialog open={isPaymentDialogOpen} onOpenChange={setIsPaymentDialogOpen}>
           <DialogContent className="max-w-md">
             <DialogHeader>
               <DialogTitle className="text-xl flex items-center gap-2">
                 <Wallet className="h-5 w-5 text-primary" />
                 Record Payment
               </DialogTitle>
               <DialogDescription>
                 Add a payment for {selectedStudent?.name || "the student"}
               </DialogDescription>
             </DialogHeader>
             <form onSubmit={handlePaymentSubmit}>
               <div className="space-y-4 py-4">
                 {selectedStudent && (
                   <div className="bg-muted/50 p-4 rounded-lg">
                     <div className="flex items-center gap-3 mb-3">
                       <Avatar className="h-10 w-10">
                         <AvatarImage src={selectedStudent.profilePhotoUrl} />
                         <AvatarFallback className={cn("text-white", getPaymentStatusColor(selectedStudent))}>
                           {getInitials(selectedStudent.name)}
                         </AvatarFallback>
                       </Avatar>
                       <div>
                         <h3 className="font-medium">{selectedStudent.name}</h3>
                         <p className="text-xs text-muted-foreground">{selectedStudent.email}</p>
                       </div>
                     </div>
                     
                     <div className="grid grid-cols-2 gap-3 text-sm">
                       <div>
                         <p className="text-muted-foreground">Total Fee:</p>
                         <p className="font-medium">₹{selectedStudent.fee || 0}</p>
                       </div>
                       <div>
                         <p className="text-muted-foreground">Already Paid:</p>
                         <p className="font-medium text-green-600">₹{selectedStudent.paid || 0}</p>
                       </div>
                       <div>
                         <p className="text-muted-foreground">Pending:</p>
                         <p className="font-medium text-red-600">
                           ₹{Math.max(
                             0,
                             (selectedStudent.fee || 0) -
                               (selectedStudent.discount || 0) -
                               (selectedStudent.paid || 0)
                           ).toFixed(2)}
                         </p>
                       </div>
                       <div>
                         <p className="text-muted-foreground">Status:</p>
                         <div>
                           {selectedStudent.isFullPaid ? (
                             <Badge variant="success" className="bg-green-100 text-green-800">Paid</Badge>
                           ) : (
                             <Badge variant="destructive" className="bg-red-100 text-red-800">Pending</Badge>
                           )}
                         </div>
                       </div>
                     </div>
                   </div>
                 )}
                 
                 <div className="space-y-2">
                   <Label htmlFor="amount">Payment Amount <span className="text-red-500">*</span></Label>
                   <div className="relative">
                     <IndianRupee className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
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
                       className="pl-8 border-input focus:ring-1 focus:ring-primary"
                       onInvalid={(e) =>
                         e.target.setCustomValidity(
                           "Please enter a valid amount greater than 0"
                         )
                       }
                       onInput={(e) => e.target.setCustomValidity("")}
                     />
                   </div>
                 </div>
                 
                 {selectedStudent && !selectedStudent.isFullPaid && (
                   <div className="flex items-center gap-2">
                     <Checkbox
                       id="pay-full"
                       checked={paymentFormData.amount === Math.max(
                         0,
                         (selectedStudent.fee || 0) -
                           (selectedStudent.discount || 0) -
                           (selectedStudent.paid || 0)
                       ).toFixed(2)}
                       onCheckedChange={(checked) => {
                         if (checked) {
                           setPaymentFormData({
                             ...paymentFormData,
                             amount: Math.max(
                               0,
                               (selectedStudent.fee || 0) -
                                 (selectedStudent.discount || 0) -
                                 (selectedStudent.paid || 0)
                             ).toFixed(2)
                           });
                         }
                       }}
                     />
                     <Label htmlFor="pay-full" className="text-sm cursor-pointer">
                       Pay full pending amount (₹{Math.max(
                         0,
                         (selectedStudent.fee || 0) -
                           (selectedStudent.discount || 0) -
                           (selectedStudent.paid || 0)
                       ).toFixed(2)})
                     </Label>
                   </div>
                 )}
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
                 <Button type="submit" disabled={isSubmitting} className="gap-1">
                   {isSubmitting ? (
                     <>
                       <Loader2 className="h-4 w-4 animate-spin" />
                       Processing...
                     </>
                   ) : (
                     <>
                       <CreditCard className="h-4 w-4" />
                       Record Payment
                     </>
                   )}
                 </Button>
               </DialogFooter>
             </form>
           </DialogContent>
         </Dialog>
 
         {/* Delete Confirmation Dialog */}
         <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
           <DialogContent className="sm:max-w-[425px]">
             <DialogHeader>
               <DialogTitle className="flex items-center gap-2 text-red-600">
                 <AlertCircle className="h-5 w-5" />
                 Delete Student
               </DialogTitle>
               <DialogDescription>
                 This action cannot be undone. This will permanently delete the student profile and all associated data.
               </DialogDescription>
             </DialogHeader>
             
             {studentToDelete && (
               <div className="py-4">
                 <div className="bg-red-50 border border-red-200 rounded-lg p-4">
                   <div className="flex items-center gap-3">
                     <Avatar className="h-12 w-12">
                       <AvatarImage src={studentToDelete.profilePhotoUrl} />
                       <AvatarFallback className="bg-red-100 text-red-600">
                         {studentToDelete.name?.charAt(0)?.toUpperCase() || 'S'}
                       </AvatarFallback>
                     </Avatar>
                     <div>
                       <h4 className="font-medium text-red-900">{studentToDelete.name}</h4>
                       <p className="text-sm text-red-700">{studentToDelete.email}</p>
                       <p className="text-xs text-red-600">
                         {studentToDelete.batch?.year} - {studentToDelete.department?.name || 'No Department'}
                       </p>
                     </div>
                   </div>
                 </div>
                 
                 <div className="mt-4 text-sm text-muted-foreground">
                   <p className="font-medium mb-2">This will delete:</p>
                   <ul className="list-disc list-inside space-y-1 text-xs">
                     <li>Student profile and personal information</li>
                     <li>Payment records and fee details</li>
                     <li>Exam results and academic history</li>
                     <li>All associated data and files</li>
                   </ul>
                 </div>
               </div>
             )}
             
             <DialogFooter className="gap-2">
               <Button
                 variant="outline"
                 onClick={() => setDeleteDialogOpen(false)}
                 disabled={isDeletingStudent}
               >
                 Cancel
               </Button>
               <Button
                 variant="destructive"
                 onClick={confirmDeleteStudent}
                 disabled={isDeletingStudent}
                 className="gap-2"
               >
                 {isDeletingStudent ? (
                   <>
                     <Loader2 className="h-4 w-4 animate-spin" />
                     Deleting...
                   </>
                 ) : (
                   <>
                     <Trash2 className="h-4 w-4" />
                     Delete Student
                   </>
                 )}
               </Button>
             </DialogFooter>
           </DialogContent>
         </Dialog>
       </div>
     </MainLayout>
   );
 };
 
 export default Students;