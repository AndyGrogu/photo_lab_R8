import { memo } from 'react'
import { LENSES, type LensId, type Mode } from '../../../camera'
import { DIAL_MODES } from '../../../camera/controls'
import type { BodyProps } from '.'
import { CommandWheel, RoundKey, Strap, type Paint } from './materials'

const LensBarrel = memo(function LensBarrel({
  paint,
  lens,
  mm,
}: {
  paint: Paint
  lens: LensId
  mm: number
}) {
  const tele = lens === 'tele'
  const w = tele ? 202 : 194
  return (
    <g transform="translate(151 0)">
      <rect
        x={-w / 2}
        y="6"
        width={w}
        height="109"
        fill={paint('grip')}
        rx="8"
        stroke="#101114"
        strokeWidth="2"
      />
      <path d={`M${-w / 2 + 7} 6.6h${w - 14}`} stroke="#a7acb0" strokeOpacity=".64" />
      <rect x={-w / 2 - 1} y="11" width={w + 2} height="29" rx="3.5" fill="#101215" />
      <rect x={-w / 2} y="13" width={w} height="25" rx="3" fill={paint('wheel')} />
      <path
        d={`M${-w / 2 + 2} 25.5h${w - 4}`}
        stroke="#0d0e10"
        strokeDasharray="1.8 2"
        strokeWidth="25"
        opacity=".88"
      />
      <path
        d={`M${-w / 2 + 2} 25.5h${w - 4}`}
        stroke="#d6d7d8"
        strokeDasharray=".45 3.35"
        strokeWidth="25"
        opacity=".4"
      />
      <rect x={-w / 2} y="43" width={w} height="20" rx="2.5" fill="#0c0e10" opacity=".64" />
      <text y="57" fill="#d8dddf" fontWeight="600" fontSize="10" letterSpacing=".6">
        {LENSES[lens].name.replace('RF', 'RF ').replaceAll('-', '–')}
      </text>
      <path d={`M${-w / 2 + 2} 65h${w - 4}`} stroke="#8d9296" strokeOpacity=".55" />
      <text x="0" y="78" fill="#f3f5f5" fontWeight="700" fontSize="11">
        {lens === 'rf85' ? '85 mm   ƒ/2   MACRO 0.5×' : mm + ' mm'}
      </text>
      {lens !== 'rf85' && (
        <path
          d="M-66 69v4m8-4v4m8-4v6m8-6v4m8-4v4m68-4v4m8-4v4m8-4v6m8-6v4m8-4v4"
          stroke="#aeb3b8"
          strokeWidth="1.1"
        />
      )}
      <rect x={-w / 2 + 2} y="83" width={w - 4} height="11" rx="2" fill={paint('brushed')} />
      <rect x={-w / 2 + 2} y="84" width={w - 4} height="1" fill="#c7c9cc" opacity=".7" />
      <rect x={-w / 2 + 1} y="94" width={w - 2} height="10" fill={paint('grip')} />
      <circle cy="90" r="2.5" fill="#ff593e" />
    </g>
  )
})

function HotShoe({ paint }: { paint: Paint }) {
  return (
    <g transform="translate(151 169)">
      <rect
        x="-36"
        y="-43"
        width="72"
        height="86"
        rx="5"
        fill="#0c0f11"
        stroke="#53565a"
        strokeWidth="1.3"
      />
      <rect x="-31" y="-38" width="62" height="78" rx="3" fill={paint('silver')} stroke="#121517" />
      <rect x="-25" y="-33" width="50" height="68" rx="2" fill="#575b60" />
      <path d="M-26 36v-27h5v-25h42V9h5v27L14 39h-28z" fill="#1b1d21" stroke="#08090b" />
      <path d="M-27 37V-34H27V37h-7V-17h-40v54z" fill={paint('silver')} stroke="#43484e" />
      <path
        d="M-20 2h5v16l-4 5v11h-5V16zm40 0h-5v16l4 5v11h5V16z"
        fill="#92979b"
        stroke="#3f4247"
      />
      <path d="M-13 18v-20q0-6 6-6H7q6 0 6 6v20l-8 12H-5z" fill={paint('rim')} stroke="#0b0d0e" />
      <circle cy="6" r="5.8" fill="#101215" stroke="#787b81" />
      {[-10, -4, 4, 10].map((x, i) => (
        <circle key={x} cx={x} cy={i % 3 === 0 ? 13 : 22} r="2.2" fill="#b4b4b1" stroke="#0d0e11" />
      ))}
      <path d="M-13 34h26" stroke="#a08c6b" strokeDasharray="1 1.3" strokeWidth="4" />
    </g>
  )
}

