import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import Sidebar from './Sidebar';
import { TermsProvider, useTerms } from '../../contexts/TermContext'
import { useAuth } from '@/contexts/AuthContext';
import studentService from '@/lib/studentService';
import { useToast } from '@/components/ui/use-toast';
import { Loader2 } from 'lucide-react';
import { cn } from '@/lib/utils';
import Header from './Header';
const MainLayoutContent = ({ children, requiredRole,hideNavigation = false  }) => {

  const { user } = useAuth();
  const { toast } = useToast();
  const navigate = useNavigate();
  const location = useLocation();
  const { setTermsAndConditions } = useTerms();
  const [isMobileSidebarOpen, setIsMobileSidebarOpen] = useState(false);
  const [isExpanded, setIsExpanded] = useState(true);
  const [isLoading, setIsLoading] = useState(true);
  const [termsChecked, setTermsChecked] = useState(false);

  const toggleMobileSidebar = () => setIsMobileSidebarOpen(!isMobileSidebarOpen);
  const toggleSidebar = () => setIsExpanded(!isExpanded);

  // Fetch termsAndConditions for students
  useEffect(() => {
    const checkTermsAndConditions = async () => {
      if (!user || user.role !== 'student') {
        setIsLoading(false);
        return;
      }

      try {
        const data = await studentService.getStudentByUserId(user._id);
        const termsAccepted = data.termsAndConditions || false;
        setTermsChecked(termsAccepted);
        setTermsAndConditions(termsAccepted);
      } catch (error) {
        console.error('Failed to fetch terms and conditions:', error);
        toast({
          title: 'Error',
          description: 'Failed to verify Terms and Conditions. Please try again.',
          variant: 'destructive',
        });
        // Redirect to student-profile on error to ensure terms are checked
        navigate('/student-profile');
      } finally {
        setIsLoading(false);
      }
    };

    checkTermsAndConditions();
  }, [user, toast, navigate, setTermsAndConditions]);

  // Redirect if termsAndConditions is false and not on /student-profile
  useEffect(() => {
    if (isLoading || !user || user.role !== 'student') return;

    if (!termsChecked && location.pathname !== '/student-profile' &&
      location.pathname !== '/settings') {
      toast({
        title: 'Action Required',
        description: 'Please accept the Terms and Conditions to access this page.',
        variant: 'destructive',
      });
      navigate('/student-profile', { replace: true });
    }
  }, [termsChecked, location.pathname, navigate, isLoading, user, toast]);

  if (isLoading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-screen">
        <Loader2 className="h-12 w-12 animate-spin text-primary" />
        <p className="mt-4 text-muted-foreground">Verifying access...</p>
      </div>
    );
  }

  // if (location.pathname !== '/settings' && user?.role !== requiredRole) {
  //   return (
  //     <div className="flex items-center justify-center min-h-screen">
  //       <p className="text-xl text-destructive">Check Terms and Conditions need to access feature</p>
  //     </div>
  //   );
  // }

  return (
    <div className="flex min-h-screen w-full bg-background">
     {!hideNavigation &&
      <Sidebar
        toggleMobileSidebar={toggleMobileSidebar}
        isMobileSidebarOpen={isMobileSidebarOpen}
        isExpanded={isExpanded}
        toggleSidebar={toggleSidebar}
      />
     }
      {/* Main Content */}
      <div
        className={cn(
          'flex flex-col flex-1 overflow-hidden',
          isExpanded ? 'sm:ml-64' : 'sm:ml-16', // Dynamic offset
        )}
      >
         {!hideNavigation &&
        <Header toggleMobileSidebar={toggleMobileSidebar} />
}
        <main className="flex-1 overflow-y-auto p-6">
          {children}
        </main>
      </div>
      {/* Overlay for mobile sidebar */}
      {isMobileSidebarOpen && (
        <div
          className="fixed inset-0 bg-black bg-opacity-50 sm:hidden"
          onClick={toggleMobileSidebar}
        ></div>
      )}
    </div>
  );
};

const MainLayout = ({ children, requiredRole }) => (
  <TermsProvider>
    <MainLayoutContent requiredRole={requiredRole}>
      
      {children}
    </MainLayoutContent>
  </TermsProvider>
);

export default MainLayout;

