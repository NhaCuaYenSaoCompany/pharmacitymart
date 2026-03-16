import { cn } from "~/utils/cn";


interface DividerProps {
    className?: string;
}

export function Divider({ className }: DividerProps) {
    return <div className={cn("w-full h-0.5 bg-[#D5D7DA]", className)}></div>
}