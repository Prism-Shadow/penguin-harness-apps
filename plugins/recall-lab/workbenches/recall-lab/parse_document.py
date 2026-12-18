#!/usr/bin/env python3
"""
Recall Lab Multi-Format Document Parser
Supports: PDF, PPTX, DOCX, TXT, MD, and detects legacy PPT.
"""
import sys
import os
import json
import zipfile
import shutil
import subprocess
import xml.etree.ElementTree as ET

NS_P = {'p': 'http://schemas.openxmlformats.org/presentationml/2006/main',
        'a': 'http://schemas.openxmlformats.org/drawingml/2006/main',
        'r': 'http://schemas.openxmlformats.org/officeDocument/2006/relationships'}

NS_W = {'w': 'http://schemas.openxmlformats.org/wordprocessingml/2006/main'}

def parse_pdf(file_path):
    script_dir = os.path.dirname(os.path.abspath(__file__))
    swift_script = os.path.join(script_dir, "parse_pdf.swift")
    try:
        proc = subprocess.run(["swift", swift_script, file_path], capture_output=True, text=True, timeout=60)
        if proc.returncode != 0:
            return {
                "status": "failed",
                "fileType": "pdf",
                "pageCount": 0,
                "unreadableCount": 0,
                "units": [],
                "error": proc.stderr.strip() or "PDF 解析脚本执行失败"
            }
        data = json.loads(proc.stdout.strip())
        return data
    except subprocess.TimeoutExpired:
        return {"status": "failed", "fileType": "pdf", "pageCount": 0, "unreadableCount": 0, "units": [], "error": "PDF 解析超时"}
    except Exception as e:
        return {"status": "failed", "fileType": "pdf", "pageCount": 0, "unreadableCount": 0, "units": [], "error": str(e)}

