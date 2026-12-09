import { ReactElement } from "react";
import { WorkloadBars } from "./components/WorkloadBars";

export function preview(): ReactElement {
    return (
        <div className="icrm-wl">
            <WorkloadBars
                items={[
                    { mentor: "Mentor A", status: "OnTrack", count: 2, unassigned: false, index: 0 },
                    { mentor: "Mentor A", status: "CheckDue", count: 1, unassigned: false, index: 1 },
                    { mentor: "Mentor B", status: "TopPerformer", count: 1, unassigned: false, index: 2 },
                    { mentor: "Mentor B", status: "NewIntern", count: 1, unassigned: false, index: 3 },
                    { mentor: "Without mentor", status: "NeedsFeedback", count: 1, unassigned: true, index: 4 }
                ]}
                statuses={[
                    { key: "TopPerformer", label: "Top performer", color: "#236e39" },
                    { key: "OnTrack", label: "On track", color: "#7cc38f" },
                    { key: "CheckDue", label: "Check due", color: "#e2b33c" },
                    { key: "NeedsFeedback", label: "Needs feedback", color: "#9e2b3b" },
                    { key: "NewIntern", label: "New", color: "#c9c1be" }
                ]}
                maxValue={0}
                title="Mentor workload"
            />
        </div>
    );
}

export function getPreviewCss(): string {
    return require("./ui/MentorWorkload.css");
}
