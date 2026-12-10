import { CalendarClock, CloudOff, LockKeyhole } from 'lucide-react'
import { AvatarGroup } from './Feedback'
import { PeoplePicker } from './PeoplePicker'
import { ALERT_KINDS, ALERT_LABEL, type AlertKind, type Assign, type Person } from '../data/model'
import { peopleNames } from '../data/agency'
import { useStore } from '../data/store'

export const KIND_ICON = { down: CloudOff, certificate: LockKeyhole, domain: CalendarClock }

/** Who gets each kind of alert: several people, one, or nobody. */
export function AssignTable({
  value,
  onChange,
  shared = {},
}: {
  value: Assign
  onChange: (kind: AlertKind, ids: string[]) => void
  /** Kinds decided somewhere else: who gets them, and why they can't be changed here. */
  shared?: Partial<Record<AlertKind, { people: Person[]; why: string }>>
}) {
  const { settings } = useStore()
  return (
    <div className="assign">
      {ALERT_KINDS.filter((k) => settings.watch[k].on).map((kind) => {
        const Icon = KIND_ICON[kind]
        const same = shared[kind]
        return (
          <div key={kind} className="assign__row">
            <p className="assign__what t-label">
              <Icon aria-hidden />
              {ALERT_LABEL[kind]}
            </p>
            {same ? (
              <div className="assign__same">
                {same.people.length > 0 && <AvatarGroup people={same.people} />}
                <span>
                  <span className="t-label">{peopleNames(same.people)}</span>
                  <span className="t-caption wrap-any">{same.why}</span>
                </span>
              </div>
            ) : (
              <PeoplePicker
                hideLabel
                label={`Who gets “${ALERT_LABEL[kind]}” alerts`}
                value={value[kind]}
                onChange={(ids) => onChange(kind, ids)}
              />
            )}
          </div>
        )
      })}
    </div>
  )
}
