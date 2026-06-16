'use client';

import { useEffect, useState } from 'react';
import { Button } from '@/components/Button/Button';
import { IconButton } from '@/components/IconButton/IconButton';
import { Icon } from '@/components/Icon/Icon';
import { toast } from '@/lib/toast';
import { cx } from '@/lib/cx';
import styles from './AddSkillSheet.module.scss';

const OPTIONS = [
  { color: 'coral', emoji: '🍜', name: '맛집', sub: '주변 추천 맛집을 모아드려요' },
  { color: 'grape', emoji: '✉️', name: '메일 정리', sub: '중요 메일만 골라 요약해요' },
  { color: 'amber', emoji: '💰', name: '가계부', sub: '지출을 자동으로 분류해요' },
] as const;

/** "스킬 추가하기" trigger + bottom-sheet / centered modal (handoff add-skill sheet). */
export function AddSkillSheet() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    function onKey(e: KeyboardEvent) {
      if (e.key === 'Escape') setOpen(false);
    }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [open]);

  function add(name: string) {
    setOpen(false);
    toast(`**${name}** 스킬을 추가했어요 ✨`);
  }

  return (
    <>
      <Button variant="light" block icon="plus" onClick={() => setOpen(true)}>
        스킬 추가하기
      </Button>

      <div className={cx(styles.backdrop, open && styles.open)} onClick={() => setOpen(false)} />
      <div className={cx(styles.sheet, open && styles.open)} role="dialog" aria-modal="true" aria-label="스킬 추가하기">
        <div className={styles.grab} />
        <div className={styles.head}>
          <span className={styles.title}>스킬 추가하기</span>
          <IconButton icon="close" label="닫기" onClick={() => setOpen(false)} />
        </div>
        <div className={styles.list}>
          {OPTIONS.map((o) => (
            <button key={o.name} type="button" className={cx(styles.opt, styles[o.color])} onClick={() => add(o.name)}>
              <span className={styles.emoji}>{o.emoji}</span>
              <span className={styles.body}>
                <span className={styles.name}>{o.name}</span>
                <span className={styles.sub}>{o.sub}</span>
              </span>
              <span className={styles.go}>
                <Icon name="plus" size={19} />
              </span>
            </button>
          ))}
        </div>
      </div>
    </>
  );
}