def parse_pptx(file_path, slides_out_dir=None):
    try:
        # 1. 尝试使用 soffice + pypdfium2 进行幻灯片高清实景渲染
        rendered_images = {}
        if slides_out_dir:
            try:
                os.makedirs(slides_out_dir, exist_ok=True)
                # LibreOffice renders the slides; the interpreter that renders them to PNG needs
                # pypdfium2. Both can be named from the environment, else they come off PATH.
                soffice_bin = (
                    os.environ.get("RECALL_LAB_SOFFICE")
                    or shutil.which("soffice")
                    or "/Applications/LibreOffice.app/Contents/MacOS/soffice"
                )
                py_bin = os.environ.get("RECALL_LAB_PYTHON") or sys.executable
                fonts_conf = os.environ.get("RECALL_LAB_FONTCONFIG", "")

                env = os.environ.copy()
                if fonts_conf and os.path.exists(fonts_conf):
                    env["FONTCONFIG_FILE"] = fonts_conf

                temp_pdf_dir = os.path.join(slides_out_dir, "_temp_pdf")
                os.makedirs(temp_pdf_dir, exist_ok=True)
                
                subprocess.run(
                    [soffice_bin, "--headless", "--convert-to", "pdf", file_path, "--outdir", temp_pdf_dir],
                    env=env,
                    capture_output=True,
                    text=True,
                    timeout=180
                )
                base_name = os.path.splitext(os.path.basename(file_path))[0]
                cand_pdf = os.path.join(temp_pdf_dir, base_name + ".pdf")
                if os.path.exists(cand_pdf):
                    render_script = f"""
import pypdfium2 as pdfium
import os
pdf = pdfium.PdfDocument('{cand_pdf}')
for i in range(len(pdf)):
    page = pdf.get_page(i)
    img = page.render(scale=1.5).to_pil()
    img_name = f'slide_{{i+1}}.png'
    img.save(os.path.join('{slides_out_dir}', img_name))
"""
                    subprocess.run([py_bin, "-c", render_script], capture_output=True, text=True, timeout=180)
                    try:
                        import shutil
                        shutil.rmtree(temp_pdf_dir)
                    except Exception:
                        pass

                for fname in os.listdir(slides_out_dir):
                    if fname.startswith("slide_") and fname.endswith(".png"):
                        num = int(''.join(filter(str.isdigit, fname)) or 0)
                        rendered_images[num] = fname
            except Exception:
                pass

        with zipfile.ZipFile(file_path, 'r') as z:
            # Check presentation.xml for slide order
            slide_order = []
            try:
                pres_xml = z.read('ppt/presentation.xml')
                root = ET.fromstring(pres_xml)
                for sld_id in root.findall('.//p:sldId', NS_P):
                    r_id = sld_id.attrib.get('{http://schemas.openxmlformats.org/officeDocument/2006/relationships}id')
                    if r_id:
                        slide_order.append(r_id)
            except Exception:
                pass

            # Map r_id to slide files
            r_map = {}
            try:
                rels_xml = z.read('ppt/_rels/presentation.xml.rels')
                rels_root = ET.fromstring(rels_xml)
                for rel in rels_root:
                    r_id = rel.attrib.get('Id')
                    target = rel.attrib.get('Target')
                    if r_id and target:
                        filename = os.path.basename(target)
                        r_map[r_id] = f'ppt/slides/{filename}'
            except Exception:
                pass

            slide_files = []
            if slide_order:
                for rid in slide_order:
                    if rid in r_map and r_map[rid] in z.namelist():
                        slide_files.append(r_map[rid])
            
            if not slide_files:
                slide_files = [n for n in z.namelist() if n.startswith('ppt/slides/slide') and n.endswith('.xml')]
                slide_files.sort(key=lambda s: int(''.join(filter(str.isdigit, s)) or 0))

            units = []
            unreadable_count = 0

            for idx, sfile in enumerate(slide_files):
                slide_num = idx + 1
                try:
                    xml_data = z.read(sfile)
                    sroot = ET.fromstring(xml_data)

                    # Extract title
                    title = ""
                    for sp in sroot.findall('.//p:sp', NS_P):
                        ph = sp.find('.//p:ph', NS_P)
                        if ph is not None and ph.attrib.get('type') in ('title', 'ctrTitle'):
                            t_nodes = sp.findall('.//a:t', NS_P)
                            title = ' '.join(t.text.strip() for t in t_nodes if t.text).strip()
                            break

                    # Extract all text runs (paragraphs + tables)
                    all_texts = []
                    for p_elem in sroot.findall('.//a:p', NS_P):
                        p_line = ' '.join(t.text.strip() for t in p_elem.findall('.//a:t', NS_P) if t.text).strip()
                        if p_line:
                            all_texts.append(p_line)

                    full_text = '\n'.join(all_texts)
                    is_unreadable = len(full_text.strip()) == 0
                    if is_unreadable:
                        unreadable_count += 1

                    if not title and all_texts:
                        title = all_texts[0][:35]

                    img_name = rendered_images.get(slide_num)
                    unit_obj = {
                        "unitId": slide_num,
                        "label": f"第 {slide_num} 张",
                        "title": title or f"第 {slide_num} 张幻灯片",
                        "text": full_text,
                        "unreadable": is_unreadable,
                        "ocr": False
                    }
                    if img_name:
                        unit_obj["imageUrl"] = img_name

                    units.append(unit_obj)
                except Exception as ex:
                    unreadable_count += 1
                    img_name = rendered_images.get(slide_num)
                    fail_obj = {
                        "unitId": slide_num,
                        "label": f"第 {slide_num} 张",
                        "title": f"第 {slide_num} 张幻灯片",
                        "text": "",
                        "unreadable": True,
                        "ocr": False
                    }
                    if img_name:
                        fail_obj["imageUrl"] = img_name
                    units.append(fail_obj)

            status = "completed" if unreadable_count == 0 else ("partial" if unreadable_count < len(units) else "partial")
            return {
                "status": status,
                "fileType": "pptx",
                "pageCount": len(units),
                "unreadableCount": unreadable_count,
                "units": units,
                "error": None
            }
    except zipfile.BadZipFile:
        return {"status": "failed", "fileType": "pptx", "pageCount": 0, "unreadableCount": 0, "units": [], "error": "PPTX 文件损坏或非合法 Office Open XML 压缩包"}
    except Exception as e:
        return {"status": "failed", "fileType": "pptx", "pageCount": 0, "unreadableCount": 0, "units": [], "error": str(e)}

