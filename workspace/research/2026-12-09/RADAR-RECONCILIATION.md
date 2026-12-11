# Radar source reconciliation · 2026-12-09 ICT

## Scope and method

Read all 10 `TOPGIT_*` reports directly listed in the owner-provided Radar folder, then checked the two `LUMOS_INDEX` generations for their source IDs. Report IDs below use the Drive file ID (`drive:<id>`) so same-day runs cannot collapse together. Report title times are ICT (UTC+07:00). The Drive ID is the source identity; the G1 ID map supplies an additional `TOPGIT_RADAR:report-*` identifier for its seven indexed reports.

The visible G1/G2 index maps cover the two 31 October reports and 1–5 November reports. The three reports dated 6, 13 and 20 November are present in the shared folder but absent from those maps. Their Drive file IDs and report titles are therefore retained directly; no missing stable ID is inferred.

## Reports located

| Run ID | Timestamp (ICT) | Report title | Drive file ID | Indexed source ID |
| --- | --- | --- | --- | --- |
| `drive:1g_ara6WbGzZ67ysl2vQQ9lisIq8Qv7OgjBH2LQdMPEE` | 2026-10-31 22:03 | `TOPGIT_2026-10-31_2203_ICT` | `1g_ara6WbGzZ67ysl2vQQ9lisIq8Qv7OgjBH2LQdMPEE` | `TOPGIT_RADAR:report-20261031-2203` |
| `drive:1WyT7k6FNK4hATbLlwaER0D2M_R7XGzMqnjNPZ_IL2_I` | 2026-10-31 22:13 | `TOPGIT_2026-10-31_2213_ICT` | `1WyT7k6FNK4hATbLlwaER0D2M_R7XGzMqnjNPZ_IL2_I` | `TOPGIT_RADAR:report-20261031-2213` |
| `drive:1bXWsgynuhkLR6n8Xy5uW_-uIwVpFp5gJbtZzslm618Q` | 2026-11-01 03:28 | `TOPGIT_2026-11-01_0328_ICT` | `1bXWsgynuhkLR6n8Xy5uW_-uIwVpFp5gJbtZzslm618Q` | `TOPGIT_RADAR:report-20261101` |
| `drive:1XvEsvNtcGTPvJtZRGs1TAoQynHQMcEhwZYnAqMBvi3Q` | 2026-11-02 03:27 | `TOPGIT_2026-11-02_0327_ICT` | `1XvEsvNtcGTPvJtZRGs1TAoQynHQMcEhwZYnAqMBvi3Q` | `TOPGIT_RADAR:report-20261102` |
| `drive:1cueMMGXlG3zp5WHn29hgMCUaLbucYInR_UMB-NFiwIg` | 2026-11-03 03:30 | `TOPGIT_2026-11-03_0330_ICT` | `1cueMMGXlG3zp5WHn29hgMCUaLbucYInR_UMB-NFiwIg` | `TOPGIT_RADAR:report-20261103` |
| `drive:1l1aIzA3nOu7ADBGVG0KtUVvrF1GhrVKOy-lxxMX-4-o` | 2026-11-04 03:35 | `TOPGIT_2026-11-04_0335_ICT` | `1l1aIzA3nOu7ADBGVG0KtUVvrF1GhrVKOy-lxxMX-4-o` | `TOPGIT_RADAR:report-20261104` |
| `drive:1RcpcCaqRfVMIYkiKJGpI9AHYVTaqozjSKeS3wz7YZJg` | 2026-11-05 00:28 | `TOPGIT_2026-11-05_0028_ICT` | `1RcpcCaqRfVMIYkiKJGpI9AHYVTaqozjSKeS3wz7YZJg` | `TOPGIT_RADAR:report-20261105` |
| `drive:1T7ZU-h4t6g434AM7yO43Ktq-F2oZkY8ZOsXPjJl_aLk` | 2026-11-06 19:45 | `TOPGIT_2026-11-06_1945_ICT` | `1T7ZU-h4t6g434AM7yO43Ktq-F2oZkY8ZOsXPjJl_aLk` | Not present in the checked ID maps |
| `drive:17BUXoAZEpuX4LUF2Cxjuqe-ht53ybZs23xb9qnUCPUI` | 2026-11-13 19:45 | `TOPGIT_2026-11-13_1945_ICT` | `17BUXoAZEpuX4LUF2Cxjuqe-ht53ybZs23xb9qnUCPUI` | Not present in the checked ID maps |
| `drive:1jYVEVCRYqJW5h0KGrV6qp1l8TKf0udSb6YhFfH2flXM` | 2026-11-20 19:45 | `TOPGIT_2026-11-20_1945_ICT` | `1jYVEVCRYqJW5h0KGrV6qp1l8TKf0udSb6YhFfH2flXM` | Not present in the checked ID maps |

## Finding occurrence audit

| Finding | Selected Radar finding | Later/report mentions | Import decision |
| --- | --- | --- | --- |
| A1 `skill-co-thuc-su-giup-agent` | One explicit selected finding in `TOPGIT_2026-11-05_0028_ICT` (`TOPGIT_RADAR:report-20261105`). | The 6 November report discusses the issue as prior context; 13 November deduplicates Agent Skills placebo; 20 November cites the earlier issue while discussing Stitch Skills. These are references, not new findings or experiment results. | Preserve one run occurrence. Keep issue #640's own reported numbers separate from any Nếp Gấp experiment; no experiment was run. |
| A2 `cham-hai-luot-chay` | One selected Promptfoo finding in `TOPGIT_2026-11-03_0330_ICT` (`TOPGIT_RADAR:report-20261103`). | The 5 November report lists Promptfoo among deduplicated prior items. | Preserve one run occurrence. Current Remotion/FFmpeg work does not extend A2. |
| M1 `draft-media-remotion-composition` | No historical occurrence found. | The 31 October 22:03 report compares Remotion with HyperFrames and links Remotion pricing. Neither 31 October report supports the current Composition/renderMedia API claim. | Keep as new primary-documentation research, with Radar membership unknown. |
| M2 `draft-media-ffmpeg-concat` | No historical occurrence found. | The 31 October 22:03 report mentions FFmpeg as a HyperFrames CLI requirement and cites an AAC re-encode issue. It does not make the current concat-demuxer stream/duration claim. | Keep as new primary-documentation research, with Radar membership unknown. |

The agent and media routes remain separate. No cross-domain relation is supported by these reports.

## Digest 2026-12-04

The shared Radar folder listing and a Drive search for `TOPGIT 2026-12-04` did not return a digest. Preserve the existing `NOT_LOGGED` status. This is not evidence that no copy exists elsewhere, and it is not an eleventh run.

## Source and import boundaries

Original report links are kept in this workspace research record and are not emitted into the public site content. Drive reported visibility as `access_not_verified`; public sharing was not established. The two media pages added to editorial content cite public Remotion/FFmpeg sources and are explicitly labelled as new documentation research, not Radar history. The ten report records are reconciled here; a full dated run archive and any digest import remain separate work.

## Complete archive follow-up · 2026-12-10

The owner requested all research reports be imported. Public unauthenticated listings/exports were subsequently verified, and all ten full reports are now versioned and rendered. The full recursive inventory and checksum evidence are in [the new intake record](../2026-12-10/INTAKE.md). The source-sharing/import limits above describe the earlier reconciliation snapshot, not the completed report-level archive. No additional finding occurrence or digest was inferred.
