import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { 
  MessageSquare, 
  Send, 
  Users, 
  Clock, 
  User, 
  Wifi, 
  WifiOff, 
  RefreshCw, 
  Bell,
  AlertCircle,
  CheckCircle,
  Plus,
  Search,
  Filter,
  Calendar,
  MessageCircle,
  Trash2,
  Edit3
} from 'lucide-react';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { useToast } from '@/components/ui/use-toast';
import batchMessageService from '@/lib/batchMessageService';
import { cn } from '@/lib/utils';

const BatchMessagesPage = () => {
  const [messages, setMessages] = useState([]);
  const [batches, setBatches] = useState([]);
  const [selectedBatch, setSelectedBatch] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filterBatch, setFilterBatch] = useState('all');
  
  // Form state
  const [newMessage, setNewMessage] = useState({
    batchId: '',
    message: '',
    sender: 'Admin'
  });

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
      return date.toLocaleDateString('en-US', {
        day: 'numeric',
        month: 'short',
        year: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
      });
    }
  };

  // Fetch all batches
  const fetchBatches = async () => {
    try {
      const response = await batchMessageService.getAllBatches();
      setBatches(response);
    } catch (err) {
      console.error('Error fetching batches:', err);
      toast({
        title: 'Error',
        description: 'Failed to load batches',
        variant: 'destructive',
      });
    }
  };

  // Fetch messages for selected batch
  const fetchMessages = async (batchId = selectedBatch) => {
    if (!batchId) return;
    
    try {
      setLoading(true);
      setError('');
      const response = await batchMessageService.getBatchMessages(batchId);
      setMessages(response);
    } catch (err) {
      console.error('Error fetching batch messages:', err);
      const errorMessage = err.response?.data?.message || 'Failed to load messages';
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

  // Send new message
  const handleSendMessage = async () => {
    if (!newMessage.batchId || !newMessage.message.trim()) {
      toast({
        title: 'Validation Error',
        description: 'Please select a batch and enter a message',
        variant: 'destructive',
      });
      return;
    }

    try {
      setLoading(true);
      await batchMessageService.sendBatchMessage(newMessage);
      
      toast({
        title: 'Success',
        description: 'Message sent successfully to batch',
        variant: 'default',
      });

      // Reset form
      setNewMessage({
        batchId: '',
        message: '',
        sender: 'Admin'
      });
      setIsDialogOpen(false);

      // Refresh messages if viewing the same batch
      if (selectedBatch === newMessage.batchId) {
        fetchMessages(selectedBatch);
      }
    } catch (err) {
      console.error('Error sending message:', err);
      toast({
        title: 'Error',
        description: err.response?.data?.message || 'Failed to send message',
        variant: 'destructive',
      });
    } finally {
      setLoading(false);
    }
  };

  // Filter messages based on search and batch filter
  const filteredMessages = messages.filter(msg => {
    const matchesSearch = msg.message.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         msg.sender.toLowerCase().includes(searchTerm.toLowerCase());
    return matchesSearch;
  });

  useEffect(() => {
    fetchBatches();
  }, []);

  useEffect(() => {
    if (selectedBatch) {
      fetchMessages(selectedBatch);
    }
  }, [selectedBatch]);

  return (
    <div className="container mx-auto p-6 space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-3">
            <MessageSquare className="h-8 w-8 text-primary" />
            Batch Messages
          </h1>
          <p className="text-muted-foreground mt-1">
            Send announcements and manage communication with student batches
          </p>
        </div>

        <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
          <DialogTrigger asChild>
            <Button className="flex items-center gap-2">
              <Plus className="h-4 w-4" />
              New Message
            </Button>
          </DialogTrigger>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <MessageCircle className="h-5 w-5" />
                Send Batch Message
              </DialogTitle>
              <DialogDescription>
                Send an announcement to all students in a specific batch
              </DialogDescription>
            </DialogHeader>
            
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="batch-select">Select Batch</Label>
                <Select
                  value={newMessage.batchId}
                  onValueChange={(value) => setNewMessage(prev => ({ ...prev, batchId: value }))}
                >
                  <SelectTrigger>
                    <SelectValue placeholder="Choose a batch..." />
                  </SelectTrigger>
                  <SelectContent>
                    {batches.map((batch) => (
                      <SelectItem key={batch._id} value={batch._id}>
                        <div className="flex items-center gap-2">
                          <Users className="h-4 w-4" />
                          {batch.name}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              <div className="space-y-2">
                <Label htmlFor="sender">Sender Name</Label>
                <Input
                  id="sender"
                  value={newMessage.sender}
                  onChange={(e) => setNewMessage(prev => ({ ...prev, sender: e.target.value }))}
                  placeholder="Enter sender name..."
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="message">Message</Label>
                <Textarea
                  id="message"
                  value={newMessage.message}
                  onChange={(e) => setNewMessage(prev => ({ ...prev, message: e.target.value }))}
                  placeholder="Type your announcement here..."
                  rows={4}
                  className="resize-none"
                />
                <div className="text-xs text-muted-foreground text-right">
                  {newMessage.message.length}/500 characters
                </div>
              </div>
            </div>

            <DialogFooter>
              <Button
                variant="outline"
                onClick={() => setIsDialogOpen(false)}
                disabled={loading}
              >
                Cancel
              </Button>
              <Button
                onClick={handleSendMessage}
                disabled={loading || !newMessage.batchId || !newMessage.message.trim()}
                className="flex items-center gap-2"
              >
                {loading ? (
                  <RefreshCw className="h-4 w-4 animate-spin" />
                ) : (
                  <Send className="h-4 w-4" />
                )}
                Send Message
              </Button>
            </DialogFooter>
          </DialogContent>
        </Dialog>
      </div>

      {/* Filters and Controls */}
      <Card>
        <CardContent className="p-4">
          <div className="flex flex-col sm:flex-row gap-4">
            <div className="flex-1">
              <Label htmlFor="batch-filter" className="text-sm font-medium mb-2 block">
                View Messages for Batch
              </Label>
              <Select value={selectedBatch} onValueChange={setSelectedBatch}>
                <SelectTrigger>
                  <SelectValue placeholder="Select a batch to view messages..." />
                </SelectTrigger>
                <SelectContent>
                  {batches.map((batch) => (
                    <SelectItem key={batch._id} value={batch._id}>
                      <div className="flex items-center gap-2">
                        <Users className="h-4 w-4" />
                        {batch.name}
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="flex-1">
              <Label htmlFor="search" className="text-sm font-medium mb-2 block">
                Search Messages
              </Label>
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                <Input
                  id="search"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search messages or senders..."
                  className="pl-9"
                />
              </div>
            </div>

            <div className="flex items-end">
              <Button
                variant="outline"
                onClick={() => fetchMessages()}
                disabled={loading || !selectedBatch}
                className="flex items-center gap-2"
              >
                <RefreshCw className={cn("h-4 w-4", loading && "animate-spin")} />
                Refresh
              </Button>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Messages Display */}
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <MessageCircle className="h-5 w-5" />
              <span>
                {selectedBatch 
                  ? `Messages for ${batches.find(b => b._id === selectedBatch)?.name || 'Selected Batch'}`
                  : 'Select a batch to view messages'
                }
              </span>
            </div>
            {filteredMessages.length > 0 && (
              <Badge variant="secondary">
                {filteredMessages.length} message{filteredMessages.length !== 1 ? 's' : ''}
              </Badge>
            )}
          </CardTitle>
        </CardHeader>
        
        <CardContent>
          {error && (
            <Alert variant="destructive" className="mb-4">
              <AlertCircle className="h-4 w-4" />
              <AlertDescription>{error}</AlertDescription>
            </Alert>
          )}
          
          {!selectedBatch ? (
            <div className="text-center p-12">
              <Users className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
              <div className="text-lg font-medium mb-2">Select a Batch</div>
              <div className="text-sm text-muted-foreground max-w-md mx-auto">
                Choose a batch from the dropdown above to view and manage messages for that group of students.
              </div>
            </div>
          ) : loading ? (
            <div className="flex items-center justify-center p-12">
              <RefreshCw className="h-8 w-8 animate-spin mr-3 text-primary" />
              <span className="text-lg text-muted-foreground">Loading messages...</span>
            </div>
          ) : filteredMessages.length > 0 ? (
            <ScrollArea className="h-96">
              <div className="space-y-4">
                {filteredMessages.map((msg) => (
                  <div
                    key={msg._id}
                    className="p-4 rounded-lg border bg-card hover:bg-muted/30 transition-all duration-200 shadow-sm"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
                          <User className="h-5 w-5 text-primary" />
                        </div>
                        <div>
                          <div className="font-medium text-sm">{msg.sender}</div>
                          <div className="flex items-center gap-1 text-xs text-muted-foreground">
                            <Clock className="h-3 w-3" />
                            <span>{formatDate(msg.createdAt)}</span>
                          </div>
                        </div>
                      </div>
                      
                      {/* Show if message is recent (less than 24 hours) */}
                      {new Date() - new Date(msg.createdAt) < 24 * 60 * 60 * 1000 && (
                        <Badge variant="secondary" className="text-xs">
                          <CheckCircle className="h-3 w-3 mr-1" />
                          Recent
                        </Badge>
                      )}
                    </div>
                    
                    <div className="pl-13">
                      <p className="text-sm leading-relaxed whitespace-pre-wrap">{msg.message}</p>
                    </div>
                  </div>
                ))}
              </div>
            </ScrollArea>
          ) : (
            <div className="text-center p-12">
              <MessageCircle className="h-16 w-16 mx-auto mb-4 text-muted-foreground opacity-50" />
              <div className="text-lg font-medium mb-2">
                {searchTerm ? 'No matching messages' : 'No messages yet'}
              </div>
              <div className="text-sm text-muted-foreground max-w-md mx-auto">
                {searchTerm 
                  ? 'Try adjusting your search terms or clear the search to see all messages.'
                  : 'Messages sent to this batch will appear here. Click "New Message" to send your first announcement.'
                }
              </div>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
};

export default BatchMessagesPage;
