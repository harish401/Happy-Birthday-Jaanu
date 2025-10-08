import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/AuthContext';
import { useTerms } from '../../contexts/TermContext';
import {
  LayoutDashboard,
  GraduationCap,
  Users,
  CalendarDays,
  BookOpen,
  Settings,
  Menu,
  X,
  Mail,
  FileText,
  FolderOpen,
  Bell,
  FileQuestionIcon,
  PaperclipIcon,
  RecycleIcon,
  BarChart3,
} from 'lucide-react';
import { School } from 'lucide-react';

const Sidebar = ({ toggleMobileSidebar, isMobileSidebarOpen, isExpanded, toggleSidebar }) => {
  const location = useLocation();
  const { user } = useAuth();
  const { termsAndConditions } = useTerms();

  const sidebarItems = [
    {
      title: 'Dashboard',
      href: '/dashboard',
      icon: <LayoutDashboard className="h-5 w-5" />,
      requiredRole: 'admin',
    },
    {
      title: 'Dashboard',
      href: '/student-dashboard',
      icon: <LayoutDashboard className="h-5 w-5" />,
      requiredRole: 'student',
    },
    {
      title: 'Departments',
      href: '/departments',
      icon: <BookOpen className="h-5 w-5" />,
      requiredRole: 'admin',
    },
    {
      title: 'Batches',
      href: '/batches',
      icon: <CalendarDays className="h-5 w-5" />,
      requiredRole: 'admin',
    },
    {
      title: 'Students',
      href: '/students',
      icon: <GraduationCap className="h-5 w-5" />,
      requiredRole: 'admin',
    },
    {
      title: 'Exams',
      href: '/exams',
      icon: <FileText className="h-5 w-5" />,
      requiredRole: 'admin',
    },
    {
      title: 'Exams',
      href: '/student-exams',
      icon: <FileText className="h-5 w-5" />,
      requiredRole: 'student',
    },
    {
      title: 'Questions',
      href: '/create-question',
      icon: <FileQuestionIcon className="h-5 w-5" />,
      requiredRole: 'admin',
    },
    {
      title: 'Question Paper',
      href: '/create-question-paper',
      icon: <PaperclipIcon className="h-5 w-5" />,
      requiredRole: 'admin',
    },
    {
      title: 'Staff',
      href: '/staff',
      icon: <Users className="h-5 w-5" />,
      requiredRole: 'admin',
    },
    {
      title: 'Classroom',
      href: '/classroom',
      icon: <GraduationCap className="h-5 w-5" />,
      requiredRole: 'admin',
    },
    {
      title: 'Classroom',
      href: '/student-classroom',
      icon: <GraduationCap className="h-5 w-5" />,
      requiredRole: 'student',
    },
    {
      title: 'Study Materials',
      href: '/admin-study-materials',
      icon: <FolderOpen className="h-5 w-5" />,
      requiredRole: 'admin',
    },
    {
      title: 'Study Materials',
      href: '/student-study-materials',
      icon: <FolderOpen className="h-5 w-5" />,
      requiredRole: 'student',
    },
    {
      title: 'Notifications',
      href: '/notification-dashboard',
      icon: <Bell className="h-5 w-5" />,
      requiredRole: 'admin',
    },
    {
      title: 'Enquiries',
      href: '/admin-enquiries',
      icon: <Mail className="h-5 w-5" />,
      requiredRole: 'admin',
    },
    {
      title: 'Recycle Bin',
      href: '/recycle-bin',
      icon: <RecycleIcon className="h-5 w-5" />,
      requiredRole: 'admin',
    },
    {
      title: 'Student Profile',
      href: '/student-profile',
      icon: <GraduationCap className="h-5 w-5" />,
      requiredRole: 'student',
    },
    {
      title: 'My Enquiries',
      href: '/enquiries',
      icon: <Mail className="h-5 w-5" />,
      requiredRole: 'student',
    },
    {
      title: 'Staff Profile',
      href: '/staff-profile',
      icon: <Users className="h-5 w-5" />,
      requiredRole: 'staff',
    },
    {
      title: 'Settings',
      href: '/settings',
      icon: <Settings className="h-5 w-5" />,
    },
    {
      title: 'Pre Schooling ',
      href: '/assessment-test',
      icon: <School className="h-5 w-5" />,
      requiredRole: 'student',
      requiresPreSchooling: true, // Add flag to indicate preSchooling requirement
    },


    
  ];

  const filteredItems = sidebarItems.filter((item) => {
    // Filter by role
    const roleMatches = !item.requiredRole || item.requiredRole === user?.role;

    // For students, filter by preSchooling if the item requires it
    if (user?.role === 'student' && item.requiresPreSchooling) {
      return roleMatches && user?.studentProfile?.preSchooling === true;
    }

    return roleMatches;
  });

  return (
    <aside
      className={cn(
        'bg-sidebar border-r border-border flex-shrink-0 h-screen fixed top-0 left-0 overflow-y-auto transition-all duration-300',
        isExpanded ? 'w-64' : 'w-16',
        isMobileSidebarOpen ? 'block z-50' : 'hidden sm:block',
      )}
    >
      <div className="p-4 flex items-center justify-between">
        <div className={cn('flex items-center', !isExpanded && 'hidden')}>
          <img
            src="https://www.uniquementors.com/logo.svg"
            alt="Logo"
            className="h-32 w-32"
          />
        </div>
        <button
          onClick={toggleSidebar}
          className="p-2 rounded-md hover:bg-accent hover:text-accent-foreground"
        >
          {isExpanded ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <nav className={cn('px-2 pb-8', isExpanded ? 'block' : 'flex flex-col items-center')}>
        {filteredItems.map((item) => {
          const isDisabled =
            user?.role === 'student' &&
            !termsAndConditions &&
            item.href !== '/student-profile' &&
            item.href !== '/settings';
          return (
            <Link
              key={item.href}
              to={isDisabled ? '#' : item.href}
              title={isDisabled ? 'Accept Terms and Conditions to access this page' : ''}
              onClick={(e) => {
                if (isDisabled) {
                  e.preventDefault();
                  return;
                }
                if (isMobileSidebarOpen) toggleMobileSidebar();
              }}
              className={cn(
                'flex items-center h-10 mb-1 text-sm rounded-md transition-colors',
                isExpanded ? 'px-4' : 'px-2 justify-center',
                location.pathname === item.href && !isDisabled
                  ? 'bg-primary text-primary-foreground font-medium'
                  : isDisabled
                  ? 'text-muted-foreground opacity-50 cursor-not-allowed'
                  : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground',
              )}
            >
              {item.icon}
              <span className={cn('ml-3', !isExpanded && 'hidden')}>
                {item.title}
              </span>
            </Link>
          );
        })}
      </nav>

      <div
        className={cn(
          'border-t border-border mt-auto px-6 py-4',
          !isExpanded && 'px-2 flex justify-center',
        )}
      >
        <div className={cn('flex items-center', !isExpanded && 'flex-col')}>
          <div className="w-8 h-8 rounded-full bg-accent flex items-center justify-center">
            <Users className="h-4 w-4" />
          </div>
          <div className={cn('ml-3', !isExpanded && 'ml-0 mt-2 text-center')}>
            <p className={cn('text-sm font-medium', !isExpanded && 'hidden')}>
              {user?.name}
            </p>
            <p
              className={cn(
                'text-xs text-muted-foreground capitalize',
                !isExpanded && 'hidden',
              )}
            >
              {user?.role}
            </p>
          </div>
        </div>
      </div>
    </aside>
  );
};

export default Sidebar;