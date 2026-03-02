import { message } from 'antd';

/* eslint-disable no-useless-escape */
export function isUrl(url: string): boolean {
  const regex = /(http|https):\/\/(\w+:{0,1}\w*)?(\S+)(:[0-9]+)?(\/|\/([\w#!:.?+=&%!\-\/]))?/;
  return regex.test(url);
}

export function capitalizeFirstLetter(str: string) {
  return str.charAt(0).toUpperCase() + str.slice(1);
}

export const buildUrl = (baseUrl: string, params?: { [key: string]: any; }) => {
  if (!params) {
    return baseUrl;
  }

  const queryString = Object.keys(params)
    .map((k) => {
      if (Array.isArray(params[k])) {
        return params[k].map((param) => `${encodeURIComponent(k)}=${encodeURIComponent(param)}`)
          .join('&');
      }
      return `${encodeURIComponent(k)}=${encodeURIComponent(params[k])}`;
    })
    .join('&');
  return `${baseUrl}?${encodeURI(queryString)}`;
};

export const moveManyToEnd = (array, ...strings) => {
  const filtered = array.filter((item) => !strings.includes(item));
  // eslint-disable-next-line no-restricted-syntax
  for (const str of strings) {
    filtered.push(str);
  }
  return filtered;
};

export function convertHtml(html: string) {
  // Create a new div element
  const tempDivElement = document.createElement('div');
  // Set the HTML content with the given value
  tempDivElement.innerHTML = html;
  // Retrieve the text property of the element
  return tempDivElement.textContent || tempDivElement.innerText || html;
}

export const copyText = async (text: string) => {
  try {
    await navigator.clipboard.writeText(text);
  } catch {
    const ta = document.createElement('textarea');
    ta.value = text;
    document.body.appendChild(ta);
    ta.select();
    document.execCommand('copy');
    document.body.removeChild(ta);
  } finally {
    message.success('Copied to clipboard');
  }
};

export function parseSocialUsername(value: string | undefined): string {
  if (!value) return value || '';
  let str = value.trim();
  if (!str) return str;

  try {
    [str] = str.split('?');
    if (str.includes('/')) {
      const parts = str.split('/').filter(Boolean);
      str = parts.length > 0 ? parts[parts.length - 1] : '';
    }
    if (str.startsWith('@')) {
      str = str.substring(1);
    }
    return str;
  } catch (e) {
    return value;
  }
}
