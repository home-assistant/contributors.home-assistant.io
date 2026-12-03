// The choices of the picker on /marketplace/build-with-an-agent/. People pick
// one, and its `line` becomes the "What I want to build" line of the prompt.
// "Not sure" has none: the prompt then leaves that line out, which is also
// the prompt the page shows without script. An integration with its own card
// is one choice: the integration line says so. Other combinations pick "A mix,
// or something bigger", and the person describes the pieces in their idea.
//
// The order runs from the smallest piece to the biggest, then the two open
// choices, so the picker reads as three pieces you can build on their own,
// then the bigger and open-ended ones.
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
    id: "integration",
    label: "Support for a device or service",
    detail: "A custom integration, written in Python. It can bring its own cards too.",
    line: "support for a device or service (it can come with its own cards)",
  },
  {
    id: "mix",
    label: "A mix, or something bigger",
    detail: "Several of these together, like a set of cards with a matching theme. Describe each piece in your idea.",
    line: "more than one of these pieces, as I describe in my idea",
  },
  {
    id: "unsure",
    label: "Not sure",
    detail: "Describe your idea, and the agent works out what fits.",
  },
];

/**
 * The "What I want to build" line for the line of the picked choice, or
 * undefined for "Not sure", which has none.
 */
export function buildLine(line: string | undefined): string | undefined {
  return line ? `What I want to build: ${line}.` : undefined;
}
