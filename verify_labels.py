import tensorflow as tf

train_dir = "dataset/train"

dataset = tf.keras.preprocessing.image_dataset_from_directory(
    train_dir,
    image_size=(224,224),
    batch_size=32
)

print("Class names:", dataset.class_names)
