import { useEffect, useState } from 'react';
import { BlankPaperDownload, GuideDownload } from '../components/PaperGuideLinks';
import { goToGuideAnchor, PaperGuideNav } from '../components/PaperGuideNav';
import type { GuideDocument } from '../components/PaperGuideDocument';
import type { PaperGuide } from '../content/types';

export function PaperGuidePage({ paperId, guide, anchor }: {
  paperId: string; guide: PaperGuide; anchor?: string;
}) {
  const [doc, setDoc] = useState<GuideDocument>();
  const [failed, setFailed] = useState(false);
  const [attempt, retry] = useState(0);
  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    setFailed(false);
    const read = async () => {
      const [response, { buildGuide }] = await Promise.all([
        fetch(guide.file, { signal }), import('../components/PaperGuideDocument'),
      ]);
      if (!response.ok) throw new Error(String(response.status));
      const text = await response.text();
      if (!signal.aborted) setDoc(buildGuide(text, paperId, guide));
    };
    read().catch(() => { if (!signal.aborted) setFailed(true); });
    return () => controller.abort();
  }, [guide, paperId, attempt]);
  useEffect(() => {
    if (doc) goToGuideAnchor(anchor);
  }, [doc, anchor]);

  return <div className="page pg-page">
    <article className="page__main pg-reader">
      <nav className="pg-toolbar" aria-label="精讲工具">
        <a href={'#/papers/' + paperId}>← 返回试卷</a>
        {doc && <button type="button" onClick={() => window.print()}>打印</button>}
        <BlankPaperDownload paperId={paperId}/>
        <GuideDownload guide={guide}/>
      </nav>
      <h1>{guide.title}</h1>
      {doc ? <div className="pg-body">{doc.content}</div> :
        failed ? <div role="alert">精讲暂时无法打开。可以下载 MD 原文，或
          <button type="button" onClick={() => retry(n => n + 1)}>重新加载</button>
        </div> : <p role="status">正在读取精讲…</p>}
    </article>
    {doc && <PaperGuideNav paperId={paperId} sections={doc.sections}/>}
  </div>;
}
