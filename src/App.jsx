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
// import CreateQuestion from "./pages/CreateQuestion";
// import CreateQuestionPaper from "./pages/CreateQuestionPaper";
// import ScheduleExam from "./pages/ScheduleExam";
// import DownloadQuestionPaper from "./pages/DownloadQuestionPaper";
// import ExamsStudent from "./pages/ExamStudent";
// import TakeExam from "./pages/TakeExam";
// import ExamsAdmin from "./pages/ExamAdmin";
// import { TermsProvider } from "./contexts/TermContext";
// import ExamResults from "./pages/Exams/ExamResults";
// import ExamHistory from "./pages/Exams/ExamHistory";
// import Chatbot from "./components/layout/Chatbot";

// const queryClient = new QueryClient();

// const App = () => {
//   const user = useAuth();
//   return (
   
//   <TermsProvider>
//   <QueryClientProvider client={queryClient}>
//     <TooltipProvider>
//       <Toaster />
//       <Sonner />
//       <BrowserRouter basename="/react-app">
//               <AuthProvider>
//           <Routes>
//             {/* Public routes */}
//             <Route path="/" element={<Landing />} />
//             <Route path="/login" element={<Login />} />
//             <Route path="/finishing-school" element={<FinishingSchool />} />
//             <Route path="/professional-services" element={<ProfessionalServices />} />
//             {/* Protected routes */}
//             <Route path="/dashboard" element={<Dashboard />} />
//             <Route path="/student-dashboard" element={<StudentDashboard />} />
//             <Route path="/departments" element={<Departments />} />
//             <Route path="/batches" element={<Batches />} />
//             <Route path="/students" element={<Students />} />
//             <Route path='/classroom' element={<Classrooms/>} />
//             <Route path='/student-classroom' element={<StudentClassrooms/>} />
          
//             <Route path="/staff" element={<Staff />} />
//             <Route path="/student-profile" element={<StudentProfile />} />
//             <Route path="/staff-profile" element={<StaffProfile />} />
//             <Route path="/settings" element={<Settings />} />
//             <Route path="/enquiries" element={<Enquiries />} />
//             <Route path="admin-enquiries" element={<AdminEnquiries />} />
//             <Route path="/exams" element={<ExamsAdmin />} />
//           <Route path="/exams/create-question" element={<CreateQuestion />} />
//           <Route path="/exams/create-question-paper" element={<CreateQuestionPaper />} />
//           <Route path="/exams/schedule-exam" element={<ScheduleExam />} />
//           <Route path="/exams/download-question-paper" element={<DownloadQuestionPaper />} />
//           <Route path='/student-exams' element={<ExamsStudent />} />
//           <Route path="/student-exams/take/:examScheduleId" element={<TakeExam />} />
   
//           <Route path="/student-exams/results/:resultId" element={<ExamResults />} />
//           <Route path="/student-exams/history" element={<ExamHistory />} />
//             {/* Catch-all route */}
//             <Route path="*" element={<NotFound />} />
//           </Routes>
//           {user && <Chatbot />}
//         </AuthProvider>
//       </BrowserRouter>
//     </TooltipProvider>
//   </QueryClientProvider>
//   </TermsProvider>
  
// );
// }
// export default App;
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
      </Routes>
      {user && <Chatbot />}
      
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

