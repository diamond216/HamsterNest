export const E = {
  soft: "cubic-bezier(.37,0,.63,1)",
  move: "cubic-bezier(.65,0,.35,1)",
  glide: "cubic-bezier(.76,0,.24,1)",
  out: "cubic-bezier(.2,0,0,1)",
};

export const D = { short: 150, medium: 250, long: 400, hero: 600 };

export const STAGGER = 40;
export const STAGGER_TEXT = 60;
export const RISE = 8;

export const motionOn = () => typeof document !== "undefined" && !document.documentElement.classList.contains("calm");

export const fwd = (): string[] | undefined => (motionOn() ? ["nav-forward"] : undefined);

export function viewTransition(update: () => void, type?: string) {
  const d = document as Document & { startViewTransition?: (o: unknown) => { finished: Promise<void> } };
  if (!motionOn() || !d.startViewTransition) return update();
  const root = document.documentElement;
  if (type) root.classList.add(`vt-${type}`);
  try {
    const vt = d.startViewTransition(update);
    vt.finished.finally(() => { if (type) root.classList.remove(`vt-${type}`); });
  } catch {
    if (type) root.classList.remove(`vt-${type}`);
    update();
  }
}
