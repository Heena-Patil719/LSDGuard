from pathlib import Path
from ultralytics import YOLO
import sys

BASE_DIR = Path(__file__).resolve().parent.parent
MODEL_PATH = BASE_DIR / "yolov8n.pt"

model = YOLO(str(MODEL_PATH))

img_path = sys.argv[1]

results = model(img_path)

detected = False

for r in results:
    for box in r.boxes.cls:
        if int(box) == 19:  # class 19 = cow
            detected = True

if detected:
    print("COW_DETECTED")
else:
    print("NO_COW")
