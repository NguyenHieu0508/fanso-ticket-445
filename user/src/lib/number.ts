export function shortenLargeNumber(num) {
  if (num >= 1000000000) {
    return `${(num / 1000000000).toFixed(1).replace(/\.0$/, '')}G`;
  }
  if (num >= 1000000) {
    return `${(num / 1000000).toFixed(1).replace(/\.0$/, '')}M`;
  }
  if (num >= 1000) {
    return `${(num / 1000).toFixed(1).replace(/\.0$/, '')}K`;
  }
  return num;
}

export function toFixedNumber2(value: number | string) {
  const val = typeof value === 'string' ? Number(value.replace(/\$|(,*)/g, '')) : value;
  const number = (Math.round(val * 100)) / 100;
  return number;
}
