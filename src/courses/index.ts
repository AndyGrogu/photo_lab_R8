import { firstSteps } from './chapters/first-steps'
import { lenses } from './chapters/lenses'
import { depth } from './chapters/depth'
import { motion } from './chapters/motion'
import { exposure } from './chapters/exposure'
import { metering } from './chapters/metering'
import { autofocus } from './chapters/autofocus'
import { modes } from './chapters/modes'
import { colour } from './chapters/colour'
import { scenes } from './chapters/scenes'
import { filters } from './chapters/filters'
import { fieldwork } from './chapters/fieldwork'
import { wildlife } from './chapters/wildlife'
import { controls } from './chapters/controls'
import { waterAndLight } from './chapters/water-and-light'
import { portraits } from './chapters/portraits'
import { movies } from './chapters/movies'
import { masterPractice } from './chapters/master-practice'
import { stillLife } from './chapters/still-life'
import { fieldScenes } from './chapters/field-scenes'
import { bodyPractice } from './chapters/body-practice'
import { customControls } from './chapters/custom-controls'
import { creativeAssist } from './chapters/creative-assist'
import { troubleshooting } from './chapters/troubleshooting'
import { landscape } from './chapters/landscape'
import { styleCourse } from './chapters/picture-styles'
import { directionCourse } from './chapters/direction'
import { range } from './guide'
import type { Chapter, Lesson, Unit } from './types'

const units: Unit[] = [
  firstSteps,
  lenses,
  depth,
  motion,
  exposure,
  metering,
  autofocus,
  modes,
  colour,
  scenes,
  filters,
  fieldwork,
  wildlife,
  controls,
  waterAndLight,
  portraits,
  movies,
  bodyPractice,
  ...fieldScenes,
  stillLife,
  masterPractice,
  customControls,
  creativeAssist,
  troubleshooting,
  styleCourse,
  directionCourse,
  landscape,
]

export const chapters: readonly Chapter[] = units.map(({ id, title, description }) => ({
  id,
  title,
  description,
}))

export const courseOrder: readonly Lesson[] = units.flatMap((unit) =>
  unit.lessons.map((lesson) => {
    const goals = [...lesson.goals]
    if (
      !goals.some(
        (goal) =>
          goal.type === 'range' && (goal.metric === 'exposure' || goal.metric === 'bracketError'),
      )
    ) {
      goals.push(range('exposure', -0.5, 0.5))
    }
    goals.push({ type: 'sharp' })
    const framing = goals.find((goal) => goal.type === 'place')
    return {
      ...lesson,
      chapter: unit.id,
      goals,
      ...(framing && { demoPoint: { x: framing.x, y: framing.y } }),
    }
  }),
)

// Lesson numbers identify saved shots and published examples. Chapter order
// determines what comes next, including new exercises inserted before portraits.
export const lessons = [...courseOrder].sort((a, b) => a.id - b.id)

export { goalLabel, scoreLesson } from './score'
export { glossary, type GlossaryEntry } from './glossary'
export type { Chapter, Grade, Goal, Lesson, LessonResult, LessonShot, Point } from './types'
