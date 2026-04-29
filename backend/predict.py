from fastapi import FastAPI, File, HTTPException, UploadFile
from fastapi.middleware.cors import CORSMiddleware
import copy
import hashlib
import hmac
import io
import json
import os
from pathlib import Path
import time

import numpy as np
import torch
import torch.nn as nn
from PIL import Image
from torchvision import models, transforms
from ultralytics import YOLO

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
YOLO_MODEL_PATH = PROJECT_DIR / "yolov8n.pt"
ML_VALIDATION_SECRET = os.environ.get(
    "ML_VALIDATION_SECRET",
    "lsdguard-dev-validation-secret",
)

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

validation_embedder = copy.deepcopy(classifier_model)
if architecture == "vit_b_16":
    validation_embedder.heads.head = nn.Identity()
else:
    validation_embedder.classifier[1] = nn.Identity()
validation_embedder.eval()

cow_detector = YOLO(str(YOLO_MODEL_PATH))
NON_COW_PRIORITY_CLASS_IDS = {
    0: "person",
    15: "cat",
    16: "dog",
    24: "backpack",
    26: "handbag",
    27: "tie",
    63: "laptop",
    67: "cell phone",
    73: "book",
}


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
    tensor = classifier_transform(img).unsqueeze(0)
    with torch.no_grad():
        embedding = validation_embedder(tensor)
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


def classifier_logit(img: Image.Image) -> float:
    tensor = classifier_transform(img).unsqueeze(0)
    with torch.no_grad():
        return float(classifier_model(tensor).item())


def detect_cow(img: Image.Image):
    results = cow_detector.predict(
        source=np.asarray(img),
        verbose=False,
        conf=0.1,
        imgsz=640,
        device="cpu",
    )

    best_confidence = 0.0
    found_cow = False
    other_detected_labels = []

    for result in results:
        if result.boxes is None:
            continue

        classes = result.boxes.cls.tolist()
        confidences = result.boxes.conf.tolist()

        for cls_id, confidence in zip(classes, confidences):
            if int(cls_id) == 19:
                found_cow = True
                best_confidence = max(best_confidence, float(confidence))
            elif int(cls_id) in NON_COW_PRIORITY_CLASS_IDS and float(confidence) >= 0.2:
                other_detected_labels.append(NON_COW_PRIORITY_CLASS_IDS[int(cls_id)])

    return found_cow, round(best_confidence, 4), sorted(set(other_detected_labels))


def build_validation_token(image_hashes, expires_at: int) -> str:
    payload = json.dumps(
        {
            "expires_at": int(expires_at),
            "image_hashes": image_hashes,
        },
        separators=(",", ":"),
    )
    return hmac.new(
        ML_VALIDATION_SECRET.encode("utf-8"),
        payload.encode("utf-8"),
        hashlib.sha256,
    ).hexdigest()


def image_validation_result(
    cow_detected,
    cow_detection_confidence,
    other_detected_labels,
    cow_similarity,
    not_cow_similarity,
    logit_magnitude,
):
    reasons = []
    strong_cow_match = cow_similarity >= 0.26 and logit_magnitude >= 2.5
    weak_cow_match = cow_similarity >= 0.22 and logit_magnitude >= 1.2

    # Hard veto: non-cow object detected and no cow found — reject immediately
    if other_detected_labels and not cow_detected:
        reasons.append(
            "image appears to contain "
            + ", ".join(other_detected_labels[:2])
            + " instead of a cow"
        )
        return False, reasons  # ← early exit, no further checks needed

    if not cow_detected and not strong_cow_match:
        reasons.append("no cow detected in image")
    elif cow_detected and cow_detection_confidence < 0.12 and not strong_cow_match:
        reasons.append("cow detection confidence is too low")

    if cow_similarity < 0.18:
        reasons.append("cow similarity is too low")
    if cow_similarity > 0.92:
        reasons.append("image looks too similar to a poster or sample image")
    if logit_magnitude < 0.9:
        reasons.append("model confidence is too weak")

    if NOT_COW_PROTOTYPE is not None:
        if cow_similarity < not_cow_similarity:
            reasons.append("image looks closer to non-cow examples")
        elif cow_similarity - not_cow_similarity < 0.03:
            reasons.append("cow image confidence is too weak")
    elif not weak_cow_match:
        reasons.append("cow image confidence is too weak")

    return len(reasons) == 0, reasons

