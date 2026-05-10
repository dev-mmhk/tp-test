"use client"
import React, { useEffect, useRef, useState } from 'react';
import Image from 'next/image';
import icons from '@/constants/icons';
import './Warning.scss';

type Props = {
    showWarning: any;
    title?: string; // to show title
    isManual?: boolean; // to show close "icon"
    message?: string; // to show message
    data?: any; // to return by parent call back
    left_btn_title: string; //"Continue",
    right_btn_title: string; //"Cancel",
    // required
    closeOnOutsideClick?: boolean;
    parentCallback?: (data: any) => void;
}

const Warning: React.FC<Props> = ({ showWarning, data, title, message, left_btn_title, right_btn_title, closeOnOutsideClick = true, parentCallback }) => {
    const warningSuccessRef = useRef<HTMLDivElement>(null);
    const [isVisible, setIsVisible] = useState(false);
    const [isClosing, setIsClosing] = useState(false);

    // control mount/unmount
    useEffect(() => {
        if (showWarning) {
            setIsVisible(true);
            setIsClosing(false);
        } else {
            setIsClosing(true);
            const timer = setTimeout(() => {
                setIsVisible(false);
            }, 300); // close animation duration
            return () => clearTimeout(timer);
        }
    }, [showWarning]);
    
    // prevent background scroll
    useEffect(() => {
        if (showWarning) document.body.style.overflow = "hidden";
        else document.body.style.overflow = "";
    }, [showWarning]);

    const handleClickLeftButton = (data: any) => {
        parentCallback?.(data);
        // handleClose();
    };
    
    // click outside
    const handleBackdropClick = (e: React.MouseEvent) => {
        if (!closeOnOutsideClick) return;
        
        if (warningSuccessRef.current && !warningSuccessRef.current.contains(e.target as Node)) {
            handleClose();
        }
    };
    
    
    const handleClose = () => {
        setIsClosing(true);
        setTimeout(() => {
            setIsVisible(false);
        }, 350); // slightly > 300
    };

    if (!isVisible) return null;

    return (
        showWarning &&
        <div
            className={`warning-success-toast ${isClosing ? "closing" : ""}`}
            onClick={handleBackdropClick}
        >
            <div
                ref={warningSuccessRef}
                className={`success-container ${isClosing ? "closing" : ""}`}
                onClick={(e) => e.stopPropagation()}
            >
                <div className="success-header">
                    <div className="left-header">
                        <Image src={showWarning?.isInfoWarning ? icons.circle_info_tik : icons.circle_success_tik} width={18} height={18} alt='success-tik'/>
                        <h4>{title || "Title"}</h4>
                    </div>
                    <Image className="close-btn" onClick={handleClose} src={icons.circle_fill_cross} width={18} height={18} alt='close'/>
                </div>

                <div className="success-content">
                    <div className="content-message">{message || "Lorem ipsum dolor sit amet, consectetur adipisicing elit. Sapiente ea cumque nostrum qui magni blanditiis."} </div>
                </div>

                <div className="success-footer">
                    {/* action: {left_btn_title, right_btn_title, payload, setGlobalAction<for global payload>} */}
                    <div onClick={() => handleClickLeftButton(data)} className="footer-btn">{left_btn_title || "Confirm"}</div>
                    <div onClick={() => handleClose()} className="footer-btn">{right_btn_title || "Cancel"}</div>
                </div>
            </div>
        </div>
    );
};

export default Warning;