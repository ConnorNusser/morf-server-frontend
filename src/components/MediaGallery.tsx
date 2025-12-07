'use client';

import { Post, MediaItem, fetchPosts, getMediaUrl } from '@/lib/api';
import { useState, useCallback } from 'react';
import { Card } from '@/components/ui/card';
import { Button } from '@/components/ui/button';

interface MediaWithPost {
  media: MediaItem;
  post: Post;
}

interface MediaGalleryProps {
  initialPosts: Post[];
}

export function MediaGallery({ initialPosts }: MediaGalleryProps) {
  const [posts, setPosts] = useState<Post[]>(initialPosts);
  const [loading, setLoading] = useState(false);
  const [selectedMedia, setSelectedMedia] = useState<MediaWithPost | null>(null);

  const refreshPosts = useCallback(async () => {
    setLoading(true);
    try {
      const newPosts = await fetchPosts(100, 0);
      setPosts(newPosts);
    } catch (error) {
      console.error('Failed to refresh posts:', error);
    } finally {
      setLoading(false);
    }
  }, []);

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    return date.toLocaleDateString();
  };

  // Flatten all media items from all posts
  const allMedia: MediaWithPost[] = posts.flatMap((post) =>
    (post.media || []).map((media) => ({ media, post }))
  );

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-xl font-semibold">Media Gallery</h2>
        <div className="flex items-center gap-4">
          <span className="text-sm text-muted-foreground">
            {allMedia.length} media items
          </span>
          <Button onClick={refreshPosts} disabled={loading}>
            {loading ? 'Refreshing...' : 'Refresh'}
          </Button>
        </div>
      </div>

      {allMedia.length === 0 ? (
        <Card className="p-8 text-center text-muted-foreground">
          No media found
        </Card>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
          {allMedia.map((item, idx) => (
            <Card
              key={`${item.post.id}-${idx}`}
              className="overflow-hidden cursor-pointer hover:ring-2 hover:ring-primary transition-all"
              onClick={() => setSelectedMedia(item)}
            >
              <div className="aspect-square relative">
                {item.media.type === 'video' ? (
                  <div className="w-full h-full bg-muted flex items-center justify-center">
                    <video
                      src={getMediaUrl(item.media.url)}
                      className="w-full h-full object-cover"
                    />
                    <div className="absolute inset-0 flex items-center justify-center bg-black/30">
                      <svg className="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 24 24">
                        <path d="M8 5v14l11-7z" />
                      </svg>
                    </div>
                  </div>
                ) : (
                  <img
                    src={getMediaUrl(item.media.url)}
                    alt={item.post.text || 'Media'}
                    className="w-full h-full object-cover"
                  />
                )}
              </div>
              <div className="p-2">
                <p className="text-xs text-muted-foreground truncate">
                  {item.post.username || 'Anonymous'} - {formatDate(item.post.created_at)}
                </p>
              </div>
            </Card>
          ))}
        </div>
      )}

      {/* Lightbox Modal */}
      {selectedMedia && (
        <div
          className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
          onClick={() => setSelectedMedia(null)}
        >
          <div
            className="max-w-4xl max-h-[90vh] bg-card rounded-lg overflow-hidden relative"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative">
              {selectedMedia.media.type === 'video' ? (
                <video
                  src={getMediaUrl(selectedMedia.media.url)}
                  controls
                  autoPlay
                  className="max-w-full max-h-[70vh]"
                />
              ) : (
                <img
                  src={getMediaUrl(selectedMedia.media.url)}
                  alt={selectedMedia.post.text || 'Media'}
                  className="max-w-full max-h-[70vh] object-contain"
                />
              )}
            </div>
            <div className="p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="font-medium">{selectedMedia.post.username || 'Anonymous'}</span>
                <span className="text-sm text-muted-foreground">
                  {formatDate(selectedMedia.post.created_at)}
                </span>
              </div>
              {selectedMedia.post.text && (
                <p className="text-sm text-muted-foreground">{selectedMedia.post.text}</p>
              )}
              <div className="flex gap-4 text-sm text-muted-foreground">
                <span>{selectedMedia.post.feed_data?.likes?.length || 0} likes</span>
                <span>{selectedMedia.post.feed_data?.comments?.length || 0} comments</span>
              </div>
            </div>
            <Button
              variant="ghost"
              className="absolute top-2 right-2 text-white hover:bg-white/20"
              onClick={() => setSelectedMedia(null)}
            >
              Close
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