const TopPlate = memo(function TopPlate({ paint }: { paint: Paint }) {
  const body =
    'M13 194L12 137 Q12 117 23 114 L59 107 Q111 102 128 99 L180 99 Q212 109 250 110 H267 Q284 110 290 91 L301 60 Q305 42 322 41 Q356 38 376 55 Q388 65 388 93 V192 Q388 209 376 216 Q354 231 326 212 L302 207 H266 Q256 210 239 210 H213 L199 221 H98 Q86 221 82 210 H30 Q13 210 13 194Z'
  return (
    <g>
      <path d={body} transform="translate(0 4)" fill="#050608" />
      <path d={body} fill={paint('shell')} stroke="#090b0e" strokeWidth="2.8" />
      <path d={body} fill={paint('texture')} opacity=".29" />
      <path
        d="M14 146 Q11 118 26 116 L59 108 M199 105 L261 111 Q284 114 290 94 L302 60 Q308 42 323 42 Q357 39 375 55 Q388 66 387 102"
        fill="none"
        stroke="#92969a"
        strokeOpacity=".62"
        strokeWidth="1.5"
      />
      <path
        d="M13 176Q15 201 23 201H87L96 209H206L214 198H300Q348 210 385 197L383 206Q380 213 359 219L314 210H208L193 222H91L82 211H24Q12 209 13 197Z"
        fill="#0f1115"
      />
      <path
        d="M13 177Q15 201 23 201H87M219 198H299Q342 209 385 197"
        stroke="#505457"
        strokeWidth="1.3"
        fill="none"
      />
      <path
        d="M296 79Q301 38 329 42Q364 38 382 64 Q389 87 386 122L326 123L292 107Z"
        fill={paint('grip')}
        opacity=".79"
      />
      <path
        d="M300 81 Q297 99 288 109 L279 127 Q279 146 295 146 H308 L385 124"
        fill="none"
        stroke="#0a0c0e"
        strokeWidth="2"
        opacity=".72"
      />
      <Strap x={28} y={160} paint={paint} />
      <Strap x={377} y={160} paint={paint} />
      <path
        d="M92 212H211L209 236Q208 240 202 240H98Q92 240 92 234Z"
        fill={paint('grip')}
        stroke="#05070a"
        strokeWidth="2"
      />
      <rect x="91" y="212" rx="7" width="120" height="12" fill="#0c0e11" stroke="#45494e" />
      <path
        d="M91 118 Q93 97 111 95 L189 95 Q207 97 210 117 L207 191 Q202 208 187 208H113Q94 208 92 191Z"
        fill={paint('grip')}
        stroke="#14161a"
        strokeWidth="2"
      />
      <path
        d="M93 120 Q97 98 112 97H188Q205 100 208 120"
        fill="none"
        stroke="#676e75"
        strokeWidth="1.5"
      />
      <path d="M93 126L112 134H190L208 126" fill="none" stroke="#14171a" strokeWidth="1.7" />
      <text
        transform="translate(151 104) rotate(180)"
        fill="#e5e8eb"
        fontFamily="Georgia,serif"
        fontSize="16"
        fontWeight="700"
      >
        Canon
      </text>
      <text
        transform="translate(53 115) rotate(174)"
        fill="#afb2b6"
        fontSize="9"
        fontWeight="700"
        letterSpacing="1"
      >
        EOS R8
      </text>
      <HotShoe paint={paint} />
      <ellipse
        cx="329"
        cy="56.5"
        rx="19.3"
        ry="12.7"
        fill="#090a0b"
        stroke="#898b90"
        strokeWidth="1.2"
      />
      <ellipse
        cx="329"
        cy="54.7"
        rx="17"
        ry="11"
        fill={paint('cap')}
        stroke={paint('rim')}
        strokeWidth="1.25"
      />
      <ellipse
        cx="329"
        cy="54"
        rx="14.8"
        ry="9.3"
        fill={paint('matte')}
        stroke="#0b0c0e"
        strokeWidth=".45"
      />
      <path
        d="M315 53 Q321 43 338 47.6"
        fill="none"
        stroke="#dce1e6"
        strokeOpacity=".43"
        strokeWidth=".95"
      />
      <path
        d="M313 58 Q323 71 345 59"
        fill="none"
        stroke="#050708"
        strokeOpacity=".7"
        strokeWidth="1.3"
      />
      <RoundKey paint={paint} x={313} y={79} r={8} />
      <text x="334" y="81.8" fill="#eff2f4" fontWeight="700" fontSize="9">
        M-Fn
      </text>
      <path
        d="M318 93Q322 84 335 85H348Q362 84 364 92V108Q359 121 355 121H327Q319 119 318 108Z"
        fill="#17191d"
      />
      <CommandWheel x={341} y={100} width={47} height={15} paint={paint} />
      <RoundKey paint={paint} x={292} y={129} r={10.6} />
      <circle cx="292" cy="129" r="5" fill="#c82421" stroke="#090d10" strokeWidth="1.3" />
      <circle cx="292" cy="128.7" r="3.5" fill="#ff593e" />
      <path d="M288.5 127Q290 123.5 294 125" stroke="#ffb2a2" strokeWidth=".9" fill="none" />
      <path d="M214 141h14M221 136v10" stroke="#898d91" strokeWidth=".7" />
      <circle cx="221" cy="141" r="3.5" stroke="#83868a" fill="none" strokeWidth="1.1" />
    </g>
  )
})

