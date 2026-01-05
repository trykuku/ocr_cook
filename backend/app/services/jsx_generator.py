from datetime import datetime

import os
from typing import List, Dict

from app.models.text_info import TextInfo


class JSXGenerator:
    """生成Photoshop JSX脚本"""

    def create_jsx_script(self, image_path, text_info_list: List[TextInfo]):
        """生成JSX脚本内容

        Args:
            image_path: 图片路径
            text_info_list: TextInfo对象列表
        """
        abs_image_path = os.path.abspath(image_path)

        jsx_content = f'''// Photoshop 自动化脚本 - 图片文本图层生成
    // 生成时间: {datetime.now().strftime("%Y-%m-%d %H:%M:%S")}
    //
    // 使用说明：在 Photoshop 中选择"文件 > 脚本 > 浏览"，然后选择此文件

    #target photoshop

    // 保存当前的首选项设置
    var originalUnit = preferences.rulerUnits;
    preferences.rulerUnits = Units.PIXELS;

    try {{
        // 打开原始图片
        var fileRef = new File("{abs_image_path.replace(os.sep, '/')}");
        var doc = app.open(fileRef);

        // 创建文本图层的辅助函数
        function createTextLayer(text, x, y, width, height, fontSize, color) {{
            var layer = doc.artLayers.add();
            layer.kind = LayerKind.TEXT;
            layer.name = text.substring(0, 10);

            var textItem = layer.textItem;
            textItem.kind = TextType.PARAGRAPHTEXT;
            textItem.contents = text;

            textItem.position = [x, y];
            textItem.width = width;
            textItem.height = height;

            textItem.size = fontSize;
            textItem.color = color;
            textItem.font = "ArialMT";


            textItem.useAutoLeading = false;
            textItem.leading = fontSize;
            textItem.tracking = 0;

            return layer;
        }}

        // 设置文本颜色 (RGB) - 使用红色以便与原始内容区分
        var textColor = new SolidColor();
        textColor.rgb.red = 255;
        textColor.rgb.green = 0;
        textColor.rgb.blue = 0;

        // 创建所有文本图层
    '''

        for idx, info in enumerate(text_info_list):
            text = info.text
            text_escaped = text.replace('\\', '\\\\').replace('"', '\\"').replace('\n', '\\n').replace('\r', '')
            # 转换逻辑

            jsx_content += f'''createTextLayer("{text_escaped}",{info.x:.2f},{info.y:.2f},{info.w:.2f},{info.h:.2f},{info.font_size:.2f},textColor);
    '''

        jsx_content += f'''
        alert("成功创建 {len(text_info_list)} 个文本图层！\\n\\n您现在可以自由调整文本样式、字体和位置。");

    }} catch (e) {{
        alert("错误: " + e.message);
    }} finally {{
        preferences.rulerUnits = originalUnit;
    }}
    '''
        return jsx_content