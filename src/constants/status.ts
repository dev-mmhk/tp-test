// {
//         /// <summary>
//         /// Only visible to Host Admins. Not available for subscription.
//         /// </summary>
//         Draft = 0,

//         /// <summary>
//         /// Visible to all. Available for new subscriptions and upgrades.
//         /// </summary>
//         Active = 1,

//         /// <summary>
//         /// Grandfathered. Existing subscribers stay on this plan,
//         /// but it is hidden from new users and cannot be switched into.
//         /// </summary>
//         Archived = 2,

//         /// <summary>
//         /// Completely disabled. Existing users on this plan are blocked
//         /// from issuing new JWT tokens (Data Plane access denied).
//         /// </summary>
//         Retired = 3
//     }

export const acceptedStatus = [
    { key: 0, value: "Draft" },
    { key: 1, value: "Active" },
    { key: 2, value: "Archived" },
    { key: 3, value: "Retired" },
];
