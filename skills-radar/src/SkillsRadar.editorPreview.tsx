import { ReactElement } from "react";
import { RadarChart } from "./components/RadarChart";

export function preview(): ReactElement {
    return (
        <RadarChart
            points={[
                { label: "Data", value: 80 },
                { label: "Logic", value: 70 },
                { label: "UI", value: 85 },
                { label: "Soft 1", value: 75 },
                { label: "Soft 2", value: 65 },
                { label: "Soft 3", value: 90 }
            ]}
            maxValue={100}
            color="#9e2b3b"
            height={240}
        />
    );
}

export function getPreviewCss(): string {
    return require("./ui/SkillsRadar.css");
}
