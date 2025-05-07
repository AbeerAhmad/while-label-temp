import {
  Divider,
  Modal as NextModal,
  ModalBody,
  ModalContent,
  ModalFooter,
  ModalHeader,
  ModalProps as DefaultModalProps,
  UseDisclosureProps,
} from "@nextui-org/react";
import React, { FC, ReactNode } from "react";

import Button from "./Button";

type ModalProps = DefaultModalProps &
  UseDisclosureProps & {
    wrapperClass?: string; // The wrapper slot of the modal. It wraps the base and the backdrop slots.
    baseClass?: string; // The main slot of the modal content.
    backdropClass?: string; // The backdrop slot, it is displayed behind the modal.
    headerClass?: string; // The header of the modal, it is displayed at the top of the modal.
    bodyClass?: string; //The body of the modal, it is displayed in the middle of the modal.
    footerClass?: string; //The footer of the modal, it is displayed at the bottom of the modal.
    closeButtonClass?: string; // The close button of the modal.
    openButtonLabel?: string;
    successButtonLabel?: string;
    closeButtonLabel?: string;
    handleSubmit: () => void;
    isDisabled?: boolean;
    successButtonLoader?: boolean;
    customTitle?: ReactNode;
    confirmButtonCyLabel?: string;
  };

const ConfirmationModal: FC<ModalProps> = ({
  placement = "top",
  isDisabled = false,
  wrapperClass = "",
  baseClass = "",
  size = "xl",
  backdropClass = "",
  headerClass = "",
  bodyClass = "",
  footerClass = "",
  closeButtonClass = "",
  children,
  title,
  handleSubmit,
  onClose,
  isOpen,
  onOpenChange,
  successButtonLoader,
  closeButtonLabel = "Cancel",
  successButtonLabel = "Yes",
  customTitle,
  confirmButtonCyLabel,
  ...otherProps
}) => {
  return (
    <>
      <NextModal
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        placement={placement}
        size={size}
        classNames={{
          wrapper: `${wrapperClass}`,
          base: `${baseClass}`,
          backdrop: `${backdropClass}`,
          header: `${headerClass}`,
          body: `${bodyClass}`,
          footer: `${footerClass}`,
          closeButton: `${closeButtonClass}`,
        }}
        {...otherProps}
      >
        <ModalContent data-cy="confirm_modal">
          <>
            <ModalHeader className="flex flex-col gap-1">
              {customTitle ? customTitle : title}
            </ModalHeader>
            <Divider />
            <ModalBody>{children}</ModalBody>
            <Divider />
            <ModalFooter>
              <Button color="default" variant="bordered" onPress={onClose}>
                {closeButtonLabel}
              </Button>
              <Button
                isDisabled={isDisabled}
                color="primary"
                isLoading={successButtonLoader}
                onClick={handleSubmit}
                data-cy={confirmButtonCyLabel}
              >
                {successButtonLabel}
              </Button>
            </ModalFooter>
          </>
        </ModalContent>
      </NextModal>
    </>
  );
};

export default ConfirmationModal;
