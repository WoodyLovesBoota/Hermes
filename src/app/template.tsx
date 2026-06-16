/**
 * Per-route entrance wrapper. Next.js remounts template.tsx on every
 * navigation, so the `routeIn` class re-fires the directional page animation
 * each time a route changes (the persistent shell in layout.tsx stays put).
 * Honors prefers-reduced-motion via the global rule in globals.scss.
 */
export default function Template({ children }: { children: React.ReactNode }) {
  return <div className="routeIn">{children}</div>;
}
