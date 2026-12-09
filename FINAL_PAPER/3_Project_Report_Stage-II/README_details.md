# FactSieve — Project Stage-II Report

- `FactSieve_Stage-II_Report.pdf` — the compiled report (about 140 pages, of which 10 are the research paper in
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
| **Annexure A** | The research paper (10 pages, as images; a draft with pending encoder results) |
| **Annexure B** | Plagiarism report: attach the university's similarity report here and fill in the table |
| **Annexure C** | Points to the project log book (a separate document) |

## What is real, what is pending — read this before submitting
- **Real:** logistic regression and linear SVM, three seeds, six real corpora, run on the laptop on 8 Dec 2026.
  Chapter 9 interprets only these.
- **Pending: 21 red `[pending]` marks** (Chapter 7: 2, Chapter 8: 4, Chapter 9: 12 in Table 9.1, the rest in the
  annexed paper pages). They are the DistilBERT / RoBERTa values, which need the Colab GPU run that has not been
  done. The report says so in the abstract, the set-up section, "What Remains Open" and the conclusion, and draws
  no conclusion about the encoders. **A Stage-II report with pending results is not finished: run the notebook
  first** (`03_experiments/colab/HOW_TO_RUN_COLAB.md`), then
  `python 03_experiments/code/merge_colab_results.py` and `bash 09_submission_package/rebuild_all.sh`. After that,
  Chapter 9 and Chapter 11 need a paragraph on the encoder results (they are written for the linear models only),
  and the key names used for the encoder values in Table 9.1 should be checked against the merged
  `results_macros.tex` (a wrong key stays `[pending]`).
- **Not run, and said so in Chapter 10:** the Colab notebook, the Drive mirror and resume, the alternative download
  locations, the web page of the demonstration application. The Colab time of about 5 hours is an estimate.
- The detector judges how a text is written; it cannot check facts. Labels of the corpora are proxies for
  veracity. English text only. Three seeds.

## Where the numbers come from
Chapters with measured values are generated from `report/parts_src/*.in.tex` by `tools/fill_results.py`, which fills
every number from `07_figures_tables/results_macros.tex` and every table from `07_figures_tables/tables/`. Edit the
`.in.tex` file, not the file of the same name in `parts/`. The script also renders the paper pages for Annexure A;
`report/parts/annexures.tex` lists ten pages explicitly - edit it if the paper's page count changes.
Chapters 1–8 and the front matter are derived from the Stage-I report by `tools/derive_from_stage1.py` (wording
changes in `tools/_edits/stage2_wording.json`, the Stage-II abstract in `tools/_edits/abstract_stage2.txt`).
Charts: `03_experiments/code/make_report_figures.py` → `07_figures_tables/report_figs/`.

## Blanks to fill in
The same as in Stage I: student names, PRNs, the guide, HoD and Dean (macros at the top of `report/main.tex`, or type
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
