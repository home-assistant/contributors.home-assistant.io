// The choices of the picker on /marketplace/build-with-an-agent/. Each one
// adds its `line` to the "What I want to build" line of the prompt. "Not
// sure" has none: the prompt then leaves that line out, which is also the
// prompt the page shows without script.
//
// Used by src/components/docs/AgentPrompt.astro, and by its Markdown
// version in src/lib/markdown-export.ts.

export interface AgentPromptChoice {
  id: string;
  label: string;
  detail: string;
  line?: string;
}

export const AGENT_PROMPT_CHOICES: AgentPromptChoice[] = [
  {
    id: "dashboard",
    label: "Something for my dashboards",
    detail: "A custom card, card feature, badge, or a whole dashboard generated from code (a dashboard strategy).",
    line: "something for my dashboards",
  },
  {
    id: "integration",
    label: "Support for a device or service",
    detail: "A custom integration, written in Python. It can bring its own cards too.",
    line: "support for a device or service",
  },
  {
    id: "theme",
    label: "A new look",
    detail: "A theme: colors, fonts, and sizes, in light and dark mode.",
    line: "a theme",
  },
  {
    id: "automation",
    label: "Reusable automation pieces",
    detail: "A blueprint, or template macros other people import.",
    line: "a blueprint or template macros",
  },
  {
    id: "unsure",
    label: "Not sure",
    detail: "Describe your idea, and the agent works out what fits.",
  },
];

/**
 * The "What I want to build" line for the lines of the picked choices, in
 * the order of the picker, or undefined when there is nothing to say.
 * Items are separated by commas, with "and" before the last, as in
 * "something for my dashboards, and support for a device or service": the
 * comma keeps items that have an "or" of their own apart.
 */
export function buildLine(lines: string[]): string | undefined {
  if (lines.length === 0) {
    return undefined;
  }

  const items = lines.length === 1 ? lines[0] : `${lines.slice(0, -1).join(", ")}, and ${lines.at(-1)}`;
  return `What I want to build: ${items}.`;
}
