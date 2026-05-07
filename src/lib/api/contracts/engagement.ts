import type { MockControls } from "@/lib/mock-controls";
import type {
  NotificationsSnapshot,
  PerformanceSnapshot,
  PortalRole,
} from "@/types/portal";

export interface EngagementService {
  getNotificationsSnapshot(
    role: PortalRole,
    controls?: MockControls,
  ): Promise<NotificationsSnapshot>;
  getPerformanceSnapshot(
    role: PortalRole,
    controls?: MockControls,
  ): Promise<PerformanceSnapshot>;
}
