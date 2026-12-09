import { CSSProperties, ReactElement, useMemo, useState } from "react";

export interface CoverageInput {
    topic: string;
    group: string;
    week: number;
    score?: number;
}

export interface CoverageGridProps {
    items: CoverageInput[];
    weeks: number;
    currentWeek?: number;
    groupOrder: string[];
    yellowFrom: number;
    greenFrom: number;
    title?: string;
    onCellClick?: () => void;
}

interface TopicRow {
    topic: string;
    group: string;
    scores: Map<number, number | undefined>;
}

interface GroupBlock {
    name: string;
    rows: TopicRow[];
    asked: number;
}

function buildGroups(items: CoverageInput[], groupOrder: string[]): GroupBlock[] {
    const rows = new Map<string, TopicRow>();
    const sums = new Map<string, { total: number; count: number }>();
    const rowOf = (topic: string, group: string): TopicRow => {
        const key = group + "\u0000" + topic;
        let row = rows.get(key);
        if (!row) {
            row = { topic, group, scores: new Map() };
            rows.set(key, row);
        }
        return row;
    };

    // Week 0 items define the rows and their order; the data source returns them in display order.
    items.filter(i => i.week <= 0).forEach(i => rowOf(i.topic, i.group));
    items
        .filter(i => i.week > 0)
        .forEach(i => {
            const row = rowOf(i.topic, i.group);
            const key = row.group + "\u0000" + row.topic + "\u0000" + i.week;
            if (i.score === undefined) {
                if (!row.scores.has(i.week)) {
                    row.scores.set(i.week, undefined);
                }
                return;
            }
            // The same topic twice in one week: show the average.
            const sum = sums.get(key) ?? { total: 0, count: 0 };
            sum.total += i.score;
            sum.count += 1;
            sums.set(key, sum);
            row.scores.set(i.week, Math.round(sum.total / sum.count));
        });

    const byGroup = new Map<string, TopicRow[]>();
    rows.forEach(row => {
        const list = byGroup.get(row.group) ?? [];
        list.push(row);
        byGroup.set(row.group, list);
    });

    const order = (name: string): number => {
        const index = groupOrder.findIndex(g => g.toLowerCase() === name.toLowerCase());
        return index === -1 ? groupOrder.length : index;
    };

    return Array.from(byGroup.entries())
        .sort(([a], [b]) => order(a) - order(b) || a.localeCompare(b))
        .map(([name, list]) => ({
            name,
            rows: list,
            asked: list.filter(r => r.scores.size > 0).length
        }));
}

