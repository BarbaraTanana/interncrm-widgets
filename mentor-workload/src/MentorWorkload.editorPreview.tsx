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
                    { key: "TopPerformer", label: "Top performer", color: "#2B7243" },
                    { key: "OnTrack", label: "On track", color: "#9fd0ad" },
                    { key: "CheckDue", label: "Check due", color: "#E2B24F" },
                    { key: "NeedsFeedback", label: "Needs feedback", color: "#9e2b3b" },
                    { key: "NewIntern", label: "New", color: "#d9d2cf" }
                ]}
                maxValue={0}
                title="Mentor workload"
                subtitle="Interns per mentor by status. Mentors with the most open work first."
                hint="Click a segment to open the matching interns."
            />
        </div>
    );
}

export function getPreviewCss(): string {
    return require("./ui/MentorWorkload.css");
}
