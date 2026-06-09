import { Cloud } from '@/components/Cloud/Cloud';
import styles from './SkillScene.module.scss';

type SkillSceneProps = {
  /** Larger floating bubble emoji (handoff `.be1`). */
  emojiLarge: string;
  /** Smaller floating bubble emoji (handoff `.be2`). */
  emojiSmall: string;
};

/** Floating cloud + emoji bubbles above a skill header (handoff `.skill-scene`). */
export function SkillScene({ emojiLarge, emojiSmall }: SkillSceneProps) {
  return (
    <div className={styles.scene}>
      <Cloud className={styles.c1} />
      <div className={`${styles.bubble} ${styles.be2}`}>{emojiSmall}</div>
      <div className={`${styles.bubble} ${styles.be1}`}>{emojiLarge}</div>
    </div>
  );
}
