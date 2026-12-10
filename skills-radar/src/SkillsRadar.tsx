import { ReactElement, useMemo, useState } from "react";
import { SkillsRadarContainerProps } from "../typings/SkillsRadarProps";
import { RadarChart, RadarPoint } from "./components/RadarChart";

import "./ui/SkillsRadar.css";

type Mode = "ago" | "cohort" | "none";

const TABS: Array<{ key: Mode; label: string }> = [
    { key: "ago", label: "4 weeks ago" },
    { key: "cohort", label: "Cohort average" },
    { key: "none", label: "None" }
];

function toNumber(raw: { toString(): string } | undefined): number | undefined {
    return raw === undefined ? undefined : Number(raw.toString());
}

// MVP-20: axes come from a list data source (DS_Intern_SkillPoints -> InternCRM.SkillPoint),
// one object per axis, in the order the data source returns them.
// MVP-23: optional second (dashed) series, switched by tabs without reloading the data:
// "4 weeks ago" (agoAttr) or "Cohort average" (cohortAttr).
export function SkillsRadar(props: SkillsRadarContainerProps): ReactElement {
    const { skillPoints, labelAttr, valueAttr, agoAttr, cohortAttr } = props;
    const height = props.height > 0 ? props.height : 380;
    const hasCompareSource = !!agoAttr || !!cohortAttr;
    const [mode, setMode] = useState<Mode>((props.defaultMode as Mode) ?? "ago");

    const compareAttr = mode === "ago" ? agoAttr : mode === "cohort" ? cohortAttr : undefined;

    const points = useMemo<RadarPoint[]>(() => {
        if (!skillPoints?.items || !labelAttr || !valueAttr) {
            return [];
        }
        return skillPoints.items.map(item => ({
            label: labelAttr.get(item).value ?? "",
            value: toNumber(valueAttr.get(item).value),
            compare: compareAttr ? toNumber(compareAttr.get(item).value) : undefined
        }));
    }, [skillPoints, labelAttr, valueAttr, compareAttr]);

    const className = ["icrm-radar", props.class].filter(Boolean).join(" ");

    if (skillPoints && skillPoints.status === "loading") {
        return (
            <div className={className} style={props.style}>
                <div className="icrm-radar__empty" style={{ height }} aria-busy="true">
                    Loading…
                </div>
            </div>
        );
    }

    const nowLabel = props.nowLabel?.value || "Now";
    const agoLabel = props.agoLabel?.value || "4 weeks ago";
    const compareLabel = mode === "ago" ? agoLabel : "Cohort average";
    const hasMain = points.some(p => p.value !== undefined);
    const missingCompare = mode !== "none" && hasMain && !points.some(p => p.compare !== undefined);
    const hint = missingCompare
        ? mode === "ago"
            ? `No checks yet for ${agoLabel.toLowerCase()} or earlier`
            : "No cohort data yet"
        : undefined;

    return (
        <div className={className} style={props.style}>
            {hasCompareSource && (
                <div className="icrm-radar__tabs" role="tablist" aria-label="Compare with">
                    {TABS.filter(t => t.key === "none" || (t.key === "ago" ? !!agoAttr : !!cohortAttr)).map(t => (
                        <button
                            key={t.key}
                            type="button"
                            role="tab"
                            aria-selected={mode === t.key}
                            className={"icrm-radar__tab" + (mode === t.key ? " is-active" : "")}
                            onClick={() => setMode(t.key)}
                        >
                            {t.label}
                        </button>
                    ))}
                </div>
            )}
            <RadarChart
                points={points}
                maxValue={props.maxValue > 0 ? props.maxValue : 100}
                color={props.color || "#9e2b3b"}
                height={height}
                emptyText="No ratings yet"
                note={props.note || undefined}
                goodThreshold={props.goodThreshold > 0 ? props.goodThreshold : 80}
                nowLabel={nowLabel}
                compareLabel={compareLabel}
                hint={hint}
            />
        </div>
    );
}
