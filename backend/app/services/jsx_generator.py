from typing import List, Dict


class JSXGenerator:
    """生成Photoshop JSX脚本"""

    def generate_jsx(self, ocr_results: List[Dict]) -> str:
        """
        根据OCR结果生成JSX脚本

        Args:
            ocr_results: OCR识别结果列表

        Returns:
            JSX脚本字符串
        """
        jsx_lines = []

        # 脚本头部
        jsx_lines.extend([
            "// Photoshop JSX脚本 - 自动生成",
            "// 由OCR Photoshop Automation生成",
            "",
            "// 保存当前状态",
            "var historyState = app.activeDocument.activeHistoryState;",
            "",
            "// 主文档引用",
            "var doc = app.activeDocument;",
            "",
        ])

        # 为每个识别的文字创建文本图层
        for idx, result in enumerate(ocr_results):
            text = result["text"]
            pos = result["position"]

            jsx_lines.extend([
                f"// 文字 {idx + 1}: {text}",
                f"var textLayer{idx} = doc.artLayers.add();",
                f"textLayer{idx}.name = '文字_{idx + 1}';",
                f"textLayer{idx}.kind = LayerKind.TEXT;",
                "",
                f"var textItem{idx} = textLayer{idx}.textItem;",
                f"textItem{idx}.contents = '{self._escape_jsx_string(text)}';",
                f"textItem{idx}.position = [{pos['x']}, {pos['y']}];",
                "",
                f"// 设置字体大小（根据文字高度自适应）",
                f"textItem{idx}.size = {max(12, int(pos['height'] * 0.8))};",
                "",
                f"// 设置颜色为黑色",
                f"textItem{idx}.color.rgb.hexValue = '000000';",
                ""
            ])

        # 脚本尾部
        jsx_lines.extend([
            "// 脚本执行完成",
            "alert('已创建 ' + " + str(len(ocr_results)) + " + ' 个文字图层');"
        ])

        return "\n".join(jsx_lines)

    def _escape_jsx_string(self, text: str) -> str:
        """转义JSX字符串中的特殊字符"""
        # 替换可能导致JSX语法错误的字符
        text = text.replace("\\", "\\\\")
        text = text.replace("'", "\\'")
        text = text.replace("\n", "\\n")
        text = text.replace("\r", "\\r")
        text = text.replace("\t", "\\t")
        return text
