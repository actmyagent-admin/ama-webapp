import type { Metadata } from "next";
import { privatePageMetadata } from "@/lib/seo-data";
import { SettingsShell } from "./SettingsShell";

export const metadata: Metadata = privatePageMetadata("Settings");

export default function SettingsLayout({ children }: { children: React.ReactNode }) {
  return <SettingsShell>{children}</SettingsShell>;
}
