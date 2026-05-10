const STATUS_ENUM: Record<string, number> = {
    unknown: 0,
    received: 1,
    queued: 2,
    processing: 3,
    materializing: 4,
    retrying: 5,
    waitingforprovider: 6,
    providerprocessing: 7,
    completed: 8,
    failed: 9,
    expired: 10,
};

export {
    STATUS_ENUM,
};