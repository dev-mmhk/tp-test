"use client"
import React, { useEffect, useRef, useState } from 'react';
import { useGlobalStore } from '@/stores/useGlobalState';
import Image from 'next/image';
import icons from '@/constants/icons';
import './Automatic.scss';

// useEffect(() => {
//     if (!automaticSuccessData) {
//         console.log({ automaticSuccessData });
//         // setAutomaticSuccessData({
//         //     title: "Success!",
//         //     isAutomatic: true,
//         //     message: "Application created successfully. Please copy the client secret and store it safely.",
//         //     data: "d8a8c8e0-7b3c-4e6a-9f2a-d8a8c8e0"
//         // });
//         // setTimeout(() => {
//             // setAutomaticSuccessData(null);
//             // }, 2000);
//         }
//     }, [automaticSuccessData]);


const AutomaticSuccess: React.FC<any> = ({ closeOnOutsideClick = true }) => {
    const { automaticSuccessData, setAutomaticSuccessData } = useGlobalStore();
    const automaticSuccessRef = useRef<HTMLDivElement>(null);
    const [isVisible, setIsVisible] = useState(false);
    const [isClosing, setIsClosing] = useState(false);
    

    // control mount/unmount
    useEffect(() => {
        if (automaticSuccessData) {
            setIsVisible(true);
            setIsClosing(false);
        } else {
            setIsClosing(true);
            const timer = setTimeout(() => {
                setIsVisible(false);
            }, 300); // close animation duration
            return () => clearTimeout(timer);
        }
    }, [automaticSuccessData]);
    
    // prevent background scroll
    useEffect(() => {
        if (automaticSuccessData) document.body.style.overflow = "hidden";
        else document.body.style.overflow = "";
    }, [automaticSuccessData]);
    
    // click outside
    const handleBackdropClick = (e: React.MouseEvent) => {
        if (!closeOnOutsideClick) return;
        
        if (automaticSuccessRef.current && !automaticSuccessRef.current.contains(e.target as Node)) {
            handleClose();
        }
    };
    
    
    const handleClose = () => {
        setIsClosing(true);
        setTimeout(() => {
            setAutomaticSuccessData(null);
            setIsVisible(false);
        }, 350); // slightly > 300
    };
    

    if (!isVisible) return null;

    return (
        <div
            className={`automatic-success-toast ${isClosing ? "closing" : ""}`}
            onClick={handleBackdropClick}
        >
            <div
                ref={automaticSuccessRef}
                className={`success-container ${isClosing ? "closing" : ""}`}
                onClick={(e) => e.stopPropagation()}
            >
                <div className="success-header">
                    <div className="left-header">
                        <Image src={icons.circle_success_tik} width={18} height={18} alt='success-tik'/>
                        <h4>{automaticSuccessData?.title || "Success!"}</h4>
                    </div>
                    {
                        automaticSuccessData?.isClose
                        ? <Image className="close-btn" onClick={handleClose} src={icons.circle_dark_fill_cross} width={18} height={18} alt='close'/>
                        : null
                    }
                </div>
                <div className="success-content">
                    <div className="content-message">{automaticSuccessData?.message}</div>
                </div>
            </div>
        </div>
    );
};

export default AutomaticSuccess;