import {
  Card as NextCard,
  CardBody,
  CardFooter,
  CardHeader,
  CardProps as DefaultProps,
  Divider,
} from "@nextui-org/react";
import React, { ReactNode } from "react";

type CardProps = DefaultProps & {
  baseClass?: string; // The base class for the card component
  bodyClass?: string; // Body class for the card
  footerClass?: string; // Footer class for the card
  headerClass?: string; // Header class for the card
  cardHeader?: ReactNode;
  cardFooter?: ReactNode;
  showCardHeader?: boolean;
  showCardFooter?: boolean;
  ShowFooterDivider?: boolean;
};

const Card: React.FC<CardProps> = ({
  baseClass = "",
  bodyClass = "",
  footerClass = "",
  headerClass = "",
  showCardHeader = true,
  showCardFooter = true,
  ShowFooterDivider = false,
  shadow = "sm",
  radius = "md",
  children,
  cardHeader,
  cardFooter,
  ...otherProps
}) => {
  return (
    <NextCard
      classNames={{
        base: `${baseClass}`,
        body: `${bodyClass}`,
        footer: `${footerClass}`,
        header: `${headerClass}`,
      }}
      shadow={shadow}
      radius={radius}
      {...otherProps}
    >
      {showCardHeader && <CardHeader>{cardHeader}</CardHeader>}
      <CardBody>{children} </CardBody>
      {ShowFooterDivider && <Divider />}
      {showCardFooter && <CardFooter> {cardFooter}</CardFooter>}
    </NextCard>
  );
};

export default Card;
