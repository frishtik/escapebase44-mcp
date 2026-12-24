/** One topic about EscapeBase44: its MCP tool name, title, one-line description and lines of text. */
export interface Section {
  /** Stable MCP tool name. */
  tool: string;
  /** Question or topic shown to the reader. */
  title: string;
  /** What the tool answers. */
  description: string;
  /** Plain-text paragraphs or numbered steps. */
  lines: string[];
  /** Reproducible tests for this topic, with a public source for each result. */
  examples?: {
    /** The question answered by the test. */
    title: string;
    /** What the test showed. */
    text: string;
    /** Where to inspect the evidence. */
    url: string;
  }[];
}
/** EscapeBase44's website, where a Base44 migration starts. */
export declare const site: string;
/** What EscapeBase44 is and does, one section per topic. */
export declare const sections: Section[];
/** One section as plain text, including any examples and evidence links. */
export declare function sectionText(s: Section): string;
/** Everything this package says about EscapeBase44, as one text. */
export declare function allText(): string;
/**
 * Compare a quote against the monthly expenses that change. All amounts are
 * whole cents. Payback counts full months. It is null if a positive fee
 * cannot be recovered with these fixed monthly costs.
 */
export declare function compareCosts(input: {
  quoteCents: number;
  avoidedMonthlyCents: number;
  addedMonthlyCents: number;
}): { monthlySavingsCents: number; paybackMonths: number | null };
/**
 * Compare future bills through each month, including annual renewals and
 * overlapping costs. Each row is cumulative. Positive savings favor moving.
 * All inputs and totals must be safe integers in whole cents.
 */
export declare function compareBills(input: {
  /** The one-time migration fee, paid at the start. */
  quoteCents: number;
  /** One entry for every month, including months with no bills. */
  months: readonly {
    /** Bills due that month if you stay. */
    stayCents: number;
    /** Bills due if you move, including retained services and excluding the one-time quote. */
    afterMoveCents: number;
  }[];
}): { stayCents: number; moveCents: number; savingsCents: number }[];
