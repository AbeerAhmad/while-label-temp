import NextImage from "next/image";
import React, { useEffect, useRef } from "react";

import Button from "@/components/v2/Button";
import { DEFAULT_COLORS } from "@/config/constants";

import RouletteMiddle from "./RouletteMiddle";
import RoulettePointer from "./RoulettePointer";
import RouletteRing from "./RouletteRing";

export interface WheelComponentProps {
  segments: string[];
  primaryColor?: string;
  secondaryColor?: string;
  primaryTextColor?: string;
  secondaryTextColor?: string;
  buttonColor?: string;
  buttonTextColor?: string;
  size?: number;
  fontSize?: string;
  outlineWidth?: number;
  terminology?: string;
  amountSpent?: number;
}

const RoulettePreview = ({
  segments,
  primaryColor = "black",
  secondaryColor = "white",
  primaryTextColor = DEFAULT_COLORS.secondary,
  secondaryTextColor = DEFAULT_COLORS.secondary_text,
  buttonColor = DEFAULT_COLORS.primary,
  buttonTextColor = DEFAULT_COLORS.secondary,
  size = window.innerWidth,
  fontSize = "4em",
  outlineWidth = 10,
  terminology = "Points",
  amountSpent = 0,
}: WheelComponentProps) => {
  const canvasId = useRef(`canvas`);
  const wheelId = useRef(`wheel`);
  const dimension = (size + 20) * 2;
  const angleCurrent = 0;
  let canvasContext: CanvasRenderingContext2D | null = null;
  const centerX = size + 20;
  const centerY = size + 20;
  useEffect(() => {
    wheelInit();
    setTimeout(() => {
      window.scrollTo(0, 1);
    }, 0);
  }, []);

  const wheelInit = () => {
    initCanvas();
    wheelDraw();
  };

  const initCanvas = () => {
    let canvas: HTMLCanvasElement | null = document.getElementById(
      canvasId.current,
    ) as HTMLCanvasElement;

    if (navigator.userAgent.indexOf("MSIE") !== -1) {
      canvas = document.createElement("canvas");
      canvas.setAttribute("width", `${dimension}`);
      canvas.setAttribute("height", `${dimension}`);
      canvas.setAttribute("id", canvasId.current);
      document.getElementById(wheelId.current)?.appendChild(canvas);
    }
    canvasContext = canvas?.getContext("2d");
  };

  const wheelDraw = () => {
    clear();
    drawWheel();
  };

  const drawSegment = (key: number, lastAngle: number, angle: number) => {
    if (!canvasContext) {
      return false;
    }
    const ctx = canvasContext;
    const value = segments[key];
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(centerX, centerY);
    ctx.arc(centerX, centerY, size, lastAngle, angle, false);
    ctx.lineTo(centerX, centerY);
    ctx.closePath();
    ctx.fillStyle = (key + 1) % 2 ? primaryColor : secondaryColor;
    ctx.fill();
    ctx.stroke();
    ctx.save();
    ctx.translate(centerX, centerY);
    ctx.rotate((lastAngle + angle) / 2);
    ctx.fillStyle = (key + 1) % 2 ? primaryTextColor : secondaryTextColor;
    ctx.font = `bold ${fontSize}`;
    ctx.fillText(value.substring(0, 21), size / 2 + 20, 0);
    ctx.restore();
  };

  const drawWheel = () => {
    if (!canvasContext) {
      return false;
    }
    const ctx = canvasContext;
    let lastAngle = angleCurrent;
    const len = segments.length;
    const PI2 = Math.PI * 2;
    ctx.lineWidth = 1;
    ctx.strokeStyle = primaryColor;
    ctx.textBaseline = "middle";
    ctx.textAlign = "center";
    ctx.font = `bold ${fontSize}`;
    for (let i = 1; i <= len; i++) {
      const angle = PI2 * (i / len) + angleCurrent;
      drawSegment(i - 1, lastAngle, angle);
      lastAngle = angle;
    }

    // Draw outer circle
    ctx.beginPath();
    ctx.arc(centerX, centerY, size, 0, PI2, false);
    ctx.closePath();

    ctx.lineWidth = outlineWidth;
    ctx.strokeStyle = primaryColor;
    ctx.stroke();
  };

  const clear = () => {
    if (!canvasContext) {
      return false;
    }
    const ctx = canvasContext;
    ctx.clearRect(0, 0, dimension, dimension);
  };

  return (
    <>
      <div>
        <h1 className="absolute left-20 top-24 max-w-80 text-center text-sm ">
          {`You've just spent $${amountSpent}, which makes you eligible to spin the wheel!`}
        </h1>
        <h1 className="absolute left-[13.5rem] top-[8.5rem] max-w-80 text-center text-sm underline underline-offset-1 ">
          Skip
        </h1>

        <div className="absolute left-14 top-[33.5rem] w-[22rem] max-w-[30rem]">
          <h1 className="w-full text-center text-xl font-bold">
            {`Win Extra ${terminology}`}
          </h1>
        </div>
        <div className="absolute left-[11.4rem] top-[37.5rem] max-w-80 ">
          <Button
            style={{
              backgroundColor: buttonColor,
              color: buttonTextColor,
            }}
            size="lg"
            radius="lg"
          >
            Spin
          </Button>
        </div>
      </div>
      <div id={wheelId.current} className="relative">
        <canvas
          id={canvasId.current}
          className="absolute left-[3.8rem] top-44 "
          width={dimension}
          height={dimension}
          style={{
            pointerEvents: "none",
          }}
        />
      </div>
      <div className="">
        <NextImage
          className="h-[50rem] w-[29rem]"
          src="/iPhone-Frame-15.png"
          alt="phone-frame"
          width={700}
          height={700}
        />
      </div>

      <div className=" z-10">
        <RouletteRing
          width={330}
          height={330}
          className="absolute left-[4.2rem] top-[11.3rem]"
        />
        <RoulettePointer
          width={40}
          height={40}
          className="absolute left-[13.2rem] top-[10.7rem]"
        />
        <RouletteMiddle
          width={100}
          height={100}
          className="absolute left-[11.3rem] top-[18.7rem]"
        />
      </div>
    </>
  );
};
export default RoulettePreview;
