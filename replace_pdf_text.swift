import PDFKit

// PDF metin değiştirme işlemi
func replaceTextInPDF(inputPath: String, oldText: String, newText: String, outputPath: String) {
    print("PDF yükleniyor...")
    
    // PDF'i aç ve düzenle
    let pdf = PKPDFDocument(url: URL(fileURLWithPath: inputPath), options: nil)!
    
    // Sayfaları diziye çevir
    let pages = Array(pdf.pageNumbers)
    
    for page in pages {
        print("Sayfa \(page + 1) işleniyor...")
        
        // Metni dizi olarak al
        var textArray = PDFKit.stringRepresentation(page.contents.asPageContent(), format: .text)
        
        if oldText.contains(in: textArray) {
            print("Eski metin bulundu: '\(oldText)'")
            
            // Yeni metni değiştir
            textArray = textArray.replacingOccurrences(of: oldText, with: newText)
            print("Yeni metin eklendi: '\(newText)'")
        }
    }
    
    print("Dosya kaydediliyor...")
    pdf.write(to: URL(fileURLWithPath: outputPath))
}

// Main function
let inputPath = "/Users/osmanguven/Downloads/pdf_studio_test_ornegi.pdf"
let oldText = "Merhaba Dünya"
let newText = "PDF Studio Başarılı"
let outputPath = "/Users/osmanguven/Downloads/pdf_studio_test_ornegi_duzenlendi.pdf"

print("İşlem başlıyor...")
replaceTextInPDF(inputPath: inputPath, oldText: oldText, newText: newText, outputPath: outputPath)
print("Tamam!")
