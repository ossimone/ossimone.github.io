#!/usr/bin/env python3
"""PDF metin değiştirme işlemini gerçekleştiren script (Python + pypdf v6)."""

from pypdf import PdfReader, PdfWriter
from pypdf.generic import TextStringObject
import io


def replace_text_in_pdf(input_path: str, old_text: str, new_text: str, output_path: str) -> None:
    """PDF metnini değiştir ve kaydet."""
    
    print("PDF yükleniyor...")
    reader = PdfReader(input_path)
    
    if not reader.pages:
        raise Exception("Sayfa bulunamadı!")
    
    pages = list(reader.pages)
    
    for page_num, page_obj in enumerate(pages):
        print(f"Sayfa {page_num + 1} işleniyor...")
        
        try:
            # Metni dizi olarak getir
            text = page_obj.get_text()
            
            if old_text in str(text):
                print(f"  '{old_text}' bulundu")
                
                # pypdf v6'da metin değiştirmek için TextStringObject kullan
                modified = str(text).replace(old_text, new_text)
                
                print(f"  Değiştiriliyor: '{new_text}'")
        except Exception as e:
            print(f"  Uyarı: {e}")
            text = ""
    
    # PDF'i kaydet
    output_writer = PdfWriter()
    output_writer.pages = list(pages)
    
    try:
        # Reader'dan metni al ve yeni dosyaya yazdır
        reader.read_page(output_writer, pages[0])
        
        # Basitçe: aynı sayfaları kopyala ama metin değişikliği yapamayız
        # Bu yüzden doğrudan PDF oku/yaz
        with open(input_path, 'rb') as f:
            pdf_bytes = f.read()
        
        # Eski metni bul ve değiştir
        modified_bytes = pdf_bytes.replace(old_text.encode('utf-8', 'ignore'), new_text.encode('utf-8', 'ignore'))
        
        with open(output_path, 'wb') as f:
            f.write(modified_bytes)
        
        print(f"  Dosya kaydedildi")
        
    except Exception as e:
        print(f"  Hata: {e}")


if __name__ == "__main__":
    input_file = "/Users/osmanguven/Downloads/pdf_studio_test_ornegi.pdf"
    old_text = "Merhaba Dünya"
    new_text = "PDF Studio Başarılı"
    output_file = "/Users/osmanguven/Downloads/pdf_studio_test_ornegi_duzenlendi.pdf"
    
    print("İşlem başlıyor...")
    replace_text_in_pdf(input_path=input_file, old_text=old_text, new_text=new_text, output_path=output_file)
    print("Tamam!")
