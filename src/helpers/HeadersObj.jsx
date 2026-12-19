export const headersObjData = () => {
    return {
        headers: {
            token: localStorage.getItem("token"),
        },
    };
};