import React, { useEffect, useRef, useState } from "react";
import { RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface RefreshButtonProps {
  onRefresh: () => Promise<unknown> | void;
  isFetching?: boolean;
  title?: string;
  className?: string;
}

/**
 * Icon button that triggers a data refetch with press scale, highlight,
 * and a minimum 600ms spin so fast responses remain visibly animated.
 */
export const RefreshButton: React.FC<RefreshButtonProps> = ({
  onRefresh,
  isFetching = false,
  title = "Refresh",
  className,
}) => {
  const [clickSpinning, setClickSpinning] = useState(false);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const spinning = isFetching || clickSpinning;

  const handleClick = async () => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    setClickSpinning(true);

    const minDelay = new Promise<void>((resolve) => {
      timerRef.current = window.setTimeout(resolve, 600);
    });

    try {
      await Promise.allSettled([
        Promise.resolve().then(() => onRefresh()),
        minDelay,
      ]);
    } finally {
      setClickSpinning(false);
    }
  };

  return (
    <Button
      type="button"
      variant="outline"
      size="icon"
      onClick={() => void handleClick()}
      aria-label={title}
      aria-busy={spinning}
      title={title}
      className={cn(
        "transition-all duration-200 active:scale-90",
        spinning && "border-primary/60 bg-primary/10 text-primary",
        className,
      )}
    >
      <RefreshCw
        className={cn(
          "h-4 w-4 transition-transform duration-300",
          spinning && "animate-spin",
        )}
      />
    </Button>
  );
};
