import moment from 'moment';

export function formatDate(date: Date, format = 'MM/DD/YY HH:mm:ss') {
  return moment(date).format(format);
}

export function formatDateFromnow(date: Date) {
  return moment(date).fromNow();
}

export function dobToAge(date: Date) {
  return moment().diff(moment(date), 'years') > 0 && `${moment().diff(moment(date), 'years')}+`;
}

export function nowIsBefore(date: Date) {
  return moment().isBefore(date);
}

export function getOrdinalIndicator(day: number): string {
  const suffixes = ['th', 'st', 'nd', 'rd', 'th', 'th', 'th', 'th', 'th', 'th'];
  const mod10 = day % 10;
  const mod100 = day % 100;

  if (mod10 === 1 && mod100 !== 11) {
    return suffixes[1];
  } if (mod10 === 2 && mod100 !== 12) {
    return suffixes[2];
  } if (mod10 === 3 && mod100 !== 13) {
    return suffixes[3];
  }
  return suffixes[0];
}

export function formatNumberTimestamp(timestamp: number, format = 'MM/DD/YY HH:mm') {
  const m = (typeof timestamp === 'number' || /^\d+$/.test(String(timestamp)))
    ? moment.unix(Number(timestamp))
    : moment(timestamp);
  return m.format(format);
}
