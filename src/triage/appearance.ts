import type { CSSProperties } from 'react';
import type { LensTokens } from '../react/theme/tokens.js';

/** Host-owned CSS values for one diagram. The mode still selects evidence and link colors. */
export type TriageAppearance = Readonly<Partial<Pick<LensTokens,
  | 'bgPrimary' | 'bgSecondary' | 'bgTertiary' | 'bgElevated'
  | 'textPrimary' | 'textSecondary' | 'border' | 'primary' | 'fontSans' | 'fontMono'
>>>;

const variables = {
  bgPrimary: ['paper', 'label', 'badge', 'pressed'],
  bgSecondary: ['card'],
  bgTertiary: ['choice', 'hover'],
  bgElevated: ['finding'],
  textPrimary: ['ink'],
  textSecondary: ['dim'],
  border: ['rule', 'finding-rule'],
  primary: ['focus', 'outline', 'stripe', 'caption'],
  fontSans: ['font-sans'],
  fontMono: ['font-mono'],
} satisfies Record<keyof TriageAppearance, string[]>;

export function appearanceStyle(appearance?: TriageAppearance): CSSProperties | undefined {
  if (!appearance) return undefined;
  // Only apply known properties. Leave missing values to the mode's stylesheet.
  const style: Record<string, string> = {};
  for (const key of Object.keys(variables) as (keyof TriageAppearance)[]) {
    const value = appearance[key];
    if (typeof value !== 'string' || !value.trim() || /[;{}<>]/.test(value)) continue;
    for (const name of variables[key]) style['--nt-' + name] = value;
  }
  return style;
}
