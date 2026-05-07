type TimeSlot = { startTime: string; endTime: string };

export type WeeklyAvailability = {
  [key: number]: TimeSlot[];
};
