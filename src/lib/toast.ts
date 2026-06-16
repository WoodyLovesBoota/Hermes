/**
 * Fire-and-forget toast. Any client component can call `toast('...')`; the
 * <Toaster/> host (mounted in the root layout) listens for the event and
 * renders the on-brand notification. Wrap a segment in **double asterisks**
 * to bold it (e.g. toast('**대파** 담았어요 🧺')).
 */
export type ToastDetail = { message: string; duration?: number };

export function toast(message: string, duration?: number) {
  if (typeof window === 'undefined') return;
  window.dispatchEvent(
    new CustomEvent<ToastDetail>('charlos:toast', { detail: { message, duration } }),
  );
}
