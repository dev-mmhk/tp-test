"use client"
import React, { useEffect, useRef, useState } from 'react';
import { useGlobalStore } from '@/stores/useGlobalState';
import Image from 'next/image';
import icons from '@/constants/icons';
import './Manual.scss';

// useEffect(() => {
//     if (!manualSuccessData) {
//         console.log({ manualSuccessData });
//         // setManualSuccessData({
//         //     title: "Success!",
//         //     isManual: true,
//         //     message: "Application created successfully. Please copy the client secret and store it safely.",
//         //     data: "d8a8c8e0-7b3c-4e6a-9f2a-d8a8c8e0"
//         // });
//         // setTimeout(() => {
//             // setManualSuccessData(null);
//             // }, 2000);
//         }
//     }, [manualSuccessData]);
type ManualProps = {
    title?: string; // to show title
    isManual?: boolean; // to show close "icon"
    message?: string; // to show message
    data?: string; // to show data & take a copy
    action?: {
        left_btn_title: string; //"Continue",
        right_btn_title: string; //"Cancel",
        payload?: any;  //{},
        setGlobalAction?: (data?: any) => void; // "< while api integration we will do for global payload>"
    },
    // required
    closeOnOutsideClick?: boolean;
}

const ManualSuccess: React.FC<ManualProps> = ({ closeOnOutsideClick = true }) => {
    const { manualSuccessData, setManualSuccessData } = useGlobalStore();
    const manualSuccessRef = useRef<HTMLDivElement>(null);
    const [isVisible, setIsVisible] = useState(false);
    const [isClosing, setIsClosing] = useState(false);
    const [isCopied, setIsCopied] = useState(false);
    

    // control mount/unmount
    useEffect(() => {
        if (manualSuccessData) {
            setIsVisible(true);
            setIsClosing(false);
        } else {
            setIsClosing(true);
            const timer = setTimeout(() => {
                setIsVisible(false);
            }, 300); // close animation duration
            return () => clearTimeout(timer);
        }
    }, [manualSuccessData]);
    
    // prevent background scroll
    useEffect(() => {
        if (manualSuccessData) document.body.style.overflow = "hidden";
        else document.body.style.overflow = "";
    }, [manualSuccessData]);

    const handleClickLeftButton = (data: any) => {
        // handleClose();
        if (data?.setGlobalAction) {
            data?.setGlobalAction(data?.payload || {});
        }
    };
    
    // click outside
    const handleBackdropClick = (e: React.MouseEvent) => {
        if (!closeOnOutsideClick) return;
        
        if (manualSuccessRef.current && !manualSuccessRef.current.contains(e.target as Node)) {
            handleClose();
        }
    };
    
    
    const handleClose = () => {
        setIsClosing(true);
        setTimeout(() => {
            setManualSuccessData(null);
            setIsVisible(false);
        }, 350); // slightly > 300
    };
    
    const handleCopy = (copy_data: any = manualSuccessData?.data) => {
        if (!copy_data || typeof copy_data !== "string") return;
        
        navigator.clipboard.writeText(copy_data);
        setIsCopied(true);
        setTimeout(() => setIsCopied(false), 2000);
    };

    if (!isVisible) return null;

    return (
        <div
            className={`manual-success-toast ${isClosing ? "closing" : ""}`}
            onClick={handleBackdropClick}
        >
            <div
                ref={manualSuccessRef}
                className={`success-container ${isClosing ? "closing" : ""}`}
                onClick={(e) => e.stopPropagation()}
            >
                <div className="success-header">
                    <div className="left-header">
                        <Image src={icons.circle_success_tik} width={18} height={18} alt='success-tik'/>
                        <h4>{manualSuccessData?.title}</h4>
                    </div>
                    {
                        manualSuccessData?.isManual
                        ? <Image className="close-btn" onClick={handleClose} src={icons.circle_dark_fill_cross} width={18} height={18} alt='close'/>
                        : null
                    }
                </div>

                <div className="success-content">
                    <div className="content-message">{manualSuccessData?.message}</div>
                    {
                        manualSuccessData?.data ? (
                            <div className="copy-content">
                                <input type='text' defaultValue={manualSuccessData?.data} readOnly />
                                {
                                    isCopied ? <p>Copied</p>
                                    : <Image onClick={() => handleCopy()} src={icons.dark_copy_icon} width={14} height={16} alt='close'/>
                                }
                            </div>
                        ) : null
                    }
                </div>

                {
                    manualSuccessData?.action ? (
                        <div className="success-footer">
                            {/* action: {left_btn_title, right_btn_title, payload, setGlobalAction<for global payload>} */}
                            <div onClick={() => handleClickLeftButton(manualSuccessData?.action)} className="footer-btn">{manualSuccessData?.action?.left_btn_title || "Confirm"}</div>
                            <div onClick={() => handleClose()} className="footer-btn">{manualSuccessData?.action?.right_btn_title || "Cancel"}</div>
                        </div>
                    ) : null
                }
            </div>
        </div>
    );
};

export default ManualSuccess;