import tensorflow as tf
from tensorflow.keras.preprocessing.image import ImageDataGenerator
import os

dataset_path = "dataset/train"

datagen = ImageDataGenerator(
    rotation_range=25,
    zoom_range=0.2,
    horizontal_flip=True,
    vertical_flip=True,
    brightness_range=[0.7, 1.3],
    fill_mode='nearest'
)

for class_name in os.listdir(dataset_path):

    class_path = os.path.join(dataset_path, class_name)

    print("Augmenting:", class_name)

    for img_name in os.listdir(class_path):

        img_path = os.path.join(class_path, img_name)

        try:
            img = tf.keras.preprocessing.image.load_img(img_path)

            x = tf.keras.preprocessing.image.img_to_array(img)

            x = x.reshape((1,) + x.shape)

            i = 0

            for batch in datagen.flow(
                x,
                batch_size=1,
                save_to_dir=class_path,
                save_prefix="aug",
                save_format="jpg"
            ):
                i += 1
                if i >= 3:
                    break

        except:
            print("Error with image:", img_path)
