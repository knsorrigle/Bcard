import type { Shard } from '../art/generated'

/** Comic explosion: ink-outlined shards, some with a halftone laid over them. */
export const Shards = ({ shards }: { shards: Shard[] }) =>
  shards.map(({ d, fill, dots }, i) => (
    <g key={i} className="sh">
      <path d={d} fill={fill} className="o" />
      {dots && <path d={d} fill={`url(#${dots})`} opacity=".55" />}
    </g>
  ))
