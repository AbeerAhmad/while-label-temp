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
import { HiOutlineX } from "react-icons/hi";

import Button from "./Button";

type ModalProps = Omit<DefaultModalProps, "title"> &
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
    successDataCy?: string;
    closeDataCy?: string;
    handleSubmit?: () => void;
    isDisabled?: boolean;
    successButtonLoader?: boolean;
    showDivider?: boolean;
    showSuccessButton?: boolean;
    showOpenButton?: boolean;
    showModalFooter?: boolean;
    showFooterDivider?: boolean;
    isOpenButtonDisabled?: boolean;
    title?: string | undefined | ReactNode;
    additionalFooterChild?: React.ReactNode;
    openButtonCyLabel?: string;
  };

const Modal: FC<ModalProps> = ({
  openButtonLabel = "Open Modal",
  placement = "top-center",
  successButtonLabel = "Save",
  isDisabled = false,
  wrapperClass = "",
  baseClass = "",
  backdropClass = "",
  headerClass = "",
  bodyClass = "",
  footerClass = "",
  closeButtonClass = "",
  showDivider = true,
  showFooterDivider = false,
  showSuccessButton = true,
  showOpenButton = true,
  isOpenButtonDisabled = false,
  showModalFooter = true,
  successDataCy,
  closeDataCy,

  closeButton = (
    <div>
      <HiOutlineX className="size-7 sm:size-6 " />
    </div>
  ),
  children,
  title,
  closeButtonLabel,
  handleSubmit,
  onClose,
  onOpen,
  isOpen,
  onOpenChange,
  successButtonLoader,
  openButtonCyLabel,
  ...otherProps
}) => {
  return (
    <>
      {showOpenButton && (
        <Button
          isDisabled={isOpenButtonDisabled}
          onPress={onOpen}
          data-cy={openButtonCyLabel}
        >
          {openButtonLabel}
        </Button>
      )}
      <NextModal
        isOpen={isOpen}
        onOpenChange={onOpenChange}
        placement={placement}
        closeButton={closeButton}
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
        <ModalContent
          className={`${otherProps.size === "full" ? "max-h-full" : ""}`}
          data-cy="modal"
        >
          <>
            <ModalHeader className="flex flex-col gap-1">{title}</ModalHeader>
            {showDivider && <Divider />}
            <ModalBody>{children}</ModalBody>
            {showModalFooter && (
              <>
                {showFooterDivider && <Divider />}
                <ModalFooter>
                  {otherProps.additionalFooterChild &&
                    otherProps.additionalFooterChild}
                  {closeButtonLabel && (
                    <Button
                      data-cy={closeDataCy}
                      color="default"
                      variant="bordered"
                      onPress={onClose}
                    >
                      {closeButtonLabel}
                    </Button>
                  )}
                  {showSuccessButton && (
                    <Button
                      data-cy={successDataCy}
                      isDisabled={isDisabled}
                      color="primary"
                      isLoading={successButtonLoader}
                      onClick={handleSubmit}
                    >
                      {successButtonLabel}
                    </Button>
                  )}
                </ModalFooter>
              </>
            )}
          </>
        </ModalContent>
      </NextModal>
    </>
  );
};

export default Modal;
