import { Tile, type TileColor } from '@/components/Tile/Tile';
import styles from './SkillTile.module.scss';

type SkillTileProps = {
  color: TileColor;
  emoji: string;
  name: string;
  sub: string;
  /** When omitted, renders as a static tile (e.g. design-system showcase). */
  href?: string;
};

/** Home/shortcut skill tile: emoji + name + sub, links to a skill screen. */
export function SkillTile({ color, emoji, name, sub, href }: SkillTileProps) {
  return (
    <Tile color={color} glow href={href}>
      <span className={styles.emoji}>{emoji}</span>
      <span className={styles.name}>{name}</span>
      <span className={styles.sub}>{sub}</span>
    </Tile>
  );
}
