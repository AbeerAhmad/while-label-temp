import { Slider } from "@nextui-org/react";
import React, { useEffect, useState } from "react";
import Cropper from "react-easy-crop";
import { FaRegImage } from "react-icons/fa6";

import Modal from "@/components/v2/Modal";
import useModal from "@/hooks/v2/useModal";

interface Props {
  imgSrc: string;
  aspect: number;
  onSuccess: (file: File) => void;
  maxWidth: number;
  maxHeight: number;
}
type Point = {
  x: number;
  y: number;
};
type Area = {
  width: number;
  height: number;
  x: number;
  y: number;
};

export default function Imagecrop({
  imgSrc,
  aspect,
  onSuccess,
  maxWidth,
  maxHeight,
}: Props) {
  const imageCrop = useModal();
  const [crop, setCrop] = useState<Point>({ x: 0, y: 0 });
  const [zoom, setZoom] = useState(1);
  const [image, setImage] = useState<HTMLImageElement | string>(imgSrc);
  const [croppedAreaPixels, setCroppedAreaPixels] = useState<Area | null>(null);
  const onCropComplete = (_: Area, croppedAreaPixels: Area) => {
    setCroppedAreaPixels(croppedAreaPixels);
  };

  useEffect(() => {
    if (imgSrc) {
      setImage(imgSrc);
      imageCrop.openModal();
    }
  }, [imgSrc]);
  const handleSubmit = async () => {
    const croppedImage = await getCroppedImg(
      image as string,
      croppedAreaPixels as Area,
    );
    const blob = await canvasToBlob(croppedImage);
    const file = new File([blob], "cropped-image.jpg", { type: "image/jpg" });
    onSuccess(file);
    imageCrop.closeModal();
  };
  const getCroppedImg = async (src: string, croppedAreaPixels: Area) => {
    const image = new Image();
    image.src = src;

    return new Promise<HTMLCanvasElement>((resolve) => {
      image.onload = () => {
        const canvas = document.createElement("canvas");
        // Calculate the aspect ratio
        const scale = Math.min(
          maxWidth / croppedAreaPixels.width,
          maxHeight / croppedAreaPixels.height,
        );

        const scaledWidth = croppedAreaPixels.width * scale;
        const scaledHeight = croppedAreaPixels.height * scale;

        canvas.width = scaledWidth;
        canvas.height = scaledHeight;

        const ctx = canvas.getContext("2d")!;
        ctx.drawImage(
          image,
          croppedAreaPixels.x,
          croppedAreaPixels.y,
          croppedAreaPixels.width,
          croppedAreaPixels.height,
          0,
          0,
          scaledWidth,
          scaledHeight,
        );

        resolve(canvas);
      };
    });
  };

  const canvasToBlob = (canvas: HTMLCanvasElement) => {
    return new Promise<Blob>((resolve) => {
      canvas?.toBlob((blob: Blob | null) => {
        if (blob) {
          resolve(blob);
        }
      }, "image/jpeg");
    });
  };
  return (
    <div className="App">
      <Modal
        isOpen={imageCrop.isOpen}
        onClose={imageCrop.closeModal}
        onOpenChange={imageCrop.onOpenChange}
        onOpen={imageCrop.openModal}
        title="Resize image"
        placement="top"
        size="2xl"
        showModalFooter={true}
        showOpenButton={false}
        handleSubmit={handleSubmit}
        closeButtonLabel={"Cancel"}
      >
        <div className="relative mt-4 h-[440px] w-full rounded-lg">
          <div className="h-[100px] w-full ">
            <Cropper
              image={image as string}
              crop={crop}
              zoom={zoom}
              aspect={aspect}
              onCropChange={setCrop}
              onCropComplete={onCropComplete}
              onZoomChange={setZoom}
            />
          </div>
        </div>
        <div className="flex w-full items-center justify-between">
          <FaRegImage size={20} color="#5C5F62" />
          <div className="mx-4 flex flex-1">
            <Slider
              size="sm"
              step={0.01}
              maxValue={3}
              minValue={1}
              aria-label="Temperature"
              defaultValue={1.4}
              onChange={(val) => {
                setZoom(val as number);
              }}
              className="w-full"
            />
          </div>
          <FaRegImage size={30} color="#5C5F62" />
        </div>
      </Modal>
    </div>
  );
}
