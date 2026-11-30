import React, { useState, useRef, useEffect } from 'react';
import { Calendar as CalendarIcon, ChevronLeft, ChevronRight, Clock, Info, CheckCircle, Compass } from 'lucide-react';

const MONTH_NAMES = [
  'January', 'February', 'March', 'April', 'May', 'June',
  'July', 'August', 'September', 'October', 'November', 'December'
];

const DAYS_OF_WEEK = ['Su', 'Mo', 'Tu', 'We', 'Th', 'Fr', 'Sa'];

export default function DatePicker({
  selectedDate,
  value,
  onDateChange,
  onChange,
  id = 'departure_date',
  label = 'Departure Date',
  placeholder = 'Select your travel date'
}) {
  const [isOpen, setIsOpen] = useState(false);
  const containerRef = useRef(null);

  const activeDate = selectedDate || value;
  const triggerChange = onDateChange || onChange || (() => {});

  // Today reference at midnight
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  // Active view month & year in calendar navigation
  const initialDate = activeDate ? new Date(activeDate) : new Date();
  const [viewYear, setViewYear] = useState(initialDate.getFullYear());
  const [viewMonth, setViewMonth] = useState(initialDate.getMonth());

  // Close calendar when clicking outside
  useEffect(() => {
    const handleClickOutside = (e) => {
      if (containerRef.current && !containerRef.current.contains(e.target)) {
        setIsOpen(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  // When activeDate changes externally, sync view if calendar opened
  useEffect(() => {
    if (activeDate) {
      const d = new Date(activeDate);
      if (!isNaN(d.getTime())) {
        setViewYear(d.getFullYear());
        setViewMonth(d.getMonth());
      }
    }
  }, [activeDate]);

  // Navigate months
  const handlePrevMonth = () => {
    if (viewMonth === 0) {
      setViewMonth(11);
      setViewYear((prev) => prev - 1);
    } else {
      setViewMonth((prev) => prev - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewMonth(0);
      setViewYear((prev) => prev + 1);
    } else {
      setViewMonth((prev) => prev + 1);
    }
  };

  // Generate dynamic year list from current year to current year + 10 (e.g. 2026 to 2036)
  const currentYear = today.getFullYear();
  const yearOptions = [];
  for (let y = currentYear; y <= currentYear + 10; y++) {
    yearOptions.push(y);
  }

  // Days calculation for current viewMonth & viewYear
  const firstDayOfMonth = new Date(viewYear, viewMonth, 1).getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();

  // Format date helper: "18 November 2026"
  const formatReadableDate = (dateObj) => {
    if (!dateObj) return '';
    const day = dateObj.getDate();
    const month = MONTH_NAMES[dateObj.getMonth()];
    const year = dateObj.getFullYear();
    return `${day} ${month} ${year}`;
  };

  // Convert to ISO string "YYYY-MM-DD"
  const toISODate = (dateObj) => {
    const y = dateObj.getFullYear();
    const m = String(dateObj.getMonth() + 1).padStart(2, '0');
    const d = String(dateObj.getDate()).padStart(2, '0');
    return `${y}-${m}-${d}`;
  };

  // Calculate days left from today
  const calculateDaysLeft = (targetDate) => {
    if (!targetDate) return 0;
    const target = new Date(targetDate);
    target.setHours(0, 0, 0, 0);
    const diffTime = target.getTime() - today.getTime();
    return Math.max(1, Math.ceil(diffTime / (1000 * 60 * 60 * 24)));
  };

  const selectedDateObj = activeDate ? new Date(activeDate) : null;
  const daysLeft = selectedDateObj ? calculateDaysLeft(selectedDateObj) : null;

  // Handle day click
  const handleDaySelect = (dayNumber) => {
    const picked = new Date(viewYear, viewMonth, dayNumber);
    picked.setHours(0, 0, 0, 0);

    // Prevent selecting past dates
    if (picked < today) return;

    triggerChange(toISODate(picked));
    setIsOpen(false);
  };

  // AirfareIndex 3.0 Lead Time Horizon Categorization
  const getLeadTimeInfo = (days) => {
    if (days === null || isNaN(days)) return null;
    if (days <= 30) {
      return {
        label: `Near-Term Yield (${days}d)`,
        badge: 'Near-Term (1-30d)',
        color: 'text-amber-400 bg-amber-500/10 border-amber-500/30'
      };
    }
    if (days <= 180) {
      return {
        label: `Medium-Term Market (${days}d)`,
        badge: 'Medium-Term (31-180d)',
        color: 'text-electric-400 bg-electric-500/10 border-electric-500/30'
      };
    }
    return {
      label: `Long-Range Scenario (${days}d)`,
      badge: 'Long-Range Scenario (181-365+d)',
      color: 'text-purple-400 bg-purple-500/10 border-purple-500/30'
    };
  };

  const leadInfo = getLeadTimeInfo(daysLeft);

  return (
    <div className="relative space-y-2" ref={containerRef}>
      {label && (
        <div className="flex items-center justify-between">
          <label htmlFor={id} className="block text-sm font-semibold text-slate-200">
            {label}
          </label>
          {daysLeft !== null && leadInfo && (
            <span className={`text-[10px] font-mono font-medium px-2 py-0.5 rounded-full border ${leadInfo.color}`}>
              {leadInfo.badge}
            </span>
          )}
        </div>
      )}

      {/* Date Picker Input Trigger */}
      <button
        type="button"
        id={id}
        onClick={() => setIsOpen(!isOpen)}
        className={`w-full flex items-center justify-between px-4 py-3 rounded-xl bg-aviation-900 border text-left transition-all duration-200 ${
          isOpen
            ? 'border-electric-500 ring-2 ring-electric-500/20'
            : 'border-aviation-750 hover:border-slate-500'
        }`}
      >
        <div className="flex items-center space-x-3 overflow-hidden">
          <CalendarIcon className="w-5 h-5 text-electric-400 flex-shrink-0" />
          <div className="truncate">
            {selectedDateObj ? (
              <span className="text-white font-medium text-sm block truncate">
                {formatReadableDate(selectedDateObj)}
              </span>
            ) : (
              <span className="text-slate-400 text-sm block truncate">{placeholder}</span>
            )}
          </div>
        </div>

        {daysLeft !== null && (
          <div className="flex items-center space-x-1.5 flex-shrink-0 ml-2">
            <span className="text-xs font-mono font-bold text-electric-400 bg-electric-500/10 px-2 py-0.5 rounded-md border border-electric-500/20">
              {daysLeft} {daysLeft === 1 ? 'day' : 'days'} left
            </span>
          </div>
        )}
      </button>

      {/* Interactive Dropdown Calendar Pane */}
      {isOpen && (
        <div className="absolute z-50 left-0 mt-1 w-full sm:w-80 p-4 rounded-2xl bg-aviation-900 border border-aviation-700 shadow-2xl backdrop-blur-xl animate-fadeIn">
          
          {/* Calendar Header: Month + Year Selectors */}
          <div className="flex items-center justify-between mb-4">
            <button
              type="button"
              onClick={handlePrevMonth}
              className="p-1.5 rounded-lg hover:bg-aviation-800 text-slate-300 hover:text-white transition"
              aria-label="Previous Month"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <div className="flex items-center space-x-2">
              <span className="text-sm font-bold text-white">
                {MONTH_NAMES[viewMonth]}
              </span>

              <select
                value={viewYear}
                onChange={(e) => setViewYear(parseInt(e.target.value, 10))}
                className="bg-aviation-800 border border-aviation-700 rounded-md text-xs font-semibold text-white px-2 py-1 focus:outline-none focus:border-electric-500"
              >
                {yearOptions.map((y) => (
                  <option key={y} value={y}>
                    {y}
                  </option>
                ))}
              </select>
            </div>

            <button
              type="button"
              onClick={handleNextMonth}
              className="p-1.5 rounded-lg hover:bg-aviation-800 text-slate-300 hover:text-white transition"
              aria-label="Next Month"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>

          {/* Day of Week Headers */}
          <div className="grid grid-cols-7 gap-1 text-center mb-2">
            {DAYS_OF_WEEK.map((d, idx) => (
              <span key={idx} className="text-[11px] font-semibold text-slate-400">
                {d}
              </span>
            ))}
          </div>

          {/* Days Grid */}
          <div className="grid grid-cols-7 gap-1">
            {/* Empty slots before first day of month */}
            {Array.from({ length: firstDayOfMonth }).map((_, i) => (
              <div key={`empty-${i}`} className="h-8 w-8" />
            ))}

            {/* Actual Month Days */}
            {Array.from({ length: daysInMonth }).map((_, i) => {
              const day = i + 1;
              const cellDate = new Date(viewYear, viewMonth, day);
              cellDate.setHours(0, 0, 0, 0);

              const isPast = cellDate < today;
              const isToday = cellDate.getTime() === today.getTime();
              const isSelected = selectedDateObj && cellDate.getTime() === selectedDateObj.getTime();

              return (
                <button
                  key={day}
                  type="button"
                  disabled={isPast}
                  onClick={() => handleDaySelect(day)}
                  className={`h-8 w-8 rounded-lg text-xs font-medium flex items-center justify-center transition-all ${
                    isPast
                      ? 'text-slate-600 cursor-not-allowed'
                      : isSelected
                      ? 'bg-electric-500 text-white font-bold shadow-md shadow-electric-500/30'
                      : isToday
                      ? 'border border-electric-400 text-electric-400 hover:bg-aviation-800'
                      : 'text-slate-200 hover:bg-aviation-800 hover:text-white'
                  }`}
                >
                  {day}
                </button>
              );
            })}
          </div>

          {/* Forecasting Horizon Guidance Footer */}
          <div className="mt-4 pt-3 border-t border-aviation-800 flex items-center justify-between text-[11px] text-slate-400">
            <span className="flex items-center space-x-1">
              <Clock className="w-3.5 h-3.5 text-electric-400" />
              <span>Universal Date Engine (1–365+d)</span>
            </span>
            <button
              type="button"
              onClick={() => {
                const tomorrow = new Date();
                tomorrow.setDate(tomorrow.getDate() + 14);
                triggerChange(toISODate(tomorrow));
                setIsOpen(false);
              }}
              className="text-electric-400 hover:text-electric-300 font-semibold"
            >
              Default (14d)
            </button>
          </div>

        </div>
      )}
    </div>
  );
}
