export const number = (n: bigint | number) => n.toLocaleString("en-US");
export const time = (seconds: bigint | number) => {
    const date = new Date(Number(seconds) * 1000);
    return Number.isFinite(date.getTime()) ? date.toISOString().slice(0, 19).replace("T", " ") + " UTC" : "Unavailable";
};
