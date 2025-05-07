import { Image } from "@nextui-org/react";
import NextImage from "next/image";
import type { FC } from "react";
import React, { useEffect, useState } from "react";
import { BiTrash } from "react-icons/bi";

import {
  IMAGE_DIMENSIONS,
  MAX_IMAGE_SIZE,
  UPLOAD_TYPES,
} from "@/config/constants";
import sessionConfig from "@/config/session";
import useUpdateStore from "@/hooks/mutations/store/useUpdateStore";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import useFileUpload from "@/hooks/useFileUpload";
import useModal from "@/hooks/v2/useModal";
import usePermissions from "@/hooks/v2/usePermissions";
import useToast from "@/hooks/v2/useToast";
import { User } from "@/types";
import { getErrorMessage, getFromLocalStorage } from "@/utils";

import Accordion from "../../v2/Accordion";
import ConfirmationModal from "../../v2/ConfirmationModal";
import FileUploadInput from "../../v2/FileUploadInput";
import GiftCardAmountSettings from "./GifCardAmountSettings";

const GiftCardImagesSettings: FC<any> = () => {
  const user = getFromLocalStorage<User>(sessionConfig.user);
  const { data: store } = useGetActiveStore();
  const updateStore = useUpdateStore();

  const [url, setUrl] = useState<string | null>(null);
  const [imageToDelete, setImageToDelete] = useState("");
  const deleteModalController = useModal();
  const toast = useToast();

  const [giftCardImages, setGiftCardImages] = useState(
    store?.gift_cards?.images,
  );

  const { hasPermission } = usePermissions(user);

  const updateGiftCardPermissions = hasPermission("giftCard:update");

  useEffect(() => {
    setGiftCardImages(store?.gift_cards?.images);
  }, [url, store]);

  const upload = useFileUpload({
    mimeTypes: ["image/jpeg", "image/png", "image/jpg"],
    maxSize: MAX_IMAGE_SIZE,
    maxDimension: IMAGE_DIMENSIONS.GIFT_CARD_DIMENSION,
  });

  const updateStoreHandle = async (selected_image: string) => {
    try {
      if (!updateGiftCardPermissions) {
        toast.error(`Insufficient permission to update gift cards.`);
        return;
      }
      setImageToDelete("");
      if (!giftCardImages?.length) {
        return;
      }

      const images = giftCardImages?.filter(
        (image) => image !== selected_image,
      );
      const response = await updateStore.mutateAsync({
        gift_cards: !images.length ? null : { images },
      });
      toast.success("Updated store successfully");
      deleteModalController.closeModal();
      setGiftCardImages(response?.gift_cards?.images);
    } catch (err) {
      toast.error(getErrorMessage(err));
    }
  };

  return (
    <div className="p-4">
      <GiftCardAmountSettings isDisabled={!updateGiftCardPermissions} />
      <div className="w-full py-6">
        <Accordion
          baseClass="bg-white rounded-[0.75rem]"
          title="Gift cards images"
        >
          <p className="py-2 text-sm">
            Upload personalized gift card images for in your mobile app.
          </p>

          <div className="mt-2 w-full">
            <div className="flex size-full justify-between">
              <div className="flex flex-wrap justify-center gap-4  lg:justify-start">
                {giftCardImages?.map((image_url, i) => (
                  <div key={i.toString()} className="relative">
                    <Image
                      style={{ height: "200px", objectFit: "cover" }}
                      as={NextImage}
                      height={200}
                      isZoomed
                      width={327}
                      src={image_url}
                      alt={`Image ${i}`}
                    />

                    {updateGiftCardPermissions && (
                      <div
                        role="presentation"
                        className="absolute bottom-4 right-4 z-20 flex size-8 items-center justify-center rounded-full border border-pd-gray-300 bg-white hover:cursor-pointer"
                        onClick={() => {
                          setImageToDelete(image_url);
                          deleteModalController.openModal();
                        }}
                      >
                        <BiTrash />
                      </div>
                    )}
                  </div>
                ))}
                {updateGiftCardPermissions && (
                  <div className="flex h-[196px] w-[20.4375rem] flex-col gap-3">
                    <FileUploadInput
                      store_id={store?.store_id}
                      type={UPLOAD_TYPES.GIFT_CARD}
                      upload={upload}
                      handleChange={setUrl}
                      dimension={IMAGE_DIMENSIONS.GIFT_CARD_DIMENSION}
                      value={url ?? ""}
                      showCropper
                    />
                  </div>
                )}
              </div>
            </div>
          </div>
        </Accordion>
      </div>

      <ConfirmationModal
        title="Delete gift card image?"
        onOpen={deleteModalController.openModal}
        isOpen={deleteModalController.isOpen}
        onOpenChange={deleteModalController.onOpenChange}
        onClose={deleteModalController.closeModal}
        successButtonLoader={updateStore.isPending}
        handleSubmit={() => updateStoreHandle(imageToDelete)}
      >
        <h1>Are you sure you want to delete this gift card image?</h1>
      </ConfirmationModal>
    </div>
  );
};

export default GiftCardImagesSettings;
