import {icons} from "./icons";

export const NUM_COLUMNS = 3;

export const tabs = [
    { name: "index", title: "Home", icon: icons.home },
    { name: "calendar", title: "Calendar", icon: icons.calendar },
    { name: "chat", title: "Chat", icon: icons.chat },
    { name: "profile", title: "Profile", icon: icons.user },
];

// -----DUMMY DAYA-----

export const HOME_USER = {
    name: "John Doe",
    email: "john.doe@example.com",
};

export const HOME_SCHEDULE: ScheduleEventCardProps = {
    type: "M15",
    surface: "Clay",
    country: "Germany",
    location: "Saarlouis",
    startDate: "2026-06-16",
    endDate: "2026-06-22",
    iconCalendar: icons.calendar,
    iconChevronRight: icons.chevronRight,
}

export const HOME_OVERVIEW: TourOverviewCardsProps[] = [
   { 
        icon: icons.racquet,
        value: "3",
        label: "Tournaments",
        iconBG: "bg-lime-100"
    },
    {
        icon: icons.tennisBall,
        value: "Clay",
        label: "Dominant Surface",
        iconBG: "bg-orange-100"
    },
    {
        icon: icons.world,
        value: "Europe",
        label: "Dominant Continent",
        iconBG: "bg-sky-100"
    }
]