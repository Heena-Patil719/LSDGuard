from ultralytics import YOLO
import sys

model = YOLO("yolov8n.pt")  # pretrained model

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