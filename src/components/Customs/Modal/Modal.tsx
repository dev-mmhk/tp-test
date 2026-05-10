import React, { useEffect, useRef, useState } from "react";
import "./Modal.scss";
import Image from "next/image";
import icons from "@/constants/icons";

interface ModalProps {
    open: boolean;
    title?: any;
    onClose: () => void;
    
    width?: string | number;
    maxHeight?: string | number;
    
    showCloseIcon?: boolean;
    showHeader?: boolean;
    showFooter?: boolean;

    cancelText?: string;
    confirmText?: string;
    onCancel?: () => void;
    isConfirmDisabled?: any;
    onConfirm?: () => void;

    closeOnOutsideClick?: boolean;

    children: React.ReactNode;
    className?: string;
    contentClassName?: string;
}

const Modal: React.FC<ModalProps> = ({
    open,
    title,
    onClose,

    width = 580,
    maxHeight = "90vh",

    showCloseIcon = true,
    showHeader = false,
    showFooter = false,

    cancelText = "Cancel",
    confirmText = "Create",
    isConfirmDisabled = false,
    onCancel,
    onConfirm,

    closeOnOutsideClick = true,

    children,
    className = "",
    contentClassName = "",
}) => {

    const modalRef = useRef<HTMLDivElement>(null);
    const [isVisible, setIsVisible] = useState(open);
    const [isClosing, setIsClosing] = useState(false);

    // control mount/unmount
    useEffect(() => {
        if (open) {
            setIsVisible(true);
            setIsClosing(false);
        } else {
            setIsClosing(true);
            const timer = setTimeout(() => {
                setIsVisible(false);
            }, 300); // close animation duration
            return () => clearTimeout(timer);
        }
    }, [open]);

    useEffect(() => {
        if (!open) return;

        const handleKeyDown = (e: KeyboardEvent) => {
            const target = e.target as HTMLElement;

            // Ignore Enter inside textarea
            const isTextarea = target?.tagName === "TEXTAREA";

            // ENTER → Confirm
            if (
                e.key === "Enter" &&
                showFooter &&
                onConfirm &&
                !isTextarea
            ) {
                e.preventDefault();
                onConfirm();
            }

            // ESC → Close
            if (e.key === "Escape") {
                e.preventDefault();
                onClose();
            }
        };

        document.addEventListener("keydown", handleKeyDown);

        return () => {
            document.removeEventListener("keydown", handleKeyDown);
        };
    }, [open, showFooter, onConfirm, onClose]);


    // prevent background scroll
    useEffect(() => {
        if (open) document.body.style.overflow = "hidden";
        else document.body.style.overflow = "";
    }, [open]);

    // click outside
    const handleBackdropClick = (e: React.MouseEvent) => {
        if (!closeOnOutsideClick) return;

        if (modalRef.current && !modalRef.current.contains(e.target as Node)) {
            onClose();
        }
    };

    if (!isVisible) return null;

    return (
        <div
            className={`custom-modal-backdrop ${isClosing ? "closing" : ""}`}
            onClick={handleBackdropClick}
        >
            <div
                ref={modalRef}
                className={`custom-modal ${className} ${isClosing ? "closing" : ""}`}
                style={{ width }}
                onClick={(e) => e.stopPropagation()}
            >
                {/* Header */}
                {
                    showHeader && (
                        <div className="custom-modal-header">
                            <h2>{title}</h2>

                            {showCloseIcon && (
                                <Image
                                    className="close-btn"
                                    onClick={onClose}
                                    src={icons.circle_cross}
                                    height={22}
                                    width={22}
                                    alt="close"
                                />
                                // <button className="close-btn" onClick={onClose}>✕</button>
                            )}
                        </div>
                    )
                }

                {/* Body */}
                <div
                    className={`custom-modal-body ${contentClassName}`}
                    style={{ maxHeight }}
                >
                    {children}
                </div>

                {/* Footer */}
                {
                    showFooter && (
                        <div className="custom-modal-footer">
                            <button className="btn cancel" onClick={onCancel || onClose}>
                                {cancelText}
                            </button>

                            <button className="btn confirm"
                                disabled={isConfirmDisabled}
                                style={{cursor: isConfirmDisabled ? "not-allowed" : 'cursor'}}
                                onClick={onConfirm}
                            >
                                {confirmText}
                            </button>
                        </div>
                    )
                }
            </div>
        </div>
    );
};

export default Modal;
