import {
  CN_WEEK,
  monthGrid,
  monthRange,
  weekDates,
  weekNo,
  ymd,
  isRest,
  holidayOf,
} from "../lib/date";

export function MiniMonth({
  ym,
  selected,
  onPick,
  onWeek,
  showWeeks = true,
}: {
  ym: string;
  selected: string;
  onPick: (d: string) => void;
  onWeek?: (d: string) => void;
  showWeeks?: boolean;
}) {
  const cells = monthGrid(ym);
  const t = ymd(new Date());
  return (
    <div className="mini">
      <table>
        <thead>
          <tr>
            {CN_WEEK.map((w) => (
              <th key={w}>{w}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: cells.length / 7 }, (_, r) => (
            <tr key={r}>
              {cells.slice(r * 7, r * 7 + 7).map((c) => (
                <td
                  key={c.date}
                  className={[
                    c.inMonth ? "" : "out",
                    c.date === selected ? "on" : "",
                    c.date !== selected && isRest(c.date) ? "rest" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                  title={holidayOf(c.date)?.name || ""}
                  onClick={() => onPick(c.date)}
                >
                  {Number(c.date.slice(8))}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {showWeeks && (
        <div className="weeks">
          {Array.from({ length: Math.min(5, cells.length / 7) }, (_, i) => {
            const monday = cells[i * 7].date;
            return (
              <span key={i} onClick={() => onWeek?.(monday)}>
                W{weekNo(monday)}
              </span>
            );
          })}
        </div>
      )}
    </div>
  );
}
