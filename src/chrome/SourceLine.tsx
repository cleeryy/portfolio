type SourceLineProps = {
  text: string
}

/** The provenance line every chapter ends on. Static; never counts. */
export default function SourceLine({ text }: SourceLineProps) {
  return <p className="source-line">{text}</p>
}
