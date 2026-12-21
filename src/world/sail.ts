// Model dimensions in metres, relative to the waterline.
export const sail = {
  halfLength: 3.25,
  mastX: 0.27,
  top: 5.93,
  flagRise: 0.043,
  yaw: 0.29,
  subjectY: 1.5,
  roll: (seconds: number) => 0.008 * Math.sin(0.87 * seconds),
}
