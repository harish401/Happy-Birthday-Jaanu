import { useState, useEffect, useCallback, useRef } from 'react';

/**
 * Custom hook for managing SSE (Server-Sent Events) connections
 * @param {string} userId - The user ID to connect with
 * @param {function} onNotification - Callback function to handle incoming notifications
 * @param {object} options - Configuration options
 * @returns {object} - Connection status and utilities
 */
export const useSSENotifications = (userId, onNotification, options = {}) => {
  const [eventSource, setEventSource] = useState(null);
  const [connectionStatus, setConnectionStatus] = useState('disconnected');
  const [reconnectAttempts, setReconnectAttempts] = useState(0);
  
  // Use refs to avoid dependency issues
  const onNotificationRef = useRef(onNotification);
  const reconnectAttemptsRef = useRef(0);

  const {
    maxReconnectAttempts = 5,
    reconnectDelay = 5000,
    apiUrl = import.meta.env.VITE_API_URL || 'https://unique-mentors-backend-262670566314.asia-south1.run.app',
    enableLogging = true,
  } = options;

  // Update refs when props change
  useEffect(() => {
    onNotificationRef.current = onNotification;
  }, [onNotification]);

  useEffect(() => {
    reconnectAttemptsRef.current = reconnectAttempts;
  }, [reconnectAttempts]);

  const log = useCallback((message, ...args) => {
    if (enableLogging) {
      console.log(`[SSE] ${message}`, ...args);
    }
  }, [enableLogging]);

  const connect = useCallback(() => {
    if (!userId) {
      log('No userId provided, skipping connection');
      return null;
    }

    const sseUrl = `${apiUrl}/sse/connect/${userId}`;
    log('Connecting to SSE:', sseUrl);
    
    const es = new EventSource(sseUrl);
    setConnectionStatus('connecting');

    es.onopen = () => {
      log('SSE connection opened');
      setConnectionStatus('connected');
      setReconnectAttempts(0);
    };

    es.onmessage = (event) => {
      log('SSE message received:', event.data);
      try {
        const data = JSON.parse(event.data);
        onNotificationRef.current(data, 'message');
      } catch (error) {
        console.error('Error parsing SSE message:', error);
      }
    };

    // Listen for specific event types
// Inside useSSENotifications
const eventTypes = [
  'connected',
  'newVideo',
  'batchMessage',
  'enquiryUpdated',
  'newEnquiry',
  'examScheduled',
  'examStatusUpdated',
  'paymentReminder',
  'adminMessage',
  // Add these:
  'studyMaterialScheduled',
  'studyMaterialAvailable',
  'studyMaterialExpired',
];
    
    eventTypes.forEach(eventType => {
      es.addEventListener(eventType, (event) => {
        // Enhanced logging for debugging
        log(`RAW SSE ${eventType} EVENT:`, event);
        log(`SSE ${eventType} event:`, event.data);
        
        try {
          const data = JSON.parse(event.data);
          
          // Special logging for admin messages
          if (eventType === 'adminMessage') {
            log('ADMIN NOTIFICATION RECEIVED:', {
              data,
              readyState: es.readyState,
              timestamp: new Date().toISOString()
            });
          }
          
          onNotificationRef.current(data, eventType);
        } catch (error) {
          console.error(`Error parsing ${eventType} event:`, error);
          log(`Error details for ${eventType}:`, {
            error: error.toString(),
            eventData: event.data
          });
        }
      });
    });

    es.onerror = (error) => {
      console.error('SSE connection error:', error);
      setConnectionStatus('error');
      
      // Enhanced error logging
      log('SSE connection error details:', {
        error,
        userId,
        readyState: es.readyState,
        timestamp: new Date().toISOString()
      });
      
      // Only attempt reconnect if we haven't exceeded max attempts
      const currentAttempts = reconnectAttemptsRef.current;
      if (currentAttempts < maxReconnectAttempts) {
        const delay = reconnectDelay * Math.pow(2, Math.min(currentAttempts, 5)); // Cap exponential growth
        log(`Attempting to reconnect in ${delay}ms (attempt ${currentAttempts + 1}/${maxReconnectAttempts})`);
        
        setTimeout(() => {
          if (es.readyState === EventSource.CLOSED) {
            setConnectionStatus('reconnecting');
            setReconnectAttempts(prev => prev + 1);
            // Don't call connect() here to avoid infinite loops
          }
        }, delay);
      } else {
        log('Max reconnection attempts reached');
        setConnectionStatus('failed');
      }
    };

    return es;
  }, [userId, apiUrl, maxReconnectAttempts, reconnectDelay, log]);

  const disconnect = useCallback(() => {
    if (eventSource) {
      log('Closing SSE connection');
      eventSource.close();
      setEventSource(null);
      setConnectionStatus('disconnected');
      setReconnectAttempts(0);
    }
  }, [eventSource, log]);

  const reconnect = useCallback(() => {
    if (eventSource) {
      eventSource.close();
    }
    setEventSource(null);
    setReconnectAttempts(0);
    setConnectionStatus('disconnected');
    
    // Delay before reconnecting to avoid rapid reconnection
    setTimeout(() => {
      const newEventSource = connect();
      if (newEventSource) {
        setEventSource(newEventSource);
      }
    }, 1000);
  }, [eventSource, connect]);

  // Main effect to establish connection
  useEffect(() => {
    if (!userId) {
      return;
    }

    // Only connect if we don't have an active connection
    if (!eventSource || eventSource.readyState === EventSource.CLOSED) {
      const es = connect();
      if (es) {
        setEventSource(es);
      }
    }

    // Cleanup function
    return () => {
      if (eventSource && eventSource.readyState !== EventSource.CLOSED) {
        log('Cleaning up SSE connection');
        eventSource.close();
      }
    };
  }, [userId]); // Only depend on userId

  // Separate effect for handling reconnection attempts
  useEffect(() => {
    if (connectionStatus === 'reconnecting' && reconnectAttempts > 0) {
      const es = connect();
      if (es) {
        setEventSource(es);
      }
    }
  }, [reconnectAttempts, connectionStatus, connect]);

  return {
    connectionStatus,
    eventSource,
    reconnectAttempts,
    maxReconnectAttempts,
    connect,
    disconnect,
    reconnect,
  };
};

/**
 * Simplified hook for basic SSE notifications
 * @param {string} userId - The user ID to connect with
 * @param {function} onNotification - Callback function to handle incoming notifications
 * @returns {string} - Connection status
 */
export const useSimpleSSE = (userId, onNotification) => {
  const { connectionStatus } = useSSENotifications(userId, onNotification, {
    enableLogging: false,
  });
  
  return connectionStatus;
};

export default useSSENotifications;
