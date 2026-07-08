import Link from 'next/link';
import { Icon } from '@/components/Icon/Icon';
import { cx } from '@/lib/cx';
import styles from './SkillCard.module.scss';

export type SkillColor = 'coral' | 'blue' | 'green' | 'amber' | 'grape' | 'teal';

type SkillCardProps = {
  color: SkillColor;
  emoji: string;
  name: string;
  sub: string;
  /** Optional count / status badge on the right, e.g. "12곳" or "68%". */
  count?: string;
  href: string;
  /** Optional live badge next to the name, e.g. "점심". */
  live?: string;
};

const COLOR_CLASS: Record<SkillColor, string> = {
  coral: styles.coral,
  blue: styles.blue,
  green: styles.green,
  amber: styles.amber,
  grape: styles.grape,
  teal: styles.teal,
};

/** Themed skill row on the Skills hub, linking to a skill's detail screen (handoff `.skcard`). */
export function SkillCard({ color, emoji, name, sub, count, href, live }: SkillCardProps) {
  return (
    <Link href={href} className={cx(styles.skcard, COLOR_CLASS[color])}>
      <div className={styles.skEmoji}>{emoji}</div>
      <div className={styles.skBody}>
        <div className={styles.skName}>
          {name}
          {live && (
            <span className={styles.live}>
              <span className={styles.d} />
              {live}
            </span>
          )}
        </div>
        <div className={styles.skSub}>{sub}</div>
      </div>
      <div className={styles.skMeta}>
        {count && <span className={styles.skCount}>{count}</span>}
        <span className={styles.skGo}>
          <Icon name="chevron-right" size={19} />
        </span>
      </div>
    </Link>
  );
}
