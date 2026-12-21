import { memo } from 'react'
import { apertureLabel, isoLabel, shutterLabel, aebOffsets } from '../../../camera'
import { exposureDisplay, type Frame } from '../../../studio/frame'
import type { BodyProps } from '.'
import { CommandWheel, RoundKey, type Paint } from './materials'

function Eyepiece({ paint }: { paint: Paint }) {
  return (
    <g transform="translate(128 55)">
      <rect
        x="-30"
        y="-47"
        width="60"
        height="13"
        rx="2.5"
        fill={paint('silver')}
        stroke="#0a0b0d"
      />
      <rect x="-24" y="-47" width="48" height="7" rx="1.5" fill="#17191a" />
      <path d="M-26 -43h52" stroke="#777b80" strokeWidth="1.5" />
      <path
        d="M-61 21V6L-45 -31Q-41 -37 -22 -36H26Q42 -37 46 -30L61 6V26Z"
        fill={paint('rim')}
        stroke="#0a0b0d"
        strokeWidth="2.1"
      />
      <circle cx="-50" cy="16" r="11" fill="#22262a" stroke="#090b0e" strokeWidth="2.4" />
      <circle
        cx="-50"
        cy="16"
        r="8"
        fill="none"
        stroke="#595d63"
        strokeWidth="3.4"
        strokeDasharray=".8 1.5"
      />
      <rect
        x="-53"
        y="-32"
        width="106"
        height="65"
        rx="18"
        fill={paint('edge')}
        stroke="#0c0d0f"
        strokeWidth="1.8"
      />
      <rect
        x="-50"
        y="-29"
        width="100"
        height="59"
        rx="15.5"
        fill={paint('key')}
        stroke="#393f43"
        strokeWidth="1.3"
      />
      <rect
        x="-47"
        y="-26"
        width="94"
        height="53"
        rx="13"
        fill="#181c20"
        stroke="#50565b"
        strokeWidth="1.7"
      />
      <rect
        x="-31"
        y="-21"
        width="59"
        height="42"
        rx="6"
        fill="#05070b"
        stroke="#383e45"
        strokeWidth="2.1"
      />
      <rect x="-25" y="-15" width="46" height="31" rx="4" fill={paint('glass')} stroke="#232832" />
      <rect x="-23.4" y="-13.2" width="42.8" height="27.4" rx="4.6" fill={paint('optic')} />
      <ellipse
        cx="-2"
        cy=".7"
        rx="19.6"
        ry="13.1"
        fill="none"
        stroke="#4b5265"
        strokeWidth=".65"
        opacity=".47"
      />
      <path
        d="M-22 -4 Q-20 -13 -8 -13H14Q19 -13 19 -10Q4 -11 -2 -8T-22 -4"
        fill="#c4d6f1"
        opacity=".09"
      />
      <path
        d="M-20.8 2Q-18 13 0 13.2 M-12 -10 Q-7 -12 2 -12"
        fill="none"
        stroke="#9e9cae"
        strokeWidth=".6"
        opacity=".49"
      />
      <ellipse
        cx="-10"
        cy="-4"
        rx="4.6"
        ry="2.4"
        transform="rotate(-22 -10 -4)"
        fill="#acbfe8"
        opacity=".21"
      />
      <ellipse cx="11" cy="8" rx="2" ry="1" fill="#b5a5c4" opacity=".3" />
      <rect x="29" y="-10" width="10" height="21" rx="2" fill="#070a0d" stroke="#3e4246" />
      <rect x="33" y="-6" width="2.4" height="12" rx="1" fill="#30252d" />
    </g>
  )
}

