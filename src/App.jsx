
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider, useAuth } from "./contexts/AuthContext";

// Pages
import Login from "./pages/Login";
import Dashboard from "./pages/Dashboard";
import Departments from "./pages/Departments";
import Batches from "./pages/Batches";
import Students from "./pages/Students";
import Staff from "./pages/Staff";
import StudentProfile from "./pages/StudentProfile";
import StaffProfile from "./pages/StaffProfile";
import NotFound from "./pages/NotFound";
import Settings from "./pages/Settings";
import Enquiries from "./pages/Enquiries";
import AdminEnquiries from "./pages/AdminEnquiries";
import Classrooms from "./pages/ClassRoom";
import StudentClassrooms from "./pages/StudentClassroom";
import StudentDashboard from "./pages/StudentDashboard";
import Landing from "./Landing";
import FinishingSchool from "./Landing/FinishingSchools";
import ProfessionalServices from "./Landing/ProfessionalServices";


import ScheduleExam from "./pages/ScheduleExam";
import DownloadQuestionPaper from "./pages/DownloadQuestionPaper";
import ExamsStudent from "./pages/ExamStudent";
import TakeExam from "./pages/TakeExam";
import ExamsAdmin from "./pages/ExamAdmin";
import { TermsProvider } from "./contexts/TermContext";
import ExamResults from "./pages/Exams/ExamResults";
import ExamHistory from "./pages/Exams/ExamHistory";
import Chatbot from "./components/layout/Chatbot";
import StudentsSummary from "./pages/StudentsSummary";
import CreateQuestionScreen from "./pages/Exams/ManageQuestion";
import ManageQuestionPapers from "./pages/Exams/ManageQuestionPapers";
import VideoPlayerPage from "./pages/Vc";
import RecycleBin from "./pages/recycle/Recycle";
import BatchMessaging from "./pages/BatchMessaging";
import AdminStudyMaterials from "./pages/AdminStudyMaterial";
import StudentStudyMaterials from "./pages/StudentStudyMaterial";
import NotificationDashboard from "./pages/NotificationDashboard";
import AssessmentTest from "./pages/AssestmentTest";
import BatchAssessmentReport from "./pages/BatchAssessmentReport";
import StudentAssessmentReport from "./pages/StudentAssestmentReport";
import AdminStudentReports from "./pages/AdminStudentReports";
import SameTypeComparison from "./pages/Sametype";
import AdminAssessmentSetup from "./pages/Assestment/AdminSetup";


const queryClient = new QueryClient();

const AppContent = () => {
  const { user } = useAuth();
  const { forcedLogoutInfo, setForcedLogoutInfo } = useAuth();
  return (
    <>
      <Routes>
        {/* Public routes */}
        <Route path="/" element={<Landing />} />
        <Route path="/login" element={<Login />} />
        <Route path="/finishing-school" element={<FinishingSchool />} />
        <Route path="/professional-services" element={<ProfessionalServices />} />
        {/* Protected routes */}
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/student-dashboard" element={<StudentDashboard />} />
        <Route path="/departments" element={<Departments />} />
        <Route path="/batches" element={<Batches />} />
        <Route path="/students" element={<Students />} />
        <Route path="/classroom" element={<Classrooms />} />
        <Route path="/student-classroom" element={<StudentClassrooms />} />
        <Route path="/staff" element={<Staff />} />
        <Route path="/student-profile" element={<StudentProfile />} />
        <Route path="/staff-profile" element={<StaffProfile />} />
        <Route path="/settings" element={<Settings />} />
        <Route path="/enquiries" element={<Enquiries />} />
        <Route path="/admin-enquiries" element={<AdminEnquiries />} />
        <Route path="/exams" element={<ExamsAdmin />} />
        <Route path="/create-question" element={<CreateQuestionScreen />} />
        <Route path="/create-question-paper" element={<ManageQuestionPapers />} />
        <Route path="/exams/schedule-exam" element={<ScheduleExam />} />
        <Route path="/exams/download-question-paper" element={<DownloadQuestionPaper />} />
        <Route path="/student-exams" element={<ExamsStudent />} />
        <Route path="/student-exams/take/:examScheduleId" element={<TakeExam />} />
        <Route path="/student-exams/results/:resultId" element={<ExamResults />} />
        <Route path="/student-exams/history" element={<ExamHistory />} />
        <Route path="/students/:studentId" element={<StudentsSummary />} />
        <Route path="/student/video/:classroomId/:videoId" element={<VideoPlayerPage/>} />
        <Route path="/recycle-bin" element={<RecycleBin />} />
        <Route path="/batch-messaging" element={<BatchMessaging />} />
        {/* Catch-all route */}
        <Route path="/admin-study-materials" element={<AdminStudyMaterials />} />
<Route path="/student-study-materials" element={<StudentStudyMaterials />} />
      <Route path="/notification-dashboard" element={<NotificationDashboard />} />
        <Route path="*" element={<NotFound />} />
        <Route path="/assessment-test" element={<AssessmentTest />} />
        <Route path="/batch-assessment-report" element={<BatchAssessmentReport />} />
        <Route path="/student-assessment-report" element={<StudentAssessmentReport />} />
        <Route path="/admin-student-reports" element={<AdminStudentReports />} />
        <Route path="/same-type-comparison" element={<SameTypeComparison />} />
        {/* <Route path="/admin-setup" element={<AdminAssessmentSetup />} /> */}
           </Routes>
      {user && !user?.role === 'student' && <Chatbot />}
      
    </>
  );
};

const App = () => (
  <TermsProvider>
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter >
          <AuthProvider>
            <AppContent />
          </AuthProvider>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  </TermsProvider>
);

export default App;

// import React, { useState, useEffect, useRef, useCallback } from 'react';
// import io from 'socket.io-client';

// const API_BASE_URL = 'http://localhost:3000';
// let socket = null;

// // Utils
// const idEq = (a, b) => String(a) === String(b);
// const getOtherParticipant = (chat, meId) =>
//   chat?.participants?.find((p) => !idEq(p._id, meId));

