import { Divider, Image } from "@nextui-org/react";
import getConfig from "next/config";
import React, { FC } from "react";

import Modal from "@/components/v2/Modal";
import { ModalHook } from "@/types/UseModal";
const { PLACEHOLDER_IMG } = getConfig().publicRuntimeConfig;

const LocationListModal: FC<{
  controller: ModalHook<{
    name: string;
    image: string;
    locationNames: (
      | {
          name: string;
          address: string;
        }
      | undefined
    )[];
  }>;
}> = ({ controller }) => {
  return (
    <Modal
      wrapperClass="!w-full"
      showOpenButton={false}
      size="3xl"
      showFooterDivider
      placement="top"
      isOpen={controller.isOpen}
      onOpenChange={controller.onOpenChange}
      onClose={controller.closeModal}
      handleSubmit={controller.closeModal}
      successButtonLabel="Done"
      title={
        <div>
          <div className="flex items-center gap-5">
            {controller.modalData?.image && (
              <Image
                isZoomed
                src={controller.modalData?.image ?? PLACEHOLDER_IMG}
                alt={controller.modalData?.name || ""}
                width={72}
                height={72}
                className="size-[72px] rounded-[16px] object-cover"
              />
            )}
            <div>
              <h2 className="font-medium">Available at these locations</h2>
              <h4 className=" text-[1rem] font-normal text-[#6D7175]">
                {controller.modalData?.name || ""}
              </h4>
            </div>
          </div>
        </div>
      }
    >
      <div className="flex w-full flex-col gap-4 ">
        <div>
          {controller.modalData?.locationNames.map((location, index) => {
            return (
              <div className="w-full" key={index.toString()}>
                <div className="py-1.5">
                  <p className=" font-normal">{location?.name}</p>
                  <p className="text-sm text-[#6D7175]">{location?.address}</p>
                </div>
                {controller.modalData?.locationNames.length - 1 !== index && (
                  <Divider />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </Modal>
  );
};

export default LocationListModal;
