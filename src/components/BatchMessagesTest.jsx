import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { RefreshCw, MessageCircle } from 'lucide-react';
import batchMessageService from '@/lib/batchMessageService';

const BatchMessagesTest = () => {
  const [messages, setMessages] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [testBatchId] = useState('68a812798eeb6106347c1432'); // Hardcoded test batch ID

  const fetchMessages = async () => {
    console.log('Testing batch messages fetch for batch:', testBatchId);
    
    try {
      setLoading(true);
      setError('');
      const response = await batchMessageService.getBatchMessages(testBatchId);
      console.log('Test fetch response:', response);
      setMessages(response);
    } catch (err) {
      console.error('Test fetch error:', err);
      setError(err.response?.data?.message || err.message || 'Failed to fetch messages');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMessages();
  }, []);

  return (
    <Card className="w-full max-w-2xl mx-auto">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <MessageCircle className="h-5 w-5" />
          Batch Messages Test
        </CardTitle>
      </CardHeader>
      
      <CardContent className="space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">
            Testing batch ID: {testBatchId}
          </span>
          <Button
            variant="outline"
            size="sm"
            onClick={fetchMessages}
            disabled={loading}
            className="gap-2"
          >
            <RefreshCw className={`h-4 w-4 ${loading ? 'animate-spin' : ''}`} />
            Refresh
          </Button>
        </div>

        {error && (
          <Alert variant="destructive">
            <AlertDescription>{error}</AlertDescription>
          </Alert>
        )}

        {loading ? (
          <div className="text-center p-4">Loading messages...</div>
        ) : messages.length > 0 ? (
          <div className="space-y-3">
            <h4 className="font-medium">Messages ({messages.length}):</h4>
            {messages.map((msg) => (
              <div key={msg._id} className="p-3 border rounded-lg">
                <div className="flex justify-between items-start mb-2">
                  <span className="font-medium">{msg.sender}</span>
                  <span className="text-xs text-muted-foreground">
                    {new Date(msg.createdAt).toLocaleString()}
                  </span>
                </div>
                <p className="text-sm">{msg.message}</p>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center p-4 text-muted-foreground">
            No messages found for this batch
          </div>
        )}

        <div className="text-xs text-muted-foreground space-y-1">
          <p>Debug Info:</p>
          <p>• API URL: {import.meta.env.VITE_API_URL || 'http://localhost:8080'}</p>
          <p>• Token exists: {!!localStorage.getItem('token')}</p>
          <p>• Messages count: {messages.length}</p>
        </div>
      </CardContent>
    </Card>
  );
};

export default BatchMessagesTest;
