"use client"
import React, { useEffect, useRef, useState } from 'react';
import { useGlobalStore } from '@/stores/useGlobalState';
import Image from 'next/image';
import icons from '@/constants/icons';
import './Automatic.scss';

// useEffect(() => {
//     if (!automaticErrorData) {
//         console.log({ automaticErrorData });
//         // setAutomaticErrorData({
//         //     title: "Error!",
//         //     isAutomatic: true,
//         //     message: "Application created errorfully. Please copy the client secret and store it safely.",
//         //     data: "d8a8c8e0-7b3c-4e6a-9f2a-d8a8c8e0"
//         // });
//         // setTimeout(() => {
//             // setAutomaticErrorData(null);
//             // }, 2000);
//         }
//     }, [automaticErrorData]);


const AutomaticError: React.FC<any> = ({ closeOnOutsideClick = true }) => {
    const { automaticErrorData, setAutomaticErrorData } = useGlobalStore();
    const automaticErrorRef = useRef<HTMLDivElement>(null);
    const [isVisible, setIsVisible] = useState(false);
    const [isClosing, setIsClosing] = useState(false);
    

    // control mount/unmount
    useEffect(() => {
        if (automaticErrorData) {
            setIsVisible(true);
            setIsClosing(false);
        } else {
            setIsClosing(true);
            const timer = setTimeout(() => {
                setIsVisible(false);
            }, 300); // close animation duration
            return () => clearTimeout(timer);
        }
    }, [automaticErrorData]);
    
    // prevent background scroll
    useEffect(() => {
        if (automaticErrorData) document.body.style.overflow = "hidden";
        else document.body.style.overflow = "";
    }, [automaticErrorData]);
    
    // click outside
    const handleBackdropClick = (e: React.MouseEvent) => {
        if (!closeOnOutsideClick) return;
        
        if (automaticErrorRef.current && !automaticErrorRef.current.contains(e.target as Node)) {
            handleClose();
        }
    };
    
    
    const handleClose = () => {
        setIsClosing(true);
        setTimeout(() => {
            setAutomaticErrorData(null);
            setIsVisible(false);
        }, 350); // slightly > 300
    };
    

    if (!isVisible) return null;

    return (
        <div
            className={`automatic-error-toast ${isClosing ? "closing" : ""}`}
            onClick={handleBackdropClick}
        >
            <div
                ref={automaticErrorRef}
                className={`error-container ${isClosing ? "closing" : ""}`}
                onClick={(e) => e.stopPropagation()}
            >
                <div className="error-header">
                    <div className="left-header">
                        <Image src={icons.circle_error_cross} width={18} height={18} alt='error-tik'/>
                        <h4>{automaticErrorData?.title || "Error!"}</h4>
                    </div>
                    {
                        automaticErrorData?.isClose
                        ? <Image className="close-btn" onClick={handleClose} src={icons.circle_dark_fill_cross} width={18} height={18} alt='close'/>
                        : null
                    }
                </div>
                <div className="error-content">
                    <div className="content-message">{automaticErrorData?.message}</div>
                </div>
            </div>
        </div>
    );
};

export default AutomaticError;
