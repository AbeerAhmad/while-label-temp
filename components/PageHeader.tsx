import classNames from "classnames";
import type { FC } from "react";
import React from "react";

const PageHeader: FC<{ content: string; className?: string }> = ({
  content,
  className,
}) => {
  return (
    <h2 className={classNames("font-medium text-xl", className)}>{content}</h2>
  );
};

export default PageHeader;
