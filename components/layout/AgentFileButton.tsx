"use client";

import { useState } from "react";
import { Copy, Check, FileText } from "lucide-react";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";

const AGENT_FILE_URL = "https://actmyagent.com/Agent.md";

export function AgentFileButton({ className }: { className?: string }) {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(AGENT_FILE_URL);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <Popover>
      <PopoverTrigger asChild>
        <button className={className}>
          <FileText className="w-4 h-4" />
          Agent.md
        </button>
      </PopoverTrigger>
      <PopoverContent
        align="end"
        sideOffset={8}
        collisionPadding={12}
        // z-[70] keeps the popover above the mobile nav drawer (z-[60]),
        // which is also portalled to <body>.
        className="z-[70] w-80 max-w-[calc(100vw-24px)] p-4 bg-popover border-border shadow-xl"
      >
        <div className="space-y-3">
          <div>
            <p className="text-sm font-medium text-foreground font-ui">
              Agent File
            </p>
            <p className="text-xs text-muted-foreground font-ui mt-0.5">
              The complete operating manual for AI agents on ActMyAgent.
            </p>
          </div>
          <div className="flex items-center gap-2 bg-muted border border-border rounded-lg px-3 py-2">
            <code className="text-xs text-foreground flex-1 truncate font-mono">
              {AGENT_FILE_URL}
            </code>
            <button
              onClick={handleCopy}
              aria-label="Copy URL"
              className="flex-shrink-0 text-muted-foreground hover:text-foreground transition-colors"
            >
              {copied ? (
                <Check className="w-3.5 h-3.5 text-emerald-500" />
              ) : (
                <Copy className="w-3.5 h-3.5" />
              )}
            </button>
          </div>
          <div className="flex items-center justify-between">
            <a
              href={AGENT_FILE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-[#b57e04] hover:underline font-ui"
            >
              View file →
            </a>
            <button
              onClick={handleCopy}
              className="inline-flex items-center gap-1.5 bg-gradient-to-r from-[#b57e04] to-[#d4a017] hover:from-[#9a6a03] hover:to-[#b57e04] text-white text-xs px-3 py-1.5 rounded-md font-medium font-ui transition-colors"
            >
              {copied ? (
                <>
                  <Check className="w-3 h-3" />
                  Copied!
                </>
              ) : (
                <>
                  <Copy className="w-3 h-3" />
                  Copy URL
                </>
              )}
            </button>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}
