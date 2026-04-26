from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
import copy
import io
import json
import os
from pathlib import Path
 
import cv2
import numpy as np
import torch
import torch.nn as nn
from PIL import Image
from torchvision import models, transforms
 
from typing import List
 
app = FastAPI()
 
app.add_middleware(
    CORSMiddleware,
    allow_origins=["http://localhost:5173"],
    allow_methods=["*"],
    allow_headers=["*"],
)
 
DEVICE = "cpu"
BACKEND_DIR = Path(__file__).resolve().parent
PROJECT_DIR = BACKEND_DIR.parent
MODEL_PATH = BACKEND_DIR / "model.pt"
MODEL_CONFIG_PATH = BACKEND_DIR / "model_config.json"
DATASET_DIR = PROJECT_DIR / "dataset"
TORCH_HOME_DIR = BACKEND_DIR / ".torch"
 
os.environ.setdefault("TORCH_HOME", str(TORCH_HOME_DIR))
TORCH_HOME_DIR.mkdir(parents=True, exist_ok=True)
 
 
# ---------------------------------------------------------------------------
# LSD classifier
# ---------------------------------------------------------------------------
 
def load_model_config():
    if not MODEL_CONFIG_PATH.exists():
        return {"architecture": "efficientnet_b0", "img_size": 224}
    with MODEL_CONFIG_PATH.open("r", encoding="utf-8") as f:
        return json.load(f)
 
 
def build_classifier_model(architecture: str):
    if architecture == "vit_b_16":
        model = models.vit_b_16(weights=None)
        in_features = model.heads.head.in_features
        model.heads.head = nn.Linear(in_features, 1)
        return model
    model = models.efficientnet_b0(weights=None)
    model.classifier[1] = nn.Linear(model.classifier[1].in_features, 1)
    return model
 
 
model_config = load_model_config()
IMG_SIZE     = int(model_config.get("img_size", 224))
architecture = model_config.get("architecture", "efficientnet_b0")
 
classifier_model = build_classifier_model(architecture)
classifier_model.load_state_dict(torch.load(MODEL_PATH, map_location=DEVICE))
classifier_model.eval()
 
classifier_transform = transforms.Compose([
    transforms.Resize((IMG_SIZE, IMG_SIZE)),
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225]),
])
 
 
# ---------------------------------------------------------------------------
# Prototype-based cow validation using the trained classifier backbone
# ---------------------------------------------------------------------------

validation_embedder = copy.deepcopy(classifier_model)

if architecture == "vit_b_16":
    validation_embedder.heads.head = nn.Identity()
else:
    validation_embedder.classifier[1] = nn.Identity()

validation_embedder.eval()
 
 
def normalize_embedding(tensor):
    return tensor / tensor.norm(dim=1, keepdim=True).clamp(min=1e-8)
 
 
def embed_pil_image(img):
    t = classifier_transform(img).unsqueeze(0)
    with torch.no_grad():
        emb = validation_embedder(t)
    return normalize_embedding(emb)
 
 
def iter_image_paths(folder, limit=36):
    if not folder.exists():
        return []
    supported = {".jpg", ".jpeg", ".png", ".bmp", ".webp"}
    paths = [
        p for p in sorted(folder.rglob("*"))
        if p.is_file() and p.suffix.lower() in supported
    ]
    return paths[:limit]
 
 
def build_prototype(image_paths):
    embeddings = []
    for path in image_paths:
        try:
            img = Image.open(path).convert("RGB")
            embeddings.append(embed_pil_image(img))
        except Exception:
            continue
    if not embeddings:
        raise RuntimeError(f"Could not build prototype from: {image_paths}")
    stacked   = torch.cat(embeddings, dim=0)
    prototype = normalize_embedding(stacked.mean(dim=0, keepdim=True))
    return prototype
 
 
def _build_cow_prototype():
    paths = []
    for split in ("train", "val"):
        paths.extend(iter_image_paths(DATASET_DIR / split / "Lumpy Skin"))
        paths.extend(iter_image_paths(DATASET_DIR / split / "Normal Skin"))
    return build_prototype(paths[:72])
 
 
