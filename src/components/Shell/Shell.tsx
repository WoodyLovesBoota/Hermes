import type { ReactNode } from 'react';
import { Sidebar } from '@/components/Sidebar/Sidebar';
import styles from './Shell.module.scss';

/**
 * App frame: persistent left sidebar (desktop ≥1024) + scrolling main column.
 * On mobile the sidebar is hidden and the floating BottomNav (in layout) takes
 * over. Each route renders into `.viewport`. Mirrors the handoff `.app` shell.
 */
export function Shell({ children }: { children: ReactNode }) {
  return (
    <div className={styles.app}>
      <Sidebar />
      <div className={styles.main}>
        <div className={styles.viewport}>{children}</div>
      </div>
    </div>
  );
}
