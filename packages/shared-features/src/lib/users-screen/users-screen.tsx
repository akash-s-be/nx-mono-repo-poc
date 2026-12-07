import { useMemo, useState } from 'react';
import { Button, SharedIcon, StatusBanner } from '@org/shared-ui';
import { ensureDataScreenStyles } from '../data-screen-styles';
import { useUsersQuery } from '../query/data.queries';

export interface UsersScreenProps {
  title?: string;
  description?: string;
}

export function UsersScreen({
  title = 'People directory',
  description = 'Browse workspace members and their contact details.',
}: UsersScreenProps) {
  ensureDataScreenStyles();
  const [search, setSearch] = useState('');
  const usersQuery = useUsersQuery();
  const allUsers = useMemo(() => usersQuery.data ?? [], [usersQuery.data]);

  const users = useMemo(() => {
    const term = search.trim().toLowerCase();
    if (!term) return allUsers;
    return allUsers.filter((user) =>
      [
        user.name,
        user.username,
        user.email,
        user.company.name,
        user.address.city,
      ]
        .join(' ')
        .toLowerCase()
        .includes(term),
    );
  }, [allUsers, search]);

  return (
    <div className="data-screen">
      <header className="data-screen__header">
        <div>
          <p className="data-screen__eyebrow">Workspace Directory</p>
          <h1>{title}</h1>
          <p>{description}</p>
        </div>
        <div className="data-screen__header-actions">
          <span className="data-screen__count-pill">
            <SharedIcon name="users" size={14} />
            <span>
              {usersQuery.isPending ? 'Loading…' : `${allUsers.length} members`}
            </span>
          </span>
          <Button
            variant="primary"
            icon="refresh"
            loading={usersQuery.isFetching}
            onClick={() => void usersQuery.refetch()}
          >
            {usersQuery.isFetching ? 'Refreshing…' : 'Refresh'}
          </Button>
        </div>
      </header>

      <div className="data-screen__toolbar">
        <label className="data-screen__search">
          <span>Search people</span>
          <div className="data-screen__search-box">
            <span className="data-screen__search-icon" aria-hidden="true">
              <SharedIcon name="search" size={16} />
            </span>
            <input
              value={search}
              onChange={(event) => setSearch(event.currentTarget.value)}
              placeholder="Name, email, username, city, or company"
            />
            {search ? (
              <button
                type="button"
                className="data-screen__search-clear"
                aria-label="Clear search"
                onClick={() => setSearch('')}
              >
                <SharedIcon name="close" size={14} />
              </button>
            ) : null}
          </div>
        </label>

        {!usersQuery.isPending && !usersQuery.isError ? (
          <span className="data-screen__count-pill">
            Showing {users.length} of {allUsers.length}
          </span>
        ) : null}
      </div>

      {usersQuery.isPending ? (
        <section className="people-grid" aria-label="Loading people">
          {Array.from({ length: 6 }).map((_, index) => (
            <div key={index} className="data-screen__skeleton-card">
              <div
                className="org-ui-skeleton"
                style={{ inlineSize: '65%', blockSize: '1.25rem' }}
              />
              <div
                className="org-ui-skeleton"
                style={{ inlineSize: '45%', blockSize: '0.875rem' }}
              />
              <div
                className="org-ui-skeleton"
                style={{ inlineSize: '90%', blockSize: '0.875rem' }}
              />
            </div>
          ))}
        </section>
      ) : usersQuery.isError ? (
        <ScreenStatus
          tone="error"
          title="We couldn’t load the directory"
          message={usersQuery.error.message}
          action={() => void usersQuery.refetch()}
        />
      ) : users.length === 0 ? (
        <ScreenStatus
          title="No people found"
          message="Try a different search term or clear your filter."
          action={search ? () => setSearch('') : undefined}
          actionLabel="Clear search"
        />
      ) : (
        <section className="people-grid" aria-label="People directory results">
          {users.map((user) => (
            <article key={user.id} className="person-card">
              <div className="person-card__top">
                <div className="person-card__avatar" aria-hidden="true">
                  {getInitials(user.name)}
                </div>
                <div className="person-card__identity">
                  <h2>{user.name}</h2>
                  <p className="person-card__username">@{user.username}</p>
                </div>
              </div>

              <span className="person-card__company-badge">
                {user.company.name}
              </span>

              <dl>
                <div className="person-card__meta-row">
                  <dt aria-label="Email">
                    <SharedIcon name="mail" size={14} />
                  </dt>
                  <dd>
                    <a href={`mailto:${user.email}`}>{user.email}</a>
                  </dd>
                </div>
                <div className="person-card__meta-row">
                  <dt aria-label="Location">
                    <SharedIcon name="map-pin" size={14} />
                  </dt>
                  <dd>{user.address.city}</dd>
                </div>
                {user.phone ? (
                  <div className="person-card__meta-row">
                    <dt aria-label="Phone">
                      <SharedIcon name="phone" size={14} />
                    </dt>
                    <dd>{user.phone}</dd>
                  </div>
                ) : null}
                {user.website ? (
                  <div className="person-card__meta-row">
                    <dt aria-label="Website">
                      <SharedIcon name="globe" size={14} />
                    </dt>
                    <dd>{user.website}</dd>
                  </div>
                ) : null}
              </dl>
            </article>
          ))}
        </section>
      )}
    </div>
  );
}

function getInitials(name: string): string {
  return name
    .split(' ')
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase();
}

interface ScreenStatusProps {
  title: string;
  message?: string;
  tone?: 'default' | 'error';
  action?: () => void;
  actionLabel?: string;
}

export function ScreenStatus({
  title,
  message,
  tone = 'default',
  action,
  actionLabel = 'Try again',
}: ScreenStatusProps) {
  return (
    <StatusBanner
      tone={tone === 'error' ? 'error' : 'info'}
      title={title}
      message={message}
      actionLabel={actionLabel}
      onAction={action}
    />
  );
}

export default UsersScreen;
