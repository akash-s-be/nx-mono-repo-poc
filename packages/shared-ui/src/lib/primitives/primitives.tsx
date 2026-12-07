import type { ButtonHTMLAttributes, ReactNode } from 'react';
import { SharedIcon, type SharedIconName } from '../icons/icons';
import {
  ensureSharedUiTokens,
  injectSharedUiStyles,
} from '../styles/inject-styles';
import primitivesCss from './primitives.css?inline';

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'primary' | 'secondary' | 'ghost';
  size?: 'sm' | 'md';
  icon?: SharedIconName;
  loading?: boolean;
  children?: ReactNode;
}

export function Button({
  variant = 'secondary',
  size = 'md',
  icon,
  loading = false,
  className,
  disabled,
  children,
  type = 'button',
  ...rest
}: ButtonProps) {
  ensureSharedUiTokens();
  injectSharedUiStyles('primitives', primitivesCss);

  const iconName = loading && !icon ? 'refresh' : icon;

  return (
    <button
      type={type}
      className={className ? `org-btn ${className}` : 'org-btn'}
      data-variant={variant}
      data-size={size}
      disabled={disabled || loading}
      {...rest}
    >
      {iconName ? (
        <SharedIcon
          name={iconName}
          size={size === 'sm' ? 14 : 16}
          className={loading ? 'org-ui-spin' : undefined}
        />
      ) : null}
      {children ? <span>{children}</span> : null}
    </button>
  );
}

export interface StatusBannerProps {
  tone?: 'info' | 'warning' | 'error' | 'success';
  title: string;
  message?: string;
  actionLabel?: string;
  onAction?: () => void;
  className?: string;
}

const TONE_ICONS: Record<
  NonNullable<StatusBannerProps['tone']>,
  SharedIconName
> = {
  info: 'sparkles',
  warning: 'alert',
  error: 'alert',
  success: 'check',
};

export function StatusBanner({
  tone = 'info',
  title,
  message,
  actionLabel = 'Try again',
  onAction,
  className,
}: StatusBannerProps) {
  ensureSharedUiTokens();
  injectSharedUiStyles('primitives', primitivesCss);

  return (
    <div
      className={
        className ? `org-status-banner ${className}` : 'org-status-banner'
      }
      data-tone={tone}
      role={tone === 'error' ? 'alert' : 'status'}
    >
      <div className="org-status-banner__content">
        <SharedIcon name={TONE_ICONS[tone]} size={18} />
        <div>
          <p className="org-status-banner__title">{title}</p>
          {message ? (
            <p className="org-status-banner__message">{message}</p>
          ) : null}
        </div>
      </div>
      {onAction ? (
        <Button variant="secondary" size="sm" onClick={onAction}>
          {actionLabel}
        </Button>
      ) : null}
    </div>
  );
}
