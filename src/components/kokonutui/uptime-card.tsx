/**
 * @author: @dorianbaffier
 * @description: Uptime Card
 * @version: 1.0.0
 * @date: 2026-10-15
 * @license: MIT
 * @website: https://kokonutui.com
 * @github: https://github.com/kokonut-labs/kokonutui
 *
 * Added with: npx shadcn@latest add https://kokonutui.com/r/uptime-card.json
 * Changed for Vigía: styles with the tokens of the design system (uptime-card.css)
 * instead of Tailwind, plain English, a height per state so color is not needed,
 * several incidents per day, local dates, and tapping a day works on touch screens.
 */

import { X } from "lucide-react";
import {
  type KeyboardEvent,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  useCallback,
  useEffect,
  useRef,
  useState,
} from "react";
import { Button, ButtonIcon } from "@/components/Button";
import { StatusIndicator } from "@/components/Feedback";
import { cn } from "@/lib/utils";
import "./uptime-card.css";

// How much wider the bar under the pointer gets, and how far the swell
// spreads, in bars.
const MAGNIFY = 5;
const SPREAD = 2.4;
// Bars ease toward their width at this rate, per second.
const EASE = 18;

/** A glitch is a false alarm: it loaded again before anyone was alerted. */
export type DayStatus = "up" | "glitch" | "down" | "none";

export interface IncidentUpdate {
  time?: ReactNode;
  label: ReactNode;
  note?: ReactNode;
}

export interface Incident {
  id: string;
  /** Which website. */
  name: string;
  title: string;
  status: Exclude<DayStatus, "up" | "none">;
  /** It is not over yet. */
  ongoing?: boolean;
  /** How long it lasted, in words. */
  length: string;
  updates: IncidentUpdate[];
}

export interface UptimeService {
  id: string;
  name: string;
  /** How much of the time it loaded, in words. */
  uptime: string;
  /** Incidents by day index, 0 being the oldest day shown. */
  incidents?: Record<number, Incident[]>;
  /** Days with no data (before we watched it), from the start. */
  missing?: number;
}

export interface UptimeCardProps {
  title: string;
  /** A sentence that sums the chart up. */
  intro?: string;
  /** Without the card and its heading, to go inside another one. */
  bare?: boolean;
  services: UptimeService[];
  days?: number;
  /** The last day shown. */
  end: Date;
  onOpen?: (incidentId: string) => void;
  className?: string;
}

const clamp = (v: number, lo: number, hi: number) =>
  Math.min(hi, Math.max(lo, v));

