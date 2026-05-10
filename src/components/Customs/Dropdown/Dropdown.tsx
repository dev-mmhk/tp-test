'use client'
import React, { useState, useRef, useEffect } from "react";
import "./Dropdown.scss";

interface DropdownProps {
  disabled?: boolean;               // 👈 NEW (controlled state)
  isFromTable?: boolean;               // 👈 NEW (controlled state)
  isOpen?: boolean;               // 👈 NEW (controlled state)
  onToggle?: (open: boolean) => void; // 👈 NEW (controlled handler)

  position?: "left-top" | "left-bottom" | "right-top" | "right-bottom";
  showArrow?: boolean;
  arrowIcon?: React.ReactNode;
  rotateArrow?: boolean;

  width?: string | number;
  height?: string | number;
  maxHeight?: string | number;
  style?: React.CSSProperties;

  overlay: React.ReactNode;
  children: React.ReactNode;

  className?: string;
  triggerClassName?: string;
  overlayClassName?: string;
  contentClassName?: string;
}

const Dropdown: React.FC<DropdownProps> = ({
    disabled = false,
    isFromTable,
    isOpen,               // controlled state
    onToggle,             // controlled setter
    position = "left-bottom",
    showArrow = false,
    arrowIcon,
    rotateArrow = true,
    width,
    height,
    maxHeight,
    style,
    overlay,
    children,

    className = "",
    triggerClassName = "",
    overlayClassName = "",
    contentClassName = "",
}) => {

    // Support both controlled & uncontrolled mode
    const [internalOpen, setInternalOpen] = useState(false);
    const open = isOpen !== undefined ? isOpen : internalOpen;

    const setOpen = (val: boolean) => {
        if (onToggle) onToggle(val);  // controlled
        else setInternalOpen(val);    // uncontrolled
    };

    const wrapperRef = useRef<HTMLDivElement>(null);

    // Close on outside click
    useEffect(() => {
        // if (isFromTable) {
        //     return;
        // }
        
        const handler = (e: MouseEvent) => {
            if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
                // setOpen(false);
                onToggle && onToggle(false)
            }
        };
        document.addEventListener("mousedown", handler);
        return () => document.removeEventListener("mousedown", handler);
    }, []);

    return (
        <div className={`custom-dropdown-wrapper ${className}`} ref={wrapperRef}
            onClick={(e) => {
                if (disabled) return;
                e.stopPropagation();
                // setOpen(!open);
            }}
        >

            {/* Trigger */}
            <div
                className={`dropdown-trigger ${triggerClassName}`}
                style={{
                    pointerEvents: disabled ? 'none' : 'auto',
                    cursor: disabled ? 'not-allowed !important' : 'pointer'
                }}
                onClick={() => {
                    // console.log({ disabled, open });
                    setOpen(!open);
                }}
            >
                {children}

                {showArrow && arrowIcon && (
                    <span
                        className={`dropdown-arrow-icon ${open && rotateArrow ? "rotate" : ""}`}
                    >
                        {arrowIcon}
                    </span>
                )}
            </div>

            {/* Overlay */}
            <div
                className={`dropdown-overlay ${overlayClassName} ${open ? "open" : ""} ${position}`}
                style={{
                    width,
                    height,
                    maxHeight,
                    ...style,
                }}
            >
                <div className={`dropdown-content ${contentClassName}`}>
                    {overlay}
                </div>
            </div>
        </div>
    );
};

export default Dropdown;
