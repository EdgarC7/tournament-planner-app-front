import type {ImageSourcePropType} from 'react-native';

declare global {
    interface TabIconProps {
        focused: boolean;
        icon: ImageSourcePropType;
    }

    interface ListHeadingProps {
        title: string;
        eyebrow?: string;
    }

    interface ScheduleEventCardProps {
        type: string;
        surface: string;
        country: string;
        location: string;
        startDate: string | Date;
        endDate: string | Date;
        iconCalendar: ImageSourcePropType;
        iconChevronRight: ImageSourcePropType;
    }

    interface TourOverviewCardsProps {
        icon: ImageSourcePropType
        value: string,
        label: string,
        iconBG: string
    }

    interface CalendarEventCardProps {
        id: string;
        name: string;
        type: string;
        surface: string;
        country: string;
        location: string;
        startDate: string | Date;
        endDate: string | Date;
        status: 'Planned' | 'Registered' | 'Played';
        registrationDeadline?: string | Date;
    }
}

export {};
