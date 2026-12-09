import { ReactElement, useCallback, useMemo } from "react";
import { TopicCoverageContainerProps } from "../typings/TopicCoverageProps";
import { CoverageGrid, CoverageInput } from "./components/CoverageGrid";

import "./ui/TopicCoverage.css";

// MVP-21: rows and cells come from one list data source (DS_Intern_CoverageCells -> InternCRM.CoverageCell).
// Week 0 objects are topic rows in display order; week 1..N objects are the topics asked in that week's check.
export function TopicCoverage(props: TopicCoverageContainerProps): ReactElement {
    const { cells, topicAttr, groupAttr, weekAttr, scoreAttr, onCellClick } = props;

    const items = useMemo<CoverageInput[]>(() => {
        if (!cells?.items || !topicAttr || !groupAttr || !weekAttr) {
            return [];
        }
        return cells.items.map(item => {
            const week = weekAttr.get(item).value;
            const score = scoreAttr?.get(item).value;
            return {
                topic: topicAttr.get(item).value ?? "",
                group: groupAttr.get(item).value || "Other",
                week: week === undefined ? 0 : Number(week.toString()),
                score: score === undefined ? undefined : Number(score.toString())
            };
        });
    }, [cells, topicAttr, groupAttr, weekAttr, scoreAttr]);

    const groupOrder = useMemo(
        () =>
            (props.groupOrder || "")
                .split(",")
                .map(s => s.trim())
                .filter(Boolean),
        [props.groupOrder]
    );

    const current = props.currentWeek?.value;
    const handleClick = useCallback(() => {
        if (onCellClick?.canExecute && !onCellClick.isExecuting) {
            onCellClick.execute();
        }
    }, [onCellClick]);

    const className = ["icrm-cov", props.class].filter(Boolean).join(" ");

    if (cells && cells.status === "loading" && items.length === 0) {
        return (
            <div className={className} style={props.style}>
                <div className="icrm-cov__empty" aria-busy="true">
                    Loading…
                </div>
            </div>
        );
    }

    return (
        <div className={className} style={props.style}>
            <CoverageGrid
                items={items}
                weeks={props.weeks > 0 ? props.weeks : 12}
                currentWeek={current === undefined ? undefined : Number(current.toString())}
                groupOrder={groupOrder}
                yellowFrom={props.yellowFrom > 0 ? props.yellowFrom : 60}
                greenFrom={props.greenFrom > 0 ? props.greenFrom : 80}
                title={props.title || undefined}
                onCellClick={onCellClick ? handleClick : undefined}
            />
        </div>
    );
}
