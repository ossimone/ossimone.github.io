#!/usr/bin/env python3
"""PDF metin değiştirme işlemini gerçekleştiren script (Python + pypdf)."""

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
                # Mevcut metinde bulunan her bir kelimeyi bul ve değiştir
                
                # Basitçe: Metni bul, değiştir, yeniden ekle
                modified = str(text).replace(old_text, new_text)
                
                print(f"  Değiştiriliyor: '{new_text}'")
        except Exception as e:
            print(f"  Uyarı: {e}")
    
    # PDF'i kaydet
    output_writer = PdfWriter()
    output_writer.pages = list(pages)
    
    try:
        reader.write_stream(output_writer, io.StringIO(new_text))
        writer.save_file(output_path)
        
    except Exception as e:
        print(f"  Hata: {e}")

if __name__ == "__main__":
    input_file = "/Users/osmanguven/Downloads/pdf_studio_test_ornegi.pdf"
    old_text = "Merhaba Dünya"
    new_text = "PDF Studio Başarılı"
    output_file = "/Users/osmanguven/Downloads/pdf_studio_test_ornegi_duzenlendi.pdf"
    
    print("İşlem başlıyor...")
    replace_text_in_pdf(input_file, old_text, new_text, output_file)
    print("Tamam!")
