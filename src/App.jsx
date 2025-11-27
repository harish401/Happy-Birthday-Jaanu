
// import { Toaster } from "@/components/ui/toaster";
// import { Toaster as Sonner } from "@/components/ui/sonner";
// import { TooltipProvider } from "@/components/ui/tooltip";
// import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
// import { BrowserRouter, Routes, Route } from "react-router-dom";
// import { AuthProvider, useAuth } from "./contexts/AuthContext";

// // Pages
// import Login from "./pages/Login";
// import Dashboard from "./pages/Dashboard";
// import Departments from "./pages/Departments";
// import Batches from "./pages/Batches";
// import Students from "./pages/Students";
// import Staff from "./pages/Staff";
// import StudentProfile from "./pages/StudentProfile";
// import StaffProfile from "./pages/StaffProfile";
// import NotFound from "./pages/NotFound";
// import Settings from "./pages/Settings";
// import Enquiries from "./pages/Enquiries";
// import AdminEnquiries from "./pages/AdminEnquiries";
// import Classrooms from "./pages/ClassRoom";
// import StudentClassrooms from "./pages/StudentClassroom";
// import StudentDashboard from "./pages/StudentDashboard";
// import Landing from "./Landing";
// import FinishingSchool from "./Landing/FinishingSchools";
// import ProfessionalServices from "./Landing/ProfessionalServices";


// import ScheduleExam from "./pages/ScheduleExam";
// import DownloadQuestionPaper from "./pages/DownloadQuestionPaper";
// import ExamsStudent from "./pages/ExamStudent";
// import TakeExam from "./pages/TakeExam";
// import ExamsAdmin from "./pages/ExamAdmin";
// import { TermsProvider } from "./contexts/TermContext";
// import ExamResults from "./pages/Exams/ExamResults";
// import ExamHistory from "./pages/Exams/ExamHistory";
// import Chatbot from "./components/layout/Chatbot";
// import StudentsSummary from "./pages/StudentsSummary";
// import CreateQuestionScreen from "./pages/Exams/ManageQuestion";
// import ManageQuestionPapers from "./pages/Exams/ManageQuestionPapers";
// import VideoPlayerPage from "./pages/Vc";
// import RecycleBin from "./pages/recycle/Recycle";
// import BatchMessaging from "./pages/BatchMessaging";
// import AdminStudyMaterials from "./pages/AdminStudyMaterial";
// import StudentStudyMaterials from "./pages/StudentStudyMaterial";
// import NotificationDashboard from "./pages/NotificationDashboard";
// import AssessmentTest from "./pages/AssestmentTest";
// import BatchAssessmentReport from "./pages/BatchAssessmentReport";
// import StudentAssessmentReport from "./pages/StudentAssestmentReport";
// import AdminStudentReports from "./pages/AdminStudentReports";
// import SameTypeComparison from "./pages/Sametype";
// import AdminAssessmentSetup from "./pages/Assestment/AdminSetup";


// const queryClient = new QueryClient();

// const AppContent = () => {
//   const { user } = useAuth();
//   const { forcedLogoutInfo, setForcedLogoutInfo } = useAuth();
//   return (
//     <>
//       <Routes>
//         {/* Public routes */}
//         <Route path="/" element={<Landing />} />
//         <Route path="/login" element={<Login />} />
//         <Route path="/finishing-school" element={<FinishingSchool />} />
//         <Route path="/professional-services" element={<ProfessionalServices />} />
//         {/* Protected routes */}
//         <Route path="/dashboard" element={<Dashboard />} />
//         <Route path="/student-dashboard" element={<StudentDashboard />} />
//         <Route path="/departments" element={<Departments />} />
//         <Route path="/batches" element={<Batches />} />
//         <Route path="/students" element={<Students />} />
//         <Route path="/classroom" element={<Classrooms />} />
//         <Route path="/student-classroom" element={<StudentClassrooms />} />
//         <Route path="/staff" element={<Staff />} />
//         <Route path="/student-profile" element={<StudentProfile />} />
//         <Route path="/staff-profile" element={<StaffProfile />} />
//         <Route path="/settings" element={<Settings />} />
//         <Route path="/enquiries" element={<Enquiries />} />
//         <Route path="/admin-enquiries" element={<AdminEnquiries />} />
//         <Route path="/exams" element={<ExamsAdmin />} />
//         <Route path="/create-question" element={<CreateQuestionScreen />} />
//         <Route path="/create-question-paper" element={<ManageQuestionPapers />} />
//         <Route path="/exams/schedule-exam" element={<ScheduleExam />} />
//         <Route path="/exams/download-question-paper" element={<DownloadQuestionPaper />} />
//         <Route path="/student-exams" element={<ExamsStudent />} />
//         <Route path="/student-exams/take/:examScheduleId" element={<TakeExam />} />
//         <Route path="/student-exams/results/:resultId" element={<ExamResults />} />
//         <Route path="/student-exams/history" element={<ExamHistory />} />
//         <Route path="/students/:studentId" element={<StudentsSummary />} />
//         <Route path="/student/video/:classroomId/:videoId" element={<VideoPlayerPage/>} />
//         <Route path="/recycle-bin" element={<RecycleBin />} />
//         <Route path="/batch-messaging" element={<BatchMessaging />} />
//         {/* Catch-all route */}
//         <Route path="/admin-study-materials" element={<AdminStudyMaterials />} />
// <Route path="/student-study-materials" element={<StudentStudyMaterials />} />
//       <Route path="/notification-dashboard" element={<NotificationDashboard />} />
//         <Route path="*" element={<NotFound />} />
//         <Route path="/assessment-test" element={<AssessmentTest />} />
//         <Route path="/batch-assessment-report" element={<BatchAssessmentReport />} />
//         <Route path="/student-assessment-report" element={<StudentAssessmentReport />} />
//         <Route path="/admin-student-reports" element={<AdminStudentReports />} />
//         <Route path="/same-type-comparison" element={<SameTypeComparison />} />
//         {/* <Route path="/admin-setup" element={<AdminAssessmentSetup />} /> */}
//            </Routes>
//       {user && !user?.role === 'student' && <Chatbot />}
      
//     </>
//   );
// };

// const App = () => (
//   <TermsProvider>
//     <QueryClientProvider client={queryClient}>
//       <TooltipProvider>
//         <Toaster />
//         <Sonner />
//         <BrowserRouter >
//           <AuthProvider>
//             <AppContent />
//           </AuthProvider>
//         </BrowserRouter>
//       </TooltipProvider>
//     </QueryClientProvider>
//   </TermsProvider>
// );

// export default App;

// // import React, { useState, useEffect, useRef, useCallback } from 'react';
// // import io from 'socket.io-client';

// // const API_BASE_URL = 'http://localhost:8080';
// // let socket = null;

// // // Utils
// // const idEq = (a, b) => String(a) === String(b);
// // const getOtherParticipant = (chat, meId) =>
// //   chat?.participants?.find((p) => !idEq(p._id, meId));

// // const formatLastSeen = (date) => {
// //   if (!date) return 'last seen recently';
// //   const d = new Date(date);
// //   const diff = Date.now() - d.getTime();
// //   const mins = Math.floor(diff / 60000);
// //   if (mins < 1) return 'last seen just now';
// //   if (mins < 60) return `last seen ${mins} min${mins > 1 ? 's' : ''} ago`;
// //   const hours = Math.floor(mins / 60);
// //   if (hours < 24) return `last seen ${hours} hour${hours > 1 ? 's' : ''} ago`;
// //   const days = Math.floor(hours / 24);
// //   return `last seen ${days} day${days > 1 ? 's' : ''} ago`;
// // };

// // // API helpers
// // const api = {
// //   getHeaders: (includeAuth = true) => {
// //     const headers = { 'Content-Type': 'application/json' };
// //     if (includeAuth) {
// //       const token = localStorage.getItem('token');
// //       if (token) headers['Authorization'] = `Bearer ${token}`;
// //     }
// //     return headers;
// //   },

// //   auth: {
// //     sendOTP: async (email) => {
// //       const res = await fetch(`${API_BASE_URL}/auth/send-otp`, {
// //         method: 'POST',
// //         headers: api.getHeaders(false),
// //         body: JSON.stringify({ email }),
// //       });
// //       if (!res.ok) throw new Error(await res.text() || 'Failed to send OTP');
// //       return res.json();
// //     },
// //     verifyOTP: async (email, otp, name) => {
// //       const res = await fetch(`${API_BASE_URL}/auth/verify-otp`, {
// //         method: 'POST',
// //         headers: api.getHeaders(false),
// //         body: JSON.stringify({ email, otp, name }),
// //       });
// //       if (!res.ok) throw new Error(await res.text() || 'Failed to verify OTP');
// //       return res.json();
// //     },
// //   },

// //   users: {
// //     getProfile: async () => {
// //       const res = await fetch(`${API_BASE_URL}/users/profile`, {
// //         headers: api.getHeaders(),
// //       });
// //       if (!res.ok) throw new Error(await res.text() || 'Failed to get profile');
// //       return res.json();
// //     },
// //     updateProfile: async (data) => {
// //       const res = await fetch(`${API_BASE_URL}/users/profile`, {
// //         method: 'PUT',
// //         headers: api.getHeaders(),
// //         body: JSON.stringify(data),
// //       });
// //       if (!res.ok) throw new Error(await res.text() || 'Failed to update profile');
// //       return res.json();
// //     },
// //   },

// //   friends: {
// //     sendRequest: async (email) => {
// //       const res = await fetch(`${API_BASE_URL}/friends/request`, {
// //         method: 'POST',
// //         headers: api.getHeaders(),
// //         body: JSON.stringify({ email }),
// //       });
// //       if (!res.ok) throw new Error(await res.text() || 'Failed to send request');
// //       return res.json();
// //     },
// //     getRequests: async () => {
// //       const res = await fetch(`${API_BASE_URL}/friends/requests`, {
// //         headers: api.getHeaders(),
// //       });
// //       if (!res.ok) throw new Error(await res.text() || 'Failed to get requests');
// //       return res.json();
// //     },
// //     getSentRequests: async () => {
// //       const res = await fetch(`${API_BASE_URL}/friends/sent-requests`, {
// //         headers: api.getHeaders(),
// //       });
// //       if (!res.ok) throw new Error(await res.text() || 'Failed to get sent requests');
// //       return res.json();
// //     },
// //     acceptRequest: async (id) => {
// //       const res = await fetch(`${API_BASE_URL}/friends/request/${id}/accept`, {
// //         method: 'PUT',
// //         headers: api.getHeaders(),
// //       });
// //       if (!res.ok) throw new Error(await res.text() || 'Failed to accept');
// //       const text = await res.text();
// //       return text ? JSON.parse(text) : { success: true };
// //     },
// //     rejectRequest: async (id) => {
// //       const res = await fetch(`${API_BASE_URL}/friends/request/${id}/reject`, {
// //         method: 'PUT',
// //         headers: api.getHeaders(),
// //       });
// //       if (!res.ok) throw new Error(await res.text() || 'Failed to reject');
// //       const text = await res.text();
// //       return text ? JSON.parse(text) : { success: true };
// //     },
// //     getFriends: async () => {
// //       const res = await fetch(`${API_BASE_URL}/friends`, {
// //         headers: api.getHeaders(),
// //       });
// //       if (!res.ok) throw new Error(await res.text() || 'Failed to get friends');
// //       return res.json();
// //     },
// //   },

