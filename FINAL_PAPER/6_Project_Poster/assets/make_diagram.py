import matplotlib
matplotlib.use("Agg")
import matplotlib.pyplot as plt
from matplotlib.patches import FancyBboxPatch, FancyArrowPatch

HU = 58  # height in units of 1 mm; width 125 units = 12.5 cm
fig = plt.figure(figsize=(12.5 / 2.54, 5.5 / 2.54), dpi=300)
ax = fig.add_axes([0, 0, 1, 1]); ax.set_xlim(0, 125); ax.set_ylim(0, HU); ax.axis("off")
FS = 8.8
def box(x, y, w, h, text, fc="#E8F1F8", ec="#1F4E79", bold=False, fs=FS):
    ax.add_patch(FancyBboxPatch((x, y), w, h, boxstyle="round,pad=0.4,rounding_size=2", fc=fc, ec=ec, lw=1.2))
    ax.text(x + w / 2, y + h / 2, text, ha="center", va="center", fontsize=fs, fontweight="bold" if bold else "normal", color="#111", linespacing=1.12)
def arrow(x1, y1, x2, y2, ls="-", color="#1F4E79"):
    ax.add_patch(FancyArrowPatch((x1, y1), (x2, y2), arrowstyle="-|>", mutation_scale=9, lw=1.3, color=color, linestyle=ls))
def label(x, y, t):
    ax.text(x, y, t, fontsize=8.4, fontweight="bold", color="#444", ha="left", va="center")

ax.add_patch(FancyBboxPatch((1, 42.5), 123, 15, boxstyle="round,pad=0.3,rounding_size=2", fc="#F3F3F3", ec="#999", lw=1, ls="--"))
label(3, 55.0, "A. OFFLINE: build the pooled model (laptop / Colab)")
box(3, 43.8, 30, 8.6, "Six public\ncorpora", fc="#FFFFFF")
box(44, 43.8, 40, 8.6, "Clean: de-duplicate,\nscrub, split by hash", fc="#FFFFFF")
box(94, 43.8, 28, 8.6, "Train on 5 corpora,\nfit temperature T", fc="#FFFFFF", fs=8.0)
arrow(33.5, 48.1, 43.5, 48.1); arrow(84.5, 48.1, 93.5, 48.1)

label(3, 39.0, "B. ONLINE: demo application (CPU only)")
box(3, 27, 30, 8.6, "Pasted headline\nor article", fc="#FFF4D6", ec="#B7791F", fs=8.4)
box(44, 27, 40, 8.6, "Scrub: 10 rules\n(dateline, links, ...)")
box(94, 27, 28, 8.6, "TF-IDF + logistic\nregression", fs=8.2)
arrow(33.5, 31.3, 43.5, 31.3); arrow(84.5, 31.3, 93.5, 31.3)
arrow(108, 41.9, 108, 36.4, ls="--", color="#777")
ax.text(106, 39.0, "saved model", fontsize=7.8, color="#555", va="center", ha="right")

box(3, 5.5, 30, 8.6, "Temperature\nscaling p = \u03c3(z/T)", fs=8.2)
box(44, 5.5, 25, 8.6, "Confidence\n\u2265 threshold?", fc="#FFFFFF", ec="#444", bold=True)
box(77, 15.6, 45, 5.0, "Likely fake: P(fake) high", fc="#F8D7D7", ec="#B03030", bold=True, fs=8.2)
box(77, 8.6, 45, 5.0, "Likely real: P(fake) low", fc="#D8F0DD", ec="#2E7D32", bold=True, fs=8.2)
box(77, 1.6, 45, 5.0, "Not sure: below threshold", fc="#FFF1C2", ec="#B7791F", bold=True, fs=8.2)
ax.plot([108, 108], [26.6, 24.3], color="#1F4E79", lw=1.3)
ax.plot([108, 18], [24.3, 24.3], color="#1F4E79", lw=1.3)
arrow(18, 24.3, 18, 15.0)
arrow(33.5, 9.8, 43.5, 9.8)
arrow(69.5, 12.2, 76.5, 17.8, color="#B03030"); arrow(69.5, 10.0, 76.5, 11.1, color="#2E7D32"); arrow(69.5, 7.8, 76.5, 4.4, color="#B7791F")
import os; fig.savefig(os.path.join(os.path.dirname(os.path.abspath(__file__)), "fig_architecture.png"), facecolor="white")
