import { useEffect, useMemo, useRef, useState } from 'react';
import { Button, SharedIcon, StatusBanner } from '@org/shared-ui';
import {
  OPERATIONS_FILTERS,
  type OperationsFilter,
} from './operations.constants';
import { useOperationsInfiniteQuery } from './operations.queries';
import './operations.css';

export function OperationsScreen() {
  const [filter, setFilter] = useState<OperationsFilter>('all');
  const [search, setSearch] = useState('');
  const [localOverrides, setLocalOverrides] = useState<Record<number, boolean>>(
    {},
  );
  const loadMoreRef = useRef<HTMLDivElement>(null);
  const query = useOperationsInfiniteQuery();
  const { fetchNextPage, hasNextPage, isFetchingNextPage } = query;
  const loadedTodos = useMemo(
    () => query.data?.pages.flatMap((page) => page) ?? [],
    [query.data],
  );

  useEffect(() => {
    const target = loadMoreRef.current;
    if (
      !target ||
      !hasNextPage ||
      isFetchingNextPage ||
      typeof IntersectionObserver === 'undefined'
    ) {
      return;
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry?.isIntersecting) {
          void fetchNextPage();
        }
      },
      { rootMargin: '240px 0px' },
    );
    observer.observe(target);
    return () => observer.disconnect();
  }, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  const resolvedTodos = useMemo(
    () =>
      loadedTodos.map((item) => ({
        ...item,
        completed: localOverrides[item.id] ?? item.completed,
      })),
    [loadedTodos, localOverrides],
  );

  const completedCount = useMemo(
    () => resolvedTodos.filter((item) => item.completed).length,
    [resolvedTodos],
  );
  const openCount = resolvedTodos.length - completedCount;
  const completionPct = resolvedTodos.length
    ? Math.round((completedCount / resolvedTodos.length) * 100)
    : 0;

  const items = useMemo(() => {
    const term = search.trim().toLowerCase();
    return resolvedTodos.filter((item) => {
      if (filter === 'open' && item.completed) return false;
      if (filter === 'completed' && !item.completed) return false;
      if (!term) return true;
      return `${item.title} owner ${item.userId} #${item.id}`
        .toLowerCase()
        .includes(term);
    });
  }, [filter, resolvedTodos, search]);

  const filterCounts: Record<OperationsFilter, number> = {
    all: resolvedTodos.length,
    open: openCount,
    completed: completedCount,
  };

  const toggleItemStatus = (id: number, current: boolean) => {
    setLocalOverrides((prev) => ({
      ...prev,
      [id]: !current,
    }));
  };

  return (
    <div className="operations-screen">
      <header className="operations-header">
        <div>
          <p className="operations-eyebrow">Backoffice Queue</p>
          <h1>Operations queue</h1>
          <p>
            Search, filter, and triage administrative tasks across your
            backoffice teams.
          </p>
        </div>
        <Button
          variant="primary"
          icon="refresh"
          loading={query.isRefetching}
          onClick={() => void query.refetch()}
        >
          {query.isRefetching ? 'Refreshing…' : 'Refresh queue'}
        </Button>
      </header>

      <section className="operations-stats" aria-label="Queue summary">
        <article className="operations-stat">
          <div className="operations-stat-top">
            <span>Total tasks</span>
            <span className="operations-stat-icon">
              <SharedIcon name="layers" size={16} />
            </span>
          </div>
          <strong>{query.isPending ? '—' : resolvedTodos.length}</strong>
        </article>
        <article className="operations-stat">
          <div className="operations-stat-top">
            <span>Open</span>
            <span className="operations-stat-icon">
              <SharedIcon name="bell" size={16} />
            </span>
          </div>
          <strong>{query.isPending ? '—' : openCount}</strong>
        </article>
        <article className="operations-stat">
          <div className="operations-stat-top">
            <span>Completed</span>
            <span className="operations-stat-icon">
              <SharedIcon name="check" size={16} />
            </span>
          </div>
          <strong>{query.isPending ? '—' : completedCount}</strong>
        </article>
      </section>

      {!query.isPending && !query.isError && resolvedTodos.length > 0 ? (
        <div className="operations-progress-card">
          <div className="operations-progress-header">
            <span>Queue completion</span>
            <span>
              {completedCount} of {resolvedTodos.length} tasks ({completionPct}
              %)
            </span>
          </div>
          <div
            className="operations-progress-track"
            role="progressbar"
            aria-label="Queue completion percentage"
            aria-valuenow={completionPct}
            aria-valuemin={0}
            aria-valuemax={100}
          >
            <div
              className="operations-progress-fill"
              style={{ inlineSize: `${completionPct}%` }}
            />
          </div>
        </div>
      ) : null}

      <div className="operations-controls">
        <label
          className="operations-search"
          aria-label="Search operations queue"
        >
          <span className="operations-search-icon" aria-hidden="true">
            <SharedIcon name="search" size={16} />
          </span>
          <input
            value={search}
            onChange={(event) => setSearch(event.currentTarget.value)}
            placeholder="Search tasks by title, owner, or ID"
          />
        </label>

        <div
          className="operations-filters"
          role="group"
          aria-label="Filter tasks"
        >
          {OPERATIONS_FILTERS.map((value) => (
            <button
              key={value}
              type="button"
              data-active={filter === value}
              aria-pressed={filter === value}
              onClick={() => setFilter(value)}
            >
              <span>{value[0].toUpperCase() + value.slice(1)}</span>
              <span className="operations-filter-count">
                {filterCounts[value]}
              </span>
            </button>
          ))}
        </div>
      </div>

      {query.isPending ? (
        <div
          className="operations-list"
          role="status"
          aria-label="Loading operations"
        >
          {Array.from({ length: 6 }).map((_, index) => (
            <div
              key={index}
              className="org-ui-skeleton operations-skeleton-row"
            />
          ))}
        </div>
      ) : query.isError ? (
        <StatusBanner
          tone="error"
          title="Unable to load the operations queue"
          message="Check your network connection and retry."
          onAction={() => void query.refetch()}
        />
      ) : (
        <>
          {items.length === 0 ? (
            <StatusBanner
              tone="info"
              title="No matching tasks"
              message="Try adjusting your search or status filter."
              actionLabel="Reset filters"
              onAction={() => {
                setFilter('all');
                setSearch('');
              }}
            />
          ) : (
            <ul className="operations-list">
              {items.map((item) => (
                <li
                  key={item.id}
                  className="operations-item"
                  data-completed={item.completed}
                >
                  <button
                    type="button"
                    className="operations-toggle"
                    aria-label={
                      item.completed
                        ? `Mark "${item.title}" as open`
                        : `Mark "${item.title}" as completed`
                    }
                    aria-pressed={item.completed}
                    onClick={() => toggleItemStatus(item.id, item.completed)}
                  >
                    <SharedIcon
                      name={item.completed ? 'check' : 'alert'}
                      size={14}
                    />
                  </button>
                  <span className="operations-title">{item.title}</span>
                  <div className="operations-badges">
                    <span className="operations-owner">
                      Owner #{item.userId}
                    </span>
                    <span className="operations-status-tag">
                      {item.completed ? 'Completed' : 'Open'}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}

          <div
            ref={loadMoreRef}
            className="operations-load-more"
            aria-live="polite"
          >
            {query.isFetchingNextPage ? (
              <span>Loading more tasks…</span>
            ) : query.hasNextPage ? (
              <button type="button" onClick={() => void query.fetchNextPage()}>
                Load more tasks
              </button>
            ) : (
              <span>All {resolvedTodos.length} tasks have been loaded.</span>
            )}
          </div>
        </>
      )}
    </div>
  );
}

export default OperationsScreen;
