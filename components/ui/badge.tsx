import * as React from "react"

interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "outline"
  children: React.ReactNode
}

export function Badge({ variant = "default", className, children, ...props }: BadgeProps) {
  return (
    <div
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${variant === "default"
          ? "bg-[#f6842c] text-white"
          : "border border-gray-300 bg-transparent text-gray-700"
        } ${className}`}
      {...props}
    >
      {children}
    </div>
  )
}