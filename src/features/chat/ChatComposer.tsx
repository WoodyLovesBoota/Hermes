'use client';

import { useState, type KeyboardEvent } from 'react';
import { Icon } from '@/components/Icon/Icon';
import { cx } from '@/lib/cx';
import styles from './ChatComposer.module.scss';

type ChatComposerProps = {
  onSend: (text: string) => void;
  disabled?: boolean;
};

/** Chat composer — Enter or the button sends. */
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
    </div>
  );
}