const Dial = memo(function Dial({ mode, paint }: { mode: Mode; paint: Paint }) {
  const position = DIAL_MODES.indexOf(mode)
  return (
    <g transform="translate(246 171)">
      <circle cy="3" r="37" fill={paint('shade')} />
      <circle r="32" fill="#14181c" stroke={paint('edge')} strokeWidth="2.3" />
      <circle r="30.5" fill="none" stroke="#868c92" strokeDasharray="1.1 1.9" strokeWidth="2.5" />
      <circle r="28.5" fill={paint('matte')} stroke="#090c0f" strokeWidth="1.2" />
      <circle r="27.2" fill="none" stroke="#858b93" strokeWidth=".5" strokeOpacity=".58" />
      <circle r="14.3" fill={paint('cap')} stroke="#191c20" strokeWidth=".8" />
      <circle r="13.1" fill={paint('texture')} opacity=".43" />
      <path d="M-38 -2h4v4h-4z" fill="#f2f2f2" />
      <path d="M-27 -6.6 A28 28 0 0 0 -27 6.6" stroke="#ff593e" strokeWidth="1.8" fill="none" />
      {DIAL_MODES.map((key, i) => {
        const turn = (i - position) * 30
        const color = key === 'A+' ? '#87e6ab' : key === mode ? '#fff' : '#e7e9eb'
        return (
          <g key={key} transform={`rotate(${turn}) translate(-21.3 0)`} fill={color}>
            {key === 'Filter' ? (
              <g fill="none" stroke={color} strokeWidth="1.3">
                <circle cx="-1.6" cy="1.2" r="2.4" />
                <circle cx="1.6" cy="1.2" r="2.4" />
                <circle cy="-1.5" r="2.4" />
              </g>
            ) : key === 'Hybrid' ? (
              <g>
                <rect
                  x="-4.5"
                  y="-3.5"
                  width="9"
                  height="7"
                  rx="1.2"
                  fill="none"
                  stroke={color}
                  strokeWidth="1.2"
                />
                <path d="M-1.3 -2l3.3 2-3.3 2Z" />
              </g>
            ) : key === 'C1' || key === 'C2' ? (
              <g>
                <rect x="-5.6" y="-4.1" width="11.2" height="8.2" rx="1.6" />
                <text y="2.4" fontSize="7.4" fontWeight="800" letterSpacing="-.25" fill="#15191d">
                  {key}
                </text>
              </g>
            ) : (
              <text
                y="2.65"
                fontSize={key === 'SCN' ? 6.25 : key === mode ? 9.75 : 8.35}
                fontWeight="750"
                letterSpacing="-.35"
              >
                {key}
              </text>
            )}
          </g>
        )
      })}
    </g>
  )
})

