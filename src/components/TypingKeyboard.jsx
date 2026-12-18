const FINGER_COLORS = {
  lp: '#F07878', lr: '#E5B567', lm: '#8B9CF6', li: '#7AC99A',
  ri: '#7AC99A', rm: '#8B9CF6', rr: '#E5B567', rp: '#F07878',
  thumb: '#9AA3B2',
}

const SHIFT_MAP = {
  '!': '1', '@': '2', '#': '3', '$': '4', '%': '5', '^': '6', '&': '7', '*': '8', '(': '9', ')': '0',
  '_': '-', '+': '=', '{': '[', '}': ']', '|': '\\', ':': ';', '"': "'", '<': ',', '>': '.', '?': '/', '~': '`',
}

const ROW1 = [
  ['`', 'lp', '~'], ['1', 'lp', '!'], ['2', 'lr', '@'], ['3', 'lm', '#'], ['4', 'li', '$'], ['5', 'li', '%'],
  ['6', 'ri', '^'], ['7', 'ri', '&'], ['8', 'rm', '*'], ['9', 'rr', '('], ['0', 'rp', ')'], ['-', 'rp', '_'], ['=', 'rp', '+'],
]
const ROW2 = [
  ['q', 'lp'], ['w', 'lr'], ['e', 'lm'], ['r', 'li'], ['t', 'li'], ['y', 'ri'], ['u', 'ri'], ['i', 'rm'], ['o', 'rr'], ['p', 'rp'], ['[', 'rp', '{'], [']', 'rp', '}'], ['\\', 'rp', '|'],
]
const ROW3 = [['a', 'lp'], ['s', 'lr'], ['d', 'lm'], ['f', 'li'], ['g', 'li'], ['h', 'ri'], ['j', 'ri'], ['k', 'rm'], ['l', 'rr'], [';', 'rp'], ["'", 'rp', '"']]
const ROW4 = [['z', 'lp'], ['x', 'lr'], ['c', 'lm'], ['v', 'li'], ['b', 'li'], ['n', 'ri'], ['m', 'ri'], [',', 'rm', '<'], ['.', 'rr', '>'], ['/', 'rp', '?']]

function targetFor(char) {
  if (!char) return { key: null, shift: false }
  if (char === ' ') return { key: 'SPACE', shift: false }
  if (char === '\n') return { key: 'ENTER', shift: false }
  if (char === '\t') return { key: 'TAB', shift: false }
  if (SHIFT_MAP[char]) return { key: SHIFT_MAP[char], shift: true }
  if (char === char.toUpperCase() && /[A-Z]/.test(char)) return { key: char.toLowerCase(), shift: true }
  return { key: char.toLowerCase(), shift: false }
}

function virtualKeyFor(label) {
  if (label === '⌫') return 'Backspace'
  if (label === 'Space') return ' '
  if (label === 'Enter') return 'Enter'
  if (label === 'Tab' || label === 'Caps' || label === 'Shift' || label === 'Ctrl' || label === 'Alt') return null
  return label
}

function Key({ label, wide, active, tone, finger, showFingers, className = '', onKeyPress, children }) {
  const style = showFingers && finger
    ? { borderBottomColor: FINGER_COLORS[finger], boxShadow: `inset 0 -2px 0 ${FINGER_COLORS[finger]}66` }
    : undefined
  const value = virtualKeyFor(label)
  return (
    <div
      className={`kb-key ${active ? `kb-active kb-${tone || 'target'}` : ''} ${wide ? 'kb-wide' : ''} ${className} ${value ? 'kb-clickable' : ''}`}
      style={style}
      role={value ? 'button' : undefined}
      tabIndex={value ? -1 : undefined}
      onClick={value && onKeyPress ? () => onKeyPress(value) : undefined}
      aria-hidden={value ? undefined : 'true'}
    >
      {children || label}
    </div>
  )
}