function RearPad({ paint }: { paint: Paint }) {
  return (
    <g transform="translate(276 167)">
      <circle cy="1.5" r="31.5" fill={paint('bezel')} stroke="#141518" strokeWidth="1.2" />
      <circle r="29.5" fill="#07080a" stroke="#181c1f" strokeWidth="1.8" />
      <circle r="27" fill={paint('matte')} stroke={paint('rim')} strokeWidth="1.3" />
      <circle r="25.5" fill="none" stroke="#5e6368" strokeOpacity=".48" strokeWidth=".7" />
      <circle r="18.4" fill="#22262a" stroke="#0d0d0e" strokeWidth="1.2" />
      <circle r="17" fill={paint('bezel')} stroke="#393e41" strokeWidth="1.3" />
      {[0, 90, 180, 270].map((a) => (
        <g key={a} transform={`rotate(${a})`}>
          <path
            d="M-2.3 -17.6v-8.3a27 27 0 0 1 4.6 0v8.3"
            fill="#111316"
            stroke="#090b0d"
            strokeWidth="1"
          />
          <path d="M-4 -19.5l4-5.1 4 5.1Z" fill="#e3e7ea" />
        </g>
      ))}
      <RoundKey paint={paint} x={0} y={0} r={11.8} />
      <g fill="#eef1f3" fontWeight="700">
        <rect x="-4.2" y="-8.5" width="8.4" height="7.8" rx="1.5" />
        <text y="-2" fill="#171a1e" fontSize="7.5">
          Q
        </text>
        <text y="7.4" fontSize="8.3" letterSpacing="-.28">
          SET
        </text>
      </g>
    </g>
  )
}

export const BackPlate = memo(function BackPlate({ paint }: { paint: Paint }) {
  const body =
    'M9 88L19 53Q20 48 31 47L64 42L91 32L151 31L195 35L238 38L286 42L313 47Q330 48 332 68L338 91V217Q338 229 327 229H268L243 231H28Q9 231 9 214Z'
  const grip =
    'M247 60Q260 55 279 62L280 76Q282 89 292 89Q304 89 306 80L308 76Q308 96 312 102L330 117V210Q330 220 320 220H311L306 203Q304 197 301 193L298 190Q312 173 303 154Q296 139 277 136Q276 117 249 116Z'
  return (
    <g>
      <path d={body} transform="translate(0 2.6)" fill="#050608" />
      <path d={body} fill={paint('shell')} stroke="#0a0c0e" strokeWidth="2.5" />
      <path d={body} fill={paint('texture')} opacity=".28" />
      <path
        d="M10 102L21 56Q22 49 34 48L72 43 M181 37L230 39L309 48Q329 51 331 72"
        fill="none"
        stroke="#888d91"
        strokeOpacity=".72"
        strokeWidth="1.4"
      />
      <path
        d="M16 82L46 81H199Q200 72 207 72H232Q244 72 243 88"
        fill="none"
        stroke="#090c0e"
        strokeWidth="2"
      />
      <path
        d="M9 96Q17 102 37 100V218H20L11 211Z"
        fill={paint('grip')}
        stroke="#070a0d"
        strokeWidth="1.8"
      />
      <rect
        x="10"
        y="130"
        width="21"
        height="60"
        rx="2.5"
        fill={paint('grip')}
        stroke="#080a0c"
        strokeWidth="1.3"
      />
      <path d="M14 132v55" stroke="#737981" strokeOpacity=".5" />
      <CommandWheel x={55} y={44} width={25} height={7} angle={-12} paint={paint} />
      <CommandWheel x={210} y={42} width={43} height={9.5} angle={4} paint={paint} />
      <CommandWheel x={270} y={47} width={34} height={9} angle={4} paint={paint} />
      <g fill="#0e1014" stroke="#676a70" strokeWidth=".6">
        {[
          [-3, 0],
          [3, 0],
          [0, 4],
          [0, -4],
        ].map(([x = 0, y = 0], i) => (
          <circle key={i} cx={191 + x} cy={76 + y} r="1.7" />
        ))}
      </g>
      <path d={grip} fill={paint('leather')} stroke="#0e1114" strokeWidth="1.6" />
      <path d={grip} fill={paint('texture')} />
      <path
        d="M249 62L250 115Q272 116 277 132"
        stroke="#7b8085"
        strokeWidth="1.1"
        strokeOpacity=".53"
        fill="none"
      />
      <rect
        x="26"
        y="87"
        width="218"
        height="143"
        rx="8"
        fill={paint('edge')}
        stroke="#050608"
        strokeWidth="2.8"
      />
      <rect
        x="28"
        y="89"
        width="214"
        height="139"
        rx="6"
        fill={paint('key')}
        stroke="#535961"
        strokeWidth="1"
      />
      <rect
        x="43"
        y="96"
        width="193"
        height="128"
        rx="3"
        fill="#050607"
        stroke="#111317"
        strokeWidth="1.7"
      />
      <rect x="45" y="98" width="189" height="124" rx="2.5" fill={paint('glass')} opacity=".65" />
      <path d="M45 98h170l-101 124H45Z" fill="#fff" opacity=".025" />
      <Eyepiece paint={paint} />
      <RoundKey paint={paint} x={47} y={71} r={12.6} />
      <RoundKey paint={paint} x={290} y={74} r={11.2} />
      <RoundKey paint={paint} x={318} y={73} r={10.5} />
      <RoundKey paint={paint} x={320} y={97} r={10.1} />
      <RoundKey paint={paint} x={258} y={130} r={11.6} />
      <RoundKey paint={paint} x={257} y={205} r={10.6} />
      <RoundKey paint={paint} x={293} y={205} r={10.6} />
      <g fontWeight="750" fill="#f5f7fa">
        <text x="47" y="73.8" fontSize="7.9" letterSpacing="-.72">
          MENU
        </text>
        <text x="290" y="73" fontSize="8.25">
          AF
        </text>
        <text x="290" y="80.8" fontSize="8.25">
          ON
        </text>
        <text x="258" y="132.7" fontSize="7.8" letterSpacing="-.45">
          INFO
        </text>
      </g>
      <g fill="none" stroke="#e1e6eb" strokeLinecap="round" strokeWidth="1.6">
        <path d="M318 67v12m-5.2-9l10.4 6m0-6l-10.4 6" />
        <path d="M317 92.6h-2.7v9h2.7m6-9h2.7v9H323" />
        <path d="M318.5 95h3m-3 2.4h3m-3 2.4h3" strokeDasharray=".5 2" />
      </g>
      <g
        fill="none"
        stroke="#a2ceff"
        strokeLinecap="round"
        strokeLinejoin="round"
        strokeWidth="1.5"
      >
        <circle cx="319" cy="114" r="3" />
        <path d="M321.4 116.4l3.3 3.3" />
        <rect x="251.4" y="200.5" width="11.2" height="9" rx=".8" />
        <path d="M255.6 202.3v5.4l4-2.7Z" fill="#a2ceff" stroke="none" />
        <path d="M289 202h8l-.8 7.8h-6.4ZM287.7 202h10.6M291 199.6h4M292 204v3.1m2-3.1v3.1" />
      </g>
      <RearPad paint={paint} />
    </g>
  )
})