// //   chats: {
// //     search: async (email) => {
// //       const res = await fetch(`${API_BASE_URL}/chats/search?email=${encodeURIComponent(email)}`, {
// //         headers: api.getHeaders(),
// //       });
// //       if (!res.ok) throw new Error(await res.text() || 'Failed to search users');
// //       return res.json();
// //     },
// //     create: async (userId) => {
// //       const res = await fetch(`${API_BASE_URL}/chats/create`, {
// //         method: 'POST',
// //         headers: api.getHeaders(),
// //         body: JSON.stringify({ userId }),
// //       });
// //       if (!res.ok) throw new Error(await res.text() || 'Failed to create chat');
// //       return res.json();
// //     },
// //     getAll: async () => {
// //       const res = await fetch(`${API_BASE_URL}/chats`, {
// //         headers: api.getHeaders(),
// //       });
// //       if (!res.ok) throw new Error(await res.text() || 'Failed to get chats');
// //       return res.json();
// //     },
// //     getById: async (chatId) => {
// //       const res = await fetch(`${API_BASE_URL}/chats/${chatId}`, {
// //         headers: api.getHeaders(),
// //       });
// //       if (!res.ok) throw new Error(await res.text() || 'Failed to get chat');
// //       return res.json();
// //     },
// //   },

// //   messages: {
// //     getMessages: async (chatId, limit = 50, before = null) => {
// //       let url = `${API_BASE_URL}/messages/${chatId}?limit=${limit}`;
// //       if (before) url += `&before=${before}`;
// //       const res = await fetch(url, { headers: api.getHeaders() });
// //       if (!res.ok) throw new Error(await res.text() || 'Failed to get messages');
// //       return res.json();
// //     },
// //     markAsRead: async (chatId) => {
// //       const res = await fetch(`${API_BASE_URL}/messages/${chatId}/read`, {
// //         method: 'POST',
// //         headers: api.getHeaders(),
// //       });
// //       if (!res.ok) throw new Error(await res.text() || 'Failed to mark read');
// //       const text = await res.text();
// //       return text ? JSON.parse(text) : { success: true };
// //     },
// //   },

// //   status: {
// //     create: async (mediaUrl, mediaType, privacy) => {
// //       const res = await fetch(`${API_BASE_URL}/status`, {
// //         method: 'POST',
// //         headers: api.getHeaders(),
// //         body: JSON.stringify({ mediaUrl, mediaType, privacy }),
// //       });
// //       if (!res.ok) throw new Error(await res.text() || 'Failed to create status');
// //       return res.json();
// //     },
// //     getFeed: async () => {
// //       const res = await fetch(`${API_BASE_URL}/status`, {
// //         headers: api.getHeaders(),
// //       });
// //       if (!res.ok) throw new Error(await res.text() || 'Failed to get feed');
// //       return res.json();
// //     },
// //     getMy: async () => {
// //       const res = await fetch(`${API_BASE_URL}/status/my`, {
// //         headers: api.getHeaders(),
// //       });
// //       if (!res.ok) throw new Error(await res.text() || 'Failed to get my statuses');
// //       return res.json();
// //     },
// //     markViewed: async (statusId) => {
// //       const res = await fetch(`${API_BASE_URL}/status/${statusId}/view`, {
// //         method: 'PUT',
// //         headers: api.getHeaders(),
// //       });
// //       if (!res.ok) throw new Error(await res.text() || 'Failed to mark viewed');
// //       const text = await res.text();
// //       return text ? JSON.parse(text) : { success: true };
// //     },
// //     getViewers: async (statusId) => {
// //       const res = await fetch(`${API_BASE_URL}/status/${statusId}/viewers`, {
// //         headers: api.getHeaders(),
// //       });
// //       if (!res.ok) throw new Error(await res.text() || 'Failed to get viewers');
// //       return res.json();
// //     },
// //   },

// //   upload: {
// //     media: async (file, type) => {
// //       const fd = new FormData();
// //       fd.append('file', file);
// //       fd.append('type', type);
// //       const res = await fetch(`${API_BASE_URL}/upload/media`, {
// //         method: 'POST',
// //         headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
// //         body: fd,
// //       });
// //       if (!res.ok) throw new Error(await res.text() || 'Failed to upload media');
// //       return res.json();
// //     },
// //   },

// //   notifications: {
// //     getUnreadCount: async () => {
// //       const res = await fetch(`${API_BASE_URL}/notifications/unread-count`, {
// //         headers: api.getHeaders(),
// //       });
// //       if (!res.ok) throw new Error(await res.text() || 'Failed to get notif count');
// //       return res.json();
// //     },
// //   },
// // };

// // function App() {
// //   // Auth
// //   const [isAuthenticated, setIsAuthenticated] = useState(false);
// //   const [authStep, setAuthStep] = useState('email');
// //   const [authEmail, setAuthEmail] = useState('');
// //   const [authOTP, setAuthOTP] = useState('');
// //   const [authName, setAuthName] = useState('');

// //   // Socket and connection
// //   const [socketConnected, setSocketConnected] = useState(false);
// //   const [joinedChats, setJoinedChats] = useState(new Set());

// //   // UI state
// //   const [error, setError] = useState(null);
// //   const [isLoading, setIsLoading] = useState(false);

// //   // Data state
// //   const [currentUser, setCurrentUser] = useState(null);
// //   const [activeView, setActiveView] = useState('chats'); // chats | status | friends | profile

// //   // Chats/messages
// //   const [chats, setChats] = useState([]);
// //   const [selectedChat, setSelectedChat] = useState(null);
// //   const [messages, setMessages] = useState([]);
// //   const [messageInput, setMessageInput] = useState('');
// //   const [typingUsers, setTypingUsers] = useState({});

// //   // Friends
// //   const [friends, setFriends] = useState([]);
// //   const [friendRequests, setFriendRequests] = useState([]);
// //   const [sentRequests, setSentRequests] = useState([]);
// //   const [searchEmail, setSearchEmail] = useState('');
// //   const [searchResults, setSearchResults] = useState([]);

// //   // Status
// //   const [statusFeed, setStatusFeed] = useState([]);
// //   const [myStatuses, setMyStatuses] = useState([]);
// //   const [selectedStatus, setSelectedStatus] = useState(null);
// //   const [statusViewers, setStatusViewers] = useState([]);

// //   // Upload
// //   const [isUploading, setIsUploading] = useState(false);
// //   const [uploadProgress] = useState(0);

// //   // Refs
// //   const messagesEndRef = useRef(null);
// //   const fileInputRef = useRef(null);
// //   const statusFileInputRef = useRef(null);

// //   // Initialize socket
// //   const initializeSocket = useCallback(() => {
// //     const token = localStorage.getItem('token');
// //     if (!token) return;

// //     if (socket && socket.connected) return;

// //     if (socket) {
// //       socket.removeAllListeners();
// //       socket.disconnect();
// //     }

// //     socket = io(API_BASE_URL, {
// //       auth: { token },
// //       transports: ['websocket', 'polling'],
// //       reconnection: true,
// //       reconnectionAttempts: 5,
// //       reconnectionDelay: 1000,
// //     });

// //     socket.on('connect', () => {
// //       setSocketConnected(true);
// //       setError(null);
// //       joinedChats.forEach((chatId) => socket.emit('joinChat', { chatId }));
// //     });

// //     socket.on('disconnect', () => {
// //       setSocketConnected(false);
// //     });

// //     socket.on('connect_error', (err) => {
// //       setSocketConnected(false);
// //       setError(err?.message || 'Socket connection error');
// //     });

// //     // New message
// //     socket.on('newMessage', (msg) => {
// //       setMessages((prev) => [...prev, msg]);

// //       // Update chat preview
// //       setChats((prev) =>
// //         prev.map((c) =>
// //           idEq(c._id, msg.chat) ? { ...c, lastMessage: msg.content, lastMessageAt: msg.createdAt } : c
// //         )
// //       );

// //       // If I received it: ack delivered and (if chat open) mark read
// //       if (!idEq(msg.sender?._id, currentUser?._id)) {
// //         socket.emit('messageDelivered', { messageId: msg._id, chatId: msg.chat });
// //         if (idEq(selectedChat?._id, msg.chat)) {
// //           socket.emit('messageRead', { chatId: msg.chat });
// //         }
// //       }
// //     });

// //     // Delivered ack
// //     socket.on('messageDelivered', ({ messageId, chatId, userId }) => {
// //       // mark delivered for our outgoing messages
// //       setMessages((prev) =>
// //         prev.map((m) => {
// //           if (idEq(m._id, messageId) && idEq(m.chat, chatId)) {
// //             const deliveredTo = Array.isArray(m.deliveredTo) ? m.deliveredTo : [];
// //             if (!deliveredTo.some((x) => idEq(x, userId))) {
// //               return { ...m, deliveredTo: [...deliveredTo, userId] };
// //             }
// //           }
// //           return m;
// //         })
// //       );
// //     });

// //     // Read ack
// //     socket.on('messagesRead', ({ chatId, userId }) => {
// //       // if another user read my messages in this chat => mark my messages as read
// //       setMessages((prev) =>
// //         prev.map((m) => {
// //           if (idEq(m.chat, chatId) && idEq(m.sender?._id, currentUser?._id)) {
// //             const readBy = Array.isArray(m.readBy) ? m.readBy : [];
// //             if (!readBy.some((x) => idEq(x, userId))) {
// //               return { ...m, read: true, readBy: [...readBy, userId] };
// //             }
// //             return { ...m, read: true };
// //           }
// //           return m;
// //         })
// //       );
// //     });

// //     // Typing
// //     socket.on('userTyping', ({ userId, chatId, isTyping }) => {
// //       setTypingUsers((prev) => ({ ...prev, [chatId]: isTyping ? userId : null }));
// //     });

// //     // Presence
// //     socket.on('userOnline', ({ userId }) => {
// //       setFriends((prev) => prev.map((f) => (idEq(f._id, userId) ? { ...f, isOnline: true } : f)));
// //       setChats((prev) =>
// //         prev.map((c) => ({
// //           ...c,
// //           participants: c.participants?.map((p) => (idEq(p._id, userId) ? { ...p, isOnline: true } : p)),
// //         }))
// //       );
// //     });

