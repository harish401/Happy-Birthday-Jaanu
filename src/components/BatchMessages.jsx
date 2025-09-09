import React, { useState, useEffect, useCallback } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { 
  MessageCircle, 
  Clock, 
  User, 
  Wifi, 
  WifiOff, 
  RefreshCw, 
  Bell,
  AlertCircle,
  CheckCircle
} from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import batchMessageService from '@/lib/batchMessageService';
import socketService from '@/lib/socketService';
import { cn } from '@/lib/utils';

const BatchMessages = ({ studentId, batchId, token, className }) => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [isConnected, setIsConnected] = useState(false);
  const [newMessageCount, setNewMessageCount] = useState(0);
  const { toast } = useToast();

  // Format date helper
  const formatDate = (dateString) => {
    const date = new Date(dateString);
    const now = new Date();
    const diffInHours = Math.abs(now - date) / (1000 * 60 * 60);
    
    if (diffInHours < 1) {
      const diffInMinutes = Math.abs(now - date) / (1000 * 60);
      return `${Math.floor(diffInMinutes)} min ago`;
    } else if (diffInHours < 24) {
      return `${Math.floor(diffInHours)} hours ago`;
    } else {
      return date.toLocaleString('en-US', {
        day: 'numeric',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      });
    }
  };

  // Handle new batch message from WebSocket
  const handleNewBatchMessage = useCallback((message) => {
    console.log('Received batch message:', message);
    
    // Only add if it's for the current batch
    if (message.batchId === batchId) {
      setMessages((prevMessages) => {
        // Check if message already exists to avoid duplicates
        const exists = prevMessages.some(msg => msg._id === message._id);
        if (exists) return prevMessages;
        
        return [message, ...prevMessages];
      });
      
      setNewMessageCount(prev => prev + 1);
      
      // Show toast notification
      toast({
        title: 'New Announcement',
        description: `From ${message.sender}: ${message.message.substring(0, 50)}${message.message.length > 50 ? '...' : ''}`,
        variant: 'default',
      });
    }
  }, [batchId, toast]);

  // Fetch existing batch messages
  const fetchMessages = async () => {
    if (!batchId) {
      console.log('No batchId provided for fetchMessages');
      return;
    }
    
    console.log('Fetching messages for batch:', batchId);
    
    try {
      setLoading(true);
      setError('');
      const response = await batchMessageService.getBatchMessages(batchId);
      console.log('Fetched messages:', response);
      setMessages(response);
    } catch (err) {
      console.error('Error fetching batch messages:', err);
      const errorMessage = err.response?.data?.message || 'Failed to load announcements';
      setError(errorMessage);
      toast({
        title: 'Error',
        description: errorMessage,
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  // Initialize WebSocket connection and fetch messages
  useEffect(() => {
    if (!studentId || !batchId || !token) {
      console.log('Missing required props:', { studentId, batchId, token: !!token });
      return;
    }

    console.log('Initializing BatchMessages with:', { studentId, batchId, token: !!token });

    // Connect to WebSocket
    const socket = socketService.connect(studentId, token);
    
    // Set up connection status listeners
    const handleConnect = () => {
      setIsConnected(true);
      console.log('Connected to batch messaging');
    };
    
    const handleDisconnect = () => {
      setIsConnected(false);
      console.log('Disconnected from batch messaging');
    };

    socket.on('connect', handleConnect);
    socket.on('disconnect', handleDisconnect);
    
    // Set initial connection status
    setIsConnected(socket.connected);

    // Listen for batch messages
    socketService.onBatchMessage(handleNewBatchMessage);

    // Fetch existing messages
    fetchMessages();

    // Cleanup on unmount
    return () => {
      socketService.offBatchMessage(handleNewBatchMessage);
      socket.off('connect', handleConnect);
      socket.off('disconnect', handleDisconnect);
    };
  }, [studentId, batchId, token, handleNewBatchMessage]);

  // Clear new message count when user views messages
  const handleViewMessages = () => {
    setNewMessageCount(0);
  };

  if (!batchId) {
    return (
      <Card className={className}>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5 text-muted-foreground" />
            <span>Batch Announcements</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="p-6 text-center">
          <AlertCircle className="h-8 w-8 mx-auto mb-2 text-muted-foreground" />
          <p className="text-sm font-medium mb-2">No Batch Assigned</p>
          <p className="text-xs text-muted-foreground">
            Contact your administrator to be assigned to a batch to receive announcements.
          </p>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className={cn("relative", className)} onClick={handleViewMessages}>
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageCircle className="h-5 w-5 text-primary" />
            <span>Batch Announcements</span>
          </div>
          
          <div className="flex items-center gap-2">
            {newMessageCount > 0 && (
              <Badge variant="destructive" className="animate-pulse">
                <Bell className="h-3 w-3 mr-1" />
                {newMessageCount} new
              </Badge>
            )}
            
            <div className="flex items-center gap-1">
              {isConnected ? (
                <Wifi className="h-4 w-4 text-green-500" />
              ) : (
                <WifiOff className="h-4 w-4 text-red-500" />
              )}
              <span className="text-xs text-muted-foreground">
                {isConnected ? 'Live' : 'Offline'}
              </span>
            </div>
            
            <Button
              variant="ghost"
              size="sm"
              onClick={(e) => {
                e.stopPropagation();
                fetchMessages();
              }}
              disabled={loading}
              className="h-8 w-8 p-0"
            >
              <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
            </Button>
          </div>
        </CardTitle>
      </CardHeader>
      
      <CardContent>
        {error && (
          <Alert variant="destructive" className="mb-4">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        
        {loading ? (
          <div className="flex items-center justify-center p-8">
            <RefreshCw className="h-6 w-6 animate-spin mr-2" />
            <span className="text-sm text-muted-foreground">Loading announcements...</span>
          </div>
        ) : messages.length > 0 ? (
          <ScrollArea className="h-80">
            <div className="space-y-3">
              {messages.map((msg) => (
                <div
                  key={msg._id}
                  className="p-3 rounded-lg border bg-card hover:bg-muted/50 transition-colors"
                >
                  <div className="flex items-start justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <User className="h-4 w-4 text-muted-foreground" />
                      <span className="font-medium text-sm">{msg.sender}</span>
                    </div>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <Clock className="h-3 w-3" />
                      <span>{formatDate(msg.createdAt)}</span>
                    </div>
                  </div>
                  
                  <p className="text-sm leading-relaxed">{msg.message}</p>
                  
                  {/* Show if message is recent (less than 1 hour) */}
                  {new Date() - new Date(msg.createdAt) < 60 * 60 * 1000 && (
                    <Badge variant="secondary" className="mt-2 text-xs">
                      <CheckCircle className="h-3 w-3 mr-1" />
                      Recent
                    </Badge>
                  )}
                </div>
              ))}
            </div>
          </ScrollArea>
        ) : (
          <div className="text-center p-8">
            <MessageCircle className="h-12 w-12 mx-auto mb-4 text-muted-foreground opacity-50" />
            <div className="text-sm font-medium mb-2">No announcements yet</div>
            <div className="text-xs text-muted-foreground">
              You'll see batch announcements here when they're posted
            </div>
          </div>
        )}
        
        {!isConnected && (
          <Alert className="mt-4 border-amber-200 bg-amber-50">
            <WifiOff className="h-4 w-4 text-amber-600" />
            <AlertDescription className="text-amber-800">
              Connection lost. New announcements may not appear in real-time.
            </AlertDescription>
          </Alert>
        )}
      </CardContent>
    </Card>
  );
};

export default BatchMessages;
