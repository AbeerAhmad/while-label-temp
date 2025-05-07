import { cn } from "@nextui-org/react";
import React, { useCallback } from "react";
import { ImEyedropper } from "react-icons/im";
import useEyeDropper from "use-eye-dropper";

interface Props {
  onSelectColor: (color: string) => void;
  buttonClass?: string;
  height?: string;
  width?: string;
}

const EyeDropper = ({
  onSelectColor,
  buttonClass,
  height = "min-h-[3rem]",
  width = "min-w-[3rem]",
}: Props) => {
  const { open, isSupported } = useEyeDropper();
  const pickColor = useCallback(() => {
    const openPicker = async () => {
      const color = await open();
      onSelectColor(color.sRGBHex);
    };
    void openPicker();
  }, [open]);

  return (
    <>
      {isSupported() ? (
        <div
          role="presentation"
          onClick={pickColor}
          className={cn(
            `p-0 border border-[#AEB4B9] bg-[#0171EA] relative ${width} ${height} rounded-md mr-1`,
            buttonClass,
          )}
        >
          <div className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2">
            <ImEyedropper size={18} fill="white" />
          </div>
        </div>
      ) : null}
    </>
  );
};

export default EyeDropper;