// //     socket.on('userOffline', ({ userId }) => {
// //       const now = new Date().toISOString();
// //       setFriends((prev) =>
// //         prev.map((f) => (idEq(f._id, userId) ? { ...f, isOnline: false, lastSeen: now } : f))
// //       );
// //       setChats((prev) =>
// //         prev.map((c) => ({
// //           ...c,
// //           participants: c.participants?.map((p) =>
// //             idEq(p._id, userId) ? { ...p, isOnline: false, lastSeen: now } : p
// //           ),
// //         }))
// //       );
// //     });

// //     socket.on('notification', (n) => {
// //       // hook your toasts here if needed
// //       console.log('notification', n);
// //     });
// //   }, [joinedChats, selectedChat, currentUser]);

// //   useEffect(() => {
// //     if (isAuthenticated && !socket) initializeSocket();
// //     return () => {};
// //   }, [isAuthenticated]); // eslint-disable-line

// //   useEffect(() => {
// //     messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
// //   }, [messages]);

// //   // Boot
// //   useEffect(() => {
// //     const token = localStorage.getItem('token');
// //     if (token) {
// //       setIsAuthenticated(true);
// //       loadInitial();
// //     }
// //   }, []);

// //   const loadInitial = async () => {
// //     setIsLoading(true);
// //     try {
// //       const [profile, chatsList, friendsList] = await Promise.all([
// //         api.users.getProfile(),
// //         api.chats.getAll(),
// //         api.friends.getFriends(),
// //       ]);
// //       setCurrentUser(profile);
// //       setChats(Array.isArray(chatsList) ? chatsList : []);
// //       setFriends(Array.isArray(friendsList) ? friendsList : []);
// //     } catch (e) {
// //       setError(e.message);
// //     } finally {
// //       setIsLoading(false);
// //     }
// //   };

// //   // Auth
// //   const handleSendOTP = async (e) => {
// //     e.preventDefault();
// //     setError(null);
// //     try {
// //       await api.auth.sendOTP(authEmail.trim().toLowerCase());
// //       setAuthStep('otp');
// //       alert('OTP sent!');
// //     } catch (e) {
// //       setError(e.message);
// //     }
// //   };

// //   const handleVerifyOTP = async (e) => {
// //     e.preventDefault();
// //     setError(null);
// //     try {
// //       const res = await api.auth.verifyOTP(authEmail.trim().toLowerCase(), authOTP.trim(), authName.trim());
// //       localStorage.setItem('token', res.token);
// //       setCurrentUser(res.user);
// //       setIsAuthenticated(true);
// //       loadInitial();
// //     } catch (e) {
// //       setError(e.message);
// //     }
// //   };

// //   const handleLogout = () => {
// //     localStorage.removeItem('token');
// //     setIsAuthenticated(false);
// //     setCurrentUser(null);
// //     setJoinedChats(new Set());
// //     if (socket) {
// //       socket.removeAllListeners();
// //       socket.disconnect();
// //       socket = null;
// //     }
// //   };

// //   // Chat
// //   const selectChat = async (chat) => {
// //     setSelectedChat(chat);
// //     setError(null);
// //     try {
// //       const data = await api.messages.getMessages(chat._id);
// //       // Server returns newest first; reverse for chronological display
// //       setMessages(Array.isArray(data) ? [...data].reverse() : []);
// //       if (socket && socket.connected) {
// //         socket.emit('joinChat', { chatId: chat._id }, (resp) => {
// //           if (resp?.success) setJoinedChats((prev) => new Set([...prev, chat._id]));
// //         });
// //         // mark read via socket (also triggers realtime read ack)
// //         socket.emit('messageRead', { chatId: chat._id });
// //       } else {
// //         // fallback http
// //         api.messages.markAsRead(chat._id).catch(() => {});
// //       }
// //     } catch (e) {
// //       setError(e.message);
// //     }
// //   };

// //   const sendMessage = (e) => {
// //     e.preventDefault();
// //     if (!messageInput.trim() || !selectedChat) return;
// //     if (!socket || !socket.connected) {
// //       setError('Not connected to server');
// //       return;
// //     }
// //     if (!joinedChats.has(selectedChat._id)) {
// //       setError('Joining chat...');
// //       return;
// //     }
// //     socket.emit(
// //       'sendMessage',
// //       { chatId: selectedChat._id, type: 'text', content: messageInput },
// //       (resp) => {
// //         if (resp && resp.success === false) {
// //           setError(resp.error || 'Failed to send');
// //         }
// //       }
// //     );
// //     setMessageInput('');
// //   };

// //   const handleTyping = (isTyping) => {
// //     if (selectedChat && socket && socket.connected) {
// //       socket.emit('typing', { chatId: selectedChat._id, isTyping });
// //     }
// //   };

// //   const handleFileUpload = async (file, type, purpose = 'message') => {
// //     setIsUploading(true);
// //     setError(null);
// //     try {
// //       const res = await api.upload.media(file, type);
// //       if (purpose === 'message' && selectedChat) {
// //         socket.emit('sendMessage', {
// //           chatId: selectedChat._id,
// //           type,
// //           content: res.url,
// //         });
// //       } else if (purpose === 'status') {
// //         await api.status.create(res.url, type, 'friends');
// //         if (activeView === 'status') loadStatuses();
// //       }
// //     } catch (e) {
// //       setError(e.message);
// //     } finally {
// //       setIsUploading(false);
// //     }
// //   };

// //   // Friends
// //   const searchUsers = async () => {
// //     if (!searchEmail.trim()) return;
// //     setError(null);
// //     try {
// //       const results = await api.chats.search(searchEmail.trim());
// //       setSearchResults(Array.isArray(results) ? results : []);
// //     } catch (e) {
// //       setError(e.message);
// //     }
// //   };

// //   const sendFriendRequest = async (emailArg) => {
// //     setError(null);
// //     const email = (emailArg || searchEmail || '').trim().toLowerCase();
// //     if (!email || !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
// //       setError('Please enter a valid email');
// //       return;
// //     }
// //     try {
// //       await api.friends.sendRequest(email);
// //       alert(`Friend request sent to ${email}`);
// //       loadFriendRequests();
// //     } catch (e) {
// //       setError(e.message);
// //     }
// //   };

// //   const handleFriendRequest = async (id, action) => {
// //     try {
// //       if (action === 'accept') await api.friends.acceptRequest(id);
// //       else await api.friends.rejectRequest(id);
// //       loadFriendRequests();
// //       loadFriends();
// //     } catch (e) {
// //       setError(e.message);
// //     }
// //   };

// //   const loadFriendRequests = async () => {
// //     try {
// //       const [received, sent] = await Promise.all([api.friends.getRequests(), api.friends.getSentRequests()]);
// //       setFriendRequests(Array.isArray(received) ? received : []);
// //       setSentRequests(Array.isArray(sent) ? sent : []);
// //     } catch {}
// //   };

// //   const loadFriends = async () => {
// //     try {
// //       const list = await api.friends.getFriends();
// //       setFriends(Array.isArray(list) ? list : []);
// //     } catch {}
// //   };

// //   const startChatWithUser = async (userId) => {
// //     setError(null);
// //     try {
// //       const chat = await api.chats.create(userId);
// //       setChats((prev) => {
// //         const exists = prev.find((c) => idEq(c._id, chat._id));
// //         return exists ? prev : [...prev, chat];
// //       });
// //       selectChat(chat);
// //       setActiveView('chats');
// //     } catch (e) {
// //       setError(e.message);
// //     }
// //   };

// //   // Status
// //   const loadStatuses = async () => {
// //     try {
// //       const [feed, mine] = await Promise.all([api.status.getFeed(), api.status.getMy()]);
// //       setStatusFeed(Array.isArray(feed) ? feed : []);
// //       setMyStatuses(Array.isArray(mine) ? mine : []);
// //     } catch {}
// //   };

// //   const viewStatus = async (status) => {
// //     setSelectedStatus(status);
// //     try {
// //       await api.status.markViewed(status._id);
// //       if (idEq(status.user._id, currentUser?._id)) {
// //         const viewers = await api.status.getViewers(status._id);
// //         setStatusViewers(Array.isArray(viewers) ? viewers : []);
// //       }
// //     } catch {}
// //   };

// //   // View switching
// //   useEffect(() => {
// //     if (!isAuthenticated) return;
// //     if (activeView === 'friends') {
// //       loadFriendRequests();
// //       loadFriends();
// //     } else if (activeView === 'status') {
// //       loadStatuses();
// //     } else if (activeView === 'profile' && currentUser) {
// //       // nothing extra for now
// //     }
// //   }, [activeView, isAuthenticated]); // eslint-disable-line

// //   // Auth screen
// //   if (!isAuthenticated) {
// //     return (
// //       <div className="min-h-screen bg-gray-100 flex items-center justify-center">
// //         <div className="bg-white p-8 rounded-lg shadow-lg w-96">
// //           <h1 className="text-3xl font-bold text-center mb-6 text-green-600">WhatsApp Clone</h1>
// //           {error && <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-4">{error}</div>}
// //           {authStep === 'email' ? (
// //             <form onSubmit={handleSendOTP}>
// //               <h2 className="text-xl mb-4">Enter your email</h2>
// //               <input
// //                 type="email"
// //                 value={authEmail}
// //                 onChange={(e) => setAuthEmail(e.target.value)}
// //                 placeholder="user@example.com"
// //                 className="w-full p-3 border rounded-lg mb-4"
// //                 required
// //               />
// //               <button type="submit" className="w-full bg-green-600 text-white p-3 rounded-lg hover:bg-green-700">
// //                 Send OTP
// //               </button>
// //             </form>
// //           ) : (
// //             <form onSubmit={handleVerifyOTP}>
// //               <h2 className="text-xl mb-4">Enter OTP sent to {authEmail}</h2>
// //               <input
// //                 type="text"
// //                 value={authOTP}
// //                 onChange={(e) => setAuthOTP(e.target.value)}
// //                 placeholder="123456"
// //                 className="w-full p-3 border rounded-lg mb-4"
// //                 maxLength="6"
// //                 required
// //               />
// //               <input
// //                 type="text"
// //                 value={authName}
// //                 onChange={(e) => setAuthName(e.target.value)}
// //                 placeholder="Your Name"
// //                 className="w-full p-3 border rounded-lg mb-4"
// //                 required
// //               />
// //               <button type="submit" className="w-full bg-green-600 text-white p-3 rounded-lg hover:bg-green-700">
// //                 Verify & Login
// //               </button>
// //               <button type="button" onClick={() => setAuthStep('email')} className="w-full mt-2 text-gray-600 hover:text-gray-800">
// //                 Change Email
// //               </button>
// //             </form>
// //           )}
// //         </div>
// //       </div>
// //     );
// //   }

// //   // Main App
// //   const otherUser = selectedChat ? getOtherParticipant(selectedChat, currentUser?._id) : null;

