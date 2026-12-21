import io
import json
import sys

if sys.platform == "linux":
    import resource

    resource.setrlimit(resource.RLIMIT_AS, (260 * 1024**2,) * 2)

from pypdf import PdfReader

reader = PdfReader(io.BytesIO(sys.stdin.buffer.read()))
if reader.is_encrypted or len(reader.pages) > 40:
    sys.exit(1)
pages = []
length = 0
for page in reader.pages:
    pages.append(page.extract_text().replace("\r\n", "\n").replace("\r", "\n").strip())
    if pages[-1]:
        length += len(pages[-1]) + (2 if length else 0)
    if length > 30000:
        sys.exit(1)
sys.stdout.buffer.write(json.dumps(pages, ensure_ascii=False).encode())
