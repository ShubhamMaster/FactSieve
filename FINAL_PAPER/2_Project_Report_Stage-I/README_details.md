# FactSieve — Project Stage-I Report

- `FactSieve_Stage-I_Report.pdf` — the compiled report (95 pages), in the college Stage-I format (the same format as
  the MarkSure and VeriCall reports), with the **Sandip University emblem**.
- `FactSieve_Stage-I_Report.docx` — the same report as an editable Word document (91 pages in Word).
- `FactSieve_Stage-I_Report_latex_source.zip` — complete LaTeX source (`report/main.tex`, `report/parts/*.tex`,
  `report/parts_src/*.in.tex`, `report/references.bib`, `report/assets/`, `tools/`). Build in `report/` with
  `bash build.sh`, or upload the zip to Overleaf and set `report/main.tex` as the main file.

## Blanks to fill in (all at the top of `report/main.tex`; in Word: type over the `____________`)

| Macro | Currently | Replace with |
|---|---|---|
| `\studentA` … `\studentD` | filled (four students, 13 Dec 2026): Hrushikesh Shamakant Hire, Anurag Vikas Bhadane, Nikhil Machhindra Bhawar, Tanvi Anil Kharde | change only if a name is corrected |
| `\prnA` … `\prnD` | filled (\prnD is empty): 230105131092, 230105131011, 220105131488 | change only if a PRN is corrected |
| `\guidename` | Mr. Pratik Bodke (13 Dec 2026) | the university project guide's title and name |
| `\hodname` | blank line | Head of Department's name |
| `\deanname`, `\deantitle` | blank line, "Dean" | Dean/Director name and exact title |
| `\degree`, `\branch`, `\school` | B.Tech, Computer Science and Engineering, School of Engineering and Technology | as per your programme |

**The four student names and PRNs were entered on 11 Dec 2026 (Sandip University, group CSE-A15); the guide is Mr. Pratik Bodke (added 13 Dec 2026).** A team of three: delete the
`\studentD` lines in `report/parts_src/front.in.tex` and set `\newcommand{\studentD}{}` in `main.tex`. The
team-structure table (Chapter 6) has a blank "Member" column.

## Chapters
1 Introduction · 2 Literature Survey · 3 Research Overview and Problem Statement · 4 Software Development Life Cycle ·
5 Design and Modeling (eleven diagrams) · 6 Project Plan · 7 Project Implementation · 8 Software Testing (29 test
cases, results, output screens) · 9 Conclusion and Future Scope · References.

## What is real, what was not run — read this before submitting
- **Real:** the six public corpora were downloaded and prepared on the laptop; the TF-IDF logistic regression and the
  linear SVM were trained and evaluated with three seeds on the real data (8 Dec 2026); latency of the linear model
  was measured on the laptop. DistilBERT and RoBERTa were fine-tuned on Google Colab (Tesla T4, 96 runs, 8-10 Dec
  2026 by the run logs); the same run repeated the linear models and timed the pooled models; the stage runner
  finished 100 of 100 stages with no failed stage, and the results were merged on the laptop. Every number is
  inserted from `07_figures_tables/results_macros.tex` or `07_figures_tables/tables/`; there are no red `[pending]`
  marks.
- Test cases that were not executed are marked **Not run** (the alternative download locations, the restore of the
  Drive mirror into an empty folder, the web page of the demo application). TC17 (real encoder fine-tuning) and TC18
  (Colab notebook) passed on Colab; TC28-TC29 cover the merge and the Colab latency. Two real failures are reported
  as failed-then-corrected tests (scrub-rule order; ISOT contained in WELFake, which emptied the ISOT test set).
- "Output Screens" (Section 8.4) shows charts drawn from the saved results (all four models) and extracts of real
  log files, including the stage table of the Colab run. The
  command-line demo was run; its web page was not, so there is no screenshot of it.

## Sources of content — and what to check
- Chapters describe the implemented system: the code in `03_experiments/code/` and `03_experiments/colab/`.
- Diagrams (Chapter 5) are drawn in TikZ from the code and the files it writes. There is no database; the "ER"
  diagram is the data model of the files.
- KLOC (Table 6.1): 1,902 non-blank lines in 15 Python files, counted before `make_report_figures.py` was added
  (now 16 files, 2,163 lines). Redo the table and the COCOMO figures if you want them exact.
- **The Gantt chart and the task set (Chapter 6) are the project plan (19 weeks, 3 Aug – 10 Dec 2026). Dated records
  of the work exist only for 22–23 Nov and 8 Dec 2026 (`PROGRESS.md`) and 8–10 Dec 2026 (logs of the Colab run). Adjust the plan to what the team really did.**
- References: the DOI / ACL Anthology / arXiv-verified entries of the research paper's bibliography (62 entries).
  The paper's web sources (company pages and blog posts) are used in the research paper only and are not in this
  report. `tools/make_bib.py` writes `report/references.bib`.
- The page header rule is wider than the text block: this is the college template (same in the MarkSure and VeriCall
  reports), not an error.

## Rebuild
```
python -X utf8 tools/fill_results.py                 # parts_src/*.in.tex -> parts/*.tex (numbers from the results)
cd report && bash build.sh && cd ..
python -X utf8 tools/package_report.py FactSieve_Stage-I_Report
python -X utf8 tools/report_tex_to_docx.py report FactSieve_Stage-I_Report.docx report\assets\SandipUniversity_emblem.png
powershell -ExecutionPolicy Bypass -File ..\..\_tools\update_docx_fields.ps1 FactSieve_Stage-I_Report.docx
```
The last step uses Microsoft Word to fill the INDEX and page numbers and writes a `*.word_check.pdf`. After editing
the Word file by hand, right-click the INDEX and choose *Update Field* → *Update entire table*. Edit chapters with
numbers in `parts_src/` (not in `parts/`, which is generated). To test one chapter alone:
`python -X utf8 tools/test_chapter.py ch5_design`.
