import { Prism, normalizeTokens, themes, type Token } from "prism-react-renderer";
import { Terminal, Cpu } from "lucide-react";
import { CopyCodeButton } from "./copy-code-button";

type CodeBlockProps = {
  code: string;
  language?: string;
  highlightedLines?: number[];
  showLineNumbers?: boolean;
  filename?: string;
  terminal?: boolean;
};

type TokenStyle = {
  color?: string;
  fontStyle?: string;
  opacity?: number;
  display?: string;
};

type ThemeDict = Record<string, TokenStyle>;

/**
 * Mirrors prism-react-renderer's internal `themeToDict`: merge each theme
 * style entry into a per-token-type style map. Token styles are resolved here
 * on the server so the client only ships CSS classes instead of Prism.
 */
function buildThemeDict(theme: (typeof themes)["github"], language: string): ThemeDict {
  return theme.styles.reduce<ThemeDict>((acc, entry) => {
    if (entry.languages && !entry.languages.includes(language)) return acc;
    for (const type of entry.types) {
      const { color, fontStyle, opacity } = entry.style;
      acc[type] = {
        ...(acc[type] ?? {}),
        ...(color !== undefined ? { color } : {}),
        ...(fontStyle !== undefined ? { fontStyle } : {}),
        ...(opacity !== undefined ? { opacity } : {}),
      };
    }
    return acc;
  }, {});
}

/** Mirrors `useGetTokenProps`'s styleForToken merge order. */
function resolveTokenStyle(token: Token, dict: ThemeDict): TokenStyle | undefined {
  const { types, empty } = token;
  if (types.length === 1 && types[0] === "plain") {
    return empty != null ? { display: "inline-block" } : undefined;
  }
  if (types.length === 1 && empty != null) {
    return dict[types[0]];
  }
  return Object.assign({}, ...types.map((type) => dict[type])) as TokenStyle;
}

function styleKey(style: TokenStyle | undefined): string {
  // `display` only marks empty plain tokens and has its own CSS class.
  return `${style?.color ?? ""}|${style?.fontStyle ?? ""}|${style?.opacity ?? ""}`;
}

// Final light-theme (themes.github) role mapping.
const LIGHT_ROLE_BY_STYLE: Record<string, string> = {
  "#999988|italic|": "tok-l-comment",
  "||0.7": "tok-l-namespace",
  "#e3116c||": "tok-l-string",
  "#393A34||": "tok-l-punctuation",
  "#36acaa||": "tok-l-cyan",
  "#00a4db||": "tok-l-blue",
  "#00009f||": "tok-l-keyword",
  "#d73a49||": "tok-l-function",
  "#6f42c1||": "tok-l-function-variable",
};

// Final dark-theme (themes.dracula) role mapping.
const DARK_ROLE_BY_STYLE: Record<string, string> = {
  "rgb(189, 147, 249)||": "tok-d-purple",
  "rgb(80, 250, 123)||": "tok-d-green",
  "rgb(255, 85, 85)||": "tok-d-red",
  "rgb(255, 184, 108)||": "tok-d-orange",
  "rgb(248, 248, 242)||": "tok-d-fg",
  "rgb(255, 121, 198)||": "tok-d-pink",
  "rgb(189, 147, 249)|italic|": "tok-d-purple-italic",
  "rgb(98, 114, 164)||": "tok-d-comment",
  "rgb(241, 250, 140)||": "tok-d-yellow",
};

function resolveRoleClass(
  token: Token,
  dict: ThemeDict,
  roleByStyle: Record<string, string>,
  fallback?: string,
): string | undefined {
  const exact = roleByStyle[styleKey(resolveTokenStyle(token, dict))];
  if (exact) return exact;

  // Nested token types can merge styles (e.g. comment inside a string); fall
  // back to the innermost type that still has a themed style.
  for (let i = token.types.length - 1; i >= 0; i--) {
    const type = token.types[i];
    if (type === "plain") continue;
    const role = roleByStyle[styleKey(dict[type])];
    if (role) return role;
  }
  return fallback;
}

