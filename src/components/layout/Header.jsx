// import React, { useState, useEffect } from 'react';
// import { Bell, Search, User, KeyRound, Settings } from 'lucide-react';
// import { useAuth } from '@/contexts/AuthContext';
// import { useNavigate } from 'react-router-dom';
// import io from 'socket.io-client';
// import enquiryService from '@/lib/enquiryService';
// import { useToast } from '@/components/ui/use-toast';
// import { cn } from '@/lib/utils';
// import {
//   DropdownMenu,
//   DropdownMenuContent,
//   DropdownMenuItem,
//   DropdownMenuLabel,
//   DropdownMenuSeparator,
//   DropdownMenuTrigger,
// } from '@/components/ui/dropdown-menu';
// import { Input } from '@/components/ui/input';
// import { Button } from '@/components/ui/button';
// import ChangePasswordDialog from '@/components/ChangePasswordDialog';


// const Header = () => {
//   const { user, logout,  } = useAuth(); // Ensure token is available from AuthContext
//   const token= 'bhsjvjfsvnj837984098248929804vmnkdgkmdngd'
//   const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);
//   const [notifications, setNotifications] = useState([]);
//   const navigate = useNavigate();
//   const { toast } = useToast();
//   const [socket, setSocket] = useState(null);
// // const API_URL =import.meta.env.VITE_API_URL;
//   // Initialize WebSocket for admins and students (enquiries and classroom videos)
//   useEffect(() => {
//     console.log('Auth user:', user, 'Token:', token); // Debug user and token

//     let enquirySocket;
//     let classroomSocket;

//     // Connect to /enquiries namespace for enquiry notifications
//     if (user?.role === 'admin' || user?.role === 'student') {
//       enquirySocket = io(`http://localhost:3000/enquiries`, { 
//         reconnection: true,
//         reconnectionAttempts: 5,
//         reconnectionDelay: 1000,
//         auth: { token: `Bearer ${token}` }, // Pass JWT token
//       });

//       enquirySocket.on('connect', () => {
//         console.log('Connected to /enquiries namespace');
//         if (user?._id) {
//           enquirySocket.emit('join', user._id);
//           console.log('Emitted join for userId:', user._id);
//         } else {
//           console.error('No userId available for join');
//         }
//       });

//       // Admin: Listen for new enquiries
//       if (user?.role === 'admin') {
//         enquirySocket.on('newEnquiry', (enquiry) => {
//           console.log('Received newEnquiry:', enquiry);
//           setNotifications((prev) => [
//             { ...enquiry, isRead: false, type: 'enquiry' },
//             ...prev,
//           ]);
//           toast({
//             title: 'New Enquiry',
//             description: `New enquiry: ${enquiry.subject}`,
//           });
//         });
//       }

//       // Student: Listen for enquiry updates
//       if (user?.role === 'student') {
//         enquirySocket.on('enquiryUpdated', (enquiry) => {
//           console.log('Received enquiryUpdated:', enquiry);
//           setNotifications((prev) => [
//             {
//               _id: enquiry._id,
//               title: `Enquiry Updated: ${enquiry.subject}`,
//               isRead: false,
//               createdAt: new Date(enquiry.updatedAt || enquiry.createdAt),
//               type: 'enquiry',
//               status: enquiry.status,
//             },
//             ...prev,
//           ]);
//           toast({
//             title: 'Enquiry Updated',
//             description: `Your enquiry "${enquiry.subject}" has been updated to ${enquiry.status}`,
//           });
//         });
//       }

//       enquirySocket.on('connect_error', (error) => {
//         console.error('Enquiry socket connection error:', error.message);
//         toast({
//           title: 'Connection Error',
//           description: 'Failed to connect to enquiry notifications',
//           variant: 'destructive',
//         });
//       });

//       setSocket(enquirySocket);
//     }

//     // Student: Connect to root namespace for classroom video notifications
//     if (user?.role === 'student' && user?._id && token) {
//       classroomSocket = io(`http://localhost:3000`, {
//         reconnection: true,
//         reconnectionAttempts: 5,
//         reconnectionDelay: 1000,
//         // auth: { token: `Bearer ${token}` }, // Pass JWT token
//       });

//       classroomSocket.on('connect', () => {
//         console.log('Connected to root namespace');
//         classroomSocket.emit('join', user._id);
//         console.log('Emitted join for userId:', user._id);
//       });

//       classroomSocket.on('newVideo', (notification) => {
//         console.log('Received newVideo:', notification);
//         setNotifications((prev) => [
//           {
//             _id: notification._id,
//             title: notification.title,
//             isRead: false,
//             createdAt: new Date(notification.createdAt),
//             type: 'video',
//             classroomId: notification.classroomId,
//             status: notification.status,
//           },
//           ...prev,
//         ]);
//         toast({
//           title: 'New Video',
//           description: `Video "${notification.title}" added to your classroom`,
//         });
//       });

