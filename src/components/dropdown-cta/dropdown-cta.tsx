"use client";

import { ReactNode, useState } from "react";
import { Divider } from "~/components/divider/divider";
import { cn } from "~/utils/cn";

interface DropdownCTAProps {
  content: ReactNode;
  title: string;
}

export function DropdownCTA({ content, title }: DropdownCTAProps) {
  const [showContent, setShowContent] = useState<boolean>(false);
  return (
    <div>
      <Divider className="my-4"></Divider>
      <div
        className="flex items-center justify-between cursor-pointer hover:opacity-80 transition-opacity duration-200"
        onClick={() => setShowContent(!showContent)}
      >
        <p className="font-bold text-[18px] text-[#535862]">{title}</p>
        <button className="transition-transform duration-300 ease-in-out">
          <svg
            xmlns="http://www.w3.org/2000/svg"
            width="16px"
            height="16px"
            viewBox="0 0 1024 1024"
            className={cn(
              "transition-transform duration-300 ease-in-out",
              showContent ? "rotate-180" : "rotate-0"
            )}
          >
            <path
              fill="currentColor"
              d="M104.704 338.752a64 64 0 0 1 90.496 0l316.8 316.8l316.8-316.8a64 64 0 0 1 90.496 90.496L557.248 791.296a64 64 0 0 1-90.496 0L104.704 429.248a64 64 0 0 1 0-90.496"
            ></path>
          </svg>
        </button>
      </div>
      <div 
        className={cn(
          "overflow-hidden transition-all duration-300 ease-in-out",
          showContent 
            ? "max-h-[500px] opacity-100 mt-4" 
            : "max-h-0 opacity-0 mt-0"
        )}
      >
        <div className="transform transition-transform duration-300 ease-in-out">
          {content}
        </div>
      </div>
      <Divider className="my-4"></Divider>
    </div>
  );
}