function tokenClassName(
  token: Token,
  lightDict: ThemeDict,
  darkDict: ThemeDict,
): string | undefined {
  const isPlain = token.types.length === 1 && token.types[0] === "plain";
  const classes: string[] = [];

  if (isPlain) {
    if (token.empty == null) return undefined;
    return "token empty";
  }

  classes.push("token");
  if (token.empty != null) classes.push("empty");

  const lightRole = resolveRoleClass(token, lightDict, LIGHT_ROLE_BY_STYLE);
  const darkRole = resolveRoleClass(token, darkDict, DARK_ROLE_BY_STYLE);

  if (lightRole) classes.push(lightRole);
  // Empty dark style (e.g. namespace) must reset the light class under .dark.
  classes.push(darkRole ?? "tok-d-namespace");

  return classes.join(" ");
}

export function CodeBlock({
  code,
  language = "bash",
  highlightedLines = [],
  showLineNumbers = true,
  filename,
  terminal = false,
}: CodeBlockProps) {
  const trimmedCode = code.trimEnd();
  const normalizedLanguage = language.toLowerCase();
  const grammar = (Prism.languages as Record<string, unknown>)[normalizedLanguage];

  const tokens = normalizeTokens(
    grammar && typeof grammar === "object"
      ? Prism.tokenize(trimmedCode, grammar as never)
      : [trimmedCode],
  );

  // Light only needs language-filtered github styles; dark uses dracula.
  const lightDict = buildThemeDict(themes.github, normalizedLanguage);
  const darkDict = buildThemeDict(themes.dracula, normalizedLanguage);

  return (
    <div className="group relative my-6 overflow-hidden rounded-xl border border-border/50 bg-card shadow-md transition-all duration-300 hover:shadow-lg">
      {/* Header with terminal-like appearance */}
      <div className="flex h-12 items-center justify-between border-b border-border/30 bg-card px-4 backdrop-blur-sm">
        <div className="flex items-center gap-3">
          {terminal && (
            <div className="flex items-center gap-1.5" aria-hidden="true">
              <div className="h-3 w-3 rounded-full bg-red-500/80"></div>
              <div className="h-3 w-3 rounded-full bg-yellow-500/80"></div>
              <div className="h-3 w-3 rounded-full bg-green-500/80"></div>
            </div>
          )}
          <div className="flex items-center gap-2">
            {terminal ? (
              <Terminal className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            ) : (
              <Cpu className="h-4 w-4 text-muted-foreground" aria-hidden="true" />
            )}
            <span className="inline-flex h-6 items-center rounded-md bg-muted px-2 text-[10px] font-medium uppercase tracking-wider text-muted-foreground">
              {language}
            </span>
            {filename && (
              <span className="text-xs font-mono text-muted-foreground">
                {filename}
              </span>
            )}
          </div>
        </div>
        <CopyCodeButton code={trimmedCode} />
      </div>

      {/* Code content */}
      <div className="relative">
        {/* Subtle scanline effect for hacker aesthetic */}
        <div className="absolute inset-0 bg-gradient-to-b from-transparent via-transparent to-background/5 pointer-events-none"></div>

        <pre
          className="code-block m-0 max-h-[520px] overflow-auto p-4 text-xs leading-relaxed font-mono"
          dir="ltr"
        >
          {tokens.map((line, i) => {
            const lineNumber = i + 1;
            const isHighlighted = highlightedLines.includes(lineNumber);
            return (
              <div
                key={i}
                className={`flex gap-4 transition-colors duration-200 ${
                  isHighlighted
                    ? "bg-blue-500/20 dark:bg-purple-500/20"
                    : "bg-transparent"
                }`}
              >
                {showLineNumbers && (
                  <span className="select-none text-right text-[10px] w-6 text-gray-400 dark:text-gray-500">
                    {lineNumber}
                  </span>
                )}
                <span className="flex-1">
                  {line.map((token, key) => {
                    const className = tokenClassName(token, lightDict, darkDict);
                    return (
                      <span key={key} className={className}>
                        {token.content}
                      </span>
                    );
                  })}
                </span>
              </div>
            );
          })}
        </pre>
      </div>

      {/* Subtle terminal-like footer */}
      {terminal && (
        <div className="flex items-center h-6 bg-card border-t border-border/30 px-4">
          <div className="flex items-center gap-1.5">
            <span className="text-xs text-muted-foreground">$</span>
            <span className="h-3 w-1.5 bg-foreground animate-pulse"></span>
          </div>
        </div>
      )}
    </div>
  );
}
