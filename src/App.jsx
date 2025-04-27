import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./contexts/AuthContext";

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

const queryClient = new QueryClient();

const App = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <AuthProvider>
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
            <Route path='/classroom' element={<Classrooms/>} />
            <Route path='/student-classroom' element={<StudentClassrooms/>} />
          
            <Route path="/staff" element={<Staff />} />
            <Route path="/student-profile" element={<StudentProfile />} />
            <Route path="/staff-profile" element={<StaffProfile />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/enquiries" element={<Enquiries />} />
            <Route path="admin-enquiries" element={<AdminEnquiries />} />
            
            {/* Catch-all route */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </AuthProvider>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
