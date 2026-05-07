import type {
  JobDetail,
  JobsSnapshot,
  JobStatus,
  PortalRole,
} from "@/types/portal";
import type { MockControls } from "@/lib/mock-controls";

export interface JobsService {
  getJobsSnapshot(role: PortalRole, controls?: MockControls): Promise<JobsSnapshot>;
  getJobById(
    role: PortalRole,
    jobId: string,
    controls?: MockControls,
  ): Promise<JobDetail | null>;
  getStatusLabel(status: JobStatus): string;
}
