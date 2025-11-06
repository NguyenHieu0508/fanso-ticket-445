import moment from 'moment';

export function formatDate(date: Date, format = 'MM/DD/YY HH:mm') {
  return moment(date).format(format);
}

export function nowIsBefore(date: Date) {
  return moment().isBefore(date);
}

export function formatNumberTimestamp(timestamp: number, format = 'MM/DD/YY HH:mm') {
  const m = (typeof timestamp === 'number' || /^\d+$/.test(String(timestamp)))
    ? moment.unix(Number(timestamp))
    : moment(timestamp);
  return m.format(format);
}
