import React, { useState, useEffect, useCallback } from "react";
import {
  Bell,
  Search,
  User,
  KeyRound,
  Settings,
  Menu,
  MessageSquare,
} from "lucide-react";
import { useAuth } from "@/contexts/AuthContext";
import { useNavigate } from "react-router-dom";
import enquiryService from "@/lib/enquiryService";
import { useToast } from "@/components/ui/use-toast";
import { cn } from "@/lib/utils";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import ChangePasswordDialog from "@/components/ChangePasswordDialog";
import GoogleTranslate from "@/GoogleTranslate";
import { useSSENotifications } from './useSSENotifications'


const Header = ({ toggleMobileSidebar }) => {
  const { user, logout } = useAuth();
  const [isPasswordDialogOpen, setIsPasswordDialogOpen] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const navigate = useNavigate();
  const { toast } = useToast();


  // Handle SSE notifications - use useCallback to prevent recreating on every render
  const handleSSENotification = useCallback(
    (data, eventType) => {
      console.log("Handling SSE notification:", { data, eventType });


      switch (eventType) {
        case "newVideo":
          if (user?.role === "student") {
            setNotifications((prev) => [
              {
                _id:
                  data._id ||
                  `${data.classroomId}-${data.videoId}-${Date.now()}`,
                title: data.title || "New Video Available",
                isRead: false,
                createdAt: new Date(data.createdAt || Date.now()),
                type: "video",
                classroomId: data.classroomId,
                videoId: data.videoId,
                status: data.status,
              },
              ...prev,
            ]);
            toast({
              title: "New Video",
              description:
                data.title || "A new video has been added to your classroom",
            });
          }
          break;


        case "batchMessage":
          if (user?.role === "student") {
            setNotifications((prev) => [
              {
                _id: data._id || `batch-${data.batchId}-${Date.now()}`,
                title: "New Batch Message",
                message: data.message,
                isRead: false,
                createdAt: new Date(data.createdAt || Date.now()),
                type: "batchMessage",
                batchId: data.batchId,
                sender: data.sender,
              },
              ...prev,
            ]);
            toast({
              title: "New Batch Message",
              description: `Message from ${
                data.sender
              }: ${data.message?.substring(0, 50)}${
                data.message?.length > 50 ? "..." : ""
              }`,
            });
          }
          break;


        case "newEnquiry":
          if (user?.role === "admin") {
            setNotifications((prev) => [
              {
                ...data,
                isRead: false,
                type: "enquiry",
                createdAt: new Date(data.createdAt || Date.now()),
              },
              ...prev,
            ]);
            toast({
              title: "New Enquiry",
              description: `New enquiry: ${data.subject || "No subject"}`,
            });
          }
          break;


        case "enquiryUpdated":
          if (user?.role === "student") {
            setNotifications((prev) => [
              {
                _id: data._id,
                title: `Enquiry Updated: ${data.subject || "Your enquiry"}`,
                isRead: false,
                createdAt: new Date(
                  data.updatedAt || data.createdAt || Date.now()
                ),
                type: "enquiry",
                status: data.status,
                subject: data.subject,
              },
              ...prev,
            ]);
            toast({
              title: "Enquiry Updated",
              description: `Your enquiry "${
                data.subject || "has been"
              }" updated to ${data.status}`,
            });
          }
          break;


        case "examScheduled":
          if (user?.role === "student") {
            console.log("📋 Received examScheduled notification:", data);
            setNotifications((prev) => [
              {
                _id: data._id || `exam-${Date.now()}`,
                title: "New Exam Scheduled",
                isRead: false,
                createdAt: new Date(data.scheduledDate || Date.now()),
                type: "exam",
                examId: data._id,
                examTitle: data.title,
                scheduledDate: data.scheduledDate,
                duration: data.duration,
                status: data.status,
              },
              ...prev,
            ]);
            toast({
              title: "New Exam Scheduled",
              description: `Exam: ${data.title} - ${
                data.scheduledDate
                  ? new Date(data.scheduledDate).toLocaleDateString()
                  : "Date TBD"
              }`,
            });
          }
          break;


        case "examStatusUpdated":
          if (user?.role === "student") {
            setNotifications((prev) => [
              {
                _id: `${data._id}-update-${Date.now()}`,
                title: "Exam Status Updated",
                isRead: false,
                createdAt: new Date(data.updatedAt || Date.now()),
                type: "exam",
                examId: data._id,
                examTitle: data.title,
                status: data.status,
                updatedAt: data.updatedAt,
              },
              ...prev,
            ]);
            toast({
              title: "Exam Status Updated",
              description: `Exam "${data.title}" is now ${data.status}`,
            });
          }
          break;
        case "paymentReminder":
          if (user?.role === "student") {
            setNotifications((prev) => [
              {
                _id: data._id || `payment-${Date.now()}`,
                title: "Payment Reminder",
                isRead: false,
                createdAt: new Date(data.createdAt || Date.now()),
                type: "payment",
                studentName: data.studentName,
                remainingBalance: data.remainingBalance,
                totalFee: data.totalFee,
                totalPaid: data.totalPaid,
                dueDate: data.dueDate,
              },
              ...prev,
            ]);
            toast({
              title: "Payment Reminder",
              description: `You have a remaining balance of ₹${data.remainingBalance}. Total fee: ₹${data.totalFee}`,
            });
          }
          break;


        case "adminMessage":
          // Handle admin messages for ALL users (removed role restriction)
          console.log("[SSE] Received adminMessage:", data);
          setNotifications((prev) => [
            {
              _id: data.notificationId || `admin-message-${Date.now()}`,
              title: data.title || "Admin Message",
              message: data.message,
              isRead: false,
              createdAt: new Date(data.timestamp || Date.now()),
              type: "adminMessage",
              priority: data.priority || "normal",
              sender: "Admin",
            },
            ...prev,
          ]);
          toast({
            title: data.title || "Admin Message",
            description: data.message?.substring(0, 100) + (data.message?.length > 100 ? "..." : ""),
            variant: data.priority === "high" ? "destructive" : "default",
          });
          break;


        case "connected":
          console.log("SSE connection confirmed:", data);
          break;
          case 'studyMaterialScheduled':
            if (user?.role === 'student') {
              setNotifications(prev => [
                {
                  _id: data._id || `study-${Date.now()}`,
                  title: `Study Material Scheduled: ${data.title || 'New Material'}`,
                  isRead: false,
                  createdAt: new Date(data.startDate || Date.now()),
                  type: 'studyMaterial',
                  status: data.status, // 'scheduled'
                  category: data.category,
                  topic: data.topic,
                  startDate: data.startDate,
                  endDate: data.endDate,
                },
                ...prev,
              ]);
              // toast({
              //   title: 'Study Material Scheduled',
              //   description: `${data.title || 'A study material'} scheduled ${
              //     data.startDate ? `from ${new Date(data.startDate).toLocaleString()}` : ''
              //   }${
              //     data.endDate ? ` to ${new Date(data.endDate).toLocaleString()}` : ''
              //   }`,
              // });
            }
            break;
          
          case 'studyMaterialAvailable':
            if (user?.role === 'student') {
              setNotifications(prev => [
                {
                  _id: data._id || `study-${Date.now()}`,
                  title: `Study Material Available: ${data.title || 'New Material'}`,
                  isRead: false,
                  createdAt: new Date(), // Now available
                  type: 'studyMaterial',
                  status: data.status, // 'active'
                  category: data.category,
                  topic: data.topic,
                },
                ...prev,
              ]);
              // toast({
              //   title: 'Study Material Available',
              //   description: data.title || 'A study material is now available',
              // });
            }
            break;
          
          case 'studyMaterialExpired':
            if (user?.role === 'student') {
              setNotifications(prev => [
                {
                  _id: data._id || `study-${Date.now()}`,
                  title: `Study Material Expired: ${data.title || 'Material'}`,
                  isRead: false,
                  createdAt: new Date(), // Expired now
                  type: 'studyMaterial',
                  status: data.status, // 'expired'
                  category: data.category,
                  topic: data.topic,
                },
                ...prev,
              ]);
              // toast({
              //   title: 'Study Material Expired',
              //   description: data.title || 'A study material has expired',
              // });
            }
            break;

        default:
          console.log("Unknown SSE event type:", eventType, data);
      }
    },
    [user?.role, toast]
  );


  // Initialize SSE connection - only connect if user exists and has an ID
  const { connectionStatus } = useSSENotifications(
    user?._id,
    handleSSENotification,
    {
      enableLogging: true,
      maxReconnectAttempts: 3,
      reconnectDelay: 3000,
    }
  );


  // Fetch initial notifications for admin users
  useEffect(() => {
    if (user?.role === "admin") {
      const fetchOpenEnquiries = async () => {
        try {
          const data = await enquiryService.getAllEnquiries();
          const openEnquiries = data
            .filter((enquiry) => enquiry.status === "open")
            .map((enquiry) => ({ ...enquiry, isRead: false, type: "enquiry" }));
          setNotifications((prev) => [...openEnquiries, ...prev]);
        } catch (error) {
          console.error("Failed to fetch open enquiries:", error);
          toast({
            title: "Error",
            description: "Failed to load notifications",
            variant: "destructive",
          });
        }
      };
      fetchOpenEnquiries();
    }
  }, [user?.role, toast]);


  const markAsRead = useCallback((id) => {
    setNotifications((prev) =>
      prev.map((notif) =>
        notif._id === id ? { ...notif, isRead: true } : notif
      )
    );
  }, []);


  const clearNotifications = useCallback(() => {
    setNotifications([]);
  }, []);


  const handleNotificationClick = useCallback(
    (notification) => {
      if (notification.type === "enquiry") {
        navigate(
          user?.role === "admin" ? "/admin-enquiries" : "/student-enquiries"
        );
      } else if (notification.type === "video") {
        navigate(`/student-classrooms/${notification.classroomId}`);
      } else if (notification.type === "batchMessage") {
        navigate("/batch-messages");
      } else if (notification.type === "exam") {
        navigate(`/exams/${notification.examId}`);
      }
      markAsRead(notification._id);
    },
    [navigate, user?.role, markAsRead]
  );


  const unreadCount = notifications.filter((notif) => !notif.isRead).length;


  return (
    <header className=" border-b border-border h-16 px-6 flex items-center justify-between sticky top-0 z-10">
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
        <GoogleTranslate />
      </div>


      <div className="flex items-center gap-3">
        {user?.role === "admin" && (
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate("/batch-messaging")}
            className="relative hover:bg-primary/10"
            title="Batch Messages"
          >
            <MessageSquare className="h-5 w-5 text-primary" />
          </Button>
        )}


        {(user?.role === "admin" || user?.role === "student") && (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" className="relative">
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute top-1 right-1 h-2 w-2 bg-destructive rounded-full"></span>
                )}
                {/* Connection status indicator */}
                <span
                  className={cn(
                    "absolute bottom-0 right-0 h-2 w-2 rounded-full",
                    connectionStatus === "connected"
                      ? "bg-green-500"
                      : connectionStatus === "connecting" ||
                        connectionStatus === "reconnecting"
                      ? "bg-yellow-500"
                      : "bg-red-500"
                  )}
                  title={`SSE Status: ${connectionStatus}`}
                />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-80">
              <DropdownMenuLabel className="flex justify-between items-center">
                <span>Notifications</span>
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "text-xs px-2 py-1 rounded",
                      connectionStatus === "connected"
                        ? "bg-green-100 text-green-800"
                        : connectionStatus === "connecting" ||
                          connectionStatus === "reconnecting"
                        ? "bg-yellow-100 text-yellow-800"
                        : "bg-red-100 text-red-800"
                    )}
                  >
                    {connectionStatus}
                  </span>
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
                </div>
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
                      "flex flex-col items-start py-2 cursor-pointer",
                      notif.isRead ? "bg-muted" : "bg-background"
                    )}
                  >
                    <span className="font-medium">{notif.title}</span>
                    <span className="text-xs text-muted-foreground">
                    {notif.type === "enquiry"
  ? notif.status
    ? `Status: ${notif.status}${
        notif.subject ? ` - ${notif.subject}` : ""
      }${
        notif.student?.name
          ? ` by ${notif.student.name}`
          : ""
      }`
    : "New enquiry"
  : notif.type === "batchMessage"
  ? `Batch message from ${
      notif.sender
    }: ${notif.message?.substring(0, 30)}...`
  : notif.type === "exam"
  ? `Exam: ${notif.examTitle || "Scheduled"} - Status: ${
      notif.status
    }${
      notif.scheduledDate
        ? ` - ${new Date(
            notif.scheduledDate
          ).toLocaleDateString()}`
        : ""
    }`
  : notif.type === "payment"
  ? `Payment Due: ₹${notif.remainingBalance} remaining${
      notif.dueDate
        ? ` - Due: ${new Date(notif.dueDate).toLocaleDateString()}`
        : ""
    }`
  : notif.type === "adminMessage"
  ? `${notif.message?.substring(0, 50)}${notif.message?.length > 50 ? "..." : ""}`
  : `Video status: ${notif.status}`
}
                        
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
                <span className="text-xs text-muted-foreground">
                  {user?.email}
                </span>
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
