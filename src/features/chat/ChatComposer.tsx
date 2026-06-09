'use client';

import { useState, type KeyboardEvent } from 'react';
import { Container } from '@/components/Container/Container';
import { Chip } from '@/components/Chip/Chip';
import { Icon } from '@/components/Icon/Icon';
import type { IconName } from '@/components/icons';
import { cx } from '@/lib/cx';
import styles from './ChatComposer.module.scss';

const QUICK_ACTIONS: Array<{ label: string; icon: IconName; color: string; prompt: string }> = [
  { label: '오늘 리포트', icon: 'report', color: 'var(--brand)', prompt: '오늘 리포트 보여줘' },
  { label: '주간 식단', icon: 'diet', color: 'var(--green)', prompt: '이번 주 식단 알려줘' },
  { label: '메일 요약', icon: 'mail', color: 'var(--grape)', prompt: '메일 요약해줘' },
  { label: '맛집 추천', icon: 'restaurant', color: 'var(--coral)', prompt: '성수 점심 맛집 추천해줘' },
];

type ChatComposerProps = {
  onSend: (text: string) => void;
  disabled?: boolean;
};

/** Chat composer — quick-action chips prefill the input; Enter or the button sends. */
export function ChatComposer({ onSend, disabled }: ChatComposerProps) {
  const [value, setValue] = useState('');

  function submit() {
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setValue('');
  }

  function onKeyDown(e: KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault();
      submit();
    }
  }

  return (
    <div className={styles.composer}>
      <Container width={760}>
        <div className={styles.chips}>
          {QUICK_ACTIONS.map((a) => (
            <Chip key={a.label} icon={a.icon} iconColor={a.color} onClick={() => setValue(a.prompt)}>
              {a.label}
            </Chip>
          ))}
        </div>
        <div className={styles.cbox}>
          <input
            value={value}
            onChange={(e) => setValue(e.target.value)}
            onKeyDown={onKeyDown}
            placeholder="차를로스에게 물어보세요…"
            aria-label="메시지 입력"
          />
          <button
            type="button"
            className={cx(styles.send, disabled && styles.sendDisabled)}
            onClick={submit}
            disabled={disabled}
            aria-label="보내기"
          >
            <Icon name="send" />
          </button>
        </div>
      </Container>
    </div>
  );
}