function Meter({ frame }: { frame: Frame }) {
  const { step, stops } = exposureDisplay(frame)
  const selected = Math.max(-3, Math.min(3, stops))
  const ticks = 3 * step
  return (
    <g transform="translate(136 174)">
      {Array.from({ length: ticks * 2 + 1 }, (_, i) => i - ticks).map((i) => (
        <g key={i} transform={`translate(${(i * 23.7) / step} 0)`}>
          {i % step === 0 && (
            <text y="0" fill={i === 0 ? '#fff' : '#c4cdd6'} fontSize="8.5" fontWeight="500">
              {i > 0 ? '+' : ''}
              {i / step}
            </text>
          )}
          <path
            d={i % step === 0 ? 'M0 2v5' : 'M0 4v3'}
            stroke={i === 0 ? '#f9fbff' : '#9ba5b2'}
            strokeWidth={i === 0 ? 1.8 : 1}
          />
        </g>
      ))}
      {aebOffsets(frame.state)
        .filter((ev) => ev !== frame.bracketEV)
        .map((ev) => (
          <path
            key={ev}
            transform={`translate(${23.7 * Math.max(-3, Math.min(3, stops + ev - frame.bracketEV))} 0)`}
            d="M0 5l3 4h-6Z"
            fill="#f9fbff"
          />
        ))}
      <path transform={`translate(${selected * 23.7} 0)`} d="M0 5l4 5h-8Z" fill="#ff674f" />
    </g>
  )
}

type RearProps = Pick<BodyProps, 'power' | 'frame' | 'lang' | 'recording'> & { paint: Paint }

