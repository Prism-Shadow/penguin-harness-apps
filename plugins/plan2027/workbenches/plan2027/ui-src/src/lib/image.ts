/* 图片工具：选文件 → 压成合适大小 → 存 data URL。
 * 手账本要离线可用、还要同步到别的设备，所以不能只存本地路径。
 * 一张封面压到 640px 长边 / JPEG 0.82，一般在 40–90KB，localStorage 完全放得下。
 */
export function pickImage(cb: (dataUrl: string) => void) {
  const input = document.createElement("input");
  input.type = "file";
  input.accept = "image/*";
  input.onchange = async () => {
    const f = input.files?.[0];
    if (!f) return;
    try {
      cb(await shrink(f));
    } catch {
      /* 读不了就什么都不做，别弹一堆报错 */
    }
  };
  input.click();
}

export function shrink(file: File, max = 640, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const fr = new FileReader();
    fr.onerror = () => reject(new Error("读取失败"));
    fr.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("不是图片"));
      img.onload = () => {
        const scale = Math.min(1, max / Math.max(img.width, img.height));
        const w = Math.max(1, Math.round(img.width * scale));
        const h = Math.max(1, Math.round(img.height * scale));
        const c = document.createElement("canvas");
        c.width = w;
        c.height = h;
        const g = c.getContext("2d");
        if (!g) return reject(new Error("画布不可用"));
        g.drawImage(img, 0, 0, w, h);
        resolve(c.toDataURL("image/jpeg", quality));
      };
      img.src = String(fr.result);
    };
    fr.readAsDataURL(file);
  });
}
