/** The table under everything. Generations of students have left their thoughts on it, with a ballpoint pen. */
import { memo } from 'react';
import { useSave } from '../state/save.ts';

const tally = (n: number): string => {
  let d = '';
  for (let i = 0; i < n; i++) {
    const group = Math.floor(i / 5);
    const k = i % 5;
    const x = group * 40;
    d += k < 4 ? `M${x + k * 7} 0l${(i % 3) - 1} 20` : `M${x - 5} 16l32 -11`;
  }
  return d;
};
export const Table = memo(function Table() {
  const { classes } = useSave();
  const days = Math.min(40, Object.keys(classes).length);
  return (
    <svg className="table-top" viewBox="0 0 412 860" preserveAspectRatio="xMidYMax slice" aria-hidden="true">
      <g fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
        <path d="M322 560l-4 76M346 558l-5 78M300 584l70 3M297 610l72 2" />
        <path d="M303 566l11 11M314 566l-11 11M351 590l12 12M362 590l-12 12M327 616l11 11M337 616l-10 12" />
        <circle cx="333" cy="597" r="6.5" />
        <circle cx="307" cy="624" r="6" />
        <path d="M66 706c-9-12-27-3-20 11 4 8 13 13 21 21 7-9 15-14 18-22 5-14-12-22-19-10z" />
        <path d="M286 744c-6-12-8-22-7-30 8 1 16 6 21 12 6-2 14-2 20 0 5-6 12-11 20-12 1 9-1 18-6 28 5 14 0 28-14 34-9 4-19 4-28 0-12-6-13-18-6-32z" />
        <path d="M298 748v4M323 748v4M306 760c3 3 7 3 10 0M311 757v3M340 770c10 2 14-8 7-12" />
        <path d="M140 768c14-3 34 2 58-1M20 505l28-3M24 512l30-2" />
        {days > 0 && <path d={tally(days)} transform="translate(26 800)" />}
      </g>
      <g fill="currentColor" className="scrawl">
        <text x="22" y="660" transform="rotate(-7 22 660)" fontSize="19">
          Jomar was here
        </text>
        <text x="140" y="708" transform="rotate(3 140 708)" fontSize="17">
          1 + 1 = 10
        </text>
        <text x="94" y="731" fontSize="15">
          K + ?
        </text>
        <text x="140" y="762" transform="rotate(-2 140 762)" fontSize="16">
          while (alive) kape();
        </text>
        <text x="18" y="600" transform="rotate(4 18 600)" fontSize="17">
          Lord, kahit 1.0 lang
        </text>
        <text x="210" y="834" transform="rotate(-3 210 834)" fontSize="15">
          sleep &lt; deadline
        </text>
        <text x="176" y="640" transform="rotate(-5 176 640)" fontSize="15">
          Para po!
        </text>
      </g>
    </svg>
  );
});
