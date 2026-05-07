import type { CommunicationService } from "@/lib/api/contracts/communication";
import {
  applyMockLatency,
  maybeThrowMockError,
  type MockControls,
} from "@/lib/mock-controls";
import type {
  ConversationDetail,
  MessagesSnapshot,
  PortalRole,
} from "@/types/portal";

const conversationsByRole: Record<PortalRole, ConversationDetail[]> = {
  "provider-company": [
    {
      id: "thread-company-1",
      jobId: "job-201",
      participantName: "Prairie Legal Group",
      contextLabel: "Recurring office cleaning",
      statusNote: "Active coordination thread linked to tomorrow's early-morning assignment.",
      composerHint: "Send access, timing, or staffing updates.",
      messages: [
        {
          id: "company-1-msg-1",
          author: "customer",
          text: "Can you confirm the side entrance team arrival by 5:55 AM tomorrow?",
          sentAt: "Today, 5:12 PM",
        },
        {
          id: "company-1-msg-2",
          author: "provider",
          text: "Yes, Ava is assigned and we will confirm final arrival once the opener is en route.",
          sentAt: "Today, 5:19 PM",
        },
      ],
    },
    {
      id: "thread-company-2",
      jobId: "job-202",
      participantName: "Miles Carter",
      contextLabel: "Priority hauling pickup",
      statusNote: "Bid-accepted job where the customer is clarifying bulky-item access.",
      composerHint: "Send ETA updates or crew coordination notes.",
      messages: [
        {
          id: "company-2-msg-1",
          author: "customer",
          text: "The basement couch is tight on the corner. Do you still need two movers?",
          sentAt: "Today, 10:04 AM",
        },
        {
          id: "company-2-msg-2",
          author: "provider",
          text: "Yes, we are keeping the second mover on the job so the pickup stays on time.",
          sentAt: "Today, 10:11 AM",
        },
        {
          id: "company-2-msg-3",
          author: "customer",
          text: "Thanks. I attached a photo of the staircase.",
          sentAt: "Today, 10:13 AM",
          attachments: [{ label: "staircase-photo.jpg", state: "shared" }],
        },
      ],
    },
  ],
  "provider-individual": [
    {
      id: "thread-individual-1",
      jobId: "job-102",
      participantName: "Chloe Bennett",
      contextLabel: "Premium SUV detailing",
      statusNote: "The customer prefers quick arrival updates before the mobile detailing visit.",
      composerHint: "Confirm ETA or share service-ready updates.",
      messages: [
        {
          id: "individual-1-msg-1",
          author: "customer",
          text: "Please message me before you leave for Rosewood so I can open the garage.",
          sentAt: "Today, 11:02 AM",
        },
        {
          id: "individual-1-msg-2",
          author: "provider",
          text: "Will do. I will send a departure note once the wax kit is loaded.",
          sentAt: "Today, 11:08 AM",
        },
      ],
    },
  ],
  worker: [
    {
      id: "thread-worker-1",
      jobId: "job-301",
      participantName: "Riverfront Rentals",
      contextLabel: "Apartment turnover clean",
      statusNote: "Live job thread for access notes and completion timing.",
      composerHint: "Share arrival, progress, and completion updates.",
      messages: [
        {
          id: "worker-1-msg-1",
          author: "customer",
          text: "Please send the final note before 4:00 PM so the leasing team can release the unit.",
          sentAt: "Today, 1:21 PM",
        },
        {
          id: "worker-1-msg-2",
          author: "worker",
          text: "Understood. Kitchen and bath are nearly done, and I will send the final note with after photos.",
          sentAt: "Today, 1:29 PM",
        },
        {
          id: "worker-1-msg-3",
          author: "system",
          text: "Photo-sharing remains mock-driven here but maps directly to the planned real attachment flow.",
          sentAt: "Now",
          attachments: [{ label: "after-photos-preview.zip", state: "preview" }],
        },
      ],
    },
  ],
};

function buildMessagesSnapshot(role: PortalRole): MessagesSnapshot {
  const conversations = conversationsByRole[role].map((item) => ({
    id: item.id,
    jobId: item.jobId,
    participantName: item.participantName,
    contextLabel: item.contextLabel,
    lastMessage: item.messages[item.messages.length - 1]?.text ?? "",
    updatedAt: item.messages[item.messages.length - 1]?.sentAt ?? "Now",
    unread: item.messages[item.messages.length - 1]?.author === "customer",
  }));

  return {
    title: "Customer coordination and job-linked messaging",
    summary:
      "Use one communication workspace for live job coordination, access notes, ETA updates, and proof-sharing context.",
    unreadCount: `${conversations.filter((item) => item.unread).length} unread`,
    escalationNote:
      "This mock chat surface is implementation-ready for real messaging later, while staying honest that transport and delivery are not wired yet.",
    conversations,
    activeConversationId: conversations[0]?.id ?? "",
  };
}

const communicationService: CommunicationService = {
  async getMessagesSnapshot(role, controls) {
    await applyMockLatency(controls);
    maybeThrowMockError(controls, "communication");
    const snapshot = buildMessagesSnapshot(role);

    if (controls?.scenario === "blocked") {
      snapshot.escalationNote =
        "Blocked scenario active: use this state to validate heavier communication, coordination, and response-pressure flows.";
    }

    return snapshot;
  },
  async getConversationDetail(role, conversationId, controls) {
    await applyMockLatency(controls);
    maybeThrowMockError(controls, "communication");
    return (
      structuredClone(conversationsByRole[role]).find(
        (conversation) => conversation.id === conversationId,
      ) ?? null
    );
  },
};

export async function getMessagesSnapshot(
  role: PortalRole,
  controls?: MockControls,
) {
  return communicationService.getMessagesSnapshot(role, controls);
}

export async function getConversationDetail(
  role: PortalRole,
  conversationId: string,
  controls?: MockControls,
) {
  return communicationService.getConversationDetail(role, conversationId, controls);
}