//       classroomSocket.on('connect_error', (error) => {
//         console.error('Classroom socket connection error:', error.message);
//         toast({
//           title: 'Connection Error',
//           description: 'Failed to connect to notifications server',
//           variant: 'destructive',
//         });
//       });

//       classroomSocket.on('error', (error) => {
//         console.error('Classroom socket error:', error.message);
//         toast({
//           title: 'Socket Error',
//           description: error.message,
//           variant: 'destructive',
//         });
//       });
//     }

//     // Admin: Fetch initial open enquiries
//     if (user?.role === 'admin') {
//       const fetchOpenEnquiries = async () => {
//         try {
//           const data = await enquiryService.getAllEnquiries();
//           const openEnquiries = data
//             .filter((enquiry) => enquiry.status === 'open')
//             .map((enquiry) => ({ ...enquiry, isRead: false, type: 'enquiry' }));
//           setNotifications((prev) => [...openEnquiries, ...prev]);
//         } catch (error) {
//           console.error('Failed to fetch open enquiries:', error);
//           toast({
//             title: 'Error',
//             description: 'Failed to load notifications',
//             variant: 'destructive',
//           });
//         }
//       };
//       fetchOpenEnquiries();
//     }

//     // Cleanup WebSocket connections
//     return () => {
//       if (enquirySocket) enquirySocket.disconnect();
//       if (classroomSocket) classroomSocket.disconnect();
//     };
//   }, [user, token, toast]);

//   // Debug notifications
//   useEffect(() => {
//     console.log('Notifications state:', notifications);
//   }, [notifications]);

//   // Test toast
//   const testNotification = () => {
//     toast({
//       title: 'Test Notification',
//       description: 'This is a test toast',
//     });
//   };

//   // Mark notification as read
//   const markAsRead = (id) => {
//     setNotifications((prev) =>
//       prev.map((notif) => (notif._id === id ? { ...notif, isRead: true } : notif))
//     );
//   };

//   // Clear all notifications
//   const clearNotifications = () => {
//     setNotifications([]);
//   };

//   // Handle click on notification
//   const handleNotificationClick = (notification) => {
//     if (notification.type === 'enquiry') {
//       navigate(user?.role === 'admin' ? '/admin-enquiries' : '/student-enquiries');
//     } else if (notification.type === 'video') {
//       navigate(`/student-classrooms/${notification.classroomId}`); // Navigate to specific classroom
//     }
//     markAsRead(notification._id);
//   };

//   // Count unread notifications
//   const unreadCount = notifications.filter((notif) => !notif.isRead).length;

//   return (
//     <header className="bg-white border-b border-border h-16 px-6 flex items-center justify-between sticky top-0 z-10">
//       <div className="flex items-center gap-4">
//         <div className="relative w-64 md:w-80">
//           <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
//           <Input
//             type="search"
//             placeholder="Search..."
//             className="pl-8 h-9 w-full text-sm"
//           />
//         </div>
//       </div>

//       <div className="flex items-center gap-3">
//         {(user?.role === 'admin' || user?.role === 'student') && (
//           <>
//             <DropdownMenu>
//               <DropdownMenuTrigger asChild>
//                 <Button variant="ghost" size="icon" className="relative">
//                   <Bell className="h-5 w-5" />
//                   {unreadCount > 0 && (
//                     <span className="absolute top-1 right-1 h-2 w-2 bg-destructive rounded-full"></span>
//                   )}
//                 </Button>
//               </DropdownMenuTrigger>
//               <DropdownMenuContent align="end" className="w-80">
//                 <DropdownMenuLabel className="flex justify-between items-center">
//                   <span>Notifications</span>
//                   {notifications.length > 0 && (
//                     <Button
//                       variant="ghost"
//                       size="sm"
//                       onClick={clearNotifications}
//                       className="text-xs text-muted-foreground"
//                     >
//                       Clear All
//                     </Button>
//                   )}
//                 </DropdownMenuLabel>
//                 <DropdownMenuSeparator />
//                 {notifications.length === 0 ? (
//                   <DropdownMenuItem className="text-muted-foreground text-sm">
//                     No new notifications
//                   </DropdownMenuItem>
//                 ) : (
//                   notifications.map((notif) => (
//                     <DropdownMenuItem
//                       key={notif._id}
//                       onClick={() => handleNotificationClick(notif)}
//                       className={cn(
//                         'flex flex-col items-start py-2 cursor-pointer',
//                         notif.isRead ? 'bg-muted' : 'bg-background'
//                       )}
//                     >
//                       <span className="font-medium">{notif.title}</span>
//                       <span className="text-xs text-muted-foreground">
//                         {notif.type === 'enquiry'
//                           ? notif.status
//                             ? `Status: ${notif.status}${notif.subject ? ` - ${notif.subject}` : ''}${
//                                 notif.student?.name ? ` by ${notif.student.name}` : ''
//                               }`
//                             : 'New enquiry'
//                           : `Video status: ${notif.status}`}
//                       </span>
//                       <span className="text-xs text-muted-foreground">
//                         {new Date(notif.createdAt).toLocaleString()}
//                       </span>
//                       {!notif.isRead && (
//                         <Button
//                           variant="outline"
//                           size="sm"
//                           className="mt-1 text-xs"
//                           onClick={(e) => {
//                             e.stopPropagation();
//                             markAsRead(notif._id);
//                           }}
//                         >
//                           Mark as Read
//                         </Button>
//                       )}
//                     </DropdownMenuItem>
//                   ))
//                 )}
//               </DropdownMenuContent>
//             </DropdownMenu>
//           </>
//         )}

