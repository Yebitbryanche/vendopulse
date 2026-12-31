import React, { useState, useEffect, useRef, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles } from 'lucide-react';
import { MainLayout } from '../../components/layout/MainLayout';
import { PostCard } from '../../components/UI/PostCard';
import { get_posts } from '../../APIs/posts';
import type { ProductType } from '../../types/posts';
import { PostCardSkeleton } from '../../components/UI/Loaders';

const LIMIT = 10;

export const Feed: React.FC = () => {
  const [data, setData] = useState<ProductType[]>([]);
  const [page, setPage] = useState(1);
  const [hasNext, setHasNext] = useState(true);
  const [loading, setLoading] = useState(false);       // Initial page load
  const [loadingMore, setLoadingMore] = useState(false); // Subsequent pages

  // Sentinel element observed at the bottom of the feed
  const loaderRef = useRef<HTMLDivElement | null>(null);

  const fetchPosts = useCallback(async (pageToLoad: number) => {
    try {
      if (pageToLoad === 1) {
        setLoading(true);
      } else {
        setLoadingMore(true);
      }

      const response = await get_posts(pageToLoad, LIMIT);
      const newItems: ProductType[] = response.items ?? [];

      setData((prev) => {
        if (pageToLoad === 1) return newItems;
        // Deduplicate by post.id in case React StrictMode fires twice
        const existingIds = new Set(prev.map((p) => p.id));
        const uniqueNew = newItems.filter((p) => !existingIds.has(p.id));
        return [...prev, ...uniqueNew];
      });

      setHasNext(Boolean(response.has_next));
    } catch (error: any) {
      console.error(error?.response?.data ?? error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  // Load whenever `page` increments
  useEffect(() => {
    fetchPosts(page);
  }, [page, fetchPosts]);

  // Observe the bottom sentinel to trigger the next page
  useEffect(() => {
    const sentinel = loaderRef.current;
    if (!sentinel) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const firstEntry = entries[0];
        if (firstEntry.isIntersecting && hasNext && !loading && !loadingMore) {
          setPage((prev) => prev + 1);
        }
      },
      {
        root: null,
        rootMargin: '200px', // Start fetching 200px before hitting the bottom
        threshold: 0,
      }
    );

    observer.observe(sentinel);
    return () => observer.disconnect();
  }, [hasNext, loading, loadingMore]);

  return (
    <MainLayout>
      {/* Quick AI Post Composer Banner */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 mb-5 flex items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-purple-100 text-purple-600 flex items-center justify-center font-bold text-sm">
            VP
          </div>
          <p className="text-sm text-gray-500">
            Got something to sell today? Let AI write your listing...
          </p>
        </div>
        <Link
          to="/ai-create"
          className="inline-flex items-center gap-1.5 rounded-xl bg-purple-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-purple-700 transition shrink-0"
        >
          <Sparkles className="w-3.5 h-3.5" />
          <span>AI Post</span>
        </Link>
      </div>

      {/* Product Feed Cards */}
      {loading && data.length === 0 ? (
        <div className="space-y-5">
          <PostCardSkeleton />
          <PostCardSkeleton />
        </div>
      ) : (
        <div className="space-y-5">
          {data.map((post) => (
            <div key={post.id} className="space-y-5">
              {post.media.map((image) => (
                <PostCard
                  key={image.id}
                  storeName={post.store.business_name}
                  avatarUrl={post.store.logo_url}
                  imageUrl={image.url}
                  mimeType={image.mime_type}
                  caption={post.caption}
                  comments={[
                    {
                      id: 1,
                      author: 'Sarah',
                      text: 'Love the colors! How much is the set?',
                      avatarUrl:
                        'https://pub-2f3570f8b7c14ffea70def1701b113ec.r2.dev/Images/4d9122ef-90fc-4f1d-99b9-f9cc15a4630b.jpg',
                    },
                    { id: 2, author: 'David', text: 'Do you deliver to Douala?' },
                  ]}
                />
              ))}
            </div>
          ))}

          {/* Skeleton shown while fetching next page */}
          {loadingMore && <PostCardSkeleton showComment={false} />}

          {/* Invisible sentinel observed by IntersectionObserver */}
          {hasNext && <div ref={loaderRef} className="h-4" />}

          {/* End of feed message */}
          {!hasNext && data.length > 0 && (
            <p className="text-center text-xs text-gray-400 py-6">
              You&apos;ve reached the end of the feed.
            </p>
          )}
        </div>
      )}
    </MainLayout>
  );
};