import { ReactElement, useState } from "react";

export interface RadarPoint {
    label: string;
    value: number | undefined;
    compare?: number | undefined;
}

interface RadarChartProps {
    points: RadarPoint[];
    maxValue: number;
    color: string;
    compareColor?: string;
    height: number;
    rings?: number;
    showValues?: boolean;
    compareLabel?: string;
    nowLabel?: string;
    hint?: string;
    emptyText?: string;
    note?: string;
    goodThreshold?: number;
}

// Fixed drawing geometry; the SVG scales to the card width and keeps its aspect ratio,
// so a narrow card gets no empty bands and side labels stay inside the viewBox.
const RADIUS = 110;
const SIDE_PAD = 104; // room for side labels such as "Communication"
const TOP_PAD = 44;
const BOTTOM_PAD = 52;
const VIEW_W = 2 * (RADIUS + SIDE_PAD);
const VIEW_H = TOP_PAD + 2 * RADIUS + BOTTOM_PAD;
const LINE_H = 13;

// Splits a long label into at most two lines at the space closest to the middle.
function splitLabel(label: string): string[] {
    if (label.length <= 12 || !label.includes(" ")) {
        return [label];
    }
    const mid = label.length / 2;
    let best = -1;
    for (let i = 0; i < label.length; i++) {
        if (label[i] === " " && (best < 0 || Math.abs(i - mid) < Math.abs(best - mid))) {
            best = i;
        }
    }
    return [label.slice(0, best), label.slice(best + 1)];
}

function clamp(v: number, max: number): number {
    return Math.max(0, Math.min(max, v));
}

export function RadarChart(props: RadarChartProps): ReactElement {
    const { points, maxValue, color, height } = props;
    const compareColor = props.compareColor ?? "#6f686b";
    const rings = props.rings ?? 4;
    const showValues = props.showValues ?? true;
    const [active, setActive] = useState<number | null>(null);

    const drawable = points.filter(p => p.value !== undefined);
    if (points.length < 3 || drawable.length === 0) {
        return (
            <div className="icrm-radar__empty" style={{ height }}>
                {props.emptyText ?? "No ratings yet"}
            </div>
        );
    }

    const n = points.length;
    const cx = VIEW_W / 2;
    const cy = TOP_PAD + RADIUS;
    const radius = RADIUS;
    const at = (i: number, v: number): [number, number] => {
        const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
        const r = (radius * clamp(v, maxValue)) / maxValue;
        return [cx + Math.cos(a) * r, cy + Math.sin(a) * r];
    };
    const polygon = (values: Array<number | undefined>): string =>
        values.map((v, i) => at(i, v ?? 0).map(x => x.toFixed(1)).join(",")).join(" ");
    // Axes without a value are skipped, so an unrated axis does not look like a 0% dip.
    const ratedPolygon = (values: Array<number | undefined>): string =>
        values
            .map((v, i) => (v === undefined ? null : at(i, v).map(x => x.toFixed(1)).join(",")))
            .filter((xy): xy is string => xy !== null)
            .join(" ");
    const goodThreshold = props.goodThreshold ?? 80;

    const ringPolys = Array.from({ length: rings }, (_, k) => polygon(points.map(() => (maxValue * (k + 1)) / rings)));
    const hasCompare = points.some(p => p.compare !== undefined);
    const ariaLabel =
        "Skills radar: " +
        points.map(p => `${p.label} ${p.value === undefined ? "no value" : Math.round(p.value)}`).join(", ");

    return (
        <div className="icrm-radar__wrap">
            <svg
                className="icrm-radar__svg"
                viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
                width="100%"
                style={{ maxHeight: height }}
                role="img"
                aria-label={ariaLabel}
            >
                {ringPolys.map((pts, k) => (
                    <polygon
                        key={k}
                        points={pts}
                        fill={k === rings - 1 ? "#fcfaf9" : "none"}
                        stroke={k === rings - 1 ? "#e3dcd9" : "#eee7e4"}
                    />
                ))}
                {points.map((_, i) => {
                    const [x, y] = at(i, maxValue);
                    return <line key={i} x1={cx} y1={cy} x2={x} y2={y} stroke="#eee7e4" />;
                })}
                {hasCompare && (
                    <polygon
                        points={ratedPolygon(points.map(p => p.compare))}
                        fill="none"
                        stroke={compareColor}
                        strokeWidth={2}
                        strokeDasharray="5 4"
                    />
                )}
                <polygon
                    points={ratedPolygon(points.map(p => p.value))}
                    fill={color}
                    fillOpacity={0.16}
                    stroke={color}
                    strokeWidth={2.5}
                    strokeLinejoin="round"
                />
                {points.map((p, i) => {
                    if (p.value === undefined) {
                        return null;
                    }
                    const [x, y] = at(i, p.value);
                    return (
                        <circle
                            key={i}
                            cx={x}
                            cy={y}
                            r={active === i ? 6 : 4}
                            fill={color}
                            tabIndex={0}
                            onMouseEnter={() => setActive(i)}
                            onMouseLeave={() => setActive(null)}
                            onFocus={() => setActive(i)}
                            onBlur={() => setActive(null)}
                        >
                            <title>{`${p.label} · ${Math.round(p.value)}%`}</title>
                        </circle>
                    );
                })}
                {points.map((p, i) => {
                    const a = -Math.PI / 2 + (i * 2 * Math.PI) / n;
                    const lx = cx + Math.cos(a) * (radius + 22);
                    const lines = splitLabel(p.label);
                    const extra = (lines.length - 1) * LINE_H;
                    // A top label grows upwards so it does not run into the chart.
                    const ly = cy + Math.sin(a) * (radius + 18) - (Math.sin(a) < -0.5 ? extra : 0);
                    const anchor = Math.abs(Math.cos(a)) < 0.2 ? "middle" : Math.cos(a) > 0 ? "start" : "end";
                    return (
                        <g key={i} className={active === i ? "icrm-radar__label is-active" : "icrm-radar__label"}>
                            <text x={lx} y={ly} textAnchor={anchor} className="icrm-radar__name">
                                {lines.map((line, k) => (
                                    <tspan key={k} x={lx} dy={k === 0 ? 0 : LINE_H}>
                                        {line}
                                    </tspan>
                                ))}
                            </text>
                            {showValues && (
                                <text
                                    x={lx}
                                    y={ly + extra + 15}
                                    textAnchor={anchor}
                                    className={
                                        "icrm-radar__value" +
                                        (p.value === undefined
                                            ? " is-empty"
                                            : (p.value * 100) / maxValue >= goodThreshold
                                            ? " is-good"
                                            : "")
                                    }
                                >
                                    {p.value === undefined ? "—" : `${Math.round(p.value)}%`}
                                </text>
                            )}
                        </g>
                    );
                })}
            </svg>
            {(hasCompare || props.note || props.hint) && (
                <div className="icrm-radar__footer">
                    {hasCompare ? (
                        <div className="icrm-radar__legend">
                            <span>
                                <i style={{ background: color }} />
                                {props.nowLabel ?? "Now"}
                            </span>
                            <span>
                                <i className="is-dashed" style={{ borderColor: compareColor }} />
                                {props.compareLabel ?? "Previous"}
                            </span>
                        </div>
                    ) : props.hint ? (
                        <div className="icrm-radar__hint">{props.hint}</div>
                    ) : (
                        <span />
                    )}
                    {props.note && <div className="icrm-radar__note">{props.note}</div>}
                </div>
            )}
        </div>
    );
}