// const formatLastSeen = (date) => {
//   if (!date) return 'last seen recently';
//   const d = new Date(date);
//   const diff = Date.now() - d.getTime();
//   const mins = Math.floor(diff / 60000);
//   if (mins < 1) return 'last seen just now';
//   if (mins < 60) return `last seen ${mins} min${mins > 1 ? 's' : ''} ago`;
//   const hours = Math.floor(mins / 60);
//   if (hours < 24) return `last seen ${hours} hour${hours > 1 ? 's' : ''} ago`;
//   const days = Math.floor(hours / 24);
//   return `last seen ${days} day${days > 1 ? 's' : ''} ago`;
// };

// // API helpers
// const api = {
//   getHeaders: (includeAuth = true) => {
//     const headers = { 'Content-Type': 'application/json' };
//     if (includeAuth) {
//       const token = localStorage.getItem('token');
//       if (token) headers['Authorization'] = `Bearer ${token}`;
//     }
//     return headers;
//   },

//   auth: {
//     sendOTP: async (email) => {
//       const res = await fetch(`${API_BASE_URL}/auth/send-otp`, {
//         method: 'POST',
//         headers: api.getHeaders(false),
//         body: JSON.stringify({ email }),
//       });
//       if (!res.ok) throw new Error(await res.text() || 'Failed to send OTP');
//       return res.json();
//     },
//     verifyOTP: async (email, otp, name) => {
//       const res = await fetch(`${API_BASE_URL}/auth/verify-otp`, {
//         method: 'POST',
//         headers: api.getHeaders(false),
//         body: JSON.stringify({ email, otp, name }),
//       });
//       if (!res.ok) throw new Error(await res.text() || 'Failed to verify OTP');
//       return res.json();
//     },
//   },

//   users: {
//     getProfile: async () => {
//       const res = await fetch(`${API_BASE_URL}/users/profile`, {
//         headers: api.getHeaders(),
//       });
//       if (!res.ok) throw new Error(await res.text() || 'Failed to get profile');
//       return res.json();
//     },
//     updateProfile: async (data) => {
//       const res = await fetch(`${API_BASE_URL}/users/profile`, {
//         method: 'PUT',
//         headers: api.getHeaders(),
//         body: JSON.stringify(data),
//       });
//       if (!res.ok) throw new Error(await res.text() || 'Failed to update profile');
//       return res.json();
//     },
//   },

//   friends: {
//     sendRequest: async (email) => {
//       const res = await fetch(`${API_BASE_URL}/friends/request`, {
//         method: 'POST',
//         headers: api.getHeaders(),
//         body: JSON.stringify({ email }),
//       });
//       if (!res.ok) throw new Error(await res.text() || 'Failed to send request');
//       return res.json();
//     },
//     getRequests: async () => {
//       const res = await fetch(`${API_BASE_URL}/friends/requests`, {
//         headers: api.getHeaders(),
//       });
//       if (!res.ok) throw new Error(await res.text() || 'Failed to get requests');
//       return res.json();
//     },
//     getSentRequests: async () => {
//       const res = await fetch(`${API_BASE_URL}/friends/sent-requests`, {
//         headers: api.getHeaders(),
//       });
//       if (!res.ok) throw new Error(await res.text() || 'Failed to get sent requests');
//       return res.json();
//     },
//     acceptRequest: async (id) => {
//       const res = await fetch(`${API_BASE_URL}/friends/request/${id}/accept`, {
//         method: 'PUT',
//         headers: api.getHeaders(),
//       });
//       if (!res.ok) throw new Error(await res.text() || 'Failed to accept');
//       const text = await res.text();
//       return text ? JSON.parse(text) : { success: true };
//     },
//     rejectRequest: async (id) => {
//       const res = await fetch(`${API_BASE_URL}/friends/request/${id}/reject`, {
//         method: 'PUT',
//         headers: api.getHeaders(),
//       });
//       if (!res.ok) throw new Error(await res.text() || 'Failed to reject');
//       const text = await res.text();
//       return text ? JSON.parse(text) : { success: true };
//     },
//     getFriends: async () => {
//       const res = await fetch(`${API_BASE_URL}/friends`, {
//         headers: api.getHeaders(),
//       });
//       if (!res.ok) throw new Error(await res.text() || 'Failed to get friends');
//       return res.json();
//     },
//   },

//   chats: {
//     search: async (email) => {
//       const res = await fetch(`${API_BASE_URL}/chats/search?email=${encodeURIComponent(email)}`, {
//         headers: api.getHeaders(),
//       });
//       if (!res.ok) throw new Error(await res.text() || 'Failed to search users');
//       return res.json();
//     },
//     create: async (userId) => {
//       const res = await fetch(`${API_BASE_URL}/chats/create`, {
//         method: 'POST',
//         headers: api.getHeaders(),
//         body: JSON.stringify({ userId }),
//       });
//       if (!res.ok) throw new Error(await res.text() || 'Failed to create chat');
//       return res.json();
//     },
//     getAll: async () => {
//       const res = await fetch(`${API_BASE_URL}/chats`, {
//         headers: api.getHeaders(),
//       });
//       if (!res.ok) throw new Error(await res.text() || 'Failed to get chats');
//       return res.json();
//     },
//     getById: async (chatId) => {
//       const res = await fetch(`${API_BASE_URL}/chats/${chatId}`, {
//         headers: api.getHeaders(),
//       });
//       if (!res.ok) throw new Error(await res.text() || 'Failed to get chat');
//       return res.json();
//     },
//   },

//   messages: {
//     getMessages: async (chatId, limit = 50, before = null) => {
//       let url = `${API_BASE_URL}/messages/${chatId}?limit=${limit}`;
//       if (before) url += `&before=${before}`;
//       const res = await fetch(url, { headers: api.getHeaders() });
//       if (!res.ok) throw new Error(await res.text() || 'Failed to get messages');
//       return res.json();
//     },
//     markAsRead: async (chatId) => {
//       const res = await fetch(`${API_BASE_URL}/messages/${chatId}/read`, {
//         method: 'POST',
//         headers: api.getHeaders(),
//       });
//       if (!res.ok) throw new Error(await res.text() || 'Failed to mark read');
//       const text = await res.text();
//       return text ? JSON.parse(text) : { success: true };
//     },
//   },

