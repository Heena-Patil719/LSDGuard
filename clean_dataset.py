import os
from PIL import Image
import imagehash
from tqdm import tqdm

dataset_path = "dataset/train"

hashes = {}

for class_name in os.listdir(dataset_path):
    class_path = os.path.join(dataset_path, class_name)

    for filename in tqdm(os.listdir(class_path), desc=class_name):

        file_path = os.path.join(class_path, filename)

        try:
            img = Image.open(file_path)
            img.verify()

            img = Image.open(file_path)
            h = imagehash.average_hash(img)

            if h in hashes:
                os.remove(file_path)
                print("Removed duplicate:", file_path)
            else:
                hashes[h] = file_path

        except:
            os.remove(file_path)
            print("Removed corrupted:", file_path)
