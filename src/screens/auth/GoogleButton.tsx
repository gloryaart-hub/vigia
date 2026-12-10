import { useState } from 'react'
import { Button } from '../../components/Button'
import { SAMPLE_USER } from '../../data/sample'
import { useStore } from '../../data/store'

// One-color mark, so it follows the text color of the button.
const GoogleMark = () => (
  <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden>
    <path d="M12.48 10.92v3.28h7.84c-.24 1.84-.853 3.187-1.787 4.133-1.147 1.147-2.933 2.4-6.053 2.4-4.827 0-8.6-3.893-8.6-8.72s3.773-8.72 8.6-8.72c2.6 0 4.507 1.027 5.907 2.347l2.307-2.307C18.747 1.44 16.133 0 12.48 0 5.867 0 .307 5.387.307 12s5.56 12 12.173 12c3.573 0 6.267-1.173 8.373-3.36 2.16-2.16 2.84-5.213 2.84-7.667 0-.76-.053-1.467-.173-2.053H12.48z" />
  </svg>
)

/** Simulated: signs in with a sample account, nothing is sent to Google. */
export function GoogleButton() {
  const { signIn } = useStore()
  const [loading, setLoading] = useState(false)
  return (
    <>
      <div className="auth__or t-caption">
        <hr className="divider" />
        or
        <hr className="divider" />
      </div>
      <Button
        variant="outline"
        size="lg"
        block
        loading={loading}
        iconLeft={<GoogleMark />}
        onClick={() => {
          setLoading(true)
          setTimeout(() => signIn(SAMPLE_USER.email), 700)
        }}
      >
        Continue with Google
      </Button>
    </>
  )
}
