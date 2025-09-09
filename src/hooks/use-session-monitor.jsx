// hooks/useSessionMonitor.js
import { useEffect, useRef } from 'react';
import { useAuth } from '@/contexts/AuthContext';
import authService from '@/lib/authService';
import { toast } from 'sonner';

export const useSessionMonitor = () => {
  const { user, logout } = useAuth();
  const intervalRef = useRef(null);
  const lastSessionCountRef = useRef(0);

  useEffect(() => {
    if (!user) return;

    const checkSessions = async () => {
      try {
        const sessions = await authService.getActiveSessionsWithoutAuth();
        const currentSessionCount = sessions.length;
        
        // If session count increased, show popup
        if (lastSessionCountRef.current > 0 && currentSessionCount > lastSessionCountRef.current) {
          const newSession = sessions[sessions.length - 1]; // Get the latest session
          showNewDeviceAlert(newSession);
        }
        
        lastSessionCountRef.current = currentSessionCount;
      } catch (error) {
        console.error('Error checking sessions:', error);
      }
    };

    const showNewDeviceAlert = (newSession) => {
      toast.error(
        `New login detected from ${newSession.deviceInfo} (IP: ${newSession.ipAddress})`,
        {
          duration: 0, // Don't auto-dismiss
          action: {
            label: 'Force Logout Other Device',
            onClick: async () => {
              try {
                await authService.forceLogoutDevice(newSession.sessionId);
                toast.success('Other device logged out successfully');
              } catch (error) {
                toast.error('Failed to logout other device');
              }
            },
          },
          cancel: {
            label: 'Logout This Device',
            onClick: () => {
              logout();
              toast.info('You have been logged out');
            },
          },
        }
      );
    };

    // Initial check
    checkSessions();
    
    // Set up polling every 30 seconds
    intervalRef.current = setInterval(checkSessions, 30000);

    return () => {
      if (intervalRef.current) {
        clearInterval(intervalRef.current);
      }
    };
  }, [user, logout]);
};

// Alternative using React Query for better performance
export const useSessionMonitorWithQuery = () => {
  const { user, logout } = useAuth();
  const lastSessionCountRef = useRef(0);

  const { data: sessions } = useQuery({
    queryKey: ['activeSessions', user?._id],
    queryFn: () => authService.getActiveSessionsWithoutAuth(),
    enabled: !!user,
    refetchInterval: 30000, // Poll every 30 seconds
    onSuccess: (sessions) => {
      const currentSessionCount = sessions.length;
      
      if (lastSessionCountRef.current > 0 && currentSessionCount > lastSessionCountRef.current) {
        const newSession = sessions[sessions.length - 1];
        showNewDeviceAlert(newSession);
      }
      
      lastSessionCountRef.current = currentSessionCount;
    },
  });

  const showNewDeviceAlert = (newSession) => {
    toast.error(
      `New login detected from ${newSession.deviceInfo} (IP: ${newSession.ipAddress})`,
      {
        duration: 0,
        action: {
          label: 'Force Logout Other Device',
          onClick: async () => {
            try {
              await authService.forceLogoutDevice(newSession.sessionId);
              toast.success('Other device logged out successfully');
            } catch (error) {
              toast.error('Failed to logout other device');
            }
          },
        },
        cancel: {
          label: 'Logout This Device',
          onClick: () => {
            logout();
            toast.info('You have been logged out');
          },
        },
      }
    );
  };
};