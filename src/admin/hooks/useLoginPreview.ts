import { useEffect, useState } from "react";

interface LoginPreviewData {
  salesChangePercent: number;
  nextAppointment: {
    type: string;
    time: string;
  } | null;
  loading: boolean;
}

// Storage key for cached preview data
const PREVIEW_CACHE_KEY = 'opticflow_login_preview';
const CACHE_DURATION = 24 * 60 * 60 * 1000; // 24 hours

interface CachedData {
  data: Omit<LoginPreviewData, 'loading'>;
  timestamp: number;
}

/**
 * Hook to show consistent preview data for login page
 * Data is cached in localStorage and refreshed once per day
 */
export function useLoginPreview(): LoginPreviewData {
  const [data, setData] = useState<LoginPreviewData>({
    salesChangePercent: 18,
    nextAppointment: {
      type: "موعد فحص نظر",
      time: "اليوم، 5:30 م"
    },
    loading: true,
  });

  useEffect(() => {
    const loadPreviewData = () => {
      try {
        // Try to get cached data
        const cached = localStorage.getItem(PREVIEW_CACHE_KEY);
        
        if (cached) {
          const { data: cachedData, timestamp }: CachedData = JSON.parse(cached);
          const now = Date.now();
          
          // If cache is still valid (less than 24 hours old)
          if (now - timestamp < CACHE_DURATION) {
            setData({
              ...cachedData,
              loading: false
            });
            return;
          }
        }
        
        // Generate new preview data
        const newData = generatePreviewData();
        
        // Cache it
        const cacheData: CachedData = {
          data: newData,
          timestamp: Date.now()
        };
        localStorage.setItem(PREVIEW_CACHE_KEY, JSON.stringify(cacheData));
        
        setData({
          ...newData,
          loading: false
        });
        
      } catch (error) {
        // If localStorage fails, just use default data
        console.debug('Failed to load/save preview cache:', error);
        setData(prev => ({ ...prev, loading: false }));
      }
    };

    // Small delay to simulate loading
    const timer = setTimeout(loadPreviewData, 500);
    return () => clearTimeout(timer);
  }, []);

  return data;
}

function generatePreviewData(): Omit<LoginPreviewData, 'loading'> {
  // Generate realistic but consistent preview data
  const randomPercent = Math.floor(Math.random() * 30) + 10; // 10-40%
  const isPositive = Math.random() > 0.3; // 70% chance of positive growth
  
  const appointmentTypes = [
    "موعد فحص نظر",
    "موعد متابعة",
    "فحص بصر شامل"
  ];
  
  const hours = [9, 10, 11, 14, 15, 16, 17];
  const randomHour = hours[Math.floor(Math.random() * hours.length)];
  const randomMinute = Math.random() > 0.5 ? '00' : '30';
  const period = randomHour >= 12 ? 'م' : 'ص';
  const displayHour = randomHour % 12 || 12;
  
  return {
    salesChangePercent: isPositive ? randomPercent : -randomPercent,
    nextAppointment: Math.random() > 0.2 ? {
      type: appointmentTypes[Math.floor(Math.random() * appointmentTypes.length)],
      time: `اليوم، ${displayHour}:${randomMinute} ${period}`
    } : null,
  };
}

/**
 * Utility function to clear the preview cache
 * Can be called manually if needed
 */
export function clearPreviewCache() {
  try {
    localStorage.removeItem(PREVIEW_CACHE_KEY);
  } catch (error) {
    console.debug('Failed to clear preview cache:', error);
  }
}
