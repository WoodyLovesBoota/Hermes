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
  { name: 'Background', hex: '#FBF6EE', color: 'var(--bg)', border: false },
  { name: 'Surface', hex: '#FFFFFF', color: 'var(--surface)', border: true },
  { name: 'Ink', hex: '#2E2A22', color: 'var(--ink)', border: false },
  { name: 'Ink-2', hex: '#6E665A', color: 'var(--ink-2)', border: false },
];

const ACCENTS = [
  { name: 'Brand · Charlos', hex: '#FF8A3D', base: 'var(--brand)', soft: 'var(--brand-soft)', tint: 'var(--brand-tint)', ink: 'var(--brand-ink)' },
  { name: 'Coral · 맛집', hex: '#F4715A', base: 'var(--coral)', soft: 'var(--coral-soft)', tint: 'var(--coral-tint)', ink: 'var(--coral-ink)' },
  { name: 'Blue · 가볼 곳', hex: '#3D7BD9', base: 'var(--blue)', soft: 'var(--blue-soft)', tint: 'var(--blue-tint)', ink: 'var(--blue-ink)' },
  { name: 'Green · 식단', hex: '#46B083', base: 'var(--green)', soft: 'var(--green-soft)', tint: 'var(--green-tint)', ink: 'var(--green-ink)' },
  { name: 'Amber · 장바구니', hex: '#F4A92E', base: 'var(--amber)', soft: 'var(--amber-soft)', tint: 'var(--amber-tint)', ink: 'var(--amber-ink)' },
  { name: 'Grape · 메일', hex: '#7C6BE0', base: 'var(--grape)', soft: 'var(--grape-soft)', tint: 'var(--grape-tint)', ink: 'var(--grape-ink)' },
];

const NAV: Array<{ icon: IconName; active?: boolean; center?: boolean }> = [
  { icon: 'home', active: true },
  { icon: 'chat', center: true },
  { icon: 'grid' },
  { icon: 'mail' },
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
            A Headspace-inspired mobile assistant — illustration-led, full-bleed color, big friendly
            type, one signature hue per skill. Tokens ship as CSS custom properties
            (<code>tokens.css</code>); mobile components in <code>mobile.css</code>.
          </p>
        </div>
      </header>

      <section className={styles.sec}>
        <h2>Principles</h2>
        <div className={styles.note}>
          <ul className={styles.principles}>
            <li>
              <b>Illustration first.</b> The Charlos olive character, clouds and blobs lead each
              screen — not data. Photo/art zones are striped slots to drop real illustration in later.
            </li>
            <li>
              <b>Full-bleed color, no chrome.</b> Each screen is one bold color with a cream content
              sheet sliding up. Navigation is a floating bottom tab bar — no sidebar.
            </li>
            <li>
              <b>One hue per skill.</b> Brand coral-orange for Charlos; Restaurants coral, Places blue,
              Diet green, Groceries yellow, Mail purple.
            </li>
            <li>
              <b>Big friendly voice.</b> Large Poppins headings, rounded pill buttons, soft shadows,
              the mascot speaking in rounded bubbles.
            </li>
            <li>
              <b>Chat is the trigger, dashboards are the state.</b> Inline result tiles in chat link to
              skill screens; skills link back to chat.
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
            <b>Poppins</b> (rounded) headings · <b>Nunito</b> body · <b>Pretendard</b> Korean.
          </p>
          <div className={styles.typeRow}>
            <span className={styles.ts}>Display · 42 / 800</span>
            <span className={styles.tDisplay}>좋은 아침이에요 ☀</span>
          </div>
          <div className={styles.typeRow}>
            <span className={styles.ts}>Title · 18 / 700</span>
            <span className={styles.tTitle}>소문난성수감자탕</span>
          </div>
          <div className={styles.typeRow}>
            <span className={styles.ts}>Body · 15 / 400</span>
            <span className={styles.tBody}>미팅 장소에서 도보 4분, 줄이 짧아요.</span>
          </div>
          <div className={styles.typeRow}>
            <span className={styles.ts}>Sub · 13 / 400</span>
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
