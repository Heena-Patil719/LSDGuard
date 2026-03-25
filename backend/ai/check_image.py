import sys
import numpy as np
import tensorflow as tf
from tensorflow.keras.preprocessing import image

cow_model = tf.keras.models.load_model("ai/cow_skin_model.h5")
lsd_model = tf.keras.models.load_model("ai/lsd_model.h5")

img_path = sys.argv[1]

img = image.load_img(img_path, target_size=(224,224))
img_array = image.img_to_array(img)
img_array = np.expand_dims(img_array, axis=0)
img_array = img_array / 255.0

# ---------- STEP 1: Check cow skin ----------
cow_pred = cow_model.predict(img_array)
cow_conf = float(np.max(cow_pred))

if cow_conf < 0.7:
    print("NOT_COW_SKIN")
    sys.exit()

# ---------- STEP 2: Check disease ----------
lsd_pred = lsd_model.predict(img_array)
lsd_conf = float(np.max(lsd_pred))

if lsd_conf > 0.5:
    print("LUMPY_SKIN")
else:
    print("NORMAL_SKIN")