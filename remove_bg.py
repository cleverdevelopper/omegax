from rembg import remove
from PIL import Image
import io

files = [
    ("assets/images/companies/capitalway.jpg", "assets/images/companies/capitalway-bus.png"),
    ("assets/images/companies/citylink.jpg", "assets/images/companies/citylink-bus.png"),
    ("assets/images/companies/nagi.jpg", "assets/images/companies/nagi-bus.png"),
]

for inp, out in files:
    print(f"Processing: {inp}")
    with open(inp, "rb") as f:
        data = f.read()
    result = remove(data)
    with open(out, "wb") as f:
        f.write(result)
    print(f"Done: {out}")

print("All done!")
