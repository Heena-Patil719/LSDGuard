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

cors_origins = os.getenv("ML_CORS_ORIGINS", "*").strip()
allow_origins = (
    ["*"]
    if cors_origins == "*"
    else [origin.strip() for origin in cors_origins.split(",") if origin.strip()]
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=allow_origins,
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


def load_model_config():
    if not MODEL_CONFIG_PATH.exists():
        return {"architecture": "efficientnet_b0", "img_size": 224}

    with MODEL_CONFIG_PATH.open("r", encoding="utf-8") as config_file:
        return json.load(config_file)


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
IMG_SIZE = int(model_config.get("img_size", 224))
architecture = model_config.get("architecture", "efficientnet_b0")

classifier_model = build_classifier_model(architecture)
classifier_model.load_state_dict(torch.load(MODEL_PATH, map_location=DEVICE))
classifier_model.eval()

classifier_transform = transforms.Compose([
    transforms.Resize((IMG_SIZE, IMG_SIZE)),
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225]),
])

vit_embedder = models.vit_b_16(weights=None)
vit_embedder.heads = nn.Identity()
vit_embedder.eval()

vit_transform = transforms.Compose([
    transforms.Resize((224, 224)),
    transforms.ToTensor(),
    transforms.Normalize([0.485, 0.456, 0.406], [0.229, 0.224, 0.225]),
])


def clamp(value: float, low: float = 0.0, high: float = 100.0) -> float:
    return max(low, min(high, value))


def load_image(image_bytes: bytes) -> Image.Image:
    return Image.open(io.BytesIO(image_bytes)).convert("RGB")


def iter_image_paths(folder: Path, limit: int = 36):
    if not folder.exists():
        return []

    supported = {".jpg", ".jpeg", ".png", ".bmp", ".webp"}
    paths = [
        path
        for path in sorted(folder.rglob("*"))
        if path.is_file() and path.suffix.lower() in supported
    ]
    return paths[:limit]


def normalize_embedding(tensor: torch.Tensor) -> torch.Tensor:
    return tensor / tensor.norm(dim=1, keepdim=True).clamp(min=1e-8)


def embed_pil_image(img: Image.Image) -> torch.Tensor:
    tensor = vit_transform(img).unsqueeze(0)
    with torch.no_grad():
        embedding = vit_embedder(tensor)
    return normalize_embedding(embedding)


def build_prototype(image_paths):
    embeddings = []

    for path in image_paths:
        try:
            img = Image.open(path).convert("RGB")
            embeddings.append(embed_pil_image(img))
        except Exception:
            continue

    if not embeddings:
        raise RuntimeError(f"Could not build embedding prototype from: {image_paths}")

    stacked = torch.cat(embeddings, dim=0)
    prototype = normalize_embedding(stacked.mean(dim=0, keepdim=True))
    return prototype


def build_cow_prototype():
    cow_paths = []
    cow_paths.extend(iter_image_paths(DATASET_DIR / "train" / "Lumpy Skin"))
    cow_paths.extend(iter_image_paths(DATASET_DIR / "train" / "Normal Skin"))
    cow_paths.extend(iter_image_paths(DATASET_DIR / "val" / "Lumpy Skin"))
    cow_paths.extend(iter_image_paths(DATASET_DIR / "val" / "Normal Skin"))
    return build_prototype(cow_paths[:72])


def build_not_cow_prototype():
    not_cow_paths = iter_image_paths(DATASET_DIR / "NotCowSkin", limit=72)
    if not not_cow_paths:
        return None
    return build_prototype(not_cow_paths)


COW_PROTOTYPE = build_cow_prototype()
NOT_COW_PROTOTYPE = build_not_cow_prototype()


def similarity_scores(img: Image.Image):
    embedding = embed_pil_image(img)
    cow_similarity = float(torch.mm(embedding, COW_PROTOTYPE.t()).item())
    not_cow_similarity = (
        float(torch.mm(embedding, NOT_COW_PROTOTYPE.t()).item())
        if NOT_COW_PROTOTYPE is not None
        else 0.0
    )
    return cow_similarity, not_cow_similarity

