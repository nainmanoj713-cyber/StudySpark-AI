import io
import sys

if sys.platform == "linux":
    import resource

    resource.setrlimit(resource.RLIMIT_AS, (260 * 1024**2,) * 2)

from pypdf import PdfReader

reader = PdfReader(io.BytesIO(sys.stdin.buffer.read()))
if reader.is_encrypted or len(reader.pages) > 40:
    sys.exit(1)
text = ""
for page in reader.pages:
    text += page.extract_text() + "\n"
    if len(text.strip()) > 30000:
        sys.exit(1)
sys.stdout.buffer.write(text.encode())
