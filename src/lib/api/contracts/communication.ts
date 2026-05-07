import type { MockControls } from "@/lib/mock-controls";
import type {
  ConversationDetail,
  MessagesSnapshot,
  PortalRole,
} from "@/types/portal";

export interface CommunicationService {
  getMessagesSnapshot(
    role: PortalRole,
    controls?: MockControls,
  ): Promise<MessagesSnapshot>;
  getConversationDetail(
    role: PortalRole,
    conversationId: string,
    controls?: MockControls,
  ): Promise<ConversationDetail | null>;
}