// //   return (
// //     <div className="flex h-screen bg-gray-100">
// //       {/* Sidebar */}
// //       <div className="w-1/3 bg-white border-r flex flex-col">
// //         <div className="bg-green-600 text-white p-4">
// //           <div className="flex items-center justify-between mb-4">
// //             <div className="flex items-center space-x-3">
// //               <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
// //                 {currentUser?.profilePicture ? (
// //                   <img src={currentUser.profilePicture} alt="" className="w-full h-full rounded-full" />
// //                 ) : (
// //                   <span>{currentUser?.name?.[0]?.toUpperCase()}</span>
// //                 )}
// //               </div>
// //               <span className="font-semibold">{currentUser?.name}</span>
// //             </div>
// //             <div className="flex items-center space-x-2">
// //               <div className={`w-2 h-2 rounded-full ${socketConnected ? 'bg-green-400' : 'bg-red-400'}`} title={socketConnected ? 'Connected' : 'Disconnected'} />
// //               <button onClick={handleLogout} className="text-sm hover:text-gray-200">
// //                 Logout
// //               </button>
// //             </div>
// //           </div>
// //           <div className="flex space-x-1">
// //             {['chats', 'status', 'friends', 'profile'].map((v) => (
// //               <button
// //                 key={v}
// //                 onClick={() => setActiveView(v)}
// //                 className={`flex-1 py-2 text-center capitalize rounded ${activeView === v ? 'bg-green-700' : 'hover:bg-green-700'}`}
// //               >
// //                 {v}
// //               </button>
// //             ))}
// //           </div>
// //         </div>

// //         {error && <div className="bg-red-100 border-b border-red-400 text-red-700 px-4 py-2 text-sm">{error}</div>}
// //         {isLoading && (
// //           <div className="p-4 text-center">
// //             <div className="inline-block animate-spin rounded-full h-8 w-8 border-b-2 border-green-600"></div>
// //           </div>
// //         )}

// //         <div className="flex-1 overflow-y-auto">
// //           {activeView === 'chats' && (
// //             <div>
// //               {Array.isArray(chats) && chats.length > 0 ? (
// //                 chats.map((chat) => {
// //                   const other = getOtherParticipant(chat, currentUser?._id);
// //                   return (
// //                     <div
// //                       key={chat._id}
// //                       onClick={() => selectChat(chat)}
// //                       className={`p-4 border-b cursor-pointer hover:bg-gray-50 ${idEq(selectedChat?._id, chat._id) ? 'bg-gray-100' : ''}`}
// //                     >
// //                       <div className="flex items-center space-x-3">
// //                         <div className="relative">
// //                           <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center">
// //                             {other?.profilePicture ? (
// //                               <img src={other.profilePicture} alt="" className="w-full h-full rounded-full" />
// //                             ) : (
// //                               <span>{other?.name?.[0]?.toUpperCase()}</span>
// //                             )}
// //                           </div>
// //                           <span
// //                             className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white ${
// //                               other?.isOnline ? 'bg-green-500' : 'bg-gray-300'
// //                             }`}
// //                           />
// //                         </div>
// //                         <div className="flex-1">
// //                           <div className="flex items-center justify-between">
// //                             <h3 className="font-semibold">{other?.name || 'Unknown'}</h3>
// //                           </div>
// //                           <p className="text-sm text-gray-600 truncate">{chat.lastMessage || 'No messages yet'}</p>
// //                         </div>
// //                       </div>
// //                     </div>
// //                   );
// //                 })
// //               ) : (
// //                 <div className="p-4 text-center text-gray-500">No chats yet</div>
// //               )}
// //             </div>
// //           )}

// //           {activeView === 'status' && (
// //             <div>
// //               <div className="p-4 border-b">
// //                 <div className="flex items-center justify-between">
// //                   <div className="flex items-center space-x-3">
// //                     <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center">
// //                       <span>+</span>
// //                     </div>
// //                     <div>
// //                       <h3 className="font-semibold">My Status</h3>
// //                       <p className="text-sm text-gray-600">{myStatuses.length > 0 ? `${myStatuses.length} updates` : 'Tap to add status'}</p>
// //                     </div>
// //                   </div>
// //                   <input
// //                     ref={statusFileInputRef}
// //                     type="file"
// //                     accept="image/*,video/*"
// //                     onChange={(e) => {
// //                       const file = e.target.files[0];
// //                       if (file) {
// //                         const type = file.type.startsWith('image/') ? 'image' : 'video';
// //                         handleFileUpload(file, type, 'status');
// //                       }
// //                     }}
// //                     className="hidden"
// //                   />
// //                   <button onClick={() => statusFileInputRef.current?.click()} className="text-green-600 hover:text-green-700">
// //                     Add Status
// //                   </button>
// //                 </div>
// //               </div>

// //               <div className="p-4">
// //                 <h3 className="text-sm text-gray-600 mb-2">Recent updates</h3>
// //                 {Array.isArray(statusFeed) && statusFeed.length > 0 ? (
// //                   statusFeed.map((group) => (
// //                     <div key={group.user?._id || Math.random()} className="mb-4">
// //                       {Array.isArray(group.statuses) &&
// //                         group.statuses.map((s) => (
// //                           <div
// //                             key={s._id}
// //                             onClick={() => viewStatus({ ...s, user: group.user })}
// //                             className="flex items-center space-x-3 p-2 hover:bg-gray-50 cursor-pointer rounded"
// //                           >
// //                             <div className="w-12 h-12 bg-gray-300 rounded-full flex items-center justify-center ring-2 ring-green-600">
// //                               {group.user?.profilePicture ? (
// //                                 <img src={group.user.profilePicture} alt="" className="w-full h-full rounded-full" />
// //                               ) : (
// //                                 <span>{group.user?.name?.[0]?.toUpperCase()}</span>
// //                               )}
// //                             </div>
// //                             <div>
// //                               <h3 className="font-semibold">{group.user?.name || 'Unknown'}</h3>
// //                               <p className="text-sm text-gray-600">{new Date(s.createdAt).toLocaleTimeString()}</p>
// //                             </div>
// //                           </div>
// //                         ))}
// //                     </div>
// //                   ))
// //                 ) : (
// //                   <p className="text-center text-gray-500">No status updates</p>
// //                 )}
// //               </div>
// //             </div>
// //           )}

// //           {activeView === 'friends' && (
// //             <div>
// //               <div className="p-4 border-b">
// //                 <div className="flex space-x-2">
// //                   <input
// //                     type="email"
// //                     value={searchEmail}
// //                     onChange={(e) => setSearchEmail(e.target.value)}
// //                     placeholder="Search by email..."
// //                     className="flex-1 p-2 border rounded"
// //                   />
// //                   <button onClick={searchUsers} className="bg-green-600 text-white px-4 py-2 rounded hover:bg-green-700">
// //                     Search
// //                   </button>
// //                 </div>
// //                 {searchResults.length > 0 && (
// //                   <div className="mt-4">
// //                     <h3 className="text-sm text-gray-600 mb-2">Search Results</h3>
// //                     {searchResults.map((u) => (
// //                       <div key={u._id} className="flex items-center justify-between p-2">
// //                         <div className="flex items-center space-x-2">
// //                           <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
// //                             <span>{u.name?.[0]?.toUpperCase()}</span>
// //                           </div>
// //                           <div>
// //                             <p className="font-semibold">{u.name}</p>
// //                             <p className="text-sm text-gray-600">{u.email}</p>
// //                           </div>
// //                         </div>
// //                         {!u.isFriend ? (
// //                           <button
// //                             onClick={() => sendFriendRequest(u.email)}
// //                             className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
// //                           >
// //                             Add Friend
// //                           </button>
// //                         ) : (
// //                           <button
// //                             onClick={() => startChatWithUser(u._id)}
// //                             className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
// //                           >
// //                             Chat
// //                           </button>
// //                         )}
// //                       </div>
// //                     ))}
// //                   </div>
// //                 )}
// //               </div>

// //               {friendRequests.length > 0 && (
// //                 <div className="p-4 border-b">
// //                   <h3 className="font-semibold mb-2">Friend Requests</h3>
// //                   {friendRequests.map((r) => (
// //                     <div key={r._id} className="flex items-center justify-between p-2">
// //                       <div className="flex items-center space-x-2">
// //                         <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
// //                           <span>{r.sender?.name?.[0]?.toUpperCase()}</span>
// //                         </div>
// //                         <div>
// //                           <p className="font-semibold">{r.sender?.name}</p>
// //                           <p className="text-sm text-gray-600">{r.sender?.email}</p>
// //                         </div>
// //                       </div>
// //                       <div className="flex space-x-2">
// //                         <button
// //                           onClick={() => handleFriendRequest(r._id, 'accept')}
// //                           className="bg-green-600 text-white px-3 py-1 rounded text-sm hover:bg-green-700"
// //                         >
// //                           Accept
// //                         </button>
// //                         <button
// //                           onClick={() => handleFriendRequest(r._id, 'reject')}
// //                           className="bg-red-600 text-white px-3 py-1 rounded text-sm hover:bg-red-700"
// //                         >
// //                           Reject
// //                         </button>
// //                       </div>
// //                     </div>
// //                   ))}
// //                 </div>
// //               )}

// //               <div className="p-4">
// //                 <h3 className="font-semibold mb-2">Friends ({friends.length})</h3>
// //                 {friends.length > 0 ? (
// //                   friends.map((f) => (
// //                     <div key={f._id} className="flex items-center justify-between p-2 hover:bg-gray-50">
// //                       <div className="flex items-center space-x-2">
// //                         <div className="relative">
// //                           <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
// //                             {f.profilePicture ? (
// //                               <img src={f.profilePicture} alt="" className="w-full h-full rounded-full" />
// //                             ) : (
// //                               <span>{f.name?.[0]?.toUpperCase()}</span>
// //                             )}
// //                           </div>
// //                           <span
// //                             className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white ${
// //                               f.isOnline ? 'bg-green-500' : 'bg-gray-300'
// //                             }`}
// //                           />
// //                         </div>
// //                         <div>
// //                           <p className="font-semibold">{f.name}</p>
// //                           <p className="text-xs text-gray-500">{f.isOnline ? 'Online' : formatLastSeen(f.lastSeen)}</p>
// //                         </div>
// //                       </div>
// //                       <button
// //                         onClick={() => startChatWithUser(f._id)}
// //                         className="bg-blue-600 text-white px-3 py-1 rounded text-sm hover:bg-blue-700"
// //                       >
// //                         Chat
// //                       </button>
// //                     </div>
// //                   ))
// //                 ) : (
// //                   <p className="text-center text-gray-500">No friends yet</p>
// //                 )}
// //               </div>
// //             </div>
// //           )}

// //           {activeView === 'profile' && (
// //             <div className="p-4">
// //               <div className="flex items-center space-x-4 mb-6">
// //                 <div className="w-20 h-20 bg-gray-300 rounded-full flex items-center justify-center">
// //                   {currentUser?.profilePicture ? (
// //                     <img src={currentUser.profilePicture} alt="" className="w-full h-full rounded-full" />
// //                   ) : (
// //                     <span className="text-2xl">{currentUser?.name?.[0]?.toUpperCase()}</span>
// //                   )}
// //                 </div>
// //                 <div className="flex-1">
// //                   <h2 className="text-xl font-bold">{currentUser?.name}</h2>
// //                   <p className="text-gray-600">{currentUser?.email}</p>
// //                 </div>
// //               </div>