const formatDay = (d: Date) =>
  d.toLocaleDateString("en-GB", {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

function statusOf(service: UptimeService, day: number): DayStatus {
  const list = service.incidents?.[day];
  if (list?.length) {
    return list.some((i) => i.status === "down") ? "down" : "glitch";
  }
  return day < (service.missing ?? 0) ? "none" : "up";
}

/** Target widths: a swell around the focus, flat without one. */
function swell(count: number, focus: number | null, out: Float64Array) {
  for (let i = 0; i < count; i++) {
    out[i] =
      focus === null
        ? 1
        : 1 + MAGNIFY * Math.exp(-(((i - focus) / SPREAD) ** 2));
  }
  return out;
}

/** The bar under x (0 to 1) when bars have these widths. */
function barAt(weights: Float64Array, x: number) {
  let total = 0;
  for (const w of weights) {
    total += w;
  }
  let at = x * total;
  for (let i = 0; i < weights.length; i++) {
    at -= weights[i];
    if (at <= 0) {
      return i;
    }
  }
  return weights.length - 1;
}

const incidentsOn = (services: UptimeService[], day: number) =>
  services.flatMap((s) => s.incidents?.[day] ?? []);

function describeDay(services: UptimeService[], day: number) {
  const list = incidentsOn(services, day);
  const first = list.find((i) => i.status === "down") ?? list[0];
  if (!first) {
    return services.every((s) => statusOf(s, day) === "none")
      ? "not watched yet"
      : "no problems";
  }
  const what =
    first.status === "glitch"
      ? `${first.name} had a false alarm`
      : first.ongoing
        ? `${first.name} isn’t loading`
        : `${first.name} was down for ${first.length}`;
  return list.length > 1 ? `${what}, and ${list.length - 1} more` : what;
}

const KEY: { status: DayStatus; label: string }[] = [
  { status: "up", label: "Loaded fine" },
  { status: "down", label: "Stopped loading" },
  { status: "glitch", label: "False alarm" },
  { status: "none", label: "Not watched yet" },
];

export default function UptimeCard({
  title,
  intro,
  bare = false,
  services,
  days = 90,
  end,
  onOpen,
  className,
}: UptimeCardProps) {
  const [active, setActive] = useState<number | null>(null);
  const [pinned, setPinned] = useState<number | null>(null);
  const barsRef = useRef<HTMLDivElement>(null);
  const sim = useRef({
    weights: new Float64Array(days).fill(1),
    target: new Float64Array(days).fill(1),
    focus: null as number | null,
    raf: 0,
    last: 0,
    reduceMotion: false,
  });
  if (sim.current.weights.length !== days) {
    sim.current.weights = new Float64Array(days).fill(1);
    sim.current.target = new Float64Array(days).fill(1);
  }

  const dateOf = (day: number) =>
    new Date(
      end.getFullYear(),
      end.getMonth(),
      end.getDate() - (days - 1 - day)
    );

  // Widths are written straight to the bars, one flex-grow per bar.
  const paint = useCallback(() => {
    const rows = barsRef.current?.querySelectorAll<HTMLElement>("[data-row]");
    const { weights } = sim.current;
    for (const row of rows ?? []) {
      const bars = row.children;
      for (let i = 0; i < bars.length; i++) {
        (bars[i] as HTMLElement).style.flexGrow = weights[i].toFixed(3);
      }
    }
  }, []);

  const tick = useCallback(
    (now: number) => {
      const s = sim.current;
      s.raf = 0;
      const dt = s.last ? Math.min((now - s.last) / 1000, 1 / 30) : 1 / 60;
      s.last = now;
      const k = 1 - Math.exp(-EASE * dt);
      let moving = false;
      for (let i = 0; i < s.weights.length; i++) {
        const gap = s.target[i] - s.weights[i];
        if (Math.abs(gap) > 0.002) {
          s.weights[i] += gap * k;
          moving = true;
        } else {
          s.weights[i] = s.target[i];
        }
      }
      paint();
      if (moving) {
        s.raf = requestAnimationFrame(tick);
      } else {
        s.last = 0;
      }
    },
    [paint]
  );

  const focusOn = useCallback(
    (focus: number | null) => {
      const s = sim.current;
      s.focus = focus;
      swell(s.weights.length, focus, s.target);
      if (s.reduceMotion) {
        s.weights.set(s.target);
        paint();
      } else if (!s.raf) {
        s.raf = requestAnimationFrame(tick);
      }
    },
    [paint, tick]
  );

  useEffect(() => {
    const s = sim.current;
    s.reduceMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)"
    ).matches;
    return () => {
      cancelAnimationFrame(s.raf);
      s.raf = 0;
    };
  }, []);

  // The swell stays on the pinned day once nothing is under the pointer.
  useEffect(() => focusOn(active ?? pinned), [active, pinned, focusOn]);

  /** The day under the pointer, found against the swollen layout. */
  const dayAt = (clientX: number) => {
    const rect = barsRef.current?.getBoundingClientRect();
    if (!rect) {
      return 0;
    }
    const x = clamp((clientX - rect.left) / rect.width, 0, 1);
    const probe = new Float64Array(days);
    let day = Math.round(x * (days - 1));
    // Centre the swell on the bar that ends up under the pointer.
    for (let pass = 0; pass < 3; pass++) {
      day = barAt(swell(days, day, probe), x);
    }
    return day;
  };

  const handlePointerMove = (event: PointerEvent<HTMLDivElement>) => {
    if (
      event.pointerType !== "mouse" &&
      !event.currentTarget.hasPointerCapture(event.pointerId)
    ) {
      return;
    }
    const day = dayAt(event.clientX);
    // Most moves stay on the same bar: skip the re-render and the retarget.
    if (day === active) {
      return;
    }
    setActive(day);
    focusOn(day);
  };

  const handlePointerDown = (event: PointerEvent<HTMLDivElement>) => {
    if (event.pointerType === "mouse" && event.button !== 0) {
      return;
    }
    if (event.pointerType !== "mouse") {
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    const day = dayAt(event.clientX);
    setActive(day);
    focusOn(day);
  };

  // Lifting a finger ends the hover before the click arrives, so the day is
  // found again from where it happened.
  const handleClick = (event: MouseEvent<HTMLDivElement>) => {
    const day = active ?? dayAt(event.clientX);
    const next = pinned === day ? null : day;
    setPinned(next);
  };

  const leave = () => {
    setActive(null);
    focusOn(pinned);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const from = active ?? pinned ?? days - 1;
    const moves: Record<string, number> = {
      ArrowLeft: -1,
      ArrowRight: 1,
      Home: -days,
      End: days,
    };
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setPinned((p) => (p === from ? null : from));
      return;
    }
    if (event.key === "Escape") {
      setPinned(null);
      setActive(null);
      focusOn(null);
      return;
    }
    const move = moves[event.key];
    if (move === undefined) {
      return;
    }
    event.preventDefault();
    const day = clamp(from + move, 0, days - 1);
    setActive(day);
    focusOn(day);
  };

  const shownDay = active ?? pinned;
  const summary =
    shownDay === null
      ? "Choose a day to see what happened"
      : `${shownDay === days - 1 ? "Today" : formatDay(dateOf(shownDay))}: ${describeDay(services, shownDay)}`;
  // The log keeps showing the last pinned day while it collapses.
  const lastPinned = useRef<number | null>(null);
  if (pinned !== null) {
    lastPinned.current = pinned;
  }
  const logDay = pinned ?? lastPinned.current;
  const pinnedIncidents = logDay === null ? [] : incidentsOn(services, logDay);

  const shownKey = KEY.filter(
    (k) => k.status !== "none" || services.some((s) => s.missing)
  );

  return (
    <section
      aria-label={title}
      className={cn("uptime", bare ? "uptime--bare" : "widget", className)}
    >
      {!bare && (
        <header className="widget__head">
          <h2 className="t-strong">{title}</h2>
        </header>
      )}
      {intro && <p className="t-body">{intro}</p>}
      <p className="uptime__summary t-body" aria-hidden>
        {summary}
      </p>

      <div
        aria-label={`${title}, day by day. Use the arrow keys to move between days and Enter to open one.`}
        aria-valuemax={days}
        aria-valuemin={1}
        aria-valuenow={(shownDay ?? days - 1) + 1}
        aria-valuetext={
          shownDay === null ? "No day chosen" : summary
        }
        className="uptime__chart"
        onBlur={() => {
          if (active !== null) {
            leave();
          }
        }}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        onLostPointerCapture={(event) => {
          // A touch's implicit capture on the bar it started on moves to this
          // element on pointerdown; that bubbling event is not the end.
          if (event.target === event.currentTarget) {
            leave();
          }
        }}
        onPointerDown={handlePointerDown}
        onPointerLeave={(event) => {
          if (event.pointerType === "mouse") {
            leave();
          }
        }}
        onPointerMove={handlePointerMove}
        ref={barsRef}
        role="slider"
        tabIndex={0}
      >
        {services.map((service) => (
          <div key={service.id}>
            <div className="uptime__name">
              <span className="t-label wrap-any">{service.name}</span>
              <span className="t-caption">{service.uptime}</span>
            </div>
            <div
              className={cn(
                "uptime__row",
                shownDay !== null && "uptime__row--focused"
              )}
              data-row
            >
              {Array.from({ length: days }, (_, day) => (
                <div
                  className={cn(
                    "uptime__day",
                    `uptime__day--${statusOf(service, day)}`,
                    day === shownDay && "uptime__day--lit"
                  )}
                  key={day}
                />
              ))}
            </div>
          </div>
        ))}
        <div className="uptime__ends t-caption">
          <span>{days} days ago</span>
          <span>Today</span>
        </div>
      </div>

      {/* A pinned day opens what happened. */}
      <div
        className={cn("uptime__log", pinned !== null && "uptime__log--open")}
        inert={pinned === null}
      >
        <div className="uptime__log-clip">
          {logDay !== null && (
            <div className="uptime__log-box">
              <div className="uptime__log-head">
                <h3 className="t-strong">{formatDay(dateOf(logDay))}</h3>
                <ButtonIcon
                  icon={<X aria-hidden />}
                  label="Close day"
                  onClick={() => {
                    setPinned(null);
                    focusOn(null);
                    barsRef.current?.focus({ preventScroll: true });
                  }}
                  size="sm"
                />
              </div>
              {pinnedIncidents.length === 0 && (
                <p className="t-body c-caption">
                  {services.every((s) => statusOf(s, logDay) === "none")
                    ? "We weren’t watching yet."
                    : "No problems this day."}
                </p>
              )}
              {pinnedIncidents.map((incident) => (
                <div className="uptime__incident" key={incident.id}>
                  <p className="uptime__what">
                    <StatusIndicator
                      label={incident.title}
                      status={incident.status === "down" ? "error" : "warning"}
                    />
                    <span className="t-label wrap-any">{incident.name}</span>
                    <span className="t-caption">{incident.length}</span>
                  </p>
                  <ol className="uptime__updates">
                    {incident.updates.map((update, n) => (
                      <li className="t-label" key={n}>
                        <span className="c-caption">{update.time}</span>
                        <span>
                          {update.label}
                          {update.note && (
                            <span className="t-caption"> {update.note}</span>
                          )}
                        </span>
                      </li>
                    ))}
                  </ol>
                  {onOpen && (
                    <Button
                      onClick={() => onOpen(incident.id)}
                      size="sm"
                      variant="outline"
                    >
                      See details
                    </Button>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      <ul className="uptime__key t-caption" aria-hidden>
        {shownKey.map((k) => (
          <li key={k.status}>
            <span className="uptime__swatch">
              <span className={`uptime__day uptime__day--${k.status}`} />
            </span>
            {k.label}
          </li>
        ))}
      </ul>
    </section>
  );
}