def validate_scan_images(images):
    validation = []
    valid_count = 0

    for idx, img in enumerate(images):
        cow_detected, cow_detection_confidence, other_detected_labels = detect_cow(img)
        cow_similarity, not_cow_similarity = similarity_scores(img)
        logit = classifier_logit(img)
        logit_magnitude = abs(logit)
        print(
            f"Image {idx+1} cow_detected={cow_detected} "
            f"cow_detection_confidence={cow_detection_confidence:.4f} "
            f"other_detected_labels={other_detected_labels} "
            f"cow_similarity={cow_similarity:.4f} "
            f"not_cow_similarity={not_cow_similarity:.4f} "
            f"logit={logit:.4f}"
        )

        is_valid, failure_reasons = image_validation_result(
            cow_detected,
            cow_detection_confidence,
            other_detected_labels,
            cow_similarity,
            not_cow_similarity,
            logit_magnitude,
        )

        if is_valid:
            valid_count += 1

        validation.append({
            "index": idx,
            "cow_detected": cow_detected,
            "cow_detection_confidence": cow_detection_confidence,
            "other_detected_labels": other_detected_labels,
            "cow_similarity": round(cow_similarity, 4),
            "not_cow_similarity": round(not_cow_similarity, 4),
            "logit_magnitude": round(logit_magnitude, 4),
            "valid": is_valid,
            "failure_reasons": failure_reasons,
        })

    avg_similarity = sum(item["cow_similarity"] for item in validation) / len(validation)
    print(f"Average similarity: {avg_similarity:.4f}")
    print(f"Valid images: {valid_count}/{len(images)}")

    min_required = max(2, (len(images) + 1) // 2)
    batch_valid = valid_count >= min_required

    hard_veto = any(
        item["other_detected_labels"] for item in validation
    )
    if hard_veto:
        batch_valid = False

    return batch_valid, validation, valid_count, min_required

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
    if len(images) < 2 or len(images) > 5:
        raise HTTPException(status_code=400, detail="Upload between 2 to 5 images only.")

    image_bytes_list = []
    pil_images = []

    for img_file in images:
        data = await img_file.read()
        image_bytes_list.append(data)
        pil_images.append(load_image(data))

    batch_valid, validation_scores, valid_count, min_required = validate_scan_images(pil_images)
    if not batch_valid:
        raise HTTPException(
            status_code=400,
            detail={
                "message": (
                    "Please upload clear cow images only. "
                    f"{valid_count} of {len(images)} images looked like a cow; "
                    f"at least {min_required} are required."
                ),
                "invalid_images": [
                    item for item in validation_scores if not item["valid"]
                ],
                "min_required": min_required,
                "valid_count": valid_count,
            },
        )

    print("Validation passed - proceeding with LSD detection")

    scores = []
    visibility_scores = []

    for data in image_bytes_list:
        prediction = predict_single(data)
        scores.append(prediction["score"])
        visibility_scores.append(prediction["visibility"])

    severity_levels = []
    for score, vis in zip(scores, visibility_scores):
        level = image_severity_level(score, vis)
        severity_levels.append(level)

    total_severity = sum(severity_levels)

    if total_severity == 0:
        final_severity = "None"
    elif total_severity <= 2:
        final_severity = "Mild"
    elif total_severity <= 4:
        final_severity = "Moderate"
    else:
        final_severity = "Severe"

    max_score = round(max(scores), 1)
    avg_score = round(sum(scores) / len(scores), 1)
    image_hashes = [hashlib.sha256(data).hexdigest() for data in image_bytes_list]
    expires_at = int(time.time()) + (10 * 60)
    validation_token = build_validation_token(image_hashes, expires_at)

    return {
        "num_images": len(images),
        "lsd_percent": max_score,
        "avg_score": avg_score,
        "per_image": scores,
        "per_image_severity": [SEVERITY_LABELS[l] for l in severity_levels],
        "severity_levels": severity_levels,
        "severity_levels_sum": total_severity,
        "visibility_scores": visibility_scores,
        "validation_scores": validation_scores,
        "validation_proof": {
            "token": validation_token,
            "expires_at": expires_at,
            "image_hashes": image_hashes,
        },
        "severity": final_severity,
        "model_architecture": architecture,
        "validation_model": "vit_b_16_similarity",
    }