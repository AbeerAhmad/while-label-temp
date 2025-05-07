import { useState } from "react";

import { floatToFractionString } from "@/utils";

import isTransparent from "../utils/imageValidate/isTransparent";

export interface FileUploadType {
  file: File | null;
  error: string | null;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onDrop: (e: React.DragEvent<HTMLElement>) => void;
  onDragOver: (e: React.DragEvent<HTMLElement>) => void;
  clear: () => void;
  selectFile: (file: File) => void;
}

const useFileUpload = (config: {
  mimeTypes: string | string[];
  maxSize: number;
  maxDimension?: { width: number; height: number };
  checkTransparency?: boolean;
  aspectRatio?: number;
}): FileUploadType => {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);

  const validateFile = async (file: File) => {
    if (!config.mimeTypes.includes(file?.type)) {
      setFileError(
        `Unsupported filetype, only ${config.mimeTypes.toString()} are supported.`,
      );
      return false;
    }

    if (config.maxSize && file.size > config.maxSize) {
      setFileError(
        `Max file size of ${(config.maxSize / 100000).toFixed(1)} MB exceeded.`,
      );
      return false;
    }

    if (config.checkTransparency) {
      const transparency = await isTransparent(file);
      if (transparency) {
        setFileError(`Image cannot be transparent`);
        return false;
      }
    }

    if (
      config.maxDimension &&
      config.maxDimension.width &&
      config.maxDimension.height
    ) {
      const { width, height } = config.maxDimension;
      const img = new Image();
      img.src = window.URL.createObjectURL(file);

      return new Promise<boolean>((resolve) => {
        img.onload = () => {
          if (img.width > width || img.height > height) {
            setFileError(
              `Max file dimension of ${width}x${height}px exceeded.`,
            );
            resolve(false);
          } else {
            if (
              config.aspectRatio &&
              config.aspectRatio !== img.width / img.height
            ) {
              const { numerator, denominator } = floatToFractionString(
                config.aspectRatio,
              );
              setFileError(
                `Image aspect ratio should be ${numerator}:${denominator} for example ${
                  300 * numerator
                }*${300 * denominator} or ${400 * numerator}*${
                  400 * denominator
                } `,
              );
              resolve(false);
            }
            resolve(true);
          }
        };
      });
    }

    if (fileError) {
      setFileError(null);
    }

    return true;
  };

  const onChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    if (!e.currentTarget.files) return;

    const file = e.currentTarget.files[0];

    const isValid = await validateFile(file);

    if (isValid) {
      setSelectedFile(file);
    }
  };

  const onDrop = (e: React.DragEvent<HTMLElement>) => {
    e.preventDefault();

    let file: File | null;

    if (e.dataTransfer.items) {
      const [item] = Array.from(e.dataTransfer.items);

      file = item.getAsFile();
    } else {
      const [item] = Array.from(e.dataTransfer.files);

      file = item;
    }

    const isValid = file && validateFile(file);

    if (isValid) setSelectedFile(file as File);
  };

  const onDragOver = (e: React.DragEvent<HTMLElement>) => {
    e.preventDefault();
  };

  const clear = () => {
    setSelectedFile(null);
    setFileError(null);
  };
  const selectFile = async (file: File) => {
    const isValid = await validateFile(file);

    if (isValid) {
      setSelectedFile(file);
    }
  };
  return {
    file: selectedFile,
    error: fileError,
    onChange,
    onDrop,
    onDragOver,
    clear,
    selectFile,
  };
};

export default useFileUpload;
