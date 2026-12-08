// 끝 글자가 한글이면 받침을 보고 "을"/"를"을 붙이고, 영문·숫자 등은 읽는 법을 알 수 없어 "을(를)"로 둔다.
export function withObject(word: string) {
  const code = word.charCodeAt(word.length - 1) - 0xac00;
  if (!(code >= 0 && code <= 11171)) return `${word}을(를)`;
  return `${word}${code % 28 ? "을" : "를"}`;
}
