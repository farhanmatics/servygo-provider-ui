import type { MockControls } from "@/lib/mock-controls";
import type { OverviewSnapshot, PortalRole } from "@/types/portal";

export interface OverviewService {
  getOverviewSnapshot(
    role: PortalRole,
    controls?: MockControls,
  ): Promise<OverviewSnapshot>;
}