export function CoverageGrid(props: CoverageGridProps): ReactElement {
    const { items, weeks, currentWeek, yellowFrom, greenFrom } = props;
    const [collapsed, setCollapsed] = useState<Set<string>>(new Set());
    const [onlyNotAsked, setOnlyNotAsked] = useState(false);

    const groups = useMemo(() => buildGroups(items, props.groupOrder), [items, props.groupOrder]);
    const totalTopics = groups.reduce((n, g) => n + g.rows.length, 0);
    const totalAsked = groups.reduce((n, g) => n + g.asked, 0);
    const weekNumbers = Array.from({ length: weeks }, (_, i) => i + 1);

    const gridStyle: CSSProperties = {
        gridTemplateColumns: `minmax(160px, 280px) repeat(${weeks}, minmax(24px, 1fr)) 44px`
    };

    const toggleGroup = (name: string): void => {
        setCollapsed(previous => {
            const next = new Set(previous);
            if (next.has(name)) {
                next.delete(name);
            } else {
                next.add(name);
            }
            return next;
        });
    };

    const levelOf = (score: number): string =>
        score >= greenFrom ? "is-green" : score >= yellowFrom ? "is-yellow" : "is-red";

    const isCurrent = (week: number): boolean => currentWeek !== undefined && week === currentWeek;

    return (
        <div className="icrm-cov__inner">
            <div className="icrm-cov__head">
                {props.title ? <h2 className="icrm-cov__title">{props.title}</h2> : null}
                <span className="icrm-cov__total">
                    Asked <strong>{totalAsked}</strong> of {totalTopics} topics
                </span>
                <label className="icrm-cov__filter">
                    <input
                        type="checkbox"
                        checked={onlyNotAsked}
                        onChange={event => setOnlyNotAsked(event.target.checked)}
                    />
                    Only not asked
                </label>
            </div>

            {totalTopics === 0 ? (
                <div className="icrm-cov__empty">No topics yet</div>
            ) : (
                <div className="icrm-cov__grid" style={gridStyle} role="table" aria-label="Topic coverage by week">
                    <div className="icrm-cov__corner" role="columnheader">
                        Topic
                    </div>
                    {weekNumbers.map(week => (
                        <div
                            key={week}
                            role="columnheader"
                            className={"icrm-cov__week" + (isCurrent(week) ? " is-current" : "")}
                            title={isCurrent(week) ? "Current week" : undefined}
                        >
                            {week}
                        </div>
                    ))}
                    <div className="icrm-cov__week icrm-cov__count-head" role="columnheader" title="Times asked">
                        ×
                    </div>

                    {groups.map(group => {
                        const isCollapsed = collapsed.has(group.name);
                        const visible = onlyNotAsked ? group.rows.filter(r => r.scores.size === 0) : group.rows;
                        return [
                            <button
                                key={"g-" + group.name}
                                type="button"
                                className="icrm-cov__group"
                                aria-expanded={!isCollapsed}
                                onClick={() => toggleGroup(group.name)}
                            >
                                <span className="icrm-cov__chevron" aria-hidden="true">
                                    {isCollapsed ? "▸" : "▾"}
                                </span>
                                {group.name}
                                <span className="icrm-cov__group-count">
                                    {group.asked}/{group.rows.length}
                                </span>
                            </button>,
                            ...(isCollapsed
                                ? []
                                : visible.map(row => {
                                      const never = row.scores.size === 0;
                                      return [
                                          <div
                                              key={"t-" + group.name + row.topic}
                                              role="rowheader"
                                              className={"icrm-cov__topic" + (never ? " is-never" : "")}
                                              title={row.topic}
                                          >
                                              <span className="icrm-cov__topic-name">{row.topic}</span>
                                              {never ? <span className="icrm-cov__never">never asked</span> : null}
                                          </div>,
                                          ...weekNumbers.map(week => {
                                              const has = row.scores.has(week);
                                              const score = row.scores.get(week);
                                              const cellClass =
                                                  "icrm-cov__cell" +
                                                  (isCurrent(week) ? " is-current" : "") +
                                                  (never ? " is-never" : "");
                                              if (!has) {
                                                  return (
                                                      <div
                                                          key={"c-" + group.name + row.topic + week}
                                                          className={cellClass}
                                                          role="cell"
                                                      />
                                                  );
                                              }
                                              const label =
                                                  "Week " +
                                                  week +
                                                  " · " +
                                                  row.topic +
                                                  " · " +
                                                  (score === undefined ? "not rated" : score + "%");
                                              return (
                                                  <div
                                                      key={"c-" + group.name + row.topic + week}
                                                      className={cellClass}
                                                      role="cell"
                                                  >
                                                      <button
                                                          type="button"
                                                          className={
                                                              "icrm-cov__dot " +
                                                              (score === undefined ? "is-unrated" : levelOf(score))
                                                          }
                                                          title={label}
                                                          aria-label={label}
                                                          onClick={props.onCellClick}
                                                          disabled={!props.onCellClick}
                                                      />
                                                  </div>
                                              );
                                          }),
                                          <div
                                              key={"n-" + group.name + row.topic}
                                              role="cell"
                                              className={"icrm-cov__count" + (never ? " is-never" : "")}
                                          >
                                              {row.scores.size}
                                          </div>
                                      ];
                                  }))
                        ];
                    })}
                </div>
            )}

            <div className="icrm-cov__legend">
                <span>
                    <i className="is-green" />≥{greenFrom}%
                </span>
                <span>
                    <i className="is-yellow" />
                    {yellowFrom}–{greenFrom - 1}%
                </span>
                <span>
                    <i className="is-red" />
                    &lt;{yellowFrom}%
                </span>
                <span>
                    <i className="is-current" />
                    Current week
                </span>
            </div>
        </div>
    );
}
