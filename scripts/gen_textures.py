import numpy as np
from PIL import Image
import os

out_dir = os.path.join(os.path.dirname(__file__), '..', 'assets', 'media')
os.makedirs(out_dir, exist_ok=True)

# --- film grain (tileable-ish noise, subtle) ---
rng = np.random.default_rng(7)
size = 256
noise = rng.integers(0, 255, (size, size), dtype=np.uint8)
grain = np.stack([noise, noise, noise], axis=-1)
Image.fromarray(grain, 'RGB').save(os.path.join(out_dir, 'grain.png'))

# --- vignette (radial gradient, transparent center -> black edges) ---
vsize = 900
yy, xx = np.mgrid[0:vsize, 0:vsize]
cx = cy = vsize / 2
dist = np.sqrt((xx - cx) ** 2 + (yy - cy) ** 2) / (vsize / 2 * 1.05)
dist = np.clip(dist, 0, 1)
alpha = np.clip((dist - 0.35) / 0.65, 0, 1) ** 1.6
alpha = (alpha * 235).astype(np.uint8)
rgba = np.zeros((vsize, vsize, 4), dtype=np.uint8)
rgba[..., 3] = alpha
Image.fromarray(rgba, 'RGBA').save(os.path.join(out_dir, 'vignette.png'))

print('done')
