import React from "react";

interface ProgressBar {
  completed: number;
  bgcolor?: string;
  showText?: boolean;
  height?: number;
  floatingLabel?: string;
}

const ProgressBar = (props: ProgressBar) => {
  const {
    bgcolor = "#0171EA",
    completed,
    showText,
    height = 5,
    floatingLabel,
  } = props;

  const containerStyles = {
    height,
    width: "100%",
    backgroundColor: "#E4E5E7",
    borderRadius: 50,
  };

  const fillerStyles = {
    height: "100%",
    width: `${completed}%`,
    backgroundColor: bgcolor,
    borderRadius: "inherit",
    transition: "width 1s ease-in-out",
  };

  return (
    <div className="w-full">
      {showText && (
        <div className="w-full text-center text-[#8F8F8F]">Uploading...</div>
      )}

      <div className="flex h-full items-center">
        <div style={containerStyles}>
          <div
            style={{ ...fillerStyles, textAlign: "right" }}
            className="relative"
          >
            {floatingLabel && (
              <div
                className={`absolute ${
                  completed < 10 ? "left-0.5" : "right-0"
                } top-[-10px] w-fit whitespace-nowrap rounded bg-white px-2 py-1 text-[#202223] shadow-sm`}
              >
                {floatingLabel}
              </div>
            )}
          </div>
        </div>
        {showText && (
          <span className="ml-[10px] p-[5px] text-[#8F8F8F]">{`${completed}%`}</span>
        )}
      </div>
    </div>
  );
};

export default ProgressBar;