//         <DropdownMenu>
//           <DropdownMenuTrigger asChild>
//             <Button variant="ghost" className="gap-2 font-normal">
//               <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center">
//                 <User className="h-4 w-4 text-white" />
//               </div>
//               <span className="hidden md:inline">{user?.name}</span>
//             </Button>
//           </DropdownMenuTrigger>
//           <DropdownMenuContent align="end">
//             <DropdownMenuLabel>
//               <div className="flex flex-col">
//                 <span className="font-medium">{user?.name}</span>
//                 <span className="text-xs text-muted-foreground">{user?.email}</span>
//               </div>
//             </DropdownMenuLabel>
//             <DropdownMenuSeparator />
//             <DropdownMenuItem onClick={() => setIsPasswordDialogOpen(true)}>
//               <KeyRound className="h-4 w-4 mr-2" />
//               Change Password
//             </DropdownMenuItem>
//             <DropdownMenuItem>
//               <Settings className="h-4 w-4 mr-2" />
//               Settings
//             </DropdownMenuItem>
//             <DropdownMenuSeparator />
//             <DropdownMenuItem onClick={logout}>Logout</DropdownMenuItem>
//           </DropdownMenuContent>
//         </DropdownMenu>
//       </div>

//       <ChangePasswordDialog
//         isOpen={isPasswordDialogOpen}
//         onOpenChange={setIsPasswordDialogOpen}
//       />
//     </header>
//   );
// };

// export default Header;

import React, { useState, useEffect } from 'react';
import { Bell, Search, User, KeyRound, Settings, Menu, MessageSquare } from 'lucide-react';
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
import GoogleTranslate from '@/GoogleTranslate';

