import { cn } from "@/lib/utils";

type LogoProps = {
  className?: string;
  iconOnly?: boolean;
};

const Logo = ({ className, iconOnly = false }: LogoProps) => {
  return (
    <div className={cn("flex items-center gap-3", className)}>
      <svg
        width="32"
        height="32"
        viewBox="0 0 32 32"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        className="shrink-0"
      >
        <defs>
          <linearGradient id="gold-gradient" x1="0%" y1="0%" x2="100%" y2="100%">
            <stop offset="0%" stopColor="#FFD700" />
            <stop offset="100%" stopColor="#FFFF00" />
          </linearGradient>
        </defs>
        <path
          d="M4 28C4 18.0589 12.0589 10 22 10"
          stroke="url(#gold-gradient)"
          strokeWidth="4"
          strokeLinecap="round"
        />
        <path
          d="M10 28C10 22.4772 14.4772 18 20 18"
          stroke="hsl(var(--primary))"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </svg>
      {!iconOnly && (
        <span className="text-2xl font-bold tracking-tighter text-foreground font-headline">
          SmartEstimate
        </span>
      )}
    </div>
  );
};

export default Logo;
