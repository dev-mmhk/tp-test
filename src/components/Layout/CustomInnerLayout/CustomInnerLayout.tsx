'use client';
import React, { useEffect } from 'react';
import './CustomInnerLayout.scss';
import Image from 'next/image';
import { useGlobalStore } from '@/stores/useGlobalState';
import PermissionCheckWrapper from '@/components/PermissionCheckWrapper/PermissionCheckWrapper';
import MotionPagination from '@/components/Customs/MotionPagination/MotionPagination';

const CustomInnerLayout: React.FC<any> = ({ is_only_for_host, error_data, parent_data, title, rightButton, children, permission_key }) => {
    const { setShowModal } = useGlobalStore();
    const {
        // setManualSuccessData,
        // setAutomaticSuccessData,
        setAutomaticErrorData,
    } = useGlobalStore();
    
    useEffect(() => {
        // console.log({parent_data});
        
        if (error_data?.status === 403) {
            setAutomaticErrorData({
                title: error_data?.title || "Error!",
                isClose: true,
                message: error_data?.message || "You don't have permission to access this item. Please contact your administrator.",
            });
        }
    }, [error_data, parent_data]);

    return (
        <div className='inner-layout-container'>
            <MotionPagination>
                <div className="inner-layout-header">
                    {parent_data?.title || title}
                    {
                        rightButton ? (
                            is_only_for_host ? (
                                <PermissionCheckWrapper permissionName={"host"} from={"CustomInnerLayout"}>
                                    <div className="right-button"
                                        onClick={() => setShowModal(rightButton?.value || rightButton?.title)}
                                    >
                                        <div className="btn-title">{rightButton?.title}</div>
                                        <Image
                                            src={rightButton?.btn_icon}
                                            alt="Add"
                                            height={14}
                                            width={14}
                                        />
                                    </div>
                                </PermissionCheckWrapper>
                            ) : permission_key ? (
                                <PermissionCheckWrapper key_values={[permission_key]} from={"CustomInnerLayout"}>
                                    <div className="right-button"
                                        onClick={() => setShowModal(rightButton?.value || rightButton?.title)}
                                    >
                                        <div className="btn-title">{rightButton?.title}</div>
                                        <Image
                                            src={rightButton?.btn_icon}
                                            alt="Add"
                                            height={14}
                                            width={14}
                                        />
                                    </div>
                                </PermissionCheckWrapper>
                            ) :
                                (
                                <div className="right-button"
                                    onClick={() => setShowModal(rightButton?.value || rightButton?.title)}
                                >
                                    <div className="btn-title">{rightButton?.title}</div>
                                    <Image
                                        src={rightButton?.btn_icon}
                                        alt="Add"
                                        height={14}
                                        width={14}
                                    />
                                </div>
                            )
                        ) : null
                    }
                
                </div>
                <div className="inner-layout-content">
                    {children}
                </div>
            </MotionPagination>
            
        </div>
    )
}

export default CustomInnerLayout;
