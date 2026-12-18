import type { Dayjs } from 'dayjs';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { dateKey, type CalendarDay } from '../lib/calendar';
import { calendarSurfaces, getSurfaceColors, type CalendarTournament } from '../lib/tournaments';
import { colors } from '../constants/theme';

const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
const weeks = [0, 1, 2, 3, 4, 5];
const bandHeight = 7;

interface CalendarYearProps {
  yearStart: Dayjs;
  today: Dayjs;
  days: Map<string, CalendarDay>;
  onSelectDay: (day: CalendarDay, event?: CalendarTournament) => void;
}

function DayCell({
  date,
  day,
  isToday,
  onSelectDay,
}: {
  date: Dayjs;
  day: CalendarDay | undefined;
  isToday: boolean;
  onSelectDay: CalendarYearProps['onSelectDay'];
}) {
  const hasDeadline = (day?.deadlines.length ?? 0) > 0;
  const hasConflict = (day?.tournaments.length ?? 0) > 1;
  const label = [
    date.format('dddd, MMMM D'),
    isToday ? 'Today' : null,
    hasConflict ? 'Overlapping tournaments' : null,
    ...(day?.tournaments.map(({ event }) => event.name) ?? []),
    ...(day?.deadlines.map((event) => `Registration deadline for ${event.name}`) ?? []),
  ]
    .filter(Boolean)
    .join('. ');

  const content = (
    <>
      <View style={[styles.dayNumber, isToday && styles.today]}>
        <Text allowFontScaling={false} className="text-xs font-sans-semibold text-primary">
          {date.date()}
        </Text>
      </View>
      {hasDeadline && <View style={[styles.deadline, styles.dayDeadline]} />}
      {hasConflict && <View style={[styles.conflict, styles.dayConflict]} />}
    </>
  );

  if (!day) {
    return (
      <View accessible accessibilityLabel={label} style={styles.day}>
        {content}
      </View>
    );
  }
  return (
    <View style={styles.day}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        style={styles.dayTarget}
        onPress={() => onSelectDay(day)}
      >
        {content}
      </Pressable>
      {day.tournaments.map(({ event, lane }) => (
        <Pressable
          key={event.id}
          accessible={false}
          focusable={false}
          aria-hidden
          onPress={() => onSelectDay(day, event)}
          style={[
            styles.band,
            { top: 19 + lane * bandHeight, backgroundColor: getSurfaceColors(event.surface).fill },
            date.isSame(event.start, 'day') && styles.bandStart,
            date.isSame(event.end, 'day') && styles.bandEnd,
          ]}
        />
      ))}
    </View>
  );
}

function CalendarMonth({
  month,
  today,
  days,
  onSelectDay,
}: Omit<CalendarYearProps, 'yearStart'> & { month: Dayjs }) {
  const mondayOffset = (month.day() + 6) % 7;
  const monthLength = month.daysInMonth();

  return (
    <View className="min-w-0 flex-1 rounded-2xl border border-border bg-background p-2">
      <Text accessibilityRole="header" className="mb-2 px-1 text-sm font-sans-bold text-primary">
        {month.format('MMMM')}
      </Text>
      <View className="mb-1 flex-row" importantForAccessibility="no-hide-descendants" aria-hidden>
        {weekdays.map((weekday) => (
          <Text
            key={weekday}
            allowFontScaling={false}
            className="flex-1 text-center text-[10px] font-sans-bold text-muted-foreground"
          >
            {weekday.slice(0, 2)}
          </Text>
        ))}
      </View>
      {weeks.map((week) => {
        const cells = weekdays.map((weekday, index) => {
          const offset = week * 7 + index - mondayOffset;
          const date = offset >= 0 && offset < monthLength ? month.add(offset, 'day') : null;
          return { weekday, date, day: date ? days.get(dateKey(date)) : undefined };
        });
        const laneCount = Math.max(
          1,
          ...cells.flatMap(({ day }) => day?.tournaments.map(({ lane }) => lane + 1) ?? []),
        );

        return (
          <View key={week} className="flex-row" style={{ height: 23 + laneCount * bandHeight }}>
            {cells.map(({ weekday, date, day }) =>
              date ? (
                <DayCell
                  key={weekday}
                  date={date}
                  day={day}
                  isToday={date.isSame(today, 'day')}
                  onSelectDay={onSelectDay}
                />
              ) : (
                <View key={weekday} style={styles.day} />
              ),
            )}
          </View>
        );
      })}
    </View>
  );
}

export default function CalendarYear({ yearStart, ...monthProps }: CalendarYearProps) {
  return (
    <View className="gap-3">
      <View className="flex-row flex-wrap gap-x-3 gap-y-2">
        {Object.entries(calendarSurfaces).map(([surface, color]) => (
          <View key={surface} className="flex-row items-center gap-1">
            <View style={[styles.swatch, { backgroundColor: color.fill }]} />
            <Text className="text-xs font-sans-medium text-primary">{surface}</Text>
          </View>
        ))}
        <View className="flex-row items-center gap-1">
          <View style={[styles.swatch, styles.today]} />
          <Text className="text-xs font-sans-medium text-primary">Today</Text>
        </View>
        <View className="flex-row items-center gap-1">
          <View style={styles.deadline} />
          <Text className="text-xs font-sans-medium text-primary">Registration deadline</Text>
        </View>
        <View className="flex-row items-center gap-1">
          <View style={styles.conflict} />
          <Text className="text-xs font-sans-medium text-primary">Overlap</Text>
        </View>
      </View>
      {weeks.map((row) => (
        <View key={row} className="flex-row gap-2">
          <CalendarMonth month={yearStart.add(row * 2, 'month')} {...monthProps} />
          <CalendarMonth month={yearStart.add(row * 2 + 1, 'month')} {...monthProps} />
        </View>
      ))}
    </View>
  );
}

const styles = StyleSheet.create({
  day: { flex: 1, alignItems: 'center' },
  dayTarget: { ...StyleSheet.absoluteFill, alignItems: 'center' },
  dayNumber: {
    width: '100%',
    maxWidth: 20,
    height: 18,
    alignItems: 'center',
    justifyContent: 'center',
  },
  today: { borderWidth: 1, borderColor: colors.foreground, borderRadius: 9 },
  swatch: { width: 12, height: 9, borderRadius: 3 },
  band: { position: 'absolute', left: 0, right: 0, height: bandHeight - 1 },
  bandStart: { borderTopLeftRadius: 3, borderBottomLeftRadius: 3 },
  bandEnd: { borderTopRightRadius: 3, borderBottomRightRadius: 3 },
  deadline: { width: 4, height: 4, borderRadius: 2, backgroundColor: colors.foreground },
  dayDeadline: { position: 'absolute', top: 0, right: 0 },
  conflict: { width: 10, height: 2, backgroundColor: colors.destructive },
  dayConflict: { position: 'absolute', bottom: 1 },
});
