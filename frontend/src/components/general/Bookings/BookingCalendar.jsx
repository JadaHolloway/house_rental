import { useMemo, useState } from "react";
import AppointmentCard from "./AppointmentCard";
import "./styles/bookingCalendar.css";

function getDaysInMonth(year, monthIndex) {
  return new Date(year, monthIndex + 1, 0).getDate();
}

export default function BookingCalendar({ appointments = [], loading }) {
  const [currentMonth, setCurrentMonth] = useState(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), 1);
  });

  const weekdayLabels = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
  const today = new Date();

  const monthYearLabel = useMemo(
    () =>
      currentMonth.toLocaleDateString(undefined, {
        month: "long",
        year: "numeric",
      }),
    [currentMonth]
  );

  const days = useMemo(() => {
    const year = currentMonth.getFullYear();
    const monthIndex = currentMonth.getMonth();
    const totalDays = getDaysInMonth(year, monthIndex);
    const firstDayWeekday = new Date(year, monthIndex, 1).getDay();
    const cells = [];

    for (let i = 0; i < firstDayWeekday; i++) cells.push(null);
    for (let day = 1; day <= totalDays; day++) cells.push(day);

    return cells;
  }, [currentMonth]);

  const appointmentsByDay = useMemo(() => {
    const map = {};
    appointments.forEach((appt) => {
      if (!appt.appointment_date) return;
      const d = new Date(appt.appointment_date);
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      if (!map[key]) map[key] = [];
      map[key].push(appt);
    });

    Object.values(map).forEach((arr) =>
      arr.sort((a, b) =>
        String(a.appointment_time || "").localeCompare(
          String(b.appointment_time || "")
        )
      )
    );

    return map;
  }, [appointments]);

  const isSameDay = (d1, d2) =>
    d1.getFullYear() === d2.getFullYear() &&
    d1.getMonth() === d2.getMonth() &&
    d1.getDate() === d2.getDate();

  const goPrevMonth = () => {
    setCurrentMonth((prev) => {
      const y = prev.getFullYear();
      const m = prev.getMonth();
      return new Date(y, m - 1, 1);
    });
  };

  const goNextMonth = () => {
    setCurrentMonth((prev) => {
      const y = prev.getFullYear();
      const m = prev.getMonth();
      return new Date(y, m + 1, 1);
    });
  };

  if (loading) {
    return <div className="booking-calendar loading">Loading calendar…</div>;
  }

  return (
    <div className="booking-calendar">
      <div className="booking-calendar__header-row">
        <span className="booking-calendar__month-label">{monthYearLabel}</span>
        <div className="booking-calendar__month-nav">
          <button
            type="button"
            className="booking-calendar__month-button"
            onClick={goPrevMonth}
          >
            ◀
          </button>
          <button
            type="button"
            className="booking-calendar__month-button"
            onClick={goNextMonth}
          >
            ▶
          </button>
        </div>
      </div>

      <div className="booking-calendar__weekday-row">
        {weekdayLabels.map((w) => (
          <div key={w} className="booking-calendar__weekday-cell">
            {w}
          </div>
        ))}
      </div>

      <div className="booking-calendar__grid">
        {days.map((day, idx) => {
          if (day === null) {
            return (
              <div
                key={`empty-${idx}`}
                className="booking-calendar__day-cell booking-calendar__day-cell--empty"
              />
            );
          }

          const dateObj = new Date(
            currentMonth.getFullYear(),
            currentMonth.getMonth(),
            day
          );
          const key = `${dateObj.getFullYear()}-${dateObj.getMonth()}-${dateObj.getDate()}`;
          const appts = appointmentsByDay[key] || [];
          const isToday = isSameDay(dateObj, today);

          return (
            <div key={key} className="booking-calendar__day-cell">
              <div className="booking-calendar__day-header">
                <span className="booking-calendar__day-number">{day}</span>
                {isToday && (
                  <span className="booking-calendar__today-badge">Today</span>
                )}
              </div>
              <div className="booking-calendar__day-body">
                {appts.map((appt) => (
                  <AppointmentCard key={appt.appointment_id} appt={appt} />
                ))}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