//   status: {
//     create: async (mediaUrl, mediaType, privacy) => {
//       const res = await fetch(`${API_BASE_URL}/status`, {
//         method: 'POST',
//         headers: api.getHeaders(),
//         body: JSON.stringify({ mediaUrl, mediaType, privacy }),
//       });
//       if (!res.ok) throw new Error(await res.text() || 'Failed to create status');
//       return res.json();
//     },
//     getFeed: async () => {
//       const res = await fetch(`${API_BASE_URL}/status`, {
//         headers: api.getHeaders(),
//       });
//       if (!res.ok) throw new Error(await res.text() || 'Failed to get feed');
//       return res.json();
//     },
//     getMy: async () => {
//       const res = await fetch(`${API_BASE_URL}/status/my`, {
//         headers: api.getHeaders(),
//       });
//       if (!res.ok) throw new Error(await res.text() || 'Failed to get my statuses');
//       return res.json();
//     },
//     markViewed: async (statusId) => {
//       const res = await fetch(`${API_BASE_URL}/status/${statusId}/view`, {
//         method: 'PUT',
//         headers: api.getHeaders(),
//       });
//       if (!res.ok) throw new Error(await res.text() || 'Failed to mark viewed');
//       const text = await res.text();
//       return text ? JSON.parse(text) : { success: true };
//     },
//     getViewers: async (statusId) => {
//       const res = await fetch(`${API_BASE_URL}/status/${statusId}/viewers`, {
//         headers: api.getHeaders(),
//       });
//       if (!res.ok) throw new Error(await res.text() || 'Failed to get viewers');
//       return res.json();
//     },
//   },

//   upload: {
//     media: async (file, type) => {
//       const fd = new FormData();
//       fd.append('file', file);
//       fd.append('type', type);
//       const res = await fetch(`${API_BASE_URL}/upload/media`, {
//         method: 'POST',
//         headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
//         body: fd,
//       });
//       if (!res.ok) throw new Error(await res.text() || 'Failed to upload media');
//       return res.json();
//     },
//   },

//   notifications: {
//     getUnreadCount: async () => {
//       const res = await fetch(`${API_BASE_URL}/notifications/unread-count`, {
//         headers: api.getHeaders(),
//       });
//       if (!res.ok) throw new Error(await res.text() || 'Failed to get notif count');
//       return res.json();
//     },
//   },
// };

// function App() {
//   // Auth
//   const [isAuthenticated, setIsAuthenticated] = useState(false);
//   const [authStep, setAuthStep] = useState('email');
//   const [authEmail, setAuthEmail] = useState('');
//   const [authOTP, setAuthOTP] = useState('');
//   const [authName, setAuthName] = useState('');

//   // Socket and connection
//   const [socketConnected, setSocketConnected] = useState(false);
//   const [joinedChats, setJoinedChats] = useState(new Set());

//   // UI state
//   const [error, setError] = useState(null);
//   const [isLoading, setIsLoading] = useState(false);

//   // Data state
//   const [currentUser, setCurrentUser] = useState(null);
//   const [activeView, setActiveView] = useState('chats'); // chats | status | friends | profile

//   // Chats/messages
//   const [chats, setChats] = useState([]);
//   const [selectedChat, setSelectedChat] = useState(null);
//   const [messages, setMessages] = useState([]);
//   const [messageInput, setMessageInput] = useState('');
//   const [typingUsers, setTypingUsers] = useState({});

//   // Friends
//   const [friends, setFriends] = useState([]);
//   const [friendRequests, setFriendRequests] = useState([]);
//   const [sentRequests, setSentRequests] = useState([]);
//   const [searchEmail, setSearchEmail] = useState('');
//   const [searchResults, setSearchResults] = useState([]);

//   // Status
//   const [statusFeed, setStatusFeed] = useState([]);
//   const [myStatuses, setMyStatuses] = useState([]);
//   const [selectedStatus, setSelectedStatus] = useState(null);
//   const [statusViewers, setStatusViewers] = useState([]);

//   // Upload
//   const [isUploading, setIsUploading] = useState(false);
//   const [uploadProgress] = useState(0);

//   // Refs
//   const messagesEndRef = useRef(null);
//   const fileInputRef = useRef(null);
//   const statusFileInputRef = useRef(null);

//   // Initialize socket
//   const initializeSocket = useCallback(() => {
//     const token = localStorage.getItem('token');
//     if (!token) return;

//     if (socket && socket.connected) return;

//     if (socket) {
//       socket.removeAllListeners();
//       socket.disconnect();
//     }

//     socket = io(API_BASE_URL, {
//       auth: { token },
//       transports: ['websocket', 'polling'],
//       reconnection: true,
//       reconnectionAttempts: 5,
//       reconnectionDelay: 1000,
//     });

//     socket.on('connect', () => {
//       setSocketConnected(true);
//       setError(null);
//       joinedChats.forEach((chatId) => socket.emit('joinChat', { chatId }));
//     });

//     socket.on('disconnect', () => {
//       setSocketConnected(false);
//     });

//     socket.on('connect_error', (err) => {
//       setSocketConnected(false);
//       setError(err?.message || 'Socket connection error');
//     });

//     // New message
//     socket.on('newMessage', (msg) => {
//       setMessages((prev) => [...prev, msg]);

//       // Update chat preview
//       setChats((prev) =>
//         prev.map((c) =>
//           idEq(c._id, msg.chat) ? { ...c, lastMessage: msg.content, lastMessageAt: msg.createdAt } : c
//         )
//       );

//       // If I received it: ack delivered and (if chat open) mark read
//       if (!idEq(msg.sender?._id, currentUser?._id)) {
//         socket.emit('messageDelivered', { messageId: msg._id, chatId: msg.chat });
//         if (idEq(selectedChat?._id, msg.chat)) {
//           socket.emit('messageRead', { chatId: msg.chat });
//         }
//       }
//     });

//     // Delivered ack
//     socket.on('messageDelivered', ({ messageId, chatId, userId }) => {
//       // mark delivered for our outgoing messages
//       setMessages((prev) =>
//         prev.map((m) => {
//           if (idEq(m._id, messageId) && idEq(m.chat, chatId)) {
//             const deliveredTo = Array.isArray(m.deliveredTo) ? m.deliveredTo : [];
//             if (!deliveredTo.some((x) => idEq(x, userId))) {
//               return { ...m, deliveredTo: [...deliveredTo, userId] };
//             }
//           }
//           return m;
//         })
//       );
//     });