const Header = ({ toggleMobileSidebar }) => {
  const { user, logout } = useAuth();
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const navigate = useNavigate();
  const { toast } = useToast();
  const [socket, setSocket] = useState(null);

  useEffect(() => {
    console.log('Auth user:', JSON.stringify(user, null, 2));

    let enquirySocket;
    let classroomSocket;

    const token = user?.token || localStorage.getItem('token');
    if (!token) {
      console.error('No token available for socket connection');
      toast({
        title: 'Error',
        description: 'Authentication token missing. Please log in again.',
        variant: 'destructive',
      });
      navigate('/login');
      return;
    }

    if (user?.role === 'admin' || user?.role === 'student') {
      enquirySocket = io(`https://unique-mentors-backend-262670566314.asia-south1.run.app/enquiries`, {
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
        auth: { token: `Bearer ${token}` },
      });

      enquirySocket.on('connect', () => {
        console.log('Connected to /enquiries namespace');
        if (user?._id) {
          enquirySocket.emit('join', user._id);
          console.log('Emitted join for userId:', user._id);
        } else {
          console.error('No userId available for join');
        }
      });

      if (user?.role === 'admin') {
        enquirySocket.on('newEnquiry', (enquiry) => {
          console.log('Received newEnquiry:', enquiry);
          setNotifications((prev) => [
            { ...enquiry, isRead: false, type: 'enquiry' },
            ...prev,
          ]);
          toast({
            title: 'New Enquiry',
            description: `New enquiry: ${enquiry.subject}`,
          });
        });
      }

      if (user?.role === 'student') {
        enquirySocket.on('enquiryUpdated', (enquiry) => {
          console.log('Received enquiryUpdated:', enquiry);
          setNotifications((prev) => [
            {
              _id: enquiry._id,
              title: `Enquiry Updated: ${enquiry.subject}`,
              isRead: false,
              createdAt: new Date(enquiry.updatedAt || enquiry.createdAt),
              type: 'enquiry',
              status: enquiry.status,
            },
            ...prev,
          ]);
          toast({
            title: 'Enquiry Updated',
            description: `Your enquiry "${enquiry.subject}" has been updated to ${enquiry.status}`,
          });
        });
      }

      enquirySocket.on('connect_error', (error) => {
        console.error('Enquiry socket connection error:', error.message);
        // toast({
        //   title: 'Connection Error',
        //   description: 'Failed to connect to enquiry notifications',
        //   variant: 'destructive',
        // });
      });

      enquirySocket.on('error', (data) => {
        console.error('Enquiry socket error:', data?.message || 'Unknown error');
        // toast({
        //   title: 'Notification Error',
        //   description: data?.message || 'Unknown error',
        //   variant: 'destructive',
        // });
      });

      setSocket(enquirySocket);
    }

    if (user?.role === 'student' && user?._id) {
      classroomSocket = io(`https://unique-mentors-backend-262670566314.asia-south1.run.app`, {
        reconnection: true,
        reconnectionAttempts: 5,
        reconnectionDelay: 1000,
        auth: { token: `Bearer ${token}` },
      });

      classroomSocket.on('connect', () => {
        console.log('Connected to root namespace');
        classroomSocket.emit('join', user._id);
        console.log('Emitted join for userId:', user._id);
      });

      classroomSocket.on('newVideo', (notification) => {
        console.log('Received newVideo:', JSON.stringify(notification, null, 2));
        setNotifications((prev) => [
          {
            _id: `${notification.classroomId}-${notification.videoId}-${Date.now()}`,
            title: notification.title,
            isRead: false,
            createdAt: new Date(notification.createdAt),
            type: 'video',
            classroomId: notification.classroomId,
            status: notification.status,
          },
          ...prev,
        ]);
        toast({
          title: 'New Video',
          description: `Video "${notification.title}" added to your classroom`,
        });
      });

      classroomSocket.on('connect_error', (error) => {
        console.error('Classroom socket connection error:', error.message);
        // toast({
        //   title: 'Connection Error',
        //   description: 'Failed to connect to notifications server',
        //   variant: 'destructive',
        // });
      });

      classroomSocket.on('error', (data) => {
        console.error('Classroom socket error:', data?.message || 'Unknown error');
        // toast({
        //   title: 'Socket Error',
        //   description: data?.message || 'Unknown error',
        //   variant: 'destructive',
        // });
      });
    }

    if (user?.role === 'admin') {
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

    return () => {
      if (enquirySocket) enquirySocket.disconnect();
      if (classroomSocket) classroomSocket.disconnect();
    };
  }, [user, toast, navigate]);

  useEffect(() => {
    console.log('Notifications state:', notifications);
  }, [notifications]);

  const markAsRead = (id) => {
    setNotifications((prev) =>
      prev.map((notif) => (notif._id === id ? { ...notif, isRead: true } : notif)),
    );
  };

  const clearNotifications = () => {
    setNotifications([]);
  };

  const handleNotificationClick = (notification) => {
    if (notification.type === 'enquiry') {
      navigate(user?.role === 'admin' ? '/admin-enquiries' : '/student-enquiries');
    } else if (notification.type === 'video') {
      navigate(`/student-classrooms/${notification.classroomId}`);
    }
    markAsRead(notification._id);
  };

  const unreadCount = notifications.filter((notif) => !notif.isRead).length;

  return (
    <header className="bg-white border-b border-border h-16 px-6 flex items-center justify-between sticky top-0 z-10">
      <div className="flex items-center gap-4">
        <Button
          variant="ghost"
          size="icon"
          className="sm:hidden"
          onClick={toggleMobileSidebar}
        >
          <Menu className="h-6 w-6" />
        </Button>
        <div className="relative w-64 md:w-80">
          <Search className="absolute left-2 top-1/2 transform -translate-y-1/2 text-muted-foreground h-4 w-4" />
          <Input
            type="search"
            placeholder="Search..."
            className="pl-8 h-9 w-full text-sm"
          />
        </div>
        <GoogleTranslate/>
      </div>

      <div className="flex items-center gap-3">
        {user?.role === 'admin' && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/batch-messaging')}
            className="relative hover:bg-primary/10"
            title="Batch Messages"
          >
            <MessageSquare className="h-5 w-5 text-primary" />
          </Button>
        )}
        
        {(user?.role === 'admin' || user?.role === 'student') && (
          <>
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
                        notif.isRead ? 'bg-muted' : 'bg-background',
                      )}
                    >
                      <span className="font-medium">{notif.title}</span>
                      <span className="text-xs text-muted-foreground">
                        {notif.type === 'enquiry'
                          ? notif.status
                            ? `Status: ${notif.status}${notif.subject ? ` - ${notif.subject}` : ''}${
                                notif.student?.name ? ` by ${notif.student.name}` : ''
                              }`
                            : 'New enquiry'
                          : `Video status: ${notif.status}`}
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
          </>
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