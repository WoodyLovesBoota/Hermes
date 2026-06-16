import { CharlosFace } from '@/components/CharlosFace/CharlosFace';
import { Cloud } from '@/components/Cloud/Cloud';
import { SkillTile } from '@/components/SkillTile/SkillTile';
import { Chip } from '@/components/Chip/Chip';
import { Tag } from '@/components/Tag/Tag';
import { Button } from '@/components/Button/Button';
import { SpeechBubble } from '@/components/SpeechBubble/SpeechBubble';
import { Icon } from '@/components/Icon/Icon';
import type { IconName } from '@/components/icons';
import { cx } from '@/lib/cx';
import styles from './DesignSystem.module.scss';

const NEUTRALS = [
  { name: 'Background', hex: '#F4F4F0', color: 'var(--bg)', border: true },
  { name: 'Surface', hex: '#FFFFFF', color: 'var(--surface)', border: true },
  { name: 'Ink', hex: '#000000', color: 'var(--ink)', border: false },
  { name: 'Ink-2', hex: '#57534E', color: 'var(--ink-2)', border: false },
];

const ACCENTS = [
  { name: 'Brand · Charlos', hex: '#FF90E8', base: 'var(--brand)', soft: 'var(--brand-soft)', tint: 'var(--brand-tint)', ink: 'var(--brand-ink)' },
  { name: 'Coral · 맛집', hex: '#E2442F', base: 'var(--coral)', soft: 'var(--coral-soft)', tint: 'var(--coral-tint)', ink: 'var(--coral-ink)' },
  { name: 'Blue · 가볼 곳', hex: '#90A8ED', base: 'var(--blue)', soft: 'var(--blue-soft)', tint: 'var(--blue-tint)', ink: 'var(--blue-ink)' },
  { name: 'Green · 식단', hex: '#23A094', base: 'var(--green)', soft: 'var(--green-soft)', tint: 'var(--green-tint)', ink: 'var(--green-ink)' },
  { name: 'Amber · 장바구니', hex: '#F1F333', base: 'var(--yellow)', soft: 'var(--amber-soft)', tint: 'var(--amber-tint)', ink: 'var(--amber-ink)' },
  { name: 'Teal · 냉장고', hex: '#00C2B8', base: 'var(--teal)', soft: 'var(--teal-soft)', tint: 'var(--teal-tint)', ink: 'var(--teal-ink)' },
  { name: 'Grape · 메일', hex: '#B58CFF', base: 'var(--grape)', soft: 'var(--grape-soft)', tint: 'var(--grape-tint)', ink: 'var(--grape-ink)' },
];

const NAV: Array<{ icon: IconName; active?: boolean; center?: boolean }> = [
  { icon: 'home', active: true },
  { icon: 'chat', center: true },
  { icon: 'grid' },
  { icon: 'report' },
];