export default function TypingKeyboard({
  activeChar = '', lastKey = '', lastCorrect = true, showFingers = true, variant = 'full', onKeyPress,
}) {
  const target = targetFor(activeChar)
  const last = targetFor(lastKey)
  const isMatch = (key) => target.key === key

  if (variant === 'numbers') {
    const pad = [['7', 'rm'], ['8', 'rr'], ['9', 'rp'], ['4', 'lm'], ['5', 'li'], ['6', 'ri'], ['1', 'lr'], ['2', 'lm'], ['3', 'li'], ['0', 'thumb'], ['.', 'rp'], ['ENTER', 'rp']]
    return (
      <div className="kbd" aria-label="Number keypad">
        <div className="kb-row kb-pad">
          {pad.map(([label, finger]) => (
            <Key key={label} label={label} finger={finger} showFingers={showFingers} onKeyPress={onKeyPress}
              active={isMatch(label) || (label === 'ENTER' && target.key === 'ENTER')}
              tone={last.key === label ? (lastCorrect ? 'correct' : 'wrong') : 'target'} />
          ))}
        </div>
      </div>
    )
  }

  return (
    <div className="kbd" aria-label="QWERTY keyboard">
      <div className="kb-row">
        <Key label="Tab" wide finger="lp" showFingers={showFingers} active={target.key === 'TAB'} />
        {ROW1.map(([label, finger, shifted]) => (
          <Key key={label} label={label} finger={finger} showFingers={showFingers} onKeyPress={onKeyPress}
            active={isMatch(label) || (shifted && isMatch(shifted))}
            tone={last.key === label ? (lastCorrect ? 'correct' : 'wrong') : 'target'} />
        ))}
        <Key label="⌫" wide finger="rp" showFingers={showFingers} onKeyPress={onKeyPress} />
      </div>
      <div className="kb-row kb-row-2">
        <Key label="Caps" wide finger="lp" showFingers={showFingers} />
        {ROW2.map(([label, finger]) => (
          <Key key={label} label={label} finger={finger} showFingers={showFingers} onKeyPress={onKeyPress}
            active={isMatch(label)}
            tone={last.key === label ? (lastCorrect ? 'correct' : 'wrong') : 'target'} />
        ))}
        <Key label="Enter" wide finger="rp" showFingers={showFingers} active={target.key === 'ENTER'} onKeyPress={onKeyPress} />
      </div>
      <div className="kb-row kb-row-3">
        <Key label="Shift" wide finger="lp" showFingers={showFingers} active={target.shift} tone="shift" />
        {ROW3.map(([label, finger]) => (
          <Key key={label} label={label} finger={finger} showFingers={showFingers} onKeyPress={onKeyPress}
            active={isMatch(label)}
            tone={last.key === label ? (lastCorrect ? 'correct' : 'wrong') : 'target'} />
        ))}
        <Key label="Shift" wide finger="rp" showFingers={showFingers} active={target.shift} tone="shift" />
      </div>
      <div className="kb-row kb-row-4">
        <Key label="Ctrl" wide showFingers={showFingers} />
        <Key label="Alt" wide showFingers={showFingers} />
        {ROW4.map(([label, finger]) => (
          <Key key={label} label={label} finger={finger} showFingers={showFingers} onKeyPress={onKeyPress}
            active={isMatch(label)}
            tone={last.key === label ? (lastCorrect ? 'correct' : 'wrong') : 'target'} />
        ))}
        <Key label="Alt" wide showFingers={showFingers} />
        <Key label="Ctrl" wide showFingers={showFingers} />
      </div>
      <div className="kb-row">
        <Key label="Space" wide finger="thumb" showFingers={showFingers} className="kb-space"
          active={target.key === 'SPACE'} tone={last.key === 'SPACE' ? (lastCorrect ? 'correct' : 'wrong') : 'target'} onKeyPress={onKeyPress} />
      </div>
    </div>
  )
}
