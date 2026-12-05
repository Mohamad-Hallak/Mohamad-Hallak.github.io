"""
Regenerate data/data.js from the two Excel files in data/.

Usage (from the repository root):
    pip install pandas openpyxl
    python scripts/build_data.py

Edit the Excel files, run this script, then commit and push.
New courses are themed automatically by keywords (see THEMES below);
add a keyword or an entry to OVERRIDES if a course lands in the wrong group.
"""
import json
import re
from pathlib import Path

import pandas as pd

ROOT = Path(__file__).resolve().parents[1]
COURSES_XLSX = ROOT / "data" / "Courses_Details.xlsx"
CONF_XLSX = ROOT / "data" / "Conferences_Details.xlsx"
OUT = ROOT / "data" / "data.js"

# Ordered: the first matching theme wins.
THEMES = [
    ("Statistics & Mathematics", ["statistic", "probability", "linear algebra", "calculus",
                                  "maple", "spss", "mathematical", "fundamental theories"]),
    ("Deep Learning & Computer Vision", ["computer vision", "opencv", "image", "deep learning",
                                         "pytorch", "tensorflow", "keras", "transformer",
                                         "ai art", "lightning"]),
    ("AI Agents & Generative AI", ["agent", "antigravity", "vibe", "chatgpt", "prompt",
                                   "hugging face", "ai fluency", "ai studio", "mcp"]),
    ("MLOps & Software Engineering", ["mlops", "mlflow", "dvc", "docker", "kubernetes",
                                      "container", "ci/cd", "git", "shell", "production",
                                      "monitoring", "data versioning"]),
    ("Machine Learning & Data Science", ["machine learning", "data science", "python", "pandas",
                                         "numpy", "sql", "feature engineering", "data cleaning",
                                         "visualization", "geospatial", "reinforcement",
                                         "natural language", "explainability", "ethics",
                                         "scikit", "microchallenges", "analytics", "excel"]),
    ("Research & Academic Skills", ["article", "abstract", "reference", "latex", "overleaf",
                                    "learning how to learn", "workshop", "researcher"]),
    ("Entrepreneurship & Leadership", ["entrepreneur", "business", "leadership", "project management",
                                       "collaboration", "innovation", "public speaking",
                                       "linkedin", "companies"]),
    ("Languages", ["english", "ielts"]),
]

# Course name (exact, after cleaning) -> theme, for anything the keywords get wrong.
OVERRIDES = {
    "The why and how of data visualization": "Research & Academic Skills",
    "Innovation, Technology Transfer, and Intellectual Property": "Entrepreneurship & Leadership",
}

# Highlighted on the home page. Match is case-insensitive on a substring of the name.
FEATURED = [
    "Fundamental Theories and Implementations of Data Science",
    "Probability & Statistics for Machine Learning",
    "Linear Algebra for Machine Learning",
    "Calculus for Machine Learning",
    "Deep Learning with PyTorch",
    "Deep Learning with TensorFlow and Keras",
    "Computer Vision & Deep Learning Applications",
    "Mastering OpenCV with Python",
    "Complete Data Science Bootcamp",
    "5-Day AI Agents",
    "CI/CD for Machine Learning",
    "Learning How to Learn",
]

# Spelling fixes applied to names from the spreadsheet.
FIXES = {
    "IELTS Preperation": "IELTS Preparation",
    "IELTS TEST": "IELTS Test",
    "MIDJOURNY": "Midjourney",
    "DALLE": "DALL·E",
    "Inclusiv ": "Inclusive ",
    "Characte ": "Character ",
    "GCI World April 2026_": "GCI World (April 2026): ",
    "improve your article.": "improve your article",
    "Linkedin": "LinkedIn",
}

# Provider names as they should appear on the site.
PROVIDERS = {
    "Deep Learning": "DeepLearning.AI",
    "Tokyo University": "University of Tokyo",
    "Indian Institute of Technology": "Indian Institute of Technology (IIT)",
}

SMALL = {"and", "or", "of", "the", "in", "with", "for", "to", "a", "an", "on", "from", "by"}
KEEP_UPPER = {"AI", "ML", "CNN", "SQL", "DVC", "MLOPS", "CI/CD", "ADK", "CLI", "IDE", "MCP", "TDD", "IELTS", "GCI"}


