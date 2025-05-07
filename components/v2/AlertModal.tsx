import React, { FC, ReactNode } from "react";

import ConfirmationModal from "@/components/v2/ConfirmationModal";
import { ModalHook } from "@/types/UseModal";

type Props = {
  controller: ModalHook;
  handler: () => void;
  loading: boolean;
  title: ReactNode;
  description: ReactNode;
};

const AlertModal: FC<Props> = ({
  controller,
  handler,
  loading,
  title,
  description,
}) => {
  return (
    <ConfirmationModal
      isOpen={controller?.isOpen}
      onClose={controller?.closeModal}
      size="3xl"
      placement="top"
      onOpenChange={controller.onOpenChange}
      customTitle={title}
      successButtonLoader={loading}
      closeButtonLabel="Cancel"
      handleSubmit={handler}
      successButtonLabel="Yes"
    >
      <p className="py-2">{description}</p>
    </ConfirmationModal>
  );
};

export default AlertModal;
