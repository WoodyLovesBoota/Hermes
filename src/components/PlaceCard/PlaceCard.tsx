import type { ReactNode } from 'react';
import { PhotoSlot } from '@/components/PhotoSlot/PhotoSlot';
import { CharlosFace } from '@/components/CharlosFace/CharlosFace';
import { Icon } from '@/components/Icon/Icon';
import { cx } from '@/lib/cx';
import styles from './PlaceCard.module.scss';

type NoteTheme = 'coral' | 'blue' | 'green';

type PlaceCardProps = {
  photo: { accent: string; height?: number; saturate?: boolean; image?: string; overlay?: ReactNode };
  /** Color token for the address pin icon. */
  pinColor: string;
  /** Category / status tag rendered under the photo. */
  categoryTag: ReactNode;
  name: string;
  address: string;
  noteTheme: NoteTheme;
  note: ReactNode;
  /** Left side of the footer (price / duration / visited tag). */
  footerLeft: ReactNode;
  /** Place name used to build the Google Maps link. */
  mapsQuery: string;
};

const NOTE_CLASS: Record<NoteTheme, string> = {
  coral: styles.coral,
  blue: styles.blue,
  green: styles.green,
};

/** Illustrated place card, shared by Restaurants and Places (handoff `.rcard`). */
export function PlaceCard({
  photo,
  pinColor,
  categoryTag,
  name,
  address,
  noteTheme,
  note,
  footerLeft,
  mapsQuery,
}: PlaceCardProps) {
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(mapsQuery)}`;

  return (
    <article className={styles.rcard}>
      <PhotoSlot accent={photo.accent} height={photo.height} saturate={photo.saturate} image={photo.image} imageAlt={name}>
        {photo.overlay}
      </PhotoSlot>
      <div>{categoryTag}</div>
      <div className={styles.rname}>{name}</div>
      {address && (
        <div className={styles.raddr}>
          <Icon name="pin" size={14} color={pinColor} />
          {address}
        </div>
      )}
      <div className={cx(styles.rnote, NOTE_CLASS[noteTheme])}>
        <CharlosFace variant="simple" size={22} />
        <div>{note}</div>
      </div>
      <div className={styles.rfoot}>
        {footerLeft}
        <a className={styles.maps} href={mapsUrl} target="_blank" rel="noreferrer">
          <Icon name="external" size={15} />
          구글맵 열기
        </a>
      </div>
    </article>
  );
}
