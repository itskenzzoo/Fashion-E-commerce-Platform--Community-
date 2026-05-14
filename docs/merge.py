import re

def extract_body(filepath):
    with open("docs/" + filepath, "r", encoding="utf-8") as f:
        content = f.read()
        match = re.search(r'<body>(.*?)</body>', content, re.DOTALL)
        if match:
            return match.group(1)
    return ""

def extract_section(body, start_tag, end_tag=None):
    if end_tag:
        pattern = f"({start_tag}.*?){end_tag}"
        match = re.search(pattern, body, re.DOTALL)
        if match:
            return match.group(1)
    else:
        pattern = f"({start_tag}.*)"
        match = re.search(pattern, body, re.DOTALL)
        if match:
            return match.group(1)
    return ""

html_start = """<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8">
<title>Final Master Documentation</title>
<style>
  body { font-family: "Times New Roman", Times, serif; font-size: 12pt; line-height: 1.5; text-align: justify; margin: 1in; }
  .page-break { page-break-before: always; }
  .chapter-title { text-align: center; text-transform: uppercase; font-weight: bold; font-size: 14pt; margin-bottom: 24pt; }
  .center-text { text-align: center; }
  h2, h3, h4 { text-align: left; font-weight: bold; margin-top: 24pt; margin-bottom: 12pt; }
  ul, ol { text-align: left; margin-bottom: 12pt; }
  p { margin-bottom: 12pt; }
  pre { background-color: #f4f4f4; padding: 10px; font-family: "Courier New", Courier, monospace; font-size: 10pt; overflow-x: auto; border: 1px solid #ccc; line-height: 1.2; }
  .code-title { font-weight: bold; font-style: italic; margin-bottom: 5px; }
</style>
</head>
<body>
"""

body_1 = extract_body("Booklet_1_FrontMatter_and_Chapter1.html")
body_2 = extract_body("Booklet_2_Chapters2_to_6.html")
body_34 = extract_body("Detailed_Chapter_3_and_4.html")
body_56 = extract_body("Chapter_5_and_6.html")

chapter_2 = extract_section(body_2, "<!-- CHAPTER 2 -->", "<!-- CHAPTER 3 -->")

html_end = "\n</body>\n</html>"

with open("docs/Master_Project_Documentation.html", "w", encoding="utf-8") as f:
    f.write(html_start)
    f.write(body_1)
    f.write("\n<div class='page-break'></div>\n")
    f.write(chapter_2)
    f.write("\n<div class='page-break'></div>\n")
    f.write(body_34)
    f.write("\n<div class='page-break'></div>\n")
    f.write(body_56)
    f.write(html_end)

print("Merged successfully!")
