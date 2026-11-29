import React from 'react';
import { View, Text , Image } from 'react-native';
import {
  formatDateRange,
  formatMonth,
  formatDay,
  formatWeekday,
} from '../lib/utils';

export default function ScheduleEventCard({ type, surface, country, location, startDate, endDate, iconCalendar, iconChevronRight }: ScheduleEventCardProps) {
  return (
    <View className="next-event-card">
      <View className="next-event-main active:opacity-70">
        <View className="next-event-date">
          <Text className="next-event-date-label">{formatMonth(startDate)}</Text>
          <Text className="next-event-date-day">{formatDay(startDate)}</Text>
          <Text className="next-event-date-label">{formatWeekday(startDate)}</Text>
        </View>

        <View className="next-event-info">
          <View className="event-tag">
            <Text className="event-tag-text">{type} · {surface.toUpperCase()}</Text>
          </View>
          <Text className="next-event-title">{type} {location}</Text>
          <Text className="next-event-subtitle">{location}, {country}</Text>
        </View>

        <Image 
          source={iconChevronRight}
          className="next-event-chevron"
          resizeMode="contain" 
        />
      </View>

      <View className="next-event-footer">
        <View className="next-event-footer-item">
          <Image
            source={iconCalendar}
            className="next-event-footer-icon"
            resizeMode="contain"
          />
          <Text className="next-event-footer-text">{formatDateRange(startDate, endDate)}</Text>
        </View>
      </View>
    </View>
  );
}