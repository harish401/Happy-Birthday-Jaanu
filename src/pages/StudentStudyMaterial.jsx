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
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { useToast } from '@/components/ui/use-toast';
import {
  FileText,
  Image,
  Video,
  Download,
  Eye,
  Search,
  Filter,
  BookOpen,
  Clock,
  TrendingUp,
} from 'lucide-react';
import studyMaterialsService from '@/lib/studyMaterialService';

const StudentStudyMaterials = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  
  const [materials, setMaterials] = useState([]);
  const [recentMaterials, setRecentMaterials] = useState([]);
  const [popularMaterials, setPopularMaterials] = useState([]);
  const [categories, setCategories] = useState([]);
  const [topics, setTopics] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  
  // Pagination and filters
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [activeTab, setActiveTab] = useState('all'); // all, recent, popular
  const [filters, setFilters] = useState({
    category: 'all',
    topic: 'all',
    search: '',
  });

  useEffect(() => {
    fetchMaterials();
    fetchCategories();
    fetchRecentMaterials();
    fetchPopularMaterials();
  }, [currentPage, filters, activeTab]);

  useEffect(() => {
    if (filters.category && filters.category !== 'all') {
      fetchTopicsByCategory(filters.category);
    } else {
      setTopics([]);
    }
  }, [filters.category]);

  const fetchMaterials = async () => {
    try {
      setIsLoading(true);
      
      let response;
      if (activeTab === 'recent') {
        response = await studyMaterialsService.getRecentMaterials();
        setMaterials(response.success ? response.data : []);
      } else if (activeTab === 'popular') {
        response = await studyMaterialsService.getPopularMaterials();
        setMaterials(response.success ? response.data : []);
      } else if (filters.search) {
        response = await studyMaterialsService.searchMaterials({
          q: filters.search,
          page: currentPage,
          limit: 12,
          category: filters.category === 'all' ? '' : filters.category,
          topic: filters.topic === 'all' ? '' : filters.topic,
        });
        if (response.success) {
          setMaterials(response.data.materials);
          setTotalPages(response.data.totalPages);
        }
      } else {
        response = await studyMaterialsService.getStudentMaterials({
          page: currentPage,
          limit: 12,
          category: filters.category === 'all' ? '' : filters.category,
          topic: filters.topic === 'all' ? '' : filters.topic,
        });
        if (response.success) {
          setMaterials(response.data.materials);
          setTotalPages(response.data.totalPages);
        }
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
      const response = await studyMaterialsService.getStudentCategories();
      if (response.success) {
        setCategories(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch categories:', error);
    }
  };

  const fetchTopicsByCategory = async (category) => {
    try {
      const response = await studyMaterialsService.getStudentTopicsByCategory(category);
      if (response.success) {
        setTopics(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch topics:', error);
    }
  };

  const fetchRecentMaterials = async () => {
    try {
      const response = await studyMaterialsService.getRecentMaterials();
      if (response.success) {
        setRecentMaterials(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch recent materials:', error);
    }
  };

  const fetchPopularMaterials = async () => {
    try {
      const response = await studyMaterialsService.getPopularMaterials();
      if (response.success) {
        setPopularMaterials(response.data);
      }
    } catch (error) {
      console.error('Failed to fetch popular materials:', error);
    }
  };

  const handleDownload = async (material) => {
    try {
      const response = await studyMaterialsService.downloadMaterial(material._id);
      
      // Create blob and download
      const blob = new Blob([response.data], { type: material.mimeType });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = material.originalName;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
      
      toast({
        title: 'Success',
        description: 'File downloaded successfully',
      });
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to download file',
        variant: 'destructive',
      });
    }
  };

  const handlePreview = async (material) => {
    try {
      const response = await studyMaterialsService.previewMaterial(material._id);
      
      // Open in new tab for preview
      const blob = new Blob([response.data], { type: material.mimeType });
      const url = window.URL.createObjectURL(blob);
      window.open(url, '_blank');
    } catch (error) {
      toast({
        title: 'Error',
        description: 'Failed to preview file',
        variant: 'destructive',
      });
    }
  };

  const getFileIcon = (fileType) => {
    switch (fileType) {
      case 'pdf':
      case 'document':
        return <FileText className="h-5 w-5 text-blue-500" />;
      case 'image':
        return <Image className="h-5 w-5 text-green-500" />;
      case 'video':
        return <Video className="h-5 w-5 text-purple-500" />;
      default:
        return <FileText className="h-5 w-5 text-gray-500" />;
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

  const MaterialCard = ({ material }) => (
    <Card className="hover:shadow-md transition-shadow">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex items-center gap-3">
            {getFileIcon(material.fileType)}
            <div>
              <CardTitle className="text-lg">{material.title}</CardTitle>
              <CardDescription>
                {material.category} • {material.topic}
              </CardDescription>
            </div>
          </div>
          <Badge variant="outline" className="text-xs">
            {material.fileType.toUpperCase()}
          </Badge>
        </div>
      </CardHeader>
      
      <CardContent>
        {material.description && (
          <p className="text-sm text-muted-foreground mb-4 line-clamp-2">
            {material.description}
          </p>
        )}
        
        <div className="text-sm text-muted-foreground mb-4">
          <div>Available: {formatDate(material.startDate)} to {formatDate(material.endDate)}</div>
          <Badge variant={
            material.status === 'active' ? 'default' :
            material.status === 'scheduled' ? 'secondary' : 'destructive'
          }>
            {material.status}
          </Badge>
        </div>
        
        <div className="flex items-center justify-between text-sm text-muted-foreground mb-4">
          <span>{formatFileSize(material.fileSize)}</span>
          <span>{material.downloadCount || 0} downloads</span>
        </div>
        
        <div className="flex gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={() => handlePreview(material)}
            className="flex-1"
          >
            <Eye className="h-4 w-4 mr-2" />
            Preview
          </Button>
          <Button
            size="sm"
            onClick={() => handleDownload(material)}
            className="flex-1"
          >
            <Download className="h-4 w-4 mr-2" />
            Download
          </Button>
        </div>
      </CardContent>
    </Card>
  );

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
    <MainLayout requiredRole="student">
      <div className="mb-8">
        <h1 className="text-3xl font-heading font-bold mb-1">Study Materials</h1>
        <p className="text-muted-foreground">
          Access your study materials, notes, and resources
        </p>
      </div>

      {/* Quick Stats */}
      <div className="grid gap-4 md:grid-cols-3 mb-8">
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded bg-primary/10 flex items-center justify-center">
                <BookOpen className="h-5 w-5 text-primary" />
              </div>
              <div>
                <div className="text-2xl font-bold">{materials.length}</div>
                <div className="text-sm text-muted-foreground">Available Materials</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded bg-green-100 flex items-center justify-center">
                <Clock className="h-5 w-5 text-green-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{recentMaterials.length}</div>
                <div className="text-sm text-muted-foreground">Recent Uploads</div>
              </div>
            </div>
          </CardContent>
        </Card>
        
        <Card>
          <CardContent className="p-4">
            <div className="flex items-center gap-3">
              <div className="h-10 w-10 rounded bg-purple-100 flex items-center justify-center">
                <TrendingUp className="h-5 w-5 text-purple-600" />
              </div>
              <div>
                <div className="text-2xl font-bold">{popularMaterials.length}</div>
                <div className="text-sm text-muted-foreground">Popular Materials</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters and Search */}
      <Card className="mb-6">
        <CardContent className="p-4">
          <div className="flex gap-4 items-end">
            <div className="flex-1">
              <Label htmlFor="search">Search Materials</Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  placeholder="Search by title, description, or topic..."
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
                onValueChange={(value) => setFilters(prev => ({ ...prev, category: value, topic: 'all' }))}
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
            
            {topics.length > 0 && (
              <div>
                <Label htmlFor="topicFilter">Topic</Label>
                <Select
                  value={filters.topic}
                  onValueChange={(value) => setFilters(prev => ({ ...prev, topic: value }))}
                >
                  <SelectTrigger className="w-40">
                    <SelectValue placeholder="All Topics" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Topics</SelectItem>
                    {topics.map(topic => (
                      <SelectItem key={topic} value={topic}>{topic}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            )}
            
            <Button
              variant="outline"
              onClick={() => {
                setFilters({ category: 'all', topic: 'all', search: '' });
                setCurrentPage(1);
                setActiveTab('all');
              }}
            >
              <Filter className="h-4 w-4 mr-2" />
              Clear
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Tabs */}
      <div className="flex gap-2 mb-6">
        <Button
          variant={activeTab === 'all' ? 'default' : 'outline'}
          onClick={() => setActiveTab('all')}
        >
          All Materials
        </Button>
        <Button
          variant={activeTab === 'recent' ? 'default' : 'outline'}
          onClick={() => setActiveTab('recent')}
        >
          Recent
        </Button>
        <Button
          variant={activeTab === 'popular' ? 'default' : 'outline'}
          onClick={() => setActiveTab('popular')}
        >
          Popular
        </Button>
      </div>

      {/* Materials Grid */}
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {materials.map((material) => (
          <MaterialCard key={material._id} material={material} />
        ))}
      </div>

      {materials.length === 0 && (
        <Card>
          <CardContent className="p-8 text-center">
            <BookOpen className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-lg font-medium mb-2">No materials found</h3>
            <p className="text-muted-foreground">
              {filters.search || (filters.category && filters.category !== 'all') || (filters.topic && filters.topic !== 'all')
                ? 'Try adjusting your search filters'
                : 'No study materials are available at the moment'}
            </p>
          </CardContent>
        </Card>
      )}

      {/* Pagination */}
      {totalPages > 1 && activeTab === 'all' && (
        <div className="flex justify-center gap-2 mt-8">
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
    </MainLayout>
  );
};

export default StudentStudyMaterials;