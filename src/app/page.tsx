import { fetchLogs, fetchFeed, fetchPosts } from '@/lib/api';
import { LogViewer } from '@/components/LogViewer';
import { FeedView } from '@/components/FeedView';
import { MediaGallery } from '@/components/MediaGallery';
import { Suspense } from 'react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

export const dynamic = 'force-dynamic';

async function getInitialData() {
  try {
    const [logs, feed, posts] = await Promise.all([
      fetchLogs({ limit: 200 }),
      fetchFeed(50, 0),
      fetchPosts(100, 0),
    ]);

    // Extract unique categories and devices for filters
    const categories = [...new Set(logs.map(l => l.category))].sort();
    const devices = [...new Set(logs.map(l => l.device_id))];

    return { logs, feed, posts, categories, devices };
  } catch (error) {
    console.error('Failed to fetch initial data:', error);
    return { logs: [], feed: [], posts: [], categories: [], devices: [] };
  }
}

export default async function Home() {
  const { logs, feed, posts, categories, devices } = await getInitialData();

  return (
    <div className="min-h-screen p-6">
      <div className="max-w-7xl mx-auto">
        <header className="mb-8">
          <h1 className="text-3xl font-bold">Morf Dashboard</h1>
          <p className="text-muted-foreground mt-1">Monitor activity, media, and logs</p>
        </header>

        <Tabs defaultValue="feed" className="space-y-6">
          <TabsList className="grid w-full max-w-md grid-cols-3">
            <TabsTrigger value="feed">Feed</TabsTrigger>
            <TabsTrigger value="media">Media</TabsTrigger>
            <TabsTrigger value="logs">Logs</TabsTrigger>
          </TabsList>

          <TabsContent value="feed">
            <Suspense fallback={<div className="text-muted-foreground">Loading feed...</div>}>
              <FeedView initialFeed={feed} />
            </Suspense>
          </TabsContent>

          <TabsContent value="media">
            <Suspense fallback={<div className="text-muted-foreground">Loading media...</div>}>
              <MediaGallery initialPosts={posts} />
            </Suspense>
          </TabsContent>

          <TabsContent value="logs">
            <Suspense fallback={<div className="text-muted-foreground">Loading logs...</div>}>
              <LogViewer initialLogs={logs} categories={categories} devices={devices} />
            </Suspense>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
