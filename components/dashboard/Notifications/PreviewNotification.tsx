import Image from "next/image";
import React, { FC } from "react";

import Logo from "@/components/v2/Logo";
import Modal from "@/components/v2/Modal";
import { ModalHook } from "@/types/UseModal";

type props = {
  controller: ModalHook<{
    title: string;
    body: string;
  }>;
};

const PreviewNotification: FC<props> = ({ controller }) => {
  return (
    <Modal
      onOpen={controller.openModal}
      isOpen={controller.isOpen}
      onOpenChange={controller.onOpenChange}
      onClose={controller.closeModal}
      size="full"
      showDivider={false}
      baseClass="overflow-y-auto"
      showSuccessButton={false}
      showOpenButton={false}
      showModalFooter={false}
    >
      <div className="relative flex flex-col items-center justify-center">
        <div className="relative">
          <Image
            src={"/event-marketing.png"}
            width={350}
            height={350}
            alt="iphone-frame"
            className="object-contain"
          />
          <div className="absolute bottom-[8.7rem] left-[3.4rem]">
            <div className="flex h-16 items-center gap-2">
              <div>
                <Logo height={35} width={35} />
              </div>
              <div className="flex max-h-16 max-w-44 flex-col">
                <h1 className="text-xs font-medium">
                  {controller.modalData?.title}
                </h1>
                <p className="text-[0.6rem]">{controller.modalData?.body}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </Modal>
  );
};

export default PreviewNotification;
