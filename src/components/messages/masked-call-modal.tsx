"use client";

import * as React from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { toast } from "@/components/ui/toast";

type Props = {
  open: boolean;
  onClose: () => void;
  phoneMasked: string;
  /** Shown under the title — e.g. job title or "Customer". */
  contextLabel?: string;
};

/**
 * Masked outbound call affordance (FR-7.10 / FR-9.6). Shared by the job
 * cockpit customer card and the full messages workspace.
 */
export function MaskedCallModal({
  open,
  onClose,
  phoneMasked,
  contextLabel,
}: Props) {
  function initiateCall() {
    onClose();
    toast({
      tone: "success",
      title: "Placing masked call",
      description: `${phoneMasked} — you'll be routed through Servygo voice.`,
    });
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Start a masked call?"
      description={
        contextLabel
          ? `Your line will be routed for ${contextLabel}.`
          : `Your line will be routed through ${phoneMasked}.`
      }
      footer={
        <>
          <Button variant="outline" onClick={onClose}>
            Cancel
          </Button>
          <Button variant="primary" onClick={initiateCall}>
            Start call
          </Button>
        </>
      }
    >
      <p className="text-sm text-mid">
        The customer will see a Servygo number, not your personal number.
        Calls may be recorded for safety. The call log appears on your
        performance history.
      </p>
    </Modal>
  );
}
