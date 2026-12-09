import { ReactElement } from "react";
import { SkillsRadarContainerProps } from "../typings/SkillsRadarProps";
import { RadarChart, RadarPoint } from "./components/RadarChart";

import "./ui/SkillsRadar.css";

// Trial build (MVP-20 step 1): fixed demo data to prove the build -> sync -> render chain.
// The next build replaces DEMO_POINTS with a Mendix data source.
const DEMO_POINTS: RadarPoint[] = [
    { label: "Data", value: 85, compare: 80 },
    { label: "Logic", value: 72, compare: 76 },
    { label: "UI", value: 89, compare: 72 },
    { label: "Communication", value: 80, compare: 60 },
    { label: "Time management", value: 70, compare: 60 },
    { label: "Code review feedback", value: 90, compare: 70 }
];

export function SkillsRadar(props: SkillsRadarContainerProps): ReactElement {
    return (
        <div className={["icrm-radar", props.class].filter(Boolean).join(" ")} style={props.style}>
            <RadarChart
                points={DEMO_POINTS}
                maxValue={props.maxValue > 0 ? props.maxValue : 100}
                color={props.color || "#9e2b3b"}
                height={props.height > 0 ? props.height : 340}
                compareLabel="Demo comparison"
            />
        </div>
    );
}
