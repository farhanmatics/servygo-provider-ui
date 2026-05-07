import type {
  DocumentsSnapshot,
  EarningsSnapshot,
  IssuesSnapshot,
  PortalRole,
} from "@/types/portal";
import type { MockControls } from "@/lib/mock-controls";

export interface ComplianceService {
  getEarningsSnapshot(
    role: PortalRole,
    controls?: MockControls,
  ): Promise<EarningsSnapshot>;
  getDocumentsSnapshot(
    role: PortalRole,
    controls?: MockControls,
  ): Promise<DocumentsSnapshot>;
  getIssuesSnapshot(
    role: PortalRole,
    controls?: MockControls,
  ): Promise<IssuesSnapshot>;
}
