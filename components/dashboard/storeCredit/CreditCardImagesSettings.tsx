import { Image } from "@nextui-org/react";
import NextImage from "next/image";
import { useRouter } from "next/router";
import type { FC } from "react";
import React, { useEffect, useState } from "react";
import { BiTrash } from "react-icons/bi";
import { BsStarFill } from "react-icons/bs";

import Button from "@/components/v2/Button";
import useUpdateStore from "@/hooks/mutations/store/useUpdateStore";
import useGetActiveStore from "@/hooks/queries/store/useGetActiveStore";
import useModal from "@/hooks/v2/useModal";

import {
  IMAGE_DIMENSIONS,
  MAX_IMAGE_SIZE,
  UPLOAD_TYPES,
} from "../../../config/constants";
import sessionConfig from "../../../config/session";
import useFileUpload from "../../../hooks/useFileUpload";
import usePermissions from "../../../hooks/v2/usePermissions";
import useToast from "../../../hooks/v2/useToast";
import { User } from "../../../types";
import { getErrorMessage, getFromLocalStorage } from "../../../utils";
import Accordion from "../../v2/Accordion";
import ConfirmationModal from "../../v2/ConfirmationModal";
import FileUploadInput from "../../v2/FileUploadInput";
import Plans from "./Plans";