def parse_docx(file_path):
    try:
        with zipfile.ZipFile(file_path, 'r') as z:
            doc_xml = z.read('word/document.xml')
            root = ET.fromstring(doc_xml)
            paras = []
            for p in root.findall('.//w:p', NS_W):
                texts = [t.text.strip() for t in p.findall('.//w:t', NS_W) if t.text]
                line = ''.join(texts).strip()
                if line:
                    paras.append(line)

            units = []
            for idx, text in enumerate(paras):
                u_id = idx + 1
                units.append({
                    "unitId": u_id,
                    "label": f"第 {u_id} 段",
                    "title": text[:30],
                    "text": text,
                    "unreadable": False,
                    "ocr": False
                })

            return {
                "status": "completed" if units else "partial",
                "fileType": "docx",
                "pageCount": len(units),
                "unreadableCount": 0 if units else 1,
                "units": units,
                "error": None
            }
    except Exception as e:
        return {"status": "failed", "fileType": "docx", "pageCount": 0, "unreadableCount": 0, "units": [], "error": str(e)}

def parse_text_file(file_path, file_type):
    try:
        with open(file_path, 'r', encoding='utf-8', errors='replace') as f:
            raw = f.read()
        lines = [line.strip() for line in raw.split('\n') if line.strip()]
        units = []
        for idx, line in enumerate(lines):
            u_id = idx + 1
            units.append({
                "unitId": u_id,
                "label": f"第 {u_id} 段",
                "title": line[:30],
                "text": line,
                "unreadable": False,
                "ocr": False
            })
        return {
            "status": "completed",
            "fileType": file_type,
            "pageCount": len(units),
            "unreadableCount": 0,
            "units": units,
            "error": None
        }
    except Exception as e:
        return {"status": "failed", "fileType": file_type, "pageCount": 0, "unreadableCount": 0, "units": [], "error": str(e)}

def main():
    if len(sys.argv) < 2:
        print(json.dumps({"status": "failed", "error": "缺少待解析文件路径"}))
        sys.exit(1)

    file_path = sys.argv[1]
    slides_out_dir = sys.argv[2] if len(sys.argv) > 2 else None

    if not os.path.exists(file_path):
        print(json.dumps({"status": "failed", "error": f"文件不存在: {file_path}"}))
        sys.exit(0)

    ext = os.path.splitext(file_path)[1].lower()

    if ext == '.pdf':
        res = parse_pdf(file_path)
    elif ext == '.pptx':
        res = parse_pptx(file_path, slides_out_dir)
    elif ext == '.docx':
        res = parse_docx(file_path)
    elif ext in ('.txt', '.text'):
        res = parse_text_file(file_path, "txt")
    elif ext in ('.md', '.markdown'):
        res = parse_text_file(file_path, "md")
    elif ext == '.ppt':
        res = {
            "status": "failed",
            "fileType": "ppt",
            "pageCount": 0,
            "unreadableCount": 0,
            "units": [],
            "error": "当前运行环境未安装二进制 .ppt 转换套件，不支持旧版二进制 .ppt 格式；请在导入前先另存为 .pptx 或 .pdf 再上传。"
        }
    else:
        res = {
            "status": "failed",
            "fileType": ext.lstrip('.'),
            "pageCount": 0,
            "unreadableCount": 0,
            "units": [],
            "error": f"不支持的文件类型: {ext}，请上传 PDF、PPTX、DOCX、TXT 或 Markdown 文件。"
        }

    print(json.dumps(res, ensure_ascii=False))

if __name__ == '__main__':
    main()