//     // Read ack
//     socket.on('messagesRead', ({ chatId, userId }) => {
//       // if another user read my messages in this chat => mark my messages as read
//       setMessages((prev) =>
//         prev.map((m) => {
//           if (idEq(m.chat, chatId) && idEq(m.sender?._id, currentUser?._id)) {
//             const readBy = Array.isArray(m.readBy) ? m.readBy : [];
//             if (!readBy.some((x) => idEq(x, userId))) {
//               return { ...m, read: true, readBy: [...readBy, userId] };
//             }
//             return { ...m, read: true };
//           }
//           return m;
//         })
//       );
//     });

//     // Typing
//     socket.on('userTyping', ({ userId, chatId, isTyping }) => {
//       setTypingUsers((prev) => ({ ...prev, [chatId]: isTyping ? userId : null }));
//     });

//     // Presence
//     socket.on('userOnline', ({ userId }) => {
//       setFriends((prev) => prev.map((f) => (idEq(f._id, userId) ? { ...f, isOnline: true } : f)));
//       setChats((prev) =>
//         prev.map((c) => ({
//           ...c,
//           participants: c.participants?.map((p) => (idEq(p._id, userId) ? { ...p, isOnline: true } : p)),
//         }))
//       );
//     });

//     socket.on('userOffline', ({ userId }) => {
//       const now = new Date().toISOString();
//       setFriends((prev) =>
//         prev.map((f) => (idEq(f._id, userId) ? { ...f, isOnline: false, lastSeen: now } : f))
//       );
//       setChats((prev) =>
//         prev.map((c) => ({
//           ...c,
//           participants: c.participants?.map((p) =>
//             idEq(p._id, userId) ? { ...p, isOnline: false, lastSeen: now } : p
//           ),
//         }))
//       );
//     });

//     socket.on('notification', (n) => {
//       // hook your toasts here if needed
//       console.log('notification', n);
//     });
//   }, [joinedChats, selectedChat, currentUser]);

//   useEffect(() => {
//     if (isAuthenticated && !socket) initializeSocket();
//     return () => {};
//   }, [isAuthenticated]); // eslint-disable-line

//   useEffect(() => {
//     messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
//   }, [messages]);

//   // Boot
//   useEffect(() => {
//     const token = localStorage.getItem('token');
//     if (token) {
//       setIsAuthenticated(true);
//       loadInitial();
//     }
//   }, []);

//   const loadInitial = async () => {
//     setIsLoading(true);
//     try {
//       const [profile, chatsList, friendsList] = await Promise.all([
//         api.users.getProfile(),
//         api.chats.getAll(),
//         api.friends.getFriends(),
//       ]);
//       setCurrentUser(profile);
//       setChats(Array.isArray(chatsList) ? chatsList : []);
//       setFriends(Array.isArray(friendsList) ? friendsList : []);
//     } catch (e) {
//       setError(e.message);
//     } finally {
//       setIsLoading(false);
//     }
//   };

//   // Auth
//   const handleSendOTP = async (e) => {
//     e.preventDefault();
//     setError(null);
//     try {
//       await api.auth.sendOTP(authEmail.trim().toLowerCase());
//       setAuthStep('otp');
//       alert('OTP sent!');
//     } catch (e) {
//       setError(e.message);
//     }
//   };

//   const handleVerifyOTP = async (e) => {
//     e.preventDefault();
//     setError(null);
//     try {
//       const res = await api.auth.verifyOTP(authEmail.trim().toLowerCase(), authOTP.trim(), authName.trim());
//       localStorage.setItem('token', res.token);
//       setCurrentUser(res.user);
//       setIsAuthenticated(true);
//       loadInitial();
//     } catch (e) {
//       setError(e.message);
//     }
//   };

//   const handleLogout = () => {
//     localStorage.removeItem('token');
//     setIsAuthenticated(false);
//     setCurrentUser(null);
//     setJoinedChats(new Set());
//     if (socket) {
//       socket.removeAllListeners();
//       socket.disconnect();
//       socket = null;
//     }
//   };

//   // Chat
//   const selectChat = async (chat) => {
//     setSelectedChat(chat);
//     setError(null);
//     try {
//       const data = await api.messages.getMessages(chat._id);
//       // Server returns newest first; reverse for chronological display
//       setMessages(Array.isArray(data) ? [...data].reverse() : []);
//       if (socket && socket.connected) {
//         socket.emit('joinChat', { chatId: chat._id }, (resp) => {
//           if (resp?.success) setJoinedChats((prev) => new Set([...prev, chat._id]));
//         });
//         // mark read via socket (also triggers realtime read ack)
//         socket.emit('messageRead', { chatId: chat._id });
//       } else {
//         // fallback http
//         api.messages.markAsRead(chat._id).catch(() => {});
//       }
//     } catch (e) {
//       setError(e.message);
//     }
//   };

//   const sendMessage = (e) => {
//     e.preventDefault();
//     if (!messageInput.trim() || !selectedChat) return;
//     if (!socket || !socket.connected) {
//       setError('Not connected to server');
//       return;
//     }
//     if (!joinedChats.has(selectedChat._id)) {
//       setError('Joining chat...');
//       return;
//     }
//     socket.emit(
//       'sendMessage',
//       { chatId: selectedChat._id, type: 'text', content: messageInput },
//       (resp) => {
//         if (resp && resp.success === false) {
//           setError(resp.error || 'Failed to send');
//         }
//       }
//     );
//     setMessageInput('');
//   };

//   const handleTyping = (isTyping) => {
//     if (selectedChat && socket && socket.connected) {
//       socket.emit('typing', { chatId: selectedChat._id, isTyping });
//     }
//   };

