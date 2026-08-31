import { soluteLabel } from "../domain/catalog";
import type { SoluteId, TemperatureC } from "../domain/types";

export function Beaker({
  soluteId,
  temperatureC,
  reveal,
  dissolvedGrams,
  remainingSolidGrams = 0,
}: {
  soluteId: SoluteId;
  temperatureC: TemperatureC;
  reveal: boolean;
  dissolvedGrams?: number;
  remainingSolidGrams?: number;
}) {
  const label = soluteLabel(soluteId);
  const crystals = Array.from({ length: soluteId === "sucrose" ? 10 : 7 });
  return (
    <section className={`beaker-card ${soluteId}`} aria-label={`${label}, ${temperatureC}°C 조건`}>
      <h3>{label}</h3>
      <div className="beaker-layout">
        <div className="beaker-visual" aria-hidden="true">
          <div className="beaker-rim" />
          <div className="beaker-glass">
            <span className="measure m1">100</span><span className="measure m2">75</span><span className="measure m3">50</span><span className="measure m4">25</span>
            <div className="water-fill">
              {crystals.map((_, index) => <i key={index} className={`crystal crystal-${index + 1}`} />)}
            </div>
            {reveal && remainingSolidGrams > 0 && <div className="solid-bed">남은 고체</div>}
          </div>
          <small>mL</small>
        </div>
        <dl className="condition-list">
          <div><dt>온도</dt><dd>{temperatureC}°C</dd></div>
          <div><dt>물의 양</dt><dd>100 mL</dd></div>
          <div><dt>용질</dt><dd>{label}</dd></div>
          {reveal ? <div className="revealed-value"><dt>녹은 양</dt><dd>{dissolvedGrams} g</dd></div> : <div><dt>결과</dt><dd>관찰 뒤 공개</dd></div>}
        </dl>
      </div>
    </section>
  );
}
