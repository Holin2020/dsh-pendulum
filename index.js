export const inject = ['systemPrompt'];

// dsh-sense-lite: inject current time/date + weather into the system prompt each turn.
// ~35 tokens/turn. Weather fetched from Open-Meteo (free, no key), cached 6h.

const DEFAULT_LAT = 31.23;
const DEFAULT_LON = 121.47;
const DEFAULT_CITY = '上海';

const WMO = {
  0: '晴', 1: '大部晴', 2: '多云', 3: '阴',
  45: '雾', 48: '雾凇',
  51: '小毛毛雨', 53: '毛毛雨', 55: '大毛毛雨',
  61: '小雨', 63: '中雨', 65: '大雨',
  71: '小雪', 73: '中雪', 75: '大雪',
  80: '阵雨', 81: '中阵雨', 82: '强阵雨',
  95: '雷暴',
};

const WEEKDAYS = ['星期日', '星期一', '星期二', '星期三', '星期四', '星期五', '星期六'];

const state = { weatherText: '', weatherTs: 0, city: DEFAULT_CITY };

function pad(n) { return String(n).padStart(2, '0'); }

function formatNow() {
  const d = new Date();
  return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes()) + ' ' + WEEKDAYS[d.getDay()];
}

async function refreshWeather(lat, lon, city) {
  try {
    const url = 'https://api.open-meteo.com/v1/forecast?latitude=' + lat + '&longitude=' + lon +
      '&current=temperature_2m,weather_code' +
      '&daily=temperature_2m_min,temperature_2m_max' +
      '&timezone=Asia%2FShanghai';
    const res = await fetch(url, { signal: AbortSignal.timeout(6000) });
    if (!res.ok) return;
    const data = await res.json();
    const cur = data.current || {};
    const daily = data.daily || {};
    const temp = cur.temperature_2m;
    const desc = WMO[cur.weather_code] || '';
    let text = city + ' ' + temp + '°C ' + desc;
    if (daily.temperature_2m_min?.[0] != null && daily.temperature_2m_max?.[0] != null) {
      text += '（' + daily.temperature_2m_min[0] + '~' + daily.temperature_2m_max[0] + '°C）';
    }
    state.weatherText = text;
    state.weatherTs = Date.now();
  } catch {
    // keep previous cache
  }
}

export function apply(ctx, config) {
  const lat = config?.latitude ?? DEFAULT_LAT;
  const lon = config?.longitude ?? DEFAULT_LON;
  const city = config?.cityName ?? DEFAULT_CITY;
  state.city = city;

  const kick = () => refreshWeather(lat, lon, city);
  kick();
  const timer = setInterval(kick, 6 * 60 * 60 * 1000);
  if (timer.unref) timer.unref();

  ctx.effect(() => {
    ctx.systemPrompt.section({
      name: 'pendulum:environment',
      order: 10100,
      text: () => {
        const now = '现在是 ' + formatNow() + '（本地时间）';
        return state.weatherText ? now + '，' + state.weatherText + '。' : now + '。';
      },
    });
  });

  ctx.effect(() => () => clearInterval(timer));
}