import React, { useState, useEffect } from 'react';
import { Compass, Clock, Activity, MapPin, AlertCircle } from 'lucide-react';
import axios from 'axios';
import { motion } from 'motion/react';
import moment from 'moment-hijri';

export default function ToolsTab() {
  const [prayerTimes, setPrayerTimes] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [locationError, setLocationError] = useState('');
  const [city, setCity] = useState('');
  const [heading, setHeading] = useState<number | null>(null);
  const [qiblaAngle, setQiblaAngle] = useState<number | null>(null);
  const [compassError, setCompassError] = useState('');

  useEffect(() => {
    fetchPrayerTimes();
    
    // Request device orientation
    const handleOrientation = (event: DeviceOrientationEvent) => {
      let alpha = event.alpha;
      let webkitAlpha = (event as any).webkitCompassHeading;
      
      if (webkitAlpha !== undefined && webkitAlpha !== null) {
        setHeading(webkitAlpha);
      } else if (alpha !== null) {
        // Convert alpha to compass heading
        setHeading(360 - alpha);
      }
    };

    if (window.DeviceOrientationEvent) {
      window.addEventListener('deviceorientation', handleOrientation, true);
    } else {
      setCompassError('البوصلة غير مدعومة في جهازك');
    }

    return () => {
      window.removeEventListener('deviceorientation', handleOrientation, true);
    };
  }, []);

  const requestCompassPermission = async () => {
    if (typeof (DeviceOrientationEvent as any).requestPermission === 'function') {
      try {
        const permissionState = await (DeviceOrientationEvent as any).requestPermission();
        if (permissionState === 'granted') {
          setCompassError('');
        } else {
          setCompassError('تم رفض إذن البوصلة');
        }
      } catch (error) {
        setCompassError('حدث خطأ أثناء طلب إذن البوصلة');
      }
    }
  };

  const fetchPrayerTimes = () => {
    if ("geolocation" in navigator) {
      setLoading(true);
      setLocationError('');
      navigator.geolocation.getCurrentPosition(
        async (position) => {
          try {
            const { latitude, longitude } = position.coords;
            const response = await axios.get(`https://api.aladhan.com/v1/timings?latitude=${latitude}&longitude=${longitude}&method=4`);
            setPrayerTimes(response.data.data.timings);
            
            // Calculate Qibla angle
            const qiblaRes = await axios.get(`https://api.aladhan.com/v1/qibla/${latitude}/${longitude}`);
            setQiblaAngle(qiblaRes.data.data.direction);
            
            // Try to get city name
            try {
              const geoRes = await axios.get(`https://api.bigdatacloud.net/data/reverse-geocode-client?latitude=${latitude}&longitude=${longitude}&localityLanguage=ar`);
              setCity(geoRes.data.city || geoRes.data.locality || 'موقعك الحالي');
            } catch (e) {
              setCity('موقعك الحالي');
            }
            
            setLoading(false);
          } catch (error) {
            setLocationError('فشل في جلب أوقات الصلاة. يرجى التحقق من اتصالك بالإنترنت.');
            setLoading(false);
          }
        },
        (error) => {
          setLocationError('يرجى تفعيل خدمات الموقع لمعرفة أوقات الصلاة بدقة.');
          setLoading(false);
        },
        { timeout: 10000 }
      );
    } else {
      setLocationError('خدمة تحديد الموقع غير مدعومة في متصفحك.');
    }
  };

  // Calculate rotation for Qibla arrow
  const qiblaRotation = (heading !== null && qiblaAngle !== null) ? (qiblaAngle - heading) : 0;

  return (
    <div className="p-4 max-w-md mx-auto space-y-6">
      <h2 className="text-2xl font-bold text-slate-800 dark:text-slate-200 mt-4">أدوات إسلامية</h2>

      {/* Prayer Times */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-700 relative overflow-hidden"
      >
        <div className="absolute top-0 right-0 w-32 h-32 bg-emerald-50 dark:bg-emerald-900/10 rounded-bl-full -z-10"></div>
        
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-100 dark:bg-emerald-900/50 rounded-xl">
              <Clock className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            </div>
            <div>
              <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">أوقات الصلاة</h3>
              {city && <p className="text-xs text-slate-500 flex items-center gap-1"><MapPin className="w-3 h-3" /> {city}</p>}
            </div>
          </div>
          {locationError && (
            <button onClick={fetchPrayerTimes} className="text-xs text-emerald-600 font-bold bg-emerald-50 px-3 py-1 rounded-lg">
              إعادة المحاولة
            </button>
          )}
        </div>

        {loading ? (
          <div className="flex justify-center p-8">
            <div className="animate-spin rounded-full h-10 w-10 border-4 border-emerald-100 border-t-emerald-600"></div>
          </div>
        ) : locationError ? (
          <div className="flex items-start gap-3 p-4 text-amber-700 bg-amber-50 dark:bg-amber-900/20 dark:text-amber-400 rounded-2xl text-sm border border-amber-200 dark:border-amber-800/50">
            <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" />
            <p>{locationError}</p>
          </div>
        ) : prayerTimes ? (
          <div className="grid grid-cols-5 gap-2 text-center">
            <PrayerCard name="الفجر" time={prayerTimes.Fajr} />
            <PrayerCard name="الظهر" time={prayerTimes.Dhuhr} />
            <PrayerCard name="العصر" time={prayerTimes.Asr} />
            <PrayerCard name="المغرب" time={prayerTimes.Maghrib} />
            <PrayerCard name="العشاء" time={prayerTimes.Isha} />
          </div>
        ) : null}
      </motion.div>

      {/* Qibla Compass */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-700 text-center relative overflow-hidden"
      >
        <div className="flex items-center justify-between mb-6">
          <div className="flex items-center gap-3">
            <div className="p-2 bg-emerald-100 dark:bg-emerald-900/50 rounded-xl">
              <Compass className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
            </div>
            <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">اتجاه القبلة</h3>
          </div>
          {typeof (DeviceOrientationEvent as any)?.requestPermission === 'function' && (
            <button onClick={requestCompassPermission} className="text-xs text-emerald-600 font-bold bg-emerald-50 px-3 py-1 rounded-lg">
              تفعيل البوصلة
            </button>
          )}
        </div>
        
        {compassError && (
          <div className="text-xs text-amber-600 mb-4">{compassError}</div>
        )}

        <div className="w-56 h-56 mx-auto border-8 border-slate-50 dark:border-slate-900 rounded-full flex items-center justify-center relative shadow-inner bg-emerald-50/50 dark:bg-emerald-900/10">
          <motion.div 
            style={{ rotate: heading !== null ? -heading : 0 }}
            className="absolute inset-0 flex items-center justify-center"
          >
            <div className="absolute top-4 text-emerald-600 font-bold text-sm">ش</div>
            <div className="absolute bottom-4 text-slate-400 text-sm">ج</div>
            <div className="absolute right-4 text-slate-400 text-sm">ق</div>
            <div className="absolute left-4 text-slate-400 text-sm">غ</div>
          </motion.div>
          
          <motion.div 
            style={{ rotate: qiblaRotation }}
            className="relative z-10"
          >
            <Compass className="w-28 h-28 text-emerald-600 drop-shadow-lg" />
            <div className="absolute top-1/2 left-1/2 w-3 h-3 bg-emerald-800 rounded-full transform -translate-x-1/2 -translate-y-1/2"></div>
          </motion.div>
        </div>
        <p className="text-sm text-slate-500 mt-6 font-medium">
          {heading === null ? 'قم بتدوير الهاتف لمعرفة اتجاه القبلة' : 'يشير السهم الأخضر إلى اتجاه القبلة'}
        </p>
      </motion.div>

      {/* Fasting Tracker */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.2 }}
        className="bg-white dark:bg-slate-800 rounded-3xl p-6 shadow-sm border border-slate-100 dark:border-slate-700"
      >
         <div className="flex items-center gap-3 mb-6">
          <div className="p-2 bg-emerald-100 dark:bg-emerald-900/50 rounded-xl">
            <Activity className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
          </div>
          <h3 className="text-lg font-bold text-slate-800 dark:text-slate-200">متتبع الصيام</h3>
        </div>
        <div className="space-y-3">
          <div className="flex justify-between items-center p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-700/50">
            <span className="font-bold text-slate-700 dark:text-slate-300">الأيام البيض (13, 14, 15)</span>
            <span className="text-xs font-bold bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 px-3 py-1.5 rounded-lg">قريباً</span>
          </div>
          <div className="flex justify-between items-center p-4 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-700/50">
            <span className="font-bold text-slate-700 dark:text-slate-300">الاثنين والخميس</span>
            <span className="text-xs font-bold bg-emerald-100 dark:bg-emerald-900/50 text-emerald-700 dark:text-emerald-300 px-3 py-1.5 rounded-lg">تذكير</span>
          </div>
        </div>
      </motion.div>

      {/* Hijri Age Calculator */}
      <motion.div 
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.3 }}
        className="bg-emerald-600 rounded-3xl p-6 shadow-md text-white relative overflow-hidden"
      >
        <div className="absolute top-0 left-0 w-32 h-32 bg-white/10 rounded-br-full -z-0"></div>
        <div className="relative z-10">
          <h3 className="text-lg font-bold mb-2">حاسبة العمر الهجري</h3>
          <p className="text-emerald-100 text-sm mb-4">اكتشف عمرك الحقيقي بالتقويم الهجري</p>
          
          <div className="space-y-4">
            <div>
              <label className="block text-sm text-emerald-100 mb-1 font-medium">تاريخ ميلادك الميلادي</label>
              <input 
                type="date" 
                id="birthDate"
                className="w-full p-3 rounded-xl border-none bg-white/20 text-white placeholder-emerald-200 focus:ring-2 focus:ring-white outline-none"
              />
            </div>
            <button 
              onClick={() => {
                const birthDate = (document.getElementById('birthDate') as HTMLInputElement).value;
                if (birthDate) {
                  const birthMoment = moment(birthDate, 'YYYY-MM-DD');
                  const today = moment();
                  
                  // Calculate Hijri age
                  const hYears = today.iYear() - birthMoment.iYear();
                  let hMonths = today.iMonth() - birthMoment.iMonth();
                  
                  if (hMonths < 0 || (hMonths === 0 && today.iDate() < birthMoment.iDate())) {
                    hMonths += 12;
                  }
                  
                  const resultEl = document.getElementById('ageResult');
                  if (resultEl) {
                    resultEl.innerText = `عمرك الهجري هو: ${hYears} سنة و ${hMonths} شهر`;
                    resultEl.classList.remove('hidden');
                  }
                }
              }}
              className="w-full py-3 bg-white text-emerald-700 rounded-2xl font-bold hover:bg-emerald-50 transition-colors shadow-sm"
            >
              احسب الآن
            </button>
            <div id="ageResult" className="hidden mt-4 p-4 bg-white/20 rounded-xl text-center font-bold text-lg"></div>
          </div>
        </div>
      </motion.div>
    </div>
  );
}

function PrayerCard({ name, time }: { name: string, time: string }) {
  // Format time (remove timezone info if any, just keep HH:MM)
  const formattedTime = time.split(' ')[0];
  
  return (
    <div className="flex flex-col items-center p-3 bg-slate-50 dark:bg-slate-900 rounded-2xl border border-slate-100 dark:border-slate-700/50">
      <span className="text-xs font-bold text-slate-500 dark:text-slate-400 mb-2">{name}</span>
      <span className="font-bold text-emerald-700 dark:text-emerald-400 text-sm">{formattedTime}</span>
    </div>
  );
}
