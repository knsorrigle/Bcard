import { DeadSite } from './DeadSite'
import { Head } from './Head'
import { Letters } from './Letters'
import { Nog } from './Nog'
import { Patterns } from './Patterns'
import { Cafe } from './scenes/Cafe'
import { EventHorizon } from './scenes/EventHorizon'
import { Jukebox } from './scenes/Jukebox'
import { Mandi } from './scenes/Mandi'
import { Rooftop } from './scenes/Rooftop'
import { Shade } from './scenes/Shade'
import { Chai } from './stickers/Chai'
import { Cursor } from './stickers/Cursor'
import { DeadTab } from './stickers/DeadTab'
import { DragMe } from './stickers/DragMe'
import { HireMe } from './stickers/HireMe'
import { NogHead } from './stickers/NogHead'
import { PixelHeart } from './stickers/PixelHeart'

/**
 * Every shared drawing, mounted once. The rest of the page points at them with <use href="#id">.
 * Nobody sees these originals, so their own loops stay off. The copies run their own.
 */
export const Sprite = () => (
  <svg width="0" height="0" style={{ position: 'absolute', '--run': 'paused' }} aria-hidden="true">
    <defs>
      <Letters />
      <Head />
      <Nog />
      <DeadSite />
      <Cafe />
      <EventHorizon />
      <Jukebox />
      <Mandi />
      <Rooftop />
      <Shade />
      <HireMe />
      <NogHead />
      <Chai />
      <Cursor />
      <DragMe />
      <DeadTab />
      <PixelHeart />
      <Patterns />
    </defs>
  </svg>
)
