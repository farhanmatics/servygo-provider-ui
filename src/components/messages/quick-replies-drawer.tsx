"use client";

import { MessageSquareText } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";

export const MESSAGE_QUICK_REPLIES = [
  "On my way — see you soon.",
  "I've arrived at the property.",
  "Work is complete — please confirm when you can.",
] as const;

type Props = {
  open: boolean;
  onClose: () => void;
  onPick: (text: string) => void;
};

/**
 * Tap-to-send templates (FR-9.8). Opens as a bottom sheet on small screens.
 */
export function QuickRepliesDrawer({ open, onClose, onPick }: Props) {
  return (
    <Modal
      open={open}
      onClose={onClose}
      variant="sheet"
      title="Quick replies"
      description="Send a common update in one tap. You can edit after it lands in the composer in a future build — for now it sends immediately."
    >
      <ul className="flex flex-col gap-2">
        {MESSAGE_QUICK_REPLIES.map((text) => (
          <li key={text}>
            <Button
              variant="subtle"
              full
              className="justify-start text-left font-normal"
              onClick={() => {
                onPick(text);
                onClose();
              }}
            >
              <MessageSquareText className="h-4 w-4 shrink-0 text-mid" />
              <span className="text-[13.5px] leading-snug">{text}</span>
            </Button>
          </li>
        ))}
      </ul>
    </Modal>
  );
}
