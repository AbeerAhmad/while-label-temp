import { Image } from "@nextui-org/react";
import { useQueryClient } from "@tanstack/react-query";
import classNames from "classnames";
import NextImage from "next/image";
import React, { forwardRef, useEffect, useState } from "react";

import { Store } from "@/types";
import { getStoreWithSubscriptionStatus } from "@/utils";

import { UPLOAD_TYPES } from "../../config/constants";
import sessionConfig from "../../config/session";
import { FileUploadType } from "../../hooks/useFileUpload";
import useToast from "../../hooks/v2/useToast";
import serverApi from "../../lib/apiInstances/serverApi";
import ProgressBar from "../ProgressBar";
import Imagecrop from "./imagecrop";

type Props = {
  upload: FileUploadType;
  value?: string;
  store_id?: string;
  showChangeImage?: boolean;
  handleChange: (img: string) => void;
  type?: string;
  dimension?: { width: number; height: number };
  reward_terminology?: string; // for rewards configuration on mobile app
  setLoading?: React.Dispatch<React.SetStateAction<boolean>>;
  setError?: React.Dispatch<React.SetStateAction<string | null>>;
  isDisabled?: boolean;
  changeBtnText?: string;
  showCropper?: boolean;
  showImageRestrictions?: boolean;
  horizantalView?: boolean;
};

