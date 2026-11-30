# _loop 已转正

这里的五个脚本（`extract` / `emit` / `synth` / `mine` / `reach`）已挪进
[`../ingest/lib/`](../ingest/lib/)，改成统一的命令行接口，并接进了
[`../ingest/run.mjs`](../ingest/run.mjs) 的一章流水线。

**不要再用这个目录下的副本** —— 它们是转正前的版本，输入输出路径还硬编码在
本目录，跟 `ingest/` 那套已经分叉了。

保留这个目录只是留个存档，等确认没有别处引用之后再删。
