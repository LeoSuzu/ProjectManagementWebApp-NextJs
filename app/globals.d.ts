// Aputiedosto CSS-moduuleille (globals.css), jotta TypeScript ei valita niistä.

declare module '*.css' {
  const content: Record<string, string>;
  export default content;
}
