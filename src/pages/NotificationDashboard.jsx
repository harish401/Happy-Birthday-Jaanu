import React, { useEffect, useState } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/components/ui/use-toast';
import notificationService from '@/lib/notificationService';
import batchService from '@/lib/batchService';
import studentService from '@/lib/studentService';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs';
import {
  Bell,
  Send,
  CheckCircle,
  Clock,
  AlertCircle,
  Download,
  Users,
  RefreshCw,
  Plus,
  Trash2,
  FileText,
  Edit,
  Calendar
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCaption,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Avatar } from '@/components/ui/avatar';
import { format } from 'date-fns';
import { useForm } from 'react-hook-form';

// Notification Status Badge Component
const StatusBadge = ({ status }) => {
  const getStatusStyles = () => {
    switch (status?.toLowerCase()) {
      case 'sent':
        return { variant: 'success', icon: <CheckCircle className="h-3 w-3 mr-1" /> };
      case 'pending':
        return { variant: 'warning', icon: <Clock className="h-3 w-3 mr-1" /> };
      case 'scheduled':
        return { variant: 'default', icon: <Calendar className="h-3 w-3 mr-1" /> };
      case 'failed':
        return { variant: 'destructive', icon: <AlertCircle className="h-3 w-3 mr-1" /> };
      default:
        return { variant: 'secondary', icon: null };
    }
  };

  const { variant, icon } = getStatusStyles();

  return (
    <Badge variant={variant} className="flex items-center">
      {icon}
      {status}
    </Badge>
  );
};

// NotificationCard Component
const NotificationCard = ({ notification, onAction }) => {
  return (
    <Card className="mb-4">
      <CardHeader className="pb-2">
        <div className="flex justify-between items-center">
          <CardTitle className="text-lg font-medium">{notification.title}</CardTitle>
          <StatusBadge status={notification.status} />
        </div>
        <CardDescription>
          {notification.scheduledFor ? (
            <span>Scheduled for {format(new Date(notification.scheduledFor), 'PPP p')}</span>
          ) : (
            <span>Created {format(new Date(notification.createdAt), 'PPP')}</span>
          )}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-muted-foreground mb-2">{notification.message}</p>
        <div className="flex flex-wrap gap-2">
          {notification.targetStudents?.length > 0 && (
            <Badge variant="outline" className="flex items-center">
              <Users className="h-3 w-3 mr-1" />
              {notification.targetStudents.length} students
            </Badge>
          )}
          {notification.targetBatches?.length > 0 && (
            <Badge variant="outline" className="flex items-center">
              <Users className="h-3 w-3 mr-1" />
              {notification.targetBatches.length} batches
            </Badge>
          )}
          {notification.priority && (
            <Badge variant={notification.priority === 'high' ? 'destructive' : 'secondary'}>
              {notification.priority} priority
            </Badge>
          )}
        </div>
      </CardContent>
      <CardFooter className="flex justify-end space-x-2 pt-0">
        {notification.status === 'pending' && (
          <Button size="sm" onClick={() => onAction('send', notification._id)}>
            <Send className="h-4 w-4 mr-1" /> Send Now
          </Button>
        )}
        {notification.status === 'failed' && (
          <Button size="sm" onClick={() => onAction('resend', notification._id)}>
            <RefreshCw className="h-4 w-4 mr-1" /> Resend
          </Button>
        )}
        <Button size="sm" variant="outline" onClick={() => onAction('delete', notification._id)}>
          <Trash2 className="h-4 w-4" />
        </Button>
      </CardFooter>
    </Card>
  );
};

