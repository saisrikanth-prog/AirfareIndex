import os

tex_path = r'C:\Users\padal\.gemini\antigravity\scratch\airfareindex\scratch\AirfareIndex_IEEE_Source.tex'

with open(tex_path, 'r', encoding='utf-8') as f:
    text = f.read()

# Fix the broken '=100$' in the TikZ node
text = text.replace(r'=100$ Iterations', r'$M=100$ Iterations')

# Ensure Table V has closing '}%' for resizebox
if r'\caption{Primary Model Experimental Evaluation Results}' in text:
    old_end = "\\bottomrule\n\\end{tabular}\n\\end{table}"
    new_end = "\\bottomrule\n\\end{tabular}%\n}\n\\end{table}"
    if old_end in text:
        text = text.replace(old_end, new_end)

with open(tex_path, 'w', encoding='utf-8') as f:
    f.write(text)

print("Source successfully fixed via python script.")