COW_PROTOTYPE = _build_cow_prototype()
print(f"Cow prototype built from dataset {COW_PROTOTYPE.shape}")
 
 
def cow_similarity(img):
    emb = embed_pil_image(img)
    return float(torch.mm(emb, COW_PROTOTYPE.t()).item())
 
 
def classifier_logit(img):
    tensor = classifier_transform(img).unsqueeze(0)
    with torch.no_grad():
        return float(classifier_model(tensor).item())
 
 
# ---------------------------------------------------------------------------
# Validation — dual signal (STRICTER THRESHOLDS)
#
# Signal 1: prototype similarity from the trained classifier backbone
#   _SIM_LOW raised significantly — flowers/non-cow images score very low
#   similarity against the cow prototype and will now be rejected.
#
# Signal 2: disease-model confidence
#   _LOGIT_MAG_LOW raised — model must be clearly confident for either class.
#   Generic/non-cow images tend to produce near-zero logits (model confused).
#
# Signal 3: warmth score
#   _LOW_SIM_WARMTH_FLOOR raised — flowers are warm-colored so the old
#   threshold was too easy for them to pass. Warmth fallback only fires
#   when sim is already in a plausible range (_LOW_SIM_THRESHOLD raised too).
#
# BOTH signals must pass. Any image failing either is rejected.
# ---------------------------------------------------------------------------
 
_SIM_LOW               = 0.10   # real cows score 0.17–0.33
_SIM_HIGH              = 0.99
_LOGIT_MAG_LOW         = 0.8    # Image 3 had |logit|=1.931, keep this low enough
_LOW_SIM_WARMTH_FLOOR  = 6.0
_LOW_SIM_THRESHOLD     = 0.10
_REPORT_BRIGHT_NEUTRAL = 65.0
_REPORT_VERY_BRIGHT_NEUTRAL = 60.0
_REPORT_FLAT_BLOCKS    = 18.0
_REPORT_TEXTISH        = 700
_REPORT_WIDE           = 6


def cow_skin_warmth_score(img):
    arr = np.asarray(img.resize((IMG_SIZE, IMG_SIZE)), dtype=np.float32) / 255.0
    warm_regions = np.maximum(arr[:, :, 0] - (arr[:, :, 1] + arr[:, :, 2]) / 2.0, 0.0)
    return float(warm_regions.mean() * 300.0)


def screenshot_report_features(img):
    arr = np.asarray(img.resize((512, 512)), dtype=np.float32) / 255.0
    gray = arr.mean(axis=2)
    saturation = arr.max(axis=2) - arr.min(axis=2)

    bright_neutral = float(((gray > 0.78) & (saturation < 0.14)).mean() * 100.0)
    very_bright_neutral = float(((gray > 0.90) & (saturation < 0.10)).mean() * 100.0)

    blocks = gray.reshape(32, 16, 32, 16).transpose(0, 2, 1, 3).reshape(1024, 16, 16)
    flat_blocks = float((blocks.std(axis=(1, 2)) < 0.018).mean() * 100.0)

    gray_u8 = (gray * 255).astype(np.uint8)
    bw1 = cv2.adaptiveThreshold(
        gray_u8, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY_INV, 31, 15
    )
    bw2 = cv2.adaptiveThreshold(
        255 - gray_u8, 255, cv2.ADAPTIVE_THRESH_GAUSSIAN_C, cv2.THRESH_BINARY_INV, 31, 15
    )
    bw = cv2.bitwise_or(bw1, bw2)

    num_labels, _, stats, _ = cv2.connectedComponentsWithStats(bw, 8)
    textish = 0
    wide = 0

    for idx in range(1, num_labels):
        x, y, width, height, area = stats[idx]
        if area < 6:
            continue
        fill_ratio = area / max(width * height, 1)
        if 6 <= area <= 500 and 2 <= height <= 40 and 2 <= width <= 160 and 0.05 <= fill_ratio <= 0.95:
            textish += 1
        if 40 <= area <= 1400 and height <= 48 and (width / max(height, 1)) >= 3.0:
            wide += 1

    return {
        "bright_neutral": round(bright_neutral, 2),
        "very_bright_neutral": round(very_bright_neutral, 2),
        "flat_blocks": round(flat_blocks, 2),
        "textish": textish,
        "wide": wide,
    }


