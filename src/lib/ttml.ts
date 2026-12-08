export interface LyricWord {
  text: string
  ruby?: string
  begin: number
  end: number
}

export interface LyricLine {
  begin: number
  end: number
  text: string
  words: LyricWord[]
  isWordByWord: boolean
  translation?: string
}

/**
 * 解析 TTML 时间戳，支持 HH:MM:SS.mmm / MM:SS.mmm / SS.mmm / 12.3s
 */
export function parseTtmlTime(raw: string | null | undefined): number {
  if (!raw) return 0
  const str = raw.trim()
  if (str.endsWith('s') && !str.includes(':')) {
    const val = parseFloat(str.slice(0, -1))
    return Number.isFinite(val) ? val : 0
  }
  const parts = str.split(':').map(Number)
  if (parts.some((n) => Number.isNaN(n))) return 0
  if (parts.length === 3) return parts[0] * 3600 + parts[1] * 60 + parts[2]
  if (parts.length === 2) return parts[0] * 60 + parts[1]
  return parts[0] || 0
}

function getAttr(el: Element, localName: string): string | null {
  for (let i = 0; i < el.attributes.length; i++) {
    const attr = el.attributes[i]
    if (attr.localName === localName || attr.name === localName || attr.name.endsWith(`:${localName}`)) {
      return attr.value
    }
  }
  return null
}

/**
 * 解析 AMLL / Apple Music 风格 TTML 逐字歌词，兼容：
 * - 普通逐字 <span begin="..." end="...">字</span>
 * - 日语振假名 <span tts:ruby="container"><span tts:ruby="base">漢</span><span tts:ruby="textContainer"><span tts:ruby="text" begin="..." end="...">かん</span></span></span>
 * - 中文翻译 <span ttm:role="x-translation">...</span>
 * - 整行型歌词（单 span）
 */
export function parseTtml(xmlText: string): LyricLine[] {
  const parser = new DOMParser()
  const doc = parser.parseFromString(xmlText, 'application/xml')
  if (doc.querySelector('parsererror')) return []

  const pNodes = Array.from(doc.getElementsByTagName('p'))
  const lines: LyricLine[] = []

  for (const p of pNodes) {
    const lineBegin = parseTtmlTime(p.getAttribute('begin'))
    const lineEnd = parseTtmlTime(p.getAttribute('end'))
    const words: LyricWord[] = []
    let translation: string | undefined

    const childElements = Array.from(p.children)

    for (const child of childElements) {
      const role = getAttr(child, 'role')
      if (role === 'x-translation') {
        const t = child.textContent?.trim()
        if (t) translation = t
        continue
      }
      if (role === 'x-roman' || role === 'x-bg') {
        continue
      }

      const rubyType = getAttr(child, 'ruby')
      if (rubyType === 'container') {
        let baseText = ''
        let rubyText = ''
        let minBegin = Infinity
        let maxEnd = 0

        const subSpans = Array.from(child.getElementsByTagName('span'))
        for (const sub of subSpans) {
          const subRuby = getAttr(sub, 'ruby')
          if (subRuby === 'base') {
            baseText += sub.textContent || ''
          } else if (subRuby === 'text') {
            rubyText += sub.textContent || ''
            const b = sub.getAttribute('begin')
            const e = sub.getAttribute('end')
            if (b !== null) minBegin = Math.min(minBegin, parseTtmlTime(b))
            if (e !== null) maxEnd = Math.max(maxEnd, parseTtmlTime(e))
          }
        }

        if (baseText) {
          words.push({
            text: baseText,
            ruby: rubyText || undefined,
            begin: Number.isFinite(minBegin) ? minBegin : lineBegin,
            end: maxEnd > 0 ? maxEnd : lineEnd
          })
        }
        continue
      }

      const b = child.getAttribute('begin')
      const e = child.getAttribute('end')
      const txt = child.textContent || ''
      if ((b !== null || e !== null) && txt.length > 0) {
        const wb = parseTtmlTime(b)
        const we = parseTtmlTime(e)
        words.push({
          text: txt,
          begin: wb,
          end: we >= wb ? we : wb
        })
      }
    }

    const plainText = words.length > 0
      ? words.map((w) => w.text).join('')
      : (p.textContent || '').trim()

    if (!plainText.trim()) continue

    const lastWordEnd = words[words.length - 1]?.end || 0
    const resolvedEnd = lineEnd > lineBegin
      ? lineEnd
      : (lastWordEnd > lineBegin ? lastWordEnd : lineBegin + 3)

    lines.push({
      begin: lineBegin,
      end: resolvedEnd,
      text: plainText,
      words,
      isWordByWord: words.length > 1,
      translation
    })
  }

  return lines.sort((a, b) => a.begin - b.begin)
}