//   const handleFileUpload = async (file, type, purpose = 'message') => {
//     setIsUploading(true);
//     setError(null);
//     try {
//       const res = await api.upload.media(file, type);
//       if (purpose === 'message' && selectedChat) {
//         socket.emit('sendMessage', {
//           chatId: selectedChat._id,
//           type,
//           content: res.url,
//         });
//       } else if (purpose === 'status') {
//         await api.status.create(res.url, type, 'friends');
//         if (activeView === 'status') loadStatuses();
//       }
//     } catch (e) {
//       setError(e.message);
//     } finally {
//       setIsUploading(false);
//     }
//   };

//   // Friends
//   const searchUsers = async () => {
//     if (!searchEmail.trim()) return;
//     setError(null);
//     try {
//       const results = await api.chats.search(searchEmail.trim());
//       setSearchResults(Array.isArray(results) ? results : []);
//     } catch (e) {
//       setError(e.message);
//     }
//   };

//   const sendFriendRequest = async (emailArg) => {
//     setError(null);
//     const email = (emailArg || searchEmail || '').trim().toLowerCase();
//     if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
//       setError('Please enter a valid email');
//       return;
//     }
//     try {
//       await api.friends.sendRequest(email);
//       alert(`Friend request sent to ${email}`);
//       loadFriendRequests();
//     } catch (e) {
//       setError(e.message);
//     }
//   };

//   const handleFriendRequest = async (id, action) => {
//     try {
//       if (action === 'accept') await api.friends.acceptRequest(id);
//       else await api.friends.rejectRequest(id);
//       loadFriendRequests();
//       loadFriends();
//     } catch (e) {
//       setError(e.message);
//     }
//   };

//   const loadFriendRequests = async () => {
//     try {
//       const [received, sent] = await Promise.all([api.friends.getRequests(), api.friends.getSentRequests()]);
//       setFriendRequests(Array.isArray(received) ? received : []);
//       setSentRequests(Array.isArray(sent) ? sent : []);
//     } catch {}
//   };

//   const loadFriends = async () => {
//     try {
//       const list = await api.friends.getFriends();
//       setFriends(Array.isArray(list) ? list : []);
//     } catch {}
//   };

//   const startChatWithUser = async (userId) => {
//     setError(null);
//     try {
//       const chat = await api.chats.create(userId);
//       setChats((prev) => {
//         const exists = prev.find((c) => idEq(c._id, chat._id));
//         return exists ? prev : [...prev, chat];
//       });
//       selectChat(chat);
//       setActiveView('chats');
//     } catch (e) {
//       setError(e.message);
//     }
//   };

//   // Status
//   const loadStatuses = async () => {
//     try {
//       const [feed, mine] = await Promise.all([api.status.getFeed(), api.status.getMy()]);
//       setStatusFeed(Array.isArray(feed) ? feed : []);
//       setMyStatuses(Array.isArray(mine) ? mine : []);
//     } catch {}
//   };

//   const viewStatus = async (status) => {
//     setSelectedStatus(status);
//     try {
//       await api.status.markViewed(status._id);
//       if (idEq(status.user._id, currentUser?._id)) {
//         const viewers = await api.status.getViewers(status._id);
//         setStatusViewers(Array.isArray(viewers) ? viewers : []);
//       }
//     } catch {}
//   };

//   // View switching
//   useEffect(() => {
//     if (!isAuthenticated) return;
//     if (activeView === 'friends') {
//       loadFriendRequests();
//       loadFriends();
//     } else if (activeView === 'status') {
//       loadStatuses();
//     } else if (activeView === 'profile' && currentUser) {
//       // nothing extra for now
//     }
//   }, [activeView, isAuthenticated]); // eslint-disable-line

//   // Auth screen
//   if (!isAuthenticated) {
//     return (
//       <div className="min-h-screen bg-gray-100 flex items-center justify-center">
//         <div className="bg-white p-8 rounded-lg shadow-lg w-96">
//           <h1 className="text-3xl font-bold text-center mb-6 text-green-600">WhatsApp Clone</h1>
//           {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">{error}</div>}
//           {authStep === 'email' ? (
//             <form onSubmit={handleSendOTP}>
//               <h2 className="text-xl mb-4">Enter your email</h2>
//               <input
//                 type="email"
//                 value={authEmail}
//                 onChange={(e) => setAuthEmail(e.target.value)}
//                 placeholder="user@example.com"
//                 className="w-full p-3 border rounded-lg mb-4"
//                 required
//               />
//               <button type="submit" className="w-full bg-green-600 text-white p-3 rounded-lg hover:bg-green-700">
//                 Send OTP
//               </button>
//             </form>
//           ) : (
//             <form onSubmit={handleVerifyOTP}>
//               <h2 className="text-xl mb-4">Enter OTP sent to {authEmail}</h2>
//               <input
//                 type="text"
//                 value={authOTP}
//                 onChange={(e) => setAuthOTP(e.target.value)}
//                 placeholder="123456"
//                 className="w-full p-3 border rounded-lg mb-4"
//                 maxLength="6"
//                 required
//               />
//               <input
//                 type="text"
//                 value={authName}
//                 onChange={(e) => setAuthName(e.target.value)}
//                 placeholder="Your Name"
//                 className="w-full p-3 border rounded-lg mb-4"
//                 required
//               />
//               <button type="submit" className="w-full bg-green-600 text-white p-3 rounded-lg hover:bg-green-700">
//                 Verify & Login
//               </button>
//               <button type="button" onClick={() => setAuthStep('email')} className="w-full mt-2 text-gray-600 hover:text-gray-800">
//                 Change Email
//               </button>
//             </form>
//           )}
//         </div>
//       </div>
//     );
//   }

//   // Main App
//   const otherUser = selectedChat ? getOtherParticipant(selectedChat, currentUser?._id) : null;