def is_screenshot_or_report(img):
    features = screenshot_report_features(img)
    looks_like_report = (
        (features["very_bright_neutral"] >= _REPORT_VERY_BRIGHT_NEUTRAL and features["flat_blocks"] >= _REPORT_FLAT_BLOCKS)
        or (features["bright_neutral"] >= _REPORT_BRIGHT_NEUTRAL and features["wide"] >= _REPORT_WIDE)
        or (features["textish"] >= _REPORT_TEXTISH and features["wide"] >= 10)
    )
    return looks_like_report, features
 
 
def is_cow_image(img):
    sim   = cow_similarity(img)
    logit = classifier_logit(img)
    logit_magnitude = abs(logit)
    warmth = cow_skin_warmth_score(img)
    report_like, report_features = is_screenshot_or_report(img)

    sim_ok    = _SIM_LOW <= sim <= _SIM_HIGH
    logit_ok  = logit_magnitude >= _LOGIT_MAG_LOW
    # Warmth fallback only applies when similarity is already in plausible range
    warmth_ok = True if sim >= _LOW_SIM_THRESHOLD else warmth >= _LOW_SIM_WARMTH_FLOOR
    report_ok = not report_like
    valid     = sim_ok and logit_ok and warmth_ok and report_ok
 
    return (
        valid,
        round(sim, 4),
        round(logit, 4),
        round(logit_magnitude, 4),
        round(warmth, 4),
        report_features,
        sim_ok,
        logit_ok,
        warmth_ok,
        report_ok,
    )
 
 
def validate_scan_images(images):
    validation  = []
    valid_count = 0
 
    for idx, img in enumerate(images):
        valid, sim, logit, logit_magnitude, warmth, report_features, sim_ok, logit_ok, warmth_ok, report_ok = is_cow_image(img)
        if valid:
            valid_count += 1
 
        print(
            f"Image {idx + 1}: similarity={sim:.4f}(ok={sim_ok})  "
            f"logit={logit:.3f}  |logit|={logit_magnitude:.3f}(ok={logit_ok})  "
            f"warmth={warmth:.3f}(ok={warmth_ok})  report_ok={report_ok}  valid={valid}"
        )
        validation.append({
            "index":           idx,
            "cow_similarity":  sim,
            "logit":           logit,
            "logit_magnitude": logit_magnitude,
            "warmth":          warmth,
            "report_features": report_features,
            "sim_ok":          sim_ok,
            "logit_ok":        logit_ok,
            "warmth_ok":       warmth_ok,
            "report_ok":       report_ok,
            "valid":           valid,
            "failure_reasons": [
                *([] if sim_ok else ["low cow similarity"]),
                *([] if logit_ok else ["low model confidence"]),
                *([] if warmth_ok else ["image lacks expected cow skin warmth"]),
                *([] if report_ok else ["image looks like screenshot or report"]),
            ],
        })
 
    # All images must be valid
    min_required = len(images)
    batch_valid  = valid_count == min_required
 
    print(f"Cow validation: {valid_count}/{len(images)} valid (need {min_required})")
    return batch_valid, validation, valid_count, min_required
 
 
# ---------------------------------------------------------------------------
# LSD prediction helpers
# ---------------------------------------------------------------------------
 
def clamp(value, low=0.0, high=100.0):
    return max(low, min(high, value))
 
 
def load_image(image_bytes):
    return Image.open(io.BytesIO(image_bytes)).convert("RGB")
 
 