const Switches = memo(function Switches({
  paint,
  power,
  movie,
}: {
  paint: Paint
  power: BodyProps['power']
  movie: boolean
}) {
  return (
    <>
      <g transform="translate(68 182)">
        <circle cy="2" r="27" fill={paint('shade')} />
        <circle r="22" fill="#0b0d10" stroke={paint('rim')} strokeWidth="1.8" />
        <circle r="19" fill={paint('key')} stroke="#33383e" />
        <g transform={`rotate(${movie ? 28 : 0})`}>
          <rect
            x="-4.5"
            y="-19"
            width="9"
            height="40"
            rx="3.6"
            fill={paint('grip')}
            stroke="#090a0b"
            strokeWidth="1.1"
          />
          <rect x="-1.3" y="-16.5" width="2.6" height="10" fill="#fff" rx=".5" />
        </g>
        <g transform="translate(0 -30)" fill={movie ? '#747b82' : '#f6f8fa'}>
          <path d="M-6 -3h3l1-2h4l1 2h3v8h-12Z" />
          <circle r="2.7" cy=".9" fill="#282c31" />
        </g>
        <g transform="translate(16 -26) rotate(24)" fill={movie ? '#ff593e' : '#b0b6bc'}>
          <rect x="-5" y="-3.5" width="7" height="7" rx=".6" />
          <path d="M2 -1.5l4-2V4L2 1.5Z" />
        </g>
      </g>
      <g transform="translate(319 178)">
        <path
          d="M-16 -14A28 28 0 0 1 30 -27 L32 -26Q43 -16 32 -6L13 5Z"
          fill="#101113"
          stroke="#07080a"
        />
        <g transform={`rotate(${power === 'off' ? 10 : power === 'lock' ? 34 : 57})`}>
          <path
            d="M-8 -9L-7 -35Q-4 -39 6 -36L9 -10Z"
            fill={paint('key')}
            stroke="#07080a"
            strokeWidth="1.1"
          />
          <path d="M0 -35v7" stroke="#ff593e" strokeWidth="2.5" />
        </g>
        {(['off', 'lock', 'on'] as const).map((item, i) => (
          <text
            key={item}
            transform={`rotate(${[11, 35, 59][i]})`}
            y="-40"
            fill={power === item ? 'white' : '#dde1e5'}
            fontSize="8.15"
            letterSpacing="-.4"
            fontWeight="700"
          >
            {item.toUpperCase()}
          </text>
        ))}
        <circle cy="2" r="29" fill={paint('shade')} />
        <circle r="23.5" fill="#070b0e" stroke={paint('rim')} strokeWidth="1.6" />
        <circle r="21" fill={paint('brushed')} stroke="#090b0d" strokeWidth="2" />
        <circle r="18.5" fill={paint('cap')} opacity=".77" />
        <circle
          r="21.5"
          stroke="#b6babf"
          strokeDasharray=".85 1.35"
          strokeWidth="1.9"
          fill="none"
          opacity=".65"
        />
        {Array.from({ length: 18 }, (_, i) => (
          <path
            key={i}
            transform={`rotate(${i * 10})`}
            d="M0 0L0 -18.8A18.8 18.8 0 0 1 3.32 -18.5Z M0 0L0 18.8A18.8 18.8 0 0 1 -3.32 18.5Z"
            fill="#e0e3e6"
            opacity={0.28 * Math.pow(Math.cos(((i + 2) * Math.PI) / 18), 8)}
          />
        ))}
        <circle r="17.6" fill="none" stroke="#131619" opacity=".48" strokeWidth=".45" />
        <circle r="16.5" fill="none" stroke="#ffffff" opacity=".13" strokeWidth=".35" />
      </g>
    </>
  )
})

export function Top({
  paint,
  state,
  power,
  movie,
}: Pick<BodyProps, 'state' | 'power'> & { paint: Paint; movie: boolean }) {
  return (
    <>
      <LensBarrel paint={paint} lens={state.lens} mm={state.focalLengthMm} />
      <TopPlate paint={paint} />
      <Dial mode={state.mode} paint={paint} />
      <Switches power={power} movie={movie} paint={paint} />
    </>
  )
}
