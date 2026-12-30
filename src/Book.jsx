import React from 'react'
import { depth, ratio, title } from './catalog'
export default function Book({ p, style = {}, image, className = '', children }) {
  return (
    <span
      className={'book ' + className}
      style={{ '--r': p.artRatio ?? ratio(p), '--spine': p.spineColour, '--d': depth(p), ...style }}
    >
      <span className="b3">
        <span className="back" />
        <span className="edge side" />
        <span className="edge head" />
        <span className="edge tail" />
        <span className="leaf">{children}</span>
        <span className="front">
          <span className="inside" />
          <img draggable="false" alt={title(p)} src={image || p.frontCoverImage} />
        </span>
        {p.family === 'spiral' ? <span className="coil" /> : <span className="spine" />}
      </span>
    </span>
  )
}
