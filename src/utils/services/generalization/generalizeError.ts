const getErrorMessageByKey = (errors: any, key: string) => {
    // console.log({ errors, key });
    if (!errors?.length || !key) null;
    const error = errors?.find((err: any) => err.members?.[0]?.toLowerCase() === key.toLowerCase());
    if (error) {
        const { members, message } = error;
        return {
            fieldName: members[0],
            fieldErrorMessage: message,
        };
    }
    return null
};

const getErrorMessagesByKey = (errors: any, key: string) => {
    // console.log({ errors, key });

    if (!errors?.length || !key) null;
    const error_data = errors?.filter((err: any) => err.members?.[0]?.toLowerCase() === key.toLowerCase())?.map((err: any) => {
        const { members, message } = err;
        return {
            fieldName: members[0],
            fieldErrorMessage: message,
        }
    });
    // console.log({ error_data, key });
    if (error_data?.length) {
        return error_data;
    }
    return null
};

export { getErrorMessageByKey, getErrorMessagesByKey };