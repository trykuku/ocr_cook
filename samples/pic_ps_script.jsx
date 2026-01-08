// Photoshop 自动化脚本 - 图片文本图层生成
    // 生成时间: 2026-01-08 22:21:01
    //
    // 使用说明：在 Photoshop 中选择"文件 > 脚本 > 浏览"，然后选择此文件

    #target photoshop

    // 保存当前的首选项设置
    var originalUnit = preferences.rulerUnits;
    preferences.rulerUnits = Units.PIXELS;

    try {
        var scriptFile = new File($.fileName);
        var scriptFolder = scriptFile.parent;

        // 打开原始图片
        var fileRef = new File(scriptFolder+"/pic.png");
        var doc = app.open(fileRef);

        // 创建文本图层的辅助函数
        function createTextLayer(text, x, y, width, height, fontSize, color) {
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
        }

        // 设置文本颜色 (RGB) - 使用红色以便与原始内容区分
        var textColor = new SolidColor();
        textColor.rgb.red = 255;
        textColor.rgb.green = 0;
        textColor.rgb.blue = 0;

        // 创建所有文本图层
    createTextLayer("包括操作工在内的任何人发现不合格时；检验员巡检/专检/抽检发现不合格时",367.67,199.11,309.42,111.11,20.89,textColor);
    createTextLayer("各部门出具处置意见，并填写到《不合格品评审与处置单》对应栏。审批顺序依次如下：生产部主管、采购部主管（供应商物料问题）、研发部主管（必要时）、销售主管（必要时）、质量部主管、管理者代表（必要时）。检验员负责挑选，生产和工艺负责制定返工返修方案，生产部负责返工返修方案的执行。",367.57,668.58,309.59,155.58,12.50,textColor);
    createTextLayer("生产部主管采购部主管研发部主管（必要时）销售部主管（必要时）质量部主管管理者代表（必要时）",676.99,668.34,153.91,155.94,15.40,textColor);
    createTextLayer("质量部检验员",677.07,199.20,154.02,110.98,35.58,textColor);
    createTextLayer("流程启动",367.73,117.48,309.09,81.80,53.00,textColor);
    createTextLayer("生产部主管采购部主管研发部主管（必要时）销售部主管（必要时）质量部主管管理者代表（必要时）",830.68,668.44,137.84,155.62,14.56,textColor);
    createTextLayer("质量部主管组织不合格品处置评审，并开出《不合格品评审与处置单》",367.54,564.16,309.65,104.36,21.52,textColor);
    createTextLayer("检验员贴好不合格标识",367.69,310.05,309.42,87.64,34.72,textColor);
    createTextLayer("NA",830.86,199.30,137.52,110.87,58.21,textColor);
    createTextLayer("《不合格品评审与处置单》",967.99,668.38,137.17,155.61,28.12,textColor);
    createTextLayer("检验员、操作工上报质量主管领导、产主管领导",367.85,475.78,309.49,88.54,24.08,textColor);
    createTextLayer("质量部放行，继续流转",367.66,943.83,309.33,125.05,41.46,textColor);
    createTextLayer("仓管员执行隔离",367.84,397.50,309.40,78.40,39.24,textColor);
    createTextLayer("质量部检验员",676.98,943.75,154.14,124.71,37.73,textColor);
    createTextLayer("《过程检验记录表》",968.08,199.36,136.94,110.74,27.37,textColor);
    createTextLayer("检验员重新检验验证，验证合格继续流转；验证不合格继续评审",367.66,824.02,309.33,120.03,24.28,textColor);
    createTextLayer("流程结束",367.30,1175.62,309.42,109.25,61.29,textColor);
    createTextLayer("质量部主管",830.92,943.68,137.51,124.85,39.06,textColor);
    createTextLayer("质量部检验员",677.17,564.20,153.87,104.02,34.43,textColor);
    createTextLayer("生产部按处置意见执行报废",367.18,1068.56,309.70,107.33,35.09,textColor);
    createTextLayer("质量部主管",830.87,564.24,137.62,103.97,35.66,textColor);
    createTextLayer("质量部检验员",677.02,824.04,154.04,119.98,37.00,textColor);
    createTextLayer("生产过程发现不合格",67.82,199.29,300.18,110.38,40.45,textColor);
    createTextLayer("《不合格品评审与处置单》《过程检验记录表》",967.97,943.76,137.19,124.78,19.03,textColor);
    createTextLayer("质量部检验员",677.05,310.12,154.06,87.49,31.60,textColor);
    createTextLayer("生产部仓管员",676.83,1068.31,154.13,107.70,35.07,textColor);
    createTextLayer("质量部主管",830.84,823.90,137.80,120.01,38.34,textColor);
    createTextLayer("生产部主管质量部主管采购部主管研发部主管（必要时财务部主管管理者代表（必要时",830.93,1068.48,137.46,107.53,13.15,textColor);
    createTextLayer("生产部员工质量部检验员",677.15,475.82,153.99,88.45,23.46,textColor);
    createTextLayer("NA",830.99,310.11,137.46,87.44,51.68,textColor);
    createTextLayer("《不合格品评审与处置单》《过程检验记录表》",968.08,823.95,137.05,119.90,18.65,textColor);
    createTextLayer("按物资管理报废相关规定执行",968.06,1068.45,137.14,107.63,22.46,textColor);
    createTextLayer("《不合格品评审与处置单》",968.12,564.19,136.98,104.07,22.98,textColor);
    createTextLayer("生产部仓管员",677.20,397.50,154.01,78.32,29.89,textColor);
    createTextLayer("NA",831.00,475.76,137.50,88.53,52.01,textColor);
    createTextLayer("NA",831.00,397.51,137.49,78.28,48.91,textColor);
    createTextLayer("开始",67.72,117.56,300.23,81.28,73.64,textColor);
    createTextLayer("NA",968.13,475.70,137.05,88.74,51.99,textColor);
    createTextLayer("NA",968.11,310.07,136.97,87.56,51.62,textColor);
    createTextLayer("NA",968.13,397.58,136.97,78.12,48.76,textColor);
    createTextLayer("结束",67.77,1175.80,299.89,109.44,85.40,textColor);
    createTextLayer("隔离",67.91,398.14,300.21,77.59,71.95,textColor);
    createTextLayer("▼标识",68.19,309.97,299.96,88.10,62.57,textColor);
    createTextLayer("上报主管领导",67.83,475.91,299.87,89.00,44.46,textColor);
    createTextLayer("过程说明",367.66,85.93,309.40,31.64,32.98,textColor);
    createTextLayer("返工返修挑选合格让步放行降级使用报废",71.41,667.94,296.47,155.82,33.77,textColor);
    createTextLayer("执行人员",676.95,86.06,154.16,31.53,23.24,textColor);
    createTextLayer("审批人员",830.98,85.99,137.29,31.57,21.94,textColor);
    createTextLayer("流程",68.48,85.84,299.37,32.06,46.18,textColor);
    createTextLayer("涉及表单",968.03,86.04,137.19,31.57,21.94,textColor);
    createTextLayer("产过程不合格品控制流程",48.46,47.03,1056.44,39.36,40.99,textColor);
    createTextLayer("继续流转",66.23,944.00,295.21,124.67,63.95,textColor);
    createTextLayer("质量主管组织评审，并开出不合格品评审与处置单",69.27,564.35,298.75,103.51,24.99,textColor);
    createTextLayer("DT",47.78,1068.11,20.75,108.05,22.32,textColor);
    createTextLayer("11",47.06,1176.02,21.56,109.69,22.93,textColor);
    createTextLayer("重新验证合格",71.10,823.34,272.42,120.25,49.26,textColor);
    createTextLayer("执行报废",67.84,1068.41,299.91,107.20,59.77,textColor);
    
        alert("成功创建 57 个文本图层！\n\n您现在可以自由调整文本样式、字体和位置。");

    } catch (e) {
        alert("错误: " + e.message);
    } finally {
        preferences.rulerUnits = originalUnit;
    }
    