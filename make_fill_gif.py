"""
make_fill_gif.py - draws fill_teams.gif, the "Fill it in" picture on make.html:
three Pokemon typed into the template's Teams sheet, cell by cell, like Excel.

Run it only to change the picture (needs Pillow: pip install pillow):
    python make_fill_gif.py
The sheet is wider than the picture, so the view slides right as the typing
moves along a row, the way Excel scrolls to the active cell. Row 1 (the
headers) and the row numbers stay in place, as in the template (frozen at A2).
"""
from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

HERE = Path(__file__).resolve().parent
OUT = HERE / "fill_teams.gif"
S = 2                                   # drawn at 2x so it stays sharp on phones and high-DPI screens
VIEW_W = 520                            # visible width (1x px)
HEAD = ["Region", "Team", "Pokemon", "Type", "Type", "Move", "Move", "Move", "Move", "Generation", "Rating"]
WIDTHS = [58, 66, 76, 62, 56, 94, 94, 94, 94, 78, 54]
ROWS = [
    ["Kanto", "Red Run", "Charizard", "Fire", "Flying", "Flamethrower", "Air Slash", "Dragon Claw", "Earthquake", "1", "MVP"],
    ["Kanto", "Red Run", "Lapras", "Water", "Ice", "Surf", "Ice Beam", "Body Slam", "Sing", "1", "HM"],
    ["Kanto", "Red Run", "Jolteon", "Electric", "", "Thunderbolt", "Thunder Wave", "Double Kick", "Shadow Ball", "1", ""],
]
NUM_W, LET_H, ROW_H = 30, 20, 22
N_ROWS = 6                              # sheet rows shown (header + 3 typed + 2 empty)
H = LET_H + ROW_H * N_ROWS

BG, GRID, INK, MUTE = "#ffffff", "#d4d4d4", "#1f1f1f", "#6b6b6b"
BAR, BAR_ON = "#f3f3f3", "#d9e9df"
HEAD_FILL, ACTIVE = "#ffcb05", "#107c41"

FONT_DIR = Path("C:/Windows/Fonts")
def font(name, size, fallback="arial.ttf"):
    for n in (name, fallback):
        try:
            return ImageFont.truetype(str(FONT_DIR / n), size * S)
        except OSError:
            pass
    return ImageFont.load_default()
F, FB, FS = font("calibri.ttf", 13), font("calibrib.ttf", 13, "arialbd.ttf"), font("calibri.ttf", 11)

X0 = [NUM_W + sum(WIDTHS[:i]) for i in range(len(WIDTHS))]   # each column's left edge on the sheet


def frame(cells, active, typed, scroll, caret):
    """cells: {(row, col): text}; active: (row, col) or None; typed: text in the
    active cell; scroll: sheet px hidden on the left of the scrolling columns."""
    im = Image.new("RGB", (VIEW_W * S, H * S), BG)
    d = ImageDraw.Draw(im)
    R = lambda x0, y0, x1, y1, **k: d.rectangle([x0 * S, y0 * S, x1 * S - 1, y1 * S - 1], **k)
    T = lambda x, y, t, f, fill=INK, anchor="lm": d.text((x * S, y * S), t, font=f, fill=fill, anchor=anchor)

    def cx(c):                           # a column's left edge on screen
        return X0[c] - scroll
    # cells and gridlines (scrolling part)
    for r in range(N_ROWS):
        y = LET_H + r * ROW_H
        for c, w in enumerate(WIDTHS):
            x = cx(c)
            if x + w < NUM_W or x > VIEW_W:
                continue
            if r == 0:
                R(x, y, x + w, y + ROW_H, fill=HEAD_FILL)
            R(x, y, x + w + 1, y + ROW_H + 1, outline=GRID)
            text = HEAD[c] if r == 0 else (typed if active == (r, c) else cells.get((r, c), ""))
            if text:
                num = c == 9 and r > 0
                T(x + w - 5 if num else x + 5, y + ROW_H / 2 + 1, text, FB if r == 0 else F, anchor="rm" if num else "lm")
            if active == (r, c):
                R(x - 1, y - 1, x + w + 2, y + ROW_H + 2, outline=ACTIVE, width=2 * S)
                R(x + w - 2, y + ROW_H - 2, x + w + 3, y + ROW_H + 3, fill=ACTIVE)
                if caret:
                    tw = d.textlength(typed, font=F) / S if typed else 0
                    R(x + 5 + tw + 1, y + 5, x + 6 + tw + 1, y + ROW_H - 4, fill=INK)
    # column letters (scroll with the cells)
    R(NUM_W, 0, VIEW_W, LET_H, fill=BAR)
    for c, w in enumerate(WIDTHS):
        x = cx(c)
        if x + w < NUM_W or x > VIEW_W:
            continue
        on = active is not None and active[1] == c
        R(x, 0, x + w + 1, LET_H + 1, fill=BAR_ON if on else BAR, outline=GRID)
        T(x + w / 2, LET_H / 2 + 1, "ABCDEFGHIJK"[c], FS, fill=ACTIVE if on else MUTE, anchor="mm")
    # row numbers (frozen)
    R(0, 0, NUM_W, H, fill=BAR)
    R(0, 0, NUM_W + 1, LET_H + 1, fill=BAR, outline=GRID)
    for r in range(N_ROWS):
        y = LET_H + r * ROW_H
        on = active is not None and active[0] == r
        R(0, y, NUM_W + 1, y + ROW_H + 1, fill=BAR_ON if on else BAR, outline=GRID)
        T(NUM_W / 2, y + ROW_H / 2 + 1, str(r + 1), FS, fill=ACTIVE if on else MUTE, anchor="mm")
    # the frozen-pane line under the headers
    R(0, LET_H + ROW_H, VIEW_W, LET_H + ROW_H + 1, fill="#a6a6a6")
    return im


def scroll_for(c, scroll):
    """Excel-style: slide only as far as needed to show the active column."""
    left, right = X0[c] - scroll, X0[c] + WIDTHS[c] - scroll
    if right > VIEW_W:
        scroll += right - VIEW_W + 2
    if left < NUM_W:
        scroll -= NUM_W - left
    return max(0, scroll)


def main():
    frames, times = [], []
    def add(im, ms):
        frames.append(im)
        times.append(ms)
    cells, scroll = {}, 0
    add(frame(cells, (1, 0), "", 0, True), 700)
    for r, row in enumerate(ROWS, start=1):
        scroll = 0
        for c, text in enumerate(row):
            scroll = scroll_for(c, scroll)
            if text:
                steps = max(2, min(4, len(text) // 3))
                for k in range(1, steps + 1):
                    add(frame(cells, (r, c), text[:round(len(text) * k / steps)], scroll, True), 70)
                cells[(r, c)] = text
            add(frame(cells, (r, c), cells.get((r, c), ""), scroll, False), 160)
        add(frame(cells, (r + 1, 0), "", 0, True), 450)   # Enter: back to column A, next row
    add(frame(cells, None, "", 0, False), 2600)          # the finished rows, then start again
    # one shared palette for every frame, so each frame only stores what changed
    pal = frames[len(frames) // 2].quantize(colors=32, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)
    frames = [f.quantize(palette=pal, dither=Image.Dither.NONE) for f in frames]
    frames[0].save(OUT, save_all=True, append_images=frames[1:], duration=times, loop=0, optimize=True, disposal=1)
    print(f"Wrote {OUT.name}: {len(frames)} frames, {OUT.stat().st_size // 1024} KB, "
          f"{sum(times) / 1000:.1f} s, {VIEW_W * S}x{H * S}")


if __name__ == "__main__":
    main()
