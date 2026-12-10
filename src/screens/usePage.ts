import { useEffect, useRef } from 'react'

/** Sets the window title and moves focus to the heading, so screen readers announce the new screen. */
export function usePage(title: string) {
  const heading = useRef<HTMLHeadingElement>(null)
  useEffect(() => {
    document.title = `${title} · Vigía`
    heading.current?.focus()
  }, [title])
  return heading
}
