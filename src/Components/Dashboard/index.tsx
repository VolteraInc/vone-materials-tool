import { useMemo, type ReactNode } from "react";
import {
    CheckCircleIcon,
    ClockCountdownIcon,
    DropIcon,
    QuestionIcon,
    XCircleIcon,
} from "@phosphor-icons/react";
import { FetchMaterials_Vone } from "../Actions/Database/VoneMaterials";
import PageHeader from "../Global/PageHeader";
import "./index.scss";
import { parseCalendarDate } from "../../utils/calendarDate";

type Row = { name: string; type?: string; material?: string; useBy?: string };

const DAY = 86_400_000;
const SOON_DAYS = 90;

const parseDate = (iso?: string) => {
    const t = parseCalendarDate(iso ?? "").getTime();
    return Number.isNaN(t) ? null : t; // "unknown" -> null
};

function countBy(rows: Row[], key: "type" | "material"): [string, number][] {
    const map = new Map<string, number>();
    rows.forEach((r) => {
        const k = r[key]?.trim() || "Unspecified";
        map.set(k, (map.get(k) ?? 0) + 1);
    });
    return Array.from(map.entries()).sort((a, b) => b[1] - a[1]);
}

// Keep the top n, fold the rest into "Other"
function topN(entries: [string, number][], n: number): [string, number][] {
    if (entries.length <= n) return entries;
    const rest = entries.slice(n).reduce((s, [, c]) => s + c, 0);
    return [...entries.slice(0, n), ["Other", rest]];
}

function StatTile({ label, value, icon, tone }: {
    label: string; value: number; icon: ReactNode; tone?: "good" | "warning" | "critical" | "muted";
}) {
    return (
        <div className="stat-tile">
            <span className={`stat-tile__icon stat-tile__icon--${tone ?? "default"}`}>{icon}</span>
            <div>
                <p className="stat-tile__label">{label}</p>
                <p className="stat-tile__value">{value.toLocaleString()}</p>
            </div>
        </div>
    );
}

function BarList({ title, entries }: { title: string; entries: [string, number][] }) {
    const max = Math.max(...entries.map(([, n]) => n), 1);
    const total = entries.reduce((s, [, n]) => s + n, 0);
    return (
        <section className="dash-card">
            <h2 className="dash-card__title">{title}</h2>
            <ol className="bar-list">
                {entries.map(([label, n]) => (
                    <li
                        key={label}
                        className="bar-list__row"
                        data-tip={`${label}: ${n} (${Math.round((n / total) * 100)}%)`}
                    >
                        <span className="bar-list__label">{label}</span>
                        <span className="bar-list__track">
                            <span className="bar-list__bar" style={{ width: `${(n / max) * 100}%` }} />
                        </span>
                        <span className="bar-list__value">{n}</span>
                    </li>
                ))}
            </ol>
        </section>
    );
}

export default function Dashboard() {
    const { data, loading, error } = FetchMaterials_Vone();

    const stats = useMemo(() => {
        const rows = (data ?? []) as Row[];
        const today = new Date().setHours(0, 0, 0, 0);

        let expired = 0, soon = 0, valid = 0, unknown = 0;
        const upcoming: { row: Row; t: number }[] = [];

        rows.forEach((row) => {
            const t = parseDate(row.useBy);
            if (t === null) unknown++;
            else if (t < today) expired++;
            else {
                if (t - today <= SOON_DAYS * DAY) soon++;
                else valid++;
                upcoming.push({ row, t });
            }
        });

        upcoming.sort((a, b) => a.t - b.t);

        return {
            total: rows.length,
            expired, soon, valid, unknown,
            byType: topN(countBy(rows, "type"), 6),
            byMaterial: topN(countBy(rows, "material"), 6),
            nextUp: upcoming.slice(0, 5).map(({ row, t }) => ({
                name: row.name,
                type: row.type,
                date: new Date(t).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" }),
                days: Math.round((t - today) / DAY),
            })),
            today,
        };
    }, [data]);

    const segments = [
        { key: "expired", label: "Expired", count: stats.expired, icon: <XCircleIcon size={14} weight="fill" /> },
        { key: "soon", label: `Expiring within ${SOON_DAYS} days`, count: stats.soon, icon: <ClockCountdownIcon size={14} weight="fill" /> },
        { key: "valid", label: "In date", count: stats.valid, icon: <CheckCircleIcon size={14} weight="fill" /> },
        { key: "unknown", label: "Unknown expiry", count: stats.unknown, icon: <QuestionIcon size={14} weight="fill" /> },
    ];

    return (
        <>
            <PageHeader title="Dashboard" />
            <div className="dashboard">


                {loading ? (
                    <p className="dashboard__message">Loading…</p>
                ) : error ? (
                    <p className="dashboard__message">{String(error)}</p>
                ) : stats.total === 0 ? (
                    <p className="dashboard__message">No inks found</p>
                ) : (
                    <>
                        <div className="dashboard__stats">
                            <StatTile label="Total inks" value={stats.total} icon={<DropIcon size={22} weight="duotone" />} />
                            <StatTile label="Expired" value={stats.expired} tone="critical" icon={<XCircleIcon size={22} weight="fill" />} />
                            <StatTile label={`Expiring in ${SOON_DAYS} days`} value={stats.soon} tone="warning" icon={<ClockCountdownIcon size={22} weight="fill" />} />
                            <StatTile label="Unknown expiry" value={stats.unknown} tone="muted" icon={<QuestionIcon size={22} weight="fill" />} />
                        </div>

                        <section className="dash-card">
                            <h2 className="dash-card__title">Expiry status</h2>
                            <div className="segbar" role="img" aria-label="Expiry status breakdown">
                                {segments.filter((s) => s.count > 0).map((s) => (
                                    <span
                                        key={s.key}
                                        className={`segbar__segment segbar__segment--${s.key}`}
                                        style={{ flexGrow: s.count }}
                                        data-tip={`${s.label}: ${s.count}`}
                                    />
                                ))}
                            </div>
                            <ul className="segbar__legend">
                                {segments.map((s) => (
                                    <li key={s.key}>
                                        <span className={`segbar__key segbar__key--${s.key}`}>{s.icon}</span>
                                        <span>{s.label}</span>
                                        <strong>{s.count}</strong>
                                    </li>
                                ))}
                            </ul>
                        </section>

                        <div className="dashboard__grid">
                            <BarList title="Inks by type" entries={stats.byType} />
                            <BarList title="Inks by material" entries={stats.byMaterial} />
                        </div>

                        <section className="dash-card">
                            <h2 className="dash-card__title">Next to expire</h2>
                            {stats.nextUp.length === 0 ? (
                                <p className="dashboard__message">Nothing upcoming</p>
                            ) : (
                                <ul className="next-up">
                                    {stats.nextUp.map((i) => (
                                        <li key={`${i.name}-${i.date}`}>
                                            <span className="next-up__name">{i.name}</span>
                                            <span className="next-up__type">{i.type}</span>
                                            <span className="next-up__date">{i.date}</span>
                                            <span className="next-up__days">{i.days === 0 ? "today" : `${i.days} d`}</span>
                                        </li>
                                    ))}
                                </ul>
                            )}
                        </section>
                    </>
                )}
            </div>
        </>
    );
}