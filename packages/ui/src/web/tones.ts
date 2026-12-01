import type { Tone } from '../tokens';

export const toneClasses: Record<Tone, string> = {
  success: 'bg-success-bg text-success-ink',
  danger: 'bg-danger-bg text-danger-ink',
  warning: 'bg-warning-bg text-warning-ink',
  info: 'bg-info-bg text-info-ink',
  neutral: 'bg-canvas text-ink-soft',
  lime: 'bg-lime text-forest',
};
