import { memo } from 'react'

// Shared paint servers keep both elevations consistent. All geometry is drawn
// here in the simulator, without shipping product photos or manual illustrations.
const gradients = {
  shell: ['#72767d', '#393d43', '#2c3035', '#24272b', '#191c20'],
  rim: ['#969ca1', '#50555a', '#24282c', '#404449', '#0b0c0e'],
  bezel: ['#111315', '#090a0c', '#363b41', '#505358'],
  edge: ['#8b9096', '#393d43', '#16191d', '#121418', '#08090b'],
  key: ['#595e63', '#383d43', '#2d3035', '#212429', '#111316'],
  leather: ['#45484d', '#303338', '#202326', '#171a1d'],
  screen: ['#20262e', '#151a21', '#0f1219'],
  glass: ['#171e29', '#080d14', '#070a0f', '#22262f'],
  brushed: ['#25292c', '#8b9197', '#565c60', '#43464a', '#969b9f', '#222426'],
  silver: ['#555b62', '#c1c6c9', '#f1f3f3', '#96999e', '#e1e3e4', '#62676b'],
  grip: ['#15171a', '#55595e', '#34373d', '#25282c', '#18191d', '#0e0f11'],
  wheel: ['#131518', '#57595e', '#777b81', '#373d41', '#1c2024', '#52565a', '#07090c'],
}
export type Paint = (
  name: keyof typeof gradients | 'texture' | 'knurl' | 'optic' | 'shade' | 'cap' | 'matte',
) => string

export const Finishes = memo(function Finishes({ id }: { id: string }) {
  return (
    <defs>
      {Object.entries(gradients).map(([key, colors]) => {
        const horizontal = ['brushed', 'silver', 'grip', 'wheel'].includes(key)
        return (
          <linearGradient
            key={key}
            id={id + key}
            x1="0"
            y1="0"
            x2={horizontal ? '1' : '.14'}
            y2={horizontal ? '0' : '1'}
          >
            {colors.map((color, i) => (
              <stop key={i} offset={i / (colors.length - 1)} stopColor={color} />
            ))}
          </linearGradient>
        )
      })}
      <radialGradient id={id + 'optic'} cx=".6" cy=".72" r=".74">
        <stop stopColor="#322b47" />
        <stop offset=".36" stopColor="#181a27" />
        <stop offset=".71" stopColor="#070c13" />
        <stop offset=".86" stopColor="#1c2833" />
        <stop offset="1" stopColor="#080b0e" />
      </radialGradient>
      <radialGradient id={id + 'cap'} cx=".34" cy=".14" r=".9">
        <stop stopColor="#686c71" />
        <stop offset=".24" stopColor="#484c52" />
        <stop offset=".65" stopColor="#2c3034" />
        <stop offset=".9" stopColor="#1a1d20" />
        <stop offset="1" stopColor="#0e1013" />
      </radialGradient>
      <radialGradient id={id + 'matte'} cx=".33" cy=".35" r=".77">
        <stop stopColor="#4c5056" />
        <stop offset=".62" stopColor="#34373b" />
        <stop offset=".95" stopColor="#24272a" />
        <stop offset="1" stopColor="#17191b" />
      </radialGradient>
      <radialGradient id={id + 'shade'}>
        <stop offset=".58" stopColor="#000" stopOpacity=".88" />
        <stop offset="1" stopColor="#000" stopOpacity="0" />
      </radialGradient>
      <pattern id={id + 'texture'} patternUnits="userSpaceOnUse" width="7" height="7">
        <path
          d="M.7 1h.2m2.4.3h.5m1.8 1.4h.4M1 5.3h.8m1.7-1h.2m1.9 1.8h.5"
          fill="none"
          stroke="#050609"
          strokeOpacity=".65"
          strokeWidth="1.2"
          strokeLinecap="round"
        />
        <path
          d="M.7 1.7h.2m2.4.3h.5m1.8 1.4h.4M1 6h.8m1.7-1h.2m1.9 1.8h.5"
          fill="none"
          stroke="#fff"
          strokeOpacity=".14"
          strokeWidth=".65"
          strokeLinecap="round"
        />
      </pattern>
      <pattern id={id + 'knurl'} patternUnits="userSpaceOnUse" width="4" height="5">
        <path d="M1 0v5" stroke="#080a0c" strokeWidth="1.7" />
        <path d="M2.45 0v5" stroke="#dbe1e5" strokeOpacity=".53" strokeWidth=".73" />
        <path d="M2 0h2" stroke="#090a0b" strokeWidth="1.3" />
      </pattern>
    </defs>
  )
})

export function RoundKey({
  paint,
  x,
  y,
  r = 10,
}: {
  paint: Paint
  x: number
  y: number
  r?: number
}) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cy="1.4" r={r + 2.8} fill={paint('bezel')} />
      <circle cy=".35" r={r + 1.8} fill="#07090b" />
      <circle cy=".9" r={r + 0.25} fill="#101216" stroke="#030406" />
      <circle r={r} fill={paint('cap')} stroke={paint('rim')} strokeWidth="1" />
      <circle r={r - 1.45} fill="none" stroke="#16181d" strokeOpacity=".42" strokeWidth=".52" />
      <path
        d={`M${-0.75 * r} ${-0.55 * r} q${0.66 * r} ${-0.83 * r} ${1.4 * r} ${-0.12 * r}`}
        fill="none"
        stroke="#fff"
        strokeOpacity=".36"
        strokeWidth=".65"
      />
    </g>
  )
}

export function CommandWheel({
  paint,
  x,
  y,
  width,
  height,
  angle = 0,
}: {
  paint: Paint
  x: number
  y: number
  width: number
  height: number
  angle?: number
}) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${angle})`}>
      <rect
        x={-width / 2 - 2}
        y={-height / 2 - 1.5}
        width={width + 4}
        height={height + 3}
        rx="3.5"
        fill="#07090b"
      />
      <rect
        x={-width / 2}
        y={-height / 2}
        width={width}
        height={height}
        rx="2"
        fill={paint('wheel')}
      />
      <rect
        x={-width / 2}
        y={-height / 2}
        width={width}
        height={height}
        rx="2"
        fill={paint('knurl')}
      />
      <path
        d={`M${1 - width / 2} ${-height / 2}h${width - 2}`}
        stroke="#d4dade"
        strokeOpacity=".38"
      />
    </g>
  )
}

export function Strap({ x, y, paint }: { x: number; y: number; paint: Paint }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <rect x="-8" y="-24" width="16" height="48" rx="7" fill={paint('bezel')} />
      <rect x="-6" y="-22" width="12" height="44" rx="5" fill="#06070a" />
      <rect x="-2.9" y="-20" width="5.8" height="40" rx="2.7" fill={paint('brushed')} />
      <rect x="-1.6" y="-16" width="3.2" height="32" rx="1.6" fill="#080a0b" />
    </g>
  )
}
