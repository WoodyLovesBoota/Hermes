import type { ReactNode } from 'react';
import { IconButton } from '@/components/IconButton/IconButton';
import { Hero, TopBar, HTitle, HeroContent } from '@/components/AppScreen/AppScreen';
import type { IconName } from '@/components/icons';
import styles from './SkillHeader.module.scss';

type SkillHeaderProps = {
  title: ReactNode;
  rightIcon: IconName;
  rightLabel: string;
  /** When set, the right action runs this handler instead of being decorative. */
  onRight?: () => void;
  /** Show the back button (false for top-level hub screens). */
  back?: boolean;
  /** Back target — defaults to the Skills hub. */
  backHref?: string;
  /** The hero content: scene / display / nutrition card etc. */
  children: ReactNode;
};

/**
 * Accent hero for a skill screen: back + title + right action over the colored
 * block, then the staggered hero content. The accent color comes from the
 * parent <AppScreen accent="…">. Mirrors the handoff `.hero.accent` + `.topbar`.
 */
export function SkillHeader({ title, rightIcon, rightLabel, onRight, back = true, backHref = '/skills', children }: SkillHeaderProps) {
  return (
    <Hero>
      <TopBar>
        {back && <IconButton icon="chevron-left" variant="ghost" label="뒤로" href={backHref} />}
        <HTitle>{title}</HTitle>
        <IconButton icon={rightIcon} variant="ghost" label={rightLabel} onClick={onRight} className={styles.rightBtn} />
      </TopBar>
      <HeroContent>{children}</HeroContent>
    </Hero>
  );
}
