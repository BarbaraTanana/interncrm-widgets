import { ReactElement, useCallback, useMemo } from "react";
import { MentorWorkloadContainerProps } from "../typings/MentorWorkloadProps";
import { StatusStyle, WorkloadBars, WorkloadInput } from "./components/WorkloadBars";

import "./ui/MentorWorkload.css";

// MVP-22 (1.1: layout as in the AdminWorkload mockup; click a status segment): rows come from DS_AdminHome_MentorWorkload (InternCRM.WorkloadRow): one per intern with its status,
// plus one empty row per mentor so mentors without interns still get a bar.
export function MentorWorkload(props: MentorWorkloadContainerProps): ReactElement {
    const { rows, mentorAttr, statusAttr, countAttr, unassignedAttr, onBarClick } = props;

    const items = useMemo<WorkloadInput[]>(() => {
        if (!rows?.items || !mentorAttr) {
            return [];
        }
        return rows.items.map((item, index) => {
            const count = countAttr?.get(item).value;
            return {
                mentor: mentorAttr.get(item).value || "Unnamed mentor",
                status: statusAttr?.get(item).value ?? "",
                count: count === undefined ? 1 : Number(count.toString()),
                unassigned: unassignedAttr?.get(item).value === true,
                index
            };
        });
    }, [rows, mentorAttr, statusAttr, countAttr, unassignedAttr]);

    const statuses = useMemo<StatusStyle[]>(
        () => [
            { key: "TopPerformer", label: "Top performer", color: props.colorTop || "#2B7243" },
            { key: "OnTrack", label: "On track", color: props.colorOnTrack || "#9fd0ad" },
            { key: "CheckDue", label: "Check due", color: props.colorCheckDue || "#E2B24F" },
            { key: "NeedsFeedback", label: "Needs feedback", color: props.colorNeedsFeedback || "#9e2b3b" },
            { key: "NewIntern", label: "New", color: props.colorNew || "#d9d2cf" }
        ],
        [props.colorTop, props.colorOnTrack, props.colorCheckDue, props.colorNeedsFeedback, props.colorNew]
    );

    const handleClick = useCallback(
        (index: number) => {
            const item = rows?.items?.[index];
            if (!item || !onBarClick) {
                return;
            }
            const action = onBarClick.get(item);
            if (action.canExecute && !action.isExecuting) {
                action.execute();
            }
        },
        [rows, onBarClick]
    );

    const className = ["icrm-wl", props.class].filter(Boolean).join(" ");

    if (rows && rows.status === "loading" && items.length === 0) {
        return (
            <div className={className} style={props.style}>
                <div className="icrm-wl__empty" aria-busy="true">
                    Loading…
                </div>
            </div>
        );
    }

    return (
        <div className={className} style={props.style}>
            <WorkloadBars
                items={items}
                statuses={statuses}
                maxValue={props.maxValue}
                title={props.title || undefined}
                subtitle={props.subtitle || undefined}
                hint={props.hint || undefined}
                onSegmentClick={onBarClick ? handleClick : undefined}
            />
        </div>
    );
}
