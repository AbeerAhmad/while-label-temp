import React from "react";
import { MdKeyboardBackspace } from "react-icons/md";

type Props = {
  className?: string;
  label?: string;
  labelParagraph?: string;
  backButtonAction: () => Promise<boolean>;
};

const BackButton: React.FC<Props> = (props) => {
  const { className, backButtonAction, label, labelParagraph } = props;
  return (
    <div
      role="presentation"
      onClick={backButtonAction}
      className={`flex cursor-pointer flex-col items-start gap-1 px-0 py-2 sm:px-8 ${String(
        className,
      )}`}
    >
      <div className="flex w-full flex-col gap-4 md:flex md:flex-row md:items-center">
        <MdKeyboardBackspace
          fill="#5C5F62"
          className="rounded-lg border border-[#BABFC3] p-1"
          size={40}
        />
        {label && <h1 className="text-lg font-semibold">{label}</h1>}
      </div>
      {labelParagraph && (
        <h1 className="pl-0 text-sm font-light text-pd-gray-550 md:pl-14 md:text-base">
          {labelParagraph}
        </h1>
      )}
    </div>
  );
};

export default BackButton;