// //               <div className="space-y-4">
// //                 <div>
// //                   <label className="text-sm text-gray-600">Phone</label>
// //                   <p className="font-semibold">{currentUser?.phoneNumber || 'Not set'}</p>
// //                 </div>
// //                 <div>
// //                   <label className="text-sm text-gray-600">About</label>
// //                   <p className="font-semibold">{currentUser?.about || 'Hey there! I am using WhatsApp Clone'}</p>
// //                 </div>
// //                 <div>
// //                   <label className="text-sm text-gray-600">Interests</label>
// //                   <p className="font-semibold">{currentUser?.interests || 'Not set'}</p>
// //                 </div>
// //                 <div>
// //                   <label className="text-sm text-gray-600">Privacy</label>
// //                   <p className="font-semibold capitalize">{currentUser?.privacyLevel || 'friends'}</p>
// //                 </div>
// //               </div>
// //             </div>
// //           )}
// //         </div>
// //       </div>

// //       {/* Chat pane */}
// //       <div className="flex-1 flex flex-col">
// //         {selectedChat ? (
// //           <>
// //             <div className="bg-white p-4 border-b flex items-center justify-between">
// //               <div className="flex items-center space-x-3">
// //                 <div className="relative">
// //                   <div className="w-10 h-10 bg-gray-300 rounded-full flex items-center justify-center">
// //                     {otherUser?.profilePicture ? (
// //                       <img src={otherUser.profilePicture} alt="" className="w-full h-full rounded-full" />
// //                     ) : (
// //                       <span>{otherUser?.name?.[0]?.toUpperCase()}</span>
// //                     )}
// //                   </div>
// //                   <span
// //                     className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-white ${
// //                       otherUser?.isOnline ? 'bg-green-500' : 'bg-gray-300'
// //                     }`}
// //                   />
// //                 </div>
// //                 <div>
// //                   <h3 className="font-semibold">{otherUser?.name}</h3>
// //                   {typingUsers[selectedChat._id] ? (
// //                     <p className="text-sm text-green-600">typing...</p>
// //                   ) : (
// //                     <p className="text-xs text-gray-500">
// //                       {otherUser?.isOnline ? 'Online' : formatLastSeen(otherUser?.lastSeen)}
// //                     </p>
// //                   )}
// //                 </div>
// //               </div>
// //               <button onClick={() => setSelectedChat(null)} className="text-gray-600 hover:text-gray-800">
// //                 ✕
// //               </button>
// //             </div>

// //             <div className="flex-1 bg-gray-50 p-4 overflow-y-auto">
// //               {Array.isArray(messages) &&
// //                 messages.map((m) => {
// //                   const isMine = idEq(m.sender?._id || m.sender, currentUser?._id);
// //                   // delivery/read state for my messages
// //                   let tick = 'single'; // 'single' | 'double' | 'double-blue'
// //                   if (isMine) {
// //                     const recipientId = otherUser?._id;
// //                     const deliveredTo = Array.isArray(m.deliveredTo) ? m.deliveredTo : [];
// //                     const readBy = Array.isArray(m.readBy) ? m.readBy : [];
// //                     const delivered = recipientId && deliveredTo.some((x) => idEq(x, recipientId));
// //                     const read =
// //                       m.read ||
// //                       (recipientId && readBy.some((x) => idEq(x, recipientId)));

// //                     if (read) tick = 'double-blue';
// //                     else if (delivered) tick = 'double';
// //                     else tick = 'single';
// //                   }

// //                   return (
// //                     <div key={m._id} className={`mb-4 flex ${isMine ? 'justify-end' : 'justify-start'}`}>
// //                       <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${isMine ? 'bg-green-600 text-white' : 'bg-white'}`}>
// //                         {m.type === 'text' && <p>{m.content}</p>}
// //                         {m.type === 'image' && <img src={m.content} alt="" className="max-w-full rounded" />}
// //                         {m.type === 'video' && <video src={m.content} controls className="max-w-full rounded" />}

// //                         <p className={`text-xs mt-1 ${isMine ? 'text-green-100' : 'text-gray-500'} flex items-center gap-2`}>
// //                           {new Date(m.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
// //                           {isMine && (
// //                             <span className={`${tick === 'double-blue' ? 'text-blue-300' : 'text-current'}`}>
// //                               {tick === 'single' ? '✓' : '✓✓'}
// //                             </span>
// //                           )}
// //                         </p>
// //                       </div>
// //                     </div>
// //                   );
// //                 })}
// //               <div ref={messagesEndRef} />
// //             </div>

// //             <form onSubmit={sendMessage} className="bg-white p-4 border-t flex items-center space-x-2">
// //               <input
// //                 ref={fileInputRef}
// //                 type="file"
// //                 accept="image/*,video/*"
// //                 onChange={(e) => {
// //                   const file = e.target.files[0];
// //                   if (file) {
// //                     const type = file.type.startsWith('image/') ? 'image' : 'video';
// //                     handleFileUpload(file, type, 'message');
// //                     e.target.value = null; // reset
// //                   }
// //                 }}
// //                 className="hidden"
// //               />
// //               <button type="button" onClick={() => fileInputRef.current?.click()} className="text-gray-600 hover:text-gray-800" disabled={isUploading}>
// //                 📎
// //               </button>
// //               <input
// //                 type="text"
// //                 value={messageInput}
// //                 onChange={(e) => {
// //                   setMessageInput(e.target.value);
// //                   handleTyping(e.target.value.length > 0);
// //                 }}
// //                 onBlur={() => handleTyping(false)}
// //                 placeholder={socketConnected ? 'Type a message...' : 'Connecting...'}
// //                 className="flex-1 p-2 border rounded-full"
// //                 disabled={isUploading || !socketConnected}
// //               />
// //               <button
// //                 type="submit"
// //                 className="bg-green-600 text-white p-2 rounded-full hover:bg-green-700 disabled:opacity-50"
// //                 disabled={!messageInput.trim() || isUploading || !socketConnected}
// //               >
// //                 ➤
// //               </button>
// //             </form>
// //           </>
// //         ) : selectedStatus ? (
// //           <div className="flex-1 bg-black flex flex-col">
// //             <div className="bg-gray-900 text-white p-4 flex items-center justify-between">
// //               <div className="flex items-center space-x-3">
// //                 <div className="w-10 h-10 bg-gray-700 rounded-full flex items-center justify-center">
// //                   {selectedStatus.user?.profilePicture ? (
// //                     <img src={selectedStatus.user.profilePicture} alt="" className="w-full h-full rounded-full" />
// //                   ) : (
// //                     <span>{selectedStatus.user?.name?.[0]?.toUpperCase()}</span>
// //                   )}
// //                 </div>
// //                 <div>
// //                   <h3 className="font-semibold">{selectedStatus.user?.name || 'Unknown'}</h3>
// //                   <p className="text-sm text-gray-400">{new Date(selectedStatus.createdAt).toLocaleTimeString()}</p>
// //                 </div>
// //               </div>
// //               <button onClick={() => setSelectedStatus(null)} className="text-white hover:text-gray-300">
// //                 ✕
// //               </button>
// //             </div>
// //             <div className="flex-1 flex items-center justify-center p-4">
// //               {selectedStatus.mediaType === 'image' ? (
// //                 <img src={selectedStatus.mediaUrl} alt="" className="max-w-full max-h-full" />
// //               ) : (
// //                 <video src={selectedStatus.mediaUrl} controls className="max-w-full max-h-full" />
// //               )}
// //             </div>
// //             {idEq(selectedStatus.user?._id, currentUser?._id) && statusViewers.length > 0 && (
// //               <div className="bg-gray-900 text-white p-4 max-h-48 overflow-y-auto">
// //                 <h4 className="text-sm mb-2">Viewed by {statusViewers.length}</h4>
// //                 {statusViewers.map((v) => (
// //                   <div key={v._id} className="flex items-center space-x-2 py-1">
// //                     <div className="w-6 h-6 bg-gray-700 rounded-full flex items-center justify-center text-xs">
// //                       {v.name?.[0]?.toUpperCase()}
// //                     </div>
// //                     <span className="text-sm">{v.name}</span>
// //                     <span className="text-xs text-gray-400">{v.viewedAt ? new Date(v.viewedAt).toLocaleTimeString() : ''}</span>
// //                   </div>
// //                 ))}
// //               </div>
// //             )}
// //           </div>
// //         ) : (
// //           <div className="flex-1 flex items-center justify-center bg-gray-50">
// //             <div className="text-center">
// //               <h2 className="text-2xl font-semibold text-gray-600 mb-2">Welcome to WhatsApp Clone</h2>
// //               <p className="text-gray-500">Select a chat to start messaging</p>
// //               {!socketConnected && <p className="text-sm text-red-500 mt-2">⚠️ Not connected to server</p>}
// //             </div>
// //           </div>
// //         )}
// //       </div>

// //       {isUploading && (
// //         <div className="fixed inset-0 bg-black bg-opacity-40 flex items-center justify-center z-50">
// //           <div className="bg-white p-6 rounded-lg">
// //             <p className="mb-2">Uploading...</p>
// //             <div className="w-64 bg-gray-200 rounded-full h-2">
// //               <div className="bg-green-600 h-2 rounded-full transition-all" style={{ width: `${uploadProgress}%` }} />
// //             </div>
// //           </div>
// //         </div>
// //       )}
// //     </div>
// //   );
// // }

// // export default App;



import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Heart, Sparkles, Music, VolumeX, Download } from 'lucide-react';
import html2canvas from 'html2canvas';

// AUDIO / IMAGE / VIDEO (adjust paths as needed)
import bgMusic from '../public/Konjam-Konjam.mp3';
import finalUsImage from '../public/0U2A3085.jpeg';
import audio7 from '../public/konjam-konjam_Vqozgro7.mp3';
import audio8 from '../public/konjam-konjam_Vqozgro8.mp3';
import audio9 from '../public/konjam-konjam_Vqozgro9.mp3';
import loveVideo from '../public/My video.mp4';

// YOUR WHATSAPP IMAGES (rename to actual file names or paths you use)
import img2021 from '../public/WhatsApp Image 2025-11-27 at 21.46.07.jpeg';
import img2022 from '../public/WhatsApp Image 2025-11-27 at 21.46.06.jpeg';
import img2023 from '../public/WhatsApp Image 2025-11-27 at 21.47.53 (1).jpeg';
import img2024 from '../public/WhatsApp Image 2025-11-27 at 21.47.53.jpeg';
import img2025 from '../public/WhatsApp Image 2025-11-27 at 21.46.55.jpeg';

