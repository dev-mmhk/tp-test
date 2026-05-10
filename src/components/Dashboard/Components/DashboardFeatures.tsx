'use client'
import React from "react";

interface DashboardFeaturesProps {
    features?: any;
}

const DashboardFeatures: React.FC<DashboardFeaturesProps> = ({ }: any) => {
    const features: any[] = [
        {
            title: "What is TrueParser?",
            description: "TrueParser is a high-fidelity parsing engine that extracts structured data from GIS, CAD, and enterprise documents - ready for search, analytics, and automation."
        },
        {
            title: "How it works?",
            description: "TrueParser reads files or data sources as streams, parses them using format-specific adapters, and outputs structured JSON."
        },
        {
            title: "Do you store data?",
            description: "Data is only stored temporarily for async processing and is automatically purged within 3 hours. No long-term storage is performed."
        },
        {
            title: "Do you have SDK for integrations?",
            description: "No. Integration is done via simple HTTP APIs."
        },
        {
            title: "Do you support enterprise deployments?",
            description: "Yes, TrueParser supports dedicated deployments environments, you can contact us for more details."
        },
    ];
    
    return (
        <React.Fragment>
            <div className={"feature-container"}>
                {
                    features?.map((feature: any, idx: number) => (
                        <div key={idx} className="feature-body">
                            <div className="feature-title">{feature?.title}</div>
                            <div className="feature-description">{feature?.description}</div>
                        </div>
                    ))
                }
            </div>
        </React.Fragment>
    );
};

export default DashboardFeatures;