import React, { useState, useEffect } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import MainLayout from '@/components/layout/MainLayout';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogDescription
} from '@/components/ui/dialog';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';
import {
  Upload,
  FileText,
  Image,
  Video,
  Download,
  Trash2,
  Eye,
  EyeOff,
  Plus,
  Search,
  Filter,
  BarChart3,
  Clock,
  X,
} from 'lucide-react';
import studyMaterialsService from '@/lib/studyMaterialService';
import batchService from '@/lib/batchService';
import studentService from '@/lib/studentService';

const AdminStudyMaterials = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [materials, setMaterials] = useState([]);
  const [categories, setCategories] = useState([]);
  const [allBatches, setAllBatches] = useState([]);
  const [allStudents, setAllStudents] = useState([]);
  const [batches, setBatches] = useState([]);
  const [students, setStudents] = useState([]);
  const [stats, setStats] = useState({});
  const [isLoading, setIsLoading] = useState(true);
  const [isUploading, setIsUploading] = useState(false);
  const [showUploadDialog, setShowUploadDialog] = useState(false);
  const [showStatsDialog, setShowStatsDialog] = useState(false);
  
  // Pagination for materials
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  
  // Client-side pagination for batches and students
  const [batchPage, setBatchPage] = useState(1);
  const [studentPage, setStudentPage] = useState(1);
  const itemsPerPage = 10;

  const [filters, setFilters] = useState({
    category: 'all',
    topic: 'all',
    accessType: 'all',
    search: '',
  });

  // Upload form state with scheduling
  const [uploadForm, setUploadForm] = useState({
    title: '',
    category: '',
    topic: '',
    description: '',
    accessType: 'all',
    targetBatches: [],
    targetStudents: [],
    startDate: '',
    endDate: '',
    file: null,
    metadata: {
      tags: [],
      priority: 'medium',
    },
  });

  useEffect(() => {
    fetchMaterials();
    fetchCategories();
    fetchStats();
    fetchBatches();
    fetchStudents();
  }, [currentPage, filters]);

  useEffect(() => {
    // Client-side pagination for batches
    const startBatchIndex = (batchPage - 1) * itemsPerPage;
    const endBatchIndex = startBatchIndex + itemsPerPage;
    setBatches(allBatches.slice(startBatchIndex, endBatchIndex));
  }, [batchPage, allBatches]);

  useEffect(() => {
    // Client-side pagination for students
    const startStudentIndex = (studentPage - 1) * itemsPerPage;
    const endStudentIndex = startStudentIndex + itemsPerPage;
    setStudents(allStudents.slice(startStudentIndex, endStudentIndex));
  }, [studentPage, allStudents]);

  const fetchMaterials = async () => {
    try {
      setIsLoading(true);
      const response = await studyMaterialsService.getAllMaterials({
        page: currentPage,
        limit: 10,
        category: filters.category === 'all' ? '' : filters.category,
        topic: filters.topic === 'all' ? '' : filters.topic,
        accessType: filters.accessType === 'all' ? '' : filters.accessType,
        search: filters.search,
      });
      
      if (response.success) {
        setMaterials(response.data.materials);
        setTotalPages(response.data.totalPages);
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to fetch study materials',
        variant: 'destructive',
      });
    } finally {
      setIsLoading(false);
    }
  };

  const fetchCategories = async () => {
    try {
      const response = await studyMaterialsService.getCategories();
      if (response.success) {
        setCategories(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  const fetchBatches = async () => {
    try {
      const response = await batchService.getAll();
      const mappedBatches = response.map(batch => ({
        ...batch,
        name: batch.department ? `${batch.year} - ${batch.department.name}` : batch.year,
      }));
      setAllBatches(mappedBatches);
      const startBatchIndex = (batchPage - 1) * itemsPerPage;
      setBatches(mappedBatches.slice(startBatchIndex, startBatchIndex + itemsPerPage));
    } catch (error) {
      console.error('Failed to fetch batches:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch batches',
        variant: 'destructive',
      });
    }
  };

  const fetchStudents = async () => {
    try {
      const response = await studentService.getAll();
      setAllStudents(response);
      const startStudentIndex = (studentPage - 1) * itemsPerPage;
      setStudents(response.slice(startStudentIndex, startStudentIndex + itemsPerPage));
    } catch (error) {
      console.error('Failed to fetch students:', error);
      toast({
        title: 'Error',
        description: 'Failed to fetch students',
        variant: 'destructive',
      });
    }
  };

  const fetchStats = async () => {
    try {
      const response = await studyMaterialsService.getStats();
      if (response.success) {
        setStats(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch stats:', error);
    }
  };

  const handleBatchSelect = (value) => {
    setUploadForm(prev => ({
      ...prev,
      targetBatches: prev.targetBatches.includes(value)
        ? prev.targetBatches
        : [...prev.targetBatches, value],
    }));
  };

  const handleRemoveBatch = (batchId) => {
    setUploadForm(prev => ({
      ...prev,
      targetBatches: prev.targetBatches.filter(id => id !== batchId),
    }));
  };

  const handleStudentSelect = (value) => {
    setUploadForm(prev => ({
      ...prev,
      targetStudents: prev.targetStudents.includes(value)
        ? prev.targetStudents
        : [...prev.targetStudents, value],
    }));
  };

  const handleRemoveStudent = (studentId) => {
    setUploadForm(prev => ({
      ...prev,
      targetStudents: prev.targetStudents.filter(id => id !== studentId),
    }));
  };

  const handleUpload = async (e) => {
    e.preventDefault();
    
    if (!uploadForm.file) {
      toast({
        title: 'Error',
        description: 'Please select a file to upload',
        variant: 'destructive',
      });
      return;
    }

    try {
      setIsUploading(true);
      
      const formData = new FormData();
      formData.append('file', uploadForm.file);
      formData.append('title', uploadForm.title);
      formData.append('category', uploadForm.category);
      formData.append('topic', uploadForm.topic);
      formData.append('description', uploadForm.description);
      formData.append('accessType', uploadForm.accessType);
      if (uploadForm.startDate) formData.append('startDate', new Date(uploadForm.startDate).toISOString());
      if (uploadForm.endDate) formData.append('endDate', new Date(uploadForm.endDate).toISOString());
      formData.append('metadata[priority]', uploadForm.metadata.priority);
      if (uploadForm.metadata.tags.length > 0) {
        uploadForm.metadata.tags.forEach(tag => {
          formData.append('metadata[tags][]', tag);
        });
      }
      if (uploadForm.targetBatches.length > 0) {
        uploadForm.targetBatches.forEach(batch => {
          formData.append('targetBatches[]', batch);
        });
      }
      if (uploadForm.targetStudents.length > 0) {
        uploadForm.targetStudents.forEach(student => {
          formData.append('targetStudents[]', student);
        });
      }

      const response = await studyMaterialsService.uploadMaterial(formData);
      
      if (response.success) {
        toast({
          title: 'Success',
          description: 'Study material uploaded successfully',
        });
        
        setShowUploadDialog(false);
        setUploadForm({
          title: '',
          category: '',
          topic: '',
          description: '',
          accessType: 'all',
          targetBatches: [],
          targetStudents: [],
          startDate: '',
          endDate: '',
          file: null,
          metadata: {
            tags: [],
            priority: 'medium',
          },
        });
        
        fetchMaterials();
        fetchStats();
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to upload material',
        variant: 'destructive',
      });
    } finally {
      setIsUploading(false);
    }
  };

  const handleTriggerStatusUpdate = async () => {
    try {
      const response = await studyMaterialsService.triggerStatusUpdate();
      if (response.success) {
        toast({
          title: 'Success',
          description: response.message || 'Material statuses updated successfully',
        });
        fetchMaterials();
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to trigger status update',
        variant: 'destructive',
      });
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Are you sure you want to delete this material?')) return;
    
    try {
      const response = await studyMaterialsService.deleteMaterial(id);
      
      if (response.success) {
        toast({
          title: 'Success',
          description: 'Material deleted successfully',
        });
        fetchMaterials();
        fetchStats();
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to delete material',
        variant: 'destructive',
      });
    }
  };

  const handleToggleStatus = async (id) => {
    try {
      const response = await studyMaterialsService.toggleMaterialStatus(id);
      
      if (response.success) {
        toast({
          title: 'Success',
          description: response.message,
        });
        fetchMaterials();
      }
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to update material status',
        variant: 'destructive',
      });
    }
  };

  const getFileIcon = (fileType) => {
    switch (fileType) {
      case 'pdf':
      case 'document':
        return <FileText className="h-4 w-4" />;
      case 'image':
        return <Image className="h-4 w-4" />;
      case 'video':
        return <Video className="h-4 w-4" />;
      default:
        return <FileText className="h-4 w-4" />;
    }
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    return new Date(dateString).toLocaleString('en-IN', {
      dateStyle: 'medium',
      timeStyle: 'short',
      timeZone: 'Asia/Kolkata',
    });
  };

  // Calculate total pages for batches and students
  const batchTotalPages = Math.ceil(allBatches.length / itemsPerPage);
  const studentTotalPages = Math.ceil(allStudents.length / itemsPerPage);

  if (isLoading) {
    return (
      <MainLayout>
        <div className="flex h-[calc(100vh-6rem)] items-center justify-center">
          <div className="animate-spin h-10 w-10 border-4 border-primary border-t-transparent rounded-full"></div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout requiredRole="admin">
      <div className="mb-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-heading font-bold mb-1">Study Materials</h1>
            <p className="text-muted-foreground">
              Manage and organize study materials for students
            </p>
          </div>
          
          <div className="flex gap-2">
            <Button variant="outline" onClick={handleTriggerStatusUpdate}>
              <Clock className="h-4 w-4 mr-2" />
              Update Statuses
            </Button>
            <Dialog open={showStatsDialog} onOpenChange={setShowStatsDialog}>
              <DialogTrigger asChild>
                <Button variant="outline">
                  <BarChart3 className="h-4 w-4 mr-2" />
                  Statistics
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-md">
                <DialogHeader>
                  <DialogTitle>Material Statistics</DialogTitle>
                </DialogHeader>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <Card>
                      <CardContent className="p-4">
                        <div className="text-2xl font-bold">{stats.totalMaterials || 0}</div>
                        <div className="text-sm text-muted-foreground">Total Materials</div>
                      </CardContent>
                    </Card>
                    <Card>
                      <CardContent className="p-4">
                        <div className="text-2xl font-bold">{stats.totalDownloads || 0}</div>
                        <div className="text-sm text-muted-foreground">Total Downloads</div>
                      </CardContent>
                    </Card>
                  </div>
                  <Card>
                    <CardContent className="p-4">
                      <div className="text-2xl font-bold">{stats.recentUploads || 0}</div>
                      <div className="text-sm text-muted-foreground">Recent Uploads (7 days)</div>
                    </CardContent>
                  </Card>
                </div>
              </DialogContent>
            </Dialog>
            
            <Dialog open={showUploadDialog} onOpenChange={setShowUploadDialog}>
  <DialogTrigger asChild>
    <Button>
      <Plus className="h-4 w-4 mr-2" />
      Upload Material
    </Button>
  </DialogTrigger>
  <DialogContent className="max-w-4xl">
    <DialogHeader>
      <DialogTitle>Upload Study Material</DialogTitle>
      <DialogDescription>
        Add a new study material for students
      </DialogDescription>
    </DialogHeader>

    <form onSubmit={handleUpload} className="space-y-6">
      {/* Title, Category, Topic */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <Label htmlFor="title">Title *</Label>
          <Input
            id="title"
            value={uploadForm.title}
            onChange={(e) =>
              setUploadForm((prev) => ({ ...prev, title: e.target.value }))
            }
            required
          />
        </div>

        <div>
          <Label htmlFor="category">Category *</Label>
          <Input
            id="category"
            value={uploadForm.category}
            onChange={(e) =>
              setUploadForm((prev) => ({ ...prev, category: e.target.value }))
            }
            required
          />
        </div>

        <div>
          <Label htmlFor="topic">Topic *</Label>
          <Input
            id="topic"
            value={uploadForm.topic}
            onChange={(e) =>
              setUploadForm((prev) => ({ ...prev, topic: e.target.value }))
            }
            required
          />
        </div>
      </div>

      {/* Access Type */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <Label htmlFor="accessType">Access Type *</Label>
          <Select
            value={uploadForm.accessType}
            onValueChange={(value) =>
              setUploadForm((prev) => ({ ...prev, accessType: value }))
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="all">All Students</SelectItem>
              <SelectItem value="batch">Specific Batches</SelectItem>
              <SelectItem value="specific">Specific Students</SelectItem>
            </SelectContent>
          </Select>
        </div>
        {(uploadForm.accessType === "batch" ||
        uploadForm.accessType === "specific") && (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {uploadForm.accessType === "batch" && (
            <div className="col-span-full">
              <Label htmlFor="targetBatches">Target Batches *</Label>
              <div className="mb-2 flex flex-wrap gap-2">
                {uploadForm.targetBatches.map((batchId) => {
                  const batch = allBatches.find((b) => b._id === batchId);
                  return batch ? (
                    <Badge
                      key={batchId}
                      variant="secondary"
                      className="flex items-center gap-1"
                    >
                      {batch.name}
                      <button
                        type="button"
                        onClick={() => handleRemoveBatch(batchId)}
                        className="ml-1"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ) : null;
                })}
              </div>
              <Select onValueChange={handleBatchSelect}>
                <SelectTrigger>
                  <SelectValue placeholder="Select batches" />
                </SelectTrigger>
                <SelectContent>
                  {batches.map((batch) => (
                    <SelectItem key={batch._id} value={batch._id}>
                      {batch.name}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="flex justify-between mt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setBatchPage((prev) => Math.max(1, prev - 1))}
                  disabled={batchPage === 1}
                >
                  Previous
                </Button>
                <span className="text-sm">
                  Page {batchPage} of {batchTotalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setBatchPage((prev) =>
                      Math.min(batchTotalPages, prev + 1)
                    )
                  }
                  disabled={batchPage === batchTotalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}

          {uploadForm.accessType === "specific" && (
            <div className="col-span-full">
              <Label htmlFor="targetStudents">Target Students *</Label>
              <div className="mb-2 flex flex-wrap gap-2">
                {uploadForm.targetStudents.map((studentId) => {
                  const student = allStudents.find((s) => s._id === studentId);
                  return student ? (
                    <Badge
                      key={studentId}
                      variant="secondary"
                      className="flex items-center gap-1"
                    >
                      {student.name} ({student.email})
                      <button
                        type="button"
                        onClick={() => handleRemoveStudent(studentId)}
                        className="ml-1"
                      >
                        <X className="h-3 w-3" />
                      </button>
                    </Badge>
                  ) : null;
                })}
              </div>
              <Select onValueChange={handleStudentSelect}>
                <SelectTrigger>
                  <SelectValue placeholder="Select students" />
                </SelectTrigger>
                <SelectContent>
                  {students.map((student) => (
                    <SelectItem key={student._id} value={student._id}>
                      {student.name} ({student.email})
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <div className="flex justify-between mt-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setStudentPage((prev) => Math.max(1, prev - 1))
                  }
                  disabled={studentPage === 1}
                >
                  Previous
                </Button>
                <span className="text-sm">
                  Page {studentPage} of {studentTotalPages}
                </span>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    setStudentPage((prev) =>
                      Math.min(studentTotalPages, prev + 1)
                    )
                  }
                  disabled={studentPage === studentTotalPages}
                >
                  Next
                </Button>
              </div>
            </div>
          )}
        </div>
      )}
      </div>

      {/* Conditional Batches or Students */}
  

      {/* Start & End Dates */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <Label htmlFor="startDate">Start Date</Label>
          <Input
            id="startDate"
            type="datetime-local"
            value={uploadForm.startDate}
            onChange={(e) =>
              setUploadForm((prev) => ({
                ...prev,
                startDate: e.target.value,
              }))
            }
          />
        </div>
        <div>
          <Label htmlFor="endDate">End Date</Label>
          <Input
            id="endDate"
            type="datetime-local"
            value={uploadForm.endDate}
            onChange={(e) =>
              setUploadForm((prev) => ({ ...prev, endDate: e.target.value }))
            }
          />
        </div>
      </div>

      {/* Description */}
      <div>
        <Label htmlFor="description">Description</Label>
        <Textarea
          id="description"
          value={uploadForm.description}
          onChange={(e) =>
            setUploadForm((prev) => ({
              ...prev,
              description: e.target.value,
            }))
          }
          rows={3}
        />
      </div>

      {/* Tags & Priority */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <div>
          <Label htmlFor="tags">Tags (comma-separated)</Label>
          <Input
            id="tags"
            value={uploadForm.metadata.tags.join(",")}
            onChange={(e) =>
              setUploadForm((prev) => ({
                ...prev,
                metadata: {
                  ...prev.metadata,
                  tags: e.target.value
                    .split(",")
                    .map((tag) => tag.trim())
                    .filter((tag) => tag),
                },
              }))
            }
          />
        </div>

        <div>
          <Label htmlFor="priority">Priority</Label>
          <Select
            value={uploadForm.metadata.priority}
            onValueChange={(value) =>
              setUploadForm((prev) => ({
                ...prev,
                metadata: { ...prev.metadata, priority: value },
              }))
            }
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="low">Low</SelectItem>
              <SelectItem value="medium">Medium</SelectItem>
              <SelectItem value="high">High</SelectItem>
            </SelectContent>
          </Select>
        </div>
      </div>

      {/* File Upload */}
      <div>
        <Label htmlFor="file">File *</Label>
        <Input
          id="file"
          type="file"
          onChange={(e) =>
            setUploadForm((prev) => ({
              ...prev,
              file: e.target.files[0],
            }))
          }
          accept=".pdf,.doc,.docx,.ppt,.pptx,.jpg,.jpeg,.png,.gif,.mp4,.avi"
          required
        />
        <p className="text-sm text-muted-foreground mt-1">
          Supported: PDF, Documents, Images, Videos (Max: 100MB)
        </p>
      </div>

      {/* Buttons */}
      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={() => setShowUploadDialog(false)}
        >
          Cancel
        </Button>
        <Button type="submit" disabled={isUploading}>
          {isUploading ? (
            <>
              <div className="animate-spin h-4 w-4 border-2 border-white border-t-transparent rounded-full mr-2" />
              Uploading...
            </>
          ) : (
            <>
              <Upload className="h-4 w-4 mr-2" />
              Upload
            </>
          )}
        </Button>
      </div>
    </form>
  </DialogContent>
</Dialog>

          </div>
        </div>
      </div>

      {/* Filters */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <Label htmlFor="search">Search</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder="Search materials..."
                  value={filters.search}
                  onChange={(e) => setFilters(prev => ({ ...prev, search: e.target.value }))}
                  className="pl-10"
                />
              </div>
            </div>
            
            <div>
              <Label htmlFor="categoryFilter">Category</Label>
              <Select
                value={filters.category}
                onValueChange={(value) => setFilters(prev => ({ ...prev, category: value }))}
              >
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="All Categories" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Categories</SelectItem>
                  {categories.map(category => (
                    <SelectItem key={category} value={category}>{category}</SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            
            <div>
              <Label htmlFor="accessFilter">Access Type</Label>
              <Select
                value={filters.accessType}
                onValueChange={(value) => setFilters(prev => ({ ...prev, accessType: value }))}
              >
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="All Types" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Types</SelectItem>
                  <SelectItem value="all">All Students</SelectItem>
                  <SelectItem value="batch">Batch Specific</SelectItem>
                  <SelectItem value="specific">Student Specific</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <Button
              variant="outline"
              onClick={() => {
                setFilters({ category: 'all', topic: 'all', accessType: 'all', search: '' });
                setCurrentPage(1);
              }}
            >
              <Filter className="h-4 w-4 mr-2" />
              Clear
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Materials Table */}
      <Card>
        <CardHeader>
          <CardTitle>Study Materials ({materials.length})</CardTitle>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Material</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Topic</TableHead>
                <TableHead>Access</TableHead>
                <TableHead>Downloads</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Schedule</TableHead>
                <TableHead>Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {materials.map((material) => (
                <TableRow key={material._id}>
                  <TableCell>
                    <div className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded bg-primary/10 flex items-center justify-center">
                        {getFileIcon(material.fileType)}
                      </div>
                      <div>
                        <div className="font-medium">{material.title}</div>
                        <div className="text-sm text-muted-foreground">
                          {material.originalName} • {formatFileSize(material.fileSize)}
                        </div>
                      </div>
                    </div>
                  </TableCell>
                  
                  <TableCell>{material.category}</TableCell>
                  <TableCell>{material.topic}</TableCell>
                  
                  <TableCell>
                    <Badge variant={
                      material.accessType === 'all' ? 'default' :
                      material.accessType === 'batch' ? 'secondary' : 'outline'
                    }>
                      {material.accessType === 'all' ? 'All Students' :
                       material.accessType === 'batch' ? 'Batch Specific' : 'Student Specific'}
                    </Badge>
                  </TableCell>
                  
                  <TableCell>{material.downloadCount || 0}</TableCell>
                  
                  <TableCell>
                    <Badge variant={material.isActive ? 'default' : 'secondary'}>
                      {material.isActive ? 'Active' : 'Inactive'}
                    </Badge>
                  </TableCell>
                  
                  <TableCell>
                    <div className="text-sm">
                      <div>Start: {formatDate(material.startDate)}</div>
                      <div>End: {formatDate(material.endDate)}</div>
                      <Badge variant={
                        material.status === 'active' ? 'default' :
                        material.status === 'scheduled' ? 'secondary' : 'destructive'
                      }>
                        {material.status}
                      </Badge>
                    </div>
                  </TableCell>
                  
                  <TableCell>
                    <div className="flex items-center gap-2">
                      {/* <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleToggleStatus(material._id)}
                      >
                        {material.isActive ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                      </Button> */}
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => window.open(`/admin/study-materials/${material._id}/download`, '_blank')}
                      >
                        <Download className="h-4 w-4" />
                      </Button>
                      
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => handleDelete(material._id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
          
          {materials.length === 0 && (
            <div className="text-center py-8 text-muted-foreground">
              No study materials found
            </div>
          )}
          
          {/* Pagination */}
          {totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-6">
              <Button
                variant="outline"
                onClick={() => setCurrentPage(prev => Math.max(1, prev - 1))}
                disabled={currentPage === 1}
              >
                Previous
              </Button>
              
              <span className="flex items-center px-4">
                Page {currentPage} of {totalPages}
              </span>
              
              <Button
                variant="outline"
                onClick={() => setCurrentPage(prev => Math.min(totalPages, prev + 1))}
                disabled={currentPage === totalPages}
              >
                Next
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </MainLayout>
  );
};

export default AdminStudyMaterials;