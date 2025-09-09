import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Badge } from '@/components/ui/badge';
import { Loader2, Send, Users, MessageCircle, CheckCircle, AlertCircle } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import batchMessageService from '@/lib/batchMessageService';

const BatchAnnouncementForm = ({ onMessageSent }) => {
  const [batches, setBatches] = useState([]);
  const [selectedBatch, setSelectedBatch] = useState('');
  const [message, setMessage] = useState('');
  const [sender, setSender] = useState('Admin');
  const [loading, setLoading] = useState(false);
  const [fetchingBatches, setFetchingBatches] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const { toast } = useToast();

  // Fetch all batches with student counts on component mount
  useEffect(() => {
    const fetchBatches = async () => {
      try {
        setFetchingBatches(true);
        const batchesResponse = await batchMessageService.getAllBatches();
        
        // Get student counts for each batch using the dedicated API
        const batchesWithCounts = await Promise.all(
          batchesResponse.map(async (batch) => {
            try {
              const students = await batchMessageService.getStudentsByBatch(batch._id);
              return { ...batch, studentCount: students.length };
            } catch (err) {
              console.warn(`Failed to get students for batch ${batch._id}:`, err);
              return { ...batch, studentCount: 0 };
            }
          })
        );
        
        setBatches(batchesWithCounts);
      } catch (err) {
        console.error('Error fetching batches:', err);
        setError('Failed to load batches. Please try again.');
        toast({
          title: 'Error',
          description: 'Failed to load batches. Please refresh the page.',
          variant: 'destructive',
        });
      } finally {
        setFetchingBatches(false);
      }
    };

    fetchBatches();
  }, [toast]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!selectedBatch) {
      setError('Please select a batch');
      return;
    }
    
    if (!message.trim()) {
      setError('Please enter a message');
      return;
    }

    if (!sender.trim()) {
      setError('Please enter sender name');
      return;
    }

    // Check if selected batch has students
    const selectedBatchInfo = batches.find(batch => batch._id === selectedBatch);
    if (selectedBatchInfo && selectedBatchInfo.studentCount === 0) {
      setError('The selected batch has no students. Please choose a batch with enrolled students.');
      toast({
        title: 'Warning',
        description: 'Cannot send message to a batch with no students.',
        variant: 'destructive',
      });
      return;
    }

    try {
      setLoading(true);
      setError('');
      setSuccess('');
      
      await batchMessageService.sendBatchMessage({ 
        batchId: selectedBatch, 
        message: message.trim(), 
        sender: sender.trim()
      });
      
      setSuccess('Announcement sent successfully!');
      setMessage('');
      
      toast({
        title: 'Success',
        description: `Announcement sent to ${selectedBatchInfo?.studentCount || 0} students in the batch!`,
        variant: 'default',
      });
      
      if (onMessageSent) {
        onMessageSent();
      }
      
      // Clear success message after 5 seconds
      setTimeout(() => {
        setSuccess('');
      }, 5000);
      
    } catch (err) {
      console.error('Error sending announcement:', err);
      const errorMessage = err.response?.data?.message || 'Failed to send announcement. Please try again.';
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

  const selectedBatchInfo = batches.find(batch => batch._id === selectedBatch);

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageCircle className="h-5 w-5 text-primary" />
          Send Batch Announcement
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-6">
        {error && (
          <Alert variant="destructive">
            <AlertCircle className="h-4 w-4" />
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}
        
        {success && (
          <Alert className="border-green-200 bg-green-50">
            <CheckCircle className="h-4 w-4 text-green-600" />
            <AlertDescription className="text-green-800">{success}</AlertDescription>
          </Alert>
        )}
        
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <label className="text-sm font-medium">Select Batch *</label>
            {fetchingBatches ? (
              <div className="flex items-center gap-2 p-3 border rounded-md">
                <Loader2 className="h-4 w-4 animate-spin" />
                <span className="text-sm text-muted-foreground">Loading batches...</span>
              </div>
            ) : (
              <Select
                value={selectedBatch}
                onValueChange={setSelectedBatch}
                disabled={loading}
              >
                <SelectTrigger>
                  <SelectValue placeholder="-- Select Batch --" />
                </SelectTrigger>
                <SelectContent>
                  {batches.map((batch) => (
                    <SelectItem 
                      key={batch._id} 
                      value={batch._id}
                      disabled={batch.studentCount === 0}
                    >
                      <div className="flex items-center justify-between w-full">
                        <span className={batch.studentCount === 0 ? 'text-muted-foreground' : ''}>
                          {batch.year} {batch.department?.name ? `- ${batch.department.name}` : ''}
                        </span>
                        <Badge 
                          variant={batch.studentCount === 0 ? "outline" : "secondary"} 
                          className="ml-2"
                        >
                          {batch.studentCount || 0} students
                        </Badge>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            )}
            
            {selectedBatchInfo && (
              <div className="flex items-center gap-2 text-sm">
                <Users className="h-4 w-4" />
                <span className={selectedBatchInfo.studentCount === 0 ? 'text-red-600' : 'text-muted-foreground'}>
                  Selected: {selectedBatchInfo.year} {selectedBatchInfo.department?.name ? `- ${selectedBatchInfo.department.name}` : ''}
                  ({selectedBatchInfo.studentCount || 0} students)
                </span>
                {selectedBatchInfo.studentCount === 0 && (
                  <Badge variant="destructive" className="text-xs">
                    No students
                  </Badge>
                )}
              </div>
            )}
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">Sender Name *</label>
            <Input
              type="text"
              value={sender}
              onChange={(e) => setSender(e.target.value)}
              placeholder="Enter sender name (e.g., Admin, Principal)"
              disabled={loading}
              maxLength={50}
            />
          </div>
          
          <div className="space-y-2">
            <label className="text-sm font-medium">Announcement Message *</label>
            <Textarea
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Type your announcement here... (e.g., 'There is no class today')"
              rows={4}
              disabled={loading}
              maxLength={500}
              className="resize-none"
            />
            <div className="text-xs text-muted-foreground text-right">
              {message.length}/500 characters
            </div>
          </div>
          
          <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
            <div className="flex items-start gap-2">
              <MessageCircle className="h-4 w-4 text-blue-600 mt-0.5" />
              <div className="text-sm text-blue-800">
                <p className="font-medium mb-1">Real-time Delivery</p>
                <p>This announcement will be delivered instantly to all students in the selected batch and will be stored for 2 days.</p>
              </div>
            </div>
          </div>
          
          <Button 
            type="submit" 
            disabled={loading || fetchingBatches || !selectedBatch || !message.trim() || !sender.trim()}
            className="w-full gap-2"
          >
            {loading ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" />
                Sending...
              </>
            ) : (
              <>
                <Send className="h-4 w-4" />
                Send Announcement
              </>
            )}
          </Button>
        </form>
      </CardContent>
    </Card>
  );
};

export default BatchAnnouncementForm;
