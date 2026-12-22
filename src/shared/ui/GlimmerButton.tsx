/** v1.2 glass button (FR017, FR018). Sheen and ripple come from the delegated glass motion. */
import { useEffect, type AnchorHTMLAttributes, type ButtonHTMLAttributes, type ReactNode } from 'react';
import { installGlassMotion } from './motion/buttonMotion';
interface BaseGlimmerProps {
  readonly children: ReactNode;
  readonly variant?: 'primary' | 'outlined' | 'quiet';
  readonly size?: 'default' | 'lg';
  readonly fullWidth?: boolean;
  readonly className?: string;
}

export type GlimmerButtonAsButtonProps = BaseGlimmerProps &
  Omit<ButtonHTMLAttributes<HTMLButtonElement>, keyof BaseGlimmerProps> & {
    readonly as?: 'button';
  };

export type GlimmerButtonAsAnchorProps = BaseGlimmerProps &
  Omit<AnchorHTMLAttributes<HTMLAnchorElement>, keyof BaseGlimmerProps> & {
    readonly as: 'a';
    readonly href: string;
  };

export type GlimmerButtonProps = GlimmerButtonAsButtonProps | GlimmerButtonAsAnchorProps;

function buildClasses({
  variant = 'primary',
  size = 'default',
  fullWidth = false,
  className = '',
}: Pick<BaseGlimmerProps, 'variant' | 'size' | 'fullWidth' | 'className'>): string {
  const parts = [
    'share-btn',
    `share-btn--${variant}`,
    `share-btn--${size}`,
    fullWidth ? 'share-btn--full' : '',
    className,
  ].filter(Boolean);
  return parts.join(' ');
}

export function GlimmerButton(props: GlimmerButtonProps) {
  const {
    children,
    variant = 'primary',
    size = 'default',
    fullWidth = false,
    className,
    ...rest
  } = props;

  const classes = buildClasses({ variant, size, fullWidth, className });

  useEffect(() => {
    installGlassMotion();
  }, []);

  if (props.as === 'a') {
    const { as: _as, ...anchorProps } = rest as Omit<
      GlimmerButtonAsAnchorProps,
      keyof BaseGlimmerProps
    > & { as: 'a' };

    return (
      <a
        className={classes}
        {...anchorProps}
      >
        <span className="share-btn__content">{children}</span>
      </a>
    );
  }

  const { as: _as, type = 'button', ...buttonProps } = rest as Omit<
    GlimmerButtonAsButtonProps,
    keyof BaseGlimmerProps
  > & { as?: 'button' };

  return (
    <button
      type={type}
      className={classes}
      {...buttonProps}
    >
      <span className="share-btn__content">{children}</span>
    </button>
  );
}
