import React, { useState, useEffect } from 'react';
import { getTodayHijri, getTodayGregorian, getDayName, getUpcomingEvents } from '../utils/dateUtils';
import { Moon, Bell } from 'lucide-react';
import { motion } from 'motion/react';

interface EventData {
  name: string;
  hijriDate: string;
  gregorianDate: string;
  daysLeft: number;
}

export default function Dashboard() {
  const [quote] = useState("إِنَّ الصَّلَاةَ كَانَتْ عَلَى الْمُؤْمِنِينَ كِتَابًا مَّوْقُوتًا");
  const [events, setEvents] = useState<EventData[]>([]);

  useEffect(() => {
    setEvents(getUpcomingEvents());
  }, []);

  return (
    <div className="p-4 max-w-md mx-auto space-y-6">
      <header className="flex justify-between items-center py-4">
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-full bg-emerald-600 flex items-center justify-center text-white shadow-md shadow-emerald-600/30">
            <Moon className="w-6 h-6" />
          </div>
          <h1 className="text-xl font-bold text-emerald-800 dark:text-emerald-400">محول التاريخ الذكي</h1>
        </div>
        <button className="p-2 rounded-full bg-white dark:bg-slate-800 text-slate-600 dark:text-slate-300 shadow-sm border border-slate-100 dark:border-slate-700">
          <Bell className="w-5 h-5" />
        </button>
      </header>

      {/* Quote of the Day */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-gradient-to-br from-emerald-600 to-emerald-800 rounded-3xl p-6 text-white shadow-lg relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 opacity-10 transform -translate-x-4 -translate-y-4">
          <Moon className="w-32 h-32" />
        </div>
        <p className="text-xl text-center font-arabic leading-relaxed relative z-10">"{quote}"</p>
      </motion.div>

      {/* Today's Date Widget */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-700 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-50 dark:bg-emerald-900/20 rounded-bl-full -z-10"></div>
        <div className="text-center space-y-2 relative z-10">
          <h2 className="text-3xl font-bold text-emerald-600 dark:text-emerald-400">{getDayName()}</h2>
          <p className="text-2xl font-bold text-slate-800 dark:text-slate-200">{getTodayHijri()} هـ</p>
          <div className="h-px w-24 bg-emerald-200 dark:bg-emerald-800 mx-auto my-3"></div>
          <p className="text-lg text-slate-500 dark:text-slate-400">{getTodayGregorian()}</p>
        </div>
      </motion.div>

      {/* Upcoming Events */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="space-y-4"
      >
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">أحداث إسلامية قادمة</h3>
        </div>
        <div className="space-y-3">
          {events.map((event, idx) => (
            <EventCard key={idx} name={event.name} date={event.hijriDate} daysLeft={event.daysLeft} />
          ))}
        </div>
      </motion.div>
    </div>
  );
}

function EventCard({ name, date, daysLeft }: { key?: React.Key, name: string, date: string, daysLeft: number }) {
  return (
    <div className="flex items-center justify-between p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 shadow-sm hover:shadow-md transition-shadow">
      <div>
        <h4 className="font-bold text-slate-800 dark:text-slate-200">{name}</h4>
        <p className="text-sm text-slate-500 dark:text-slate-400">{date}</p>
      </div>
      <div className="text-center bg-emerald-50 dark:bg-emerald-900/30 px-4 py-2 rounded-xl border border-emerald-100 dark:border-emerald-800/50">
        <span className="block text-xl font-bold text-emerald-600 dark:text-emerald-400">{daysLeft}</span>
        <span className="text-xs font-bold text-emerald-600/80 dark:text-emerald-400/80">يوم</span>
      </div>
    </div>
  );
}
