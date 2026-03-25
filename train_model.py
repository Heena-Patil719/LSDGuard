import torch
import torch.nn as nn
from torchvision import datasets, transforms, models
from torch.utils.data import DataLoader, WeightedRandomSampler
import os
import numpy as np

# ── Config ──────────────────────────────────────────
DATA_DIR  = "dataset"
MODEL_OUT = "backend/model.pt"
IMG_SIZE  = 224
BATCH     = 32
EPOCHS    = 20        # increased from 15
DEVICE    = "cuda" if torch.cuda.is_available() else "cpu"

print(f"Using device: {DEVICE}")

# ── Transforms ──────────────────────────────────────
train_tf = transforms.Compose([
    transforms.Resize((IMG_SIZE + 32, IMG_SIZE + 32)),   # FIX: resize bigger first
    transforms.RandomCrop(IMG_SIZE),                      # then random crop
    transforms.RandomHorizontalFlip(),
    transforms.RandomVerticalFlip(),
    transforms.RandomRotation(30),                        # increased rotation
    transforms.ColorJitter(brightness=0.4, contrast=0.4, saturation=0.3, hue=0.1),
    transforms.RandomGrayscale(p=0.05),
    transforms.RandomPerspective(distortion_scale=0.2, p=0.3),  # FIX: simulates different angles
    transforms.RandomAffine(degrees=0, shear=10),                # FIX: simulates tilt
    transforms.ToTensor(),
    transforms.Normalize([0.485,0.456,0.406],[0.229,0.224,0.225])
])
val_tf = transforms.Compose([
    transforms.Resize((IMG_SIZE, IMG_SIZE)),
    transforms.ToTensor(),
    transforms.Normalize([0.485,0.456,0.406],[0.229,0.224,0.225])
])

# ── Dataset ──────────────────────────────────────────
train_ds = datasets.ImageFolder(os.path.join(DATA_DIR, "train"), train_tf)
val_ds   = datasets.ImageFolder(os.path.join(DATA_DIR, "val"),   val_tf)

print("Classes:", train_ds.classes)
print(f"Training images:   {len(train_ds)}")
print(f"Validation images: {len(val_ds)}\n")

# ── Balance classes ──────────────────────────────────
class_counts = np.array([len([x for x in train_ds.targets if x == i])
                          for i in range(len(train_ds.classes))])
print(f"Class counts: {dict(zip(train_ds.classes, class_counts))}")

# FIX: extra boost for Lumpy Skin (multiply weight by 1.5)
weights = 1.0 / class_counts
lumpy_idx = train_ds.class_to_idx.get("Lumpy Skin", 0)
weights[lumpy_idx] *= 1.5    # oversample lumpy even more aggressively

sample_weights = torch.tensor([weights[t] for t in train_ds.targets])
sampler = WeightedRandomSampler(sample_weights, len(sample_weights))

train_dl = DataLoader(train_ds, batch_size=BATCH, sampler=sampler, num_workers=0)
val_dl   = DataLoader(val_ds,   batch_size=BATCH, num_workers=0)

# ── Model ────────────────────────────────────────────
model = models.efficientnet_b0(weights="IMAGENET1K_V1")

for param in model.parameters():
    param.requires_grad = False
model.classifier[1] = nn.Linear(model.classifier[1].in_features, 1)
for param in model.classifier.parameters():
    param.requires_grad = True

model = model.to(DEVICE)

# FIX: pos_weight tells the loss function lumpy mistakes cost more
pos_weight = torch.tensor([class_counts[1 - lumpy_idx] / class_counts[lumpy_idx]]).to(DEVICE)
criterion = nn.BCEWithLogitsLoss(pos_weight=pos_weight)
print(f"pos_weight (lumpy penalty): {pos_weight.item():.2f}\n")

optimizer = torch.optim.Adam(model.classifier.parameters(), lr=1e-3)
scheduler = torch.optim.lr_scheduler.StepLR(optimizer, step_size=5, gamma=0.5)

best_f1  = 0.0          # FIX: save best F1, not best accuracy
best_acc = 0.0
os.makedirs("backend", exist_ok=True)

print("── Phase 1: Training classifier only (epochs 1-5) ──")

for epoch in range(EPOCHS):

    if epoch == 5:
        print("\n── Phase 2: Fine-tuning all layers (epochs 6-20) ──")
        for param in model.parameters():
            param.requires_grad = True
        optimizer = torch.optim.Adam(model.parameters(), lr=1e-4)
        scheduler = torch.optim.lr_scheduler.StepLR(optimizer, step_size=5, gamma=0.5)

    model.train()
    total_loss = 0

    for imgs, labels in train_dl:
        imgs, labels = imgs.to(DEVICE), labels.float().unsqueeze(1).to(DEVICE)
        optimizer.zero_grad()
        loss = criterion(model(imgs), labels)
        loss.backward()
        optimizer.step()
        total_loss += loss.item()

    scheduler.step()

    # Validation
    model.eval()
    correct = total = 0
    tp = fp = tn = fn = 0
    with torch.no_grad():
        for imgs, labels in val_dl:
            imgs, labels = imgs.to(DEVICE), labels.to(DEVICE)
            probs = torch.sigmoid(model(imgs)).squeeze()
            preds = (probs > 0.4).long()   # FIX: lower threshold — catch more lumpy cases
            correct += (preds == labels).sum().item()
            total   += labels.size(0)
            tp += ((preds == 1) & (labels == 1)).sum().item()
            fp += ((preds == 1) & (labels == 0)).sum().item()
            tn += ((preds == 0) & (labels == 0)).sum().item()
            fn += ((preds == 0) & (labels == 1)).sum().item()

    acc       = correct / total
    precision = tp / (tp + fp + 1e-8)
    recall    = tp / (tp + fn + 1e-8)
    f1        = 2 * precision * recall / (precision + recall + 1e-8)

    print(f"Epoch {epoch+1:2d}/{EPOCHS}  "
          f"Loss={total_loss/len(train_dl):.4f}  "
          f"ValAcc={acc:.2%}  "
          f"F1={f1:.2%}  "
          f"Recall={recall:.2%}")   # FIX: show recall so we can see lumpy detection rate

    # FIX: save best F1 model, not best accuracy
    # Accuracy can be high just by always predicting Normal
    # F1 ensures the model is actually detecting Lumpy correctly
    if f1 > best_f1:
        best_f1  = f1
        best_acc = acc
        torch.save(model.state_dict(), MODEL_OUT)
        print(f"           --> Best model saved! (F1={f1:.2%}, Acc={acc:.2%})")

print(f"\nTraining complete!")
print(f"Best F1: {best_f1:.2%}  |  Accuracy at best F1: {best_acc:.2%}")
print(f"Model saved → {MODEL_OUT}")