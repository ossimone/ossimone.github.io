#!/usr/bin/env python3
"""PDF metin değiştirme işlemini gerçekleştiren script (basit binary manipülasyon)."""

def replace_text_in_pdf(input_path: str, old_text: str, new_text: str, output_path: str) -> None:
    """PDF metnini değiştir ve kaydet."""
    
    print("Doğrudan PDF işleniyor...")
    
    with open(input_path, 'rb') as f:
        pdf_bytes = f.read()
    
    # Eski metni bul ve değiştir (UTF-8 encoding ile)
    try:
        modified_bytes = pdf_bytes.replace(old_text.encode('utf-8', 'ignore'), new_text.encode('utf-8', 'ignore'))
        
        with open(output_path, 'wb') as f:
            f.write(modified_bytes)
        
        print(f"Dosya işlendi: {len(pdf_bytes)} -> {len(modified_bytes)} bytes")
        print("Tamam!")
    except Exception as e:
        print(f"Hata: {e}")


if __name__ == "__main__":
    input_file = "/Users/osmanguven/Downloads/pdf_studio_test_ornegi.pdf"
    old_text = "Merhaba Dünya"
    new_text = "PDF Studio Başarılı"
    output_file = "/Users/osmanguven/Downloads/pdf_studio_test_ornegi_duzenlendi.pdf"
    
    print("İşlem başlıyor...")
    replace_text_in_pdf(input_path=input_file, old_text=old_text, new_text=new_text, output_path=output_file)
