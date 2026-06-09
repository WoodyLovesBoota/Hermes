import type { CSSProperties, ReactNode } from 'react';
import { IconButton } from '@/components/IconButton/IconButton';
import { Container } from '@/components/Container/Container';
import type { IconName } from '@/components/icons';
import styles from './SkillHeader.module.scss';

type SkillHeaderProps = {
  /** Header gradient token, e.g. `var(--grad-restaurants)`. */
  gradient: string;
  title: string;
  rightIcon: IconName;
  rightLabel: string;
  /** Show the back button (false for top-level hub screens). */
  back?: boolean;
  /** Back target — defaults to the Skills hub. */
  backHref?: string;
  /** Bottom padding of the `.skill-head` zone, px (handoff per-screen). */
  paddingBottom?: number;
  /** Inner content max-width. */
  width?: number;
  /** The skill-head content: scene / display / nutrition etc. */
  children: ReactNode;
};

/** Full-bleed colored skill screen header (handoff colored header + `.m-head` + `.skill-head`). */
export function SkillHeader({
  gradient,
  title,
  rightIcon,
  rightLabel,
  back = true,
  backHref = '/skills',
  paddingBottom,
  width,
  children,
}: SkillHeaderProps) {
  const bandStyle = { '--grad': gradient } as CSSProperties;
  const skillHeadStyle =
    paddingBottom !== undefined
      ? ({ '--skill-head-pb': `${paddingBottom}px` } as CSSProperties)
      : undefined;

  return (
    <div className={styles.band} style={bandStyle}>
      <Container width={width}>
        <div className={styles.mHead}>
          {back && <IconButton icon="chevron-left" variant="ghost" label="뒤로" href={backHref} />}
          <div className={styles.hTitle}>{title}</div>
          <IconButton icon={rightIcon} variant="ghost" label={rightLabel} className={styles.rightBtn} />
        </div>
        <div className={styles.skillHead} style={skillHeadStyle}>
          {children}
        </div>
      </Container>
    </div>
  );
}
