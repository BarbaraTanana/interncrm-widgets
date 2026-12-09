import { ReactElement } from "react";
import { CoverageGrid } from "./components/CoverageGrid";

export function preview(): ReactElement {
    return (
        <div className="icrm-cov">
            <CoverageGrid
                items={[
                    { topic: "Domain model", group: "Data", week: 0 },
                    { topic: "OQL", group: "Data", week: 0 },
                    { topic: "Microflows", group: "Logic", week: 0 },
                    { topic: "Pages", group: "UI", week: 0 },
                    { topic: "Domain model", group: "Data", week: 1, score: 84 },
                    { topic: "Microflows", group: "Logic", week: 2, score: 66 },
                    { topic: "Pages", group: "UI", week: 3, score: 52 }
                ]}
                weeks={12}
                currentWeek={4}
                groupOrder={["Data", "Logic", "UI"]}
                yellowFrom={60}
                greenFrom={80}
                title="Topic coverage"
            />
        </div>
    );
}

export function getPreviewCss(): string {
    return require("./ui/TopicCoverage.css");
}
