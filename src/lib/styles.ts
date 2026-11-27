const focusRing = "focus-visible:outline-none focus-visible:ring-[3px] focus-visible:ring-accent-2 focus-visible:ring-offset-2 focus-visible:ring-offset-canvas";

export const buttonBase = `inline-flex items-center justify-center gap-2 rounded-control px-5 py-3 text-sm font-bold transition-all duration-150 ${focusRing} disabled:pointer-events-none disabled:opacity-50`;
export const buttonPrimary = `${buttonBase} bg-accent text-accent-contrast shadow-sm hover:bg-accent-strong active:translate-y-px`;
export const buttonSecondary = `${buttonBase} border border-line bg-surface text-ink shadow-sm hover:border-line-strong hover:bg-surface-muted active:translate-y-px`;
export const chipClass = "inline-flex items-center rounded-full border border-line bg-surface px-3 py-1.5 text-[0.79rem] font-semibold text-muted";
export const tagClass = "inline-flex items-center rounded-md border border-line bg-surface-muted px-2 py-1 text-[0.72rem] font-semibold text-muted";
export const selectClass = "h-10 w-full appearance-none rounded-control border border-line bg-surface pl-3 pr-9 text-sm font-medium text-ink shadow-sm transition-colors hover:border-line-strong focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 sm:w-56";