const FileUploadInput = forwardRef<HTMLLabelElement, Props>(
  (
    {
      upload,
      value,
      store_id,
      showChangeImage = false,
      handleChange,
      type = UPLOAD_TYPES.LOGO,
      reward_terminology,
      dimension,
      setLoading,
      setError,
      isDisabled = false,
      changeBtnText = "Change",
      showCropper = false,
      showImageRestrictions = true,
      horizantalView = false,
    },
    ref,
  ) => {
    const [imageLoading, setImageLoading] = useState(false);
    const [imageError, setImageError] = useState<string | null>(null);
    const [loadingProgress, setLoadingProgress] = useState(0);
    const [cacheBuster, setCacheBuster] = useState(Date.now());
    const [fileName, setFileName] = useState("");
    const [src, setSrc] = useState("");
    const toast = useToast();
    const queryClient = useQueryClient();

    useEffect(() => {
      setImageError(upload.error);
    }, [upload.error]);

    useEffect(() => {
      if (setError) {
        setError(imageError);
      }
    }, [imageError]);

    const uploadImage = async () => {
      if (isDisabled) {
        toast.error("Insufficient permission to upload image");
        return;
      }
      if (!store_id) {
        return toast.error("Store ID is required for image upload");
      }
      setLoadingProgress(0);
      setImageError(null);
      setFileName("");
      try {
        setImageLoading(true);
        const formData = new FormData();
        formData.append("photo", upload.file as File);
        const params: { [key: string]: any } = {};
        if (type) {
          params.type = type;
        }

        if (reward_terminology) {
          params.reward_terminology = reward_terminology;
        }

        const res = await serverApi.put(
          `/stores/${store_id}/upload`,
          formData,
          {
            headers: {
              "Content-Type": "multipart/form-data",
            },
            params,
            onUploadProgress: (progressEvent) => {
              const { loaded, total = 0 } = progressEvent;
              const percent = Math.floor((loaded * 100) / total);
              if (percent <= 100) {
                setLoadingProgress(percent);
              }
            },
          },
        );
        const logoUrl = res.data.store?.logo_url;
        const splashScreenImageUrl = res.data.store?.splash_screen_image_url;
        const giftCardImages = res.data.store?.gift_cards?.images;
        const creditCardImages = res.data.store?.credit_card?.images;
        const rewardIcon = res.data.store?.rewards?.icon;
        const appIconUrl = res.data.store?.app_icon_url;
        const image_background =
          res?.data?.store?.theme?.components?.hero_background?.back_image;
        const customVerticalImage = res.data.url;
        switch (type) {
          case UPLOAD_TYPES.LOGO:
            handleChange(String(logoUrl));
            break;
          case UPLOAD_TYPES.SPLASH_SCREEN:
            handleChange(String(splashScreenImageUrl));
            break;
          case UPLOAD_TYPES.APP_ICON:
            handleChange(String(appIconUrl));
            break;
          case UPLOAD_TYPES.GIFT_CARD:
            handleChange(String(giftCardImages?.[giftCardImages.length - 1]));
            break;
          case UPLOAD_TYPES.CREDIT_CARD:
            handleChange(
              String(creditCardImages?.[creditCardImages.length - 1].url),
            );
            break;
          case UPLOAD_TYPES.REWARDS_ICON:
            handleChange(String(rewardIcon));
            break;
          case UPLOAD_TYPES.CUSTOM_VERTICAL:
            handleChange(String(customVerticalImage));
            break;
          case UPLOAD_TYPES.IMAGE_BACKGROUND:
            handleChange(String(image_background));
            break;
          case UPLOAD_TYPES.BANNER_IMAGE:
            handleChange(String(customVerticalImage));
            break;
          case UPLOAD_TYPES.POST_IMAGE:
            handleChange(String(customVerticalImage));
            break;
          default:
            break;
        }
        localStorage.setItem(
          sessionConfig.store,
          JSON.stringify(res.data.store),
        );
        const storeId = res.data.store?.store_id;
        queryClient.setQueryData(
          ["store", storeId],
          await getStoreWithSubscriptionStatus(res.data.store as Store),
        );
        setCacheBuster(Date.now());
      } catch (err) {
        setImageError(
          ((err as { [key: string]: any })?.response?.data as string) ??
            "Image upload failed.",
        );
      } finally {
        setFileName(upload?.file?.name || "");
        upload.clear();
        setTimeout(() => {
          setImageLoading(false);
        }, 1000);
      }
    };

    useEffect(() => {
      upload.clear();
    }, []);

    useEffect(() => {
      if (upload.file && !imageLoading) {
        void (async () => {
          await uploadImage();
        })();
      }
    }, [upload.file, imageError]);

    useEffect(() => {
      if (setLoading) {
        setLoading(imageLoading);
      }
    }, [imageLoading]);
    const aspectRatio = dimension
      ? dimension?.width / dimension?.height
      : 430 / 932;
    return (
      <div
        onDrop={upload.onDrop}
        onDragOver={upload.onDragOver}
        className={classNames(
          `   rounded-[0.75rem] flex flex-col lg:flex-row items-center  ${"border-2 bg-white"}  border-[#BABFC3]`,
          {
            "h-[12rem] justify-center border-dashed p-1": !horizantalView,
            "p-[10px]": horizantalView,
            "border-[#FD5749] bg-[#FFF4F4]": imageError,
          },
        )}
      >
        {showCropper && (
          <Imagecrop
            imgSrc={src}
            maxWidth={dimension?.width || 430}
            maxHeight={dimension?.height || 932}
            aspect={aspectRatio}
            onSuccess={(file) => {
              upload.selectFile(file);
              setSrc("");
            }}
          />
        )}

        {imageLoading ? (
          <div className="w-full text-center">
            <div className="inline-block w-3/4 max-w-[450px]">
              <ProgressBar
                bgcolor="#0171EA"
                completed={loadingProgress}
                showText
              />
            </div>
          </div>
        ) : value && showChangeImage && !imageError ? (
          <div
            className={classNames("flex h-full items-center justify-center", {
              "flex-col ": !horizantalView,
              "gap-2 ": horizantalView,
            })}
          >
            <div
              className={classNames({
                "rounded-lg border border-pd-gray-300 p-2": !horizantalView,
              })}
            >
              <Image
                as={NextImage}
                src={`${value}?t=${cacheBuster}`}
                alt={type}
                width={horizantalView ? 50 : 100}
                height={50}
                isZoomed
                className="max-h-[6.25rem] rounded-lg object-cover "
              />
            </div>
            {horizantalView && fileName && (
              <p className="text-[12px] font-normal text-[#6D7175]">
                {fileName}
              </p>
            )}
            <div>
              <label
                ref={ref}
                htmlFor={type}
                className="mb-2 flex size-full cursor-pointer flex-col items-center justify-center text-sm"
              >
                {imageError ? (
                  <p className="text-center text-pd-danger-500">
                    {imageError}
                    <span className="text-pd-blue-500">{changeBtnText}</span>
                  </p>
                ) : (
                  <p className="bg-[#E5EFFD mt-2 bg-[#E5EFFD] p-1 text-center font-semibold text-[#1F5199]">
                    {changeBtnText}
                  </p>
                )}
                {!isDisabled && (
                  <input
                    type="file"
                    id={type}
                    className="absolute hidden"
                    accept=".jpeg, .png, .jpg"
                    onChange={(e) => {
                      if (showCropper) {
                        if (e.target.files && e.target.files.length > 0) {
                          const reader = new FileReader();
                          reader.addEventListener("load", () =>
                            setSrc(reader.result?.toString() || ""),
                          );
                          reader.readAsDataURL(e.target.files[0]);
                        }
                      } else {
                        upload.onChange(e);
                      }
                    }}
                  />
                )}
              </label>
            </div>
          </div>
        ) : (
          <>
            <label
              ref={ref}
              htmlFor={type}
              className={`mb-1 flex size-full cursor-pointer flex-col ${
                showImageRestrictions ? "justify-center" : "justify-end"
              }  items-center p-4 text-sm`}
            >
              <>
                <p className="mb-1 bg-[#E5EFFD] p-1 font-medium text-[#1F5199]">
                  Add file
                </p>
                {showImageRestrictions && (
                  <p className="text-xs font-[400] text-[#6D7175]">
                    Accepts 1.5mb JPG, PNG, SVG{" "}
                    {dimension
                      ? `${dimension.width}x${dimension.height}px`
                      : "500x500px"}
                  </p>
                )}
                {imageError && (
                  <p className="max-w-[stretch] text-ellipsis break-words font-medium text-pd-danger-500">
                    {imageError}
                  </p>
                )}
              </>

              {!isDisabled && (
                <input
                  type="file"
                  id={type}
                  className="absolute hidden"
                  accept=".jpeg, .png, .jpg"
                  onChange={(e) => {
                    if (showCropper) {
                      if (e.target.files && e.target.files.length > 0) {
                        const reader = new FileReader();
                        reader.addEventListener("load", () =>
                          setSrc(reader.result?.toString() || ""),
                        );
                        reader.readAsDataURL(e.target.files[0]);
                      }
                    } else {
                      upload.onChange(e);
                    }
                  }}
                />
              )}
            </label>
          </>
        )}
      </div>
    );
  },
);

FileUploadInput.displayName = "FileUploadInput";

export default FileUploadInput;