function Monitor({ frame, paint, power, lang, recording }: RearProps) {
  const s = frame.settings
  const mode = frame.movie ? (s.actualMode === 'SCN' ? 'HDR' : s.actualMode) : s.mode
  const modeCode = mode === 'Filter' ? 'CF' : mode === 'Hybrid' ? 'HA' : mode
  const shutter = !frame.movie && s.actualMode === 'B' ? 'BULB' : shutterLabel(s.shutterSeconds)
  const focus =
    s.focusDistanceM >= 999
      ? '∞'
      : (s.focusDistanceM < 1
          ? s.focusDistanceM.toFixed(s.lens === 'rf85' ? 4 : 2)
          : s.focusDistanceM.toFixed(1)) + ' m'
  const af = { aiFocus: 'AI FOCUS', servo: 'SERVO', mf: 'MF', oneShot: 'ONE SHOT' }[s.af]
  const meter = exposureDisplay(frame)
  const exposure = [
    [83, shutter, s.autoShutter, meter.shutterSeconds],
    [136, apertureLabel(s.aperture), s.autoAperture, meter.aperture],
    [189, isoLabel(s.iso), s.autoIso, meter.iso],
  ] as const
  return (
    <g>
      <rect
        x="52"
        y="104"
        width="166"
        height="112"
        fill={paint('screen')}
        stroke={recording ? '#ff593e' : '#050608'}
        strokeWidth="2.7"
        rx="2.5"
      />
      <g fill="#f2f5fb" fontWeight="600">
        <rect
          x="57"
          y="109"
          width="32"
          height="20"
          rx="2"
          fill={mode === 'A+' ? '#91e7bc' : '#f1f4f9'}
        />
        <text
          x="73"
          y="123.9"
          fontSize={modeCode.length > 2 ? 12 : 15.5}
          fontWeight="750"
          fill="#101319"
        >
          {modeCode}
        </text>
        <text x="97" y="122.5" textAnchor="start" fontSize="10.3" letterSpacing=".2">
          {frame.movie ? frame.movie.resolution + ' ' + frame.movie.fps + 'p' : af}
        </text>
        {recording ? (
          <g fill="#ff6952">
            <circle cx="179" cy="200" r="3" />
            <text x="210" y="203.5" fontSize="11" fontWeight="750" textAnchor="end">
              REC
            </text>
          </g>
        ) : power === 'lock' ? (
          <text x="210" y="203.5" fontSize="9.5" textAnchor="end" fill="#ffb79e">
            LOCK
          </text>
        ) : (
          <text x="211" y="203.5" fontSize="10.5" textAnchor="end">
            {s.focalLengthMm} mm
          </text>
        )}
        <path d="M57 133h156M57 188h156" stroke="#40474e" strokeWidth=".9" />
        {exposure.map(([x, value, auto, warning], i) => (
          <g key={i} transform={`translate(${x} 0)`}>
            <text y="144" fill="#a4afbc" fontSize="9.4" letterSpacing=".45">
              {['Tv', 'Av', 'ISO'][i]}
            </text>
            <text
              y="159.5"
              fontSize={value.length > 5 ? 12.8 : 14.8}
              letterSpacing="-.4"
              className={warning ? 'exposure-limit' : ''}
              fill={warning ? '#ffac65' : '#f2f5fb'}
            >
              {value}
            </text>
            {auto && <path d="M-12 162H12" stroke="#c2cbd3" strokeWidth="1" />}
          </g>
        ))}
        <Meter frame={frame} />
        <text
          x="59"
          y="203.6"
          textAnchor="start"
          fill={frame.tooClose ? '#ff9653' : '#ced6de'}
          fontSize="11.3"
        >
          {frame.tooClose ? (lang === 'zh' ? '过近' : 'Near') : focus}
        </text>
        <text x="117" y="203.7" fontSize="10.8" fill="#cdd6df">
          {s.wb === 'auto' ? 'AWB' : Math.round(s.wbKelvin) + 'K'}
        </text>
        <text x="154" y="203.5" fontSize="10.5" fill="#cdd6df">
          {s.tripod ? (lang === 'zh' ? '脚架' : 'TRI') : s.isOn ? 'IS' : 'IS –'}
        </text>
      </g>
    </g>
  )
}

export function Back(props: RearProps & { hasLcd: boolean }) {
  return (
    <>
      <BackPlate paint={props.paint} />
      {props.power !== 'off' && !props.hasLcd && <Monitor {...props} />}
    </>
  )
}