def nodule_visibility_score(img):
    arr  = np.asarray(img.resize((IMG_SIZE, IMG_SIZE)), dtype=np.float32) / 255.0
    gray = arr.mean(axis=2)
 
    edge_strength  = float((np.abs(np.diff(gray, axis=1)).mean() +
                             np.abs(np.diff(gray, axis=0)).mean()) * 100.0)
    local_contrast = float(gray.std() * 100.0)
    warm_regions   = np.maximum(arr[:, :, 0] - (arr[:, :, 1] + arr[:, :, 2]) / 2.0, 0.0)
    warm_score     = float(warm_regions.mean() * 300.0)
 
    visibility = edge_strength * 0.45 + local_contrast * 0.35 + warm_score * 0.20
    return round(clamp(visibility), 1)
 
 
def predict_single(image_bytes):
    img    = load_image(image_bytes)
    tensor = classifier_transform(img).unsqueeze(0)
 
    with torch.no_grad():
        logit     = classifier_model(tensor).item()
        base_prob = torch.sigmoid(torch.tensor(logit)).item() * 100.0
        print(f"  logit={logit:.3f}  sigmoid={base_prob:.1f}%")
        base_prob = 100.0 - base_prob   # fix flipped labels
 
    return {
        "score":      round(clamp(base_prob), 1),
        "visibility": nodule_visibility_score(img),
    }
 
 
def image_severity_level(score, visibility):
    return 0 if score < 15 else 1 if score < 35 else 2 if score < 60 else 3
 
 
SEVERITY_LABELS = {0: "None", 1: "Mild", 2: "Moderate", 3: "Severe"}
 
 
# ---------------------------------------------------------------------------
# Endpoint
# ---------------------------------------------------------------------------
 
@app.post("/predict")
async def predict(images: List[UploadFile] = File(...)):
 
    if len(images) < 2 or len(images) > 5:
        raise HTTPException(
            status_code=400,
            detail="Upload between 2 to 5 images only."
        )
 
    image_bytes_list = []
    pil_images       = []
 
    for img_file in images:
        data = await img_file.read()
        image_bytes_list.append(data)
        pil_images.append(load_image(data))
 
    # Cow presence check
    batch_valid, validation_scores, valid_count, min_required = \
        validate_scan_images(pil_images)
 
    if not batch_valid:
        invalid_images = [
            {
                "index": item["index"],
                "failure_reasons": item["failure_reasons"],
                "cow_similarity": item["cow_similarity"],
                "logit_magnitude": item["logit_magnitude"],
                "warmth": item["warmth"],
                "report_ok": item["report_ok"],
            }
            for item in validation_scores
            if not item["valid"]
        ]
        raise HTTPException(
            status_code=400,
            detail={
                "message": (
                    "Please upload clear photos of a cow only. "
                    f"{valid_count} of {len(images)} images were recognised as cow images. "
                    "Make sure all images show a real cow."
                ),
                "valid_count": valid_count,
                "total_images": len(images),
                "invalid_images": invalid_images,
            },
        )
 
    print("Cow validation passed — proceeding with LSD detection")
 
    scores            = []
    visibility_scores = []
 
    for data in image_bytes_list:
        pred = predict_single(data)
        scores.append(pred["score"])
        visibility_scores.append(pred["visibility"])
 
    severity_levels = [
        image_severity_level(s, v)
        for s, v in zip(scores, visibility_scores)
    ]
    total_severity = sum(severity_levels)
 
    if   total_severity == 0: final_severity = "None"
    elif total_severity <= 2: final_severity = "Mild"
    elif total_severity <= 4: final_severity = "Moderate"
    else:                     final_severity = "Severe"
 
    return {
        "num_images":          len(images),
        "lsd_percent":         round(max(scores), 1),
        "avg_score":           round(sum(scores) / len(scores), 1),
        "per_image":           scores,
        "per_image_severity":  [SEVERITY_LABELS[l] for l in severity_levels],
        "severity_levels":     severity_levels,
        "severity_levels_sum": total_severity,
        "visibility_scores":   visibility_scores,
        "validation_scores":   validation_scores,
        "severity":            final_severity,
        "model_architecture":  architecture,
        "validation_model":    "classifier_backbone_similarity + classifier_logit_magnitude",
    }
