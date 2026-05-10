/// <summary>
// /// Only visible to Host Admins. Not available for subscription.
// /// </summary>
// Draft = 0,

// /// <summary>
// /// Visible to all. Available for new subscriptions and upgrades.
// /// </summary>
// Active = 1,

// /// <summary>
// /// Grandfathered. Existing subscribers stay on this plan,
// /// but it is hidden from new users and cannot be switched into.
// /// </summary>
// Archived = 2,

// /// <summary>
// /// Completely disabled. Existing users on this plan are blocked
// /// from issuing new JWT tokens (Data Plane access denied).
// /// </summary>
// Retired = 3

// NotRequired = 4
const getPlanStatusDetails = (planData: any, key?: any, value?: any) => {
    switch (key) {
        case 0:
            return {
                ...planData,
                statusText: "Draft",
                status: 0,
            };
        case 1:
            return {
                ...planData,
                statusText: "Active",
                status: 1,
            };
        case 2:
            return {
                ...planData,
                statusText: "Archived",
                status: 2,
            };
        case 3:
            return {
                ...planData,
                statusText: "Retired",
                status: 3,
            };
        case 4:
            return {
                ...planData,
                statusText: "Not Required",
                status: 4,
            };
        default:
            return {
                ...planData,
                [key]: value
            };
    };
};

export {
    getPlanStatusDetails
};