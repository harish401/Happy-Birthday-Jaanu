import React, { useState, useEffect } from 'react';
import { Bell, Search, User, KeyRound, Settings } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { useNavigate } from 'react-router-dom';
import io from 'socket.io-client';
import enquiryService from '@/lib/enquiryService';
import { useToast } from '@/components/ui/use-toast';
import { cn } from '@/lib/utils';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import ChangePasswordDialog from '@/components/ChangePasswordDialog';

const Header = () => {
  const { user, logout } = useAuth();
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const navigate = useNavigate();
  const { toast } = useToast();

  // Initialize WebSocket for admins (enquiries) and students (classroom videos)
  useEffect(() => {
    let enquirySocket;
    let classroomSocket;

    // Admin: Connect to /enquiries namespace for enquiry notifications
    if (user?.role === 'admin') {
      enquirySocket = io('https://unique-mentors-backend-14d7.vercel.app/enquiries', {
        auth: { token: user.token },
      });

      enquirySocket.on('connect', () => {
        console.log('Connected to /enquiries namespace');
      });

      enquirySocket.on('newEnquiry', (enquiry) => {
        setNotifications((prev) => [
          { ...enquiry, isRead: false, type: 'enquiry' },
          ...prev,
        ]);
        toast({
          title: 'New Enquiry',
          description: `New enquiry: ${enquiry.subject}`,
        });
      });

      enquirySocket.on('connect_error', (error) => {
        console.error('Enquiry socket connection error:', error);
      });

      // Fetch initial open enquiries
      const fetchOpenEnquiries = async () => {
        try {
          const data = await enquiryService.getAllEnquiries();
          const openEnquiries = data
            .filter((enquiry) => enquiry.status === 'open')
            .map((enquiry) => ({ ...enquiry, isRead: false, type: 'enquiry' }));
          setNotifications((prev) => [...openEnquiries, ...prev]);
        } catch (error) {
          console.error('Failed to fetch open enquiries:', error);
          toast({
            title: 'Error',
            description: 'Failed to load notifications',
            variant: 'destructive',
          });
        }
      };

      fetchOpenEnquiries();
    }

    // Student: Connect to root namespace for classroom video notifications
    if (user?.role === 'student') {
      classroomSocket = io('https://unique-mentors-backend-14d7.vercel.app', {
        auth: { token: user.token },
      });

      classroomSocket.on('connect', () => {
        console.log('Connected to root namespace');
        classroomSocket.emit('join', user.userId); // Changed from user.sub to user.userId
      });

      classroomSocket.on('newVideo', (notification) => {
        console.log('Received newVideo:', notification);
        setNotifications((prev) => [
          {
            _id: `${notification.classroomId}-${notification.videoId}`,
            title: `New video: ${notification.title}`,
            isRead: false,
            createdAt: new Date(notification.createdAt),
            type: 'video',
            classroomId: notification.classroomId,
          },
          ...prev,
        ]);
        toast({
          title: 'New Video',
          description: `Video "${notification.title}" added to your classroom`,
        });
      });

      classroomSocket.on('connect_error', (error) => {
        console.error('Classroom socket connection error:', error);
      });
    }

    // Cleanup WebSocket connections
    return () => {
      if (enquirySocket) enquirySocket.disconnect();
      if (classroomSocket) classroomSocket.disconnect();
    };
  }, [user, toast]);

  // Mark notification as read
  const markAsRead = (id) => {
    setNotifications((prev) =>
      prev.map((notif) => (notif._id === id ? { ...notif, isRead: true } : notif))
    );
  };

  // Clear all notifications
  const clearNotifications = () => {
    setNotifications([]);
  };

  // Handle click on notification
  const handleNotificationClick = (notification) => {
    if (notification.type === 'enquiry') {
      navigate('/admin-enquiries');
    } else if (notification.type === 'video') {
      navigate('/student-classrooms');
    }
    markAsRead(notification._id);
  };

  // Count unread notifications
  const unreadCount = notifications.filter((notif) => !notif.isRead).length;

  return (
    <header className="bg-white border-b border-border h-16 px-6 flex items-center justify-between sticky top-0 z-10">
      <div className="flex items-center gap-4">
        <div className="relative w-64 md:w-80">
          <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            type="search"
            placeholder="Search..."
            className="pl-8 h-9 w-full text-sm"
          />
        </div>
      </div>

      <div className="flex items-center gap-3">
        {(user?.role === 'admin' || user?.role === 'student') && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 h-2 w-2 bg-destructive rounded-full"></span>
                )}
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
              <DropdownMenuLabel className="flex justify-between items-center">
                <span>Notifications</span>
                {notifications.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={clearNotifications}
                    className="text-xs text-muted-foreground"
                  >
                    Clear All
                  </Button>
                )}
              </DropdownMenuLabel>
              <DropdownMenuSeparator />
              {notifications.length === 0 ? (
                <DropdownMenuItem className="text-muted-foreground text-sm">
                  No new notifications
                </DropdownMenuItem>
              ) : (
                notifications.map((notif) => (
                  <DropdownMenuItem
                    key={notif._id}
                    onClick={() => handleNotificationClick(notif)}
                    className={cn(
                      'flex flex-col items-start py-2 cursor-pointer',
                      notif.isRead ? 'bg-muted' : 'bg-background'
                    )}
                  >
                    <span className="font-medium">
                      {notif.type === 'enquiry' ? notif.subject : notif.title}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {notif.type === 'enquiry'
                        ? notif.student
                          ? `From: ${notif.student.name}`
                          : 'Anonymous'
                        : 'New classroom video'}
                    </span>
                    <span className="text-xs text-muted-foreground">
                      {new Date(notif.createdAt).toLocaleString()}
                    </span>
                    {!notif.isRead && (
                      <Button
                        variant="outline"
                        size="sm"
                        className="mt-1 text-xs"
                        onClick={(e) => {
                          e.stopPropagation();
                          markAsRead(notif._id);
                        }}
                      >
                        Mark as Read
                      </Button>
                    )}
                  </DropdownMenuItem>
                ))
              )}
            </DropdownMenuContent>
          </DropdownMenu>
        )}

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <Button variant="ghost" className="gap-2 font-normal">
              <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
                <User className="h-4 w-4 text-white" />
              </div>
              <span className="hidden md:inline">{user?.name}</span>
            </Button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end">
            <DropdownMenuLabel>
              <div className="flex flex-col">
                <span className="font-medium">{user?.name}</span>
                <span className="text-xs text-muted-foreground">{user?.email}</span>
              </div>
            </DropdownMenuLabel>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={() => setIsPasswordDialogOpen(true)}>
              <KeyRound className="h-4 w-4 mr-2" />
              Change Password
            </DropdownMenuItem>
            <DropdownMenuItem>
              <Settings className="h-4 w-4 mr-2" />
              Settings
            </DropdownMenuItem>
            <DropdownMenuSeparator />
            <DropdownMenuItem onClick={logout}>Logout</DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenu>
      </div>

      <ChangePasswordDialog
        isOpen={isPasswordDialogOpen}
        onOpenChange={setIsPasswordDialogOpen}
      />
    </header>
  );
};

export default Header;