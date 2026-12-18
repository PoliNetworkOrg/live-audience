import { type RevealProps, Sparkles, Value } from "./shared.tsx"

/** Placeholder, to be drawn. */
export default function Envelope({ look, value }: RevealProps) {
  return (
    <>
      <Value look={look} value={value} className="top-[70px]" />
      <Sparkles look={look} top={70} />
    </>
  )
}
