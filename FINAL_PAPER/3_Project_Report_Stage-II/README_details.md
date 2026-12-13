# FactSieve — Project Stage-II Report

- `FactSieve_Stage-II_Report.pdf` — the compiled report (149 pages, of which 12 are the research paper in
  Annexure A), in the same college format as the Stage-I report, with the Sandip University emblem.
- `FactSieve_Stage-II_Report.docx` — the same report as an editable Word document. After any edit, right-click the
  INDEX and choose *Update Field* → *Update entire table*.
- `FactSieve_Stage-II_Report_latex_source.zip` — the complete LaTeX source. Build it in `report/` with
  `bash build.sh`, or upload the zip to Overleaf (main file `report/main.tex`).

## What is new compared with Stage I
| Part | Content |
|---|---|
| Title page, abstract, Chapters 1, 3, 4, 7 | "Stage II"; the abstract and the introduction describe the second stage |
| Chapter 8 Software Testing | "Planned Test Cases" became "Test Plan"; the charts moved to Chapter 9, the log extracts stay |
| **Chapter 9 Results and Performance Evaluation** (new) | Set-up; five experiments (data and leakage audit; in-corpus results on raw and scrubbed text; cross-corpus, held-out and pooled training; calibration and abstention; cost); summary of findings; weaknesses found and what was done; what remains open |
| **Chapter 10 Deployment and User Manual** (new) | Requirements, preparing Google Drive and the data, running the Colab notebook, resuming, bringing results back, running the linear models on a laptop, the demonstration application, a manual per role, troubleshooting, what has not been run, maintenance |
| **Chapter 11 Conclusion** (updated) | Conclusion, lessons learned, future scope |
| **Annexure A** | The research paper (12 pages, as images; all four models, author block lists the guide, Mr. Pratik Bodke, and the four students) |
| **Annexure B** | Plagiarism report: attach the university's similarity report here and fill in the table |
| **Annexure C** | Points to the project log book (a separate document) |

## What is real, what was not run — read this before submitting
- **Real:** logistic regression and linear SVM, three seeds, six real corpora, run on the laptop on 8 Dec 2026;
  DistilBERT and RoBERTa fine-tuned on Google Colab (Tesla T4, 96 runs, 8-10 Dec 2026 by the run logs), in the same
  run as a repetition of the linear models and the latency of the pooled models on the cloud processor and GPU. The
  stage runner finished 100 of 100 stages with no failed stage; the results were merged on the laptop. Chapter 9
  reports all four models; every number comes from the generated macros and tables, and there are no red
  `[pending]` marks. The DistilBERT loss on scrubbed ISOT is a three-seed observation and is reported as such.
- **Not run, and said so in Chapter 10:** a deliberate test of restoring the Drive mirror into an empty session,
  the alternative download locations, the web page of the demonstration application and its encoder options.
- The detector judges how a text is written; it cannot check facts. Labels of the corpora are proxies for
  veracity. English text only. Three seeds.

## Where the numbers come from
Chapters with measured values are generated from `report/parts_src/*.in.tex` by `tools/fill_results.py`, which fills
every number from `07_figures_tables/results_macros.tex` and every table from `07_figures_tables/tables/`. Edit the
`.in.tex` file, not the file of the same name in `parts/`. The script also renders the paper pages for Annexure A;
`report/parts/annexures.tex` lists the paper pages (now twelve) explicitly - edit it if the paper's page count changes.
Chapters 1–8 and the front matter are derived from the Stage-I report by `tools/derive_from_stage1.py` (wording
changes in `tools/_edits/stage2_wording.json`, the Stage-II abstract in `tools/_edits/abstract_stage2.txt`).
Charts: `03_experiments/code/make_report_figures.py` → `07_figures_tables/report_figs/`.

## Blanks to fill in
The same as in Stage I (student names and PRNs are filled since 11 Dec 2026): the HoD and Dean (macros at the top of `report/main.tex`, or type
over `____________` in Word) and the Member column of the team table (Chapter 6). In Annexure B, add the plagiarism
percentages. The Gantt chart (Chapter 6) is the plan; adjust it to what the team really did.

## Rebuild
```
python -X utf8 tools/derive_from_stage1.py           # only after the Stage-I report changed
python -X utf8 tools/fill_results.py
cd report && bash build.sh && cd ..
python -X utf8 tools/package_report.py FactSieve_Stage-II_Report
python -X utf8 tools/report_tex_to_docx.py report FactSieve_Stage-II_Report.docx report\assets\SandipUniversity_emblem.png
powershell -ExecutionPolicy Bypass -File ..\..\_tools\update_docx_fields.ps1 FactSieve_Stage-II_Report.docx
```
