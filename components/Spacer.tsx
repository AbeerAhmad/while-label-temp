import React from "react";

interface SpacerProps {
  width?: string;
  height: number;
  mdheight?: number;
}

const Spacer: React.FC<SpacerProps> = ({ height, mdheight }) => {
  return (
    <div className="spacerHeight">
      <style>
        {`
        .spacerHeight{
          height: ${height}px;
        }
          @media(min-width:500px) {
            .spacerHeight {
              height: ${mdheight ? mdheight : height}px;
            }
          }
            `}
      </style>
    </div>
  );
};

export default Spacer;
