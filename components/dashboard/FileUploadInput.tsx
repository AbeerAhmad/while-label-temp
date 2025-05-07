import { useQueryClient } from "@tanstack/react-query";
import classNames from "classnames";
import React, { forwardRef, useEffect, useState } from "react";

import useToast from "@/hooks/v2/useToast";

import { UPLOAD_TYPES } from "../../config/constants";
import sessionConfig from "../../config/session";
import { FileUploadType } from "../../hooks/useFileUpload";
import serverApi from "../../lib/apiInstances/serverApi";
import { truncateText } from "../../utils";
import ProgressBar from "../ProgressBar";

type Props = {
  upload: FileUploadType;
  value?: string;
  store_id?: string;
  handleChange: (img: string) => void;
  type?: string;
  dimension?: { width: number; height: number };
  reward_terminology?: string; // for rewards configuration on mobile app
  setLoading?: React.Dispatch<React.SetStateAction<boolean>>;
  setError?: React.Dispatch<React.SetStateAction<string | null>>;
};

const FileUploadInput = forwardRef<HTMLLabelElement, Props>(
  (
    {
      upload,
      value,
      store_id,
      handleChange,
      type = UPLOAD_TYPES.LOGO,
      reward_terminology,
      dimension,
      setLoading,
      setError,
    },
    ref,
  ) => {
    const [imageLoading, setImageLoading] = useState(false);
    const [imageError, setImageError] = useState<string | null>(null);
    const [loadingProgress, setLoadingProgress] = useState(0);
    const [cacheBuster, setCacheBuster] = useState(Date.now());
    const queryClient = useQueryClient();
    const toast = useToast();

    useEffect(() => {
      setImageError(upload.error);
    }, [upload.error]);

    useEffect(() => {
      // set error on wrapper component if there's a wrapper component
      if (setError) {
        setError(imageError);
      }
    }, [imageError]);

    const uploadImage = async () => {
      if (!store_id) {
        return toast.error("Store ID is required for image upload");
      }

      setLoadingProgress(0);
      setImageError(null);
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
          default:
            break;
        }
        localStorage.setItem(
          sessionConfig.store,
          JSON.stringify(res.data.store),
        );
        queryClient.setQueryData(
          ["store", res.data?.store?.store_id],
          res.data.store,
        );
        setCacheBuster(Date.now());
      } catch (err) {
        setImageError(
          ((err as { [key: string]: any })?.response?.data as string) ??
            "Image upload failed.",
        );
        upload.clear();
      } finally {
        setTimeout(() => {
          setImageLoading(false);
        }, 1000);
      }
    };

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

    return (
      <div
        onDrop={upload.onDrop}
        onDragOver={upload.onDragOver}
        className={classNames(
          ` h-24 rounded-lg flex items-center p-4 ${
            !value ? "border-2 bg-pd-gray-20" : " bg-pd-gray-15"
          } border-dashed border-[#0171EA]`,
          {
            "border-pd-danger-500": imageError,
          },
        )}
      >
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
        ) : (
          <>
            {value ? (
              <img
                src={`${value}?t=${cacheBuster}`}
                alt={type}
                width={64}
                height={64}
                className="mr-3 rounded-lg object-cover"
              />
            ) : null}
            <label
              ref={ref}
              htmlFor={type}
              className="mb-1 flex size-full cursor-pointer flex-col items-center justify-center text-sm"
            >
              {imageError ? (
                <p className="text-pd-danger-500">
                  {imageError}
                  <span className="text-pd-blue-500">Change</span>
                </p>
              ) : value ? (
                <p>
                  {truncateText(upload.file?.name || value, 30)}{" "}
                  <span className="text-pd-blue-500">Change</span>
                </p>
              ) : (
                <>
                  <p className="mb-1">
                    Drag your file here{" "}
                    <span className="text-pd-blue-500">Browse</span>
                  </p>
                  <p className="text-xs font-light">
                    Max 1.5mb JPG, PNG, SVG{" "}
                    {dimension
                      ? `${dimension.width}x${dimension.height}px`
                      : "500x500px"}
                  </p>
                </>
              )}
              <input
                type="file"
                id={type}
                className="hidden"
                accept=".jpeg, .png, .jpg"
                onChange={upload.onChange}
              />
            </label>
          </>
        )}
      </div>
    );
  },
);

FileUploadInput.displayName = "FileUploadInput";

export default FileUploadInput;