// Template Card Component
const TemplateCard = ({ template, onAction }) => {
  return (
    <Card className="mb-4">
      <CardHeader className="pb-2">
        <CardTitle className="text-lg font-medium">{template.name}</CardTitle>
        <CardDescription>Template ID: {template._id}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="bg-muted p-3 rounded-md mb-3">
          <p className="text-sm font-medium mb-1">{template.title}</p>
          <p className="text-sm text-muted-foreground">{template.content}</p>
        </div>
        {template.metadata && (
          <div className="text-xs text-muted-foreground">
            <span className="font-medium">Variables: </span>
            {Object.keys(template.metadata).join(', ')}
          </div>
        )}
      </CardContent>
      <CardFooter className="flex justify-end space-x-2 pt-0">
        <Button size="sm" variant="outline" onClick={() => onAction('edit', template)}>
          <Edit className="h-4 w-4 mr-1" /> Edit
        </Button>
        <Button size="sm" variant="outline" onClick={() => onAction('use', template)}>
          <Send className="h-4 w-4 mr-1" /> Use
        </Button>
        <Button size="sm" variant="destructive" onClick={() => onAction('delete', template._id)}>
          <Trash2 className="h-4 w-4" />
        </Button>
      </CardFooter>
    </Card>
  );
};

// Create Notification Form
const CreateNotificationForm = ({ onSubmit, templates = [], closeDialog }) => {
  const [batches, setBatches] = useState([]);
  const [students, setStudents] = useState([]);
  const [selectedBatches, setSelectedBatches] = useState([]);
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [loadingBatches, setLoadingBatches] = useState(false);
  const [loadingStudents, setLoadingStudents] = useState(false);
  const [studentSearch, setStudentSearch] = useState('');
  const [batchSearch, setBatchSearch] = useState('');

  const form = useForm({
    defaultValues: {
      title: '',
      message: '',
      priority: 'normal',
      targetType: 'specific',
      schedule: false,
      scheduledFor: '',
    },
  });

  // Fetch batches on component mount
  useEffect(() => {
    const fetchBatches = async () => {
      try {
        setLoadingBatches(true);
        const batchData = await batchService.getAll();
        setBatches(batchData || []);
      } catch (error) {
        console.error('Failed to fetch batches:', error);
      } finally {
        setLoadingBatches(false);
      }
    };
    fetchBatches();
  }, []);

  // Fetch students on component mount
  useEffect(() => {
    const fetchStudents = async () => {
      try {
        setLoadingStudents(true);
        const studentData = await studentService.getAll();
        setStudents(studentData || []);
      } catch (error) {
        console.error('Failed to fetch students:', error);
      } finally {
        setLoadingStudents(false);
      }
    };
    fetchStudents();
  }, []);

  const handleTemplateSelect = (templateId) => {
    const template = templates.find(t => t._id === templateId);
    if (template && template.data) {
      form.setValue('title', template.data.title);
      form.setValue('message', template.data.content);
    }
  };

  const handleBatchSelect = (batchId) => {
    setSelectedBatches(prev => {
      if (prev.includes(batchId)) {
        return prev.filter(id => id !== batchId);
      } else {
        return [...prev, batchId];
      }
    });
  };

  const handleStudentSelect = (studentId) => {
    setSelectedStudents(prev => {
      if (prev.includes(studentId)) {
        return prev.filter(id => id !== studentId);
      } else {
        return [...prev, studentId];
      }
    });
  };

  const targetType = form.watch('targetType');
  const schedule = form.watch('schedule');

  // Filter students based on search
  const filteredStudents = students.filter(student => 
    student.name?.toLowerCase().includes(studentSearch.toLowerCase()) ||
    student.email?.toLowerCase().includes(studentSearch.toLowerCase())
  );

  // Filter batches based on search
  const filteredBatches = batches.filter(batch => 
    batch.year?.toString().includes(batchSearch.toLowerCase()) ||
    batch.department?.name?.toLowerCase().includes(batchSearch.toLowerCase())
  );

  const handleFormSubmit = (data) => {
    onSubmit(data, selectedBatches, selectedStudents);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(handleFormSubmit)} className="space-y-4">
        {templates.length > 0 && (
          <FormField
            control={form.control}
            name="template"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Use Template</FormLabel>
                <Select onValueChange={(value) => handleTemplateSelect(value)}>
                  <FormControl>
                    <SelectTrigger>
                      <SelectValue placeholder="Select a template" />
                    </SelectTrigger>
                  </FormControl>
                  <SelectContent>
                    {templates.map((template) => (
                      <SelectItem key={template._id} value={template._id}>
                        {template.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </FormItem>
            )}
          />
        )}
        
        <FormField
          control={form.control}
          name="title"
          rules={{ required: 'Title is required' }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notification Title</FormLabel>
              <FormControl>
                <Input placeholder="Enter notification title" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="message"
          rules={{ required: 'Message is required' }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notification Message</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Enter your message here"
                  className="resize-none"
                  rows={4}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="priority"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Priority</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select priority" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="low">Low</SelectItem>
                  <SelectItem value="normal">Normal</SelectItem>
                  <SelectItem value="high">High</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="targetType"
          render={({ field }) => (
            <FormItem>
              <FormLabel>Target</FormLabel>
              <Select onValueChange={field.onChange} defaultValue={field.value}>
                <FormControl>
                  <SelectTrigger>
                    <SelectValue placeholder="Select target type" />
                  </SelectTrigger>
                </FormControl>
                <SelectContent>
                  <SelectItem value="specific">Specific Students</SelectItem>
                  <SelectItem value="batch">Batch</SelectItem>
                </SelectContent>
              </Select>
              <FormMessage />
            </FormItem>
          )}
        />
        
        {targetType === 'specific' && (
          <FormItem>
            <FormLabel>Target Students</FormLabel>
            <div className="space-y-3">
              {/* Search Input */}
              <div className="relative">
                {/* <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" /> */}
                <Input
                  placeholder="Search students by name or email..."
                  value={studentSearch}
                  onChange={(e) => setStudentSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
              
              {loadingStudents ? (
                <div className="flex items-center gap-2 p-3 border rounded-md bg-muted/30">
                  <div className="animate-spin h-4 w-4 border-2 border-primary border-t-transparent rounded-full" />
                  <span className="text-sm text-muted-foreground">Loading students...</span>
                </div>
              ) : (
                <div className="border rounded-md">
                  {/* Select All / Deselect All */}
                  <div className="p-3 border-b bg-muted/30">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">
                        {filteredStudents.length} student(s) found
                      </span>
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const allFilteredIds = filteredStudents.map(s => s._id);
                            setSelectedStudents(prev => {
                              const newSelected = [...prev];
                              allFilteredIds.forEach(id => {
                                if (!newSelected.includes(id)) {
                                  newSelected.push(id);
                                }
                              });
                              return newSelected;
                            });
                          }}
                        >
                          Select All
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const allFilteredIds = filteredStudents.map(s => s._id);
                            setSelectedStudents(prev => 
                              prev.filter(id => !allFilteredIds.includes(id))
                            );
                          }}
                        >
                          Deselect All
                        </Button>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-3 max-h-60 overflow-y-auto">
                    {filteredStudents.length === 0 ? (
                      <p className="text-sm text-muted-foreground text-center py-4">
                        {studentSearch ? 'No students match your search' : 'No students available'}
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {filteredStudents.map((student) => (
                          <div key={student._id} className="flex items-center space-x-2 p-2 hover:bg-muted/50 rounded">
                            <input
                              type="checkbox"
                              id={`student-${student._id}`}
                              checked={selectedStudents.includes(student._id)}
                              onChange={() => handleStudentSelect(student._id)}
                              className="h-4 w-4"
                            />
                            <label
                              htmlFor={`student-${student._id}`}
                              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex-1"
                            >
                              <div>
                                <div className="font-medium">{student.name}</div>
                                <div className="text-xs text-muted-foreground">{student.email}</div>
                              </div>
                            </label>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
              {selectedStudents.length > 0 && (
                <div className="flex items-center gap-2 p-2 bg-primary/10 rounded">
                  <Users className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium text-primary">
                    {selectedStudents.length} student(s) selected
                  </span>
                </div>
              )}
            </div>
          </FormItem>
        )}
        
        {targetType === 'batch' && (
          <FormItem>
            <FormLabel>Target Batches</FormLabel>
            <div className="space-y-3">
              {/* Search Input */}
              <div className="relative">
                {/* <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" /> */}
                <Input
                  placeholder="Search batches by year or department..."
                  value={batchSearch}
                  onChange={(e) => setBatchSearch(e.target.value)}
                  className="pl-10"
                />
              </div>
              
              {loadingBatches ? (
                <div className="flex items-center gap-2 p-3 border rounded-md bg-muted/30">
                  <div className="animate-spin h-4 w-4 border-2 border-primary border-t-transparent rounded-full" />
                  <span className="text-sm text-muted-foreground">Loading batches...</span>
                </div>
              ) : (
                <div className="border rounded-md">
                  {/* Select All / Deselect All */}
                  <div className="p-3 border-b bg-muted/30">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium">
                        {filteredBatches.length} batch(es) found
                      </span>
                      <div className="flex gap-2">
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const allFilteredIds = filteredBatches.map(b => b._id);
                            setSelectedBatches(prev => {
                              const newSelected = [...prev];
                              allFilteredIds.forEach(id => {
                                if (!newSelected.includes(id)) {
                                  newSelected.push(id);
                                }
                              });
                              return newSelected;
                            });
                          }}
                        >
                          Select All
                        </Button>
                        <Button
                          type="button"
                          variant="outline"
                          size="sm"
                          onClick={() => {
                            const allFilteredIds = filteredBatches.map(b => b._id);
                            setSelectedBatches(prev => 
                              prev.filter(id => !allFilteredIds.includes(id))
                            );
                          }}
                        >
                          Deselect All
                        </Button>
                      </div>
                    </div>
                  </div>
                  
                  <div className="p-3 max-h-60 overflow-y-auto">
                    {filteredBatches.length === 0 ? (
                      <p className="text-sm text-muted-foreground text-center py-4">
                        {batchSearch ? 'No batches match your search' : 'No batches available'}
                      </p>
                    ) : (
                      <div className="space-y-2">
                        {filteredBatches.map((batch) => (
                          <div key={batch._id} className="flex items-center space-x-2 p-2 hover:bg-muted/50 rounded">
                            <input
                              type="checkbox"
                              id={`batch-${batch._id}`}
                              checked={selectedBatches.includes(batch._id)}
                              onChange={() => handleBatchSelect(batch._id)}
                              className="h-4 w-4"
                            />
                            <label
                              htmlFor={`batch-${batch._id}`}
                              className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70 cursor-pointer flex-1"
                            >
                              <div>
                                <div className="font-medium">{batch.year}</div>
                                <div className="text-xs text-muted-foreground">{batch.department?.name || 'No Department'}</div>
                              </div>
                            </label>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              )}
              {selectedBatches.length > 0 && (
                <div className="flex items-center gap-2 p-2 bg-primary/10 rounded">
                  <Users className="h-4 w-4 text-primary" />
                  <span className="text-sm font-medium text-primary">
                    {selectedBatches.length} batch(es) selected
                  </span>
                </div>
              )}
            </div>
          </FormItem>
        )}
        
        <FormField
          control={form.control}
          name="schedule"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center space-x-2 space-y-0">
              <FormControl>
                <input
                  type="checkbox"
                  checked={field.value}
                  onChange={field.onChange}
                  className="h-4 w-4"
                />
              </FormControl>
              <FormLabel className="font-normal">Schedule for later</FormLabel>
            </FormItem>
          )}
        />
        
        {schedule && (
          <FormField
            control={form.control}
            name="scheduledFor"
            rules={{ required: 'Schedule time is required' }}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Schedule Date & Time</FormLabel>
                <FormControl>
                  <Input type="datetime-local" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        )}
        
        <DialogFooter>
          <Button type="button" variant="outline" onClick={closeDialog}>
            Cancel
          </Button>
          <Button 
            type="submit"
            disabled={
              (targetType === 'specific' && selectedStudents.length === 0) ||
              (targetType === 'batch' && selectedBatches.length === 0)
            }
          >
            {schedule ? 'Schedule Notification' : 'Send Notification'}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  );
};

// Create Template Form
const CreateTemplateForm = ({ onSubmit, initialData, closeDialog }) => {
  const form = useForm({
    defaultValues: {
      name: initialData?.name || '',
      title: initialData?.title || '',
      content: initialData?.content || '',
      isActive: initialData?.isActive !== false,
    },
  });

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
        <FormField
          control={form.control}
          name="name"
          rules={{ required: 'Name is required' }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Template Name</FormLabel>
              <FormControl>
                <Input placeholder="Enter template name" {...field} />
              </FormControl>
              <FormDescription>
                A unique identifier for this template
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="title"
          rules={{ required: 'Title is required' }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notification Title</FormLabel>
              <FormControl>
                <Input placeholder="Enter notification title" {...field} />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="content"
          rules={{ required: 'Content is required' }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Notification Content</FormLabel>
              <FormControl>
                <Textarea
                  placeholder="Enter the template content"
                  className="resize-none"
                  rows={4}
                  {...field}
                />
              </FormControl>
              <FormDescription>
                You can use variables like {'{studentName}'} in your template
              </FormDescription>
              <FormMessage />
            </FormItem>
          )}
        />
        
        <FormField
          control={form.control}
          name="isActive"
          render={({ field }) => (
            <FormItem className="flex flex-row items-center space-x-2 space-y-0">
              <FormControl>
                <input
                  type="checkbox"
                  checked={field.value}
                  onChange={field.onChange}
                  className="h-4 w-4"
                />
              </FormControl>
              <FormLabel className="font-normal">Active</FormLabel>
            </FormItem>
          )}
        />
        
        <DialogFooter>
          <Button type="button" variant="outline" onClick={closeDialog}>
            Cancel
          </Button>
          <Button type="submit">
            {initialData ? 'Update Template' : 'Create Template'}
          </Button>
        </DialogFooter>
      </form>
    </Form>
  );
};

// Main NotificationDashboard Component
const NotificationDashboard = () => {
  const { user } = useAuth();
  const { toast } = useToast();
  const [notifications, setNotifications] = useState([]);
  const [templates, setTemplates] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState('notifications');
  const [dialogOpen, setDialogOpen] = useState(false);
  const [templateDialogOpen, setTemplateDialogOpen] = useState(false);
  const [editingTemplate, setEditingTemplate] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    sent: 0,
    pending: 0,
    failed: 0
  });

  const fetchNotifications = async () => {
    try {
      setLoading(true);
      const data = await notificationService.getAdminNotifications();
      setNotifications(data.notifications || []);
      
      // Calculate stats
      const total = data.notifications?.length || 0;
      const sent = data.notifications?.filter(n => n.status === 'sent').length || 0;
      const pending = data.notifications?.filter(n => n.status === 'pending').length || 0;
      const failed = data.notifications?.filter(n => n.status === 'failed').length || 0;
      
      setStats({ total, sent, pending, failed });
    } catch (error) {
      console.error('Failed to fetch notifications:', error);
      toast({
        title: 'Error',
        description: 'Failed to load notifications',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchTemplates = async () => {
    try {
      setLoading(true);
      const data = await notificationService.getNotificationResources(1, 20, 'TEMPLATE');
      setTemplates(data.resources || []);
    } catch (error) {
      console.error('Failed to fetch templates:', error);
      toast({
        title: 'Error',
        description: 'Failed to load templates',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (user?.role === 'admin') {
      fetchNotifications();
      fetchTemplates();
    }
  }, [user]);

  const handleNotificationAction = async (action, id) => {
    try {
      if (action === 'send') {
        await notificationService.sendNotification(id);
        toast({
          title: 'Success',
          description: 'Notification sent successfully',
        });
      } else if (action === 'resend') {
        await notificationService.resendNotification(id);
        toast({
          title: 'Success',
          description: 'Notification resent successfully',
        });
      } else if (action === 'delete') {
        // Implement delete functionality
        toast({
          title: 'Info',
          description: 'Delete functionality not implemented yet',
        });
      }
      
      // Refresh notifications
      fetchNotifications();
    } catch (error) {
      console.error(`Failed to ${action} notification:`, error);
      toast({
        title: 'Error',
        description: `Failed to ${action} notification`,
        variant: 'destructive',
      });
    }
  };

  const handleTemplateAction = async (action, templateOrId) => {
    try {
      if (action === 'edit') {
        setEditingTemplate(templateOrId);
        setTemplateDialogOpen(true);
      } else if (action === 'use') {
        setDialogOpen(true);
        // Template will be selected in the form
      } else if (action === 'delete') {
        await notificationService.deleteResource(templateOrId);
        toast({
          title: 'Success',
          description: 'Template deleted successfully',
        });
        fetchTemplates();
      }
    } catch (error) {
      console.error(`Failed to ${action} template:`, error);
      toast({
        title: 'Error',
        description: `Failed to ${action} template`,
        variant: 'destructive',
      });
    }
  };

  const handleCreateNotification = async (data, selectedBatches, selectedStudents) => {
    try {
      const payload = {
        title: data.title,
        message: data.message,
        priority: data.priority,
        targetStudents: data.targetType === 'specific' ? selectedStudents : [],
        targetBatches: data.targetType === 'batch' ? selectedBatches : [],
      };
      
      if (data.schedule && data.scheduledFor) {
        payload.scheduledFor = new Date(data.scheduledFor).toISOString();
        await notificationService.createNotification(payload);
        toast({
          title: 'Success',
          description: 'Notification scheduled successfully',
        });
      } else {
        await notificationService.sendDirectMessage(payload);
        toast({
          title: 'Success',
          description: 'Notification sent successfully',
        });
      }
      
      setDialogOpen(false);
      fetchNotifications();
    } catch (error) {
      console.error('Failed to create notification:', error);
      toast({
        title: 'Error',
        description: 'Failed to create notification',
        variant: 'destructive',
      });
    }
  };

  const handleCreateTemplate = async (data) => {
    try {
        const payload = {
            name: data.name,
            type: 'TEMPLATE',
            isActive: data.isActive,
            data: {                   // ← Store template content in data field
              title: data.title,
              content: data.content,
              variables: []           // ← Add support for variables
            }
          };
      
      if (editingTemplate) {
        await notificationService.updateResource(editingTemplate._id, payload);
        toast({
          title: 'Success',
          description: 'Template updated successfully',
        });
      } else {
        await notificationService.createResource(payload);
        toast({
          title: 'Success',
          description: 'Template created successfully',
        });
      }
      
      setTemplateDialogOpen(false);
      setEditingTemplate(null);
      fetchTemplates();
    } catch (error) {
      console.error('Failed to save template:', error);
      toast({
        title: 'Error',
        description: 'Failed to save template',
        variant: 'destructive',
      });
    }
  };

  if (loading && notifications.length === 0) {
    return (
      <MainLayout>
        <div className="flex h-[calc(100vh-6rem)] items-center justify-center">
          <div className="animate-spin h-10 w-10 border-4 border-primary border-t-transparent rounded-full"></div>
        </div>
      </MainLayout>
    );
  }

  const statusCards = [
    {
      title: 'Total Notifications',
      value: stats.total,
      icon: <Bell className="h-4 w-4 text-primary" />,
      description: 'All notifications',
    },
    {
      title: 'Successfully Sent',
      value: stats.sent,
      icon: <CheckCircle className="h-4 w-4 text-secondary" />,
      description: 'Delivered notifications',
    },
    {
      title: 'Pending',
      value: stats.pending,
      icon: <Clock className="h-4 w-4 text-amber-500" />,
      description: 'Scheduled notifications',
    },
    {
      title: 'Failed',
      value: stats.failed,
      icon: <AlertCircle className="h-4 w-4 text-destructive" />,
      description: 'Failed to deliver',
    },
  ];

  return (
    <MainLayout requiredRole="admin">
      <div className="mb-8">
        <h1 className="text-3xl font-heading font-bold mb-1">Notification Dashboard</h1>
        <p className="text-muted-foreground">
          Manage and send notifications to students
        </p>
      </div>

      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4 mb-8">
        {statusCards.map((card, index) => (
          <Card key={index}>
            <CardHeader className="pb-2">
              <div className="flex items-center justify-between">
                <CardTitle className="text-lg font-medium">{card.title}</CardTitle>
                <div className="h-8 w-8 rounded bg-primary/10 flex items-center justify-center">
                  {card.icon}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{card.value}</div>
              <CardDescription className="mt-1">
                {card.description}
              </CardDescription>
            </CardContent>
          </Card>
        ))}
      </div>

      <Tabs defaultValue="notifications" className="w-full" onValueChange={setActiveTab}>
        <div className="flex justify-between items-center mb-4">
          <TabsList>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
            <TabsTrigger value="templates">Templates</TabsTrigger>
          </TabsList>

          {activeTab === 'notifications' && (
            <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
              <DialogTrigger asChild>
                <Button className="ml-auto">
                  <Plus className="h-4 w-4 mr-1" /> New Notification
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[900px] max-h-[90vh]">
                <DialogHeader>
                  <DialogTitle>Create New Notification</DialogTitle>
                  <DialogDescription>
                    Create a new notification to send to students
                  </DialogDescription>
                </DialogHeader>
                <ScrollArea className="max-h-[75vh]">
                  <CreateNotificationForm 
                    onSubmit={handleCreateNotification}
                    templates={templates}
                    closeDialog={() => setDialogOpen(false)}
                  />
                </ScrollArea>
              </DialogContent>
            </Dialog>
          )}

          {activeTab === 'templates' && (
            <Dialog open={templateDialogOpen} onOpenChange={setTemplateDialogOpen}>
              <DialogTrigger asChild>
                <Button className="ml-auto" onClick={() => setEditingTemplate(null)}>
                  <Plus className="h-4 w-4 mr-1" /> New Template
                </Button>
              </DialogTrigger>
              <DialogContent className="sm:max-w-[600px]">
                <DialogHeader>
                  <DialogTitle>{editingTemplate ? 'Edit' : 'Create'} Template</DialogTitle>
                  <DialogDescription>
                    {editingTemplate ? 'Update existing' : 'Create a new'} notification template
                  </DialogDescription>
                </DialogHeader>
                <ScrollArea className="max-h-[70vh]">
                  <CreateTemplateForm 
                    onSubmit={handleCreateTemplate}
                    initialData={editingTemplate}
                    closeDialog={() => {
                      setTemplateDialogOpen(false);
                      setEditingTemplate(null);
                    }}
                  />
                </ScrollArea>
              </DialogContent>
            </Dialog>
          )}
        </div>

        <TabsContent value="notifications" className="space-y-4 mt-0">
          <Card>
            <CardHeader>
              <CardTitle>Recent Notifications</CardTitle>
              <CardDescription>
                View and manage your notification history
              </CardDescription>
            </CardHeader>
            <CardContent>
              {notifications.length > 0 ? (
                <div className="space-y-4">
                  {notifications.map((notification) => (
                    <NotificationCard 
                      key={notification._id} 
                      notification={notification}
                      onAction={handleNotificationAction}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <Bell className="h-12 w-12 mx-auto mb-4 text-muted-foreground/60" />
                  <p className="mb-2 font-medium">No notifications found</p>
                  <p className="text-sm">Create a new notification to get started</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="templates" className="space-y-4 mt-0">
          <Card>
            <CardHeader>
              <CardTitle>Notification Templates</CardTitle>
              <CardDescription>
                Manage reusable notification templates
              </CardDescription>
            </CardHeader>
            <CardContent>
              {templates.length > 0 ? (
                <div className="space-y-4">
                  {templates.map((template) => (
                    <TemplateCard 
                      key={template._id} 
                      template={template}
                      onAction={handleTemplateAction}
                    />
                  ))}
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <FileText className="h-12 w-12 mx-auto mb-4 text-muted-foreground/60" />
                  <p className="mb-2 font-medium">No templates found</p>
                  <p className="text-sm">Create a new template to get started</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </MainLayout>
  );
};

export default NotificationDashboard;
