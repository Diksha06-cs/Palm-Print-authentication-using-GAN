import numpy as np
from sklearn.metrics.pairwise import cosine_similarity
from PIL import Image
import base64
import io

class PalmMatcher:
    def get_features(self, base64_img):
        try:
            # ✅ SAFE DECODING: Handles strings with or without "data:image/png;base64,"
            if "," in base64_img:
                base64_img = base64_img.split(',')[1]
            
            img_data = base64.b64decode(base64_img)
            img = Image.open(io.BytesIO(img_data)).convert('L') 
            img = img.resize((64, 64))
            
            pixels = np.array(img).flatten()
            features = pixels / 255.0 # Normalization (Good for GANs)
            return features
        except Exception as e:
            print(f"Feature Extraction Error: {e}")
            return np.zeros(4096) # 64x64 size

    def verify_palm_direct(self, live_img_base64, stored_features):
        live_features = self.get_features(live_img_base64)
        # Cosine similarity calculation
        sim = cosine_similarity([live_features], [stored_features])[0][0]
        # Threshold 0.6 to 0.7 is standard
        return sim > 0.65, sim

palm_matcher = PalmMatcher()