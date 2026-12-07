import { useEffect, useMemo, useRef, useState } from 'react';
import { Button, SharedIcon } from '@org/shared-ui';
import type { Post } from '@org/shared-types';
import { ensureDataScreenStyles } from '../data-screen-styles';
import { usePostsQuery } from '../query/data.queries';
import { ScreenStatus } from '../users-screen/users-screen';

const PAGE_SIZE = 9;

export function PostsScreen() {
  ensureDataScreenStyles();
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [selectedPost, setSelectedPost] = useState<Post | null>(null);
  const dialogRef = useRef<HTMLDialogElement>(null);

  const postsQuery = usePostsQuery();
  const allPosts = useMemo(() => postsQuery.data ?? [], [postsQuery.data]);

  const filteredPosts = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return allPosts;
    return allPosts.filter((post) =>
      `${post.title} ${post.body}`.toLowerCase().includes(term),
    );
  }, [allPosts, search]);

  const totalPages = Math.max(1, Math.ceil(filteredPosts.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);

  const posts = useMemo(
    () => filteredPosts.slice((safePage - 1) * PAGE_SIZE, safePage * PAGE_SIZE),
    [filteredPosts, safePage],
  );

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (selectedPost) {
      if (!dialog.open) {
        dialog.showModal?.();
      }
    } else if (dialog.open) {
      dialog.close?.();
    }
  }, [selectedPost]);

  return (
    <div className="data-screen">
      <header className="data-screen__header">
        <div>
          <p className="data-screen__eyebrow">Editorial & Content</p>
          <h1>Published posts</h1>
          <p>Review articles and announcements from the workspace feed.</p>
        </div>
        <div className="data-screen__header-actions">
          <span className="data-screen__count-pill">
            <SharedIcon name="document" size={14} />
            <span>
              {postsQuery.isPending ? 'Loading…' : `${allPosts.length} posts`}
            </span>
          </span>
          <Button
            variant="primary"
            icon="refresh"
            loading={postsQuery.isFetching}
            onClick={() => void postsQuery.refetch()}
          >
            {postsQuery.isFetching ? 'Refreshing…' : 'Refresh'}
          </Button>
        </div>
      </header>

      <div className="data-screen__toolbar">
        <label className="data-screen__search">
          <span>Search posts</span>
          <div className="data-screen__search-box">
            <span className="data-screen__search-icon" aria-hidden="true">
              <SharedIcon name="search" size={16} />
            </span>
            <input
              value={search}
              onChange={(event) => {
                setSearch(event.currentTarget.value);
                setPage(1);
              }}
              placeholder="Filter by headline or article text"
            />
            {search ? (
              <button
                type="button"
                className="data-screen__search-clear"
                aria-label="Clear search"
                onClick={() => {
                  setSearch('');
                  setPage(1);
                }}
              >
                <SharedIcon name="close" size={14} />
              </button>
            ) : null}
          </div>
        </label>

        {!postsQuery.isPending && !postsQuery.isError ? (
          <span className="data-screen__count-pill">
            {filteredPosts.length} matching
          </span>
        ) : null}
      </div>

      {postsQuery.isPending ? (
        <section className="post-grid" aria-label="Loading posts">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="data-screen__skeleton-card">
              <div
                className="org-ui-skeleton"
                style={{ inlineSize: '30%', blockSize: '1.1rem' }}
              />
              <div
                className="org-ui-skeleton"
                style={{ inlineSize: '85%', blockSize: '1.4rem' }}
              />
              <div
                className="org-ui-skeleton"
                style={{ inlineSize: '100%', blockSize: '3rem' }}
              />
            </div>
          ))}
        </section>
      ) : postsQuery.isError ? (
        <ScreenStatus
          tone="error"
          title="We couldn’t load posts"
          message={postsQuery.error.message}
          action={() => void postsQuery.refetch()}
        />
      ) : filteredPosts.length === 0 ? (
        <ScreenStatus
          title="No matching posts"
          message="Try another keyword or clear the search filter."
          action={() => {
            setSearch('');
            setPage(1);
          }}
          actionLabel="Clear search"
        />
      ) : (
        <>
          <section className="post-grid" aria-label="Published posts">
            {posts.map((post) => (
              <article key={post.id} className="post-card">
                <div className="post-card__top">
                  <span className="post-card__id">Post #{post.id}</span>
                  <span className="post-card__author">
                    Author #{post.userId}
                  </span>
                </div>
                <h2>{post.title}</h2>
                <p>{post.body}</p>
                <div className="post-card__footer">
                  <Button
                    variant="ghost"
                    size="sm"
                    icon="arrow-right"
                    onClick={() => setSelectedPost(post)}
                  >
                    Read article
                  </Button>
                </div>
              </article>
            ))}
          </section>

          <nav
            className="data-screen__pagination"
            aria-label="Posts pagination"
          >
            <Button
              variant="secondary"
              size="sm"
              icon="chevron-left"
              onClick={() => setPage((value) => Math.max(1, value - 1))}
              disabled={safePage === 1}
            >
              Previous
            </Button>
            <span>
              Page {safePage} of {totalPages}
            </span>
            <Button
              variant="secondary"
              size="sm"
              icon="chevron-right"
              onClick={() =>
                setPage((value) => Math.min(totalPages, value + 1))
              }
              disabled={safePage === totalPages}
            >
              Next
            </Button>
          </nav>
        </>
      )}

      <dialog
        ref={dialogRef}
        className="data-screen__dialog"
        aria-labelledby="org-post-dialog-title"
        onClose={() => setSelectedPost(null)}
        onClick={(event) => {
          if (event.target === dialogRef.current) {
            setSelectedPost(null);
          }
        }}
      >
        {selectedPost ? (
          <div className="data-screen__dialog-inner">
            <div className="data-screen__dialog-header">
              <div>
                <span className="post-card__id">
                  Post #{selectedPost.id} · Author #{selectedPost.userId}
                </span>
                <h2
                  id="org-post-dialog-title"
                  className="data-screen__dialog-title"
                >
                  {selectedPost.title}
                </h2>
              </div>
              <Button
                variant="ghost"
                size="sm"
                icon="close"
                aria-label="Close article preview"
                onClick={() => setSelectedPost(null)}
              />
            </div>
            <p className="data-screen__dialog-body">{selectedPost.body}</p>
          </div>
        ) : null}
      </dialog>
    </div>
  );
}

export default PostsScreen;
