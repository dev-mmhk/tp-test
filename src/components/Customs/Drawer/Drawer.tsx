'use client'
import React, { useEffect, useRef, useState } from "react";
import "./Drawer.scss";

interface DrawerProps {
    isOpen: boolean;
    onClose: () => void;
    width?: string;
    maxWidth?: string;
    position?: "left" | "right";
    children: React.ReactNode;
}

const Drawer: React.FC<DrawerProps> = ({
    isOpen,
    onClose,
    width = "350px",
    maxWidth = "90%",
    position = "left",
    children,
}) => {
    const drawerRef = useRef<HTMLDivElement>(null);

    const [startX, setStartX] = useState<number | null>(null);
    const [currentX, setCurrentX] = useState<number | null>(null);

    const closeThreshold = 60; // px

    // ------- Handle MOBILE Touch Events -------
    const handleTouchStart = (e: React.TouchEvent) => {
        setStartX(e.touches[0].clientX);
    };

    const handleTouchMove = (e: TouchEvent) => {
        if (startX === null) return;
        setCurrentX(e.touches[0].clientX);
    };

    const handleTouchEnd = () => {
        if (startX === null || currentX === null) return;

        const diff = currentX - startX;

        if (position === "right" && diff < -closeThreshold) {
            onClose();
        }
        if (position === "left" && diff > closeThreshold) {
            onClose();
        }

        setStartX(null);
        setCurrentX(null);
    };

    // Attach global listeners for smooth swipe
    useEffect(() => {
        window.addEventListener("touchmove", handleTouchMove);
        window.addEventListener("touchend", handleTouchEnd);

        return () => {
            window.removeEventListener("touchmove", handleTouchMove);
            window.removeEventListener("touchend", handleTouchEnd);
        };
    });

    // ------- Handle Desktop Mouse Drag -------
    const [isDragging, setIsDragging] = useState(false);

    const handleMouseDown = (e: React.MouseEvent) => {
        setIsDragging(true);
        setStartX(e.clientX);
    };

    const handleMouseMove = (e: MouseEvent) => {
        if (!isDragging || startX === null) return;

        const diff = e.clientX - startX;

        if (position === "right" && diff < -closeThreshold) {
            onClose();
            setIsDragging(false);
        }

        if (position === "left" && diff > closeThreshold) {
            onClose();
            setIsDragging(false);
        }
    };

    const handleMouseUp = () => setIsDragging(false);

    useEffect(() => {
        if (isDragging) {
            window.addEventListener("mousemove", handleMouseMove);
            window.addEventListener("mouseup", handleMouseUp);
        } else {
            window.removeEventListener("mousemove", handleMouseMove);
            window.removeEventListener("mouseup", handleMouseUp);
        }

        return () => {
            window.removeEventListener("mousemove", handleMouseMove);
            window.removeEventListener("mouseup", handleMouseUp);
        };
    }, [isDragging]);

    // ------- Close when clicking outside -------
    useEffect(() => {
        const handleClickOutside = (e: MouseEvent) => {
            if (drawerRef.current && !drawerRef.current.contains(e.target as Node)) {
                onClose();
            }
        };

        if (isOpen) document.addEventListener("mousedown", handleClickOutside);

        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, [isOpen]);

    return (
        <React.Fragment>
            <div className={`drawer-backdrop ${isOpen ? "open" : ""}`} />

            <div
                ref={drawerRef}
                className={`drawer drawer-${position} ${isOpen ? "open" : ""}`}
                style={{ width, maxWidth }}
                onMouseDown={handleMouseDown}
                onTouchStart={handleTouchStart}
            >
                {children}
            </div>
        </React.Fragment>
    );
};

export default Drawer;