const BirthdayApp = () => {
  const [stage, setStage] = useState('intro');
  const [musicPlaying, setMusicPlaying] = useState(true);
  const [candlesLit, setCandlesLit] = useState([true, true, true, true, true]);
  const [confetti, setConfetti] = useState([]);
  const [floatingHearts, setFloatingHearts] = useState([]);
  const [hasPlayed7, setHasPlayed7] = useState(false);
  const [showAudio9Overlay, setShowAudio9Overlay] = useState(false);
  const [audio9LineIndex, setAudio9LineIndex] = useState(0);
  const [isDim, setIsDim] = useState(true);

  const bgMusicRef = useRef(null);
  const audio7Ref = useRef(null);
  const audio8Ref = useRef(null);
  const audio9Ref = useRef(null);
  const finalRef = useRef(null);

  // USE YOUR IMAGES HERE
  const memories = [
    { year: '2020', caption: 'I propsed You ', img: 'data:image/jpeg;base64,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' }, // you can change if you have 2020 image
    { year: '2021', caption: 'You accedted my love proposal', img: img2021 },
    { year: '2022', caption: 'Growing closer', img: img2022 },
    { year: '2023', caption: 'Falling deeper', img: img2023 },
    { year: '2024', caption: 'Forever together', img: img2024 },
    { year: '2025', caption: 'Counting days to our forever', img: img2025 },
  ];

  const loveQuotes = [
    'Every moment with you feels like a dream come true',
    'You are my today and all of my tomorrows',
    "In you, I've found the love of my life",
    'My heart is and always will be yours',
    'You make every day feel like a celebration',
  ];

  const tamilKavithai = `
En idhaya kootilae
  un idhayam koodikka vaa,
Eer uyirai serka vaa,
  onraagaida vaa, Jaanu.

என் இதயக் கூட்டிலே
  உன் இதயம் கூடி வா,
இரு உயிரை சேர்க்க வா,
  ஒன்றாகிட வா, ஜானு.`;

  // BG MUSIC
  useEffect(() => {
    if (!bgMusicRef.current) return;
    bgMusicRef.current.volume = 0.6;
    if (musicPlaying) {
      const p = bgMusicRef.current.play();
      if (p && p.catch) p.catch(() => {});
    } else {
      bgMusicRef.current.pause();
      bgMusicRef.current.currentTime = 0;
    }
  }, [musicPlaying]);

  // Hearts on tap
  const createHeart = (e) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const heart = {
      id: Date.now(),
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
    setFloatingHearts((prev) => [...prev, heart]);
    setTimeout(() => {
      setFloatingHearts((prev) => prev.filter((h) => h.id !== heart.id));
    }, 2000);
  };

  // Confetti
  const createConfetti = () => {
    const pieces = Array.from({ length: 70 }, (_, i) => ({
      id: i,
      x: Math.random() * 100,
      delay: Math.random() * 0.5,
      duration: 2 + Math.random() * 2,
    }));
    setConfetti(pieces);
    setTimeout(() => setConfetti([]), 4000);
  };

  // Cake – blow candle
  const blowCandle = (index) => {
    const updated = [...candlesLit];
    if (!updated[index]) return;
    updated[index] = false;
    setCandlesLit(updated);

    // First candle → brighten a bit
    if (updated.filter(Boolean).length === candlesLit.length - 1) {
      setIsDim(false);
    }

    if (updated.every((c) => !c)) {
      // all off → split animation, then move
      setTimeout(() => setStage('cake-split'), 700);
    }
  };

  // Download final card
  const handleDownload = async () => {
    if (!finalRef.current) return;
    try {
      const canvas = await html2canvas(finalRef.current, {
        useCORS: true,
        scale: 2,
        backgroundColor: null,
      });
      const link = document.createElement('a');
      link.download = 'Happy-Birthday-My-Love.png';
      link.href = canvas.toDataURL('image/png');
      link.click();
    } catch (e) {
      console.error(e);
    }
  };

  // Audio 7 (twice) on scroll into kavithai – also stop bg music
  const playAudio7Twice = () => {
    if (!audio7Ref.current) return;

    // Stop bg music fully
    setMusicPlaying(false);
    bgMusicRef.current?.pause();
    if (bgMusicRef.current) bgMusicRef.current.currentTime = 0;

    // Stop other special audios
    audio8Ref.current?.pause();
    audio9Ref.current?.pause();
    if (audio8Ref.current) audio8Ref.current.currentTime = 0;
    if (audio9Ref.current) audio9Ref.current.currentTime = 0;

    audio7Ref.current.currentTime = 0;
    audio7Ref.current.play().catch(() => {});

    const handler = () => {
      audio7Ref.current?.removeEventListener('ended', handler);
      audio7Ref.current.currentTime = 0;
      audio7Ref.current.play().catch(() => {});
    };
    audio7Ref.current.addEventListener('ended', handler);
  };

  // Button: stop 7, play 8 then 9 with overlay (bg music still off)
  const handleLoveButtonClick = () => {
    if (audio7Ref.current) {
      audio7Ref.current.pause();
      audio7Ref.current.currentTime = 0;
    }
    setShowAudio9Overlay(false);
    setAudio9LineIndex(0);

    if (!audio8Ref.current || !audio9Ref.current) return;

    audio8Ref.current.currentTime = 0;
    audio8Ref.current.play().catch(() => {});

    const onAudio8End = () => {
      audio8Ref.current?.removeEventListener('ended', onAudio8End);

      setShowAudio9Overlay(true);
      setAudio9LineIndex(0);

      audio9Ref.current.currentTime = 0;
      audio9Ref.current.play().catch(() => {});

      const timings = [0, 4000, 8000];
      timings.forEach((t, idx) => {
        setTimeout(() => setAudio9LineIndex(idx), t);
      });

      const onAudio9End = () => {
        audio9Ref.current?.removeEventListener('ended', onAudio9End);
        setTimeout(() => {
          setShowAudio9Overlay(false);
          setAudio9LineIndex(0);
        }, 1500);
      };
      audio9Ref.current.addEventListener('ended', onAudio9End);
    };

    audio8Ref.current.addEventListener('ended', onAudio8End);
  };

  return (
    <div
      className="min-h-screen bg-gradient-to-br from-pink-200 via-purple-200 to-pink-300 overflow-hidden relative text-sm sm:text-base"
      onClick={createHeart}
    >
      {/* AUDIO TAGS */}
      <audio ref={bgMusicRef} src={bgMusic} loop />
      <audio ref={audio7Ref} src={audio7} />
      <audio ref={audio8Ref} src={audio8} />
      <audio ref={audio9Ref} src={audio9} />

      {/* Background particles */}
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        {[...Array(20)].map((_, i) => (
          <motion.div
            key={i}
            className="absolute w-1.5 h-1.5 sm:w-2 sm:h-2 bg-pink-300 rounded-full opacity-30"
            animate={{
              y: [0, -100, 0],
              x: [0, Math.random() * 50 - 25, 0],
              scale: [1, 1.5, 1],
              opacity: [0.3, 0.6, 0.3],
            }}
            transition={{
              duration: 3 + Math.random() * 2,
              repeat: Infinity,
              delay: Math.random() * 2,
            }}
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
            }}
          />
        ))}
      </div>

      {/* Floating hearts */}
      <AnimatePresence>
        {floatingHearts.map((heart) => (
          <motion.div
            key={heart.id}
            initial={{ opacity: 1, scale: 0, x: heart.x, y: heart.y }}
            animate={{ opacity: 0, scale: 2, y: heart.y - 160 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 2 }}
            className="absolute pointer-events-none z-50"
          >
            <Heart className="fill-pink-500 text-pink-500" size={20} />
          </motion.div>
        ))}
      </AnimatePresence>

      {/* Confetti */}
      <AnimatePresence>
        {confetti.map((piece) => (
          <motion.div
            key={piece.id}
            initial={{ y: -20, x: `${piece.x}vw`, opacity: 1, rotate: 0 }}
            animate={{ y: '100vh', rotate: 360, opacity: 0 }}
            transition={{
              duration: piece.duration,
              delay: piece.delay,
              ease: 'linear',
            }}
            className="absolute w-2 h-2 sm:w-3 sm:h-3 pointer-events-none"
            style={{
              background: ['#ff69b4', '#ff1493', '#ff69b4', '#ffc0cb', '#ff69b4'][piece.id % 5],
            }}
          />
        ))}
      </AnimatePresence>

      {/* Music control */}
      <motion.button
        whileHover={{ scale: 1.1 }}
        whileTap={{ scale: 0.9 }}
        className="fixed top-3 right-3 sm:top-4 sm:right-4 z-50 bg-white/80 backdrop-blur-sm p-2 sm:p-3 rounded-full shadow-lg"
        onClick={(e) => {
          e.stopPropagation();
          // If user toggles back on later (after kavithai), resume bg music
          setMusicPlaying((m) => !m);
        }}
      >
        {musicPlaying ? (
          <Music className="text-pink-500 w-4 h-4 sm:w-5 sm:h-5" />
        ) : (
          <VolumeX className="text-gray-500 w-4 h-4 sm:w-5 sm:h-5" />
        )}
      </motion.button>

      {/* INTRO */}
      <AnimatePresence>
        {stage === 'intro' && (
          <motion.div
            className="min-h-screen flex flex-col items-center justify-center px-4 sm:px-8 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.div
              animate={{ scale: [1, 1.2, 1], rotate: [0, 5, -5, 0] }}
              transition={{ duration: 2, repeat: Infinity }}
              className="mb-6 sm:mb-8"
            >
              <Heart className="w-20 h-20 sm:w-28 sm:h-28 fill-pink-500 text-pink-500 drop-shadow-2xl" />
            </motion.div>

            <motion.h1
              className="text-4xl sm:text-5xl md:text-7xl font-bold mb-2 sm:mb-4 bg-gradient-to-r from-pink-600 via-purple-600 to-pink-600 bg-clip-text text-transparent"
              style={{ fontFamily: 'cursive' }}
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.3 }}
            >
              Happy 26th Birthday
            </motion.h1>

            <motion.h2
              className="text-3xl sm:text-4xl md:text-5xl font-bold text-pink-600 mb-4 sm:mb-6"
              style={{ fontFamily: 'cursive' }}
              initial={{ y: 40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
              transition={{ delay: 0.6 }}
            >
              My Jaanu 💕
            </motion.h2>

            <motion.p
              className="text-lg sm:text-2xl text-purple-700 mb-8 sm:mb-10"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.9 }}
            >
              28 November 2024
            </motion.p>

            <motion.button
              className="bg-gradient-to-r from-pink-500 to-purple-500 text-white px-8 sm:px-12 py-3 sm:py-4 rounded-full text-lg sm:text-xl font-semibold shadow-2xl hover:shadow-pink-500/50 transition-all"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.2 }}
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
              onClick={(e) => {
                e.stopPropagation();
                setStage('balloons');
              }}
            >
              Start the Celebration 🎉
            </motion.button>
          </motion.div>
        )}
      </AnimatePresence>

      {/* BALLOONS */}
      <AnimatePresence>
        {stage === 'balloons' && (
          <motion.div
            className="min-h-screen flex flex-col items-center justify-center px-4 sm:px-8 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.h2
              className="text-3xl sm:text-4xl font-bold text-pink-600 mb-6 sm:mb-8"
              initial={{ y: -40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
            >
              Pop the balloons for a surprise! 🎈
            </motion.h2>

            <div className="flex gap-4 sm:gap-8 mb-10 sm:mb-12">
              {[0, 1, 2].map((i) => (
                <motion.div
                  key={i}
                  animate={{ y: [0, -20, 0] }}
                  transition={{ duration: 2, repeat: Infinity, delay: i * 0.3 }}
                  whileHover={{ scale: 1.05 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    setIsDim(true);
                    setStage('cake');
                  }}
                  className="cursor-pointer"
                >
                  <div className="w-16 h-24 sm:w-20 sm:h-28 bg-gradient-to-br from-pink-400 to-pink-600 rounded-full shadow-lg flex items-center justify-center text-3xl">
                    🎈
                  </div>
                  <div className="w-[2px] h-16 sm:h-20 bg-pink-300 mx-auto" />
                </motion.div>
              ))}
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CAKE – IMPROVED, MOBILE FRIENDLY */}
      <AnimatePresence>
        {stage === 'cake' && (
          <motion.div
            className="min-h-screen flex flex-col items-center justify-center px-4 sm:px-8 relative text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            {/* Dim layer */}
            <motion.div
              className="absolute inset-0 bg-black pointer-events-none"
              initial={{ opacity: 0 }}
              animate={{ opacity: isDim ? 0.6 : 0.2 }}
              transition={{ duration: 0.8 }}
            />

            <motion.h2
              className="relative z-10 text-2xl sm:text-3xl md:text-4xl font-bold text-pink-50 mb-6 sm:mb-8 drop-shadow-lg"
              initial={{ y: -40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
            >
              Make a wish and blow the candles! 🎂
            </motion.h2>

            {/* Cake on plate */}
            <motion.div
              className="relative z-10 w-full flex flex-col items-center"
              initial={{ scale: 0.8, y: 30 }}
              animate={{ scale: 1, y: 0 }}
              transition={{ type: 'spring', duration: 1, bounce: 0.35 }}
            >
              {/* Plate */}
              <motion.div
                className="w-56 sm:w-72 h-6 sm:h-8 bg-gradient-to-r from-gray-200 via-white to-gray-200 rounded-full shadow-xl mb-2"
                animate={{ scaleX: [1, 1.05, 1] }}
                transition={{ duration: 2.5, repeat: Infinity }}
              />

              {/* Cake body */}
              <div className="relative w-44 sm:w-56">
                {/* Bottom layer */}
                <motion.div
                  className="w-full h-16 sm:h-20 bg-gradient-to-b from-pink-300 to-pink-500 rounded-b-3xl shadow-2xl border-b-4 border-pink-200"
                  animate={{ y: [0, -2, 0] }}
                  transition={{ duration: 3, repeat: Infinity }}
                />
                {/* Middle frosting drip */}
                <div className="absolute -top-4 left-1/2 -translate-x-1/2 w-[92%] h-10 bg-pink-50 rounded-t-3xl shadow-md flex overflow-hidden">
                  {[...Array(8)].map((_, i) => (
                    <div
                      key={i}
                      className="flex-1 bg-pink-100 rounded-b-full mx-[1px]"
                      style={{ height: i % 2 === 0 ? '100%' : '75%' }}
                    />
                  ))}
                </div>
                {/* Top layer-with-candles */}
                <div className="absolute -top-10 left-1/2 -translate-x-1/2 w-32 sm:w-40 h-10 sm:h-12 bg-gradient-to-b from-pink-200 to-pink-400 rounded-t-3xl shadow-lg border-t-2 border-pink-100 flex items-end justify-center pb-1">
                  <div className="flex gap-2 sm:gap-3">
                    {candlesLit.map((lit, i) => (
                      <motion.div
                        key={i}
                        className="flex flex-col items-center cursor-pointer"
                        whileHover={{ scale: 1.15, y: -4 }}
                        whileTap={{ scale: 0.9 }}
                        onClick={(e) => {
                          e.stopPropagation();
                          blowCandle(i);
                        }}
                      >
                        <div className="w-1.5 sm:w-2 h-6 sm:h-8 bg-white rounded-t-full shadow-md relative overflow-hidden">
                          <motion.div
                            initial={{ y: 10 }}
                            animate={{ y: [10, -10, 10] }}
                            transition={{ duration: 3, repeat: Infinity, delay: i * 0.2 }}
                            className="absolute inset-0 bg-gradient-to-b from-pink-300 via-pink-100 to-white opacity-70"
                          />
                        </div>
                        {lit && (
                          <motion.div
                            className="w-2.5 h-4 sm:w-3 sm:h-5 bg-gradient-to-t from-yellow-500 via-orange-400 to-red-500 rounded-full -mt-2 shadow-lg blur-[1px]"
                            animate={{ scale: [1, 1.15, 1], opacity: [1, 0.7, 1], y: [0, -2, 0] }}
                            transition={{ duration: 0.4, repeat: Infinity }}
                          />
                        )}
                      </motion.div>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.p
              className="relative z-10 mt-6 sm:mt-8 text-pink-50 text-base sm:text-lg max-w-xs sm:max-w-md mx-auto drop-shadow"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.5 }}
            >
              Tap each candle to blow them out. When all are out, the cake will reveal the next surprise. ✨
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      {/* CAKE SPLIT + EXTRA WISHES */}
      <AnimatePresence>
        {stage === 'cake-split' && (
          <motion.div
            className="min-h-screen flex flex-col items-center justify-center px-4 sm:px-8 text-center"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onAnimationComplete={() => {
              createConfetti();
              setTimeout(() => setStage('memories'), 2200);
            }}
          >
            <div className="relative w-44 sm:w-56 h-32 sm:h-40 mb-6 sm:mb-8">
              <motion.div
                className="absolute inset-y-0 left-0 w-1/2 bg-gradient-to-b from-pink-300 to-pink-500 rounded-l-3xl shadow-2xl"
                initial={{ x: 0 }}
                animate={{ x: -80, rotate: -10 }}
                transition={{ duration: 1 }}
              />
              <motion.div
                className="absolute inset-y-0 right-0 w-1/2 bg-gradient-to-b from-pink-300 to-pink-500 rounded-r-3xl shadow-2xl"
                initial={{ x: 0 }}
                animate={{ x: 80, rotate: 10 }}
                transition={{ duration: 1 }}
              />
              <motion.div
                className="absolute inset-0 flex flex-col items-center justify-center gap-2 px-4"
                initial={{ opacity: 0, scale: 0.6 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.5, duration: 0.8 }}
              >
               <p className="text-black text-lg sm:text-xl font-semibold drop-shadow max-w-xs">
  நீ மெழுகுவர்த்தியை அணைத்தாலும்,  
  என் காதல் உன்னால் ஒருபோதும் அணையாது. 💖
</p>

<p className="text-black text-sm sm:text-base drop-shadow max-w-xs">
  நீ கேட்ட ஆசைகள் எல்லாம் நிறைவேறட்டும்…  
  அந்த நேரத்தில் உன் பக்கத்தில் நானே இருக்கணும். 🎂✨
</p>

              </motion.div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* MEMORIES + KAVITHAI + BUTTON TO FINAL */}
      <AnimatePresence>
        {stage === 'memories' && (
          <motion.div
            className="min-h-screen px-4 sm:px-8 py-12 sm:py-20"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <motion.h2
              className="text-3xl sm:text-4xl md:text-5xl font-bold text-center text-pink-600 mb-10 sm:mb-16"
              style={{ fontFamily: 'cursive' }}
              initial={{ y: -40, opacity: 0 }}
              animate={{ y: 0, opacity: 1 }}
            >
              Our Beautiful Journey 💕
            </motion.h2>

            <div className="max-w-5xl mx-auto space-y-16 sm:space-y-20">
              {memories.map((m, i) => (
                <motion.div
                  key={i}
                  className={`flex flex-col md:flex-row items-center gap-6 sm:gap-8 ${
                    i % 2 === 1 ? 'md:flex-row-reverse' : ''
                  }`}
                  initial={{ opacity: 0, x: i % 2 === 0 ? -80 : 80 }}
                  whileInView={{ opacity: 1, x: 0 }}
                  viewport={{ once: true, amount: 0.3 }}
                  transition={{ duration: 0.8, delay: i * 0.15 }}
                >
                  {/* SCRATCHABLE-ish IMAGE CARD */}
                  <motion.div
                    className="relative group w-full max-w-xs sm:max-w-sm rounded-2xl overflow-hidden shadow-2xl"
                    whileHover={{ scale: 1.03, rotate: 1 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <img
                      src={m.img}
                      alt={m.caption}
                      className="w-full h-64 sm:h-72 object-cover"
                    />
                    {/* subtle gradient frame */}
                    <div className="absolute inset-0 border-2 border-pink-200 rounded-2xl pointer-events-none" />
                    {/* scratch-like shimmer on hover/tap */}
                    <motion.div
                      className="absolute inset-0 bg-[radial-gradient(circle_at_10%_20%,rgba(255,255,255,0.35),transparent_60%),radial-gradient(circle_at_80%_80%,rgba(255,192,203,0.35),transparent_55%)] mix-blend-screen opacity-0 group-hover:opacity-100"
                      animate={{ x: ['-10%', '10%', '-10%'] }}
                      transition={{ duration: 5, repeat: Infinity }}
                    />
                  </motion.div>

                  <div className="flex-1 text-center md:text-left">
                    <h3 className="text-2xl sm:text-3xl font-bold text-purple-600 mb-2 sm:mb-3">
                      {m.year}
                    </h3>
                    <p className="text-xl text-pink-600 font-semibold">{m.caption}</p>
                    <motion.div
                      className="h-1 bg-gradient-to-r from-pink-400 to-purple-400 mt-3 rounded-full"
                      initial={{ width: 0 }}
                      whileInView={{ width: '100%' }}
                      viewport={{ once: true }}
                    />
                  </div>
                </motion.div>
              ))}
            </div>

            {/* Love quotes */}
            <div className="max-w-3xl mx-auto mt-16 sm:mt-24 space-y-8 sm:space-y-12">
              <motion.h3
                className="text-3xl sm:text-4xl font-bold text-center text-purple-600 mb-4 sm:mb-8"
                style={{ fontFamily: 'cursive' }}
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
              >
                Words from My Heart 💌
              </motion.h3>
              {loveQuotes.map((q, i) => (
                <motion.div
                  key={i}
                  className="bg-white/70 backdrop-blur-sm p-5 sm:p-8 rounded-2xl shadow-xl border border-pink-200"
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: i * 0.15 }}
                >
                  <p className="text-lg sm:text-2xl text-center text-purple-700 italic">"{q}"</p>
                  <Sparkles className="w-6 h-6 sm:w-8 sm:h-8 text-pink-500 mx-auto mt-3" />
                </motion.div>
              ))}
            </div>

            {/* Kavithai section */}
            <div className="max-w-3xl mx-auto mt-16 sm:mt-24">
              <motion.div
                className="bg-gradient-to-br from-pink-100/80 to-purple-100/80 backdrop-blur-md p-6 sm:p-8 rounded-3xl shadow-2xl border border-pink-200"
                initial={{ opacity: 0, y: 40 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.6 }}
                onViewportEnter={() => {
                  if (!hasPlayed7) {
                    setHasPlayed7(true);
                    playAudio7Twice();
                  }
                }}
              >
                <h3
                  className="text-2xl sm:text-3xl font-bold text-center text-pink-600 mb-3 sm:mb-4"
                  style={{ fontFamily: 'cursive' }}
                >
                  For You, My Jaanu 💗
                </h3>
                <pre className="whitespace-pre-wrap text-base sm:text-xl text-purple-800 text-center leading-relaxed">
                  {tamilKavithai}
                </pre>
                <motion.button
                  className="mt-5 sm:mt-6 mx-auto flex items-center gap-2 bg-gradient-to-r from-pink-500 to-purple-500 text-white px-5 py-2.5 sm:px-8 sm:py-3 rounded-full shadow-lg text-sm sm:text-base"
                  whileHover={{ scale: 1.08 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleLoveButtonClick();
                  }}
                >
                  <Heart className="w-4 h-4 sm:w-5 sm:h-5 fill-white" />
                  Tap to hear what I said
                </motion.button>
              </motion.div>
            </div>

            {/* To final section */}
            <motion.div
              className="flex justify-center mt-20 sm:mt-28"
              initial={{ opacity: 0, scale: 0 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ type: 'spring', delay: 0.4 }}
            >
              <motion.button
                className="bg-gradient-to-r from-pink-500 via-purple-500 to-pink-500 text-white px-10 sm:px-16 py-3 sm:py-4 rounded-full text-lg sm:text-2xl font-bold shadow-2xl animate-pulse"
                whileHover={{ scale: 1.08 }}
                whileTap={{ scale: 0.96 }}
                onClick={(e) => {
                  e.stopPropagation();
                  createConfetti();
                  setStage('final');
                }}
              >
                💝 Tap for Your Special Message 💝
              </motion.button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* FINAL MESSAGE + LOVE VIDEO */}
      <AnimatePresence>
        {stage === 'final' && (
          <motion.div
            className="min-h-screen flex flex-col items-center justify-center px-4 sm:px-8 py-10 relative"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
          >
            <div
              className="absolute inset-0 bg-cover bg-center filter blur-lg scale-105 opacity-70"
              style={{ backgroundImage: `url(${finalUsImage})` }}
            />
            <div className="absolute inset-0 bg-gradient-to-br from-pink-200/70 via-white/60 to-purple-200/70" />

            <motion.div
              ref={finalRef}
              className="relative z-10 max-w-4xl w-full bg-white/85 backdrop-blur-xl p-6 sm:p-8 md:p-10 rounded-3xl shadow-2xl border-4 border-pink-300 flex flex-col gap-8"
              initial={{ scale: 0, rotate: -180 }}
              animate={{ scale: 1, rotate: 0 }}
              transition={{ type: 'spring', duration: 1 }}
            >
              {/* Decorative hearts */}
              <motion.div
                className="absolute -top-10 -right-8 sm:-top-12 sm:-right-12 w-16 h-16 sm:w-20 sm:h-20"
                animate={{ rotate: 360 }}
                transition={{ duration: 20, repeat: Infinity, ease: 'linear' }}
              >
                <Heart className="w-full h-full fill-pink-500 text-pink-500" />
              </motion.div>
              <motion.div
                className="absolute -bottom-10 -left-8 sm:-bottom-12 sm:-left-12 w-16 h-16 sm:w-20 sm:h-20"
                animate={{ rotate: -360 }}
                transition={{ duration: 18, repeat: Infinity, ease: 'linear' }}
              >
                <Heart className="w-full h-full fill-purple-500 text-purple-500" />
              </motion.div>

              {/* Photo + text */}
              <div className="flex flex-col md:flex-row gap-6 sm:gap-8 items-center">
                <div className="flex-1 flex items-center justify-center">
                  <div className="relative w-32 h-32 sm:w-40 sm:h-40 md:w-48 md:h-48 rounded-full overflow-hidden shadow-2xl border-4 border-pink-300">
                    <img src={finalUsImage} alt="Us" className="w-full h-full object-cover" />
                    <motion.div
                      className="absolute inset-0 rounded-full border-4 border-pink-400/70"
                      animate={{ scale: [1, 1.12, 1], opacity: [0.8, 0.2, 0.8] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    />
                  </div>
                </div>

                <div className="flex-[2]">
                  <motion.h2
                    className="text-3xl sm:text-4xl md:text-5xl font-bold text-center md:text-left mb-4 sm:mb-6 bg-gradient-to-r from-pink-600 to-purple-600 bg-clip-text text-transparent"
                    style={{ fontFamily: 'cursive' }}
                    initial={{ y: -20, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                  >
                    My Dearest Jaanu,
                  </motion.h2>
                  <motion.div
                    className="space-y-3 sm:space-y-4 text-base sm:text-lg md:text-xl text-gray-700 leading-relaxed"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.5 }}
                  >
                    <p className="text-center md:text-left">
                      From the moment you were <span className="text-pink-600 font-bold">my crush</span>,
                      to becoming <span className="text-purple-600 font-bold">my girlfriend</span>, and soon{' '}
                      <span className="text-pink-600 font-bold">my wife</span>...
                    </p>
                    <p className="text-center md:text-left">
                      Every single day with you has been a blessing. You’ve filled my life with
                      <span className="text-pink-500 font-bold"> love</span>,
                      <span className="text-purple-500 font-bold"> laughter</span>, and
                      <span className="text-pink-500 font-bold"> endless joy</span>.
                    </p>
                    <p className="text-center md:text-left">
                      On this special day, I want you to know that you are my
                      <span className="text-pink-600 font-bold"> everything</span> — my best friend, my soulmate, my forever.
                    </p>
                    <motion.p
                      className="text-center text-2xl sm:text-3xl font-bold text-transparent bg-gradient-to-r from-pink-600 via-purple-600 to-pink-600 bg-clip-text mt-2 sm:mt-4"
                      style={{ fontFamily: 'cursive' }}
                      animate={{ scale: [1, 1.05, 1] }}
                      transition={{ duration: 2, repeat: Infinity }}
                    >
                      Happy 26th Birthday, My Love! 💖
                    </motion.p>
                    <p className="text-center text-xl sm:text-2xl text-purple-700">
                      Forever yours,
                      <br />
                      <span className="text-pink-600 font-bold">Your Future Husband 💍</span>
                    </p>
                  </motion.div>
                </div>
              </div>

              {/* LOVE VIDEO SECTION */}
              <div className="mt-4 sm:mt-6">
                <h3 className="text-center text-xl sm:text-2xl font-semibold text-pink-600 mb-2 sm:mb-3">
                  A Little Movie of Us 🎥💗
                </h3>
                <div className="relative rounded-2xl overflow-hidden shadow-xl border border-pink-200 bg-black/80">
                  <motion.div
                    className="absolute inset-0 pointer-events-none"
                    initial={{ opacity: 0.3 }}
                    animate={{ opacity: [0.3, 0.6, 0.3] }}
                    transition={{ duration: 3, repeat: Infinity }}
                  >
                    {[...Array(40)].map((_, i) => (
                      <motion.div
                        key={i}
                        className="absolute w-1.5 h-1.5 bg-pink-400/70 rounded-full"
                        initial={{ opacity: 0, y: '100%', x: `${Math.random() * 100}%` }}
                        animate={{ opacity: [0, 1, 0], y: ['100%', '-10%'] }}
                        transition={{
                          duration: 4 + Math.random() * 3,
                          repeat: Infinity,
                          delay: Math.random() * 3,
                        }}
                      />
                    ))}
                  </motion.div>
                  <video
                    src={loveVideo}
                    controls
                    className="relative z-10 w-full max-h-72 object-contain"
                  />
                </div>
              </div>

              {/* Download button */}
              <motion.div
                className="flex justify-center mt-5 sm:mt-6"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 1 }}
              >
                <motion.button
                  className="bg-gradient-to-r from-pink-500 to-purple-500 text-white px-6 sm:px-8 py-2.5 sm:py-3 rounded-full shadow-lg flex items-center gap-2 text-sm sm:text-base"
                  whileHover={{ scale: 1.07 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={(e) => {
                    e.stopPropagation();
                    handleDownload();
                  }}
                >
                  <Download size={18} />
                  Save This Memory
                </motion.button>
              </motion.div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* AUDIO 9 OVERLAY */}
      <AnimatePresence>
        {showAudio9Overlay && (
          <motion.div
            className="fixed inset-0 z-[999] flex items-center justify-center bg-gradient-to-br from-pink-900 via-purple-900 to-black overflow-hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div className="absolute inset-0 pointer-events-none">
              {[...Array(80)].map((_, i) => (
                <motion.div
                  key={i}
                  className="absolute w-1.5 h-1.5 sm:w-2 sm:h-2 bg-pink-400 rounded-full"
                  initial={{
                    opacity: 0,
                    y: '100vh',
                    x: Math.random() * 100 + 'vw',
                    scale: 0.5,
                  }}
                  animate={{
                    opacity: [0, 1, 0],
                    y: ['100vh', '-10vh'],
                    scale: [0.5, 1.4, 0.8],
                  }}
                  transition={{
                    duration: 6 + Math.random() * 4,
                    repeat: Infinity,
                    delay: Math.random() * 3,
                  }}
                />
              ))}
            </div>

            <div className="relative z-10 max-w-md sm:max-w-2xl mx-auto text-center px-4">
              <motion.p
                key={audio9LineIndex}
                className="text-xl sm:text-2xl md:text-3xl text-pink-100 leading-relaxed whitespace-pre-line"
                style={{ fontFamily: 'cursive' }}
                initial={{ opacity: 0, y: 30 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -30 }}
                transition={{ duration: 0.8 }}
              >
                {audio9LineIndex === 0 &&
`En idhaya kootilae
un idhayam koodikka vaa,`}

                {audio9LineIndex === 1 &&
`Eer uyirai serka vaa,
onraagaida vaa, Jaanu.`}

                {audio9LineIndex === 2 &&
`என் இதயக் கூட்டிலே
உன் இதயம் கூடி வா,
இரு உயிரை சேர்க்க வா,
ஒன்றாகிட வா, ஜானு.`}
              </motion.p>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
};

export default BirthdayApp;