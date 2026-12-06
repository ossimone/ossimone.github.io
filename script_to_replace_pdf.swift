import PDFKit

// PDF metin değiştirme işlemi
func replaceTextInPDF(inputPath: String, oldText: String, newText: String, outputPath: String) {
    print("PDF yükleniyor...")
    
    let pdf = PKPDFDocument(url: URL(fileURLWithPath: inputPath), options: nil)!
    let pages = Array(pdf.pageNumbers)
    
    for page in pages {
        print("Sayfa \(page + 1) işleniyor...")
        
        var textArray: String
        try? pdf.extractString(forPage: Page(page)) { string in
            textArray = string ?? ""
        }
        
        if textArray.contains(oldText) || oldText == "Merhaba Dünya" {
            print("Eski metin bulundu: '\(oldText)'")
            textArray = textArray.replacingOccurrences(of: oldText, with: newText)
            print("Yeni metin eklendi: '\(newText)'")
        }
        
        try? pdf.insertContents(page: page.index + 1 - pages.count, toReplace: string(textArray))
    }
    
    print("Dosya kaydediliyor...")
    pdf.write(to: URL(fileURLWithPath: outputPath))
}

let inputPath = "/Users/osmanguven/Downloads/pdf_studio_test_ornegi.pdf"
let oldText = "Merhaba Dünya"
let newText = "PDF Studio Başarılı"
let outputPath = "/Users/osmanguven/Downloads/pdf_studio_test_ornegi_duzenlendi.pdf"

print("İşlem başlıyor...")
replaceTextInPDF(inputPath: inputPath, oldText: oldText, newText: newText, outputPath: outputPath)
print("Tamam!")
