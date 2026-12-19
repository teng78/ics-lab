import { RichText } from '../components/Math';
import { useMemo } from 'react';
import { manifest } from '../content';
import { Rail, RailShortcuts } from '../components/Rail';
import { useAllUnits } from '../components/useUnit';
import { getWrongBook, removeWrong, setWrongResolved, useStoreVersion } from '../data/learning';
import type { Exercise } from '../content/types';

export function WrongBookPage() {
  useStoreVersion();
  const { units } = useAllUnits();
  const wrong = getWrongBook();

  const exerciseIndex = useMemo(() => {
    const map = new Map<string, { exercise: Exercise; unitId: string }>();
    for (const unit of units) {
      for (const exercise of unit.exercises) map.set(exercise.id, { exercise, unitId: unit.unitId });
    }
    return map;
  }, [units]);

  const unresolved = wrong.filter((w) => !w.resolved);

  return (
    <div className="page">
      <div className="page__main wrong">
        <h1>错题本</h1>
        <p className="wrong__lead">
          共 {wrong.length} 条，其中 {unresolved.length} 条未订正。答对同一题会自动标记为已订正；带实验现场的题目可以回到出错那一步重做。
        </p>

        {wrong.length === 0 && <p>还没有错题记录。</p>}

        <ul className="wrong__list">
          {wrong.map((record) => {
            const found = exerciseIndex.get(record.exerciseId);
            const unit = manifest.unitById[record.unitId];
            return (
              <li key={record.exerciseId} className={record.resolved ? 'is-resolved' : ''}>
                <p className="wrong__head">
                  <a href={`#/unit/${record.unitId}`}>
                    {unit ? `${unit.bookNumber} ${unit.title}` : record.unitId}
                  </a>
                  <span className="wrong__count">错 {record.wrongCount} 次</span>
                  <span className="wrong__state">{record.resolved ? '已订正' : '未订正'}</span>
                </p>
                <p className="wrong__prompt">{found ? <RichText text={found.exercise.prompt}/> : '正在读取题目…'}</p>
                <p className="wrong__answer">上次作答：{record.lastAnswer || '—'}</p>
                <div className="wrong__actions">
                  {record.replay?.labId && (
                    <a href={`#/unit/${record.unitId}?replay=${encodeURIComponent(record.exerciseId)}`}>回到出错现场</a>
                  )}
                  <a href={`#/unit/${record.unitId}?a=${encodeURIComponent(record.exerciseId)}`}>重做</a>
                  <button type="button" onClick={() => setWrongResolved(record.exerciseId, !record.resolved)}>
                    {record.resolved ? '标为未订正' : '标为已订正'}
                  </button>
                  <button type="button" onClick={() => removeWrong(record.exerciseId)}>
                    移出错题本
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </div>

      <Rail title="错题本">
        <section className="rail__box">
          <h3>说明</h3>
          <p>错题只记本机，导出备份时一并带走。</p>
          <p>「回到出错现场」会把实验恢复到当时的初态与步骤。</p>
        </section>
        <RailShortcuts />
      </Rail>
    </div>
  );
}