/** Design system reference — principles, tokens, component showcase (handoff Design System.html). */
export function DesignSystem() {
  return (
    <div className={styles.page}>
    <div className={styles.ds}>
      <header className={styles.hero}>
        <div className={styles.mk}>C</div>
        <div>
          <div className={styles.eyebrow}>Charlos · Hermes Agent</div>
          <h1 className={styles.heroH1}>Design System</h1>
          <p className={styles.heroP}>
            A bold-flat / neobrutalist assistant — flat color blocks, true-black borders, hard offset
            shadows, big grotesque type, one signature hue per skill. Fully responsive (phone →
            sidebar desktop) with snappy, tactile motion. Tokens ship as CSS custom properties in
            <code> globals.scss</code>; primitives live under <code>src/components</code>.
          </p>
        </div>
      </header>

      <section className={styles.sec}>
        <h2>Principles</h2>
        <div className={styles.note}>
          <ul className={styles.principles}>
            <li>
              <b>Everything is a bordered box.</b> True-black 2–2.5px borders and hard offset shadows
              (no blur) are the only elevation. Cards press into the page on hover/active.
            </li>
            <li>
              <b>Flat color blocks.</b> No gradients, no glass. A warm cream dot-grid canvas; each
              skill carries one bold flat hue on its hero block.
            </li>
            <li>
              <b>Responsive, not just rescaled.</b> Phone = single-column stack + floating bottom nav;
              desktop = persistent left sidebar + centered multi-column board (~1200px).
            </li>
            <li>
              <b>Big confident voice.</b> Hanken Grotesk at 800 weight, blocky radii, the mascot
              speaking in bordered bubbles.
            </li>
            <li>
              <b>Tactile motion.</b> Snappy <code>cubic-bezier(.2,0,0,1)</code> — directional route
              slides, staggered card entrances, blocky skeletons, toasts. Honors reduced-motion.
            </li>
          </ul>
        </div>
      </section>

      <section className={styles.sec}>
        <h2>Illustration — Charlos</h2>
        <div className={styles.illusDemo}>
          <Cloud className={styles.cloudA} />
          <Cloud className={styles.cloudB} />
          <CharlosFace variant="hero" size={120} />
          <div className={styles.cap}>
            <h3>차를로스</h3>
            <p>
              올리브 캐릭터 + 구름 + 블롭. 단순한 도형(타원·호)으로 그린 친근한 마스코트 — 실제
              일러스트로 교체 가능한 자리.
            </p>
          </div>
        </div>
      </section>

      <section className={styles.sec}>
        <h2>Color — Neutrals</h2>
        <div className={styles.swGrid}>
          {NEUTRALS.map((s) => (
            <div key={s.name} className={styles.sw}>
              <div
                className={styles.swatch}
                style={{
                  background: s.color,
                  ...(s.border ? { boxShadow: 'inset 0 0 0 1px var(--border)' } : {}),
                }}
              />
              <div className={styles.swMeta}>
                <div className={styles.swName}>{s.name}</div>
                <div className={styles.swHex}>{s.hex}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.sec}>
        <h2>Color — Brand &amp; Skill Accents</h2>
        <p className={styles.accentNote}>Each: base · soft (tile fill) · tint (note bg) · ink (text).</p>
        <div className={styles.swGrid}>
          {ACCENTS.map((s) => (
            <div key={s.name} className={styles.sw}>
              <div className={styles.swatch} style={{ background: s.base }}>
                <i style={{ background: s.soft }} />
                <i style={{ background: s.tint }} />
                <i style={{ background: s.ink }} />
              </div>
              <div className={styles.swMeta}>
                <div className={styles.swName}>{s.name}</div>
                <div className={styles.swHex}>{s.hex}</div>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section className={styles.sec}>
        <h2>Typography</h2>
        <div className={styles.note}>
          <p className={styles.typeIntro}>
            <b>Hanken Grotesk</b> headings &amp; body · <b>Pretendard</b> Korean.
          </p>
          <div className={styles.typeRow}>
            <span className={styles.ts}>Display · 42 / 800</span>
            <span className={styles.tDisplay}>좋은 아침이에요 ☀</span>
          </div>
          <div className={styles.typeRow}>
            <span className={styles.ts}>Title · 18 / 800</span>
            <span className={styles.tTitle}>소문난성수감자탕</span>
          </div>
          <div className={styles.typeRow}>
            <span className={styles.ts}>Body · 15 / 600</span>
            <span className={styles.tBody}>미팅 장소에서 도보 4분, 줄이 짧아요.</span>
          </div>
          <div className={styles.typeRow}>
            <span className={styles.ts}>Sub · 13 / 600</span>
            <span className={styles.tSub}>한식 · ★ 4.6 · 도보 4분</span>
          </div>
        </div>
      </section>

      <section className={styles.sec}>
        <h2>Components</h2>
        <div className={styles.cols}>
          <div className={styles.note}>
            <div className={styles.lbl}>Skill tiles</div>
            <div className={styles.grid2}>
              <SkillTile color="coral" emoji="🍜" name="맛집" sub="성수 점심 3곳" />
              <SkillTile color="green" emoji="🥗" name="식단" sub="1,420 kcal" />
            </div>
          </div>

          <div className={styles.note}>
            <div className={styles.lbl}>Tags · chips · buttons</div>
            <div className={styles.chipRow}>
              <Chip active>전체</Chip>
              <Chip>한식</Chip>
            </div>
            <div className={styles.tagRow}>
              <Tag variant="coral" dot>
                중요
              </Tag>
              <Tag variant="blue">가볼 예정</Tag>
              <Tag variant="green">다녀옴</Tag>
              <Tag variant="gold">★ PICK</Tag>
            </div>
            <Button variant="dark" className={styles.btn46}>
              차를로스에게 물어보기
            </Button>
          </div>

          <div className={styles.note}>
            <div className={styles.lbl}>Speech bubble</div>
            <SpeechBubble>
              <strong>보울샐러드</strong>가 칼로리 부담 적고 동선에도 딱이에요 🙂
            </SpeechBubble>
          </div>

          <div className={styles.note}>
            <div className={styles.lbl}>Bottom tab nav</div>
            <nav className={styles.navbarStatic}>
              {NAV.map((item) => (
                <span
                  key={item.icon}
                  className={cx(item.center && styles.center, item.active && styles.active)}
                >
                  <Icon name={item.icon} size={25} />
                </span>
              ))}
            </nav>
          </div>
        </div>
      </section>
    </div>
    </div>
  );
}
