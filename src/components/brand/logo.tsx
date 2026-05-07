import Image from "next/image";
import { cn } from "@/lib/utils/cn";

/**
 * Wordmark logo. Cormorant italic "Servygo" with a small gold dot — sourced
 * from the shared brand asset set. `tone` swaps between the forest-on-cream
 * and cream-on-forest variants.
 */
export function Logo({
  tone = "forest",
  className,
}: {
  tone?: "forest" | "cream";
  className?: string;
}) {
  const src = tone === "cream" ? "/logos/sm/2.png" : "/logos/sm/1.png";
  return (
    <Image
      src={src}
      alt="Servygo"
      className={cn("h-[35px] w-[150px]", className)}
      width={150}
      height={35}
      priority
      aria-label="Servygo"
    />
  );
}