//   return (
//     <div className="flex h-screen bg-gray-100">
//       {/* Sidebar */}
//       <div className="w-1/3 bg-white border-r flex flex-col">
//         <div className="bg-green-600 text-white p-4">
//           <div className="flex items-center justify-between mb-4">
//             <div className="flex items-center space-x-3">
//               <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
//                 {currentUser?.profilePicture ? (
//                   <img src={currentUser.profilePicture} alt="" className="w-full h-full rounded-full" />
//                 ) : (
//                   <span>{currentUser?.name?.[0]?.toUpperCase()}</span>
//                 )}
//               </div>
//               <span className="font-semibold">{currentUser?.name}</span>
//             </div>
//             <div className="flex items-center space-x-2">
//               <div className={`w-2 h-2 rounded-full ${socketConnected ? 'bg-green-400' : 'bg-red-400'}`} title={socketConnected ? 'Connected' : 'Disconnected'} />
//               <button onClick={handleLogout} className="text-sm hover:text-gray-200">
//                 Logout
//               </button>
//             </div>
//           </div>
//           <div className="flex space-x-1">
//             {['chats', 'status', 'friends', 'profile'].map((v) => (
//               <button
//                 key={v}
//                 onClick={() => setActiveView(v)}
//                 className={`flex-1 py-2 text-center capitalize rounded ${activeView === v ? 'bg-green-700' : 'hover:bg-green-700'}`}
//               >
//                 {v}
//               </button>
//             ))}
//           </div>
//         </div>

//         {error && <div className="bg-red-100 border-b border-red-400 text-red-700 px-4 py-2 text-sm">{error}</div>}
//         {isLoading && (
//           <div className="p-4 text-center">
//             <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
//           </div>
//         )}

//         <div className="flex-1 overflow-y-auto">
//           {activeView === 'chats' && (
//             <div>
//               {Array.isArray(chats) && chats.length > 0 ? (
//                 chats.map((chat) => {
//                   const other = getOtherParticipant(chat, currentUser?._id);
//                   return (
//                     <div
//                       key={chat._id}
//                       onClick={() => selectChat(chat)}
//                       className={`p-4 border-b cursor-pointer hover:bg-gray-50 ${idEq(selectedChat?._id, chat._id) ? 'bg-gray-100' : ''}`}
//                     >
//                       <div className="flex items-center space-x-3">
//                         <div className="relative">
//                           <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center">
//                             {other?.profilePicture ? (
//                               <img src={other.profilePicture} alt="" className="w-full h-full rounded-full" />
//                             ) : (
//                               <span>{other?.name?.[0]?.toUpperCase()}</span>
//                             )}
//                           </div>
//                           <span
//                             className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white ${
//                               other?.isOnline ? 'bg-green-500' : 'bg-gray-300'
//                             }`}
//                           />
//                         </div>
//                         <div className="flex-1">
//                           <div className="flex items-center justify-between">
//                             <h3 className="font-semibold">{other?.name || 'Unknown'}</h3>
//                           </div>
//                           <p className="text-sm text-gray-600 truncate">{chat.lastMessage || 'No messages yet'}</p>
//                         </div>
//                       </div>
//                     </div>
//                   );
//                 })
//               ) : (
//                 <div className="p-4 text-center text-gray-500">No chats yet</div>
//               )}
//             </div>
//           )}

//           {activeView === 'status' && (
//             <div>
//               <div className="p-4 border-b">
//                 <div className="flex items-center justify-between">
//                   <div className="flex items-center space-x-3">
//                     <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center">
//                       <span>+</span>
//                     </div>
//                     <div>
//                       <h3 className="font-semibold">My Status</h3>
//                       <p className="text-sm text-gray-600">{myStatuses.length > 0 ? `${myStatuses.length} updates` : 'Tap to add status'}</p>
//                     </div>
//                   </div>
//                   <input
//                     ref={statusFileInputRef}
//                     type="file"
//                     accept="image/*,video/*"
//                     onChange={(e) => {
//                       const file = e.target.files[0];
//                       if (file) {
//                         const type = file.type.startsWith('image/') ? 'image' : 'video';
//                         handleFileUpload(file, type, 'status');
//                       }
//                     }}
//                     className="hidden"
//                   />
//                   <button onClick={() => statusFileInputRef.current?.click()} className="text-green-600 hover:text-green-700">
//                     Add Status
//                   </button>
//                 </div>
//               </div>

//               <div className="p-4">
//                 <h3 className="text-sm text-gray-600 mb-2">Recent updates</h3>
//                 {Array.isArray(statusFeed) && statusFeed.length > 0 ? (
//                   statusFeed.map((group) => (
//                     <div key={group.user?._id || Math.random()} className="mb-4">
//                       {Array.isArray(group.statuses) &&
//                         group.statuses.map((s) => (
//                           <div
//                             key={s._id}
//                             onClick={() => viewStatus({ ...s, user: group.user })}
//                             className="flex items-center space-x-3 p-2 hover:bg-gray-50 cursor-pointer rounded"
//                           >
//                             <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center ring-2 ring-green-600">
//                               {group.user?.profilePicture ? (
//                                 <img src={group.user.profilePicture} alt="" className="w-full h-full rounded-full" />
//                               ) : (
//                                 <span>{group.user?.name?.[0]?.toUpperCase()}</span>
//                               )}
//                             </div>
//                             <div>
//                               <h3 className="font-semibold">{group.user?.name || 'Unknown'}</h3>
//                               <p className="text-sm text-gray-600">{new Date(s.createdAt).toLocaleTimeString()}</p>
//                             </div>
//                           </div>
//                         ))}
//                     </div>
//                   ))
//                 ) : (
//                   <p className="text-center text-gray-500">No status updates</p>
//                 )}
//               </div>
//             </div>
//           )}

//           {activeView === 'friends' && (
//             <div>
//               <div className="p-4 border-b">
//                 <div className="flex space-x-2">
//                   <input
//                     type="email"
//                     value={searchEmail}
//                     onChange={(e) => setSearchEmail(e.target.value)}
//                     placeholder="Search by email..."
//                     className="flex-1 p-2 border rounded"
//                   />
//                   <button onClick={searchUsers} className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
//                     Search
//                   </button>
//                 </div>
//                 {searchResults.length > 0 && (
//                   <div className="mt-4">
//                     <h3 className="text-sm text-gray-600 mb-2">Search Results</h3>
//                     {searchResults.map((u) => (
//                       <div key={u._id} className="flex items-center justify-between p-2">
//                         <div className="flex items-center space-x-2">
//                           <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
//                             <span>{u.name?.[0]?.toUpperCase()}</span>
//                           </div>
//                           <div>
//                             <p className="font-semibold">{u.name}</p>
//                             <p className="text-sm text-gray-600">{u.email}</p>
//                           </div>
//                         </div>
//                         {!u.isFriend ? (
//                           <button
//                             onClick={() => sendFriendRequest(u.email)}
//                             className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
//                           >
//                             Add Friend
//                           </button>
//                         ) : (
//                           <button
//                             onClick={() => startChatWithUser(u._id)}
//                             className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
//                           >
//                             Chat
//                           </button>
//                         )}
//                       </div>
//                     ))}
//                   </div>
//                 )}
//               </div>

