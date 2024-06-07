/* eslint-disable jsx-a11y/label-has-associated-control */
import { useDateSelect } from 'react-ymd-date-select';
import style from './dropdown.module.scss';

interface CustomDateSelectProps {
  onChange: (value: string) => void;
  date: string;
  firstYear?: number;
}
export function CustomDateSelect({ onChange, date, firstYear } : CustomDateSelectProps) {
  const dateSelect = useDateSelect(date, onChange, { firstYear });
  return (
    <div className={style.dropdown}>
      <label>
        Month
        <select
          value={dateSelect.monthValue}
          onChange={dateSelect.onMonthChange}
        >
          {dateSelect.monthOptions.map((monthOption) => (
            <option key={monthOption.value} value={monthOption.value}>
              {monthOption.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Day
        <select value={dateSelect.dayValue} onChange={dateSelect.onDayChange}>
          {dateSelect.dayOptions.map((dayOption) => (
            <option key={dayOption.value} value={dayOption.value}>
              {dayOption.label}
            </option>
          ))}
        </select>
      </label>
      <label>
        Year
        <select value={dateSelect.yearValue} onChange={dateSelect.onYearChange}>
          {dateSelect.yearOptions.map((yearOption) => (
            <option key={yearOption.value} value={yearOption.value}>
              {yearOption.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

CustomDateSelect.defaultProps = {
  firstYear: 1900
};
