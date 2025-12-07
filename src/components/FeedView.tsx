'use client';

import { FeedItem, fetchFeed, getMediaUrl } from '@/lib/api';
import { useState, useEffect, useCallback } from 'react';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';

interface FeedViewProps {
  initialFeed: FeedItem[];
}

export function FeedView({ initialFeed }: FeedViewProps) {
  const [feed, setFeed] = useState<FeedItem[]>(initialFeed);
  const [loading, setLoading] = useState(false);

  const refreshFeed = useCallback(async () => {
    setLoading(true);
    try {
      const newFeed = await fetchFeed(50, 0);
      setFeed(newFeed);
    } catch (error) {
      console.error('Failed to refresh feed:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString() + ' ' + date.toLocaleTimeString();
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}m ${secs}s`;
  };

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Activity Feed</h2>
        <Button onClick={refreshFeed} disabled={loading}>
          {loading ? 'Refreshing...' : 'Refresh'}
        </Button>
      </div>

      {feed.length === 0 ? (
        <Card className="p-8 text-center text-muted-foreground">
          No feed items found
        </Card>
      ) : (
        <div className="grid gap-4">
          {feed.map((item) => (
            <Card key={item.id} className="p-4">
              <div className="flex items-start gap-4">
                {/* Avatar */}
                <div className="w-10 h-10 rounded-full bg-muted flex items-center justify-center overflow-hidden shrink-0">
                  {item.profile_picture_url ? (
                    <img
                      src={getMediaUrl(item.profile_picture_url)}
                      alt={item.username || 'User'}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <span className="text-muted-foreground text-sm">
                      {(item.username || 'U')[0].toUpperCase()}
                    </span>
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-medium">{item.username || 'Anonymous'}</span>
                    <Badge variant={item.type === 'workout' ? 'default' : 'secondary'}>
                      {item.type}
                    </Badge>
                    <span className="text-xs text-muted-foreground ml-auto">
                      {formatDate(item.created_at)}
                    </span>
                  </div>

                  {item.type === 'workout' ? (
                    <div className="space-y-2">
                      <p className="font-semibold text-lg">{item.title}</p>
                      <div className="flex flex-wrap gap-3 text-sm text-muted-foreground">
                        {item.duration_seconds && (
                          <span>Duration: {formatDuration(item.duration_seconds)}</span>
                        )}
                        {item.exercise_count && (
                          <span>Exercises: {item.exercise_count}</span>
                        )}
                        {item.set_count && (
                          <span>Sets: {item.set_count}</span>
                        )}
                        {item.total_volume && (
                          <span>Volume: {item.total_volume.toLocaleString()} lbs</span>
                        )}
                      </div>
                    </div>
                  ) : (
                    <div className="space-y-2">
                      {item.text && <p className="text-sm">{item.text}</p>}
                      {item.media && item.media.length > 0 && (
                        <div className={`mt-2 gap-2 ${item.media.length > 1 ? 'grid grid-cols-2' : ''}`}>
                          {item.media.map((media, idx) => (
                            <div key={idx} className="rounded-lg overflow-hidden">
                              {media.type === 'video' ? (
                                <video
                                  src={getMediaUrl(media.url)}
                                  controls
                                  className="w-full max-h-80 object-cover"
                                />
                              ) : (
                                <img
                                  src={getMediaUrl(media.url)}
                                  alt="Post media"
                                  className="w-full max-h-80 object-cover"
                                />
                              )}
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  )}

                  {/* Engagement stats */}
                  {item.feed_data && (
                    <div className="flex gap-4 mt-3 text-sm text-muted-foreground">
                      <span>{item.feed_data.likes?.length || 0} likes</span>
                      <span>{item.feed_data.comments?.length || 0} comments</span>
                    </div>
                  )}
                </div>
              </div>
            </Card>
          ))}
        </div>
      )}
    </div>
  );
}
