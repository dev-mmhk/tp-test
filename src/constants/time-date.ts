export const currentYear = new Date().getFullYear();
const TIMEZONES = [
    { key: "Pacific/Midway", value: "Pacific/Midway", label: "(UTC-11:00) Midway Island" },
    { key: "Pacific/Honolulu", value: "Pacific/Honolulu", label: "(UTC-10:00) Hawaii" },

    { key: "America/Anchorage", value: "America/Anchorage", label: "(UTC-09:00) Alaska" },

    { key: "America/Los_Angeles", value: "America/Los_Angeles", label: "(UTC-08:00) Pacific Time (US & Canada)" },
    { key: "America/Denver", value: "America/Denver", label: "(UTC-07:00) Mountain Time (US & Canada)" },
    { key: "America/Phoenix", value: "America/Phoenix", label: "(UTC-07:00) Arizona" },

    { key: "America/Chicago", value: "America/Chicago", label: "(UTC-06:00) Central Time (US & Canada)" },
    { key: "America/Mexico_City", value: "America/Mexico_City", label: "(UTC-06:00) Mexico City" },

    { key: "America/New_York", value: "America/New_York", label: "(UTC-05:00) Eastern Time (US & Canada)" },
    { key: "America/Bogota", value: "America/Bogota", label: "(UTC-05:00) Bogota" },

    { key: "America/Halifax", value: "America/Halifax", label: "(UTC-04:00) Atlantic Time (Canada)" },
    { key: "America/Caracas", value: "America/Caracas", label: "(UTC-04:00) Caracas" },

    { key: "America/St_Johns", value: "America/St_Johns", label: "(UTC-03:30) Newfoundland" },

    { key: "America/Argentina/Buenos_Aires", value: "America/Argentina/Buenos_Aires", label: "(UTC-03:00) Buenos Aires" },
    { key: "America/Sao_Paulo", value: "America/Sao_Paulo", label: "(UTC-03:00) Sao Paulo" },

    { key: "Atlantic/South_Georgia", value: "Atlantic/South_Georgia", label: "(UTC-02:00) South Georgia" },

    { key: "Atlantic/Azores", value: "Atlantic/Azores", label: "(UTC-01:00) Azores" },
    { key: "Atlantic/Cape_Verde", value: "Atlantic/Cape_Verde", label: "(UTC-01:00) Cape Verde" },

    { key: "Europe/London", value: "Europe/London", label: "(UTC+00:00) London" },
    { key: "UTC", value: "UTC", label: "(UTC+00:00) Coordinated Universal Time" },
    { key: "Africa/Casablanca", value: "Africa/Casablanca", label: "(UTC+00:00) Casablanca" },

    { key: "Europe/Paris", value: "Europe/Paris", label: "(UTC+01:00) Paris" },
    { key: "Europe/Berlin", value: "Europe/Berlin", label: "(UTC+01:00) Berlin" },
    { key: "Africa/Lagos", value: "Africa/Lagos", label: "(UTC+01:00) Lagos" },

    { key: "Europe/Athens", value: "Europe/Athens", label: "(UTC+02:00) Athens" },
    { key: "Africa/Cairo", value: "Africa/Cairo", label: "(UTC+02:00) Cairo" },
    { key: "Europe/Bucharest", value: "Europe/Bucharest", label: "(UTC+02:00) Bucharest" },

    { key: "Europe/Moscow", value: "Europe/Moscow", label: "(UTC+03:00) Moscow" },
    { key: "Africa/Nairobi", value: "Africa/Nairobi", label: "(UTC+03:00) Nairobi" },

    { key: "Asia/Tehran", value: "Asia/Tehran", label: "(UTC+03:30) Tehran" },

    { key: "Asia/Dubai", value: "Asia/Dubai", label: "(UTC+04:00) Dubai" },
    { key: "Europe/Samara", value: "Europe/Samara", label: "(UTC+04:00) Samara" },

    { key: "Asia/Kabul", value: "Asia/Kabul", label: "(UTC+04:30) Kabul" },

    { key: "Asia/Karachi", value: "Asia/Karachi", label: "(UTC+05:00) Karachi" },
    { key: "Asia/Tashkent", value: "Asia/Tashkent", label: "(UTC+05:00) Tashkent" },

    { key: "Asia/Kolkata", value: "Asia/Kolkata", label: "(UTC+05:30) India Standard Time" },

    { key: "Asia/Kathmandu", value: "Asia/Kathmandu", label: "(UTC+05:45) Kathmandu" },

    { key: "Asia/Dhaka", value: "Asia/Dhaka", label: "(UTC+06:00) Dhaka" },
    { key: "Asia/Almaty", value: "Asia/Almaty", label: "(UTC+06:00) Almaty" },

    { key: "Asia/Yangon", value: "Asia/Yangon", label: "(UTC+06:30) Yangon" },

    { key: "Asia/Bangkok", value: "Asia/Bangkok", label: "(UTC+07:00) Bangkok" },
    { key: "Asia/Jakarta", value: "Asia/Jakarta", label: "(UTC+07:00) Jakarta" },

    { key: "Asia/Shanghai", value: "Asia/Shanghai", label: "(UTC+08:00) China Standard Time" },
    { key: "Asia/Singapore", value: "Asia/Singapore", label: "(UTC+08:00) Singapore" },
    { key: "Asia/Manila", value: "Asia/Manila", label: "(UTC+08:00) Manila" },

    { key: "Asia/Tokyo", value: "Asia/Tokyo", label: "(UTC+09:00) Tokyo" },
    { key: "Asia/Seoul", value: "Asia/Seoul", label: "(UTC+09:00) Seoul" },

    { key: "Australia/Adelaide", value: "Australia/Adelaide", label: "(UTC+09:30) Adelaide" },

    { key: "Australia/Sydney", value: "Australia/Sydney", label: "(UTC+10:00) Sydney" },
    { key: "Pacific/Guam", value: "Pacific/Guam", label: "(UTC+10:00) Guam" },

    { key: "Pacific/Noumea", value: "Pacific/Noumea", label: "(UTC+11:00) New Caledonia" },

    { key: "Pacific/Fiji", value: "Pacific/Fiji", label: "(UTC+12:00) Fiji" },
    { key: "Pacific/Auckland", value: "Pacific/Auckland", label: "(UTC+12:00) Auckland" },

    { key: "Pacific/Tongatapu", value: "Pacific/Tongatapu", label: "(UTC+13:00) Tonga" }
];

export { TIMEZONES };