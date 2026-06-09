import { ICONS } from '@/components/icons';
import styles from './IconSprite.module.scss';

/**
 * Hidden SVG sprite holding every icon symbol. Render once near the top of the
 * document (root layout) so any <Icon name="…" /> can reference it via <use>.
 * Mirrors the runtime sprite injection in handoff/icons.js.
 */
export function IconSprite() {
  const symbols = Object.entries(ICONS)
    .map(
      ([name, paths]) =>
        `<symbol id="ic-${name}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round">${paths}</symbol>`,
    )
    .join('');

  return (
    <svg
      aria-hidden="true"
      className={styles.sprite}
      dangerouslySetInnerHTML={{ __html: symbols }}
    />
  );
}
