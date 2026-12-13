# FactSieve project poster (Sandip University A3, Project Stage I)

Files: `FactSieve_Project_Poster.docx` (editable), `_A3.pdf` (one page), `_A2.pdf` (same page scaled to A2), `_preview.png`,
`content.json` (poster text, input of the generator), `build_content.py` (writes content.json and `screenshots_item.json`),
`assets/` (architecture figure + `make_diagram.py`, two app screenshots).
Rebuild: `python -X utf8 E:\Reaserch_Paper_work\_tools\make_poster.py content.json . FactSieve_Project_Poster`
(run from this folder; Word exports the PDF).

## Where the facts come from
| Box | Source |
|---|---|
| 01 Abstract, 08 results (AUROC 90.1/57.9/63.6 %, RoBERTa 91.7/66.2/71.6 %, ECE 2.2/28.7 %, abstention 63.7 -> 72.5 %, 4 MB / 0.4 ms, 502 MB / 221.3 ms) | Research paper PDF, abstract and Sections V-VI (`1_Research_Paper`) |
| 02 Problem, 03 Objectives, 05 Methodology | Stage-I report, ch. 3 (problem, objectives) and paper Section III |
| 04 Existing system and gap | Paper Sections I-II (Zhou et al. [1]; gap statement) |
| 06 Architecture | Redrawn (`assets/fig_architecture.png`) from the pipeline in Stage-I Fig. 5.1 / paper Fig. 1 and the app README |
| 07 Technology | Stage-I ch. 6 (resources) and the application README / `requirements.txt` |
| 08 Limitations | Paper Section VI (limitations), app README ("screening aid, not a fact-checker") |
| 09 Plan | Stage-I ch. 6: 19 weeks, 3 Aug - 10 Dec 2026, task set by week, grouped by month. It is the plan; the report itself says the dated record is in the log book |
| 10 References | Paper bibliography [13] Zhou et al., [57] Guo et al., [60] Geifman and El-Yaniv, copied to IEEE style (venue names abbreviated) |
| Screenshots | `7_Demo_Video/screenshots/screenshot_1_verdict_likely_fake.png` and `screenshot_3_batch.png` (copied to `assets/`) |

Not on the poster (to fit one page at 11 pt): the ISOT/WELFake overlap finding, DistilBERT numbers, the Blackledge et al. reference.

## To fill in by hand (in the DOCX, then re-export the PDF)
- Student names and PRNs are filled (11 Dec 2026, box "Student team").
- Guide designation (the guide, Mr. Pratik Bodke, is filled in; add the designation if the department wants it).
- Signatures of guide and review panel, and the date, in the approval block.
- Co-guide is set to "Not applicable"; domain is "NLP and Machine Learning (text classification)" - change if the department prefers another label.

Screenshots are in a separate item file `screenshots_item.json` (the same item is inside `content.json` under `s08`); swap the two image paths there to change them.
