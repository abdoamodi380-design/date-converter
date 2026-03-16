import moment from 'moment-hijri';

moment.locale('ar-SA');

export const getTodayHijri = () => {
  const m = moment();
  m.locale('ar-SA');
  return m.format('iD iMMMM iYYYY');
};

export const getTodayGregorian = () => {
  const m = moment();
  m.locale('en');
  return m.format('D MMMM YYYY');
};

export const getDayName = () => {
  const m = moment();
  m.locale('ar-SA');
  return m.format('dddd');
};

export const convertGregorianToHijri = (date: string) => {
  const m = moment(date, 'YYYY-MM-DD');
  m.locale('ar-SA');
  return m.format('iD iMMMM iYYYY');
};

export const convertHijriToGregorian = (iYear: number, iMonth: number, iDate: number) => {
  const m = moment(`${iYear}/${iMonth}/${iDate}`, 'iYYYY/iM/iD');
  m.locale('en');
  return m.format('D MMMM YYYY');
};

// Calculate days left for an event
export const getDaysLeft = (targetDate: string) => {
  const target = moment(targetDate, 'YYYY-MM-DD');
  const today = moment();
  return target.diff(today, 'days');
};

export const getUpcomingEvents = () => {
  const currentYear = moment().iYear();
  
  const events = [
    { name: 'رمضان المبارك', iMonth: 9, iDay: 1 },
    { name: 'عيد الفطر', iMonth: 10, iDay: 1 },
    { name: 'يوم عرفة', iMonth: 12, iDay: 9 },
    { name: 'عيد الأضحى', iMonth: 12, iDay: 10 },
    { name: 'رأس السنة الهجرية', iMonth: 1, iDay: 1 },
    { name: 'عاشوراء', iMonth: 1, iDay: 10 },
    { name: 'المولد النبوي', iMonth: 3, iDay: 12 },
  ];

  const upcoming = events.map(event => {
    let eventMoment = moment(`${currentYear}/${event.iMonth}/${event.iDay}`, 'iYYYY/iM/iD');
    if (eventMoment.isBefore(moment().startOf('day'))) {
      eventMoment = moment(`${currentYear + 1}/${event.iMonth}/${event.iDay}`, 'iYYYY/iM/iD');
    }
    
    // Create a new moment instance for formatting to avoid locale pollution
    const arMoment = moment(eventMoment);
    arMoment.locale('ar-SA');
    
    const enMoment = moment(eventMoment);
    enMoment.locale('en');
    
    return {
      name: event.name,
      hijriDate: arMoment.format('iD iMMMM iYYYY'),
      gregorianDate: enMoment.format('D MMMM YYYY'),
      daysLeft: eventMoment.diff(moment().startOf('day'), 'days')
    };
  }).sort((a, b) => a.daysLeft - b.daysLeft);

  return upcoming.slice(0, 3);
};