const CreditCardImagesSettings: FC<any> = () => {
  const router = useRouter();
  const { data: store } = useGetActiveStore();
  const updateStore = useUpdateStore();
  const user = getFromLocalStorage<User>(sessionConfig.user);

  const [url, setUrl] = useState<string | null>(null);
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const deleteModalController = useModal();
  const setDefaultModalController = useModal();
  const toast = useToast();
  const [creditCardImages, setCreditCardImages] = useState(
    store?.credit_card?.images,
  );

  const { hasPermission } = usePermissions(user);

  const createStoreCreditPermissions = hasPermission("storeCredit:create");
  const updateStoreCreditPermissions = hasPermission("storeCredit:update");

  useEffect(() => {
    setCreditCardImages(store?.credit_card?.images);
  }, [url, store]);

  const upload = useFileUpload({
    mimeTypes: ["image/jpeg", "image/png", "image/jpg", "image/svg"],
    maxSize: MAX_IMAGE_SIZE,
    maxDimension: IMAGE_DIMENSIONS.CREDIT_CARD_DIMENSION,
  });

  const deleteImage = () => {
    if (!updateStoreCreditPermissions) {
      toast.error(`Insufficient permission to delete a store credit image`);
      return;
    }
    setLoading(true);
    try {
      if (!creditCardImages?.length) {
        return;
      }

      const images = creditCardImages?.filter(
        ({ url }) => url !== selectedImage,
      );

      if (creditCardImages.length > 1) {
        const image = creditCardImages?.find(
          (img) => img.url === selectedImage,
        );
        if (image?.default) {
          images?.splice(0, 1, { url: images[0].url, default: true });
        }
      }
      updateStore.mutate(
        {
          credit_card: !images.length ? null : { images },
        },
        {
          onSuccess: (data) => {
            setCreditCardImages(data?.credit_card?.images);
            setSelectedImage(null);
            toast.success("Card image deleted");
            deleteModalController.closeModal();
          },
          onSettled: () => {
            setLoading(false);
          },
        },
      );
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  const setDefault = () => {
    if (!updateStoreCreditPermissions) {
      toast.error(`Insufficient permission to update a store credit image`);
      return;
    }
    setLoading(true);
    try {
      const image = creditCardImages?.find((img) => img.url === selectedImage);
      if (image?.default) {
        return;
      }

      const images = creditCardImages?.map((img) => {
        if (img.url === selectedImage) {
          img.default = true;
        } else {
          img.default = false;
        }
        return img;
      });
      updateStore.mutate(
        {
          credit_card: { images },
        },
        {
          onSuccess: (data) => {
            setCreditCardImages(data?.credit_card?.images);
            setSelectedImage(null);
            toast.success("Card image updated");
            setDefaultModalController.closeModal();
          },
          onSettled: () => {
            setLoading(false);
          },
        },
      );
    } catch (error) {
      toast.error(getErrorMessage(error));
    }
  };

  return (
    <div className="p-4">
      <div className="w-full">
        <div className="flex items-center justify-between pb-4">
          <h3 className="text-xl font-medium ">Store Credit</h3>
          <Button
            onClick={() => router.push("store-credit/transactions")}
            size="md"
          >
            View store credit transactions
          </Button>
        </div>
      </div>
      <div>
        <div className="mb-4">
          <Plans />
        </div>
        <Accordion
          baseClass="bg-white rounded-[0.75rem] p-0 m-0"
          title="Card images"
        >
          <div className="flex w-full justify-between rounded-lg  py-2">
            <div>
              <p className="text-base">
                Upload your custom store credit card image
              </p>

              <div className="mt-5 w-full">
                <div className="flex w-full justify-between">
                  <div className="flex flex-wrap justify-center gap-4  lg:justify-start">
                    {creditCardImages?.map(
                      ({ url, default: defaultImage }, i) => (
                        <div
                          key={i.toString()}
                          className="relative h-[196px]  w-[327px]  rounded-[21.73px] bg-cover bg-no-repeat"
                        >
                          <Image
                            style={{ height: "200px", objectFit: "cover" }}
                            height={200}
                            as={NextImage}
                            isZoomed
                            width={327}
                            src={url}
                            alt={`Image ${i}`}
                          />

                          <div className="absolute bottom-2 z-[1000] flex w-full items-center justify-end gap-2 px-[18px]">
                            <div
                              role="presentation"
                              className={`${
                                defaultImage ? "bg-white" : ""
                              } flex h-9 w-11 items-center justify-center rounded border border-white  py-2 hover:cursor-pointer`}
                              onClick={() => {
                                const image = creditCardImages?.find(
                                  (img) => img.url === url,
                                );
                                if (image?.default) {
                                  return;
                                }

                                setSelectedImage(url);
                                setDefaultModalController.openModal();
                              }}
                            >
                              {defaultImage ? (
                                <BsStarFill color="#F87A0D" />
                              ) : (
                                <BsStarFill color="#FFFFFF" />
                              )}
                            </div>
                            <div
                              role="presentation"
                              className="flex h-9 w-11 items-center justify-center rounded border border-pd-gray-300 bg-white hover:cursor-pointer"
                              onClick={() => {
                                setSelectedImage(url);
                                deleteModalController.openModal();
                              }}
                            >
                              <BiTrash />
                            </div>
                          </div>
                        </div>
                      ),
                    )}
                    {(!creditCardImages ||
                      (creditCardImages && creditCardImages?.length < 5)) &&
                      createStoreCreditPermissions && (
                        <div className="flex h-[196px]  w-[327px]  flex-col gap-4 ">
                          <FileUploadInput
                            store_id={store?.store_id}
                            type={UPLOAD_TYPES.CREDIT_CARD}
                            dimension={IMAGE_DIMENSIONS.CREDIT_CARD_DIMENSION}
                            upload={upload}
                            handleChange={setUrl}
                            value={url ?? ""}
                            showCropper
                          />
                        </div>
                      )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </Accordion>
      </div>

      <ConfirmationModal
        title="Delete Image"
        successButtonLoader={loading}
        isDisabled={loading}
        isOpen={deleteModalController.isOpen}
        onClose={deleteModalController.closeModal}
        handleSubmit={deleteImage}
        onOpenChange={deleteModalController.onOpenChange}
      >
        <h1>Are you sure you want to delete this image?</h1>
      </ConfirmationModal>

      <ConfirmationModal
        title="Default Image"
        successButtonLoader={loading}
        isDisabled={loading}
        isOpen={setDefaultModalController.isOpen}
        onClose={setDefaultModalController.closeModal}
        handleSubmit={setDefault}
      >
        <h1>Are you sure you want to set this image as default?</h1>
      </ConfirmationModal>
    </div>
  );
};

export default CreditCardImagesSettings;
