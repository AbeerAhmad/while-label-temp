import {
  Accordion as NextAccordion,
  AccordionItem as NextAccordionItem,
} from "@nextui-org/react";
import React, { FC, ReactNode } from "react";
import { SlArrowDown, SlArrowRight } from "react-icons/sl";

type AccordionProps = {
  baseClass?: string; // The accordion item wrapper.
  headingClass?: string; // The accordion item heading. It contains the indicator and the title.
  triggerClass?: string; // The button that open/close the accordion item.
  titleWrapperClass?: string; // The wrapper of the title and subtitle.
  titleClass?: string; // The accordion item title.
  subtitleClass?: string; // The accordion item subtitle.
  startContentClass?: string; // The content before the accordion item.
  indicatorClass?: string; // The element that indicates the open/close state of the accordion item.
  contentClass?: string; // The accordion item content.
  variant?: "bordered" | "light" | "shadow" | "splitted" | undefined;
  className?: string;
  startContent?: any;
  children?: ReactNode | string;
  key?: string;
  title: ReactNode | string;
  onSelectionChange?: (keys: "all" | Set<React.Key>) => any;
  textValue?: string;
  showOpenAccordion?: boolean;
  indicatorColor?: string;
  indicatorSize?: number;
};

const Accordion: FC<AccordionProps> = ({
  variant = "bordered",
  className = "border-1 border-pd-gray-300 !px-0",
  baseClass = "",
  headingClass = "px-4",
  triggerClass = "py-2",
  titleWrapperClass = "",
  titleClass = "text-lg font-medium",
  subtitleClass = "",
  startContentClass = "",
  indicatorClass = "",
  contentClass = "border-t border-pd-gray-300 px-4",
  key = "1",
  showOpenAccordion = true,
  indicatorColor = "#5C5F62",
  indicatorSize = 18,
  startContent,
  children,
  title,
  textValue,
  onSelectionChange,
  ...otherProps
}) => {
  const defaultExpandedKeys = showOpenAccordion ? key : undefined;

  return (
    <NextAccordion
      variant={variant}
      className={` ${className} `}
      defaultExpandedKeys={defaultExpandedKeys}
      onSelectionChange={onSelectionChange}
    >
      <NextAccordionItem
        textValue={textValue}
        title={title}
        className="py-2"
        key={key}
        classNames={{
          base: `${baseClass}`,
          heading: `${headingClass}`,
          trigger: `${triggerClass} `,
          titleWrapper: `${titleWrapperClass} `,
          title: `${titleClass} `,
          subtitle: `${subtitleClass}`,
          startContent: `${startContentClass}`,
          indicator: `${indicatorClass} `,
          content: `${contentClass}`,
        }}
        indicator={({ isOpen }) =>
          isOpen ? (
            <SlArrowRight size={indicatorSize} color={indicatorColor} />
          ) : (
            <SlArrowDown size={indicatorSize} color={indicatorColor} />
          )
        }
        startContent={startContent}
        {...otherProps}
      >
        {children}
      </NextAccordionItem>
    </NextAccordion>
  );
};
export default Accordion;
