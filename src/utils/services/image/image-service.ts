const getImageByName = (name?: string) => {
    // return `https://ui-avatars.com/api/?name=${name || "Unknown User"}&background=0047AB&color=fff&rounded=true&size=40`
    // return `https://ui-avatars.com/api/?name=${name || ""}&background=8BD0FF&color=000&rounded=true&size=40`
    return `https://ui-avatars.com/api/?name=${name || ""}&background=C2E3FA&color=000&rounded=true&size=40`
};

export { getImageByName };