def validate_scan_images(images):
    validation = []
    valid_count = 0

    for img in images:
        cow_similarity, not_cow_similarity = similarity_scores(img)
        similarity_margin = cow_similarity - not_cow_similarity

        if NOT_COW_PROTOTYPE is None:
            is_valid = cow_similarity >= 0.22
        else:
            # Accept likely cow images more gracefully so close-up body-part shots
            # do not get rejected before prediction starts.
            is_valid = cow_similarity >= 0.48 and similarity_margin >= -0.02

        if is_valid:
            valid_count += 1

        validation.append({
            "cow_similarity": round(cow_similarity, 4),
            "not_cow_similarity": round(not_cow_similarity, 4),
            "margin": round(similarity_margin, 4),
            "valid": is_valid,
        })

    avg_cow_similarity = sum(item["cow_similarity"] for item in validation) / len(validation)
    avg_not_cow_similarity = sum(item["not_cow_similarity"] for item in validation) / len(validation)
    avg_margin = avg_cow_similarity - avg_not_cow_similarity

    if NOT_COW_PROTOTYPE is None:
        batch_valid = valid_count >= 2 and avg_cow_similarity >= 0.28
    else:
        batch_valid = (
            valid_count >= 2 or
            (valid_count >= 1 and avg_cow_similarity >= 0.52 and avg_margin >= -0.01)
        )

    return batch_valid, validation

def nodule_visibility_score(img: Image.Image) -> float:
    arr = np.asarray(img.resize((IMG_SIZE, IMG_SIZE)), dtype=np.float32) / 255.0
    gray = arr.mean(axis=2)

    grad_x = np.abs(np.diff(gray, axis=1))
    grad_y = np.abs(np.diff(gray, axis=0))
    edge_strength = float((grad_x.mean() + grad_y.mean()) * 100.0)

    local_contrast = float(gray.std() * 100.0)
    warm_regions = np.maximum(arr[:, :, 0] - ((arr[:, :, 1] + arr[:, :, 2]) / 2.0), 0.0)
    warm_score = float(warm_regions.mean() * 300.0)

    visibility = edge_strength * 0.45 + local_contrast * 0.35 + warm_score * 0.20
    return round(clamp(visibility), 1)


def predict_single(image_bytes: bytes) -> dict:
    img = load_image(image_bytes)
    tensor = classifier_transform(img).unsqueeze(0)

    with torch.no_grad():
        logit = classifier_model(tensor).item()
        base_prob = torch.sigmoid(torch.tensor(logit)).item() * 100.0
        print(f"logit={logit:.3f}, sigmoid={base_prob:.1f}%")
        base_prob = 100.0 - base_prob  # ← ADD THIS LINE (fixes flipped labels)

    visibility = nodule_visibility_score(img)
    adjusted_prob = round(clamp(base_prob), 1)
    return {"score": adjusted_prob, "visibility": visibility}


# Severity level per individual image (0=None, 1=Mild, 2=Moderate, 3=Severe)
def image_severity_level(score: float, visibility: float) -> int:
    level = (
        0 if score < 15 else
        1 if score < 35 else
        2 if score < 60 else
        3
    )
    return level


SEVERITY_LABELS = {0: "None", 1: "Mild", 2: "Moderate", 3: "Severe"}


@app.post("/predict")
async def predict(images: List[UploadFile] = File(...)):
    
    # ✅ Validation: min 2, max 5 images
    if len(images) < 2 or len(images) > 5:
        raise HTTPException(status_code=400, detail="Upload between 2 to 5 images only.")

    image_bytes_list = []
    pil_images = []

    for img_file in images:
        data = await img_file.read()
        image_bytes_list.append(data)
        pil_images.append(load_image(data))

    # ✅ Validate cow images
    batch_valid, validation_scores = validate_scan_images(pil_images)
    if not batch_valid:
        raise HTTPException(status_code=400, detail="Plz put cow images only.")

    scores = []
    visibility_scores = []

    # ✅ Predict for ALL images
    for data in image_bytes_list:
        prediction = predict_single(data)
        scores.append(prediction["score"])
        visibility_scores.append(prediction["visibility"])

    # ✅ Severity per image
    severity_levels = []
    for score, vis in zip(scores, visibility_scores):
        level = image_severity_level(score, vis)
        severity_levels.append(level)

    # ✅ Total severity
    total_severity = sum(severity_levels)

    # ✅ Final severity logic
    if total_severity == 0:
        final_severity = "None"
    elif total_severity <= 2:
        final_severity = "Mild"
    elif total_severity <= 4:
        final_severity = "Moderate"
    else:
        final_severity = "Severe"

    # ✅ Scores
    max_score = round(max(scores), 1)
    avg_score = round(sum(scores) / len(scores), 1)

    return {
        "num_images": len(images),  # NEW 🔥
        "lsd_percent": max_score,
        "avg_score": avg_score,
        "per_image": scores,
        "per_image_severity": [SEVERITY_LABELS[l] for l in severity_levels],
        "severity_levels": severity_levels,
        "severity_levels_sum": total_severity,
        "visibility_scores": visibility_scores,
        "validation_scores": validation_scores,
        "severity": final_severity,
        "model_architecture": architecture,
        "validation_model": "vit_b_16_similarity",
    }
