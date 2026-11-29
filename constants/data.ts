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

export const CALENDAR_TOURNAMENTS: CalendarEventCardProps[] = [
    {
        id: "saarlouis-m15-2026",
        name: "Saarlouis Open",
        type: "M15",
        surface: "Clay",
        country: "Germany",
        location: "Saarlouis",
        startDate: "2026-06-16",
        endDate: "2026-06-22",
        status: "Played",
        registrationDeadline: "2026-06-04",
    },
    {
        id: "saarlouis-m25-2026",
        name: "Saarlouis International",
        type: "M25",
        surface: "Clay",
        country: "Germany",
        location: "Saarlouis",
        startDate: "2026-06-23",
        endDate: "2026-06-29",
        status: "Played",
        registrationDeadline: "2026-06-11",
    },
    {
        id: "alkmaar-m15-2026",
        name: "Alkmaar Open",
        type: "M15",
        surface: "Clay",
        country: "Netherlands",
        location: "Alkmaar",
        startDate: "2026-06-30",
        endDate: "2026-07-06",
        status: "Played",
        registrationDeadline: "2026-06-18",
    },
    {
        id: "orlando-m15-2026",
        name: "Orlando Open",
        type: "M15",
        surface: "Hard",
        country: "United States",
        location: "Orlando",
        startDate: "2026-12-14",
        endDate: "2026-12-20",
        status: "Registered",
        registrationDeadline: "2026-12-02",
    },
    {
        id: "tampa-m25-2026",
        name: "Tampa International",
        type: "M25",
        surface: "Clay",
        country: "United States",
        location: "Tampa",
        startDate: "2026-12-19",
        endDate: "2026-12-24",
        status: "Planned",
        registrationDeadline: "2026-12-07",
    },
];
