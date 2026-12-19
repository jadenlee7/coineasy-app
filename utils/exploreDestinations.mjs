export const EXPLORE_ALLOWED_HOSTS = Object.freeze([
  'learn.coineasy.xyz',
  'insights.coineasy.xyz',
]);

export const EXPLORE_DESTINATIONS = Object.freeze([
  Object.freeze({
    id: 'university',
    title: 'CoinEasy University',
    subtitle: '웹에서 이어서 배우는 Web3 강의',
    url: 'https://learn.coineasy.xyz/university/',
    emoji: '🎓',
  }),
  Object.freeze({
    id: 'village',
    title: '3D Social Village',
    subtitle: '살아 있는 CoinEasy 마을 탐험',
    url: 'https://learn.coineasy.xyz/village.html',
    emoji: '🏘️',
  }),
  Object.freeze({
    id: 'insights',
    title: 'CoinEasy Insights',
    subtitle: '시장과 프로젝트 인사이트',
    url: 'https://insights.coineasy.xyz/',
    emoji: '📰',
  }),
  Object.freeze({
    id: 'narrative-tv',
    title: 'Narrative TV',
    subtitle: '이야기로 보는 Web3',
    url: 'https://learn.coineasy.xyz/narrative-tv/',
    emoji: '📺',
  }),
  Object.freeze({
    id: 'easytree',
    title: 'EasyTree',
    subtitle: '지식 나무로 개념 정리',
    url: 'https://learn.coineasy.xyz/easytree.html',
    emoji: '🌳',
  }),
  Object.freeze({
    id: 'passport',
    title: 'Passport',
    subtitle: 'CoinEasy 패스포트',
    url: 'https://learn.coineasy.xyz/passport.html',
    emoji: '🛂',
  }),
  Object.freeze({
    id: 'world',
    title: 'World',
    subtitle: 'CoinEasy 월드 맵',
    url: 'https://learn.coineasy.xyz/world',
    emoji: '🌍',
  }),
]);

export function isAllowedExploreUrl(value) {
  try {
    const parsed = new URL(String(value || ''));
    return parsed.protocol === 'https:' && EXPLORE_ALLOWED_HOSTS.includes(parsed.hostname);
  } catch {
    return false;
  }
}

export function getExploreDestination(id) {
  return EXPLORE_DESTINATIONS.find((item) => item.id === id) || null;
}
