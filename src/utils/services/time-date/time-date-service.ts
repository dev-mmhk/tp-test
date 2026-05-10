// type RawTimezone = {
//   name: string;
//   value: string;
// };

// type Timezone = {
//   key: string;
//   value: string;
//   label: string;
// };

const getUTCOffset = (timeZone: string): string => {
    const now = new Date();

    const tzDate = new Date(
        now.toLocaleString("en-US", { timeZone })
    );

    const diff = (tzDate.getTime() - now.getTime()) / 60000;
    const sign = diff >= 0 ? "+" : "-";
    const abs = Math.abs(diff);

    const hours = String(Math.floor(abs / 60)).padStart(2, "0");
    const minutes = String(abs % 60).padStart(2, "0");

    return `UTC${sign}${hours}:${String(Math.floor(Number(minutes))).padStart(2, "0")}`;
    // return `UTC${sign}${hours}:00`;
};

const formatLabel = (tz: string) => {
    const city = tz.split("/")[1]?.replace(/_/g, " ");
    return city ?? tz;
};

const buildTimezones = (data: any[]): any[] => {
    const all_formatted_timezones: any[] = data?.map((tz) => {
        const offset = getUTCOffset(tz.value);
        // console.log({ all_formatted_timezones });

        return {
            key: tz?.value,
            value: tz?.value,
            // label: tz?.name,
            label: `(${offset}) ${formatLabel(tz.value)}`,
        };
    });
    return all_formatted_timezones;
};

export { buildTimezones };