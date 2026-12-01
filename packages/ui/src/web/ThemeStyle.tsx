import { colors, shadows } from '../tokens';

const kebab = (key: string) => key.replace(/[A-Z]/g, (char) => `-${char.toLowerCase()}`);

/** Emits the shared tokens as CSS variables, which theme.css maps onto Tailwind. */
export function ThemeStyle() {
  const colorVars = Object.entries(colors).map(([key, value]) => `--agb-${kebab(key)}:${value};`);
  const shadowVars = Object.entries(shadows).map(
    ([key, value]) => `--agb-shadow-${kebab(key)}:${value};`,
  );

  return <style>{`:root{${[...colorVars, ...shadowVars].join('')}}`}</style>;
}
