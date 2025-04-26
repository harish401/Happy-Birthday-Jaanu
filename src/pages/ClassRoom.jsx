import React, { useState, useEffect } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { Loader2, Plus, Trash2, Play, ChevronDown, ChevronRight,Calendar } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/use-toast';
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
  CardFooter,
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
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Badge } from '@/components/ui/badge';
import Vimeo from '@u-wave/react-vimeo';
import classroomService from '@/lib/classroomService';
import { cn } from '@/lib/utils';
import ScheduleClassDialog from './ScheduleClass';

const Classrooms = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [classrooms, setClassrooms] = useState([]);
  const [groupedClassrooms, setGroupedClassrooms] = useState({});
  const [departments, setDepartments] = useState([]);
  const [batches, setBatches] = useState([]);
  const [vimeoVideos, setVimeoVideos] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false);
  const [isAddVideoDialogOpen, setIsAddVideoDialogOpen] = useState(false);
  const [isPlayVideoDialogOpen, setIsPlayVideoDialogOpen] = useState(false);
  const [selectedClassroomId, setSelectedClassroomId] = useState(null);
  const [selectedVideo, setSelectedVideo] = useState(null);
  const [expandedSections, setExpandedSections] = useState({});
  const [formData, setFormData] = useState({
    name: '',
    departmentId: '',
    batchId: '',
  });
  const [videoFormData, setVideoFormData] = useState({
    videoId: '',
    title: '',
    file: null,
  });
  const [videoPage, setVideoPage] = useState(1);
  const [hasMoreVideos, setHasMoreVideos] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [videoLoading, setVideoLoading] = useState(false);
  const [videoError, setVideoError] = useState(false);

  // Fetch departments, batches, and classrooms
  useEffect(() => {
    const fetchInitialData = async () => {
      setIsLoading(true);
      try {
        const [deptResponse, batchResponse] = await Promise.all([
          classroomService.getDepartments(),
          classroomService.getBatches(),
        ]);
        setDepartments(deptResponse);
        setBatches(batchResponse);
        const classroomPromises = batchResponse.map((batch) =>
          classroomService.getClassroomsByBatch(batch._id)
        );
        const classroomResponses = await Promise.all(classroomPromises);
        const allClassrooms = classroomResponses.flatMap((res) => res);
        setClassrooms(allClassrooms);
        
        // Group classrooms by batch and department
        groupClassrooms(allClassrooms);
      } catch (error) {
        console.error('Failed to fetch initial data:', error);
        toast({
          title: 'Error',
          description: error.response?.data?.message || 'Failed to load data',
          variant: 'destructive',
        });
      } finally {
        setIsLoading(false);
      }
    };
    if (user?.role === 'admin') {
      fetchInitialData();
    }
  }, [user, toast]);

  // Group classrooms by batch and department
  const groupClassrooms = (classroomList) => {
    const grouped = {};
    classroomList.forEach(classroom => {
      const batchId = classroom.batch?._id || 'unknown';
      const batchName = classroom.batch?.year || 'Unknown Batch';
      const deptId = classroom.department?._id || 'unknown';
      const deptName = classroom.department?.name || 'Unknown Department';
      
      if (!grouped[batchId]) {
        grouped[batchId] = {
          id: batchId,
          name: batchName,
          departments: {}
        };
      }
      
      if (!grouped[batchId].departments[deptId]) {
        grouped[batchId].departments[deptId] = {
          id: deptId,
          name: deptName,
          classrooms: []
        };
      }
      
      grouped[batchId].departments[deptId].classrooms.push(classroom);
    });
    
    setGroupedClassrooms(grouped);
  };

  // Fetch Vimeo videos with pagination
  useEffect(() => {
    const fetchVimeoVideos = async () => {
      try {
        const response = await classroomService.getVimeoVideos(videoPage, 50);
        setVimeoVideos((prev) => [...prev, ...response]);
        setHasMoreVideos(response.length === 50);
      } catch (error) {
        console.error('Failed to fetch Vimeo videos:', error);
        toast({
          title: 'Error',
          description: error.response?.data?.message || 'Failed to load Vimeo videos',
          variant: 'destructive',
        });
      }
    };
    if (user?.role === 'admin') {
      fetchVimeoVideos();
    }
  }, [user, videoPage, toast]);

  // Handle create classroom
  const handleCreateSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const response = await classroomService.createClassroom(formData);
      const updatedClassrooms = [...classrooms, response];
      setClassrooms(updatedClassrooms);
      groupClassrooms(updatedClassrooms);
      setIsCreateDialogOpen(false);
      setFormData({ name: '', departmentId: '', batchId: '' });
      toast({
        title: 'Success',
        description: 'Classroom created successfully!',
      });
    } catch (error) {
      console.error('Failed to create classroom:', error);
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to create classroom',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle add video
  const handleAddVideoSubmit = async (e) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (videoFormData.file) {
        toast({
          title: 'Info',
          description: 'Video upload not implemented. Please select an existing video.',
          variant: 'default',
        });
      } else if (videoFormData.videoId) {
        const response = await classroomService.addVideoToClassroom(selectedClassroomId, {
          videoId: videoFormData.videoId,
          title: videoFormData.title,
        });
        
        // Update classrooms and regrouped data
        const updatedClassrooms = classrooms.map(cls => 
          cls._id === selectedClassroomId ? response : cls
        );
        setClassrooms(updatedClassrooms);
        groupClassrooms(updatedClassrooms);
        
        setIsAddVideoDialogOpen(false);
        setVideoFormData({ videoId: '', title: '', file: null });
        toast({
          title: 'Success',
          description: 'Video added to classroom!',
        });
      }
    } catch (error) {
      console.error('Failed to add video:', error);
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to add video',
        variant: 'destructive',
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  // Handle remove video
  const handleRemoveVideo = async (classroomId, videoId) => {
    try {
      const response = await classroomService.removeVideoFromClassroom(classroomId, videoId);
      
      // Update classrooms and regrouped data
      const updatedClassrooms = classrooms.map(cls => 
        cls._id === classroomId ? response : cls
      );
      setClassrooms(updatedClassrooms);
      groupClassrooms(updatedClassrooms);
      
      toast({
        title: 'Success',
        description: 'Video removed from classroom!',
      });
    } catch (error) {
      console.error('Failed to remove video:', error);
      toast({
        title: 'Error',
        description: error.response?.data?.message || 'Failed to remove video',
        variant: 'destructive',
      });
    }
  };

  // Handle video play
  const handlePlayVideo = (video) => {
    setSelectedVideo(video);
    setIsPlayVideoDialogOpen(true);
    setVideoLoading(true);
    setVideoError(false);
  };

  // Handle video load and error
  const handleVideoLoad = () => {
    setVideoLoading(false);
  };

  const handleVideoError = () => {
    setVideoLoading(false);
    setVideoError(true);
    toast({
      title: 'Error',
      description: `Failed to load video: ${selectedVideo?.videoId}`,
      variant: 'destructive',
    });
  };

  // Load more videos
  const handleLoadMoreVideos = () => {
    setVideoPage((prev) => prev + 1);
  };

  // Toggle section expansion
  const toggleSection = (batchId, deptId) => {
    const key = `${batchId}-${deptId}`;
    setExpandedSections(prev => ({
      ...prev,
      [key]: !prev[key]
    }));
  };
  const [isScheduleDialogOpen, setIsScheduleDialogOpen] = useState(false);
  const [videoToSchedule, setVideoToSchedule] = useState(null);
  
  // Add this function to handle scheduling
  const handleScheduleVideo = (video, classroomId) => {
    setVideoToSchedule(video);
    setSelectedClassroomId(classroomId);
    setIsScheduleDialogOpen(true);
  };
  
  return (
    <MainLayout requiredRole="admin">
      <div className="mb-6 flex justify-between items-center">
        <h1 className="text-3xl font-heading font-bold">Classrooms</h1>
        <Button
          className="bg-primary-600 hover:bg-primary-700 text-white"
          onClick={() => setIsCreateDialogOpen(true)}
          disabled={departments.length === 0 || batches.length === 0}
        >
          <Plus className="h-4 w-4 mr-2" />
          Create Classroom
        </Button>
      </div>

      {isLoading ? (
        <div className="flex justify-center py-16">
          <Loader2 className="h-12 w-12 animate-spin text-primary-600" />
        </div>
      ) : Object.keys(groupedClassrooms).length === 0 ? (
        <Card className="border border-gray-200 shadow-sm">
          <CardContent className="flex flex-col items-center justify-center py-12">
            <p className="text-lg text-gray-500 mb-4">No classrooms found</p>
            <Button
              onClick={() => setIsCreateDialogOpen(true)}
              disabled={departments.length === 0 || batches.length === 0}
            >
              <Plus className="h-4 w-4 mr-2" />
              Create Your First Classroom
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          {Object.values(groupedClassrooms).map(batch => (
            <Card key={batch.id} className="border border-gray-200 shadow-sm">
              <CardHeader>
                <CardTitle className="text-2xl flex items-center">
                  <span className="mr-2">Batch: {batch.name}</span>
                  <Badge variant="outline" className="text-sm font-normal ml-2">
                    {Object.keys(batch.departments).length} departments
                  </Badge>
                </CardTitle>
              </CardHeader>
              <CardContent className="space-y-6">
                {Object.values(batch.departments).map(dept => {
                  const sectionKey = `${batch.id}-${dept.id}`;
                  const isExpanded = expandedSections[sectionKey] !== false; // Default to expanded
                  
                  return (
                    <div key={dept.id} className="border rounded-lg">
                      <div
                        className="flex items-center justify-between p-4 bg-gray-50 rounded-t-lg cursor-pointer hover:bg-gray-100 transition-colors"
                        onClick={() => toggleSection(batch.id, dept.id)}
                      >
                        <div className="flex items-center">
                          {isExpanded ? (
                            <ChevronDown className="h-5 w-5 text-gray-500 mr-2" />
                          ) : (
                            <ChevronRight className="h-5 w-5 text-gray-500 mr-2" />
                          )}
                          <h3 className="text-lg font-medium">{dept.name}</h3>
                          <Badge className="ml-3 bg-primary-100 text-primary-800 hover:bg-primary-200">
                            {dept.classrooms.length} classroom{dept.classrooms.length !== 1 ? 's' : ''}
                          </Badge>
                        </div>
                      </div>
                      
                      {isExpanded && (
                        <div className="p-4">
                          {dept.classrooms.map(classroom => (
                            <Card key={classroom._id} className="mb-4 border-gray-200">
                              <CardHeader className="pb-2">
                                <div className="flex justify-between items-center">
                                  <CardTitle className="text-xl">{classroom.name}</CardTitle>
                                  <Button
                                    variant="outline"
                                    size="sm"
                                    className="border-primary-600 text-primary-600 hover:bg-primary-50"
                                    onClick={() => {
                                      setSelectedClassroomId(classroom._id);
                                      setIsAddVideoDialogOpen(true);
                                    }}
                                    disabled={vimeoVideos.length === 0}
                                  >
                                    <Plus className="h-4 w-4 mr-1" />
                                    Add Video
                                  </Button>
                                </div>
                              </CardHeader>
                              <CardContent>
                                {classroom.videos.length === 0 ? (
                                  <div className="text-center py-6 text-gray-500">
                                    No videos added yet
                                  </div>
                                ) : (
                                  <Table>
                                    <TableHeader>
                                      <TableRow>
                                        <TableHead>Title</TableHead>
                                        <TableHead className="text-right">Actions</TableHead>
                                      </TableRow>
                                    </TableHeader>
                                    <TableBody>
                                      {classroom.videos.map(video => (
                                        <TableRow key={video._id}>
                                          <TableCell>{video.title}</TableCell>
                                          <TableCell className="text-right">
                                            <div className="flex justify-end gap-2">
                                              <Button
                                                variant="ghost"
                                                size="sm"
                                                className="text-primary-600 hover:text-primary-700"
                                                onClick={() => handlePlayVideo(video)}
                                              >
                                                <Play className="h-4 w-4 mr-1" />
                                                Play
                                              </Button>
                                              <Button
      variant="outline"
      size="sm"
      className="text-blue-600 hover:text-blue-700"
      onClick={() => handleScheduleVideo(video, classroom._id)}
    >
      <Calendar className="h-4 w-4 mr-1" />
      Schedule
    </Button>
                                              <Button
                                                variant="destructive"
                                                size="sm"
                                                className="bg-red-600 hover:bg-red-700 text-white"
                                                onClick={() => handleRemoveVideo(classroom._id, video.videoId)}
                                              >
                                                <Trash2 className="h-4 w-4 mr-1" />
                                                Remove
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
                          ))}
                        </div>
                      )}
                    </div>
                  );
                })}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Create Classroom Dialog */}
      <Dialog open={isCreateDialogOpen} onOpenChange={setIsCreateDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Create Classroom</DialogTitle>
            <DialogDescription>
              Enter details to create a new classroom.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleCreateSubmit}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="name">Name</Label>
                <Input
                  id="name"
                  value={formData.name}
                  onChange={(e) =>
                    setFormData({ ...formData, name: e.target.value })
                  }
                  placeholder="e.g., AYUR 40TH BATCH"
                  className="border-gray-300 focus:border-primary-600 focus:ring-primary-600"
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="departmentId">Department</Label>
                <Select
                  value={formData.departmentId}
                  onValueChange={(value) =>
                    setFormData({ ...formData, departmentId: value })
                  }
                  required
                >
                  <SelectTrigger className="border-gray-300 focus:border-primary-600 focus:ring-primary-600">
                    <SelectValue placeholder="Select department" />
                  </SelectTrigger>
                  <SelectContent>
                    {departments.map((dept) => (
                      <SelectItem key={dept._id} value={dept._id}>
                        {dept.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label htmlFor="batchId">Batch</Label>
                <Select
                  value={formData.batchId}
                  onValueChange={(value) =>
                    setFormData({ ...formData, batchId: value })
                  }
                  required
                >
                  <SelectTrigger className="border-gray-300 focus:border-primary-600 focus:ring-primary-600">
                    <SelectValue placeholder="Select batch" />
                  </SelectTrigger>
                  <SelectContent>
                    {batches.map((batch) => (
                      <SelectItem key={batch._id} value={batch._id}>
                        {batch.year}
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
                className="border-gray-300 text-gray-700 hover:bg-gray-50"
                onClick={() => setIsCreateDialogOpen(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-primary-600 hover:bg-primary-700 text-white"
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Creating...
                  </>
                ) : (
                  'Create'
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Add Video Dialog */}
      <Dialog open={isAddVideoDialogOpen} onOpenChange={setIsAddVideoDialogOpen}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle>Add Video to Classroom</DialogTitle>
            <DialogDescription>
              Select an existing Vimeo video or upload a new one.
            </DialogDescription>
          </DialogHeader>
          <form onSubmit={handleAddVideoSubmit}>
            <div className="space-y-4 py-4">
              <div className="space-y-2">
                <Label htmlFor="videoId">Select Existing Video</Label>
                <Select
                  value={videoFormData.videoId}
                  onValueChange={(value) => {
                    const video = vimeoVideos.find((v) => v.videoId === value);
                    setVideoFormData({
                      ...videoFormData,
                      videoId: value,
                      title: video?.title || '',
                      file: null,
                    });
                  }}
                >
                  <SelectTrigger className="border-gray-300 focus:border-primary-600 focus:ring-primary-600">
                    <SelectValue placeholder="Select video" />
                  </SelectTrigger>
                  <SelectContent>
                    {vimeoVideos.length === 0 ? (
                      <SelectItem value="loading" disabled>
                        Loading videos...
                      </SelectItem>
                    ) : (
                      vimeoVideos.map((video) => (
                        <SelectItem key={video.videoId} value={video.videoId}>
                          {video.title}
                        </SelectItem>
                      ))
                    )}
                  </SelectContent>
                </Select>
                {hasMoreVideos && (
                  <Button
                    type="button"
                    variant="outline"
                    className="w-full mt-2"
                    onClick={handleLoadMoreVideos}
                  >
                    Load More Videos
                  </Button>
                )}
              </div>
              <div className="space-y-2">
                <Label>Or Upload New Video</Label>
                <Input
                  type="file"
                  accept="video/*"
                  onChange={(e) =>
                    setVideoFormData({
                      ...videoFormData,
                      file: e.target.files[0],
                      videoId: '',
                    })
                  }
                  className="border-gray-300"
                  disabled
                />
                <p className="text-xs text-gray-500">
                  Video upload is not yet available. Please select an existing video.
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="title">Video Title</Label>
                <Input
                  id="title"
                  value={videoFormData.title}
                  onChange={(e) =>
                    setVideoFormData({ ...videoFormData, title: e.target.value })
                  }
                  placeholder="e.g., ADC BATCH CLASS 07"
                  className="border-gray-300 focus:border-primary-600 focus:ring-primary-600"
                  required
                />
              </div>
            </div>
            <DialogFooter>
              <Button
                type="button"
                variant="outline"
                className="border-gray-300 text-gray-700 hover:bg-gray-50"
                onClick={() => setIsAddVideoDialogOpen(false)}
                disabled={isSubmitting}
              >
                Cancel
              </Button>
              <Button
                type="submit"
                className="bg-primary-600 hover:bg-primary-700 text-white"
                disabled={isSubmitting || (!videoFormData.videoId && !videoFormData.file)}
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Adding...
                  </>
                ) : (
                  'Add Video'
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Play Video Dialog */}
      <Dialog open={isPlayVideoDialogOpen} onOpenChange={setIsPlayVideoDialogOpen}>
        <DialogContent className="sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle>{selectedVideo?.title}</DialogTitle>
            <DialogDescription>Watch the video below.</DialogDescription>
          </DialogHeader>
          <div
            className={cn(
              'relative w-full aspect-video rounded-lg overflow-hidden bg-gray-50',
              'border border-gray-200 shadow-sm transition-shadow hover:shadow-md'
            )}
          >
            {videoLoading && (
              <div className="absolute inset-0 flex items-center justify-center bg-gray-100/80">
                <Loader2 className="h-6 w-6 animate-spin text-primary-600" />
              </div>
            )}
            {videoError ? (
              <div className="absolute inset-0 flex items-center justify-center bg-red-50 text-red-600 text-sm">
                Failed to load video
              </div>
            ) : (
              selectedVideo && (
                <Vimeo
                  video={selectedVideo.videoId}
                  className="w-full h-full"
                  autoplay={true}
                  controls
                  color="6b21a8"
                  title={false}
                  byline={false}
                  portrait={false}
                  onReady={handleVideoLoad}
                  onError={handleVideoError}
                />
              )
            )}
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              className="border-gray-300 text-gray-700 hover:bg-gray-50"
              onClick={() => setIsPlayVideoDialogOpen(false)}
            >
              Close
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
      <ScheduleClassDialog
  open={isScheduleDialogOpen}
  onOpenChange={setIsScheduleDialogOpen}
  classroomId={selectedClassroomId}
  video={videoToSchedule}
  onScheduled={(updatedClassroom) => {
    const updatedClassrooms = classrooms.map(cls => 
      cls._id === selectedClassroomId ? updatedClassroom : cls
    );
    setClassrooms(updatedClassrooms);
    groupClassrooms(updatedClassrooms);
  }}
/>
    </MainLayout>
  );
};

export default Classrooms;