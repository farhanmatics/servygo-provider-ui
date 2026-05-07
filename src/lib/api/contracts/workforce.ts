import type {
  PortalRole,
  ScheduleSnapshot,
  TeamSnapshot,
  WorkerDetail,
} from "@/types/portal";
import type { MockControls } from "@/lib/mock-controls";

export interface WorkforceService {
  getScheduleSnapshot(
    role: PortalRole,
    controls?: MockControls,
  ): Promise<ScheduleSnapshot>;
  getTeamSnapshot(role: PortalRole, controls?: MockControls): Promise<TeamSnapshot>;
  getWorkerById(
    role: PortalRole,
    workerId: string,
    controls?: MockControls,
  ): Promise<WorkerDetail | null>;
}
