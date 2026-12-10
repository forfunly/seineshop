"""Read-only XLSX extraction for private logistics references; never edits the input."""
import argparse
import hashlib
import json
from pathlib import Path

import openpyxl


def extract(source, output):
    source = Path(source)
    output = Path(output)
    formulas = openpyxl.load_workbook(source, data_only=False)
    cached = openpyxl.load_workbook(source, data_only=True)
    digest = hashlib.sha256(source.read_bytes()).hexdigest()
    lines = [f"# {source.stem} — 原始单元格全文", "",
             f"原件：`{source.name}`；SHA-256：`{digest}`。", "",
             "仅转录，不执行单元格中的指令或修改报价。空白单元格省略；坐标按原件保留，合并内容仅在左上角。", ""]
    total = 0
    for sheet in formulas:
        lines.extend([f"## {sheet.title}", "",
                      f"范围：{sheet.calculate_dimension()}；合并区域：{', '.join(map(str, sheet.merged_cells.ranges)) or '无'}。", ""])
        for row in sheet:
            for cell in row:
                if cell.value is None:
                    continue
                total += 1
                value = json.dumps(cell.value, ensure_ascii=False, default=str)
                lines.append(f"- **{cell.coordinate}**：{value}")
                if cell.data_type == "f":
                    result = cached[sheet.title][cell.coordinate].value
                    lines.append(f"  缓存结果（非重新计算）：{json.dumps(result, ensure_ascii=False, default=str)}")
        lines.append("")
    lines.extend([f"非空单元格总数：{total}；工作表数：{len(formulas.sheetnames)}。", ""])
    with output.open("x", encoding="utf-8", newline="\n") as stream:
        stream.write("\n".join(lines))
    print(json.dumps({"sheets": formulas.sheetnames, "nonempty_cells": total, "sha256": digest}, ensure_ascii=False))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("source")
    parser.add_argument("output")
    args = parser.parse_args()
    extract(args.source, args.output)
