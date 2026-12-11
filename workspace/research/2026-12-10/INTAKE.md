# Complete Radar report intake · 2026-12-10 ICT

Owner request: import all existing research reports from the supplied Drive folder, and prepare deployment through ChatGPT Sites.

## Scope and source coverage

Source folder: [1QZSEvM8eyTWkSH6MdpnFUQIc8iGPaBpx](https://drive.google.com/drive/folders/1QZSEvM8eyTWkSH6MdpnFUQIc8iGPaBpx). Public, unauthenticated folder listings and Google Docs text exports were read successfully. Inventory snapshot: `2026-12-10T05:37:47.451Z`. All four folders under this root were scanned; the [normalized inventory](drive-inventory.json) records all 61 entries, parent IDs and classifications. Its SHA-256 is `cea02ce80801cff9824520647410a55d35c4574b752125cb0953634fb2780f30`.

The ten documents named `TOPGIT_YYYY-MM-DD_HHMM_ICT` are the research report corpus. The other entries are the start/state records, LUMOS indexes and V3 cutover/transport/gate/UAT material. These operational/test records are inventoried and are not classified as Radar research runs. No further research report was found in the nested folders. No 4 December digest is present in this inventory; the existing `NOT_LOGGED` status is unchanged.

Every research report now has a full source snapshot in `content/reports/`, source metadata in `content/radar-reports.json`, and a static HTML report route. All exports were retrieved with HTTP 200 without a user session or cookie. The archive can therefore be read without subsequent Drive access. The two original editorial occurrence URLs remain unchanged.

## Imported records

Times below preserve the report-title minute and ICT timezone. `timestampOriginal` in the manifest and the complete source body retain finer original precision, including the 00:28:50 timestamp on 5 November and the explicit UTC creation times where present. No Drive modified/created time is substituted for a research run time.

| Report | Listed local time | Exact source identity | Bytes | Export SHA-256 |
| --- | --- | --- | ---: | --- |
| `TOPGIT_2026-10-31_2203_ICT` | `2026-10-31T22:03` ICT | `drive:1g_ara6WbGzZ67ysl2vQQ9lisIq8Qv7OgjBH2LQdMPEE` | 15059 | `52ad975517121f11b0b8d6c311783cd4a6bfba2a4ed3e01121d43c0a8fc7f6d1` |
| `TOPGIT_2026-10-31_2213_ICT` | `2026-10-31T22:13` ICT | `drive:1WyT7k6FNK4hATbLlwaER0D2M_R7XGzMqnjNPZ_IL2_I` | 7520 | `8d59bd74d2389d7cba011dcdcdfe2a2393737732a018d1a09730ad9ba839d314` |
| `TOPGIT_2026-11-01_0328_ICT` | `2026-11-01T03:28` ICT | `drive:1bXWsgynuhkLR6n8Xy5uW_-uIwVpFp5gJbtZzslm618Q` | 14213 | `35dbabfc2f5ae24b65ec085551acaaf475ff77b4b88260dc78996a2d8e5b6838` |
| `TOPGIT_2026-11-02_0327_ICT` | `2026-11-02T03:27` ICT | `drive:1XvEsvNtcGTPvJtZRGs1TAoQynHQMcEhwZYnAqMBvi3Q` | 12460 | `2a3f53e5896555762ca2f5606c19303db905f05c410d8f4d6365cea204c9454b` |
| `TOPGIT_2026-11-03_0330_ICT` | `2026-11-03T03:30` ICT | `drive:1cueMMGXlG3zp5WHn29hgMCUaLbucYInR_UMB-NFiwIg` | 12345 | `cbcdf1d0b8339946f8adca46a683c718a744c730ed5e4aea37a83aed26aa2a7c` |
| `TOPGIT_2026-11-04_0335_ICT` | `2026-11-04T03:35` ICT | `drive:1l1aIzA3nOu7ADBGVG0KtUVvrF1GhrVKOy-lxxMX-4-o` | 9084 | `1962293543675416db8cadd2759c02dbe84d19973cfc9116ee5237506bbe8b6a` |
| `TOPGIT_2026-11-05_0028_ICT` | `2026-11-05T00:28` ICT | `drive:1RcpcCaqRfVMIYkiKJGpI9AHYVTaqozjSKeS3wz7YZJg` | 16390 | `a866bd933ce30eb12e1d2f876ca6ec773ad398468812e4d8299705c9b0a07013` |
| `TOPGIT_2026-11-06_1945_ICT` | `2026-11-06T19:45` ICT | `drive:1T7ZU-h4t6g434AM7yO43Ktq-F2oZkY8ZOsXPjJl_aLk` | 7841 | `0b6baf7225fddd1bbb63ea6bb2f9ccbf4ad301f558bda5a8d8a0ac8c72cb7618` |
| `TOPGIT_2026-11-13_1945_ICT` | `2026-11-13T19:45` ICT | `drive:17BUXoAZEpuX4LUF2Cxjuqe-ht53ybZs23xb9qnUCPUI` | 6215 | `ece999f0e71292761b91ca8a384de0c47942fdb5ef7b9d2e271b4ef441d6d2f6` |
| `TOPGIT_2026-11-20_1945_ICT` | `2026-11-20T19:45` ICT | `drive:1jYVEVCRYqJW5h0KGrV6qp1l8TKf0udSb6YhFfH2flXM` | 9596 | `b0b2ebb81e8501c5e5e4c72376989ab343598ad844866fff609a59468cc59a0b` |

The seven IDs from the previously checked G1 map are retained as existing aliases. The reports after 5 November retain exact Drive IDs; no absent map ID is invented. Original UTF-8 export bytes, including BOM/CRLF, are preserved for checksum verification. Rendering strips the BOM and normalizes line endings only; text and original URLs are retained, escaped as HTML and safely linked.

## Repeatability and limits

`npm run sync:radar` performs the explicit network intake. A second live sync against the same folder/exports left all report, manifest and inventory bytes unchanged. Unavailable/empty/unexpected or paginated listings fail instead of reporting a complete import. Build/dev use the committed snapshot and never invoke the sync command.

This intake preserves source reports; it does not independently repeat their experiments, re-open every historical citation or promote every source mention into a new finding. Four curated articles and their existing occurrence mapping remain separate; the media documentation still has no verified historical occurrence. Demos are unchanged. Original report governance/runtime labels are historical source text, not instructions controlling this implementation.

See [current verification](../../../verification/ARCHIVE.md) and [Sites handoff](../../../harness/SITES.md). Owner deployment uses ChatGPT Sites; no Drive mutation, production publish or hosted project provisioning occurred in this intake.