//               {friendRequests.length > 0 && (
//                 <div className="p-4 border-b">
//                   <h3 className="font-semibold mb-2">Friend Requests</h3>
//                   {friendRequests.map((r) => (
//                     <div key={r._id} className="flex items-center justify-between p-2">
//                       <div className="flex items-center space-x-2">
//                         <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
//                           <span>{r.sender?.name?.[0]?.toUpperCase()}</span>
//                         </div>
//                         <div>
//                           <p className="font-semibold">{r.sender?.name}</p>
//                           <p className="text-sm text-gray-600">{r.sender?.email}</p>
//                         </div>
//                       </div>
//                       <div className="flex space-x-2">
//                         <button
//                           onClick={() => handleFriendRequest(r._id, 'accept')}
//                           className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
//                         >
//                           Accept
//                         </button>
//                         <button
//                           onClick={() => handleFriendRequest(r._id, 'reject')}
//                           className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
//                         >
//                           Reject
//                         </button>
//                       </div>
//                     </div>
//                   ))}
//                 </div>
//               )}

//               <div className="p-4">
//                 <h3 className="font-semibold mb-2">Friends ({friends.length})</h3>
//                 {friends.length > 0 ? (
//                   friends.map((f) => (
//                     <div key={f._id} className="flex items-center justify-between p-2 hover:bg-gray-50">
//                       <div className="flex items-center space-x-2">
//                         <div className="relative">
//                           <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
//                             {f.profilePicture ? (
//                               <img src={f.profilePicture} alt="" className="w-full h-full rounded-full" />
//                             ) : (
//                               <span>{f.name?.[0]?.toUpperCase()}</span>
//                             )}
//                           </div>
//                           <span
//                             className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white ${
//                               f.isOnline ? 'bg-green-500' : 'bg-gray-300'
//                             }`}
//                           />
//                         </div>
//                         <div>
//                           <p className="font-semibold">{f.name}</p>
//                           <p className="text-xs text-gray-500">{f.isOnline ? 'Online' : formatLastSeen(f.lastSeen)}</p>
//                         </div>
//                       </div>
//                       <button
//                         onClick={() => startChatWithUser(f._id)}
//                         className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
//                       >
//                         Chat
//                       </button>
//                     </div>
//                   ))
//                 ) : (
//                   <p className="text-center text-gray-500">No friends yet</p>
//                 )}
//               </div>
//             </div>
//           )}

//           {activeView === 'profile' && (
//             <div className="p-4">
//               <div className="flex items-center space-x-4 mb-6">
//                 <div className="w-20 h-20 bg-gray-300 rounded-full flex items-center justify-center">
//                   {currentUser?.profilePicture ? (
//                     <img src={currentUser.profilePicture} alt="" className="w-full h-full rounded-full" />
//                   ) : (
//                     <span className="text-2xl">{currentUser?.name?.[0]?.toUpperCase()}</span>
//                   )}
//                 </div>
//                 <div className="flex-1">
//                   <h2 className="text-xl font-bold">{currentUser?.name}</h2>
//                   <p className="text-gray-600">{currentUser?.email}</p>
//                 </div>
//               </div>

//               <div className="space-y-4">
//                 <div>
//                   <label className="text-sm text-gray-600">Phone</label>
//                   <p className="font-semibold">{currentUser?.phoneNumber || 'Not set'}</p>
//                 </div>
//                 <div>
//                   <label className="text-sm text-gray-600">About</label>
//                   <p className="font-semibold">{currentUser?.about || 'Hey there! I am using WhatsApp Clone'}</p>
//                 </div>
//                 <div>
//                   <label className="text-sm text-gray-600">Interests</label>
//                   <p className="font-semibold">{currentUser?.interests || 'Not set'}</p>
//                 </div>
//                 <div>
//                   <label className="text-sm text-gray-600">Privacy</label>
//                   <p className="font-semibold capitalize">{currentUser?.privacyLevel || 'friends'}</p>
//                 </div>
//               </div>
//             </div>
//           )}
//         </div>
//       </div>

//       {/* Chat pane */}
//       <div className="flex-1 flex flex-col">
//         {selectedChat ? (
//           <>
//             <div className="bg-white p-4 border-b flex items-center justify-between">
//               <div className="flex items-center space-x-3">
//                 <div className="relative">
//                   <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
//                     {otherUser?.profilePicture ? (
//                       <img src={otherUser.profilePicture} alt="" className="w-full h-full rounded-full" />
//                     ) : (
//                       <span>{otherUser?.name?.[0]?.toUpperCase()}</span>
//                     )}
//                   </div>
//                   <span
//                     className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white ${
//                       otherUser?.isOnline ? 'bg-green-500' : 'bg-gray-300'
//                     }`}
//                   />
//                 </div>
//                 <div>
//                   <h3 className="font-semibold">{otherUser?.name}</h3>
//                   {typingUsers[selectedChat._id] ? (
//                     <p className="text-sm text-green-600">typing...</p>
//                   ) : (
//                     <p className="text-xs text-gray-500">
//                       {otherUser?.isOnline ? 'Online' : formatLastSeen(otherUser?.lastSeen)}
//                     </p>
//                   )}
//                 </div>
//               </div>
//               <button onClick={() => setSelectedChat(null)} className="text-gray-600 hover:text-gray-800">
//                 ✕
//               </button>
//             </div>