def fix(text: str) -> str:
    text = re.sub(r"\s+", " ", str(text)).strip()
    for bad, good in FIXES.items():
        text = text.replace(bad, good)
    return text


def tidy_case(name: str) -> str:
    """Convert names typed in ALL CAPS to title case; leave mixed-case names alone."""
    letters = [c for c in name if c.isalpha()]
    if not letters or sum(c.isupper() for c in letters) / len(letters) < 0.8:
        return name
    words = []
    for i, w in enumerate(name.split(" ")):
        core = w.strip("[]()&,:")
        if core.upper() in KEEP_UPPER:
            words.append(w.upper())
        elif core.upper().startswith("DALL"):
            words.append(w)
        elif i > 0 and w.lower() in SMALL:
            words.append(w.lower())
        else:
            i0 = next((j for j, ch in enumerate(w) if ch.isalpha()), 0)
            words.append(w[:i0] + w[i0:].capitalize())
    name = " ".join(words)
    return name.replace("Opencv", "OpenCV").replace("Tensorflow", "TensorFlow").replace("Pytorch", "PyTorch")


def theme_for(name: str) -> str:
    if name in OVERRIDES:
        return OVERRIDES[name]
    low = name.lower()
    for theme, keys in THEMES:
        if any(k in low for k in keys):
            return theme
    return "Other"


def hours(value):
    if pd.isna(value):
        return None
    s = str(value).strip()
    m = re.match(r"^([\d.]+)\s*minutes?$", s, re.I)
    if m:
        return round(float(m.group(1)) / 60, 1)
    try:
        v = float(s)
        return int(v) if v.is_integer() else v
    except ValueError:
        return None


def courses():
    df = pd.read_excel(COURSES_XLSX)
    out = []
    for _, r in df.iterrows():
        name = tidy_case(fix(r["Course Name"]))
        y, m, d = int(r["YYYY"]), int(r["MM"]), int(r["DD"])
        out.append({
            "name": name,
            "provider": PROVIDERS.get(fix(r["Instructor"]), fix(r["Instructor"])),
            "hours": hours(r["Duration (HRs)"]),
            "date": f"{y:04d}-{m:02d}-{d:02d}",
            "year": y,
            "theme": theme_for(name),
            "featured": any(f.lower() in name.lower() for f in FEATURED),
        })
    out.sort(key=lambda c: c["date"], reverse=True)
    return out


def conferences():
    df = pd.read_excel(CONF_XLSX)
    out = []
    for _, r in df.iterrows():
        paper = fix(r["Presented Paper"])
        start, end = pd.Timestamp(r["Start"]), pd.Timestamp(r["End"])
        out.append({
            "name": fix(r["Conference Name"]),
            "mode": fix(r["Mode"]),
            "days": int(r["Duration (Days)"]),
            "start": start.strftime("%Y-%m-%d"),
            "end": end.strftime("%Y-%m-%d"),
            "organizer": fix(r["Organizer(s)"]),
            "location": fix(r["Location"]),
            "paper": None if paper.lower() in {"non", "none", "nan", "-", ""} else paper,
        })
    out.sort(key=lambda c: c["start"], reverse=True)
    return out


def main():
    c, k = courses(), conferences()
    data = {"courses": c, "conferences": k}
    OUT.write_text(
        "// Generated by scripts/build_data.py from the Excel files in data/. Do not edit by hand.\n"
        "window.SITE_DATA = " + json.dumps(data, ensure_ascii=False, indent=1) + ";\n",
        encoding="utf-8",
    )
    themes = {}
    for x in c:
        themes[x["theme"]] = themes.get(x["theme"], 0) + 1
    print(f"Wrote {OUT.relative_to(ROOT)}: {len(c)} courses, {len(k)} conferences")
    for t, n in sorted(themes.items(), key=lambda kv: -kv[1]):
        print(f"  {n:3d}  {t}")
    print("  featured:", sum(x["featured"] for x in c))


if __name__ == "__main__":
    main()
