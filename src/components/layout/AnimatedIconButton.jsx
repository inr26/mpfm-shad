import React, { useState } from "react";
import { Button } from "@/components/ui/button";

export function AnimatedIconButton({ 
    icon: Icon, 
    onClick, 
    animationClass = "anim-pop",
    animationDuration = 600,
    title,
    children,
    className,
    ...props 
}) {
    const [isAnimating, setIsAnimating] = useState(false);

    const handleClick = (e) => {
        if (isAnimating) return; // Prevent spam-clicking overlaps
        
        setIsAnimating(true);
        setTimeout(() => {
            setIsAnimating(false);
        }, animationDuration);

        if (onClick) onClick(e);
    };

    return (
        <Button 
            title={title}
            onClick={handleClick}
            className={`flex items-center gap-2 transition-all duration-150 active:scale-95 ${className || ""}`}
            {...props}
        >
            {Icon && (
                <Icon 
                    className={`w-4 h-4 ${isAnimating ? animationClass : ""}`} 
                    aria-hidden="true" 
                />
            )}
            {children && <span>{children}</span>}
        </Button>
    );
}