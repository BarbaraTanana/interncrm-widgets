import { ReactElement } from "react";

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
    onBarClick?: (index: number) => void;
}

interface MentorBar {
    name: string;
    unassigned: boolean;
    counts: Map<string, number>;
    total: number;
    attention: number;
    firstIndex: number;
}

const ATTENTION = ["CheckDue", "NeedsFeedback"];

export function buildBars(items: WorkloadInput[]): MentorBar[] {
    const bars = new Map<string, MentorBar>();
    items.forEach(item => {
        const key = item.unassigned ? "\u0000unassigned" : item.mentor;
        let bar = bars.get(key);
        if (!bar) {
            bar = {
                name: item.mentor,
                unassigned: item.unassigned,
                counts: new Map(),
                total: 0,
                attention: 0,
                firstIndex: item.index
            };
            bars.set(key, bar);
        }
        if (item.count > 0 && item.status) {
            bar.counts.set(item.status, (bar.counts.get(item.status) ?? 0) + item.count);
            bar.total += item.count;
            if (ATTENTION.includes(item.status)) {
                bar.attention += item.count;
            }
        }
    });
    // Mentors with the most interns needing a check or feedback first; interns without a mentor last.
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

export function WorkloadBars(props: WorkloadBarsProps): ReactElement {
    const bars = buildBars(props.items);
    const mentors = bars.filter(b => !b.unassigned).length;
    const interns = bars.reduce((n, b) => n + b.total, 0);
    const scale = props.maxValue > 0 ? props.maxValue : Math.max(1, ...bars.map(b => b.total));

    return (
        <div className="icrm-wl__inner">
            <div className="icrm-wl__head">
                {props.title ? <h2 className="icrm-wl__title">{props.title}</h2> : null}
                <span className="icrm-wl__total">
                    <strong>{interns}</strong> interns · <strong>{mentors}</strong> mentors
                </span>
            </div>

            {bars.length === 0 ? (
                <div className="icrm-wl__empty">No mentors yet</div>
            ) : (
                <ul className="icrm-wl__list">
                    {bars.map(bar => {
                        const parts = props.statuses
                            .filter(s => (bar.counts.get(s.key) ?? 0) > 0)
                            .map(s => s.label + " " + bar.counts.get(s.key));
                        const summary =
                            bar.name +
                            ": " +
                            bar.total +
                            (bar.total === 1 ? " intern" : " interns") +
                            (parts.length ? " (" + parts.join(", ") + ")" : "");
                        const width = Math.min(100, (bar.total / scale) * 100);
                        const rowClass = "icrm-wl__row" + (bar.unassigned ? " is-unassigned" : "");
                        const content = (
                            <>
                                <span className="icrm-wl__name" title={bar.name}>
                                    {bar.name}
                                </span>
                                <span className="icrm-wl__track">
                                    {bar.total > 0 ? (
                                        <span className="icrm-wl__bar" style={{ width: width + "%" }}>
                                            {props.statuses.map(s => {
                                                const n = bar.counts.get(s.key) ?? 0;
                                                return n > 0 ? (
                                                    <span
                                                        key={s.key}
                                                        className="icrm-wl__seg"
                                                        style={{ flexGrow: n, background: s.color }}
                                                        title={bar.name + " · " + s.label + ": " + n}
                                                    />
                                                ) : null;
                                            })}
                                        </span>
                                    ) : (
                                        <span className="icrm-wl__none">no interns</span>
                                    )}
                                </span>
                                <span className="icrm-wl__count">{bar.total}</span>
                                <span className="icrm-wl__note">
                                    {bar.attention > 0 ? bar.attention + " need attention" : ""}
                                </span>
                            </>
                        );
                        return (
                            <li key={(bar.unassigned ? "u-" : "m-") + bar.name}>
                                {props.onBarClick ? (
                                    <button
                                        type="button"
                                        className={rowClass}
                                        title={summary}
                                        aria-label={summary}
                                        onClick={() => props.onBarClick?.(bar.firstIndex)}
                                    >
                                        {content}
                                    </button>
                                ) : (
                                    <div className={rowClass} title={summary}>
                                        {content}
                                    </div>
                                )}
                            </li>
                        );
                    })}
                </ul>
            )}

            <div className="icrm-wl__legend">
                {props.statuses.map(s => (
                    <span key={s.key}>
                        <i style={{ background: s.color }} />
                        {s.label}
                    </span>
                ))}
            </div>
        </div>
    );
}
