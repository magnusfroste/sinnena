// A friendly child figure, drawn here so every body part has a known place (tasks.js PARTS uses
// the same units: viewBox 0 0 300 600). Different skin tones, hair and clothes; nothing intimate:
// a t-shirt and shorts, bare feet so the toes can be found.

export const LOOKS = [
  { skin: '#f3cfae', shade: '#e2b48f', hair: '#e7b53c', shirt: '#4f8fd8', shorts: '#2f4a7a', style: 'short' },
  { skin: '#8a5a3b', shade: '#734a30', hair: '#2a1d17', shirt: '#f2a03d', shorts: '#3d6b4f', style: 'puffs' },
  { skin: '#d6a47a', shade: '#c18c62', hair: '#5b3a24', shirt: '#e0607e', shorts: '#4a4f8c', style: 'bob' },
  { skin: '#5e3b26', shade: '#4c2f1e', hair: '#1c1412', shirt: '#55b48a', shorts: '#6b4a8c', style: 'curls' },
  { skin: '#eab993', shade: '#d6a07a', hair: '#9a4b2a', shirt: '#8a6fd1', shorts: '#2f5f6a', style: 'pony' },
];

const INK = '#2b2633';

function hair(look) {
  const h = look.hair;
  switch (look.style) {
    case 'puffs':
      return `<circle cx="92" cy="52" r="26" fill="${h}" stroke="${INK}" stroke-width="5"/>
        <circle cx="208" cy="52" r="26" fill="${h}" stroke="${INK}" stroke-width="5"/>
        <path d="M90 92 Q92 28 150 26 Q208 28 210 92 Q196 58 150 56 Q104 58 90 92 Z" fill="${h}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
    case 'bob':
      return `<path d="M84 120 Q76 30 150 28 Q224 30 216 120 L200 120 Q204 70 150 64 Q96 70 100 120 Z" fill="${h}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
    case 'curls':
      return `<g fill="${h}" stroke="${INK}" stroke-width="5">
        <circle cx="104" cy="58" r="20"/><circle cx="128" cy="40" r="20"/><circle cx="156" cy="35" r="20"/>
        <circle cx="182" cy="43" r="20"/><circle cx="200" cy="64" r="18"/><circle cx="96" cy="80" r="15"/></g>`;
    case 'pony':
      return `<path d="M206 70 Q248 76 236 140 Q228 110 210 100 Z" fill="${h}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>
        <path d="M90 96 Q90 30 150 30 Q212 30 212 96 Q190 62 150 60 Q110 62 90 96 Z" fill="${h}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
    default:
      return `<path d="M90 92 Q88 30 150 30 Q214 30 210 92 Q200 58 168 56 Q160 68 140 62 Q108 60 90 92 Z" fill="${h}" stroke="${INK}" stroke-width="5" stroke-linejoin="round"/>`;
  }
}

export function figureSVG(look) {
  const s = look.skin, d = look.shade;
  return `<svg class="figure" viewBox="0 0 300 600" xmlns="http://www.w3.org/2000/svg" role="img" aria-label="Ett barn som står upp">
  <g stroke-linecap="round" stroke-linejoin="round">
    <!-- legs -->
    <path d="M124 360 L120 540" stroke="${INK}" stroke-width="40"/>
    <path d="M176 360 L180 540" stroke="${INK}" stroke-width="40"/>
    <path d="M124 360 L120 540" stroke="${s}" stroke-width="30"/>
    <path d="M176 360 L180 540" stroke="${s}" stroke-width="30"/>
    <!-- knees -->
    <path d="M113 446 Q123 438 133 446" stroke="${d}" stroke-width="4" fill="none"/>
    <path d="M167 446 Q177 438 187 446" stroke="${d}" stroke-width="4" fill="none"/>
    <!-- feet and toes -->
    <ellipse cx="114" cy="558" rx="30" ry="15" fill="${s}" stroke="${INK}" stroke-width="5"/>
    <ellipse cx="186" cy="558" rx="30" ry="15" fill="${s}" stroke="${INK}" stroke-width="5"/>
    <g fill="${s}" stroke="${INK}" stroke-width="3">
      <circle cx="88" cy="556" r="6"/><circle cx="96" cy="547" r="5"/><circle cx="105" cy="544" r="4.5"/><circle cx="114" cy="543" r="4"/>
      <circle cx="212" cy="556" r="6"/><circle cx="204" cy="547" r="5"/><circle cx="195" cy="544" r="4.5"/><circle cx="186" cy="543" r="4"/>
    </g>
    <!-- arms: upper arm, elbow, forearm -->
    <path d="M104 186 L64 262 L42 330" stroke="${INK}" stroke-width="34" fill="none"/>
    <path d="M196 186 L236 262 L258 330" stroke="${INK}" stroke-width="34" fill="none"/>
    <path d="M104 186 L64 262 L42 330" stroke="${s}" stroke-width="24" fill="none"/>
    <path d="M196 186 L236 262 L258 330" stroke="${s}" stroke-width="24" fill="none"/>
    <path d="M56 258 Q62 268 72 264" stroke="${d}" stroke-width="4" fill="none"/>
    <path d="M244 258 Q238 268 228 264" stroke="${d}" stroke-width="4" fill="none"/>
    <!-- hands -->
    <circle cx="40" cy="342" r="22" fill="${s}" stroke="${INK}" stroke-width="5"/>
    <circle cx="260" cy="342" r="22" fill="${s}" stroke="${INK}" stroke-width="5"/>
    <!-- shorts -->
    <path d="M100 300 L200 300 L204 378 L156 378 L150 350 L144 378 L96 378 Z" fill="${look.shorts}" stroke="${INK}" stroke-width="5"/>
    <!-- t-shirt with short sleeves -->
    <path d="M100 176 Q150 160 200 176 L232 222 L206 238 L198 222 L200 312 L100 312 L102 222 L94 238 L68 222 Z" fill="${look.shirt}" stroke="${INK}" stroke-width="5"/>
    <path d="M132 170 Q150 186 168 170" stroke="${INK}" stroke-width="4" fill="none"/>
    <!-- neck -->
    <path d="M138 150 L138 170 Q150 178 162 170 L162 150" fill="${s}" stroke="${INK}" stroke-width="5"/>
    <!-- head -->
    <circle cx="90" cy="104" r="13" fill="${s}" stroke="${INK}" stroke-width="5"/>
    <circle cx="210" cy="104" r="13" fill="${s}" stroke="${INK}" stroke-width="5"/>
    <circle cx="150" cy="96" r="62" fill="${s}" stroke="${INK}" stroke-width="5"/>
    ${hair(look)}
    <!-- face -->
    <circle cx="127" cy="94" r="7" fill="${INK}"/><circle cx="173" cy="94" r="7" fill="${INK}"/>
    <circle cx="129.5" cy="91.5" r="2.2" fill="#fff"/><circle cx="175.5" cy="91.5" r="2.2" fill="#fff"/>
    <path d="M150 100 Q143 114 150 117" stroke="${INK}" stroke-width="4" fill="none"/>
    <ellipse cx="118" cy="116" rx="10" ry="6" fill="#f08a8a" opacity="0.45" stroke="none"/>
    <ellipse cx="182" cy="116" rx="10" ry="6" fill="#f08a8a" opacity="0.45" stroke="none"/>
    <path d="M134 128 Q150 142 166 128" stroke="${INK}" stroke-width="5" fill="none"/>
  </g>
  <g class="marks"></g>
</svg>`;
}
