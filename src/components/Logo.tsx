import { Link } from "react-router-dom";
import { cn } from "@/lib/utils";

interface LogoProps {
  showText?: boolean;
  size?: "sm" | "md" | "lg";
  className?: string;
  linkTo?: string | null;
}

const sizeClasses = {
  sm: "w-6 h-6",
  md: "w-8 h-8",
  lg: "w-12 h-12",
};

const textSizeClasses = {
  sm: "text-lg",
  md: "text-xl",
  lg: "text-2xl",
};

export function Logo({
  showText = true,
  size = "md",
  className,
  linkTo = "/",
}: LogoProps) {
  const content = (
    <div className={cn("flex items-center gap-2", className)}>
      <img
        src="/logo.svg"
        alt="BitFlux"
        className={sizeClasses[size]}
      />
      {showText && (
        <span
          className={cn(
            "font-bold text-primary",
            textSizeClasses[size]
          )}
        >
          BITFLUX
        </span>
      )}
    </div>
  );

  if (linkTo) {
    return <Link to={linkTo}>{content}</Link>;
  }

  return content;
}
