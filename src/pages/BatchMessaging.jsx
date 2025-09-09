import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { MessageCircle, Send, History, Users } from 'lucide-react';
import MainLayout from '@/components/layout/MainLayout';
import BatchAnnouncementForm from '@/components/BatchAnnouncementForm';

const BatchMessaging = () => {
  const [refreshKey, setRefreshKey] = useState(0);

  const handleMessageSent = () => {
    // Trigger refresh of any message history components
    setRefreshKey(prev => prev + 1);
  };

  return (
    <MainLayout>
      <div className="container mx-auto p-6 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold tracking-tight">Batch Messaging</h1>
            <p className="text-muted-foreground">
              Send real-time announcements to students in specific batches
            </p>
          </div>
          <Badge variant="secondary" className="flex items-center gap-1">
            <MessageCircle className="h-4 w-4" />
            Real-time Messaging
          </Badge>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Batches</CardTitle>
              <Users className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">12</div>
              <p className="text-xs text-muted-foreground">
                Batches available for messaging
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Messages Today</CardTitle>
              <Send className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">8</div>
              <p className="text-xs text-muted-foreground">
                Announcements sent today
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">Active Messages</CardTitle>
              <History className="h-4 w-4 text-muted-foreground" />
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">15</div>
              <p className="text-xs text-muted-foreground">
                Messages active (2-day expiry)
              </p>
            </CardContent>
          </Card>
        </div>

        {/* Main Content */}
        <Tabs defaultValue="send" className="space-y-6">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="send" className="flex items-center gap-2">
              <Send className="h-4 w-4" />
              Send Announcement
            </TabsTrigger>
            <TabsTrigger value="history" className="flex items-center gap-2">
              <History className="h-4 w-4" />
              Message History
            </TabsTrigger>
          </TabsList>

          <TabsContent value="send" className="space-y-6">
            <BatchAnnouncementForm onMessageSent={handleMessageSent} />
            
            {/* Instructions Card */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">How It Works</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <h4 className="font-medium flex items-center gap-2">
                      <MessageCircle className="h-4 w-4 text-blue-500" />
                      Real-time Delivery
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      Messages are delivered instantly to all students in the selected batch via WebSocket connection.
                    </p>
                  </div>
                  
                  <div className="space-y-2">
                    <h4 className="font-medium flex items-center gap-2">
                      <History className="h-4 w-4 text-green-500" />
                      Auto Expiry
                    </h4>
                    <p className="text-sm text-muted-foreground">
                      Messages are automatically removed after 2 days to keep announcements relevant.
                    </p>
                  </div>
                </div>
                
                <div className="bg-blue-50 border border-blue-200 rounded-md p-4">
                  <h4 className="font-medium text-blue-900 mb-2">Best Practices</h4>
                  <ul className="text-sm text-blue-800 space-y-1">
                    <li>• Keep messages clear and concise</li>
                    <li>• Use descriptive sender names (e.g., "Principal", "Admin", "Faculty")</li>
                    <li>• Double-check the selected batch before sending</li>
                    <li>• Important announcements should also be sent via other channels</li>
                  </ul>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="history" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Message History</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-center p-8 text-muted-foreground">
                  <History className="h-12 w-12 mx-auto mb-4 opacity-50" />
                  <p>Message history feature coming soon</p>
                  <p className="text-sm">Track sent messages and delivery status</p>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </MainLayout>
  );
};

export default BatchMessaging;
