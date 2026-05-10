'use client'
import icons from '@/constants/icons';
import Image from 'next/image';
import React, { useEffect } from 'react';

const Uploader: React.FC<any> = ({ uploadingData, handleUpdateData }: any) => {

    return (
        <div className={"uploader-container"}>
            <div className="uploader-description">
                <div className="header-title">{uploadingData?.description_title}</div>
                <div className="description">{uploadingData?.mode_description}</div>
            </div>

            <div className='field-container' style={{marginRight: 15}}>
                <div className="radio-buttons">
                    {
                        uploadingData?.modes_array?.map((mode: any, idx: number) => { 

                            return (
                                <div key={idx} className="buttons-and-title"
                                    onClick={() => handleUpdateData("mode_value", mode?.value)}
                                >
                                    <div className="title">{mode?.key}</div>
                                    <Image
                                        src={uploadingData?.mode_value === mode?.value ? icons?.radio_button_on : icons?.radio_button_off}
                                        width={18}
                                        height={18}
                                        alt='radio-button'
                                    />
                                </div>
                            )
                        })
                    }
                </div>
                
                {/* <div className="uploader-form">
                    <div className="input-title-description">
                        <div className="title">
                            License Server Url
                        </div>
                    </div>
                    <div className="input-container">
                        <AppClientWrapper>
                            <input
                                suppressHydrationWarning
                                type='text'
                                value={managing_license_region?.licenseServerUrl || ""}
                                onChange={(e: any) => handleUpdateLicenseState("licenseServerUrl", e.target.value)}
                            />
                        </AppClientWrapper>
                    </div>
                </div> */}

            </div>
        </div>
    )
}

export default Uploader;
