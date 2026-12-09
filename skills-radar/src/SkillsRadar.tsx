import { ReactElement, useMemo } from "react";
import { SkillsRadarContainerProps } from "../typings/SkillsRadarProps";
import { RadarChart, RadarPoint } from "./components/RadarChart";

import "./ui/SkillsRadar.css";

// MVP-20: axes come from a list data source (DS_Intern_SkillPoints -> InternCRM.SkillPoint),
// one object per axis, in the order the data source returns them.
export function SkillsRadar(props: SkillsRadarContainerProps): ReactElement {
    const { skillPoints, labelAttr, valueAttr } = props;
    const height = props.height > 0 ? props.height : 380;

    const points = useMemo<RadarPoint[]>(() => {
        if (!skillPoints?.items || !labelAttr || !valueAttr) {
            return [];
        }
        return skillPoints.items.map(item => {
            const label = labelAttr.get(item).value ?? "";
            const raw = valueAttr.get(item).value;
            return { label, value: raw === undefined ? undefined : Number(raw.toString()) };
        });
    }, [skillPoints, labelAttr, valueAttr]);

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

    return (
        <div className={className} style={props.style}>
            <RadarChart
                points={points}
                maxValue={props.maxValue > 0 ? props.maxValue : 100}
                color={props.color || "#9e2b3b"}
                height={height}
                emptyText="No ratings yet"
                note={props.note || undefined}
                goodThreshold={props.goodThreshold > 0 ? props.goodThreshold : 80}
            />
        </div>
    );
}
