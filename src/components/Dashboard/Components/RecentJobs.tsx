import Select from "@/components/Customs/Select/Select";
import SkeletonLoader from "@/components/Customs/SkelitonLoader/SkeletonLoader";
import icons from "@/constants/icons";
import { useGlobalStore } from "@/stores/useGlobalState";
import { getShortenedTitle } from "@/utils/services/commonServices";
import { generalizeData } from "@/utils/services/generalization/generalizeData";
import Image from "next/image";
import React, { useEffect } from "react"

const RecentJobs: React.FC<any> = ({ }: any) => {
    const { isNotFoundJob, dashboardRecentJobs, isUpdatedRecentJobs, setIsUpdatedRecentJobs, currentApp, setCurrentApp } = useGlobalStore();
    useEffect(() => {
        if (dashboardRecentJobs?.length && isUpdatedRecentJobs) {
            // console.log({dashboardRecentJobs});
            if (currentApp) {
                const current_app = dashboardRecentJobs?.find((job: any) => job?.appId === currentApp?.appId);
                setCurrentApp(current_app);
            } else {
                setCurrentApp(dashboardRecentJobs[0] || null);
            }
            setIsUpdatedRecentJobs(false);
        }
    }, [dashboardRecentJobs?.length, isUpdatedRecentJobs]);

    if (isNotFoundJob) return null;
    return (
        <div className="recent-jobs-container">
            <div className="header-title">
                <div>Recent Jobs</div>
                <Select
                    className={`borderless-select`}
                    items={dashboardRecentJobs?.map((app: any) => ({ key: app.appName, value: app.appId, label: app.appName })) || []}
                    value={generalizeData(currentApp, "appId") || ""}
                    onChange={(value: any) => {
                        const selected_app = dashboardRecentJobs.find((app: any) => app.appId === value);
                        setCurrentApp(selected_app || null);
                    }}
                    showSearch={false}
                    maxHeight={270}
                >
                    <p>{generalizeData(currentApp, "appName") || "App Name"}</p>
                    <Image
                        src={icons.drop_down_arrow}
                        width={16} height={12}
                        alt='dropdown-arrow'
                    />
                </Select>
            </div>

            <table className="jobs-table">
                <thead>
                    <tr>
                        <th>File Name</th>
                        <th>Format</th>
                        <th>Status</th>
                    </tr>
                </thead>

                <tbody>
                    {
                        currentApp ? (
                            currentApp?.recentJobs?.map((job: any, index: number) => (
                                <tr key={index}>
                                    <td title={job.fileName}>
                                        <span className="big-device">{getShortenedTitle(job?.fileName || "") || "N/A"}</span>
                                        <span className="small-device">{getShortenedTitle(job?.fileName || "", 6, 6) || "N/A"}</span>
                                    </td>
                                    <td>
                                        {job?.format || "N/A"}
                                    </td>
                                    <td>
                                        <span className={`status ${job?.status.toLowerCase()}`}>
                                            {job?.status || "N/A"}
                                        </span>
                                    </td>
                                </tr>
                            ))        
                        ) : (
                            [1,2,3,4,5]?.map((job: any, index: number) => (
                                <tr key={index}>
                                    <td>
                                        <SkeletonLoader width="180px"/>
                                    </td>
                                    <td>
                                        <SkeletonLoader width="20%"/>
                                    </td>
                                    <td>
                                        <SkeletonLoader customClassName={"loading"} />
                                    </td>
                                </tr>
                            ))        
                        )
                    }
                </tbody>
            </table>
        </div>
    );
};

export default RecentJobs;