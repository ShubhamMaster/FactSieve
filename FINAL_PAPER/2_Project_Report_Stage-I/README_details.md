# FactSieve — Project Stage-I Report

- `FactSieve_Stage-I_Report.pdf` — the compiled report (94 pages), in the college Stage-I format (the same format as
  the MarkSure and VeriCall reports), with the **Sandip University emblem**.
- `FactSieve_Stage-I_Report.docx` — the same report as an editable Word document (87 pages in Word).
- `FactSieve_Stage-I_Report_latex_source.zip` — complete LaTeX source (`report/main.tex`, `report/parts/*.tex`,
  `report/parts_src/*.in.tex`, `report/references.bib`, `report/assets/`, `tools/`). Build in `report/` with
  `bash build.sh`, or upload the zip to Overleaf and set `report/main.tex` as the main file.

## Blanks to fill in (all at the top of `report/main.tex`; in Word: type over the `____________`)

| Macro | Currently | Replace with |
|---|---|---|
| `\studentA` … `\studentD` | blank line | each student's name, e.g. `Mr. FIRSTNAME SURNAME` |
| `\prnA` … `\prnD` | blank line | each student's PRN |
| `\guidename` | blank line | the university project guide's title and name |
| `\hodname` | blank line | Head of Department's name |
| `\deanname`, `\deantitle` | blank line, "Dean" | Dean/Director name and exact title |
| `\degree`, `\branch`, `\school` | B.Tech, Computer Science and Engineering, School of Engineering and Technology | as per your programme |

**No student or guide names are known to this project folder, so none are printed.** A team of three: delete the
`\studentD` lines in `report/parts_src/front.in.tex` and set `\newcommand{\studentD}{}` in `main.tex`. The
team-structure table (Chapter 6) has a blank "Member" column.

## Chapters
1 Introduction · 2 Literature Survey · 3 Research Overview and Problem Statement · 4 Software Development Life Cycle ·
5 Design and Modeling (eleven diagrams) · 6 Project Plan · 7 Project Implementation · 8 Software Testing (27 test
cases, results, output screens) · 9 Conclusion and Future Scope · References.

## What is real, what is pending — read this before submitting
- **Real:** the six public corpora were downloaded and prepared on the laptop; the TF-IDF logistic regression and the
  linear SVM were trained and evaluated with three seeds on the real data (8 Dec 2026); latency of the linear model
  was measured on the laptop. Every such number is inserted from `07_figures_tables/results_macros.tex`.
- **Pending (red `[pending]` marks, 7 in this report):** everything that needs the DistilBERT / RoBERTa fine-tuning.
  That run needs the Colab GPU (`03_experiments/colab/HOW_TO_RUN_COLAB.md`) and has not been done. After the run:
  put `results_colab.zip` in `03_experiments/colab/`, run `python 03_experiments/code/merge_colab_results.py`, then
  `bash 09_submission_package/rebuild_all.sh` — the marks are replaced by the measured values.
- Test cases that were not executed are marked **Not run** (real encoder fine-tuning, the Colab notebook, the Drive
  mirror, the alternative download locations, the web page of the demo application). Two real failures are reported
  as failed-then-corrected tests (scrub-rule order; ISOT contained in WELFake, which emptied the ISOT test set).
- "Output Screens" (Section 8.4) shows charts drawn from the saved results and extracts of real log files. The
  command-line demo was run; its web page was not, so there is no screenshot of it.

## Sources of content — and what to check
- Chapters describe the implemented system: the code in `03_experiments/code/` and `03_experiments/colab/`.
- Diagrams (Chapter 5) are drawn in TikZ from the code and the files it writes. There is no database; the "ER"
  diagram is the data model of the files.
- KLOC (Table 6.1): 1,902 non-blank lines in 15 Python files, counted before `make_report_figures.py` was added
  (now 16 files, 2,163 lines). Redo the table and the COCOMO figures if you want them exact.
- **The Gantt chart and the task set (Chapter 6) are the project plan (19 weeks, 3 Aug – 10 Dec 2026). Dated records
  of the work exist only for 22–23 Nov and 8 Dec 2026 (`PROGRESS.md`). Adjust the plan to what the team really did.**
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
