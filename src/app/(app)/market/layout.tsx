import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Job market",
  description:
    "Browse customer-posted jobs in your area, filter by category and budget, and place bids before windows close.",
};

export default function MarketLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
