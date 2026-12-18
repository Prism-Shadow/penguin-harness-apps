#!/usr/bin/env swift
import Foundation
import PDFKit
import Vision

guard CommandLine.arguments.count > 1 else {
    print("{\"status\":\"failed\",\"error\":\"missing file path\"}")
    exit(1)
}

let filePath = CommandLine.arguments[1]
let fileURL = URL(fileURLWithPath: filePath)

guard let doc = PDFDocument(url: fileURL) else {
    print("{\"status\":\"failed\",\"error\":\"无法打开 PDF 文件，可能文件已损坏\"}")
    exit(0)
}

let pageCount = doc.pageCount
var units: [[String: Any]] = []
var unreadableCount = 0

for i in 0..<pageCount {
    let pageNum = i + 1
    guard let page = doc.page(at: i) else {
        units.append([
            "unitId": pageNum,
            "label": "第 \(pageNum) 页",
            "title": "第 \(pageNum) 页",
            "text": "",
            "unreadable": true,
            "ocr": false
        ])
        unreadableCount += 1
        continue
    }
    
    var text = (page.string ?? "").trimmingCharacters(in: .whitespacesAndNewlines)
    var isOcr = false
    
    // If text stream is empty, attempt Vision OCR on page image
    if text.isEmpty {
        let pageRect = page.bounds(for: .mediaBox)
        let renderer = ImageRenderer(page: page, rect: pageRect)
        if let cgImg = renderer.render() {
            let ocrText = performOCR(cgImage: cgImg)
            if !ocrText.isEmpty {
                text = ocrText
                isOcr = true
            }
        }
    }
    
    let isUnreadable = text.isEmpty
    if isUnreadable {
        unreadableCount += 1
    }
    
    // Extract first line as title
    let lines = text.components(separatedBy: .newlines).map { $0.trimmingCharacters(in: .whitespaces) }.filter { !$0.isEmpty }
    let title = lines.first ?? "第 \(pageNum) 页"
    
    units.append([
        "unitId": pageNum,
        "label": "第 \(pageNum) 页",
        "title": String(title.prefix(35)),
        "text": text,
        "unreadable": isUnreadable,
        "ocr": isOcr
    ])
}

func performOCR(cgImage: CGImage) -> String {
    let requestHandler = VNImageRequestHandler(cgImage: cgImage, options: [:])
    let request = VNRecognizeTextRequest()
    request.recognitionLevel = .accurate
    request.usesLanguageCorrection = true
    request.recognitionLanguages = ["zh-Hans", "en-US"]
    
    do {
        try requestHandler.perform([request])
        guard let observations = request.results else { return "" }
        let strings = observations.compactMap { $0.topCandidates(1).first?.string }
        return strings.joined(separator: "\n").trimmingCharacters(in: .whitespacesAndNewlines)
    } catch {
        return ""
    }
}

class ImageRenderer {
    let page: PDFPage
    let rect: CGRect
    init(page: PDFPage, rect: CGRect) {
        self.page = page
        self.rect = rect
    }
    func render() -> CGImage? {
        let width = Int(rect.width)
        let height = Int(rect.height)
        guard width > 0, height > 0 else { return nil }
        let colorSpace = CGColorSpaceCreateDeviceRGB()
        guard let ctx = CGContext(data: nil, width: width, height: height, bitsPerComponent: 8, bytesPerRow: 0, space: colorSpace, bitmapInfo: CGImageAlphaInfo.premultipliedLast.rawValue) else {
            return nil
        }
        ctx.setFillColor(CGColor(red: 1, green: 1, blue: 1, alpha: 1))
        ctx.fill(CGRect(x: 0, y: 0, width: width, height: height))
        page.draw(with: .mediaBox, to: ctx)
        return ctx.makeImage()
    }
}

let status: String
if unreadableCount == 0 {
    status = "completed"
} else if unreadableCount < pageCount {
    status = "partial"
} else {
    status = "partial"
}

let result: [String: Any] = [
    "status": status,
    "fileType": "pdf",
    "pageCount": pageCount,
    "unreadableCount": unreadableCount,
    "units": units,
    "error": NSNull()
]

if let jsonData = try? JSONSerialization.data(withJSONObject: result, options: []),
   let jsonStr = String(data: jsonData, encoding: .utf8) {
    print(jsonStr)
} else {
    print("{\"status\":\"failed\",\"error\":\"序列化 JSON 失败\"}")
}
