import React, { useState, useEffect } from 'react';
import moment from 'moment-hijri';
import { ArrowDownUp, History, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

export default function ConverterTab() {
  const [mode, setMode] = useState<'g2h' | 'h2g'>('g2h');
  const [gDate, setGDate] = useState(moment().format('YYYY-MM-DD'));
  const [hYear, setHYear] = useState(moment().iYear().toString());
  const [hMonth, setHMonth] = useState((moment().iMonth() + 1).toString());
  const [hDay, setHDay] = useState(moment().iDate().toString());

  const [history, setHistory] = useState<any[]>([]);

  useEffect(() => {
    const saved = localStorage.getItem('conversionHistory');
    if (saved) {
      setHistory(JSON.parse(saved));
    }
  }, []);

  const saveHistory = (newHistory: any[]) => {
    setHistory(newHistory);
    localStorage.setItem('conversionHistory', JSON.stringify(newHistory));
  };

  const toggleMode = () => {
    setMode(mode === 'g2h' ? 'h2g' : 'g2h');
  };

  const handleConvert = () => {
    let result = '';
    let input = '';
    let dayName = '';
    
    if (mode === 'g2h') {
      const m = moment(gDate, 'YYYY-MM-DD');
      m.locale('ar-SA');
      dayName = m.format('dddd');
      result = m.format('iD iMMMM iYYYY هـ');
      
      const mEn = moment(gDate, 'YYYY-MM-DD');
      mEn.locale('en');
      input = mEn.format('D MMMM YYYY');
    } else {
      const m = moment(`${hYear}/${hMonth}/${hDay}`, 'iYYYY/iM/iD');
      m.locale('ar-SA');
      dayName = m.format('dddd');
      
      const mEn = moment(`${hYear}/${hMonth}/${hDay}`, 'iYYYY/iM/iD');
      mEn.locale('en');
      result = mEn.format('D MMMM YYYY');
      
      input = m.format('iD iMMMM iYYYY هـ');
    }

    const newEntry = { input, result, dayName, id: Date.now() };
    saveHistory([newEntry, ...history].slice(0, 10));
  };

  const clearHistory = () => {
    saveHistory([]);
  };

  return (
    <div className="p-4 max-w-md mx-auto space-y-6">
      <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mt-4">محول التاريخ</h2>

      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-700 relative overflow-hidden"
      >
        <div className="flex justify-between items-center mb-8 relative z-10">
          <span className={`text-lg font-bold transition-colors ${mode === 'g2h' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`}>ميلادي</span>
          <button 
            onClick={toggleMode} 
            className="p-3 bg-emerald-50 dark:bg-emerald-900/30 rounded-full text-emerald-600 dark:text-emerald-400 hover:bg-emerald-100 transition-colors shadow-sm"
          >
            <ArrowDownUp className="w-6 h-6" />
          </button>
          <span className={`text-lg font-bold transition-colors ${mode === 'h2g' ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400'}`}>هجري</span>
        </div>

        <div className="space-y-6 relative z-10">
          <AnimatePresence mode="wait">
            {mode === 'g2h' ? (
              <motion.div 
                key="g2h"
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
              >
                <label className="block text-sm font-bold text-slate-600 dark:text-slate-400 mb-2">اختر التاريخ الميلادي</label>
                <input 
                  type="date" 
                  value={gDate}
                  onChange={(e) => setGDate(e.target.value)}
                  className="w-full p-4 rounded-2xl border-2 border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:border-emerald-500 focus:ring-0 outline-none text-lg font-bold"
                />
              </motion.div>
            ) : (
              <motion.div 
                key="h2g"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="grid grid-cols-3 gap-3"
              >
                <div>
                  <label className="block text-sm font-bold text-slate-600 dark:text-slate-400 mb-2">اليوم</label>
                  <input type="number" min="1" max="30" value={hDay} onChange={(e) => setHDay(e.target.value)} className="w-full p-4 rounded-2xl border-2 border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:border-emerald-500 outline-none text-center text-lg font-bold" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-600 dark:text-slate-400 mb-2">الشهر</label>
                  <input type="number" min="1" max="12" value={hMonth} onChange={(e) => setHMonth(e.target.value)} className="w-full p-4 rounded-2xl border-2 border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:border-emerald-500 outline-none text-center text-lg font-bold" />
                </div>
                <div>
                  <label className="block text-sm font-bold text-slate-600 dark:text-slate-400 mb-2">السنة</label>
                  <input type="number" value={hYear} onChange={(e) => setHYear(e.target.value)} className="w-full p-4 rounded-2xl border-2 border-slate-100 dark:border-slate-700 bg-slate-50 dark:bg-slate-900 text-slate-800 dark:text-slate-200 focus:border-emerald-500 outline-none text-center text-lg font-bold" />
                </div>
              </motion.div>
            )}
          </AnimatePresence>

          <button 
            onClick={handleConvert}
            className="w-full py-4 bg-emerald-600 hover:bg-emerald-700 text-white rounded-2xl font-bold text-lg transition-colors shadow-lg shadow-emerald-600/30"
          >
            تحويل التاريخ
          </button>
        </div>

        <AnimatePresence>
          {history.length > 0 && (
            <motion.div 
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              className="mt-6 pt-6 border-t border-slate-100 dark:border-slate-700 text-center"
            >
              <p className="text-sm font-bold text-emerald-600/80 dark:text-emerald-400/80 mb-2">{history[0].input}</p>
              <h3 className="text-3xl font-bold text-emerald-700 dark:text-emerald-300 mb-1">{history[0].result}</h3>
              <p className="text-lg text-slate-500 dark:text-slate-400">{history[0].dayName}</p>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {history.length > 0 && (
        <motion.div 
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="space-y-4"
        >
          <div className="flex items-center justify-between text-slate-600 dark:text-slate-400 px-2">
            <div className="flex items-center gap-2">
              <History className="w-5 h-5" />
              <h3 className="font-bold text-lg">سجل التحويلات</h3>
            </div>
            <button onClick={clearHistory} className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
              <Trash2 className="w-5 h-5" />
            </button>
          </div>
          <div className="space-y-3">
            {history.map((item, index) => (
              <motion.div 
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.05 }}
                key={item.id} 
                className="p-4 bg-white dark:bg-slate-800 rounded-2xl border border-slate-100 dark:border-slate-700 flex flex-col gap-1 shadow-sm"
              >
                <div className="flex justify-between items-center">
                  <span className="text-sm text-slate-500 dark:text-slate-400">{item.input}</span>
                  <span className="text-xs font-bold text-slate-400">{item.dayName}</span>
                </div>
                <span className="font-bold text-lg text-emerald-600 dark:text-emerald-400">{item.result}</span>
              </motion.div>
            ))}
          </div>
        </motion.div>
      )}
    </div>
  );
}
