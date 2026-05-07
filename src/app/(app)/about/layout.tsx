import { HelpShell } from "@/components/help/help-shell";

export default function AboutLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return <HelpShell>{children}</HelpShell>;
}
