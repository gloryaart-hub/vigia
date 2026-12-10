/**
 * Diagnosis of a site that stopped loading.
 *
 * In the real product, fixed rules pick the possible causes from what was seen from
 * outside, and AI only writes the explanation and puts the steps in order. Here the
 * texts are prepared. Every claim is backed by something in `seen`, and nothing is ever
 * "certain": we can't look inside the server.
 */
export type Cause = 'domain' | 'certificate' | 'error' | 'silent' | 'cloudflare' | 'redirect' | 'unknown'
export const CAUSES: Cause[] = ['silent', 'domain', 'error', 'cloudflare', 'certificate']

export interface Diagnosis {
  /** One line, to finish "Probably: …" */
  short: string
  summary: string
  sure: 'likely' | 'unsure'
  /** What points to it. `ok` means this part works, so it is ruled out. */
  seen: { what: string; found: string; ok: boolean }[]
  /** What to do, in order. */
  steps: string[]
  /** Who can fix it. */
  who: string
  /** For the person who fixes it. The only place with technical words. */
  technical: string[]
}

interface Facts {
  host: string
  domain: string
  main: string
}

const WRITE: Record<Cause, (f: Facts) => Diagnosis> = {
  domain: ({ host, domain }) => ({
    short: 'the domain isn’t pointing to any website',
    summary: `The internet doesn’t know where to find ${domain}. That usually happens when the domain wasn’t renewed, or when someone changed its settings.`,
    sure: 'likely',
    seen: [
      { what: 'The address', found: `${domain} leads nowhere`, ok: false },
      { what: 'Other places', found: 'The same from Madrid and Frankfurt', ok: false },
      { what: 'The website', found: 'We couldn’t get as far as trying it', ok: false },
    ],
    steps: [
      `Sign in where ${domain} was bought and check that it’s renewed and paid.`,
      'If it is, ask whether someone changed the domain’s settings (the “DNS”) in the last days.',
      'Once it’s fixed, it can take a few hours to work everywhere.',
    ],
    who: 'Whoever manages the domain',
    technical: [`DNS: NXDOMAIN for ${host}`, 'HTTP: not attempted', 'Last good answer: 5 min before the first failure'],
  }),
  certificate: ({ host }) => ({
    short: 'the security certificate ran out',
    summary: 'The website is there, but browsers stop people with a “Not secure” warning. The certificate wasn’t renewed in time.',
    sure: 'likely',
    seen: [
      { what: 'The certificate', found: 'It ran out today', ok: false },
      { what: 'The address', found: 'It leads to the right place', ok: true },
      { what: 'The server', found: 'It answers', ok: true },
    ],
    steps: ['Ask the hosting company to renew the certificate now.', 'Ask them why it didn’t renew on its own, so it doesn’t happen again.'],
    who: 'The hosting company',
    technical: [`TLS: certificate expired for ${host}`, 'DNS: resolves', 'TCP 443: open'],
  }),
  error: ({ host }) => ({
    short: 'the website itself has an error',
    summary: 'The server answers, but with an error page. It often comes after an update, a new plugin, or when the server is overloaded.',
    sure: 'likely',
    seen: [
      { what: 'The website', found: 'Shows an error page', ok: false },
      { what: 'The address', found: 'It leads to the right place', ok: true },
      { what: 'The certificate', found: 'It’s valid', ok: true },
    ],
    steps: [
      'Ask the developer whether something was changed or updated today.',
      'If so, undo that change first.',
      'If nothing changed, ask the hosting company to look at the server’s error log.',
    ],
    who: 'The web developer',
    technical: [`HTTP: 500 Internal Server Error on https://${host}/`, 'TLS: valid', 'Response time: 840 ms'],
  }),
  silent: ({ host }) => ({
    short: 'the server isn’t answering',
    summary: 'We knock on the door and nobody answers. The server may be off, overloaded, or blocking visits by mistake.',
    sure: 'likely',
    seen: [
      { what: 'The server', found: 'No answer after 10 seconds', ok: false },
      { what: 'Other places', found: 'The same from Madrid and Frankfurt', ok: false },
      { what: 'The address', found: 'It leads to the right place', ok: true },
    ],
    steps: [
      'Ask the hosting company whether the server is on and how busy it is.',
      'If it’s on, ask them whether it’s blocking visits (the “firewall”).',
    ],
    who: 'The hosting company',
    technical: [`HTTP: timeout after 10 s on https://${host}/`, 'DNS: resolves', 'TCP 443: no answer'],
  }),
  cloudflare: ({ host }) => ({
    short: 'Cloudflare can’t reach the server behind it',
    summary: 'Visitors get to Cloudflare, the service in front of this website, but Cloudflare can’t reach the server where the website lives. Most likely that server is off or overloaded.',
    sure: 'likely',
    seen: [
      { what: 'Cloudflare', found: 'Answers, but says it can’t reach the server', ok: false },
      { what: 'The address', found: 'It leads to the right place', ok: true },
      { what: 'The domain', found: 'It’s still valid', ok: true },
    ],
    steps: [
      'Ask the hosting company whether the server is on.',
      'If it is, ask them to check that it lets Cloudflare in.',
      'Don’t change anything in Cloudflare yet: it’s doing its part.',
    ],
    who: 'The hosting company',
    technical: [`HTTP: 522 from Cloudflare on https://${host}/`, 'Header: cf-ray present, origin hidden', 'TLS at the edge: valid'],
  }),
  redirect: ({ host, main }) => ({
    short: `it doesn’t take visitors to ${main} anymore`,
    summary: `${host} should send people to ${main}, but it goes round in circles and never arrives.`,
    sure: 'likely',
    seen: [
      { what: 'Where it goes', found: 'Back to itself, 5 times in a row', ok: false },
      { what: main, found: 'Loads fine', ok: true },
      { what: 'The domain', found: 'It’s still valid', ok: true },
    ],
    steps: ['Ask the developer to look at how this address forwards.', `Once it’s changed, open ${host} and check where you end up.`],
    who: 'The web developer',
    technical: [`HTTP: redirect loop on https://${host}/ (5 hops)`, `Expected: 301 to https://${main}/`],
  }),
  unknown: ({ host }) => ({
    short: 'we can’t tell yet',
    summary: 'What we see from outside doesn’t point to one single cause.',
    sure: 'unsure',
    seen: [
      { what: 'The website', found: 'It fails some times and loads others', ok: false },
      { what: 'The address', found: 'It leads to the right place', ok: true },
      { what: 'The certificate', found: 'It’s valid', ok: true },
    ],
    steps: ['Send this to the hosting company and ask them to look at the server.', 'If they see nothing odd, ask the developer.'],
    who: 'The hosting company',
    technical: [`HTTP: mixed results on https://${host}/ (200, timeout, 200)`, 'DNS: resolves', 'TLS: valid'],
  }),
}

export const diagnose = (cause: Cause, facts: Facts) => WRITE[cause](facts)

/** A message ready to send to whoever can fix it. */
export const messageFor = (d: Diagnosis, label: string, since: string) =>
  [
    `Hi, ${label} isn’t loading since ${since}. Could you take a look?`,
    '',
    `What we think: ${d.summary}`,
    '',
    'What we saw from outside:',
    ...d.technical.map((t) => `- ${t}`),
  ].join('\n')
