import { CSSProperties, ReactElement } from "react";

export interface WorkloadInput {
    mentor: string;
    status: string;
    count: number;
    unassigned: boolean;
    index: number;
}

export interface StatusStyle {
    key: string;
    label: string;
    color: string;
}

export interface WorkloadBarsProps {
    items: WorkloadInput[];
    statuses: StatusStyle[];
    maxValue: number;
    title?: string;
    subtitle?: string;
    hint?: string;
    onSegmentClick?: (index: number) => void;
}

interface Segment {
    count: number;
    index: number;
}

interface MentorBar {
    name: string;
    unassigned: boolean;
    segments: Map<string, Segment>;
    total: number;
    attention: number;
}

const ATTENTION = ["CheckDue", "NeedsFeedback"];

export function buildBars(items: WorkloadInput[]): MentorBar[] {
    const bars = new Map<string, MentorBar>();
    items.forEach(item => {
        const key = item.unassigned ? "\u0000unassigned" : item.mentor;
        let bar = bars.get(key);
        if (!bar) {
            bar = { name: item.mentor, unassigned: item.unassigned, segments: new Map(), total: 0, attention: 0 };
            bars.set(key, bar);
        }
        if (item.count > 0 && item.status) {
            const segment = bar.segments.get(item.status) ?? { count: 0, index: item.index };
            segment.count += item.count;
            bar.segments.set(item.status, segment);
            bar.total += item.count;
            if (ATTENTION.includes(item.status)) {
                bar.attention += item.count;
            }
        }
    });
    // Mentors with the most open work (check due + needs feedback) first; interns without a mentor last.
    return Array.from(bars.values())
        .filter(bar => !bar.unassigned || bar.total > 0)
        .sort(
            (a, b) =>
                Number(a.unassigned) - Number(b.unassigned) ||
                b.attention - a.attention ||
                b.total - a.total ||
                a.name.localeCompare(b.name)
        );
}

/** Dark text on light fills, white text on dark fills. */
function textOn(color: string): string {
    const hex = color.trim().replace("#", "");
    const full = hex.length === 3 ? hex.replace(/./g, c => c + c) : hex;
    if (!/^[0-9a-fA-F]{6}$/.test(full)) {
        return "#fff";
    }
    const [r, g, b] = [0, 2, 4].map(i => parseInt(full.slice(i, i + 2), 16) / 255);
    const luminance = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    return luminance > 0.55 ? "#252329" : "#fff";
}

export function WorkloadBars(props: WorkloadBarsProps): ReactElement {
    const bars = buildBars(props.items);
    const largest = Math.max(1, ...bars.map(b => b.total));
    const scale = props.maxValue > 0 ? props.maxValue : Math.max(2, Math.ceil(largest / 2) * 2);
    const ticks = [0, scale / 2, scale];

    return (
        <section className="icrm-wl__inner" aria-label={props.title || "Mentor workload"}>
            <div className="icrm-wl__head">
                <div>
                    {props.title ? <h2 className="icrm-wl__title">{props.title}</h2> : null}
                    {props.subtitle ? <span className="icrm-wl__subtitle">{props.subtitle}</span> : null}
                </div>
                <div className="icrm-wl__legend">
                    {props.statuses.map(s => (
                        <span key={s.key}>
                            <i style={{ background: s.color }} />
                            {s.label}
                        </span>
                    ))}
                </div>
            </div>

            {bars.length === 0 ? (
                <div className="icrm-wl__empty">No mentors yet</div>
            ) : (
                <>
                    <div className="icrm-wl__grid">
                        {bars.map(bar => {
                            const width = Math.min(100, (bar.total / scale) * 100);
                            const rowKey = (bar.unassigned ? "u-" : "m-") + bar.name;
                            return [
                                <span
                                    key={rowKey + "-name"}
                                    className={"icrm-wl__name" + (bar.unassigned ? " is-unassigned" : "")}
                                    title={bar.name}
                                >
                                    {bar.name}
                                </span>,
                                <div key={rowKey + "-bar"} className="icrm-wl__track">
                                    {bar.total > 0 ? (
                                        <div className="icrm-wl__bar" style={{ width: width + "%" }}>
                                            {props.statuses.map(s => {
                                                const segment = bar.segments.get(s.key);
                                                if (!segment) {
                                                    return null;
                                                }
                                                const label =
                                                    bar.name + ": " + segment.count + " " + s.label.toLowerCase();
                                                const style: CSSProperties = {
                                                    flexGrow: segment.count,
                                                    background: s.color,
                                                    color: textOn(s.color)
                                                };
                                                return props.onSegmentClick ? (
                                                    <button
                                                        key={s.key}
                                                        type="button"
                                                        className="icrm-wl__seg"
                                                        style={style}
                                                        title={label}
                                                        aria-label={label}
                                                        onClick={() => props.onSegmentClick?.(segment.index)}
                                                    >
                                                        {segment.count}
                                                    </button>
                                                ) : (
                                                    <span key={s.key} className="icrm-wl__seg" style={style} title={label}>
                                                        {segment.count}
                                                    </span>
                                                );
                                            })}
                                        </div>
                                    ) : (
                                        <span className="icrm-wl__none">No interns</span>
                                    )}
                                </div>,
                                <span key={rowKey + "-total"} className="icrm-wl__count">
                                    <b>{bar.total}</b>
                                    <span>{bar.total === 1 ? "intern" : "interns"}</span>
                                </span>
                            ];
                        })}
                    </div>
                    <div className="icrm-wl__grid icrm-wl__scale" aria-hidden="true">
                        <span />
                        <div className="icrm-wl__ticks">
                            {ticks.map(t => (
                                <span key={t}>{Number.isInteger(t) ? t : t.toFixed(1)}</span>
                            ))}
                        </div>
                        <span />
                    </div>
                </>
            )}

            {props.hint ? <p className="icrm-wl__hint">{props.hint}</p> : null}
        </section>
    );
}
