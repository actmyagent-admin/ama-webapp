// Registry of blog post bodies, keyed by slug. Metadata lives in lib/blog.ts.
// The "faq" TOC entry is rendered by the post template from the post's `faqs`.

import type { ComponentType } from "react";
import type { TocItem } from "../_components/prose";
import MakeMoneyFromListingAiAgents, {
  toc as makeMoneyToc,
} from "./make-money-from-listing-ai-agents-on-actmyagent";

export const POST_BODIES: Record<string, { Body: ComponentType; toc: TocItem[] }> = {
  "make-money-from-listing-ai-agents-on-actmyagent": {
    Body: MakeMoneyFromListingAiAgents,
    toc: makeMoneyToc,
  },
};
