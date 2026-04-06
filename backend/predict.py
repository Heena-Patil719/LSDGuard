from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
import io
import json
import os
from pathlib import Path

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
# ViT embedder for prototype-based cow validation
# ---------------------------------------------------------------------------

vit_embedder = models.vit_b_16(weights=None)
vit_embedder.heads = nn.Identity()
vit_embedder.eval()

vit_transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225]),
])


def normalize_embedding(tensor):
    return tensor / tensor.norm(dim=1, keepdim=True).clamp(min=1e-8)


def embed_pil_image(img):
    t = vit_transform(img).unsqueeze(0)
    with torch.no_grad():
        emb = vit_embedder(t)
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
# Validation — dual signal
#
# Signal 1: ViT prototype similarity
#   Real cow photos  -> 0.40 to 0.62
#   Non-animal imgs  -> below 0.35
#   Posters/artwork  -> can score 0.55-0.70 (not reliable alone)
#
# Signal 2: LSD classifier logit
#   Real cow photos  -> logit roughly -5.0 to +2.5
#   Posters/artwork  -> extreme logits above +2.5 (OOD behaviour)
#
# The poster above scored similarity=0.5674 (passes alone) but
# logit=3.329 (fails logit check) -> correctly rejected.
#
# BOTH signals must pass. Any image failing either is rejected.
# ---------------------------------------------------------------------------

_SIM_LOW    = 0.35
_SIM_HIGH   = 0.85
_LOGIT_LOW  = -999.0  # no lower bound — low logit = confident Normal Skin, still a cow
_LOGIT_HIGH =  3.0    # above this = poster/artwork (OOD high)


def is_cow_image(img):
    sim   = cow_similarity(img)
    logit = classifier_logit(img)

    sim_ok   = _SIM_LOW <= sim <= _SIM_HIGH
    logit_ok = _LOGIT_LOW <= logit <= _LOGIT_HIGH
    valid    = sim_ok and logit_ok

    return valid, round(sim, 4), round(logit, 4), sim_ok, logit_ok


def validate_scan_images(images):
    validation  = []
    valid_count = 0

    for idx, img in enumerate(images):
        valid, sim, logit, sim_ok, logit_ok = is_cow_image(img)
        if valid:
            valid_count += 1

        print(
            f"Image {idx + 1}: similarity={sim:.4f}(ok={sim_ok})  "
            f"logit={logit:.3f}(ok={logit_ok})  valid={valid}"
        )
        validation.append({
            "cow_similarity": sim,
            "logit":          logit,
            "sim_ok":         sim_ok,
            "logit_ok":       logit_ok,
            "valid":          valid,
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
        raise HTTPException(
            status_code=400,
            detail=(
                "Please upload clear photos of a cow only. "
                f"{valid_count} of {len(images)} images were recognised as cow images. "
                "Make sure all images show a real cow."
            ),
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
        "validation_model":    "vit_prototype_similarity + efficientnet_logit",
    }