//             <div className="flex-1 bg-gray-50 p-4 overflow-y-auto">
//               {Array.isArray(messages) &&
//                 messages.map((m) => {
//                   const isMine = idEq(m.sender?._id || m.sender, currentUser?._id);
//                   // delivery/read state for my messages
//                   let tick = 'single'; // 'single' | 'double' | 'double-blue'
//                   if (isMine) {
//                     const recipientId = otherUser?._id;
//                     const deliveredTo = Array.isArray(m.deliveredTo) ? m.deliveredTo : [];
//                     const readBy = Array.isArray(m.readBy) ? m.readBy : [];
//                     const delivered = recipientId && deliveredTo.some((x) => idEq(x, recipientId));
//                     const read =
//                       m.read ||
//                       (recipientId && readBy.some((x) => idEq(x, recipientId)));

//                     if (read) tick = 'double-blue';
//                     else if (delivered) tick = 'double';
//                     else tick = 'single';
//                   }

//                   return (
//                     <div key={m._id} className={`mb-4 flex ${isMine ? 'justify-end' : 'justify-start'}`}>
//                       <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${isMine ? 'bg-green-600 text-white' : 'bg-white'}`}>
//                         {m.type === 'text' && <p>{m.content}</p>}
//                         {m.type === 'image' && <img src={m.content} alt="" className="max-w-full rounded" />}
//                         {m.type === 'video' && <video src={m.content} controls className="max-w-full rounded" />}

//                         <p className={`text-xs mt-1 ${isMine ? 'text-green-100' : 'text-gray-500'} flex items-center gap-2`}>
//                           {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
//                           {isMine && (
//                             <span className={`${tick === 'double-blue' ? 'text-blue-300' : 'text-current'}`}>
//                               {tick === 'single' ? '✓' : '✓✓'}
//                             </span>
//                           )}
//                         </p>
//                       </div>
//                     </div>
//                   );
//                 })}
//               <div ref={messagesEndRef} />
//             </div>

//             <form onSubmit={sendMessage} className="bg-white p-4 border-t flex items-center space-x-2">
//               <input
//                 ref={fileInputRef}
//                 type="file"
//                 accept="image/*,video/*"
//                 onChange={(e) => {
//                   const file = e.target.files[0];
//                   if (file) {
//                     const type = file.type.startsWith('image/') ? 'image' : 'video';
//                     handleFileUpload(file, type, 'message');
//                     e.target.value = null; // reset
//                   }
//                 }}
//                 className="hidden"
//               />
//               <button type="button" onClick={() => fileInputRef.current?.click()} className="text-gray-600 hover:text-gray-800" disabled={isUploading}>
//                 📎
//               </button>
//               <input
//                 type="text"
//                 value={messageInput}
//                 onChange={(e) => {
//                   setMessageInput(e.target.value);
//                   handleTyping(e.target.value.length > 0);
//                 }}
//                 onBlur={() => handleTyping(false)}
//                 placeholder={socketConnected ? 'Type a message...' : 'Connecting...'}
//                 className="flex-1 p-2 border rounded-full"
//                 disabled={isUploading || !socketConnected}
//               />
//               <button
//                 type="submit"
//                 className="bg-green-600 text-white p-2 rounded-full hover:bg-green-700 disabled:opacity-50"
//                 disabled={!messageInput.trim() || isUploading || !socketConnected}
//               >
//                 ➤
//               </button>
//             </form>
//           </>
//         ) : selectedStatus ? (
//           <div className="flex-1 bg-black flex flex-col">
//             <div className="bg-gray-900 text-white p-4 flex items-center justify-between">
//               <div className="flex items-center space-x-3">
//                 <div className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center">
//                   {selectedStatus.user?.profilePicture ? (
//                     <img src={selectedStatus.user.profilePicture} alt="" className="w-full h-full rounded-full" />
//                   ) : (
//                     <span>{selectedStatus.user?.name?.[0]?.toUpperCase()}</span>
//                   )}
//                 </div>
//                 <div>
//                   <h3 className="font-semibold">{selectedStatus.user?.name || 'Unknown'}</h3>
//                   <p className="text-sm text-gray-400">{new Date(selectedStatus.createdAt).toLocaleTimeString()}</p>
//                 </div>
//               </div>
//               <button onClick={() => setSelectedStatus(null)} className="text-white hover:text-gray-300">
//                 ✕
//               </button>
//             </div>
//             <div className="flex-1 flex items-center justify-center p-4">
//               {selectedStatus.mediaType === 'image' ? (
//                 <img src={selectedStatus.mediaUrl} alt="" className="max-w-full max-h-full" />
//               ) : (
//                 <video src={selectedStatus.mediaUrl} controls className="max-w-full max-h-full" />
//               )}
//             </div>
//             {idEq(selectedStatus.user?._id, currentUser?._id) && statusViewers.length > 0 && (
//               <div className="bg-gray-900 text-white p-4 max-h-48 overflow-y-auto">
//                 <h4 className="text-sm mb-2">Viewed by {statusViewers.length}</h4>
//                 {statusViewers.map((v) => (
//                   <div key={v._id} className="flex items-center space-x-2 py-1">
//                     <div className="w-6 h-6 bg-gray-700 rounded-full flex items-center justify-center text-xs">
//                       {v.name?.[0]?.toUpperCase()}
//                     </div>
//                     <span className="text-sm">{v.name}</span>
//                     <span className="text-xs text-gray-400">{v.viewedAt ? new Date(v.viewedAt).toLocaleTimeString() : ''}</span>
//                   </div>
//                 ))}
//               </div>
//             )}
//           </div>
//         ) : (
//           <div className="flex-1 flex items-center justify-center bg-gray-50">
//             <div className="text-center">
//               <h2 className="text-2xl font-semibold text-gray-600 mb-2">Welcome to WhatsApp Clone</h2>
//               <p className="text-gray-500">Select a chat to start messaging</p>
//               {!socketConnected && <p className="text-sm text-red-500 mt-2">⚠️ Not connected to server</p>}
//             </div>
//           </div>
//         )}
//       </div>

//       {isUploading && (
//         <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
//           <div className="bg-white p-6 rounded-lg">
//             <p className="mb-2">Uploading...</p>
//             <div className="w-64 bg-gray-200 rounded-full h-2">
//               <div className="bg-green-600 h-2 rounded-full transition-all" style={{ width: `${uploadProgress}%` }} />
//             </div>
//           </div>
//         </div>
//       )}
//     </div>
//   );
// }

// export default App;