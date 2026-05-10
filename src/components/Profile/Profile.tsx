"use client"
import React, { useState } from 'react';
import "./Profile.scss";
import ProfileGeneralSettings from './ProfileComponents/ProfileGeneralSettings';
import ProfilePermissionSettings from './ProfileComponents/ProfilePermissionSettings';
import { profile_tabs } from '@/constants/setting-tabs';

const Profile: React.FC<any> = ({ }: any) => {
    const tabs = profile_tabs;
    const [activeTab, setActiveTab] = useState<string>("Profile");

    return (
        <React.Fragment>
            <div className="profile-details-container">
                <div className="profile-details">
                    {/* <div className="profile-title">
                        <p>{"Profile"}</p>
                    </div> */}
                    <div className="profile-tabs">
                        {
                            tabs?.map((tab: any) => (
                                <div
                                    key={tab?.title}
                                    className={`tab ${activeTab === tab?.title ? "active" : ""}`}
                                    onClick={() => setActiveTab(tab?.title)}
                                >
                                    {tab?.title}
                                </div>
                            ))
                        }
                    </div>

                    {
                        activeTab === "Profile" ? (
                            <ProfileGeneralSettings />
                        ) : (
                            <ProfilePermissionSettings />
                        )
                    }
                </div>
            </div>
        </React.Fragment>
    )
}

export default Profile;
